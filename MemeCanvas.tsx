
import React, { useEffect, useRef } from 'react';
import { MemeState } from '../types';

interface MemeCanvasProps {
  state: MemeState;
  onImageLoad?: (base64: string) => void;
}

const MemeCanvas: React.FC<MemeCanvasProps> = ({ state, onImageLoad }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = state.imageUrl || '';
    
    img.onload = () => {
      imageRef.current = img;
      renderMeme();

      if (onImageLoad) {
        const tempCanvas = document.createElement('canvas');
        const scale = Math.min(1, 1024 / img.width);
        tempCanvas.width = img.width * scale;
        tempCanvas.height = img.height * scale;
        const tCtx = tempCanvas.getContext('2d');
        tCtx?.drawImage(img, 0, 0, tempCanvas.width, tempCanvas.height);
        onImageLoad(tempCanvas.toDataURL('image/jpeg', 0.8));
      }
    };
  }, [state.imageUrl]);

  useEffect(() => {
    renderMeme();
  }, [state.topText, state.bottomText, state.fontSize, state.textColor]);

  const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number) => {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = ctx.measureText(currentLine + " " + word).width;
      if (width < maxWidth) {
        currentLine += " " + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);
    return lines;
  };

  const renderMeme = () => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const size = Math.min(window.innerWidth * 0.9, 600);
    
    // 强制 1:1 比例，通过裁剪或填充适配图片
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    ctx.scale(dpr, dpr);

    // 绘制图片 (Cover 模式)
    const imgRatio = img.width / img.height;
    if (imgRatio > 1) {
      const sw = img.height;
      const sx = (img.width - sw) / 2;
      ctx.drawImage(img, sx, 0, sw, img.height, 0, 0, size, size);
    } else {
      const sh = img.width;
      const sy = (img.height - sh) / 2;
      ctx.drawImage(img, 0, sy, img.width, sh, 0, 0, size, size);
    }

    // 文字样式
    const fontSize = (state.fontSize / 100) * (size / 10);
    ctx.font = `900 ${fontSize}px Impact, "Arial Black", sans-serif`;
    ctx.fillStyle = state.textColor;
    ctx.strokeStyle = 'black';
    ctx.lineWidth = fontSize / 8;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';

    const padding = 20;
    const maxWidth = size - padding * 2;

    // 绘制顶部
    if (state.topText) {
      const lines = wrapText(ctx, state.topText.toUpperCase(), maxWidth);
      lines.forEach((line, i) => {
        const y = padding + (i + 1) * fontSize;
        ctx.strokeText(line, size / 2, y);
        ctx.fillText(line, size / 2, y);
      });
    }

    // 绘制底部
    if (state.bottomText) {
      const lines = wrapText(ctx, state.bottomText.toUpperCase(), maxWidth);
      lines.reverse().forEach((line, i) => {
        const y = size - padding - i * fontSize;
        ctx.strokeText(line, size / 2, y);
        ctx.fillText(line, size / 2, y);
      });
    }
  };

  return (
    <div className="w-full flex items-center justify-center bg-slate-950 rounded-[2.5rem] overflow-hidden relative shadow-2xl magic-glow border-4 border-white/5">
      <canvas ref={canvasRef} className="max-w-full h-auto cursor-crosshair" />
      {!state.imageUrl && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-indigo-500/20">
          <div className="w-20 h-20 border-4 border-dashed border-current rounded-full animate-spin-slow mb-4" />
          <span className="font-black text-xs tracking-widest uppercase">Select Magic Source</span>
        </div>
      )}
    </div>
  );
};

export default MemeCanvas;
