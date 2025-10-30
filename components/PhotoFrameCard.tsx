'use client';
import React, { useMemo, useRef, useEffect } from 'react';
import { Button } from './ui/Button';
import { downloadBlob } from '@/lib/utils';

type CaptionPos = 'BL'|'BC'|'BR';
type ExportRatio = '1:1'|'4:3';

export interface PhotoFrameProps {
  image: HTMLCanvasElement | HTMLImageElement | null;
  caption: string;
  captionPos: CaptionPos;
  ratio: ExportRatio;
  metadata: { time: string; focal?: string; iso?: string; kv?: string };
}

export default function PhotoFrameCard(props: PhotoFrameProps){
  const { image, caption, captionPos, ratio, metadata } = props;
  const canvasRef = useRef<HTMLCanvasElement|null>(null);

  const size = useMemo(()=>{
    return ratio === '1:1' ? { w: 1600, h: 1600 } : { w: 1600, h: 1200 };
  }, [ratio]);

  useEffect(()=>{ draw(); }, [image, caption, captionPos, ratio]);

  function draw(){
    const c = canvasRef.current;
    if(!c) return;
    const ctx = c.getContext('2d');
    if(!ctx) return;
    c.width = size.w; c.height = size.h;
    ctx.fillStyle = '#0E0E10';
    ctx.fillRect(0,0,size.w,size.h);

    const inset = 32; const metaH = 56;
    const imgArea = { x: inset, y: inset, w: size.w - inset*2, h: size.h - inset*2 - metaH };

    if (image){
      const iw = (image as any).videoWidth || (image as any).width;
      const ih = (image as any).videoHeight || (image as any).height;
      const scale = Math.max(imgArea.w/iw, imgArea.h/ih);
      const dw = iw*scale, dh = ih*scale;
      const dx = imgArea.x + (imgArea.w - dw)/2;
      const dy = imgArea.y + (imgArea.h - dh)/2;
      ctx.save(); roundRect(ctx, imgArea.x, imgArea.y, imgArea.w, imgArea.h, 24); ctx.clip();
      ctx.drawImage((image as any), dx, dy, dw, dh);
      ctx.restore();
    }

    ctx.font = "600 32px Inter, system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillStyle = "#EDEDEF";
    ctx.textBaseline = "alphabetic";
    const pad = 28;
    let cx = imgArea.x + pad, cy = imgArea.y + imgArea.h - pad;
    ctx.textAlign = "left";
    if (captionPos === 'BC'){ cx = imgArea.x + imgArea.w/2; ctx.textAlign = 'center'; }
    if (captionPos === 'BR'){ cx = imgArea.x + imgArea.w - pad; ctx.textAlign = 'right'; }
    wrapText(ctx, caption, cx, cy, imgArea.w - pad*2, 36);

    const y0 = size.h - metaH - inset;
    ctx.fillStyle = "#151518"; ctx.strokeStyle = "#2A2A30";
    roundRect(ctx, inset, y0, size.w - inset*2, metaH, 12); ctx.fill(); ctx.stroke();

    ctx.font = "500 18px 'JetBrains Mono', ui-monospace, SFMono-Regular";
    ctx.fillStyle = "#B8B8BE"; ctx.textAlign = "left";
    ctx.fillText(metadata.time, inset+20, y0+36);
    ctx.textAlign = "right";
    const rightText = [metadata.focal, metadata.iso, metadata.kv].filter(Boolean).join("  •  ");
    ctx.fillText(rightText, size.w - inset - 20, y0+36);
  }

  function onExport(){
    draw();
    const c = canvasRef.current; if(!c) return;
    c.toBlob((blob)=>{
      if(!blob) return;
      const fname = `intoview_${ratio.replace(':','-')}_${Date.now()}.png`;
      downloadBlob(blob, fname);
    }, 'image/png', 0.92);
  }

  return (
    <div className="card p-3 md:p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-[var(--fg-2)]">Export • {ratio}</div>
        <Button onClick={onExport} className="h-9 px-3">Export PNG</Button>
      </div>
      <div className="bg-surface2 rounded-xl border border-border aspect-[4/3] w-full max-w-[720px] mx-auto flex items-center justify-center overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-auto max-h-[72vh]"></canvas>
      </div>
    </div>
  );
}

function roundRect(ctx:CanvasRenderingContext2D, x:number,y:number,w:number,h:number,r:number){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}

function wrapText(ctx:CanvasRenderingContext2D, text:string, x:number, y:number, maxWidth:number, lineHeight:number) {
  const words = text.split(' ');
  let line = '';
  const lines:string[] = [];
  for (let n=0;n<words.length;n++){
    const test = line + words[n] + ' ';
    const w = ctx.measureText(test).width;
    if (w > maxWidth && n>0) { lines.push(line.trim()); line = words[n] + ' '; }
    else { line = test; }
  }
  lines.push(line.trim());
  lines.forEach((ln, i)=>{ ctx.fillText(ln, x, y - (lines.length-1-i)*lineHeight); });
}
