
import React, { useState, useEffect, useRef } from 'react';
import { MemeState, SuggestedCaption, MemeTemplate } from './types';
import { TRENDING_TEMPLATES } from './constants';
import { generateMagicCaptions } from './services/geminiService';
import MemeCanvas from './components/MemeCanvas';
import { Sparkles, Download, Upload, RefreshCw, Type, Copy, Check, Zap, Baby, Settings, Camera, Share2, Wand2 } from 'lucide-react';
import confetti from 'canvas-confetti';

const App: React.FC = () => {
  const [isKidMode, setIsKidMode] = useState(true);
  const [state, setState] = useState<MemeState>({
    imageUrl: TRENDING_TEMPLATES[0].url,
    topText: 'WOW!',
    bottomText: 'A BIG FAT CAT',
    fontSize: 50,
    textColor: '#ffffff',
  });

  const [suggestions, setSuggestions] = useState<SuggestedCaption[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentBase64, setCurrentBase64] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const handleMagicCaption = async () => {
    if (!currentBase64) return;
    setIsAnalyzing(true);
    try {
      const results = await generateMagicCaptions(currentBase64);
      setSuggestions(results);
      if (results.length > 0) {
        applySuggestion(results[0]);
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#a855f7', '#ec4899']
        });
      }
    } catch (error) {
      console.error(error);
      alert("AI 稍微打了个盹，请检查 Netlify 环境变量是否已配置 API_KEY。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applySuggestion = (s: SuggestedCaption) => {
    setState(prev => ({ ...prev, topText: s.top, bottomText: s.bottom }));
  };

  const handleShare = async () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    try {
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) return;

      if (navigator.share) {
        const file = new File([blob], 'meme.png', { type: 'image/png' });
        await navigator.share({
          files: [file],
          title: 'Check out my Meme!',
        });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Meme-${Date.now()}.png`;
        link.click();
      }
    } catch (err) {
      console.error('Share failed:', err);
    }
  };

  return (
    <div className={`min-h-screen transition-all duration-700 flex flex-col items-center p-4 md:p-10 ${isKidMode ? 'bg-[#1e1b4b]' : 'bg-[#020617]'}`}>
      
      {/* 头部控制 */}
      <header className="w-full max-w-4xl flex items-center justify-between mb-8 bg-white/5 backdrop-blur-3xl p-4 rounded-[2rem] border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center rotate-6 shadow-indigo-500/50 shadow-lg">
            <Zap className="text-white fill-white" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-white italic tracking-tight">MEME<span className="text-indigo-400">MAGIC</span></h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Phonics Adventure</p>
          </div>
        </div>

        <button 
          onClick={() => setIsKidMode(!isKidMode)}
          className={`px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-2 ${isKidMode ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'}`}
        >
          {isKidMode ? <Baby size={16}/> : <Settings size={16}/>}
          {isKidMode ? 'Kid Mode' : 'Pro Mode'}
        </button>
      </header>

      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* 左侧：画布区 */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <MemeCanvas state={state} onImageLoad={setCurrentBase64} />
          
          <div className="flex gap-4">
            <button
              onClick={handleMagicCaption}
              disabled={isAnalyzing}
              className="flex-1 h-20 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-[1.5rem] flex items-center justify-center gap-4 text-white font-black text-xl shadow-xl hover:brightness-110 active:scale-95 transition-all disabled:opacity-50"
            >
              {isAnalyzing ? <RefreshCw className="animate-spin" size={24} /> : <Wand2 size={24} />}
              <span>{isAnalyzing ? 'GENERATING...' : 'MAGIC CAPTION'}</span>
            </button>
            <button
              onClick={handleShare}
              className="w-20 h-20 bg-white text-slate-900 rounded-[1.5rem] flex items-center justify-center shadow-xl active:scale-95 transition-all"
            >
              <Share2 size={28} />
            </button>
          </div>
        </div>

        {/* 右侧：设置与模版 */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* AI 建议列表 */}
          {suggestions.length > 0 && (
            <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-right-4 duration-500">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 px-2">Magic Suggestions</h3>
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => applySuggestion(s)}
                  className={`p-5 rounded-2xl text-left transition-all border-2 active:scale-95 ${state.bottomText === s.bottom ? 'bg-indigo-500 border-indigo-400 text-white shadow-lg' : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'}`}
                >
                  <p className="text-[10px] font-black uppercase opacity-60 mb-1">{s.top}</p>
                  <p className="text-sm font-bold leading-snug">{s.bottom}</p>
                </button>
              ))}
            </div>
          )}

          {/* 模版选择 */}
          <div className="bg-white/5 backdrop-blur-xl p-6 rounded-[2rem] border border-white/5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Templates</h3>
              <label className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg cursor-pointer hover:bg-indigo-500/30 transition-colors">
                <Camera size={18} />
                <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if(file) {
                    const r = new FileReader();
                    r.onload = (ev) => setState(p => ({...p, imageUrl: ev.target?.result as string}));
                    r.readAsDataURL(file);
                  }
                }} />
              </label>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {TRENDING_TEMPLATES.map(t => (
                <button
                  key={t.id}
                  onClick={() => setState(p => ({...p, imageUrl: t.url}))}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${state.imageUrl === t.url ? 'border-indigo-500 scale-90' : 'border-transparent opacity-40 hover:opacity-100'}`}
                >
                  <img src={t.url} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
