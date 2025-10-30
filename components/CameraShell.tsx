'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from './ui/Button';
import LevelIndicator from './LevelIndicator';
import PhotoFrameCard from './PhotoFrameCard';
import { fmtTime } from '@/lib/utils';

type Ratio = '16:9'|'4:3'|'1:1';

export default function CameraShell(){
  const videoRef = useRef<HTMLVideoElement|null>(null);
  const rawCanvasRef = useRef<HTMLCanvasElement|null>(null);
  const [ratio, setRatio] = useState<Ratio>('4:3');
  const [caption, setCaption] = useState('A quick visual note');
  const [captionPos, setCaptionPos] = useState<'BL'|'BC'|'BR'>('BL');
  const [lastShot, setLastShot] = useState<HTMLCanvasElement|null>(null);

  useEffect(()=>{
    (async ()=>{
      try{
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if(videoRef.current){
          (videoRef.current as any).srcObject = stream;
          await videoRef.current.play();
        }
      }catch(e){
        console.warn('Camera denied or unavailable', e);
      }
    })();
    return ()=>{
      const s = (videoRef.current?.srcObject as MediaStream|undefined);
      s?.getTracks().forEach(t=>t.stop());
    }
  },[]);

  function capture(){
    const v = videoRef.current;
    const c = rawCanvasRef.current;
    if(!v || !c) return;
    const vw = v.videoWidth, vh = v.videoHeight;
    const [rw, rh] = ratio.split(':').map(Number);
    const targ = rw/rh;
    let sw = vw, sh = Math.round(vw / targ);
    if (sh > vh){ sh = vh; sw = Math.round(vh * targ); }
    const sx = Math.floor((vw - sw)/2);
    const sy = Math.floor((vh - sh)/2);

    c.width = sw; c.height = sh;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(v, sx, sy, sw, sh, 0, 0, sw, sh);

    const shot = document.createElement('canvas');
    shot.width = c.width; shot.height = c.height;
    shot.getContext('2d')!.drawImage(c,0,0);
    setLastShot(shot);
  }

  const meta = { time: fmtTime(), focal: "26mm", iso: "ISO 200", kv: ratio };

  return (
    <div className="w-full max-w-[720px] mx-auto container-safe">
      <div className="mb-3 text-sm text-[var(--fg-2)]">intoview • note</div>

      <div className="card p-3 md:p-4">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-black">
          <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-0" style={{outline: '1200px solid rgba(0,0,0,0.35)'}} />
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-30">
              <div className="border-r border-border"></div><div className="border-r border-border"></div><div></div>
              <div className="border-t border-border col-span-3"></div>
            </div>
          </div>
          <div className="absolute left-3 right-3 bottom-3 flex items-center justify-center">
            <LevelIndicator />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <Button size="sm" variant={ratio==='16:9'?'primary':'secondary'} onClick={()=>setRatio('16:9')}>16:9</Button>
          <Button size="sm" variant={ratio==='4:3'?'primary':'secondary'} onClick={()=>setRatio('4:3')}>4:3</Button>
          <Button size="sm" variant={ratio==='1:1'?'primary':'secondary'} onClick={()=>setRatio('1:1')}>1:1</Button>
        </div>

        <div className="mt-2 flex gap-2">
          <Button onClick={capture} className="flex-1 h-12 text-base">Capture</Button>
        </div>

        <canvas ref={rawCanvasRef} className="hidden" />
      </div>

      <div className="card mt-3">
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm text-[var(--fg-2)]">Caption</div>
          <div className="flex gap-1">
            <Button size="sm" variant={captionPos==='BL'?'primary':'secondary'} onClick={()=>setCaptionPos('BL')}>BL</Button>
            <Button size="sm" variant={captionPos==='BC'?'primary':'secondary'} onClick={()=>setCaptionPos('BC')}>BC</Button>
            <Button size="sm" variant={captionPos==='BR'?'primary':'secondary'} onClick={()=>setCaptionPos('BR')}>BR</Button>
          </div>
        </div>
        <textarea
          value={caption}
          onChange={(e)=>setCaption(e.target.value)}
          rows={3}
          className="w-full rounded-lg bg-surface1 border border-border p-3 outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)]"
          placeholder="Say something…"
        />
      </div>

      <div className="mt-3">
        <PhotoFrameCard
          image={lastShot}
          caption={caption}
          captionPos={captionPos}
          ratio={"4:3"}
          metadata={meta}
        />
      </div>
    </div>
  );
}
