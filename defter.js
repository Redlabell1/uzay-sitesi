"use strict";
const saatYaz=()=>{const d=new Date(),h=d.getHours(),s=d.toTimeString().slice(0,5);yaz("[data-saat]",s);$(".wx-time").textContent=s+"  "+(h<6?"night":h<12?"morning":h<17?"afternoon":h<22?"evening":"night")};saatYaz();setInterval(saatYaz,5000);
const oku=(k,v)=>{try{return JSON.parse(localStorage[k])??v}catch{return v}},sakla=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
const zy=oku("ziyaret",0)+1;sakla("ziyaret",zy);yaz("[data-ziyaret]",zy.toLocaleString("en")+" visits");
$$(".split").forEach(e=>{const m=e.textContent;e.textContent="";[...m].forEach((c,i)=>{const s=document.createElement("span");s.textContent=c;s.style.setProperty("--l",i);e.append(s)})});
const io=new IntersectionObserver(l=>l.forEach(x=>x.isIntersecting&&x.target.classList.add("seen")),{threshold:.08});$$(".rise").forEach(e=>io.observe(e));
new IntersectionObserver(l=>$(".mini").classList.toggle("on",!l[0].isIntersecting&&kok.dataset.state=="in")).observe($(".player"));
{const L=$(".logo3d");for(let z=-14;z<=14;z++){const s=document.createElement("span");s.textContent=AYAR.son.harf;s.style.setProperty("--z",z);L.append(s)}const a=$(".last");a.href=AYAR.son.adres;$("p",a).textContent=AYAR.son.ust;$("h2",a).textContent=AYAR.son.ad}
$("[data-bas]").onclick=()=>scrollTo({top:0,behavior:"smooth"});

// Ziyaretçi defteri: notlar bu tarayıcıda saklanır.
const form=$("form"),duvar=$(".wall"),ped=$(".pad"),pc=ped.getContext("2d"),not=form.elements.not;let cizim=false,cizdi=false,kalem=null;
let notlar=oku("notlar",[]);
const once=z=>{const s=(Date.now()-z)/1000;return s<60?"now":s<3600?(s/60|0)+"m ago":s<86400?(s/3600|0)+"h ago":(s/86400|0)+"d ago"};
function duvarYaz(){duvar.textContent="";notlar.forEach((n,i)=>{const d=document.createElement("div");d.className="note";d.style.setProperty("--r",((i*37)%7-3)*.8+"deg");d.style.animationDelay=i*60+"ms";if(n.c){const g=new Image;g.src=n.c;g.alt="drawing";d.append(g)}if(n.m){const p=document.createElement("p");p.style.textTransform="none";p.textContent=n.m;d.append(p)}const f=document.createElement("footer"),a=document.createElement("span"),z=document.createElement("span");a.textContent="~ "+n.a;z.textContent=once(n.z);f.append(a,z);d.append(f);duvar.append(d)})}duvarYaz();
const md=$$(".modes button");md.forEach((b,i)=>b.onclick=()=>{cizim=!!i;md.forEach((x,j)=>x.classList.toggle("on",i==j));not.hidden=cizim;ped.hidden=!cizim});
not.oninput=()=>$(".ff span").textContent=140-not.value.length;
const nok=e=>{const r=ped.getBoundingClientRect();return[(e.clientX-r.left)*ped.width/r.width,(e.clientY-r.top)*ped.height/r.height]};
pc.strokeStyle="#fff";pc.lineWidth=5;pc.lineCap=pc.lineJoin="round";
ped.onpointerdown=e=>{kalem=nok(e);ped.setPointerCapture(e.pointerId)};ped.onpointermove=e=>{if(!kalem)return;const y=nok(e);pc.beginPath();pc.moveTo(...kalem);pc.lineTo(...y);pc.stroke();kalem=y;cizdi=true};ped.onpointerup=()=>kalem=null;
form.onsubmit=e=>{e.preventDefault();const m=not.value.trim();if(cizim?!cizdi:!m)return;notlar.unshift({a:form.elements.ad.value.trim()||"anonymous",m:cizim?"":m,c:cizim?ped.toDataURL("image/png"):"",z:Date.now()});notlar=notlar.slice(0,40);sakla("notlar",notlar);not.value="";pc.clearRect(0,0,ped.width,ped.height);cizdi=false;$(".ff span").textContent=140;duvarYaz()};

// Ana döngü
let son=0;function kare(ms){const t=ms/1000,dt=Math.min(.05,t-son||.016);son=t;girisKare(t,dt);gokKare(t);fc.clearRect(0,0,W,H);delikKare(t);sahneKare(t,dt);suruKare(t,dt);sehirIsik(t);patlamaKare(t);sivi(t);imlecKare(dt);muzikKare(dt,t);$(".badge").style.setProperty("--sp",kis(scrollY/(document.body.scrollHeight-H)));requestAnimationFrame(kare)}
const kur=()=>{boyut();ornekle();sivi.kur&&sivi.kur()};
Promise.race([Promise.all([document.fonts.load("800 100px Anybody"),document.fonts.load("500 14px Geist")]).then(()=>document.fonts.ready),new Promise(r=>setTimeout(r,3500))]).then(()=>{kur();requestAnimationFrame(kare)});
let bz;addEventListener("resize",()=>{clearTimeout(bz);bz=setTimeout(kur,150)});