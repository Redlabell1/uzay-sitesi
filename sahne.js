"use strict";
const C=AYAR.sehir,dive=$(".dive"),map=$("#map"),mc=map.getContext("2d"),wn=$("#win"),wc=wn.getContext("2d"),win=$(".win"),G=S.globe;
const op=(s,a)=>{const e=typeof s=="string"?$(s):s;e.style.opacity=a;e.style.visibility=a<.01?"hidden":"visible"};
yaz("[data-konum]",Math.abs(C.enlem).toFixed(2)+"°"+(C.enlem<0?"s":"n")+" · "+Math.abs(C.boylam).toFixed(2)+"°"+(C.boylam<0?"w":"e"));
const cizgi=[];const ekle=(g,k)=>{const a=g.type=="LineString"?[g.coordinates]:g.type=="Polygon"||g.type=="MultiLineString"?g.coordinates:g.coordinates.flat();a.forEach(l=>cizgi.push({k,l}))};
KARA.features.forEach(f=>ekle(f.geometry,1));SINIR.features.forEach(f=>ekle(f.geometry,0));
const merk=l=>Math.log(Math.tan(Math.PI/4+l*Math.PI/360))*57.2958;
const dms=(v,a,b)=>{const s=v<0?b:a;v=Math.abs(v);const d=v|0,m=(v-d)*60|0,n=Math.round(((v-d)*60-m)*60);return d+"°"+String(m).padStart(2,"0")+"'"+String(n).padStart(2,"0")+'"'+s};

let surX=null,elle=0;const kure=$(".globe");
kure.addEventListener("pointerdown",e=>{surX=[e.clientX,e.clientY];kure.setPointerCapture(e.pointerId)});
kure.addEventListener("pointermove",e=>{if(!surX)return;G.lon0-=(e.clientX-surX[0])*.35;G.lat0=kis(G.lat0+(e.clientY-surX[1])*.25,-60,60);G.hiz=-(e.clientX-surX[0])*8;surX=[e.clientX,e.clientY]});
addEventListener("pointerup",()=>surX=null);G.lon0=-30;G.lat0=12;

// Tek izdusum: kure buyudukce haritaya donusur, arada atlama olmaz
const F0=C.enlem/57.2958,sF=Math.sin(F0),cF=Math.cos(F0);
const nokta=(lo,la)=>{const q=(lo-C.boylam)/57.2958,a=la/57.2958,ca=Math.cos(a),sa=Math.sin(a),cd=Math.cos(q);return[ca*Math.sin(q),-(cF*sa-sF*ca*cd),sF*sa+cF*ca*cd]};
const yol3=cizgi.map(z=>{const v=new Float64Array(z.l.length*3);z.l.forEach((n,i)=>v.set(nokta(n[0],n[1]),i*3));return{k:z.k,v}});
const irtifa=(()=>{const X=[0,.1,.2,.239,.283,.327,.407,.495,.583,.68,1],Y=[9.483,9.483,9.425,9.388,8.62,7.286,4.153,3.343,2.525,.7,.7],n=X.length,h=[],s=[],m=[];
  for(let i=0;i<n-1;i++){h[i]=X[i+1]-X[i];s[i]=(Y[i+1]-Y[i])/h[i]}m[0]=0;m[n-1]=0;for(let i=1;i<n-1;i++)m[i]=s[i-1]*s[i]<=0?0:2*s[i-1]*s[i]/(s[i-1]+s[i]);
  return p=>{let i=0;while(i<n-2&&p>X[i+1])i++;const t=(p-X[i])/h[i],a=t*t,b=a*t;return Math.exp((2*b-3*a+1)*Y[i]+(b-2*a+t)*h[i]*m[i]+(3*a-2*b)*Y[i+1]+(b-a)*h[i]*m[i+1])}})();
function haritaCiz(km,r){
  const w=map.width=Math.round(W*1.6),h=map.height=H,c=mc,X0=w/2,Y0=h/2,sol=(w-W)/2,pd=r/57.2958,pl=pd*cF,yakin=1-yum(1900,3200,km);
  // enlem ve boylam agi
  const ad=[.02,.05,.1,.25,.5,1,2,5,10,30].find(s=>s*pl>=105)||30,yb=Math.min(180,w*.62/pl),ye=Math.min(89,h*.72/pd);
  const egri=(f,a,b)=>{let on=false;for(let i=0;i<=40;i++){const n=f(a+(b-a)*i/40);if(n[2]<=0){on=false;continue}c[on?"lineTo":"moveTo"](X0+n[0]*r,Y0+n[1]*r);on=true}};
  const l0=Math.max(-85,C.enlem-ye),l1=Math.min(85,C.enlem+ye),buyuk=v=>Math.abs(Math.round(v/ad))%5==0;c.lineWidth=1;
  for(const q of[0,1]){c.strokeStyle=q?"#ffffff2e":"#ffffff10";c.beginPath();
    for(let o=Math.ceil((C.boylam-yb)/ad)*ad;o<=C.boylam+yb;o+=ad)if(buyuk(o)==!!q)egri(a=>nokta(o,a),l0,l1);
    for(let l=Math.ceil(l0/ad)*ad;l<=l1;l+=ad)if(buyuk(l)==!!q)egri(a=>nokta(a,l),C.boylam-yb,C.boylam+yb);c.stroke()}
  // kiyilar ve sinirlar
  for(const q of[0,1]){const g=q?.72:.26*(1-yum(3600,7000,km));if(g<.01)continue;c.strokeStyle=`rgba(255,255,255,${g})`;c.lineWidth=q?1.1:.8;c.lineJoin="round";c.beginPath();
    for(const z of yol3){if(z.k!=q)continue;const v=z.v;let on=false;for(let i=0;i<v.length;i+=3){if(v[i+2]<=0){on=false;continue}c[on?"lineTo":"moveTo"](X0+v[i]*r,Y0+v[i+1]*r);on=true}}c.stroke()}
  if(r<w){c.strokeStyle="rgba(143,169,221,.6)";c.lineWidth=1.2;c.beginPath();c.arc(X0,Y0,r,0,7);c.stroke()}
  if(yakin>.01){c.globalAlpha=yakin;const K=44,x0=sol+K,x1=sol+W-K,y1=h-K;c.strokeStyle="#ffffff1c";c.lineWidth=1;c.strokeRect(x0+.5,K+.5,x1-x0,y1-K);
    c.strokeStyle="#ffffffa0";c.beginPath();for(const[x,yy,a,b]of[[x0,K,1,1],[x1,K,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){c.moveTo(x+16*a,yy);c.lineTo(x,yy);c.lineTo(x,yy+16*b)}c.stroke();
    c.fillStyle="#8a8a8a";c.font="10px 'Geist Mono', monospace";const et=(v,a,b)=>ad>=1?Math.abs(Math.round(v))+"\u00b0"+(v<0?b:a):dms(v+1e-7,a,b).replace(/\d\d"/,"");
    const lb=C.enlem-(y1-Y0-8)/pd,ll=C.boylam-(X0-x0-8)/pl;
    for(let o=Math.ceil((C.boylam-yb)/ad)*ad;o<=C.boylam+yb;o+=ad){const x=X0+nokta(o,lb)[0]*r;if(x>x0+30&&x<x1-40)c.fillText(et(o,"e","w"),x+4,y1-8)}
    for(let l=Math.ceil(l0/ad)*ad;l<=l1;l+=ad){const yy=Y0+nokta(ll,l)[1]*r;if(yy>K+20&&yy<y1-24)c.fillText(et(l,"n","s"),x0+8,yy-4)}c.globalAlpha=1}
  const ua=(1-yum(2600,4200,km))*yum(420,900,km);if(ua>.01){const n=nokta(32.4,39.75);c.globalAlpha=ua*.6;c.fillStyle="#fff";c.font="13px Geist, sans-serif";c.letterSpacing="4px";c.textAlign="center";c.fillText("T\u00fcrkiye",X0+n[0]*r,Y0+n[1]*r);c.letterSpacing="0px";c.textAlign="left";c.globalAlpha=1}
  const sa=1-yum(420,900,km);if(sa>.01){c.globalAlpha=sa;c.font="11px 'Geist Mono', monospace";for(const[n,la,lo]of AYAR.yerler){const q=nokta(lo,la),x=X0+q[0]*r,yy=Y0+q[1]*r;if(Math.hypot(x-X0,yy-Y0)<60)continue;c.fillStyle="#fff";c.beginPath();c.arc(x,yy,2,0,7);c.fill();c.fillStyle="#a0a0a0";c.fillText(n,x+7,yy+4)}
    const t=performance.now()/700;[[11,.75],[23,.4],[39,.18]].forEach(([q,g],i)=>{c.strokeStyle=`rgba(255,255,255,${g})`;c.lineWidth=1;c.beginPath();c.arc(X0,Y0,q+Math.sin(t-i)*1.4,0,7);c.stroke()});c.fillStyle=AYAR.vurgu;c.beginPath();c.arc(X0,Y0,2.6,0,7);c.fill();
    c.strokeStyle="#ffffff60";c.beginPath();c.moveTo(X0+9,Y0-8);c.lineTo(X0+38,Y0-31);c.lineTo(X0+60,Y0-31);c.stroke();c.fillStyle="#d8d8d8";c.font="600 15px Geist, sans-serif";c.fillText(C.ad,X0+66,Y0-26);c.globalAlpha=1}
  const kp=r/6371,say=[2000,1000,500,200,100,50,20,10,5,2,1,.5,.2].find(n=>n*kp<130)||.2;
  $(".scale i").style.width=say*kp+"px";$(".scale small").textContent=say<1?say*1000+" m":say.toLocaleString("en")+" km";const ol=km*6750,bs=Math.pow(10,Math.floor(Math.log10(ol))-1);$(".scale span").textContent="1:"+(Math.round(ol/bs)*bs).toLocaleString("en");
  $(".coords").textContent=km>3200?Math.round(C.enlem)+"\u00b0n  "+Math.round(C.boylam)+"\u00b0e":dms(C.enlem,"n","s")+"  "+dms(C.boylam,"e","w");
  const mh=$(".mh");mh.style.opacity=1-yum(150,500,km);mh.textContent=hava.ruz==null?"":`clouds ${Math.round(hava.bulut*100)}% \u00b7 ${/rain|drizzle|storm|snow/.test(adi(hava.kod))?adi(hava.kod):"dry"} \u00b7 ${Math.round(hava.ruz)} km/h`;
}
// Hava
const hava={kod:0,gun:0,bulut:0};
const adi=k=>k==0?"clear":k<3?"partly cloudy":k==3?"overcast":k<49?"foggy":k<58?"drizzle":k<68||k>79&&k<83?"rain":k<78||k==85||k==86?"snow":"storm";
const im2=(k,g)=>k==0?(g?"☀":"☾"):k<3?(g?"⛅":"☁"):k<49?"☁":k<68||k>79&&k<83?"☂":k<87?"❄":"⚡";
async function havaAl(){try{const u=`https://api.open-meteo.com/v1/forecast?latitude=${C.enlem}&longitude=${C.boylam}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,is_day,cloud_cover&hourly=temperature_2m,weather_code,is_day&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=2`;
  const v=await(await fetch(u)).json(),n=v.current,q=v.daily;hava.kod=n.weather_code;hava.gun=n.is_day;hava.bulut=n.cloud_cover/100;hava.ruz=n.wind_speed_10m;
  $(".wx-temp").firstChild.data=Math.round(n.temperature_2m);$(".wx-side h4").textContent=adi(n.weather_code);
  $(".wx-more").textContent=`feels ${Math.round(n.apparent_temperature)}°  ·  ${Math.round(q.temperature_2m_max[0])}° / ${Math.round(q.temperature_2m_min[0])}°  ·  ${Math.round(n.wind_speed_10m)} km/h  ·  ${n.relative_humidity_2m}% humid`;
  const i0=Math.max(0,v.hourly.time.findIndex(t=>t>n.time)-1);$(".hours").innerHTML="";for(let i=0;i<12;i++){const j=i0+i,l=document.createElement("li"),s=document.createElement("small"),z=document.createElement("span"),b=document.createElement("b");s.textContent=i?v.hourly.time[j].slice(11,13):"now";z.textContent=im2(v.hourly.weather_code[j],v.hourly.is_day[j]);b.textContent=Math.round(v.hourly.temperature_2m[j])+"°";l.append(s,z,b);$(".hours").append(l)}
  const T=s=>new Date(s).getTime(),si=T(n.time),sr=q.sunrise.map(T),ss=q.sunset.map(T);let a,b,ad;if(si<sr[0]){a=ss[0]-864e5;b=sr[0];ad="sunrise"}else if(si<ss[0]){a=sr[0];b=ss[0];ad="sunset"}else{a=ss[0];b=sr[1];ad="sunrise"}
  const o=kis((si-a)/(b-a)),kl=(b-si)/6e4,on=$(".arc .on"),L=on.getTotalLength(),pt=on.getPointAtLength(L*o);on.style.strokeDasharray=L*o+" 999";$(".arc circle").setAttribute("cx",pt.x);$(".arc circle").setAttribute("cy",pt.y);
  const sa=x=>new Date(x).toTimeString().slice(0,5),y=$(".arc-t").children;y[0].textContent=sa(a);y[1].textContent=`${ad} in ${kl/60|0}h ${Math.round(kl%60)}m`;y[2].textContent=sa(b);
}catch(e){$(".wx-side h4").textContent="sky is offline"}}
havaAl();setInterval(havaAl,9e5);
const wy=Array.from({length:130},()=>[R(),R(),R(),R()*6]),dam=Array.from({length:140},()=>[R(),R(),.5+R()]),blt=Array.from({length:14},()=>[R(),.15+R()*.6,.15+R()*.25,R()]);
const evre=(()=>{const g=(Date.now()/864e5-10962.76)/29.53059;return g-Math.floor(g)})();
function gokPencere(t){const w=wn.width=Math.max(2,win.offsetWidth),h=wn.height=Math.max(2,win.offsetHeight),c=wc,g=c.createLinearGradient(0,0,w*.5,h);
  (hava.gun?["#2c5f9e","#6fa3d6","#c6dcee"]:["#10142b","#1a2142","#363f60"]).forEach((r,i)=>g.addColorStop(i/2,r));c.fillStyle=g;c.fillRect(0,0,w,h);
  const X=w*.86,Y=h*.8,q=Math.min(w,h)*.3;
  if(hava.gun){const s=c.createRadialGradient(X,h*.25,0,X,h*.25,q*3);s.addColorStop(0,"#fffbe8");s.addColorStop(.18,"#fff3c4aa");s.addColorStop(1,"#fff0");c.fillStyle=s;c.fillRect(0,0,w,h)}
  else{c.fillStyle="#fff";for(const[x,y,s,f]of wy){c.globalAlpha=(.3+.6*s)*(.7+.3*Math.sin(t*2+f))*(1-hava.bulut*.7);const a=x*w,b=y*h,z=s>.9?1.6:1;c.fillRect(a,b,z,z);if(s>.93){c.globalAlpha*=.5;c.fillRect(a-5,b+.4,12,.7);c.fillRect(a+.4,b-5,.7,12)}}c.globalAlpha=1;
    c.save();c.globalAlpha=S.ay??1;c.beginPath();c.arc(X,Y,q,0,7);c.clip();c.fillStyle="#272a35";c.fillRect(X-q,Y-q,q*2,q*2);c.fillStyle="#e9e4d2";c.beginPath();const ar=evre<.5,k=Math.cos(evre*6.283);c.arc(X,Y,q,-Math.PI/2,Math.PI/2,!ar);c.ellipse(X,Y,Math.abs(k)*q,q,0,Math.PI/2,-Math.PI/2,ar?k>0:k<0);c.fill();c.fillStyle="#00000014";for(const[a,b,r]of[[-.3,-.4,.13],[.35,-.1,.18],[-.1,.35,.2],[.1,-.65,.08]]){c.beginPath();c.arc(X+a*q,Y+b*q,r*q,0,7);c.fill()}c.restore()}
  if(hava.bulut>.2){for(const[x,y,r,f]of blt){const a=((x+t*.006*(1+f))%1.4-.2)*w,s=r*Math.max(w,h),z=c.createRadialGradient(a,y*h,0,a,y*h,s);z.addColorStop(0,hava.gun?`rgba(255,255,255,${.5*hava.bulut})`:`rgba(120,130,160,${.13*hava.bulut})`);z.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=z;c.fillRect(a-s,y*h-s,s*2,s*2)}}
  const n=adi(hava.kod);if(/rain|drizzle|storm/.test(n)){c.strokeStyle="#cfe0ff66";c.beginPath();for(const[x,y,v]of dam){const b=((y+t*v*1.3)%1)*h;c.moveTo(x*w,b);c.lineTo(x*w-3,b+16*v)}c.stroke()}
  if(n=="snow"){c.fillStyle="#fff";for(const[x,y,v]of dam){c.beginPath();c.arc((x+Math.sin(t+y*9)*.01)*w,((y+t*v*.09)%1)*h,v*1.6,0,7);c.fill()}}
}

function sehirIsik(t){if(G.a<.05)return;const k=57.2958,d=(C.boylam-G.lon)/k,a=C.enlem/k,b=G.lat/k,z=Math.sin(b)*Math.sin(a)+Math.cos(b)*Math.cos(a)*Math.cos(d);if(z<0)return;const x=G.cx+Math.cos(a)*Math.sin(d)*G.r,y=G.cy-(Math.cos(b)*Math.sin(a)-Math.sin(b)*Math.cos(a)*Math.cos(d))*G.r,q=(t*.6)%1;fc.globalAlpha=G.a;fc.fillStyle=AYAR.vurgu;fc.beginPath();fc.arc(x,y,3.5,0,7);fc.fill();fc.globalAlpha=G.a*(1-q);fc.strokeStyle=AYAR.vurgu;fc.lineWidth=1.5;fc.beginPath();fc.arc(x,y,4+q*22,0,7);fc.stroke();fc.globalAlpha=1}
function sahneKare(t,dt){
  const r=dive.getBoundingClientRect(),yol=r.height-H,p=kis(-r.top/yol),gorunur=r.top<H&&r.bottom>0;S.dp=p;if(!gorunur){G.a=0;return}
  const don=yum(.08,.2,p),km=irtifa(p),b=Math.min(H,W*1.3)*.31;
  if(!surX){G.hiz+=(6-G.hiz)*Math.min(1,dt*1.5);G.lon0+=G.hiz*dt*(1-don)}
  let f=((C.boylam-G.lon0+540)%360+360)%360-180;G.lon=G.lon0+f*don;G.lat=kar(G.lat0,C.enlem,don);G.r=b*13135/km;G.cx=W/2;G.cy=r.top>0?r.top+H/2:H/2;G.a=1-yum(.17,.235,p);
  kure.style.scale=Math.min(G.r,H*2)/(H*.31);op(kure,G.a);kure.style.pointerEvents=don<.5?"auto":"none";
  const hud=1-yum(.09,.15,p);op(".hud-l",hud);op(".hud-r",hud);op(".hint",hud);
  const cue=$(".cue");op(cue,p<.5?hud:yum(.69,.72,p)*(1-yum(.77,.8,p)));cue.firstChild.textContent=p<.5?"scroll to fly into "+C.ad:"scroll to see what i'm up to";
  const ma=yum(.16,.22,p)*(1-yum(.575,.64,p));op(map,ma);op(".map-hud",yum(.25,.285,p)*(1-yum(.47,.53,p)));
  const egim=75*yum(.41,.6,p),rad=egim/57.2958,ufuk=H/2-H/2*Math.cos(rad)*900/(900+H/2*Math.sin(rad));
  if(ma>.01){haritaCiz(km,G.r);map.style.transform=egim>.05?`perspective(900px) rotateX(${egim}deg)`:"none"}
  op(".alt",yum(.15,.2,p)*(1-yum(.6,.64,p)));$(".alt b").textContent=km>100?Math.round(km).toLocaleString("en")+" km":(Math.round(km*100)*10).toLocaleString("en")+" m";
  // Ufkun ustunde gokyuzu, sonra yuvarlak pencere, ucak penceresi, kapak karesi
  const wa=yum(.415,.44,p)*(1-yum(.87,.92,p));op(win,wa);
  if(wa>.01){const m=yum(.5,.583,p),a=yum(.6,.67,p),k=yum(.79,.86,p),ph=Math.min(H*.56,W*.7),pw=ph*.82,kb=Math.min(W*.25,H*.56);S.ay=m;
    let w=kar(W,W*.6,m),h=kar(ufuk,H*.485,m),y=kar(0,H*.09,m),q=kar(0,H*.1,m);w=kar(w,pw,a);h=kar(h,ph,a);y=kar(y,H*.17,a);q=kar(q,pw*.42,a);let x=(W-w)/2;w=kar(w,kb,k);h=kar(h,kb*1.04,k);x=kar(x,W*.225,k);y=kar(y,H*.2,k);q=kar(q,46,k);
    win.style.cssText+=`;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${q}px;--rim:${a*(1-k)}`;gokPencere(t)}
  const wx=yum(.64,.69,p)*(1-yum(.77,.81,p));op(".wx",wx);$(".wx").style.transform=`translateY(${(1-yum(.64,.69,p))*30}px)`;
  const ro=yum(.8,.88,p),o=$(".room");o.style.backgroundColor=`rgba(10,10,11,${ro})`;op(o,ro);o.style.zIndex=0;win.style.zIndex=1;$(".room-b").style.transform=`translateY(${(1-ro)*40}px)`;op(".orbit",yum(.88,.94,p));
  const ra2=[[0,.5],[.5,.79],[.79,1]],bt=$$(".rail button");let sec=p<.5?0:p<.79?1:2;bt.forEach((e,i)=>{e.classList.toggle("on",i==sec);$("u",e).style.setProperty("--p",kis((p-ra2[i][0])/(ra2[i][1]-ra2[i][0])))});
}
$$(".rail button").forEach(b=>b.onclick=()=>scrollTo({top:dive.offsetTop+(dive.offsetHeight-H)*b.dataset.g,behavior:"smooth"}));
{const s=$(".flowers"),g=(x,y,r)=>{let d="";for(let k=0;k<4;k++){const q=r*(1-k*.24);d+=`<path d="M${x-q} ${y}C${x-q} ${y-q*1.3} ${x+q} ${y-q*1.3} ${x+q} ${y}C${x+q*.7} ${y+q} ${x-q*.7} ${y+q} ${x-q} ${y}" transform="rotate(${k*52} ${x} ${y})"/>`}return d};s.innerHTML=g(70,30,10)+g(105,44,13)+g(140,26,12)+g(172,46,14)+'<path d="M10 54C60 60 90 48 200 58M88 52l-14-9M124 54l10-14M40 56l-12-10"/>'}

// Discord (Lanyard)
const dur={online:"online",idle:"idle",dnd:"do not disturb",offline:"offline"},renk={online:"#3ba55d",idle:"#f0b232",dnd:"#f04747",offline:"#80848e"};
function durum(s){$$("[data-nokta]").forEach(x=>x.dataset.s=s);yaz("[data-durum]",dur[s]+" on discord");yaz("[data-durum2]",dur[s]);$(".room").style.setProperty("--dc",renk[s])}
$$("[data-discord]").forEach(a=>a.href=AYAR.discordId?"https://discord.com/users/"+AYAR.discordId:"https://discord.com/app");yaz("[data-dad]",AYAR.discordAd);yaz("[data-dkul]","discord");
async function dcAl(){if(!/^\d{15,21}$/.test(AYAR.discordId))return durum("offline");try{const v=(await(await fetch("https://api.lanyard.rest/v1/users/"+AYAR.discordId)).json()).data,u=v.discord_user;durum(v.discord_status);yaz("[data-dad]",u.global_name||u.username);yaz("[data-dkul]",u.username);
  if(!AYAR.avatar&&/^\w+$/.test(u.avatar||""))$$("[data-avatar]").forEach(x=>x.style.backgroundImage=`url(https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=128)`);const a=(v.activities||[]).find(x=>x.type!=4);yaz("[data-ust]",a?(a.type==2?"listening to":"playing"):"nothing playing");yaz("[data-ne]",a?(a.type==2&&a.details||a.name):"just here")}catch(e){durum("offline")}}
dcAl();setInterval(dcAl,3e4);