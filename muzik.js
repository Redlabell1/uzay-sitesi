"use strict";
const $=(s,k=document)=>k.querySelector(s), $$=(s,k=document)=>[...k.querySelectorAll(s)];
const kis=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), kar=(a,b,t)=>a+(b-a)*t, yum=(a,b,v)=>{v=kis((v-a)/(b-a));return v*v*(3-2*v)};
const kok=document.documentElement;
kok.style.setProperty("--accent",AYAR.vurgu); document.title=AYAR.ad;
const yaz=(s,m)=>$$(s).forEach(x=>x.textContent=m);
yaz("[data-ad]",AYAR.ad);yaz("[data-ulke]",AYAR.ulke);yaz("[data-altyazi]",AYAR.altyazi);yaz("[data-sehir]",AYAR.sehir.ad);yaz("[data-sarki]",AYAR.muzik.ad);yaz("[data-sanatci]",AYAR.muzik.sanatci);
if(AYAR.avatar)$$("[data-avatar]").forEach(x=>x.style.backgroundImage=`url("${AYAR.avatar}")`);
if(AYAR.muzik.kapak)$$("[data-kapak]").forEach(x=>x.style.backgroundImage=`url("${AYAR.muzik.kapak}")`);

// Müzik: klasörde dosya varsa onu, yoksa sayfanın ürettiği sakin bir sesi çalar.
const Muzik={cal:false,sentez:false,t:0,sure:150,ses:.35,sus:false,bas:AYAR.muzik.baslangic||0,el:new Audio(),
  baslat(){this.cal=true;kok.classList.add("playing");
    if(!this.sentez)this.el.play().catch(()=>{if(this.el.error)this.sentezle()}); else this.ac.resume()},
  dur(){this.cal=false;kok.classList.remove("playing");this.el.pause();this.ac&&this.ac.suspend()},
  gec(){this.cal?this.dur():this.baslat()},
  seviye(){const v=this.sus?0:this.ses;this.el.volume=v;if(this.ana)this.ana.gain.setTargetAtTime(v*.5,this.ac.currentTime,.05)},
  git(t){this.t=t;if(!this.sentez)this.el.currentTime=t+this.bas},
  sentezle(){if(this.sentez)return;this.sentez=true;const ac=this.ac=new AudioContext(),g=this.ana=ac.createGain(),f=ac.createBiquadFilter();f.type="lowpass";f.frequency.value=900;g.gain.value=0;f.connect(g).connect(ac.destination);this.seviye();
    const ak=[[220,261.6,329.6],[174.6,220,261.6],[130.8,196,329.6],[196,246.9,293.7]];let n=0,s=ac.currentTime+.05;
    const koy=()=>{while(s<ac.currentTime+3){ak[n%4].forEach((h,i)=>{for(const o of[1,2.003]){const k=ac.createOscillator(),z=ac.createGain();k.type=o>1?"sine":"triangle";k.frequency.value=h*o;z.gain.setValueAtTime(0,s);z.gain.linearRampToValueAtTime(o>1?.05:.13,s+1.2+i*.2);z.gain.linearRampToValueAtTime(0,s+5);k.connect(z).connect(f);k.start(s);k.stop(s+5.1)}});n++;s+=4}};koy();setInterval(koy,1000)},
  kare(dt){if(this.sentez){if(this.cal)this.t=(this.t+dt)%this.sure}else{this.t=Math.max(0,this.el.currentTime-this.bas);if(this.el.duration)this.sure=Math.max(1,this.el.duration-this.bas)}}
};
Muzik.el.onloadedmetadata=()=>{if(Muzik.bas>=Muzik.el.duration)Muzik.bas=0;Muzik.el.currentTime=Muzik.bas};Muzik.el.onended=()=>{Muzik.el.currentTime=Muzik.bas;if(Muzik.cal)Muzik.el.play()};Muzik.el.onerror=()=>{if(Muzik.cal)Muzik.sentezle()};Muzik.el.src=AYAR.muzik.dosya;Muzik.seviye();
$$("[data-play]").forEach(b=>b.onclick=()=>Muzik.gec());
$("[data-sessiz]").onclick=()=>{Muzik.sus=!Muzik.sus;Muzik.seviye();$("[data-sessiz]").style.opacity=Muzik.sus?.4:1};
const vol=$(".vol input"),seek=$(".seek");vol.style.setProperty("--f","35%");
vol.oninput=()=>{Muzik.ses=+vol.value;Muzik.sus=false;Muzik.seviye();vol.style.setProperty("--f",vol.value*100+"%")};
seek.oninput=()=>Muzik.git(seek.value*Muzik.sure);

// Sözler
const tam=$(".full"),ic=$("div",tam);let satir=-2;
AYAR.sozler.forEach(([t,s])=>{const p=document.createElement("p");p.textContent=s.replace(/\*/g,"");p.onclick=()=>Muzik.git(t);ic.append(p)});
const tamAc=()=>{tam.hidden=!tam.hidden;satir=-2};
$$("[data-tam]").forEach(b=>b.onclick=tamAc);$(".full .ib").onclick=tamAc;
addEventListener("keydown",e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key=="l")tamAc();if(e.key=="Escape"&&!tam.hidden)tamAc();if(e.key==" "&&kok.dataset.state=="in"&&e.target.tagName!="BUTTON"){e.preventDefault();Muzik.gec()}});
const sureYaz=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
function sozKare(){
  const L=AYAR.sozler,t=Muzik.t;let i=-1;while(i+1<L.length&&L[i+1][0]<=t)i++;
  const p=$(".now-line");
  if(i!==satir){satir=i;const s=L[Math.max(i,0)][1];p.textContent="";let kanca=false;
    s.split(" ").forEach(w=>{const k=document.createElement("span");k.className="kw";if(w.startsWith("*"))kanca=true;if(kanca)k.classList.add("hook");if(w.endsWith("*"))kanca=false;[...w.replace(/\*/g,"")].forEach((c,j)=>{const h=document.createElement("span");h.className="kc";h.style.setProperty("--c",j);h.textContent=c;k.append(h)});p.append(k," ")});
    const n=(L[Math.max(i,0)+1]||["",""])[1].replace(/\*/g,"");$(".next-line").textContent=n;$("[data-mini]").textContent=s.replace(/\*/g,"");
    [...ic.children].forEach((x,j)=>x.classList.toggle("on",j==i));if(!tam.hidden&&i>=0)ic.children[i].scrollIntoView({block:"center",behavior:"smooth"})}
  if(i>=0){const uz=Math.min(4,((L[i+1]||[t+4])[0]-L[i][0])*.75),k=$$(".kw",p);k.forEach((w,j)=>w.classList.toggle("on",t-L[i][0]>=uz*j/k.length))}
}
const cub=new Float32Array(32);
function muzikKare(dt,z){
  Muzik.kare(dt);sozKare();
  yaz("[data-sure]",sureYaz(Muzik.t)+" / "+sureYaz(Muzik.sure));
  const o=Muzik.t/Muzik.sure;if(document.activeElement!=seek||!seek.matches(":active"))seek.value=o;seek.style.setProperty("--f",o*100+"%");
  for(let i=0;i<32;i++){const h=Muzik.bant(i,z);cub[i]+=(h-cub[i])*Math.min(1,dt*9)}
  $$(".viz").forEach(c=>{const x=c.getContext("2d"),n=c.width>60?32:6;x.clearRect(0,0,c.width,c.height);x.fillStyle="#ddd";for(let i=0;i<n;i++){const h=2+cub[i]*(c.height-4);x.globalAlpha=.35+cub[i]*.65;x.fillRect(i*c.width/n,(c.height-h)/2,2.5,h)}});
}