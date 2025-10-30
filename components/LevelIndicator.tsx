'use client';
import React, { useEffect, useRef, useState } from 'react';
import { clamp, lerp } from '@/lib/utils';

export default function LevelIndicator({className}:{className?:string}){
  const canvasRef = useRef<HTMLCanvasElement|null>(null);
  const [roll, setRoll] = useState(0);
  const w = 240, h = 56;

  useEffect(()=>{
    const onOrient = (e: DeviceOrientationEvent)=>{
      const gamma = e.gamma ?? 0;
      setRoll(clamp(gamma, -45, 45));
    };
    const onMouse = (e: MouseEvent)=>{
      const pct = (e.clientX / window.innerWidth) * 2 - 1;
      setRoll(clamp(pct*30, -45, 45));
    };
    if ('DeviceOrientationEvent' in window){
      window.addEventListener('deviceorientation', onOrient);
    } else {
      window.addEventListener('mousemove', onMouse);
    }
    return ()=>{
      window.removeEventListener('deviceorientation', onOrient as any);
      window.removeEventListener('mousemove', onMouse);
    }
  },[]);

  useEffect(()=>{
    const ctx = canvasRef.current?.getContext('2d');
    if(!ctx) return;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvasRef.current!.width = w*dpr;
    canvasRef.current!.height = h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);

    ctx.clearRect(0,0,w,h);

    const r=16;
    const cs = getComputedStyle(document.documentElement);
    const surface2 = cs.getPropertyValue('--surface2').trim() || '#1A1A1F';
    const border = cs.getPropertyValue('--border').trim() || '#2A2A30';
    const accent = cs.getPropertyValue('--accent').trim() || '#59D2C8';

    ctx.fillStyle = surface2;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    roundRect(ctx, 0.5,0.5, w-1, h-1, r);
    ctx.fill(); ctx.stroke();

    const angle = -roll * Math.PI/180;
    const mid = h*0.55;

    ctx.save();
    clipRoundRect(ctx, 1,1, w-2, h-2, r-2);

    ctx.translate(w/2, mid);
    ctx.rotate(angle);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.9;
    ctx.fillRect(-w, 0, w*2, h);
    ctx.globalAlpha = 1;

    const grd = ctx.createLinearGradient(-w, -h, w, h);
    grd.addColorStop(0, 'rgba(255,255,255,0.10)');
    grd.addColorStop(1, 'rgba(255,255,255,0.00)');
    ctx.fillStyle = grd;
    ctx.fillRect(-w, -h, w*2, h*2);

    ctx.restore();

    const bubbleR = 8;
    const bubbleX = w/2 + lerp(-40, 40, (45 - (roll+45)) / 90);
    const bubbleY = mid - 4;
    ctx.beginPath();
    ctx.arc(bubbleX, bubbleY, bubbleR, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fill();

  }, [roll]);

  return <canvas ref={canvasRef} width={w} height={h} className={className} style={{width: w, height: h}}/>;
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
function clipRoundRect(ctx:CanvasRenderingContext2D, x:number,y:number,w:number,h:number,r:number){
  roundRect(ctx,x,y,w,h,r);
  ctx.clip();
}
