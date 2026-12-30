"use strict";
// Kendi .lrc dosyani sayfaya birak: satirlar okunur, sarkinin kesilen 18 saniyesi dusulur (bu tarayicida saklanir)
{try{const s=JSON.parse(localStorage.sozler||"null");if(Array.isArray(s)&&s.length)AYAR.sozler=s}catch{}
addEventListener("dragover",e=>e.preventDefault());addEventListener("drop",async e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(!f||!/\.lrc$/i.test(f.name))return;const l=[];
  for(const r of(await f.text()).split(/\r?\n/)){const m=[...r.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)],y=r.replace(/\[[^\]]*\]/g,"").trim();if(y)for(const q of m){const t=q[1]*60+ +q[2]-(AYAR.muzik.kesik||0);if(t>=0)l.push([t,y])}}
  if(l.length){localStorage.sozler=JSON.stringify(l.sort((a,b)=>a[0]-b[0]));location.reload()}})}