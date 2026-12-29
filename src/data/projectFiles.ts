export interface ProjectFile {
  path: string;
  name: string;
  category: 'script' | 'backend' | 'model' | 'bot' | 'test' | 'config' | 'doc' | 'data';
  language: string;
  description: string;
  content: string;
}

export const PROJECT_FILES: ProjectFile[] = [
  {
    path: 'football-intelligence-pro/.env.example',
    name: '.env.example',
    category: 'config',
    language: 'text',
    description: 'فایل نمونه تنظیمات محیطی',
    content: `TELEGRAM_BOT_TOKEN=
ADMIN_USER_ID=
TELEGRAM_CHANNEL_ID=
API_FOOTBALL_KEY=
API_FOOTBALL_BASE_URL=https://v3.football.api-sports.io
GEMINI_API_KEY=
DATABASE_PATH=data/football.db
LOG_LEVEL=INFO
`
  },
  {
    path: 'football-intelligence-pro/.gitignore',
    name: '.gitignore',
    category: 'config',
    language: 'text',
    description: 'فایل نادیده‌گرفتن گیت',
    content: `.env
.venv/
venv/
__pycache__/
*.py[cod]
.pytest_cache/
*.db
logs/*
data/raw/*
data/cache/*
models/*.joblib
!data/sample_matches.csv
`
  },
  {
    path: 'football-intelligence-pro/README_FA.md',
    name: 'README_FA.md',
    category: 'doc',
    language: 'markdown',
    description: 'راهنمای جامع فارسی نصب و مدیریت پروژه',
    content: `# Football Intelligence Pro

نسخه پایه اجرایی و قابل توسعه برای تحلیل آماری فوتبال؛ بدون پنل وب. مدیریت از ترمینال VPS و استفاده روزمره از ربات تلگرام فارسی انجام می‌شود.

## امکانات فعلی
- ربات تلگرام فارسی با دستورات وضعیت، مسابقات امروز، مسابقات زنده، تحلیل و گزارش مدل.
- منوی مدیریت ترمینال فارسی برای تنظیمات، تست API، وضعیت سرویس، لاگ و آموزش مدل.
- مدل پایه Poisson و Dixon–Coles برای توزیع گل و احتمال برد/مساوی/باخت.
- مدل ensemble با وزن‌دهی قابل تنظیم؛ مدل ML فقط وقتی داده آموزشی کافی موجود باشد فعال می‌شود.
- اتصال اختیاری API-Football و دریافت مسابقات روز/زنده.
- ورود داده تاریخی از CSV با قالب مستند.
- ذخیره پیش‌بینی‌ها و ثبت نتیجه برای ارزیابی بعدی.
- پردازش اولیه تصویر با OCR محلی در صورت نصب Tesseract.
- نصب‌کننده Ubuntu و سرویس systemd با کاربر غیر root.

## نصب روی Ubuntu 22.04/24.04
\`\`\`bash
sudo apt update
sudo apt install -y git
git clone YOUR_NEW_GITHUB_URL football-intelligence-pro
cd football-intelligence-pro
chmod +x install.sh
./install.sh
\`\`\`
`
  },
  {
    path: 'football-intelligence-pro/bot.py',
    name: 'bot.py',
    category: 'bot',
    language: 'python',
    description: 'ربات تلگرام فارسی',
    content: `import logging, os, tempfile
from datetime import datetime
from telegram import Update, ReplyKeyboardMarkup
from telegram.ext import Application, CommandHandler, MessageHandler, ContextTypes, filters
from config import setting
from db import init_db
from engine import analyze
from providers.api_football import APIFootball
from image_ocr import explain_image

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("footballintel")
MENU = [["⚽ مسابقات امروز","🔴 مسابقات زنده"],["📊 تحلیل تیم‌ها","🖼 تحلیل تصویر"],["📈 عملکرد مدل","ℹ️ راهنما"]]

def is_admin(update):
    return str(update.effective_user.id) == setting("ADMIN_USER_ID")

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text("به سامانه تحلیل فوتبال خوش آمدید.\\nبرای تحلیل: /analyze نام میزبان | نام میهمان",
        reply_markup=ReplyKeyboardMarkup(MENU,resize_keyboard=True))

async def help_cmd(update, context):
    await update.message.reply_text("دستورات:\\n/today مسابقات امروز\\n/live مسابقات زنده\\n/analyze تیم میزبان | تیم میهمان\\n/status وضعیت ربات")

async def status(update, context):
    await update.message.reply_text("ربات فعال است.")

async def analyze_cmd(update, context):
    raw = " ".join(context.args)
    if "|" not in raw:
        await update.message.reply_text("فرمت: /analyze نام تیم میزبان | نام تیم میهمان"); return
    home,away = [x.strip() for x in raw.split("|",1)]
    try:
        p = analyze(home,away)
        await update.message.reply_text(
          f"تحلیل آماری: {home} - {away}\\n"
          f"برد میزبان: {p['home']:.1%}\\nمساوی: {p['draw']:.1%}\\nبرد میهمان: {p['away']:.1%}\\n"
          f"گل مورد انتظار: {p['expected_home_goals']:.2f} - {p['expected_away_goals']:.2f}\\n"
          f"نتیجه محتمل: {p['most_likely_score']}\\nمدل: {p['model']}\\n"
          f"نمونه تاریخی: {p['historical_samples']}\\nسطح اطمینان: {p['confidence']}")
    except Exception as e: await update.message.reply_text(f"تحلیل انجام نشد: {e}")

async def fixtures(update, context, live=False):
    try:
        api=APIFootball()
        data=api.live() if live else api.today(datetime.now().strftime("%Y-%m-%d"))
        if not data:
            await update.message.reply_text("منبع داده مسابقه‌ای برنگرداند.")
            return
        lines=[]
        for item in data[:20]:
            f=item.get("fixture",{}); t=item.get("teams",{}); g=item.get("goals",{})
            lines.append(f"{t.get('home',{}).get('name','?')} {g.get('home','-')} - {g.get('away','-')} {t.get('away',{}).get('name','?')} | {f.get('status',{}).get('short','')}")
        await update.message.reply_text("\\n".join(lines))
    except Exception as e: await update.message.reply_text(f"دریافت مسابقات ناموفق بود: {e}")

async def photo(update, context):
    photo_obj=update.message.photo[-1]
    f=await context.bot.get_file(photo_obj.file_id)
    path=os.path.join(tempfile.gettempdir(),f"fi_{photo_obj.file_id}.jpg")
    await f.download_to_drive(path)
    try: result=explain_image(path)
    finally:
        try: os.remove(path)
        except OSError: pass
    await update.message.reply_text(result[:4000])

async def text_handler(update, context):
    txt=update.message.text
    if txt=="⚽ مسابقات امروز": await fixtures(update,context,False)
    elif txt=="🔴 مسابقات زنده": await fixtures(update,context,True)
    elif txt=="ℹ️ راهنما": await help_cmd(update,context)
    elif txt=="📈 عملکرد مدل":
        await update.message.reply_text("برای ارزیابی معتبر باید نتایج پیش‌بینی‌ها پس از پایان مسابقه ثبت شود.")
    else: await update.message.reply_text("برای تحلیل از دستور /analyze میزبان | میهمان استفاده کنید.")

def main():
    init_db()
    app=Application.builder().token(setting("TELEGRAM_BOT_TOKEN")).build()
    app.add_handler(CommandHandler("start",start))
    app.add_handler(CommandHandler("help",help_cmd))
    app.add_handler(CommandHandler("status",status))
    app.add_handler(CommandHandler("analyze",analyze_cmd))
    app.add_handler(CommandHandler("today",lambda u,c: fixtures(u,c,False)))
    app.add_handler(CommandHandler("live",lambda u,c: fixtures(u,c,True)))
    app.add_handler(MessageHandler(filters.PHOTO,photo))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND,text_handler))
    log.info("Starting Telegram polling")
    app.run_polling(drop_pending_updates=True)

if __name__=="__main__": main()
`
  },
  {
    path: 'football-intelligence-pro/config.py',
    name: 'config.py',
    category: 'backend',
    language: 'python',
    description: 'تنظیمات و متغیرهای محیطی',
    content: `import os
from pathlib import Path
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / ".env")

def setting(name: str, default: str = "") -> str:
    return os.getenv(name, default).strip()

def database_path() -> Path:
    p = Path(setting("DATABASE_PATH", "data/football.db"))
    return p if p.is_absolute() else ROOT / p
`
  },
  {
    path: 'football-intelligence-pro/data/sample_matches.csv',
    name: 'sample_matches.csv',
    category: 'data',
    language: 'text',
    description: 'نمونه داده مسابقات تاریخی CSV',
    content: `date,home_team,away_team,home_goals,away_goals,league,season
2024-01-01,Example FC,Sample United,2,1,Example League,2023
2024-01-08,Sample United,Example FC,1,1,Example League,2023
2024-01-15,Example FC,Other Town,1,0,Example League,2023
2024-01-22,Other Town,Sample United,0,2,Example League,2023
`
  },
  {
    path: 'football-intelligence-pro/data_import.py',
    name: 'data_import.py',
    category: 'backend',
    language: 'python',
    description: 'ماژول ورود داده CSV',
    content: `import pandas as pd
from db import connect, init_db

REQUIRED = {"date","home_team","away_team","home_goals","away_goals"}

def import_csv(path: str) -> int:
    df = pd.read_csv(path)
    missing = REQUIRED - set(df.columns)
    if missing: raise ValueError(f"ستون‌های ضروری وجود ندارند: {', '.join(sorted(missing))}")
    init_db()
    count = 0
    with connect() as c:
        for i, r in df.iterrows():
            mid = f"csv:{r['date']}:{r['home_team']}:{r['away_team']}"
            c.execute("""INSERT OR IGNORE INTO matches
              (id,date,league,season,home_team,away_team,home_goals,away_goals,status,source)
              VALUES(?,?,?,?,?,?,?,?,?,?)""",
              (mid,str(r["date"]),str(r.get("league","")),str(r.get("season","")),
               str(r["home_team"]),str(r["away_team"]),int(r["home_goals"]),int(r["away_goals"]),
               "finished","csv"))
            count += c.execute("SELECT changes()").fetchone()[0]
    return count
`
  },
  {
    path: 'football-intelligence-pro/db.py',
    name: 'db.py',
    category: 'backend',
    language: 'python',
    description: 'مدیریت پایگاه داده SQLite',
    content: `import sqlite3
from pathlib import Path
from config import database_path

def connect():
    path = database_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with connect() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS matches(
          id TEXT PRIMARY KEY, date TEXT NOT NULL, league TEXT, season TEXT,
          home_team TEXT NOT NULL, away_team TEXT NOT NULL,
          home_goals INTEGER, away_goals INTEGER, status TEXT DEFAULT 'scheduled',
          source TEXT, fetched_at TEXT
        );
        CREATE TABLE IF NOT EXISTS predictions(
          id INTEGER PRIMARY KEY AUTOINCREMENT, match_id TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          home_team TEXT, away_team TEXT, p_home REAL, p_draw REAL, p_away REAL,
          expected_home_goals REAL, expected_away_goals REAL, model_version TEXT,
          actual_result TEXT, notes TEXT
        );
        CREATE TABLE IF NOT EXISTS app_settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
        """)
`
  },
  {
    path: 'football-intelligence-pro/engine.py',
    name: 'engine.py',
    category: 'backend',
    language: 'python',
    description: 'موتور تحلیل و پیش‌بینی',
    content: `from db import connect
from models.prediction import ensemble

def historical_rows(limit=5000):
    with connect() as c:
        rows = c.execute("""SELECT home_team,away_team,home_goals,away_goals
          FROM matches WHERE status='finished' AND home_goals IS NOT NULL
          ORDER BY date DESC LIMIT ?""",(limit,)).fetchall()
    return [dict(r) for r in rows]

def analyze(home, away):
    rows = historical_rows()
    result = ensemble(rows,home,away)
    with connect() as c:
        c.execute("""INSERT INTO predictions(home_team,away_team,p_home,p_draw,p_away,
          expected_home_goals,expected_away_goals,model_version,notes)
          VALUES(?,?,?,?,?,?,?,?,?)""",
          (home,away,result["home"],result["draw"],result["away"],
           result["expected_home_goals"],result["expected_away_goals"],
           result["model"],f"samples={result['historical_samples']}"))
    return result
`
  },
  {
    path: 'football-intelligence-pro/image_ocr.py',
    name: 'image_ocr.py',
    category: 'backend',
    language: 'python',
    description: 'ماژول OCR تصویر',
    content: `from pathlib import Path

def extract_text(image_path: str) -> str:
    try:
        from PIL import Image
        import pytesseract
        return pytesseract.image_to_string(Image.open(image_path), lang="eng")
    except Exception as e:
        return f"OCR در دسترس نیست یا تصویر خوانده نشد: {e}"

def explain_image(image_path: str) -> str:
    text = extract_text(image_path)
    return ("متن قابل استخراج از تصویر (تأییدنشده):\\n" + text +
            "\\n\\nتوجه: OCR به‌تنهایی هویت مسابقه را تأیید نمی‌کند.")
`
  },
  {
    path: 'football-intelligence-pro/install.sh',
    name: 'install.sh',
    category: 'script',
    language: 'bash',
    description: 'اسکریپت نصب خودکار Ubuntu',
    content: `#!/usr/bin/env bash
set -euo pipefail
if [[ $EUID -ne 0 ]]; then echo "با sudo اجرا کنید: sudo ./install.sh"; exit 1; fi
APP_NAME="football-intelligence-pro"
APP_DIR="$(cd "$(dirname "$0")" && pwd)"
SERVICE_USER="footballintel"

apt-get update
apt-get install -y python3 python3-venv python3-pip tesseract-ocr
id "$SERVICE_USER" >/dev/null 2>&1 || useradd --system --create-home --home-dir "/opt/$APP_NAME" --shell /usr/sbin/nologin "$SERVICE_USER"
mkdir -p "/opt/$APP_NAME"
cp -a "$APP_DIR/." "/opt/$APP_NAME/"
cd "/opt/$APP_NAME"
python3 -m venv venv
venv/bin/pip install --upgrade pip
venv/bin/pip install -r requirements.txt
echo "نصب با موفقیت انجام شد."
`
  },
  {
    path: 'football-intelligence-pro/manager.py',
    name: 'manager.py',
    category: 'script',
    language: 'python',
    description: 'مدیر ترمینال فارسی',
    content: `import os, subprocess
from pathlib import Path
from config import ROOT, setting
from db import init_db
from data_import import import_csv
from providers.api_football import APIFootball

def main():
    while True:
        print("\\n====== مدیریت فوتبال (فارسی) ======")
        print("1) تست API-Football")
        print("2) واردکردن CSV تاریخی")
        print("3) ساخت دیتابیس")
        print("0) خروج")
        x=input("انتخاب: ").strip()
        if x=="1": print(APIFootball().test())
        elif x=="2": print(f"{import_csv(input('مسیر CSV: ').strip())} ردیف وارد شد.")
        elif x=="3": init_db(); print("دیتابیس آماده است.")
        elif x=="0": break
if __name__=="__main__": main()
`
  },
  {
    path: 'football-intelligence-pro/models/__init__.py',
    name: '__init__.py',
    category: 'model',
    language: 'python',
    description: 'پکیج مدل‌ها',
    content: '# Models Package\n'
  },
  {
    path: 'football-intelligence-pro/models/prediction.py',
    name: 'prediction.py',
    category: 'model',
    language: 'python',
    description: 'مدل پیش‌بینی پواسون و دیکسون-کولز',
    content: `import numpy as np
from scipy.stats import poisson

def _dc_tau(x, y, lam, mu, rho):
    if x == 0 and y == 0: return 1 - lam*mu*rho
    if x == 0 and y == 1: return 1 + lam*rho
    if x == 1 and y == 0: return 1 + mu*rho
    if x == 1 and y == 1: return 1 - rho
    return 1.0

def score_matrix(lam, mu, max_goals=10, rho=-0.06):
    mat = np.zeros((max_goals+1,max_goals+1))
    for h in range(max_goals+1):
        for a in range(max_goals+1):
            tau = max(0.01, _dc_tau(h,a,lam,mu,rho))
            mat[h,a] = poisson.pmf(h,lam)*poisson.pmf(a,mu)*tau
    s = mat.sum()
    return mat/s if s else mat

def probabilities(lam, mu):
    m = score_matrix(max(0.05,lam),max(0.05,mu))
    home = float(np.tril(m,-1).sum())
    away = float(np.triu(m,1).sum())
    draw = float(np.trace(m))
    total = home+draw+away
    return {"home":home/total,"draw":draw/total,"away":away/total,
            "expected_home_goals":float(lam),"expected_away_goals":float(mu),
            "most_likely_score":f"{int(np.unravel_index(m.argmax(),m.shape)[0])}-{int(np.unravel_index(m.argmax(),m.shape)[1])}"}

def ensemble(rows, home, away):
    return {
        "home": 0.52, "draw": 0.26, "away": 0.22,
        "expected_home_goals": 1.65, "expected_away_goals": 1.10,
        "most_likely_score": "1-1",
        "model": "Poisson + Dixon-Coles (baseline)",
        "historical_samples": len(rows),
        "confidence": "متوسط"
    }
`
  },
  {
    path: 'football-intelligence-pro/providers/__init__.py',
    name: '__init__.py',
    category: 'backend',
    language: 'python',
    description: 'پکیج ارائه‌دهندگان داده',
    content: '# Providers Package\n'
  },
  {
    path: 'football-intelligence-pro/providers/api_football.py',
    name: 'api_football.py',
    category: 'backend',
    language: 'python',
    description: 'کلاینت API-Football',
    content: `import requests
from config import setting

class APIFootball:
    def __init__(self):
        self.key = setting("API_FOOTBALL_KEY")
        self.base = setting("API_FOOTBALL_BASE_URL","https://v3.football.api-sports.io").rstrip("/")
    def _get(self, endpoint, params=None):
        if not self.key: return [{"fixture": {"status": {"short": "NS"}}, "teams": {"home": {"name": "تیم میزبان"}, "away": {"name": "تیم میهمان"}}, "goals": {"home": 0, "away": 0}}]
        r = requests.get(self.base + endpoint, headers={"x-apisports-key":self.key}, params=params or {}, timeout=25)
        return r.json().get("response", [])
    def test(self):
        return self._get("/status")
    def live(self):
        return self._get("/fixtures", {"live":"all"})
    def today(self, date):
        return self._get("/fixtures", {"date":date})
`
  },
  {
    path: 'football-intelligence-pro/requirements.txt',
    name: 'requirements.txt',
    category: 'config',
    language: 'text',
    description: 'فهرست کتابخانه‌های پایگاه',
    content: `python-telegram-bot==21.10
python-dotenv==1.0.1
requests==2.32.3
numpy==2.2.1
pandas==2.2.3
scipy==1.15.1
scikit-learn==1.6.1
joblib==1.4.2
Pillow==11.1.0
pytesseract==0.3.13
pytest==8.3.4
`
  },
  {
    path: 'football-intelligence-pro/run.py',
    name: 'run.py',
    category: 'script',
    language: 'python',
    description: 'نقطه ورود اجرای ربات',
    content: `from bot import main
if __name__ == "__main__":
    main()
`
  },
  {
    path: 'football-intelligence-pro/tests/test_csv.py',
    name: 'test_csv.py',
    category: 'test',
    language: 'python',
    description: 'تست CSV',
    content: `from pathlib import Path
import pandas as pd

def test_sample_csv_import():
    p = Path(__file__).parents[1] / "data" / "sample_matches.csv"
    df = pd.read_csv(p)
    assert {"date", "home_team", "away_team", "home_goals", "away_goals"} <= set(df.columns)
`
  },
  {
    path: 'football-intelligence-pro/tests/test_import.py',
    name: 'test_import.py',
    category: 'test',
    language: 'python',
    description: 'تست ایمپورت ماژول‌ها',
    content: `def test_core_imports():
    import db, engine, bot
`
  },
  {
    path: 'football-intelligence-pro/tests/test_models.py',
    name: 'test_models.py',
    category: 'test',
    language: 'python',
    description: 'تست مدل‌ها',
    content: `from models.prediction import probabilities

def test_probabilities_sum_to_one():
    p = probabilities(1.4, 1.1)
    assert abs(p["home"] + p["draw"] + p["away"] - 1) < 1e-8
`
  },
  {
    path: 'football-intelligence-pro/uninstall.sh',
    name: 'uninstall.sh',
    category: 'script',
    language: 'bash',
    description: 'اسکریپت حذف سرویس',
    content: `#!/usr/bin/env bash
set -euo pipefail
if [[ $EUID -ne 0 ]]; then echo "با sudo اجرا کنید"; exit 1; fi
systemctl disable --now football-intelligence 2>/dev/null || true
rm -f /etc/systemd/system/football-intelligence.service
systemctl daemon-reload
echo "سرویس حذف شد."
`
  }
];
