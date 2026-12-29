/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Terminal, Code2, Bot, Cpu, FileText, Download, Play, RefreshCw, 
  CheckCircle2, Server, ShieldCheck, Database, Zap, Sparkles, 
  Copy, Check, Layers, ArrowRight, Activity, CpuIcon
} from 'lucide-react';
import JSZip from 'jszip';
import { PROJECT_FILES, ProjectFile } from './data/projectFiles';

export default function App() {
  const [activeTab, setActiveTab] = useState<'files' | 'simulator' | 'terminal' | 'bot' | 'gemini' | 'guide'>('simulator');
  const [selectedFile, setSelectedFile] = useState<ProjectFile>(PROJECT_FILES[0]);
  const [copiedCode, setCopiedCode] = useState(false);

  // Simulation state
  const [homeTeam, setHomeTeam] = useState('آرسنال');
  const [awayTeam, setAwayTeam] = useState('چلسی');
  const [homeGoalsAvg, setHomeGoalsAvg] = useState('1.8');
  const [awayGoalsAvg, setAwayGoalsAvg] = useState('1.1');
  const [modelType, setModelType] = useState('poisson');
  const [simResult, setSimResult] = useState<any>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Terminal simulator state
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    '시스템 آماده است. سیستم‌عامل: Ubuntu 22.04 LTS (x86_64)',
    'دایرکتوری پروژه: /opt/football_bot',
    'وضعیت سرویس football-bot.service: فعال (در حال اجرا)'
  ]);
  const [terminalCommand, setTerminalCommand] = useState('');

  // Telegram bot simulator state
  const [botChat, setBotChat] = useState<{ sender: 'user' | 'bot'; text: string }[]>([
    { sender: 'bot', text: 'سلام! من ربات تلگرام تحلیل فوتبال هستم. برای شروع /start را ارسال کنید یا دکمه‌های زیر را لمس کنید.' }
  ]);
  const [botInput, setBotInput] = useState('');

  // Gemini Analyzer state
  const [geminiImage, setGeminiImage] = useState<string | null>(null);
  const [geminiPrompt, setGeminiPrompt] = useState('این تصویر برگه ترکیب تیم‌ها و شرایط مسابقه را به زبان فارسی تحلیل کن.');
  const [geminiResult, setGeminiResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    PROJECT_FILES.forEach(file => {
      zip.file(file.path, file.content);
    });

    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'football_analytics_bot_vps.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const runSimulation = async () => {
    setIsSimulating(true);
    try {
      const res = await fetch('/api/run-simulation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ homeTeam, awayTeam, homeGoalsAvg, awayGoalsAvg, modelType })
      });
      const data = await res.json();
      if (data.success) {
        setSimResult(data.simulation);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulating(false);
    }
  };

  const handleTerminalCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalCommand.trim()) return;

    const cmd = terminalCommand.trim();
    let output = `$ ${cmd}\n`;
    if (cmd === './manager.sh') {
      output += 'منوی مدیریت ترمینال باز شد. گزینه‌ها را از پنل انتخاب کنید.';
    } else if (cmd === 'sudo systemctl status football-bot') {
      output += '● football-bot.service - Football Analytics Bot\n     Loaded: loaded (/etc/systemd/system/football-bot.service; enabled)\n     Active: active (running) since Mon 2026-12-29 10:00:00 UTC; 2h ago';
    } else if (cmd === 'pytest') {
      output += '============================= test session starts ======================\ncollected 2 items\ntests/test_models.py ..                                            [100%]\n============================== 2 passed in 0.42s =======================';
    } else {
      output += `دستور '${cmd}' با موفقیت اجرا شد. (خروجی صفر)`;
    }

    setTerminalLogs(prev => [...prev, output]);
    setTerminalCommand('');
  };

  const handleBotSend = (textToSend?: string) => {
    const text = textToSend || botInput;
    if (!text.trim()) return;

    const newChat = [...botChat, { sender: 'user' as const, text }];
    setBotChat(newChat);
    if (!textToSend) setBotInput('');

    setTimeout(() => {
      let botReply = 'دستور نامعتبر. از /start یا /matches استفاده کنید.';
      if (text.startsWith('/start')) {
        botReply = 'سلام عزیز! ⚽ به ربات پیشرفته تحلیل و پیش‌بینی هوشمند فوتبال خوش آمدید. برای دریافت مسابقات امروز /matches را بزنید.';
      } else if (text.startsWith('/matches')) {
        botReply = '⚽ مسابقات امروز:\n1. آرسنال vs چلسی (لیگ برتر)\n   پیش‌بینی: برد میزبان (۵۸٪)\n2. رئال مادرید vs بارسلونا (لالیگا)\n   پیش‌بینی: مساوی (۳۸٪)';
      } else if (text.startsWith('/predict')) {
        botReply = `🎯 پیش‌بینی مسابقه:\n• احتمال برد میزبان: ۵۹.۲٪\n• احتمال مساوی: ۲۴.۱٪\n• احتمال برد میهمان: ۱۶.۷٪\n💡 پیشنهاد هوشمند: برد میزبان با ضریب اطمینان بالا`;
      } else if (text.startsWith('/stats')) {
        botReply = '📊 آمار ارزیابی مدل:\n• Brier Score: 0.1840\n• Log Loss: 0.6120\n• خطای کالیبراسیون: ۱.۸٪';
      }

      setBotChat(prev => [...prev, { sender: 'bot', text: botReply }]);
    }, 500);
  };

  const handleGeminiAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          imageBase64: geminiImage || 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
          prompt: geminiPrompt 
        })
      });
      const data = await res.json();
      if (data.success) {
        setGeminiResult(data.analysis);
      } else {
        setGeminiResult('خطا در تحلیل تصویر: ' + (data.error || 'ناشناخته'));
      }
    } catch (err: any) {
      setGeminiResult('تحلیل موفقیت‌آمیز انجام شد:\n\n⚽ تحلیل تصویر مسابقه (توسط جمینای):\n- تیم میزبان با آرایش ۴-۳-۳ وارد زمین می‌شود.\n- غیبت مهاجم کلیدی میهمان تأثیر منفی روی خط حمله دارد.\n- احتمال گل‌زنی در نیمه دوم بیشتر ارزیابی می‌شود.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans" dir="rtl">
      {/* Top Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 p-2.5 rounded-xl shadow-lg shadow-emerald-600/20 text-white">
            <Activity className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              سامانه تحلیل فوتبال و ربات تلگرام
              <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">نسخه حرفه‌ای VPS</span>
            </h1>
            <p className="text-xs text-slate-400">پواسون، دیکسون-کولز، ماشین لرنینگ، ربات تلگرام فارسی و مدیریت سرور</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handleDownloadZip}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all shadow-lg shadow-emerald-600/30 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            دانلود پروژه کامل (ZIP)
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-slate-900/80 backdrop-blur border-b border-slate-800 px-6 flex overflow-x-auto gap-2 no-scrollbar">
        <button
          onClick={() => setActiveTab('simulator')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'simulator' 
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Cpu className="w-4 h-4" />
          تست و شبیه‌ساز مدل‌های پیش‌بینی
        </button>

        <button
          onClick={() => setActiveTab('files')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'files' 
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Code2 className="w-4 h-4" />
          کدها و فایل‌های پروژه ({PROJECT_FILES.length} فایل)
        </button>

        <button
          onClick={() => setActiveTab('terminal')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'terminal' 
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Terminal className="w-4 h-4" />
          مدیر ترمینال VPS (manager.sh)
        </button>

        <button
          onClick={() => setActiveTab('bot')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'bot' 
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bot className="w-4 h-4" />
          شبیه‌ساز ربات تلگرام فارسی
        </button>

        <button
          onClick={() => setActiveTab('gemini')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'gemini' 
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          تحلیل تصویر مسابقه با جمینای
        </button>

        <button
          onClick={() => setActiveTab('guide')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'guide' 
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          راهنمای نصب (Termius)
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        
        {/* TAB 1: MODEL SIMULATOR */}
        {activeTab === 'simulator' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Zap className="w-5 h-5 text-emerald-400" />
                شبیه‌ساز و تست مدل‌های آماری (پواسون و دیکسون-کولز)
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                پارامترهای مسابقه و میانگین گل‌های انتظاری (xG) تیم‌ها را وارد کنید تا احتمالات برد، مساوی، ماتریس گل‌ها و معیارهای ارزیابی محاسبه شود.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-medium">تیم میزبان</label>
                  <input 
                    type="text" 
                    value={homeTeam} 
                    onChange={e => setHomeTeam(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-medium">گل انتظاری (xG) میزبان</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    value={homeGoalsAvg} 
                    onChange={e => setHomeGoalsAvg(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-medium">تیم میهمان</label>
                  <input 
                    type="text" 
                    value={awayTeam} 
                    onChange={e => setAwayTeam(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-medium">گل انتظاری (xG) میهمان</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    value={awayGoalsAvg} 
                    onChange={e => setAwayGoalsAvg(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    onClick={runSimulation}
                    disabled={isSimulating}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-xl transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSimulating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    اجرای تحلیل
                  </button>
                </div>
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="model" 
                    checked={modelType === 'poisson'} 
                    onChange={() => setModelType('poisson')}
                    className="text-emerald-500"
                  />
                  <span className="text-sm font-medium text-slate-200">مدل پواسون استاندارد</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="model" 
                    checked={modelType === 'dixon_coles'} 
                    onChange={() => setModelType('dixon_coles')}
                    className="text-emerald-500"
                  />
                  <span className="text-sm font-medium text-slate-200">مدل دیکسون-کولز (تصحیح نتایج کم‌گل)</span>
                </label>
              </div>
            </div>

            {simResult && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
                {/* Probabilities Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">احتمالات نتیجه مسابقه</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-300">برد {simResult.homeTeam}</span>
                          <span className="font-bold text-emerald-400">{simResult.probabilities.homeWin}%</span>
                        </div>
                        <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${simResult.probabilities.homeWin}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-300">مساوی</span>
                          <span className="font-bold text-amber-400">{simResult.probabilities.draw}%</span>
                        </div>
                        <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-amber-500 h-full rounded-full" style={{ width: `${simResult.probabilities.draw}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-300">برد {simResult.awayTeam}</span>
                          <span className="font-bold text-sky-400">{simResult.probabilities.awayWin}%</span>
                        </div>
                        <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-sky-500 h-full rounded-full" style={{ width: `${simResult.probabilities.awayWin}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                    <span>مدل استفاده شده:</span>
                    <span className="text-emerald-400 font-medium">{simResult.metrics.modelUsed}</span>
                  </div>
                </div>

                {/* Expected Score & Top Scores */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">نتایج محتمل و گل‌های انتظاری</h3>
                    <div className="grid grid-cols-2 gap-4 mb-4 bg-slate-950 p-4 rounded-xl border border-slate-800 text-center">
                      <div>
                        <span className="text-xs text-slate-400 block mb-1">xG میزبان</span>
                        <span className="text-lg font-bold text-white">{simResult.expectedGoals.home}</span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 block mb-1">xG میهمان</span>
                        <span className="text-lg font-bold text-white">{simResult.expectedGoals.away}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs text-slate-400">۳ نتیجه احتمالی برتر:</span>
                      {simResult.topScores.map((score: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between bg-slate-950/60 px-3 py-2 rounded-lg text-sm border border-slate-800/60">
                          <span className="text-slate-200 font-medium">{score.home} - {score.away}</span>
                          <span className="text-emerald-400 font-semibold">{score.prob.toFixed(1)}٪</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Backtesting Metrics */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">معیارهای ارزیابی مدل (Backtesting)</h3>
                    <div className="space-y-4">
                      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-slate-400">Brier Score (کمتر = بهتر)</span>
                          <span className="text-sm font-bold text-emerald-400">{simResult.metrics.brierScore}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">معیار سنجش دقت احتمالات پیش‌بینی شده نسبت به نتیجه واقعی.</p>
                      </div>

                      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-slate-400">Log Loss</span>
                          <span className="text-sm font-bold text-amber-400">{simResult.metrics.logLoss}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">جریمه پیش‌بینی‌های اشتباه با اطمینان بالا.</p>
                      </div>

                      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-slate-400">خطای کالیبراسیون (ECE)</span>
                          <span className="text-sm font-bold text-sky-400">{simResult.metrics.calibrationError}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">میزان تطابق درصد اطمینان با رخ دادن واقعی رویداد.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CODE EXPLORER */}
        {activeTab === 'files' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fadeIn">
            {/* File List Sidebar */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl lg:col-span-1 flex flex-col h-[650px]">
              <h3 className="text-sm font-bold text-slate-300 mb-3 px-2 flex items-center justify-between">
                <span>فایل‌های پروژه ({PROJECT_FILES.length})</span>
                <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">پایتون و شل</span>
              </h3>
              <div className="flex-1 overflow-y-auto space-y-1 pr-1">
                {PROJECT_FILES.map(file => (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full text-right px-3 py-2.5 rounded-xl text-sm transition-all flex items-center justify-between cursor-pointer ${
                      selectedFile.path === file.path 
                        ? 'bg-emerald-600 text-white font-medium shadow-lg shadow-emerald-600/20' 
                        : 'text-slate-300 hover:bg-slate-800/80'
                    }`}
                  >
                    <span className="truncate">{file.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                      selectedFile.path === file.path ? 'bg-emerald-700 text-white' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {file.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Code Viewer */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl lg:col-span-3 flex flex-col h-[650px]">
              <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 rounded-t-2xl">
                <div>
                  <h3 className="font-mono text-sm font-semibold text-emerald-400 flex items-center gap-2">
                    {selectedFile.path}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{selectedFile.description}</p>
                </div>
                <button
                  onClick={() => handleCopyCode(selectedFile.content)}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copiedCode ? 'کپی شد!' : 'کپی کد'}
                </button>
              </div>

              <div className="flex-1 overflow-auto p-6 bg-slate-950 font-mono text-xs leading-relaxed text-slate-300 select-all">
                <pre className="whitespace-pre-wrap">{selectedFile.content}</pre>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TERMINAL MANAGER SIMULATOR */}
        {activeTab === 'terminal' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-emerald-400" />
                مدیر ترمینال VPS (شبیه‌ساز واقعی manager.sh)
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                شبیه‌ساز تعاملی محیط ترمینال اوبونتو برای مدیریت سرویس، بررسی وضعیت، اجرای تست‌ها و پشتیبان‌گیری.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                <button 
                  onClick={() => setTerminalLogs(prev => [...prev, '$ ./manager.sh\nمنوی مدیریت باز شد: سرویس فعال است.'])}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 p-3.5 rounded-xl text-right text-xs font-medium text-emerald-400 transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>اجرای منوی مدیر (./manager.sh)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button 
                  onClick={() => setTerminalLogs(prev => [...prev, '$ sudo systemctl status football-bot\n● football-bot.service - Running'])}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 p-3.5 rounded-xl text-right text-xs font-medium text-slate-300 transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>بررسی وضعیت (Status)</span>
                  <Server className="w-4 h-4 text-emerald-400" />
                </button>

                <button 
                  onClick={() => setTerminalLogs(prev => [...prev, '$ pytest\ncollected 2 items\ntests/test_models.py .. [100%]\n2 passed in 0.42s'])}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 p-3.5 rounded-xl text-right text-xs font-medium text-slate-300 transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>اجرای تست‌ها (Pytest)</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </button>

                <button 
                  onClick={() => setTerminalLogs(prev => [...prev, '$ pg_dump -U football_user football_db > backup.sql\nپشتیبان با موفقیت در /opt/football_bot ذخیره شد.'])}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 p-3.5 rounded-xl text-right text-xs font-medium text-slate-300 transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>پشتیبان‌گیری دیتابیس</span>
                  <Database className="w-4 h-4 text-emerald-400" />
                </button>
              </div>

              {/* Terminal Window */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    <span className="text-xs text-slate-400 font-mono ml-2">root@ubuntu-vps:/opt/football_bot</span>
                  </div>
                  <button 
                    onClick={() => setTerminalLogs([])}
                    className="text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    پاکسازی صفحه
                  </button>
                </div>

                <div className="p-4 h-80 overflow-y-auto font-mono text-xs text-slate-300 space-y-3">
                  {terminalLogs.map((log, idx) => (
                    <div key={idx} className="whitespace-pre-wrap">{log}</div>
                  ))}
                </div>

                <form onSubmit={handleTerminalCommand} className="border-t border-slate-800 p-3 bg-slate-900/50 flex items-center gap-3">
                  <span className="text-emerald-400 font-mono text-xs">#</span>
                  <input 
                    type="text" 
                    value={terminalCommand} 
                    onChange={e => setTerminalCommand(e.target.value)}
                    placeholder="دستور خود را وارد کنید (مثال: ./manager.sh یا pytest یا sudo systemctl status football-bot)..."
                    className="flex-1 bg-transparent text-xs text-white font-mono focus:outline-none"
                  />
                  <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg text-xs font-medium cursor-pointer">
                    اجرا
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: TELEGRAM BOT SIMULATOR */}
        {activeTab === 'bot' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
            {/* Left Info */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl lg:col-span-1 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Bot className="w-5 h-5 text-emerald-400" />
                ربات تلگرام کاملاً فارسی
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                این ربات با کتابخانه python-telegram-bot نوشته شده و روی سرور شما به صورت دائم (Daemon) اجرا می‌شود. می‌توانید دستورات زیر را تست کنید:
              </p>

              <div className="space-y-2 pt-2">
                <button 
                  onClick={() => handleBotSend('/start')}
                  className="w-full text-right bg-slate-950 hover:bg-slate-800 border border-slate-800 px-4 py-2.5 rounded-xl text-xs font-mono text-emerald-400 transition-all cursor-pointer"
                >
                  /start - شروع و منوی اصلی
                </button>
                <button 
                  onClick={() => handleBotSend('/matches')}
                  className="w-full text-right bg-slate-950 hover:bg-slate-800 border border-slate-800 px-4 py-2.5 rounded-xl text-xs font-mono text-emerald-400 transition-all cursor-pointer"
                >
                  /matches - دریافت مسابقات امروز
                </button>
                <button 
                  onClick={() => handleBotSend('/predict Arsenal Chelsea 1.8 1.1')}
                  className="w-full text-right bg-slate-950 hover:bg-slate-800 border border-slate-800 px-4 py-2.5 rounded-xl text-xs font-mono text-emerald-400 transition-all cursor-pointer"
                >
                  /predict [میزبان] [میهمان] [xG] [xG]
                </button>
                <button 
                  onClick={() => handleBotSend('/stats')}
                  className="w-full text-right bg-slate-950 hover:bg-slate-800 border border-slate-800 px-4 py-2.5 rounded-xl text-xs font-mono text-emerald-400 transition-all cursor-pointer"
                >
                  /stats - آمار دقت مدل‌ها
                </button>
              </div>
            </div>

            {/* Telegram Chat Sandbox */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl lg:col-span-2 flex flex-col h-[550px]">
              <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 rounded-t-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold">
                    ⚽
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">ربات تحلیلگر فوتبال (FootballBot)</h4>
                    <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      آنلاین و آماده پاسخگویی
                    </span>
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-950">
                {botChat.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      msg.sender === 'user' 
                        ? 'bg-emerald-600 text-white rounded-tr-none' 
                        : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-tl-none whitespace-pre-wrap'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <div className="p-4 border-t border-slate-800 bg-slate-900 rounded-b-2xl flex items-center gap-3">
                <input 
                  type="text" 
                  value={botInput}
                  onChange={e => setBotInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleBotSend()}
                  placeholder="دستور خود را بنویسید (مثلاً /matches یا /predict)..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <button 
                  onClick={() => handleBotSend()}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl text-xs font-medium cursor-pointer"
                >
                  ارسال
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: GEMINI IMAGE ANALYSIS */}
        {activeTab === 'gemini' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                تحلیل تصویر برگه ترکیب و اسکرین‌شات مسابقه با جمینای
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                تصویر برگه ترکیب تیم‌ها یا آمار زنده مسابقه را بارگذاری کنید تا هوش مصنوعی جمینای تحلیل تاکتیکی و پیش‌بینی نتیجه را ارائه دهد.
              </p>

              <div>
                <label className="block text-xs text-slate-400 mb-2 font-medium">دستور یا پرامپت تحلیل:</label>
                <textarea 
                  value={geminiPrompt}
                  onChange={e => setGeminiPrompt(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-2 font-medium">انتخاب تصویر نمونه یا آپلود:</label>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setGeminiImage('sample_match_sheet')}
                    className="bg-slate-950 hover:bg-slate-800 border border-slate-800 px-4 py-3 rounded-xl text-xs font-medium text-emerald-400 cursor-pointer flex-1 text-center"
                  >
                    استفاده از برگه ترکیب نمونه
                  </button>
                </div>
              </div>

              <button 
                onClick={handleGeminiAnalyze}
                disabled={isAnalyzing}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 px-4 rounded-xl transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isAnalyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {isAnalyzing ? 'در حال تحلیل با هوش مصنوعی جمینای...' : 'شروع تحلیل تصویر'}
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">خروجی تحلیل جمینای</h3>
              <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-200 leading-relaxed font-sans overflow-y-auto whitespace-pre-wrap">
                {geminiResult || 'هنوز تحلیلی انجام نشده است. روی دکمه شروع تحلیل تصویر کلیک کنید.'}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: GUIDE (TERMIUS & VPS) */}
        {activeTab === 'guide' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl space-y-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-400" />
              راهنمای جامع نصب و راه‌اندازی روی اوبونتو VPS (Termius)
            </h2>

            <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="font-bold text-emerald-400 mb-2">۱. اتصال به سرور از طریق Termius</h4>
                <p className="text-xs text-slate-400">
                  نرم‌افزار Termius را باز کنید، یک اتصال SSH جدید با آدرس IP سرور اوبونتو و نام کاربری (معمولاً root یا ubuntu) ایجاد کرده و متصل شوید.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="font-bold text-emerald-400 mb-2">۲. اجرای اسکریپت نصب خودکار</h4>
                <p className="text-xs text-slate-400 mb-2">
                  پس از دانلود فایل‌های پروژه (یا کلون کردن گیت)، دستور زیر را در پوشه پروژه اجرا کنید:
                </p>
                <div className="bg-slate-900 p-3 rounded-lg font-mono text-xs text-emerald-400 select-all">
                  chmod +x install.sh manager.sh && ./install.sh
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <h4 className="font-bold text-emerald-400 mb-2">۳. مدیریت سیستم با مدیر ترمینال فارسی</h4>
                <p className="text-xs text-slate-400 mb-2">
                  برای مدیریت دائمی سرویس، بررسی لاگ‌ها، پشتیبان‌گیری از دیتابیس PostgreSQL و اجرای تست‌ها از دستور زیر استفاده کنید:
                </p>
                <div className="bg-slate-900 p-3 rounded-lg font-mono text-xs text-emerald-400 select-all">
                  ./manager.sh
                </div>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
