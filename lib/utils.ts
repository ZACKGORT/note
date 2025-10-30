export const clamp = (v:number, min:number, max:number)=>Math.min(max, Math.max(min, v));
export const lerp = (a:number, b:number, t:number)=>a + (b-a)*t;
export const fmtTime = ()=> new Date().toISOString();
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
