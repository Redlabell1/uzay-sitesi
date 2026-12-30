"use strict";
let W=0,H=0,D=1;const sky=$("#sky"),fx=$("#fx"),sc=sky.getContext("2d"),fc=fx.getContext("2d");
const S={hold:0,basili:false,hx:0,hy:0,patla:-1,mx:-999,my:-999,mv:0,globe:{lon:-40,lat:15,r:200,cx:0,cy:0,a:1,hiz:6}};
function boyut(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,1.5);for(const c of[sky,fx]){c.width=W*D;c.height=H*D;c.getContext("2d").setTransform(D,0,0,D,0,0)}S.hx=W/2;S.hy=H/2}
boyut();
const R=Math.random;
const yildiz=Array.from({length:5600},()=>{const b=R();return{x:R(),y:R(),z:.3+R()*R()*2.2,s:b>.988?2.6:b>.7?1.7:1.2,a:b>.988?.85:.25+R()*.6,f:R()*6}});
const disk=Array.from({length:5200},()=>({r:1.25+Math.pow(R(),.8)*4.6,a:R()*6.283,d:R(),x:R(),y:R(),s:.7+R()*.9,h:R()}));
const isik=document.createElement("canvas");isik.width=isik.height=32;{const x=isik.getContext("2d"),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,"#fff");g.addColorStop(.3,"#ffffff88");g.addColorStop(1,"#fff0");x.fillStyle=g;x.fillRect(0,0,32,32)}

function gokKare(t){
  const c=sc,h=S.hold,rs=yum(0,1,h)*24+(h>0?4:0),sy=scrollY;c.clearRect(0,0,W,H);c.fillStyle="#fff";
  for(const s of yildiz){let x=(s.x*W+t*s.z*5)%W,y=(((s.y*H+t*s.z*2.6-sy*s.z*.07)%H)+H)%H;
    if(h>0){const dx=x-S.hx,dy=y-S.hy,r=Math.hypot(dx,dy)+.01,k=Math.min(2.6,1+rs*rs*9/(r*r)),q=h*h*Math.exp(-r/260)*1.4,co=Math.cos(q),si=Math.sin(q);x=S.hx+(dx*co-dy*si)*k;y=S.hy+(dx*si+dy*co)*k}
    c.globalAlpha=s.a*(.75+.25*Math.sin(t*1.6+s.f));
    if(s.s>2)c.drawImage(isik,x-5,y-5,10,10);else c.fillRect(x,y,s.s,s.s)}
  c.globalAlpha=1;
}
function delikKare(t){
  const h=S.hold;if(h<=.002||S.patla>=0)return;const c=fc,rs=8+yum(0,1,h)*26,X=S.hx,Y=S.hy,v=AYAR.vurgu;
  const g=c.createRadialGradient(X,Y,rs,X,Y,rs*6);g.addColorStop(0,"rgba(222,197,161,"+.28*h+")");g.addColorStop(1,"rgba(222,197,161,0)");c.fillStyle=g;c.fillRect(X-rs*6,Y-rs*6,rs*12,rs*12);
  const ciz=on=>{for(const p of disk){const a=p.a+t*5.5/Math.pow(p.r,1.5)+h*3,sa=Math.sin(a);if((sa>0)!==on)continue;const k=yum(p.d*.55,p.d*.55+.45,h);if(k<=0)continue;
    let x=Math.cos(a)*p.r*rs,y=sa*p.r*rs*.4;if(!on){const r=Math.hypot(x,y)||1,m=Math.sqrt(r*r+rs*rs*1.7)/r;x*=m;y*=m}
    const ux=(p.x-.5)*W*.9,uy=(p.y-.5)*H*.9;x=kar(ux,x,k);y=kar(uy,y,k);const dop=.55+.45*Math.cos(a);
    c.globalAlpha=k*(.18+.7*dop)*(1.25-p.r/6.4);c.fillStyle=p.h>.6?"#f3e2c6":"#cfc7ba";c.fillRect(X+x,Y+y,p.s*1.3,p.s*1.3)}};
  ciz(false);c.globalAlpha=1;c.fillStyle="#000";c.beginPath();c.arc(X,Y,rs,0,7);c.fill();
  c.save();c.shadowColor=v;c.shadowBlur=22;c.strokeStyle="rgba(255,246,230,"+(.25+h*.7)+")";c.lineWidth=1.5+h*2.5;c.beginPath();c.arc(X,Y,rs*1.06,0,7);c.stroke();c.restore();
  ciz(true);c.globalAlpha=1;
  const q=165+h*30;c.strokeStyle="#ffffff1c";c.lineWidth=1;c.beginPath();c.arc(X,Y,q,0,7);c.stroke();c.strokeStyle=v;c.lineWidth=2;for(const o of[0,Math.PI]){c.beginPath();c.arc(X,Y,q,t*1.4+o,t*1.4+o+h*Math.PI);c.stroke()}
}

// Parçacık sürüsü: yazılar ve dünya aynı parçacıklardan kurulur.
const N=13500,px=new Float32Array(N),py=new Float32Array(N),vx=new Float32Array(N),vy=new Float32Array(N),hz=new Float32Array(N),ra=new Float32Array(N),rb=new Float32Array(N);
for(let i=0;i<N;i++){hz[i]=2.6+R()*5;ra[i]=R();rb[i]=R()}
const gl=new Float32Array(N),gs=new Float32Array(N),gc=new Float32Array(N);
(function(){const c=document.createElement("canvas");c.width=1440;c.height=720;const x=c.getContext("2d",{willReadFrequently:true});x.fillStyle="#fff";
  for(const f of KARA.features){const po=f.geometry.type=="Polygon"?[f.geometry.coordinates]:f.geometry.coordinates;for(const p of po){x.beginPath();for(const h of p)h.forEach(([a,b],i)=>x[i?"lineTo":"moveTo"]((a+180)*4,(90-b)*4));x.fill("evenodd")}}
  const d=x.getImageData(0,0,1440,720).data;for(let i=0;i<N;){const s=R()*2-1,la=Math.asin(s)*57.2958,lo=R()*360-180;if(la<-60)continue;if(d[(Math.min(719,(90-la)*4|0)*1440+((lo+180)*4|0))*4+3]>128){gl[i]=lo/57.2958;gs[i]=s;gc[i]=Math.sqrt(1-s*s);i++}}})();
const sekil=[];
function ornekle(){sekil.length=0;for(const el of $$("[data-shape]")){const w=el.offsetWidth,h=el.offsetHeight,c=document.createElement("canvas");if(!w)continue;c.width=w;c.height=h;const x=c.getContext("2d",{willReadFrequently:true}),k=getComputedStyle(el);
  x.font=`${k.fontWeight} ${k.fontSize} ${k.fontFamily}`;x.fontStretch=parseFloat(k.fontStretch)>110?"expanded":"normal";x.letterSpacing=k.letterSpacing;const m=x.measureText("x"),pt=parseFloat(k.paddingTop),pb=parseFloat(k.paddingBottom),ih=h-pt-pb;
  x.fillText(el.textContent.toLowerCase(),parseFloat(k.paddingLeft),pt+(ih-(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent))/2+m.fontBoundingBoxAscent);
  const d=x.getImageData(0,0,w,h).data,l=[];for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2)if(d[(j*w+i)*4+3]>120)l.push(i,j);if(!l.length)continue;
  const q=new Float32Array(N*2);for(let i=0;i<N;i++){const n=(R()*l.length/2|0)*2;q[i*2]=l[n]+R()*2;q[i*2+1]=l[n+1]+R()*2}sekil.push({el,q})}}
let aktif=null,sonY=0,surAlfa=0;
function suruKare(t,dt){
  if(S.patla<0)return;const y=scrollY,dy=y-sonY;sonY=y;const s=(t-S.patla),g=S.globe;let en=null,um=H*.62;
  for(const k of sekil){const r=k.el.getBoundingClientRect(),m=Math.abs(r.top+r.height/2-H/2);k.r=r;if(m<um){um=m;en=k}}
  const db=$(".dive").getBoundingClientRect(),dun=db.top<H*.45&&g.a>.01;if(dun&&(!en||db.top<H*.12))en=g;
  const bas=en&&en.el&&en.el.closest(".word-wrap"),kati=bas&&s>2.1&&y<H*.12;kok.classList.toggle("solid",!!kati);
  const hedef=kati?0:en===g?g.a:en?1:.0;surAlfa+=(hedef-surAlfa)*Math.min(1,dt*(kati?5:7));
  if(en!==aktif){aktif=en;for(let i=0;i<N;i++){vx[i]+=(R()-.5)*500;vy[i]+=(R()-.5)*500}}
  const serbest=s<.42,c=fc,la=g.lat/57.2958,lo=g.lon/57.2958,sl=Math.sin(la),cl=Math.cos(la),f=Math.exp(-dt*(serbest?1.2:5));
  for(let b=0;b<3;b++){c.fillStyle=["#fff","#c9c9c9","#e6e6e6"][b];c.globalAlpha=surAlfa*[1,.75,.9][b];
    for(let i=b;i<N;i+=3){let tx,ty,gor=1;
      if(en===g){const d=gl[i]-lo,cd=Math.cos(d),z=sl*gs[i]+cl*gc[i]*cd;tx=g.cx+gc[i]*Math.sin(d)*g.r;ty=g.cy-(cl*gs[i]-sl*gc[i]*cd)*g.r;gor=z>0?1:0}
      else if(en){tx=en.r.left+en.q[i*2];ty=en.r.top+en.q[i*2+1];if(!serbest)py[i]-=dy;const mx=tx-S.mx,my=ty-S.my,m=mx*mx+my*my;if(m<6400&&m>1){const u=(6400-m)/6400*46/Math.sqrt(m);tx+=mx*u;ty+=my*u}tx+=Math.sin(t*2+ra[i]*40)*.7;ty+=Math.cos(t*2.3+rb[i]*40)*.7}
      else{tx=ra[i]*W;ty=rb[i]*H}
      vx[i]*=f;vy[i]*=f;const k=serbest?0:1-Math.exp(-dt*hz[i]*(en===g&&s>3?2.2:1));px[i]+=(tx-px[i])*k+vx[i]*dt;py[i]+=(ty-py[i])*k+vy[i]*dt;
      if(gor&&surAlfa>.01)c.fillRect(px[i],py[i],1.5,1.5)}}
  c.globalAlpha=1;
}
function patlamaKare(t){if(S.patla<0)return;const s=t-S.patla;if(s>1.6)return;const c=fc,X=S.hx,Y=S.hy,r=20+Math.pow(s,.7)*Math.hypot(W,H)*.62,a=kis(1-s/1.1);
  let g=c.createRadialGradient(X,Y,0,X,Y,Math.max(W,H)*.6);g.addColorStop(0,`rgba(255,250,240,${a*a*.75})`);g.addColorStop(.25,`rgba(222,197,161,${a*a*.3})`);g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(0,0,W,H);
  c.save();c.globalAlpha=a;c.shadowColor="#fff3dc";c.shadowBlur=40;c.strokeStyle="#fffaf0";c.lineWidth=14*a+1;c.beginPath();c.arc(X,Y,r,0,7);c.stroke();c.restore()}

// Giriş
const gate=$(".gate"),et=$(".gate-label");[..."hold to enter"].forEach((h,i)=>{const s=document.createElement("span");s.textContent=h;s.style.setProperty("--l",i);s.style.setProperty("--tx",(6-i)*14+"px");et.append(s)});
history.scrollRestoration="manual";scrollTo(0,0);
gate.addEventListener("pointerdown",e=>{S.basili=true;S.hx=W/2;S.hy=H/2;Muzik.baslat()});
addEventListener("pointerup",()=>{if(S.basili&&S.patla<0)Muzik.dur();S.basili=false});
gate.addEventListener("keydown",e=>{if((e.key==" "||e.key=="Enter")&&!S.basili){e.preventDefault();S.basili=true;Muzik.baslat()}});addEventListener("keyup",()=>{if(S.basili&&S.patla<0)Muzik.dur();S.basili=false});
function girisKare(t,dt){if(S.patla>=0)return;S.hold=kis(S.hold+(S.basili?dt/2.3:-dt/.7));gate.style.setProperty("--hold",S.hold);gate.style.setProperty("--pull",yum(.45,.9,S.hold));
  if(S.hold>=1){S.patla=t;S.hold=0;sonY=scrollY;for(let i=0;i<N;i++){const a=R()*6.283,v=200+R()*1500;px[i]=S.hx;py[i]=S.hy;vx[i]=Math.cos(a)*v;vy[i]=Math.sin(a)*v}kok.dataset.state="in"}}

// Sıvı başlık
const sivi=(function(){const c=$("#liquid"),g=c.getContext("webgl",{premultipliedAlpha:true});if(!g)return()=>{};const el=$(".word-wrap .word");
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o},p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,"attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}"));
  g.attachShader(p,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 u;uniform sampler2D s;uniform vec2 m;uniform float t,k,o,z;
  void main(){vec2 d=u-m;d.x*=o;float r=length(d);vec2 q=u;q+=vec2(sin(u.y*9.+t*1.1+u.x*5.)*(.003+z*.006),cos(u.x*7.+t*.9)*.005+sin(u.x*19.+t*2.3)*(.003+z*.012));q=.5+(q-.5)*vec2(1.-z*.03,1.-z*.08);q-=normalize(d+1e-4)*exp(-r*r*26.)*(.012+k*.05)*sin(r*30.-t*5.);
  float a=texture2D(s,q).a,b=texture2D(s,q+vec2(-.0012,-.0035)).a,e=texture2D(s,q+vec2(.003,.005)).a;vec3 w=mix(vec3(1.),vec3(.62),smoothstep(.35,.85,u.y));vec3 c=w*a;float y=min(1.,k+z*.6),f=max(b-a,0.)*y;c+=vec3(1.,.55,.16)*f*.5;c-=vec3(.0,.12,.3)*max(a-e,0.)*.5*y;gl_FragColor=vec4(c,max(a,f*.5));}`));
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return()=>{};g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,"a");g.linkProgram(p);g.useProgram(p);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const u=n=>g.getUniformLocation(p,n),um=u("m"),ut=u("t"),uk=u("k"),uo=u("o"),uz=u("z");$(".word-wrap").classList.add("gl");let mx=.5,my=.5;
  const f=t=>{if(!kok.classList.contains("solid"))return;const r=c.getBoundingClientRect();mx+=((S.mx-r.left)/r.width-mx)*.12;my+=((S.my-r.top)/r.height-my)*.12;g.uniform2f(um,mx,my);g.uniform1f(ut,t);g.uniform1f(uk,S.mv);g.uniform1f(uz,S.bas||0);g.uniform1f(uo,r.width/r.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
  f.kur=()=>{const w=c.offsetWidth,h=c.offsetHeight,z=2;c.width=w*z;c.height=h*z;g.viewport(0,0,c.width,c.height);const y=document.createElement("canvas");y.width=c.width;y.height=c.height;const x=y.getContext("2d"),k=getComputedStyle(el);x.scale(z,z);x.font=`${k.fontWeight} ${k.fontSize} ${k.fontFamily}`;x.fontStretch="expanded";x.letterSpacing=k.letterSpacing;const m=x.measureText("x"),ih=el.offsetHeight-parseFloat(k.paddingBottom);
    x.fillText(el.textContent.toLowerCase(),el.offsetWidth*.2+parseFloat(k.paddingLeft),el.offsetHeight*.2+(ih-(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent))/2+m.fontBoundingBoxAscent);
    g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,y);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b)};
  return f})();

// İmleç
const im=$(".cursor i"),iz=$$(".cursor b").map(e=>({e,x:-99,y:-99}));let cx=-99,cy=-99;
addEventListener("pointermove",e=>{S.mv=kis(S.mv+Math.hypot(e.clientX-S.mx,e.clientY-S.my)/500);S.mx=e.clientX;S.my=e.clientY;const l=e.target.closest&&e.target.closest("[data-cursor]");im.classList.toggle("label",!!l);im.classList.toggle("big",!l&&!!(e.target.closest&&e.target.closest("a,button")));if(l)im.firstChild.textContent=l.dataset.cursor});
function imlecKare(dt){S.mv*=Math.exp(-dt*2.5);const k=1-Math.exp(-dt*22);cx+=(S.mx-cx)*k;cy+=(S.my-cy)*k;im.style.transform=`translate(${cx}px,${cy}px)`;let x=cx,y=cy;iz.forEach((g,i)=>{const q=1-Math.exp(-dt*(16-i*1.6));g.x+=(x-g.x)*q;g.y+=(y-g.y)*q;x=g.x;y=g.y;g.e.style.transform=`translate(${x}px,${y}px) scale(${1-i*.13})`;g.e.style.opacity=kis(Math.hypot(x-cx,y-cy)/30)})}