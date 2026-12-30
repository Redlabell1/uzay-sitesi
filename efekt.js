"use strict";
// Bas, titreme, fareden kacan yildizlar ve parcacik sozler
S.bas=0;S.vurus=0;
const GUC=AYAR.titreme??1,BPM=84;let ortalama=0,veri=null;
Muzik.hazirla=function(){if(this.an)return;const ac=this.ac=this.ac||new AudioContext();this.ana=ac.createGain();this.an=ac.createAnalyser();this.an.fftSize=2048;this.an.smoothingTimeConstant=.55;this.mix=ac.createGain();this.mix.connect(this.an);this.mix.connect(this.ana);this.ana.connect(ac.destination);veri=new Uint8Array(this.an.frequencyBinCount)};
Muzik.seviye=function(){const v=this.sus?0:this.ses;this.el.volume=this.bagli?1:v;if(this.ana)this.ana.gain.setTargetAtTime(this.sentez?v*.9:v,this.ac.currentTime,.03)};
Muzik.baslat=function(){this.cal=true;kok.classList.add("playing");
  if(!this.sentez){if(!this.bagli&&(window.MUZIK_VERI||location.protocol.startsWith("http"))){this.hazirla();this.ac.createMediaElementSource(this.el).connect(this.mix);this.bagli=true;this.seviye()}
    if(this.ac)this.ac.resume();this.el.play().catch(()=>{if(this.el.error)this.sentezle()})}
  else this.ac.resume()};
Muzik.sentezle=function(){if(this.sentez)return;this.sentez=true;this.hazirla();const ac=this.ac;ac.resume();this.seviye();
  const f=ac.createBiquadFilter();f.type="lowpass";f.frequency.value=1100;f.connect(this.mix);
  const gu=ac.createBuffer(1,ac.sampleRate*.08,ac.sampleRate),gd=gu.getChannelData(0);for(let i=0;i<gd.length;i++)gd[i]=(R()*2-1)*Math.pow(1-i/gd.length,3);
  const ak=[[220,261.6,329.6],[174.6,220,261.6],[130.8,196,329.6],[196,246.9,293.7]],kok4=[55,43.65,65.4,49],v=60/BPM,olc=v*4;let n=0,s=ac.currentTime+.08;
  const ses=(tip,h,t,g,at,uz,git)=>{const o=ac.createOscillator(),z=ac.createGain();o.type=tip;o.frequency.setValueAtTime(h,t);z.gain.setValueAtTime(0.0001,t);z.gain.linearRampToValueAtTime(g,t+at);z.gain.exponentialRampToValueAtTime(.0001,t+uz);o.connect(z).connect(git);o.start(t);o.stop(t+uz+.05);return o};
  const koy=()=>{while(s<ac.currentTime+3){const a=n%4;
    ak[a].forEach((h,i)=>{ses("triangle",h,s+i*.05,.09,.7,olc+.9,f);ses("sine",h*2.003,s+i*.05,.03,.9,olc+.9,f)});
    for(const q of[0,1.75,2.5]){const t=s+q*v;ses("sine",150,t,.75,.004,.34,this.mix).frequency.exponentialRampToValueAtTime(46,t+.09);ses("sine",kok4[a],t+.03,.38,.02,v*.95,this.mix)}
    for(let q=.5;q<4;q++){const b=ac.createBufferSource(),z=ac.createGain(),k=ac.createBiquadFilter();k.type="highpass";k.frequency.value=6500;z.gain.value=.07;b.buffer=gu;b.connect(k).connect(z).connect(this.mix);b.start(s+q*v)}
    n++;s+=olc}};koy();setInterval(koy,1000)};
if(window.MUZIK_VERI)Muzik.el.src=window.MUZIK_VERI;

function nabiz(dt,z){let b=0;
  if(Muzik.cal&&Muzik.an){Muzik.an.getByteFrequencyData(veri);for(let i=1;i<7;i++)b+=veri[i];b/=6*255}
  else if(Muzik.cal){const o=(Muzik.t*BPM/60)%1;b=.3+.6*Math.exp(-o*6)}
  ortalama+=(b-ortalama)*Math.min(1,dt*1.6);
  const v=Muzik.cal?kis((b-ortalama)*3.4):0;
  S.vurus=Math.max(S.vurus*Math.exp(-dt*7.5),v);S.bas+=(S.vurus-S.bas)*Math.min(1,dt*22)}
Muzik.bant=function(i,z){if(!this.cal)return 0;if(!this.an)return Math.pow(Math.abs(Math.sin(z*2.1+i*.9)*Math.sin(z*3.7+i*2.3)*Math.cos(z*.9-i*.4)),.8);
  const a=Math.floor(2*Math.pow(1.17,i)),c=Math.max(a+1,Math.floor(2*Math.pow(1.17,i+1)));let m=0;for(let k=a;k<c;k++)m=Math.max(m,veri[k]||0);return Math.pow(m/255,1.6)};
const sars=[$(".hero"),$(".stage")];
function titre(z){const g=S.bas*GUC,x=(Math.sin(z*71)+Math.sin(z*113))*3.2*g,y=(Math.cos(z*83)+Math.sin(z*127))*3.2*g;
  S.sx=x;S.sy=y;for(const e of sars){e.style.translate=g>.01?x.toFixed(2)+"px "+y.toFixed(2)+"px":"none"}
  sars[0].style.scale=g>.01?1+g*.012:"none"}
const _muzikKare=muzikKare;muzikKare=function(dt,z){nabiz(dt,z);_muzikKare(dt,z);titre(z)};

// Yildizlar: bulut gibi kumelenir, fareden kacar, basla parlar
yildiz.length=0;
{const ob=Array.from({length:26},()=>({x:R(),y:R(),r:.05+R()*.13})),nrm=()=>(R()+R()+R()-1.5)/1.5;
 for(let i=0;i<7600;i++){const toz=i<5400;let x=R(),y=R();if(toz&&R()<.62){const o=ob[R()*ob.length|0];x=((o.x+nrm()*o.r*1.5)%1+1)%1;y=((o.y+nrm()*o.r*1.7)%1+1)%1}
  yildiz.push({x,y,z:toz?.55:.7+R()*.9,s:toz?1:0,a:toz?.16+R()*.42:.3+R()*.5,f:R()*6,ox:0,oy:0,g:2.2+R()*R()*2.6})}}
let gokT=0;const ALAN=175;
gokKare=function(t){
  const c=sc,h=S.hold,rs=yum(0,1,h)*24+(h>0?4:0),sy=scrollY,dt=Math.min(.05,Math.max(0,t-gokT)),b=S.bas,zm=1+b*.022*GUC,ex=S.sx||0,ey=S.sy||0;gokT=t;
  c.clearRect(0,0,W,H);c.fillStyle="#fff";const gir=1-Math.exp(-dt*13),cik=1-Math.exp(-dt*1.9),A2=ALAN*ALAN;
  for(const s of yildiz){let x=(s.x*W+t*s.z*5)%W,y=(((s.y*H+t*s.z*2.6-sy*s.z*.07)%H)+H)%H;
    if(h>0){const dx=x-S.hx,dy=y-S.hy,r=Math.hypot(dx,dy)+.01,k=Math.min(2.6,1+rs*rs*9/(r*r)),q=h*h*Math.exp(-r/260)*1.4,co=Math.cos(q),si=Math.sin(q);x=S.hx+(dx*co-dy*si)*k;y=S.hy+(dx*si+dy*co)*k}
    else{const dx=x-S.mx,dy=y-S.my,d=dx*dx+dy*dy;let tx=0,ty=0;if(d<A2){const r=Math.sqrt(d)+.01,it=(ALAN-r)*(.5+.25*S.mv);tx=dx/r*it;ty=dy/r*it}
      const k=tx*tx+ty*ty>s.ox*s.ox+s.oy*s.oy?gir:cik;s.ox+=(tx-s.ox)*k;s.oy+=(ty-s.oy)*k;x=W/2+(x-W/2)*zm+s.ox+ex*s.z;y=H/2+(y-H/2)*zm+s.oy+ey*s.z}
    c.globalAlpha=Math.min(1,s.a*(.75+.25*Math.sin(t*1.6+s.f))*(1+b*.5));
    if(!s.s){const g=s.g;c.drawImage(isik,x-g/2,y-g/2,g,g)}else c.fillRect(x,y,s.s,s.s)}
  c.globalAlpha=1};

// Vurgulu sozler parcaciktan yazilir, satir gecince dagilir
const KN=5200,kx=new Float32Array(KN),ky=new Float32Array(KN),ku=new Float32Array(KN),kv=new Float32Array(KN),kh=new Float32Array(KN);
for(let i=0;i<KN;i++)kh[i]=5+R()*8;
let kSoz="",kNok=null,kAlfa=0,kIlk=true;
function sozNokta(m){const c=document.createElement("canvas"),x=c.getContext("2d",{willReadFrequently:true});let fs=Math.min(88,H*.095);const yz=()=>{x.font=`850 ${fs}px Anybody, Geist, sans-serif`;x.fontStretch="expanded"};yz();const g=x.measureText(m).width;if(g>W*.8)fs*=W*.8/g;yz();
  const w=c.width=Math.ceil(x.measureText(m).width)+8,h=c.height=Math.ceil(fs*1.4);yz();x.textBaseline="middle";x.fillText(m,4,h/2);
  const d=x.getImageData(0,0,w,h).data,l=[];for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2)if(d[(j*w+i)*4+3]>120)l.push(i-w/2,j-h/2);if(!l.length)return null;
  const q=new Float32Array(KN*2);for(let i=0;i<KN;i++){const n=(R()*l.length/2|0)*2;q[i*2]=l[n]+R()*2;q[i*2+1]=l[n+1]+R()*2}return{q,w,h}}
function sozParca(t,dt){
  const ust=scrollY<H*.5&&t-S.patla>2.4,m=ust&&Muzik.cal?$$(".now-line .kw.hook.on").map(e=>e.textContent).join(" ").toLowerCase():"";
  const r=$(".now-line").getBoundingClientRect(),X=W/2,Y=r.top-Math.min(52,H*.056);
  if(m!==kSoz){kSoz=m;if(m){const n=sozNokta(m);if(n){kNok=n;if(kAlfa<.08)for(let i=0;i<KN;i++){kx[i]=X+(R()-.5)*n.w*1.15;ky[i]=Y+(R()-.5)*n.h*.7;ku[i]=(R()-.5)*900;kv[i]=0}}}
    else for(let i=0;i<KN;i++){const a=R()*6.283,v=40+R()*330;ku[i]=Math.cos(a)*v;kv[i]=Math.sin(a)*v-60}}
  kAlfa+=((m?1:0)-kAlfa)*Math.min(1,dt*(m?9:3.6));if(kAlfa<.01||!kNok)return;
  const c=fc,f=Math.exp(-dt*(m?7:1.6)),b=S.bas*GUC,q=kNok.q,s=1+b*.07;c.fillStyle="#fff";c.globalAlpha=kAlfa;
  for(let i=0;i<KN;i++){ku[i]*=f;kv[i]*=f;
    if(m){let tx=X+q[i*2]*s+Math.sin(t*2.4+i)*(.7+b*3),ty=Y+q[i*2+1]*s+Math.cos(t*2.1+i*1.7)*(.7+b*3);const dx=tx-S.mx,dy=ty-S.my,d=dx*dx+dy*dy;if(d<8100&&d>1){const e=Math.sqrt(d),g=(90-e)*.7/e;tx+=dx*g;ty+=dy*g}
      const k=1-Math.exp(-dt*kh[i]);kx[i]+=(tx-kx[i])*k;ky[i]+=(ty-ky[i])*k}
    kx[i]+=ku[i]*dt;ky[i]+=kv[i]*dt;c.fillRect(kx[i],ky[i],1.5,1.5)}
  c.globalAlpha=1}
let kureA=0;
function kureNokta(dt){const g=S.globe,u=$(".dive").getBoundingClientRect();if(S.patla<0||u.top>H||u.bottom<0||g.a<.01){kureA=0;return}
  kureA+=((aktif===g?0:1)-kureA)*Math.min(1,dt*3);if(kureA<.01)return;const c=fc,la=g.lat/57.2958,lo=g.lon/57.2958,sl=Math.sin(la),cl=Math.cos(la);c.fillStyle="#e2e2e2";c.globalAlpha=kureA*g.a*.8;
  for(let i=0;i<9000;i++){const d=gl[i]-lo,cd=Math.cos(d);if(sl*gs[i]+cl*gc[i]*cd<=0)continue;c.fillRect(g.cx+gc[i]*Math.sin(d)*g.r,g.cy-(cl*gs[i]-sl*gc[i]*cd)*g.r,1.4,1.4)}c.globalAlpha=1}
const _suruKare=suruKare;suruKare=function(t,dt){_suruKare(t,dt);kureNokta(dt);if(S.patla>=0)sozParca(t,dt)};