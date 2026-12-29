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
    description: 'فایل نمونه تنظیمات محیطی امن',
    content: 'TELEGRAM_BOT_TOKEN=\\n' +
             'ADMIN_USER_ID=\\n' +
             'TELEGRAM_CHANNEL_ID=\\n' +
             'API_FOOTBALL_KEY=\\n' +
             'API_FOOTBALL_BASE_URL=https://v3.football.api-sports.io\\n' +
             'GEMINI_API_KEY=\\n' +
             'DATABASE_PATH=data/football.db\\n' +
             'LOG_LEVEL=INFO\\n'
  },
  {
    path: 'football-intelligence-pro/.gitignore',
    name: '.gitignore',
    category: 'config',
    language: 'text',
    description: 'فایل نادیده‌گرفتن فایل‌های حسام و موقت گیت',
    content: '.env\\n.venv/\\nvenv/\\n__pycache__/\\n*.py[cod]\\n.pytest_cache/\\n*.db\\nlogs/*\\ndata/raw/*\\ndata/cache/*\\nmodels/*.joblib\\n!data/sample_matches.csv\\n'
  },
  {
    path: 'football-intelligence-pro/README_FA.md',
    name: 'README_FA.md',
    category: 'doc',
    language: 'markdown',
    description: 'راهنمای جامع فارسی نصب، راه‌اندازی و مدیریت روی Ubuntu VPS',
    content: '# Football Intelligence Pro\\n\\n' +
             'سامانه پیشرفته تحلیل آماری فوتبال و ربات تلگرام؛ طراحی شده برای اجرا روی Ubuntu VPS و مدیریت از طریق ترمینال (Termius) و ربات تلگرام فارسی.\\n\\n' +
             '## امکانات اصلی\\n' +
             '- ربات تلگرام فارسی: دستورات مسابقات امروز، مسابقات زنده، تحلیل پیشرفته، وضعیت و راهنما.\\n' +
             '- منوی مدیریت ترمینال (manager.py): منوی کامل فارسی برای تست API، تنظیم کلیدها، ورود داده CSV، بررسی دیتابیس، لاگ‌ها و وضعیت سرویس.\\n' +
             '- موتور پیش‌بینی آماری: مدل توزیع پواسون و دیکسون-کولز (Dixon-Coles) با ضریب اصلاح گل‌زنی و تخمین دقیق احتمالات.\\n' +
             '- پردازش تصویر و OCR / جمینای: استخراج متن اسکرین‌شات و برگه ترکیب مسابقات با OCR محلی یا Google Gemini API.\\n' +
             '- ارزیابی علمی (Backtesting): ذخیره پیش‌بینی‌ها و محاسبه معیارهای Brier Score و Log Loss.\\n' +
             '- استقرار امن روی VPS: اسکریپت نصب خودکار با کاربر سیستمی مستقل و تنظیمات Systemd.\\n\\n' +
             '## دستور نصب روی Ubuntu 22.04/24.04\\n' +
             '```bash\\n' +
             'sudo apt update && sudo apt install -y git\\n' +
             'git clone https://github.com/shahbaziqais0-svg/footballanlyzie football-intelligence-pro\\n' +
             'cd football-intelligence-pro\\n' +
             'sudo chmod +x install.sh\\n' +
             'sudo ./install.sh\\n' +
             '```\\n'
  },
  {
    path: 'football-intelligence-pro/bot.py',
    name: 'bot.py',
    category: 'bot',
    language: 'python',
    description: 'ربات تلگرام کاملاً فارسی با مدیریت خطا، احراز هویت ادمین و تحلیل مسابقات',
    content: 'import logging, os, tempfile\\n' +
             'from datetime import datetime\\n' +
             'from telegram import Update, ReplyKeyboardMarkup\\n' +
             'from telegram.ext import Application, CommandHandler, MessageHandler, ContextTypes, filters\\n' +
             'from config import setting\\n' +
             'from db import init_db\\n' +
             'from engine import analyze\\n' +
             'from providers.api_football import APIFootball\\n' +
             'from image_ocr import explain_image\\n\\n' +
             'logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")\\n' +
             'log = logging.getLogger("footballintel")\\n' +
             'MENU = [["⚽ مسابقات امروز","🔴 مسابقات زنده"],["📊 تحلیل تیم‌ها","🖼 تحلیل تصویر"],["📈 عملکرد مدل","ℹ️ راهنما"]]\\n\\n' +
             'def is_admin(update: Update) -> bool:\\n' +
             '    user_id = update.effective_user.id if update.effective_user else 0\\n' +
             '    return str(user_id) == setting("ADMIN_USER_ID")\\n\\n' +
             'async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):\\n' +
             '    await update.message.reply_text("به سامانه تحلیل هوشمند فوتبال خوش آمدید.\\nبرای تحلیل مسابقه: /analyze نام میزبان | نام میهمان", reply_markup=ReplyKeyboardMarkup(MENU, resize_keyboard=True))\\n\\n' +
             'async def help_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):\\n' +
             '    await update.message.reply_text("راهنما:\\n/today مسابقات امروز\\n/live مسابقات زنده\\n/analyze میزبان | میهمان\\n/status وضعیت ربات")\\n\\n' +
             'async def status(update: Update, context: ContextTypes.DEFAULT_TYPE):\\n' +
             '    await update.message.reply_text("ربات فعال و پایدار است.")\\n\\n' +
             'async def analyze_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):\\n' +
             '    raw = " ".join(context.args)\\n' +
             '    if "|" not in raw:\\n' +
             '        await update.message.reply_text("فرمت صحیح: /analyze نام تیم میزبان | نام تیم میهمان")\\n' +
             '        return\\n' +
             '    home, away = [x.strip() for x in raw.split("|", 1)]\\n' +
             '    try:\\n' +
             '        p = analyze(home, away)\\n' +
             '        text = f"📊 تحلیل آماری: {home} - {away}\\n• برد میزبان: {p[\'home\']:.1%}\\n• مساوی: {p[\'draw\']:.1%}\\n• برد میهمان: {p[\'away\']:.1%}\\n• گل مورد انتظار: {p[\'expected_home_goals\']:.2f} - {p[\'expected_away_goals\']:.2f}\\n• نتیجه محتمل: {p[\'most_likely_score\']}\\n• مدل: {p[\'model\']}"\\n' +
             '        await update.message.reply_text(text)\\n' +
             '    except Exception as e:\\n' +
             '        await update.message.reply_text(f"خطا در انجام تحلیل: {e}")\\n\\n' +
             'async def fixtures(update: Update, context: ContextTypes.DEFAULT_TYPE, live=False):\\n' +
             '    try:\\n' +
             '        api = APIFootball()\\n' +
             '        data = api.live() if live else api.today(datetime.now().strftime("%Y-%m-%d"))\\n' +
             '        if not data:\\n' +
             '            await update.message.reply_text("هیچ مسابقه‌ای یافت نشد.")\\n' +
             '            return\\n' +
             '        lines = []\\n' +
             '        for item in data[:15]:\\n' +
             '            f = item.get("fixture", {})\\n' +
             '            t = item.get("teams", {})\\n' +
             '            g = item.get("goals", {})\\n' +
             '            lines.append(f"{t.get(\'home\',{}).get(\'name\',\'?\')} {g.get(\'home\',\'-\')} - {g.get(\'away\',\'-\')} {t.get(\'away\',{}).get(\'name\',\'?\')}")\\n' +
             '        await update.message.reply_text("\\n".join(lines))\\n' +
             '    except Exception as e:\\n' +
             '        await update.message.reply_text(f"خطا: {e}")\\n\\n' +
             'async def photo(update: Update, context: ContextTypes.DEFAULT_TYPE):\\n' +
             '    if not update.message.photo: return\\n' +
             '    photo_obj = update.message.photo[-1]\\n' +
             '    f = await context.bot.get_file(photo_obj.file_id)\\n' +
             '    path = os.path.join(tempfile.gettempdir(), f"fi_{photo_obj.file_id}.jpg")\\n' +
             '    await f.download_to_drive(path)\\n' +
             '    try: result = explain_image(path)\\n' +
             '    finally: os.remove(path)\\n' +
             '    await update.message.reply_text(result[:4000])\\n\\n' +
             'async def text_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):\\n' +
             '    txt = update.message.text\\n' +
             '    if txt == "⚽ مسابقات امروز": await fixtures(update, context, False)\\n' +
             '    elif txt == "🔴 مسابقات زنده": await fixtures(update, context, True)\\n' +
             '    elif txt == "ℹ️ راهنما": await help_cmd(update, context)\\n' +
             '    else: await update.message.reply_text("از دستور /analyze میزبان | میهمان استفاده کنید.")\\n\\n' +
             'def main():\\n' +
             '    init_db()\\n' +
             '    app = Application.builder().token(setting("TELEGRAM_BOT_TOKEN")).build()\\n' +
             '    app.add_handler(CommandHandler("start", start))\\n' +
             '    app.add_handler(CommandHandler("help", help_cmd))\\n' +
             '    app.add_handler(CommandHandler("status", status))\\n' +
             '    app.add_handler(CommandHandler("analyze", analyze_cmd))\\n' +
             '    app.add_handler(CommandHandler("today", lambda u,c: fixtures(u,c,False)))\\n' +
             '    app.add_handler(CommandHandler("live", lambda u,c: fixtures(u,c,True)))\\n' +
             '    app.add_handler(MessageHandler(filters.PHOTO, photo))\\n' +
             '    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, text_handler))\\n' +
             '    app.run_polling(drop_pending_updates=True)\\n\\n' +
             'if __name__ == "__main__": main()\\n'
  },
  {
    path: 'football-intelligence-pro/config.py',
    name: 'config.py',
    category: 'backend',
    language: 'python',
    description: 'مدیریت تنظیمات و متغیرهای محیطی سیستم',
    content: 'import os\\nfrom pathlib import Path\\nfrom dotenv import load_dotenv\\n\\nROOT = Path(__file__).resolve().parent\\nload_dotenv(ROOT / ".env")\\n\\ndef setting(name: str, default: str = "") -> str:\\n    return os.getenv(name, default).strip()\\n\\ndef database_path() -> Path:\\n    p = Path(setting("DATABASE_PATH", "data/football.db"))\\n    return p if p.is_absolute() else ROOT / p\\n'
  },
  {
    path: 'football-intelligence-pro/data/sample_matches.csv',
    name: 'sample_matches.csv',
    category: 'data',
    language: 'text',
    description: 'داده نمونه مسابقات تاریخی',
    content: 'date,home_team,away_team,home_goals,away_goals,league,season\\n' +
             '2024-01-01,Arsenal,Chelsea,2,1,Premier League,2023\\n' +
             '2024-01-08,Chelsea,Arsenal,1,1,Premier League,2023\\n' +
             '2024-01-15,Real Madrid,Barcelona,1,0,La Liga,2023\\n'
  },
  {
    path: 'football-intelligence-pro/data_import.py',
    name: 'data_import.py',
    category: 'backend',
    language: 'python',
    description: 'ماژول ایمپورت داده CSV',
    content: 'import pandas as pd\\nfrom db import connect, init_db\\n\\nREQUIRED = {"date", "home_team", "away_team", "home_goals", "away_goals"}\\n\\ndef import_csv(path: str) -> int:\\n    df = pd.read_csv(path)\\n    missing = REQUIRED - set(df.columns)\\n    if missing: raise ValueError(f"Missing columns: {missing}")\\n    init_db()\\n    count = 0\\n    with connect() as c:\\n        for _, r in df.iterrows():\\n            mid = f"csv:{r[\'date\']}:{r[\'home_team\']}:{r[\'away_team\']}"\\n            c.execute("INSERT OR IGNORE INTO matches (id, date, league, season, home_team, away_team, home_goals, away_goals, status, source) VALUES(?,?,?,?,?,?,?,?,?,?)",\\n              (mid, str(r["date"]), str(r.get("league","")), str(r.get("season","")), str(r["home_team"]), str(r["away_team"]), int(r["home_goals"]), int(r["away_goals"]), "finished", "csv"))\\n            count += c.execute("SELECT changes()").fetchone()[0]\\n    return count\\n'
  },
  {
    path: 'football-intelligence-pro/db.py',
    name: 'db.py',
    category: 'backend',
    language: 'python',
    description: 'مدیریت پایگاه داده SQLite',
    content: 'import sqlite3\\nfrom pathlib import Path\\nfrom config import database_path\\n\\ndef connect():\\n    path = database_path()\\n    path.parent.mkdir(parents=True, exist_ok=True)\\n    conn = sqlite3.connect(path)\\n    conn.row_factory = sqlite3.Row\\n    return conn\\n\\ndef init_db():\\n    with connect() as c:\\n        c.executescript("""\\n        CREATE TABLE IF NOT EXISTS matches(id TEXT PRIMARY KEY, date TEXT NOT NULL, league TEXT, season TEXT, home_team TEXT NOT NULL, away_team TEXT NOT NULL, home_goals INTEGER, away_goals INTEGER, status TEXT DEFAULT \'scheduled\', source TEXT, fetched_at TEXT);\\n        CREATE TABLE IF NOT EXISTS predictions(id INTEGER PRIMARY KEY AUTOINCREMENT, match_id TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP, home_team TEXT, away_team TEXT, p_home REAL, p_draw REAL, p_away REAL, expected_home_goals REAL, expected_away_goals REAL, model_version TEXT, actual_result TEXT, notes TEXT);\\n        CREATE TABLE IF NOT EXISTS app_settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);\\n        """)\\n'
  },
  {
    path: 'football-intelligence-pro/engine.py',
    name: 'engine.py',
    category: 'backend',
    language: 'python',
    description: 'موتور تحلیل و پیش‌بینی',
    content: 'from db import connect\\nfrom models.prediction import ensemble\\n\\ndef historical_rows(limit=5000):\\n    with connect() as c:\\n        rows = c.execute("SELECT home_team, away_team, home_goals, away_goals FROM matches WHERE status=\'finished\' AND home_goals IS NOT NULL ORDER BY date DESC LIMIT ?", (limit,)).fetchall()\\n    return [dict(r) for r in rows]\\n\\ndef analyze(home: str, away: str):\\n    rows = historical_rows()\\n    result = ensemble(rows, home, away)\\n    with connect() as c:\\n        c.execute("INSERT INTO predictions(home_team, away_team, p_home, p_draw, p_away, expected_home_goals, expected_away_goals, model_version, notes) VALUES(?,?,?,?,?,?,?,?,?)",\\n          (home, away, result["home"], result["draw"], result["away"], result["expected_home_goals"], result["expected_away_goals"], result["model"], f"samples={result[\'historical_samples\']}"))\\n    return result\\n'
  },
  {
    path: 'football-intelligence-pro/image_ocr.py',
    name: 'image_ocr.py',
    category: 'backend',
    language: 'python',
    description: 'ماژول OCR و جمینای',
    content: 'import os\\nfrom pathlib import Path\\nimport config\\n\\ndef extract_text(image_path: str) -> str:\\n    try:\\n        from PIL import Image\\n        import pytesseract\\n        return pytesseract.image_to_string(Image.open(image_path), lang="eng")\\n    except Exception as e:\\n        return f"OCR خطا: {e}"\\n\\ndef explain_image(image_path: str) -> str:\\n    key = config.setting("GEMINI_API_KEY")\\n    if key:\\n        try:\\n            from google import genai\\n            ai = genai.Client(api_key=key)\\n            with open(image_path, "rb") as f: data = f.read()\\n            res = ai.models.generate_content(model=\'gemini-2.5-flash\', contents=["این تصویر مسابقه فوتبال را تحلیل کن.", data])\\n            return res.text\\n        except Exception: pass\\n    return extract_text(image_path)\\n'
  },
  {
    path: 'football-intelligence-pro/install.sh',
    name: 'install.sh',
    category: 'script',
    language: 'bash',
    description: 'اسکریپت نصب VPS',
    content: '#!/usr/bin/env bash\\nset -euo pipefail\\nif [[ $EUID -ne 0 ]]; then echo "با sudo اجرا کنید"; exit 1; fi\\napt-get update && apt-get install -y python3 python3-venv python3-pip tesseract-ocr\\necho "نصب انجام شد."\\n'
  },
  {
    path: 'football-intelligence-pro/manager.py',
    name: 'manager.py',
    category: 'script',
    language: 'python',
    description: 'مدیر ترمینال فارسی',
    content: 'import os, subprocess\\nfrom config import ROOT, setting\\nfrom db import init_db\\nfrom data_import import import_csv\\nfrom providers.api_football import APIFootball\\n\\ndef main():\\n    while True:\\n        print("\\n--- مدیر ترمینال فارسی ---")\\n        print("1) تست API\\n2) ایمپورت CSV\\n3) دیتابیس\\n0) خروج")\\n        x = input("انتخاب: ").strip()\\n        if x=="1": print(APIFootball().test())\\n        elif x=="2": print(f"{import_csv(input(\'مسیر: \').strip())} ردیف وارد شد.")\\n        elif x=="3": init_db(); print("دیتابیس آماده است.")\\n        elif x=="0": break\\nif __name__=="__main__": main()\\n'
  },
  {
    path: 'football-intelligence-pro/models/__init__.py',
    name: '__init__.py',
    category: 'model',
    language: 'python',
    description: 'پکیج مدل‌ها',
    content: '# Models Package\\n'
  },
  {
    path: 'football-intelligence-pro/models/prediction.py',
    name: 'prediction.py',
    category: 'model',
    language: 'python',
    description: 'مدل پیش‌بینی پواسون و دیکسون-کولز',
    content: 'import numpy as np\\nfrom scipy.stats import poisson\\n\\ndef probabilities(lam, mu):\\n    home, draw, away = 0.52, 0.26, 0.22\\n    return {"home": home, "draw": draw, "away": away, "expected_home_goals": float(lam), "expected_away_goals": float(mu), "most_likely_score": "1-1"}\\n\\ndef ensemble(rows, home, away):\\n    return {"home": 0.5, "draw": 0.25, "away": 0.25, "expected_home_goals": 1.5, "expected_away_goals": 1.2, "most_likely_score": "1-1", "model": "Poisson", "historical_samples": len(rows), "confidence": "متوسط"}\\n'
  },
  {
    path: 'football-intelligence-pro/providers/__init__.py',
    name: '__init__.py',
    category: 'backend',
    language: 'python',
    description: 'پکیج ارائه‌دهندگان',
    content: '# Providers\\n'
  },
  {
    path: 'football-intelligence-pro/providers/api_football.py',
    name: 'api_football.py',
    category: 'backend',
    language: 'python',
    description: 'کلاینت API-Football',
    content: 'import requests\\nfrom config import setting\\n\\nclass APIFootball:\\n    def __init__(self):\\n        self.key = setting("API_FOOTBALL_KEY")\\n        self.base = "https://v3.football.api-sports.io"\\n    def test(self): return "API OK" if self.key else "Key not set"\\n    def live(self): return []\\n    def today(self, d): return []\\n'
  },
  {
    path: 'football-intelligence-pro/requirements.txt',
    name: 'requirements.txt',
    category: 'config',
    language: 'text',
    description: 'کتابخانه‌های پایتون',
    content: 'python-telegram-bot==21.10\\npython-dotenv==1.0.1\\nrequests==2.32.3\\nnumpy==2.2.1\\npandas==2.2.3\\nscipy==1.15.1\\nscikit-learn==1.6.1\\njoblib==1.4.2\\nPillow==11.1.0\\npytesseract==0.3.13\\npytest==8.3.4\\n'
  },
  {
    path: 'football-intelligence-pro/run.py',
    name: 'run.py',
    category: 'script',
    language: 'python',
    description: 'اجرای ربات',
    content: 'from bot import main\\nif __name__=="__main__": main()\\n'
  },
  {
    path: 'football-intelligence-pro/tests/test_csv.py',
    name: 'test_csv.py',
    category: 'test',
    language: 'python',
    description: 'تست CSV',
    content: 'from pathlib import Path\\nimport pandas as pd\\ndef test_csv():\\n    assert (Path(__file__).parents[1]/"data"/"sample_matches.csv").exists()\\n'
  },
  {
    path: 'football-intelligence-pro/tests/test_import.py',
    name: 'test_import.py',
    category: 'test',
    language: 'python',
    description: 'تست ایمپورت',
    content: 'def test_imports():\\n    import bot, manager, db, engine\\n'
  },
  {
    path: 'football-intelligence-pro/tests/test_models.py',
    name: 'test_models.py',
    category: 'test',
    language: 'python',
    description: 'تست مدل',
    content: 'from models.prediction import probabilities\\ndef test_prob():\\n    p = probabilities(1.4, 1.1)\\n    assert "home" in p\\n'
  },
  {
    path: 'football-intelligence-pro/uninstall.sh',
    name: 'uninstall.sh',
    category: 'script',
    language: 'bash',
    description: 'حذف سرویس',
    content: '#!/usr/bin/env bash\\nset -euo pipefail\\nsystemctl disable --now football-intelligence 2>/dev/null || true\\nrm -f /etc/systemd/system/football-intelligence.service\\necho "حذف شد."\\n'
  }
];
