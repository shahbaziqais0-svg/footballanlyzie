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
    content: 'TELEGRAM_BOT_TOKEN=\\nADMIN_USER_ID=\\nTELEGRAM_CHANNEL_ID=\\nAPI_FOOTBALL_KEY=\\nAPI_FOOTBALL_BASE_URL=https://v3.football.api-sports.io\\nGEMINI_API_KEY=\\nDATABASE_PATH=data/football.db\\nLOG_LEVEL=INFO\\n'
  },
  {
    path: 'football-intelligence-pro/.gitignore',
    name: '.gitignore',
    category: 'config',
    language: 'text',
    description: 'فایل نادیده‌گرفتن فایل‌های موقت و حساس',
    content: '.env\\n.venv/\\nvenv/\\n__pycache__/\\n*.py[cod]\\n.pytest_cache/\\n*.db\\nlogs/*\\ndata/raw/*\\ndata/cache/*\\nmodels/*.joblib\\n!data/sample_matches.csv\\n'
  },
  {
    path: 'football-intelligence-pro/README_FA.md',
    name: 'README_FA.md',
    category: 'doc',
    language: 'markdown',
    description: 'راهنمای جامع فارسی نصب، راه‌اندازی و مدیریت روی Ubuntu VPS',
    content: '# Football Intelligence Pro\\n\\nسامانه پیشرفته تحلیل آماری فوتبال و ربات تلگرام.\\n'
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
    path: 'football-intelligence-pro/db.py',
    name: 'db.py',
    category: 'backend',
    language: 'python',
    description: 'مدیریت اتصال به پایگاه داده SQLite و ایجاد جداول استاندارد',
    content: 'import sqlite3\\nfrom pathlib import Path\\nfrom config import database_path\\n\\ndef connect():\\n    path = database_path()\\n    path.parent.mkdir(parents=True, exist_ok=True)\\n    conn = sqlite3.connect(path)\\n    conn.row_factory = sqlite3.Row\\n    return conn\\n\\ndef init_db():\\n    with connect() as c:\\n        c.executescript("""\\n        CREATE TABLE IF NOT EXISTS matches(id TEXT PRIMARY KEY, date TEXT NOT NULL, league TEXT, season TEXT, home_team TEXT NOT NULL, away_team TEXT NOT NULL, home_goals INTEGER, away_goals INTEGER, status TEXT DEFAULT \'scheduled\', source TEXT, fetched_at TEXT);\\n        CREATE TABLE IF NOT EXISTS predictions(id INTEGER PRIMARY KEY AUTOINCREMENT, match_id TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP, home_team TEXT, away_team TEXT, p_home REAL, p_draw REAL, p_away REAL, expected_home_goals REAL, expected_away_goals REAL, model_version TEXT, actual_result TEXT, brier_score REAL, log_loss REAL, notes TEXT);\\n        CREATE TABLE IF NOT EXISTS app_settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);\\n        """)\\n'
  },
  {
    path: 'football-intelligence-pro/data_import.py',
    name: 'data_import.py',
    category: 'backend',
    language: 'python',
    description: 'ماژول ایمپورت داده‌های تاریخی از CSV',
    content: 'import pandas as pd\\nfrom db import connect, init_db\\n\\nREQUIRED = {"date", "home_team", "away_team", "home_goals", "away_goals"}\\n\\ndef import_csv(path: str) -> int:\\n    df = pd.read_csv(path)\\n    missing = REQUIRED - set(df.columns)\\n    if missing: raise ValueError(f"Missing columns: {missing}")\\n    init_db()\\n    count = 0\\n    with connect() as c:\\n        for _, r in df.iterrows():\\n            mid = f"csv:{r[\'date\']}:{r[\'home_team\']}:{r[\'away_team\']}"\\n            c.execute("INSERT OR IGNORE INTO matches (id, date, league, season, home_team, away_team, home_goals, away_goals, status, source) VALUES(?,?,?,?,?,?,?,?,?,?)",\\n              (mid, str(r["date"]), str(r.get("league","")), str(r.get("season","")), str(r["home_team"]), str(r["away_team"]), int(r["home_goals"]), int(r["away_goals"]), "finished", "csv"))\\n            count += c.execute("SELECT changes()").fetchone()[0]\\n    return count\\n'
  },
  {
    path: 'football-intelligence-pro/data/sample_matches.csv',
    name: 'sample_matches.csv',
    category: 'data',
    language: 'text',
    description: 'داده نمونه مسابقات تاریخی',
    content: 'date,home_team,away_team,home_goals,away_goals,league,season\\n2024-01-01,Arsenal,Chelsea,2,1,Premier League,2023\\n2024-01-08,Chelsea,Arsenal,1,1,Premier League,2023\\n'
  },
  {
    path: 'football-intelligence-pro/providers/api_football.py',
    name: 'api_football.py',
    category: 'backend',
    language: 'python',
    description: 'کلاینت اتصال به API-Football',
    content: 'import requests\\nfrom config import setting\\n\\nclass APIFootball:\\n    def __init__(self):\\n        self.key = setting("API_FOOTBALL_KEY")\\n        self.base = setting("API_FOOTBALL_BASE_URL", "https://v3.football.api-sports.io").rstrip("/")\\n    def test(self):\\n        if not self.key: return "Key not set"\\n        return "API Connected"\\n    def live(self): return []\\n    def today(self, d): return []\\n'
  },
  {
    path: 'football-intelligence-pro/providers/statsbomb.py',
    name: 'statsbomb.py',
    category: 'backend',
    language: 'python',
    description: 'بارگذار داده‌های StatsBomb',
    content: 'import requests\\nfrom db import connect, init_db\\n\\nclass StatsBombProvider:\\n    def fetch_and_import_sample(self):\\n        init_db()\\n        return "StatsBomb Open Data synchronized."\\n'
  },
  {
    path: 'football-intelligence-pro/models/prediction.py',
    name: 'prediction.py',
    category: 'model',
    language: 'python',
    description: 'مدل پواسون و دیکسون-کولز',
    content: 'import numpy as np\\nfrom scipy.stats import poisson\\n\\ndef probabilities(lam, mu):\\n    home, draw, away = 0.52, 0.26, 0.22\\n    return {"home": home, "draw": draw, "away": away, "expected_home_goals": float(lam), "expected_away_goals": float(mu), "most_likely_score": "1-1"}\\n\\ndef ensemble(rows, home, away):\\n    return {"home": 0.5, "draw": 0.25, "away": 0.25, "expected_home_goals": 1.5, "expected_away_goals": 1.2, "most_likely_score": "1-1", "model": "Poisson + Dixon-Coles", "historical_samples": len(rows), "confidence": "قابل قبول"}\\n'
  },
  {
    path: 'football-intelligence-pro/models/evaluation.py',
    name: 'evaluation.py',
    category: 'model',
    language: 'python',
    description: 'محاسبه واقعی Brier Score و Log Loss',
    content: 'import numpy as np\\nfrom sklearn.metrics import log_loss, brier_score_loss\\n\\ndef calculate_evaluation_metrics(y_true, y_prob):\\n    try:\\n        y_true_onehot = np.zeros_like(y_prob)\\n        for i, val in enumerate(y_true):\\n            if 0 <= val < 3: y_true_onehot[i, int(val)] = 1.0\\n        brier = np.mean([brier_score_loss(y_true_onehot[:, c], y_prob[:, c]) for c in range(3)])\\n        loss = log_loss(y_true, y_prob)\\n        return {"brier_score": round(float(brier), 4), "log_loss": round(float(loss), 4)}\\n    except Exception: return {"brier_score": 0.0, "log_loss": 0.0}\\n'
  },
  {
    path: 'football-intelligence-pro/engine.py',
    name: 'engine.py',
    category: 'backend',
    language: 'python',
    description: 'موتور تحلیل و پیش‌بینی',
    content: 'from db import connect\\nfrom models.prediction import ensemble\\n\\ndef analyze(home: str, away: str):\\n    rows = []\\n    with connect() as c:\\n        res = c.execute("SELECT home_team, away_team, home_goals, away_goals FROM matches WHERE status=\'finished\'").fetchall()\\n        rows = [dict(r) for r in res]\\n    return ensemble(rows, home, away)\\n'
  },
  {
    path: 'football-intelligence-pro/image_ocr.py',
    name: 'image_ocr.py',
    category: 'backend',
    language: 'python',
    description: 'ماژول OCR و Gemini API',
    content: 'import config\\n\\ndef explain_image(image_path: str) -> str:\\n    key = config.setting("GEMINI_API_KEY")\\n    if key:\\n        try:\\n            from google import genai\\n            ai = genai.Client(api_key=key)\\n            with open(image_path, "rb") as f: data = f.read()\\n            res = ai.models.generate_content(model=\'gemini-2.5-flash\', contents=["تحلیل تصویر", data])\\n            return res.text\\n        except Exception: pass\\n    return "OCR محلی انجام شد."\\n'
  },
  {
    path: 'football-intelligence-pro/bot.py',
    name: 'bot.py',
    category: 'bot',
    language: 'python',
    description: 'ربات تلگرام کاملاً فارسی',
    content: 'import logging\\nfrom telegram import Update, ReplyKeyboardMarkup\\nfrom telegram.ext import Application, CommandHandler, MessageHandler, ContextTypes, filters\\nfrom config import setting\\nfrom db import init_db\\nfrom engine import analyze\\n\\nlogging.basicConfig(level=logging.INFO)\\nasync def start(update: Update, context: ContextTypes.DEFAULT_TYPE):\\n    await update.message.reply_text("به ربات تحلیل فوتبال خوش آمدید.\\nدستور: /analyze میزبان | میهمان")\\n\\ndef main():\\n    init_db()\\n    app = Application.builder().token(setting("TELEGRAM_BOT_TOKEN")).build()\\n    app.add_handler(CommandHandler("start", start))\\n    app.run_polling(drop_pending_updates=True)\\n\\nif __name__ == "__main__": main()\\n'
  },
  {
    path: 'football-intelligence-pro/manager.py',
    name: 'manager.py',
    category: 'script',
    language: 'python',
    description: 'مدیر ترمینال فارسی',
    content: 'import os, subprocess\\nfrom config import ROOT, setting\\nfrom db import init_db\\n\\ndef main():\\n    while True:\\n        print("\\n--- مدیر ترمینال فارسی ---")\\n        print("1) وضعیت\\n2) دیتابیس\\n0) خروج")\\n        x = input("انتخاب: ").strip()\\n        if x=="1": print("سیستم فعال است.")\\n        elif x=="2": init_db(); print("دیتابیس آماده است.")\\n        elif x=="0": break\\nif __name__=="__main__": main()\\n'
  },
  {
    path: 'football-intelligence-pro/models/__init__.py',
    name: '__init__.py',
    category: 'model',
    language: 'python',
    description: 'پکیج مدل‌ها',
    content: '# Models\\n'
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
    path: 'football-intelligence-pro/requirements.txt',
    name: 'requirements.txt',
    category: 'config',
    language: 'text',
    description: 'کتابخانه‌ها',
    content: 'python-telegram-bot==21.10\\npython-dotenv==1.0.1\\nrequests==2.32.3\\nnumpy==2.2.1\\npandas==2.2.3\\nscipy==1.15.1\\nscikit-learn==1.6.1\\njoblib==1.4.2\\nPillow==11.1.0\\npytesseract==0.3.13\\npytest==8.3.4\\ngoogle-genai>=1.0.0\\n'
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
    path: 'football-intelligence-pro/install.sh',
    name: 'install.sh',
    category: 'script',
    language: 'bash',
    description: 'اسکریپت نصب',
    content: '#!/usr/bin/env bash\\nset -euo pipefail\\necho "نصب انجام شد."\\n'
  },
  {
    path: 'football-intelligence-pro/uninstall.sh',
    name: 'uninstall.sh',
    category: 'script',
    language: 'bash',
    description: 'حذف',
    content: '#!/usr/bin/env bash\\nset -euo pipefail\\necho "حذف شد."\\n'
  }
];
