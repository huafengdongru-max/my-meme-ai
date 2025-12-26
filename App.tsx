
import React, { useState, useEffect } from 'react';
import { MemeState, SuggestedCaption, MemeTemplate } from './types';
import { TRENDING_TEMPLATES } from './constants';
import { generateMagicCaptions } from './services/geminiService';
import MemeCanvas from './components/MemeCanvas';
import { Sparkles, Download, Upload, RefreshCw, Type, Copy, Check, Zap, Baby, Settings, Camera, Share2 } from 'lucide-react';

const App: React.FC = () => {
  const [isKidMode, setIsKidMode] = useState(true);
  const [state, setState] = useState<MemeState>({
    imageUrl: TRENDING_TEMPLATES[0].url,
    topText: 'WOW!',
    bottomText: 'I CAN READ THIS',
    fontSize: 45,
    textColor: '#ffffff',
  });

  const [suggestions, setSuggestions] = useState<SuggestedCaption[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentBase64, setCurrentBase64] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleTemplateSelect = (template: MemeTemplate) => {
    setState(prev => ({ ...prev, imageUrl: template.url }));
    setSuggestions([]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setState(prev => ({ ...prev, imageUrl: event.target?.result as string }));
        setSuggestions([]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMagicCaption = async () => {
    if (!currentBase64) return;
    setIsAnalyzing(true);
    try {
      const results = await generateMagicCaptions(currentBase64);
      setSuggestions(results);
      if (results.length > 0) {
        applySuggestion(results[0]);
      }
    } catch (error) {
      console.error(error);
      alert("魔法稍微打了个盹，请确保已在 Netlify 设置中添加 API_KEY 环境变量。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applySuggestion = (s: SuggestedCaption) => {
    setState(prev => ({
      ...prev,
      topText: s.top,
      bottomText: s.bottom
    }));
  };

  const downloadMeme = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = `MemeMagic-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  const copyToClipboard = async () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      try {
        const dataUrl = canvas.toDataURL('image/png');
        const response = await fetch(dataUrl);
        const blob = await response.blob();
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (err) {
        console.error('无法复制图片:', err);
        alert("由于浏览器限制，请尝试长按图片保存或直接下载。");
      }
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 border-8 border-white/5 border-t-indigo-500 rounded-full animate-spin"></div>
            <Sparkles className="absolute inset-0 m-auto text-indigo-400 animate-pulse" size={32} />
          </div>
          <p className="text-white font-black animate-pulse text-2xl tracking-widest uppercase italic">MAGIC LOADING...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-4 md:p-8 flex flex-col items-center transition-colors duration-1000 ${isKidMode ? 'bg-[#1e1b4b]' : 'bg-[#020617]'}`}>
      
      {/* 顶部导航 */}
      <nav className="w-full max-w-6xl flex justify-between items-center mb-8 bg-white/5 backdrop-blur-2xl p-4 md:p-6 rounded-[2rem] border border-white/10 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg rotate-3">
            <Zap className="text-white fill-white" size={24} />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-2xl font-black text-white leading-none italic uppercase">Meme<span className="text-indigo-400">Magic</span></h1>
            <p className="text-[10px] text-slate-400 font-bold tracking-[0.2em] uppercase mt-1">AI Phonics Lab</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => setIsKidMode(!isKidMode)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black transition-all active:scale-95 ${isKidMode ? 'bg-indigo-500 text-white shadow-xl shadow-indigo-500/20' : 'bg-slate-800 text-slate-400 border border-white/5'}`}
          >
            {isKidMode ? <Baby size={20} /> : <Settings size={20} />}
            <span className="text-sm uppercase tracking-wider">{isKidMode ? 'Kid Mode' : 'Pro Mode'}</span>
          </button>
        </div>
      </nav>

      <main className="w-full max-w-6xl flex flex-col gap-8 lg:flex-row lg:items-start">
        
        {/* 画布与主控区 */}
        <div className="flex-1 flex flex-col gap-6">
          <div className={`bg-slate-900 rounded-[3rem] p-4 border-4 transition-all duration-700 shadow-2xl overflow-hidden relative ${isKidMode ? 'border-indigo-500/30' : 'border-white/5'}`}>
            <MemeCanvas state={state} onImageLoad={setCurrentBase64} />
            {isKidMode && (
              <div className="absolute top-6 right-6 z-10 animate-bounce">
                <div className="bg-white text-indigo-600 px-4 py-2 rounded-full font-black text-xs shadow-xl border-2 border-indigo-100 flex items-center gap-2">
                  <Sparkles size={14} /> 太棒了!
                </div>
              </div>
            )}
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={handleMagicCaption}
              disabled={isAnalyzing}
              className="flex-1 h-20 md:h-24 relative overflow-hidden bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-[2rem] font-black text-xl md:text-2xl flex items-center justify-center gap-4 shadow-xl active:scale-95 disabled:opacity-50 transition-all group"
            >
              {isAnalyzing ? <RefreshCw className="animate-spin" size={28} /> : <Sparkles className="group-hover:rotate-12 transition-transform" size={28} />}
              <span>{isAnalyzing ? "MAGIC..." : "AI MAGIC"}</span>
            </button>
            <button
              onClick={downloadMeme}
              className="w-20 h-20 md:w-24 md:h-24 bg-white text-slate-900 rounded-[2rem] flex items-center justify-center shadow-xl active:scale-95 transition-all hover:bg-slate-50"
              title="下载图片"
            >
              <Download size={32} />
            </button>
            <button
              onClick={copyToClipboard}
              className={`w-20 h-20 md:w-24 md:h-24 rounded-[2rem] flex items-center justify-center shadow-xl active:scale-95 transition-all ${copySuccess ? 'bg-green-500 text-white' : 'bg-slate-800 text-white hover:bg-slate-700'}`}
              title="复制到剪贴板"
            >
              {copySuccess ? <Check size={32} /> : <Share2 size={32} />}
            </button>
          </div>

          {/* 建议区域 */}
          {suggestions.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => applySuggestion(s)}
                  className={`p-6 rounded-[2rem] border-4 transition-all text-left shadow-lg active:scale-95 group ${state.bottomText === s.bottom ? 'bg-indigo-600 border-indigo-400 scale-[1.02]' : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'}`}
                >
                  <p className={`text-[10px] font-black uppercase mb-1 tracking-widest ${state.bottomText === s.bottom ? 'text-indigo-200' : 'text-indigo-400'}`}>{s.top}</p>
                  <p className="text-white text-xl font-black leading-tight group-hover:translate-x-1 transition-transform">{s.bottom}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 侧边设置栏 (仅专家模式) */}
        {!isKidMode && (
          <div className="w-full lg:w-96 flex flex-col gap-6 animate-in fade-in slide-in-from-right-4">
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/10 shadow-xl">
              <h2 className="text-white text-xs font-black mb-6 flex items-center gap-2 uppercase tracking-[0.2em] opacity-40">
                <Type size={14} /> Edit Text
              </h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 font-bold uppercase ml-2">Top Text</label>
                  <input
                    type="text"
                    value={state.topText}
                    onChange={(e) => setState(prev => ({ ...prev, topText: e.target.value }))}
                    className="w-full bg-slate-950/50 border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 font-bold uppercase ml-2">Bottom Text</label>
                  <input
                    type="text"
                    value={state.bottomText}
                    onChange={(e) => setState(prev => ({ ...prev, bottomText: e.target.value }))}
                    className="w-full bg-slate-950/50 border border-white/5 rounded-2xl p-4 text-white font-bold outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/10 shadow-xl">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-white text-xs font-black flex items-center gap-2 uppercase tracking-[0.2em] opacity-40">
                  <Camera size={14} /> Templates
                </h2>
                <label className="cursor-pointer text-indigo-400 hover:text-indigo-300 transition-colors p-2 bg-indigo-500/10 rounded-xl">
                  <Upload size={18} />
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {TRENDING_TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleTemplateSelect(t)}
                    className={`aspect-square rounded-2xl overflow-hidden border-4 transition-all ${state.imageUrl === t.url ? 'border-indigo-500 scale-90' : 'border-transparent opacity-40 hover:opacity-100'}`}
                  >
                    <img src={t.url} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-24 py-12 flex flex-col items-center gap-4 opacity-20 hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-8">
          <div className="h-px w-24 bg-gradient-to-r from-transparent to-white"></div>
          <p className="text-[10px] text-white font-black tracking-[0.8em] uppercase italic">Meme Magic Lab</p>
          <div className="h-px w-24 bg-gradient-to-l from-transparent to-white"></div>
        </div>
      </footer>
    </div>
  );
};

export default App;
