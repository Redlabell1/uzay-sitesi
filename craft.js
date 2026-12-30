"use strict";
// craft: kaydirdikca ipeksi akicilikla bicim degistiren 3B parcacik alani ve 4K Raymarched parlayan kaya
(()=>{
const bol=$(".craft"),cv=$("#craft3d"),c=cv.getContext("2d"),yz=$$(".craft-t"),cub=$(".craft-bar i"),T=6.28318,N=matchMedia("(max-width:760px)").matches?1500:3000;
const bicim=[
  i=>{const n=Math.ceil(Math.sqrt(N)),x=(i%n)/n*2-1,z=(i/n|0)/n*2-1;return[x*2.7,.82+Math.sin(x*4.2)*Math.cos(z*3.6)*.2,z*2.7]},
  i=>{const a=i/N*T*2,r=1.32+.42*Math.cos(1.5*a),q=R()*T,w=.14*Math.sqrt(R());return[r*Math.cos(a)+Math.cos(q)*w,.58*Math.sin(1.5*a)+Math.sin(q)*w,r*Math.sin(a)+Math.cos(q*2)*w]},
  i=>{const h=i/N*2-1,a=h*8.5,k=i%5;if(k==4){const s=(i%40)/40*2-1,b=Math.round(h*14)/14;return[Math.cos(b*8.5)*s*.98,b*1.72,Math.sin(b*8.5)*s*.98]}const o=k%2?Math.PI:0;return[Math.cos(a+o)*.98+(R()-.5)*.08,h*1.72,Math.sin(a+o)*.98+(R()-.5)*.08]},
  i=>{const h=(i%32)/32,a=R()*T,r=1.38+.12*Math.sin(a*6+h*9);return[Math.cos(a)*r,Math.sin(a)*r,h*7-3.5]}
].map(f=>{const v=new Float32Array(N*3);for(let i=0;i<N;i++)v.set(f(i),i*3);return v});
const gec=Float32Array.from({length:N},R);
let ps=0,mx=0,my=0;
function ciz(t,dt){
  const r=bol.getBoundingClientRect();if(r.top>H||r.bottom<0)return;
  const hp=kis(-r.top/(r.height-H));
  ps+=(hp-ps)*(1-Math.exp(-dt*5.5));
  const p=ps,b=S.bas||0,w=Math.round(W*D),h=Math.round(H*D);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);
  const e=1-Math.exp(-dt*3.8);mx+=(kis(S.mx/W)-.5-mx)*e;my+=(kis(S.my/H)-.5-my)*e;
  const q=Math.min(2.999,p*3.3),s=q|0,m=yum(.24,.96,q-s),A=bicim[s],B=bicim[s+1],tun=yum(.72,.96,p);
  const ay=(t*.13+p*4.4)*(1-tun)+mx*.75,ax=(.32+my*.48)*(1-tun)+my*.25*tun,cy=Math.cos(ay),sy=Math.sin(ay),cx=Math.cos(ax),sx=Math.sin(ax);
  const olc=Math.min(W,H)*.78,X=W/2+(W>760?W*.14:0)*(1-tun),Y=H*(W>760?.5:.4),kam=3.65-tun*2.15;
  const don=(x,y,z)=>{const a=x*cy+z*sy,d=z*cy-x*sy;return[a,y*cx-d*sx,y*sx+d*cx]};

  c.fillStyle="#ffffff";
  for(let i=0;i<N;i++){
    const j=i*3,g=gec[i],n=yum(g*.42,g*.42+.58,m),pat=Math.sin(n*Math.PI)*(.2+g*.42);
    let x=kar(A[j],B[j],n),y=kar(A[j+1],B[j+1],n),z=kar(A[j+2],B[j+2],n);
    if(s==0)y+=Math.sin(t*1.25+x*2.6+z*2)*.08*(1-n);
    if(tun>0)z=kar(z,((z-t*.85+3.5)%7+7)%7-3.5,tun);
    const l=1+pat*.45+b*.075;x*=l;y*=l;
    const v=don(x,y,z),d=v[2]+kam;if(d<.18)continue;
    const o=olc/d,a=kis(1.45-d*.24)*kis((d-.18)*2.2),sz=Math.min(3.2,2.9/d+b*.5);
    c.globalAlpha=a*(.26+g*.52);
    c.fillRect(X+v[0]*o,Y+v[1]*o,sz,sz);
  }

  const acil=yum(.15,.35,p)*(1-yum(.46,.59,p))*.95+yum(.69,.93,p)*2.15;
  const ka=1-yum(.85,.97,p);
  if(ka>.01&&window.Tas){
    const hr=olc*(.46+b*.13)*(1+acil*.12);
    c.globalAlpha=ka*(.22+b*.22);
    c.drawImage(isik,X-hr,Y-hr,hr*2,hr*2);
        Tas.ciz(W,H,D,X,Y,olc,acil,b,ka,t,mx,my);
    c.globalAlpha=1;
    c.drawImage(Tas.cv,0,0,W,H);
    // Kirilma aninda yariklardan suzulen ince kaya/mineral tozu tanecikleri
    if(acil>.03){
      const tozA=ka*Math.min(1,acil*1.4);
      c.fillStyle="#eef2fa";
      for(let k=0;k<85;k++){
        const fk=k*2.39996,h1=((Math.sin(k*91.7)*43758.5)%1+1)%1,h2=((Math.sin(k*173.3)*28461.9)%1+1)%1;
        const r=olc*(.06+acil*(.12+h1*.34))+Math.sin(t*1.4+k)*6;
        const a=fk+t*(.12+h2*.18)*(k%2?1:-1)+acil*(h1-.5)*.9;
        const px=X+Math.cos(a)*r+(mx||0)*16,py=Y+Math.sin(a)*r*.86+(my||0)*12;
        const sz=.9+h2*1.5;
        c.globalAlpha=tozA*(.18+h1*.52)*(1-h1*.35);
        c.fillRect(px,py,sz,sz);
      }
    }
  }
  c.globalAlpha=1;
  // Yazilarda agir filter:blur yerine yalnizca GPU transform3d + opacity (sifir kasma, yag gibi akis)
  yz.forEach((el,i)=>{
    const o=i*.25,a=(i?yum(o-.03,o+.06,p):1)*(i<3?1-yum(o+.17,o+.24,p):1);
    el.style.opacity=a.toFixed(3);
    el.style.visibility=a<.008?"hidden":"visible";
    el.style.transform=`translate3d(0,${((o+.11-p)*110).toFixed(1)}px,0)`;
  });
  cub.style.transform=`scaleX(${p.toFixed(4)})`;
}
const eski=sahneKare;sahneKare=function(t,dt){eski(t,dt);ciz(t,dt)};
})();