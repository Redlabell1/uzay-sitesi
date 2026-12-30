"use strict";
// Gercekci 3B kaya parcalanmasi (GPU optimize: parca yorungeleri kare basina 1 kez CPU'da hesaplanir, shader yalnizca saf geometri + mineral dokusu cizer)
window.Tas=(()=>{
const cv=document.createElement("canvas"),g=cv.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:true});
if(!g)return null;

const VS=`#version 300 es
in vec2 a;out vec2 uv;
void main(){uv=a;gl_Position=vec4(a,0.,1.);}`;

const FS=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 O;
uniform vec2 uRes,uCenter;
uniform float uScale,uTime,uSplit,uBass,uAlpha;
uniform mat3 uRot;

// Onceden hesaplanmis 11 ana kaya kutlesi ve 12 tas yongasi
const int N=11;
const int NC=12;
uniform vec4 uSeed[N];      // xyz = tohum konumu, w = boyut bias
uniform vec3 uDrift[N];     // parcanin savrulma ofseti
uniform mat3 uPRot[N];      // parcanin kendi eksenindeki donus matrisi
uniform float uCrackW[N];   // parcanin catlak parlama katsayisi
uniform vec4 uChipPos[NC];  // xyz = yonga konumu, w = olcek (0 ise pasif)
uniform mat3 uChipRot[NC];

float hash(vec3 p){
  p=fract(p*.3183099+.1);p*=17.;
  return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
}
float noise(vec3 x){
  vec3 i=floor(x),f=fract(x);
  f=f*f*(3.-2.*f);
  return mix(
    mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float ridged(vec3 p){
  float v=0.,a=.52;
  for(int i=0;i<4;i++){
    float n=1.-abs(noise(p)*2.-1.);
    v+=a*n*n;
    p=p*2.12+1.7;a*=.5;
  }
  return v;
}
float fbm(vec3 p){
  return noise(p)*.55+noise(p*2.15+3.1)*.28+noise(p*4.5+7.3)*.17;
}

float rockBase(vec3 p){
  float r=length(p);
  if(r>1.38)return r-.82;
  vec3 q=p*1.45+4.2;
  float shape=.64
    +(fbm(q*1.15)-.5)*.30
    +(ridged(q*1.9)-.48)*.15
    -.09*smoothstep(.55,.98,dot(normalize(p+1e-5),normalize(vec3(.65,-.45,.55))));
  return (r-shape)*.74;
}

float fractureDisp(vec3 p){
  return (fbm(p*4.2+1.9)-.5)*.11 + (ridged(p*9.5+4.1)-.48)*.036;
}

float shardSDF(vec3 p,float sc,float fk){
  p/=sc;
  float d=-1e5;
  d=max(d,dot(p,vec3( .82, .45, .35))-.54);
  d=max(d,dot(p,vec3(-.71, .63,-.31))-.50);
  d=max(d,dot(p,vec3( .18,-.90, .39))-.46);
  d=max(d,dot(p,vec3( .34, .24,-.91))-.48);
  d=max(d,dot(p,vec3(-.59,-.37, .72))-.48);
  d+=(noise(p*3.2+fk*5.)-.5)*.16;
  return d*sc;
}

vec3 mapScene(vec3 wp,out vec3 localPos,out int hitIdx){
  vec3 p=uRot*wp;
  localPos=p;
  hitIdx=-1;
  if(uSplit<.002){
    return vec3(rockBase(p),0.,0.);
  }

  float best=1e5,isInner=0.,crackE=0.;

  for(int i=0;i<N;i++){
    vec3 s0=uSeed[i].xyz;
    vec3 q=p-uDrift[i];
    // Once donmeden kure sinir testi (cok hizli eleme!)
    float qr=length(q-s0);
    if(qr>.76){best=min(best,qr-.48);continue;}

    q=s0+uPRot[i]*(q-s0);
    float dRock=rockBase(q);
    if(dRock>.30){best=min(best,dRock);continue;}

    float warp=fractureDisp(q);
    float dCell=-1e5;
    float wi=uSeed[i].w;
    for(int j=0;j<N;j++){
      if(j==i)continue;
      vec3 sj=uSeed[j].xyz;
      vec3 nrm=normalize(sj-s0);
      vec3 mid=.5*(s0+sj)+nrm*(uSeed[j].w-wi);
      dCell=max(dCell,dot(q-mid,nrm)+warp);
    }

    float dPiece=max(dRock,dCell);
    if(dRock>-.014&&dCell>-.014){
      dPiece=max(dPiece,(dRock+dCell)*.7071+.0038);
    }

    if(dPiece<best){
      best=dPiece;
      localPos=q;
      hitIdx=i;
      isInner=smoothstep(-.008,.006,dCell-dRock);
      crackE=smoothstep(.042,0.,abs(dCell))*uCrackW[i];
    }
  }

  if(uChipPos[0].w>.002){
    for(int k=0;k<NC;k++){
      vec4 cp=uChipPos[k];
      vec3 cq=p-cp.xyz;
      float cd=length(cq);
      if(cd>.16){best=min(best,cd-.07);continue;}
      cq=uChipRot[k]*cq;
      float dChip=shardSDF(cq,cp.w,float(k));
      if(dChip<best){
        best=dChip;
        localPos=cq*2.4+float(k)*3.1;
        hitIdx=100+k;
        isInner=.88;
        crackE=0.;
      }
    }
  }

  return vec3(best,isInner,crackE);
}

vec3 calcNormal(vec3 wp){
  const vec2 k=vec2(1.,-1.);
  const float h=.0018;
  vec3 dm;int id;
  // Tetrahedron normal teknigi (6 yerine 4 mapScene cagrisi -> %35 daha hizli!)
  return normalize(
    k.xyy*mapScene(wp+k.xyy*h,dm,id).x+
    k.yyx*mapScene(wp+k.yyx*h,dm,id).x+
    k.yxy*mapScene(wp+k.yxy*h,dm,id).x+
    k.xxx*mapScene(wp+k.xxx*h,dm,id).x
  );
}

float calcAO(vec3 pos,vec3 nor){
  vec3 dm;int id;
  float d1=mapScene(pos+nor*.025,dm,id).x;
  float d2=mapScene(pos+nor*.085,dm,id).x;
  float occ=(.025-d1)*1.4 + (.085-d2)*.75;
  return clamp(1.-3.2*occ,.10,1.);
}

void main(){
  vec2 px=vec2(uv.x*.5+.5,.5-uv.y*.5)*uRes;
  vec2 p=(px-uCenter)/uScale;
  float r2=dot(p,p);
  float maxR=1.10+uSplit*1.32;
  if(r2>maxR*maxR){O=vec4(0.);return;}

  vec3 ro=vec3(0.,0.,-3.35);
  vec3 rd=normalize(vec3(p,2.10));

  float b=dot(ro,rd),c=dot(ro,ro)-maxR*maxR,h=b*b-c;
  if(h<0.){O=vec4(0.);return;}
  h=sqrt(h);
  float t=max(0.,-b-h),tMax=-b+h;

  vec3 lp=vec3(0.);int hid=-1;
  float hit=0.,inner=0.,crack=0.,minD=1e5;
  for(int i=0;i<42;i++){
    if(t>tMax)break;
    vec3 pos=ro+rd*t;
    vec3 res=mapScene(pos,lp,hid);
    minD=min(minD,res.x);
    if(res.x<.0017){hit=1.;inner=res.y;crack=res.z;break;}
    t+=max(.010,res.x*.90);
  }

  float halo=exp(-max(0.,minD)*11.)*(.25+uBass*.20)*(1.-min(1.,uSplit*.52));
  if(hit<.5){
    O=vec4(vec3(halo),halo)*uAlpha;
    return;
  }

  vec3 pos=ro+rd*t;
  vec3 n=calcNormal(pos);
  float ao=calcAO(pos,n);

  mat3 pRotT=mat3(1.);
  if(hid>=0&&hid<N)pRotT=transpose(uPRot[hid]);
  else if(hid>=100)pRotT=transpose(uChipRot[hid-100]);

  float freq=mix(5.4,9.2,inner);
  vec3 sp=lp*freq+11.;
  float d0=ridged(sp);
  vec2 me=vec2(.010,0.);
  vec3 grad=vec3(ridged(sp+me.xyy)-d0,ridged(sp+me.yxy)-d0,ridged(sp+me.yyx)-d0)/me.x;
  vec3 worldGrad=transpose(uRot)*(pRotT*grad);
  vec3 wn=normalize(n-worldGrad*mix(.14,.21,inner));

  vec3 L1=normalize(vec3(-.40,.48,-.78));
  vec3 L2=normalize(vec3(.58,-.32,-.74));
  vec3 V=-rd;

  float diff1=max(0.,dot(wn,L1));
  float diff2=max(0.,dot(wn,L2));
  float fres=pow(1.-max(0.,dot(wn,V)),2.5);
  float spec=pow(max(0.,dot(reflect(-L1,wn),V)),mix(18.,38.,inner))*mix(.52,.92,inner);

  float vein=ridged(lp*9.4+3.7);
  float cavity=smoothstep(.16,.80,d0);

  float lum=mix(.12,.06,inner) + cavity*(mix(.32,.22,inner)+.64*diff1+.20*diff2);
  lum+=pow(vein,2.4)*(.40+.36*diff1);
  lum*=mix(.40,1.,ao);
  lum+=spec*ao + fres*(.50+uBass*.25)*mix(1.,.65,inner);
  lum+=crack*(.65+uBass*.40);
  lum+=uBass*.07;

  float depthFade=clamp(1.12-(t-2.55)*.38,.46,1.12);
  lum*=depthFade;

  vec3 col=vec3(lum)*vec3(.98,.99,1.02);
  col=col/(1.+col*.24);
  col=pow(clamp(col,0.,1.),vec3(.88));

  O=vec4(col*uAlpha,uAlpha);
}`;

const pr=g.createProgram();
for(const[tp,sr]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){
  const s=g.createShader(tp);g.shaderSource(s,sr);g.compileShader(s);
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error("tas:"+g.getShaderInfoLog(s));
  g.attachShader(pr,s);
}
g.bindAttribLocation(pr,0,"a");g.linkProgram(pr);g.useProgram(pr);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());
g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);

// CPU tarafinda sabit parca tohumlari ve yardimci matrisler
const N=11,NC=12;
const fr=x=>x-Math.floor(x),cl=(v,a,b)=>Math.min(b,Math.max(a,v)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const axMat=(ax,t,out,off)=>{
  const u=norm(ax),s=Math.sin(t),c=Math.cos(t),oc=1-c,x=u[0],y=u[1],z=u[2];
  // GLSL column-major sirasi
  out[off  ]=oc*x*x+c;   out[off+1]=oc*x*y+z*s; out[off+2]=oc*z*x-y*s;
  out[off+3]=oc*x*y-z*s; out[off+4]=oc*y*y+c;   out[off+5]=oc*y*z+x*s;
  out[off+6]=oc*z*x+y*s; out[off+7]=oc*y*z-x*s; out[off+8]=oc*z*z+c;
};

const seeds=[],seedArr=new Float32Array(N*4);
for(let i=0;i<N;i++){
  const h1=fr(Math.sin(i*127.1+3.7)*43758.5453),h2=fr(Math.sin(i*269.5+9.2)*24634.6345),h3=fr(Math.sin(i*419.2+5.1)*18532.1123);
  const y=1-(i+.5)/5.5,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996+(h1-.5)*.55;
  const rad=.22+(.56-.22)*h2,bias=(.5-h3)*.14;
  const sx=Math.cos(a)*r*rad,sy=(y+(h1-.5)*.22)*rad,sz=Math.sin(a)*r*rad;
  seedArr.set([sx,sy,sz,bias],i*4);
  const p1=fr(Math.sin(i*91.7)*43758.5),p2=fr(Math.sin(i*173.3)*28461.9),p3=fr(Math.sin(i*311.9)*19372.3);
  const radDir=norm([sx+1e-4,sy,sz]),tang=norm(cross(radDir,[p2-.3,p3+.2,p1-.8]));
  const mass=cl(.55-bias*3.2,.25,.95);
  seeds.push({sx,sy,sz,bias,p1,p2,p3,radDir,tang,mass,rAx:norm([tang[0]+radDir[0]*(p2-.5),tang[1]+radDir[1]*(p2-.5),tang[2]+radDir[2]*(p2-.5)])});
}

const chips=[];
for(let k=0;k<NC;k++){
  const c1=fr(Math.sin(k*73.1+1.3)*43758.5),c2=fr(Math.sin(k*197.7+4.9)*29183.1),c3=fr(Math.sin(k*353.3+8.2)*15937.7);
  const y=1-(k+.5)/(NC/2),r=Math.sqrt(Math.max(0,1-y*y)),a=k*2.39996+1.1;
  const dir=norm([Math.cos(a)*r,y,Math.sin(a)*r]),tang=norm(cross(dir,[c2-.1,c3-.8,c1]));
  chips.push({c1,c2,c3,dir,tang,ax:norm([dir[0]+tang[0],dir[1]+tang[1],dir[2]+tang[2]]),sz:.022+c1*.026});
}

const driftArr=new Float32Array(N*3),pRotArr=new Float32Array(N*9),crackArr=new Float32Array(N);
const chipPosArr=new Float32Array(NC*4),chipRotArr=new Float32Array(NC*9);

const U=n=>g.getUniformLocation(pr,n);
const u={
  res:U("uRes"),cen:U("uCenter"),sc:U("uScale"),tm:U("uTime"),
  sp:U("uSplit"),bs:U("uBass"),al:U("uAlpha"),rt:U("uRot"),
  seed:U("uSeed[0]"),drift:U("uDrift[0]"),pRot:U("uPRot[0]"),crack:U("uCrackW[0]"),
  cPos:U("uChipPos[0]"),cRot:U("uChipRot[0]")
};
g.uniform4fv(u.seed,seedArr);

return{
  cv,
  ciz(W,H,D,X,Y,olc,acil,b,al,t,mx,my){
    const dpr=Math.min(1.5,Math.max(1,devicePixelRatio||1));
    const w=Math.round(W*dpr),h=Math.round(H*dpr);
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    g.viewport(0,0,w,h);
    g.clearColor(0,0,0,0);
    g.clear(g.COLOR_BUFFER_BIT);
    if(al<.004)return;

    const spVal=cl(acil,0,2.2);
    if(spVal>=.002){
      for(let i=0;i<N;i++){
        const s=seeds[i];
        const delay=(1-s.p1)*.12+s.mass*.08;
        const rawSp=cl((spVal-delay)/(1-delay*.5),0,2.0);
        const sp=rawSp*rawSp/(.32+rawSp);
        const dist=sp*(.28+(1-s.mass)*.68+s.p2*.28+b*.045);
        const ts=sp*.16*(s.p1-.45),ms=Math.min(sp,.9)*.022;
        driftArr[i*3  ]=s.radDir[0]*dist+s.tang[0]*ts+Math.sin(t*.95+i*2.1)*ms;
        driftArr[i*3+1]=s.radDir[1]*dist+s.tang[1]*ts+Math.cos(t*.82+i*1.4)*ms;
        driftArr[i*3+2]=s.radDir[2]*dist+s.tang[2]*ts+Math.sin(t*.73-i*1.8)*ms;
        const ang=sp*(s.p3-.48)*(2.3-s.mass*1.35)+Math.sin(t*.55+i)*Math.min(sp,1)*.06;
        axMat(s.rAx,ang,pRotArr,i*9);
        crackArr[i]=ss(0,.14,spVal)*(1-ss(.18,.65,sp));
      }
      const ca=ss(.05,.24,spVal);
      for(let k=0;k<NC;k++){
        const c=chips[k],sp=Math.max(0,spVal-.04);
        const tr=.34+sp*(.68+c.c1*.78+b*.07),ts=sp*.26*(c.c2-.5),ms=sp*.035;
        chipPosArr[k*4  ]=c.dir[0]*tr+c.tang[0]*ts+Math.sin(t*1.5+k)*ms;
        chipPosArr[k*4+1]=c.dir[1]*tr+c.tang[1]*ts+Math.cos(t*1.3+k*1.7)*ms;
        chipPosArr[k*4+2]=c.dir[2]*tr+c.tang[2]*ts+Math.sin(t*1.1-k)*ms;
        chipPosArr[k*4+3]=c.sz*ca;
        axMat(c.ax,t*(.5+c.c3*1.2)*(c.c1>.5?1:-1)+sp*3.8,chipRotArr,k*9);
      }
    }

    const ay=t*.78+(mx||0)*.55,ax=.26+Math.sin(t*.42)*.11+(my||0)*.4;
    const cy=Math.cos(ay),sy=Math.sin(ay),cx=Math.cos(ax),sx=Math.sin(ax);

    g.useProgram(pr);
    g.uniform2f(u.res,W,H);
    g.uniform2f(u.cen,X+(mx||0)*16,Y+(my||0)*12+Math.sin(t*1.2)*4);
    g.uniform1f(u.sc,olc*.46*(1+b*.04));
    g.uniform1f(u.tm,t);
    g.uniform1f(u.sp,spVal);
    g.uniform1f(u.bs,b);
    g.uniform1f(u.al,al);
    g.uniformMatrix3fv(u.rt,false,[cy,sy*sx,-sy*cx,0,cx,sx,sy,-cy*sx,cy*cx]);
    if(spVal>=.002){
      g.uniform3fv(u.drift,driftArr);
      g.uniformMatrix3fv(u.pRot,false,pRotArr);
      g.uniform1fv(u.crack,crackArr);
      g.uniform4fv(u.cPos,chipPosArr);
      g.uniformMatrix3fv(u.cRot,false,chipRotArr);
    }
    g.drawArrays(g.TRIANGLE_STRIP,0,4);
  }
};
})();