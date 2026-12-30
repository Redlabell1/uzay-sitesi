"use strict";
Muzik.el.onloadedmetadata=()=>{if(Muzik.bas>0&&Muzik.el.currentTime<Muzik.bas)Muzik.el.currentTime=Muzik.bas};

// 1) GERCEK 5-BANT EKOLAYZER + FIZIKSEL BAS VURUSU (SUBWOOFER SPRING SHAKE) + YUVARLAK CANLI SPEKTRUM
{
  let basTablo=null,altTablo=null,eqTablo=null,basFps=50;
  if(window.MUZIK_BAS&&MUZIK_BAS.veri){
    const dec=s=>{const r=atob(s),a=new Uint8Array(r.length);for(let i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a};
    basTablo=dec(MUZIK_BAS.veri);
    if(MUZIK_BAS.alt)altTablo=dec(MUZIK_BAS.alt);
    if(MUZIK_BAS.eq)eqTablo=dec(MUZIK_BAS.eq);
    basFps=MUZIK_BAS.fps||50;
  }
  try{if(localStorage.sozler&&/kayseri|window still lit/i.test(localStorage.sozler))delete localStorage.sozler}catch{}

  // Kullanici EQ ve Bas Vurus Ayarlari (localStorage'da saklanir, varsayilan olarak doygun Bass Boost + Tatli Guclu Sallanti acik gelir!)
  const VARS_EQ={b:[7,4,0,2,4],vurus:1.35,preset:"bass"};
  let eqAyar;
  try{eqAyar=Object.assign({},VARS_EQ,JSON.parse(localStorage.redlabel_eq||"null")||{});if(!Array.isArray(eqAyar.b)||eqAyar.b.length!==5)eqAyar.b=[...VARS_EQ.b]}catch{eqAyar=Object.assign({},VARS_EQ,{b:[...VARS_EQ.b]})}
  const kaydetEq=()=>{try{localStorage.redlabel_eq=JSON.stringify(eqAyar)}catch{}};

  // WebAudio 5-Bant Gercek Ses Ekolayzer Zinciri (60Hz Sub, 230Hz Kick/Low, 910Hz Mid, 3.6kHz Presence, 12kHz Air)
  const FREK=[60,230,910,3600,12000],TIPLER=["lowshelf","peaking","peaking","peaking","highshelf"];
  let filtreler=null;
  const eskiHazirla=Muzik.hazirla;
  Muzik.hazirla=function(){
    if(this.an)return;
    eskiHazirla.call(this);
    // this.mix -> [5 EQ Filtresi] -> this.an & this.ana
    this.mix.disconnect();
    let sonNode=this.mix;
    filtreler=FREK.map((fr,idx)=>{
      const f=this.ac.createBiquadFilter();
      f.type=TIPLER[idx];
      f.frequency.value=fr;
      if(TIPLER[idx]==="peaking")f.Q.value=1.05;
      f.gain.value=eqAyar.b[idx]||0;
      sonNode.connect(f);
      sonNode=f;
      return f;
    });
    sonNode.connect(this.an);
    sonNode.connect(this.ana);
  };
  const eqUygula=()=>{
    if(filtreler&&Muzik.ac){
      filtreler.forEach((f,i)=>f.gain.setTargetAtTime(eqAyar.b[i]||0,Muzik.ac.currentTime,.035));
    }
    kaydetEq();
  };

  // Ekranda bas vurdugunda kenarlardan nefes alan yumusak subwoofer bas aurası
  const basAura=document.createElement("div");
  basAura.className="bass-aura";
  document.body.append(basAura);

  // Player icine Sik Ekolayzer dugmesi ve Acilir Modern Cam Panel ekle
  const rowEl=$(".player .row"),tamBtn=$(".player [data-tam]");
  if(rowEl&&tamBtn){
    const eqBtn=document.createElement("button");
    eqBtn.type="button";
    eqBtn.className="ib eq-btn";
    eqBtn.title="Equalizer & Bass Shake";
    eqBtn.setAttribute("aria-label","equalizer");
    eqBtn.innerHTML=`<svg viewBox="0 0 24 24"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg>`;
    rowEl.insertBefore(eqBtn,tamBtn);

    const pop=document.createElement("div");
    pop.className="eq-pop card";
    pop.hidden=true;
    const ETIKET=["60Hz","230Hz","910Hz","3.6k","12k"];
    const PRESETLER={
      bass:{ad:"Bass Boost",b:[7,4,0,2,4],v:1.35},
      hard:{ad:"Hard Shake",b:[10,6,-1,3,5],v:1.95},
      soft:{ad:"Soft Lounge",b:[4,2,1,2,3],v:0.80},
      flat:{ad:"Studio Flat",b:[0,0,0,0,0],v:1.05}
    };
    pop.innerHTML=`
      <div class="eq-head">
        <span>EQUALIZER & BASS</span>
        <div class="eq-pre">
          ${Object.entries(PRESETLER).map(([k,v])=>`<button type="button" data-pre="${k}" class="${eqAyar.preset===k?"on":""}">${v.ad}</button>`).join("")}
        </div>
      </div>
      <div class="eq-sliders">
        ${ETIKET.map((lb,i)=>`
          <label class="eq-col">
            <em data-eqv="${i}">${(eqAyar.b[i]>0?"+":"")+eqAyar.b[i]}dB</em>
            <div class="eq-track"><input type="range" min="-10" max="12" step="1" value="${eqAyar.b[i]}" data-eqb="${i}"></div>
            <small>${lb}</small>
          </label>`).join("")}
      </div>
      <label class="eq-punch">
        <span>Bass Impact (Site Shake)</span>
        <input type="range" min="0" max="2.4" step="0.05" value="${eqAyar.vurus}" data-eqp>
        <b data-eqpv>${Math.round(eqAyar.vurus/1.35*100)}%</b>
      </label>
    `;
    $(".player").append(pop);

    const guncelleUI=()=>{
      $$("[data-eqb]",pop).forEach((inp,i)=>{
        inp.value=eqAyar.b[i];
        const em=$(`[data-eqv="${i}"]`,pop);
        if(em)em.textContent=(eqAyar.b[i]>0?"+":"")+eqAyar.b[i]+"dB";
        inp.style.setProperty("--f",((+inp.value+10)/22*100).toFixed(1)+"%");
      });
      const pInp=$("[data-eqp]",pop),pVal=$("[data-eqpv]",pop);
      if(pInp){pInp.value=eqAyar.vurus;pInp.style.setProperty("--f",(eqAyar.vurus/2.4*100).toFixed(1)+"%")}
      if(pVal)pVal.textContent=Math.round(eqAyar.vurus/1.35*100)+"%";
      $$("[data-pre]",pop).forEach(b=>b.classList.toggle("on",b.dataset.pre===eqAyar.preset));
    };
    guncelleUI();

    eqBtn.onclick=e=>{e.stopPropagation();pop.hidden=!pop.hidden;eqBtn.classList.toggle("on",!pop.hidden)};
    pop.onclick=e=>e.stopPropagation();
    addEventListener("pointerdown",()=>{if(!pop.hidden){pop.hidden=true;eqBtn.classList.remove("on")}});

    $$("[data-eqb]",pop).forEach(inp=>{
      inp.oninput=()=>{
        const i=+inp.dataset.eqb;
        eqAyar.b[i]=+inp.value;
        eqAyar.preset="custom";
        guncelleUI();eqUygula();
      };
    });
    $("[data-eqp]",pop).oninput=e=>{
      eqAyar.vurus=+e.target.value;
      eqAyar.preset="custom";
      guncelleUI();kaydetEq();
    };
    $$("[data-pre]",pop).forEach(btn=>{
      btn.onclick=()=>{
        const p=PRESETLER[btn.dataset.pre];if(!p)return;
        eqAyar.preset=btn.dataset.pre;
        eqAyar.b=[...p.b];
        eqAyar.vurus=p.v;
        guncelleUI();eqUygula();
      };
    });
  }

  // Fiziksel Yay-Amortisor (Spring-Damper) Bas Sistemi:
  // Rastgele titreme DEGIL! Her kick vurdugunda kamera gercek bir subwoofer basinci gibi yumusak ama guclu bir darbe alir, elastik yaylanip yerine oturur.
  let d=null,on=0,ort=.02,sonDarbe=-1,oncekiBas=0;
  let spZ=0,velZ=0,spX=0,velX=0,spY=0,velY=0,spR=0,velR=0,darbeYon=1;

  nabiz=function(dt,z){
    if(!Muzik.cal){
      S.vurus*=Math.exp(-dt*8);
      S.bas+=(S.vurus-S.bas)*(1-Math.exp(-dt*12));
    }else{
      let hedef=0,alt=0;
      // EQ'daki 60Hz ve 230Hz kazancina gore gorsel bas hassasiyeti de artar!
      const eqKazanc=1+Math.max(-.45,(eqAyar.b[0]*.7+eqAyar.b[1]*.3)/18);

      if(!Muzik.sentez&&basTablo&&basTablo.length){
        const idx=Muzik.t*basFps,i0=Math.max(0,Math.min(basTablo.length-1,idx|0)),i1=Math.min(basTablo.length-1,i0+1),f=idx-i0;
        hedef=((basTablo[i0]*(1-f)+basTablo[i1]*f)/255)*eqKazanc;
        if(altTablo)alt=((altTablo[i0]*(1-f)+altTablo[i1]*f)/255)*eqKazanc;
      }
      if(Muzik.an){
        Muzik.an.smoothingTimeConstant=.18;
        if(!d)d=new Uint8Array(Muzik.an.frequencyBinCount);
        Muzik.an.getByteFrequencyData(d);
        let e=0;for(let i=1;i<6;i++)e+=d[i];e/=5*255;
        const art=Math.max(0,e-on);on+=(e-on)*Math.min(1,dt*28);
        if(art>Math.max(.022,ort*1.65)&&z-sonDarbe>.12){S.vurus=kis(.48+art*2.8)}
        else S.vurus*=Math.exp(-dt*7.5);
        ort+=(art-ort)*Math.min(1,dt*2.2);
        hedef=Math.max(hedef,S.vurus,Math.max(0,e-.32)*.95);
      }
      hedef=kis(hedef,0,1.35);
            // Kick yukselisini (transient) yakala ve yay fizigine tok, hissedilir subwoofer darbesi uygula!
      const yukselis=hedef-oncekiBas;
      oncekiBas=hedef*.75+oncekiBas*.25;
      if(yukselis>.055&&hedef>.22&&z-sonDarbe>.105){
        sonDarbe=z;
        darbeYon=-darbeYon;
        const guc=Math.min(1.8,(.65+yukselis*3.1)*hedef);
        velZ+=guc*.26;                                    // Tok zoom punch (%3-%4.5 yakinlasma)
        velY+=guc*(115+Math.sin(z*19)*28);                // Hissedilir dikey subwoofer vurus (8-14px)
        velX+=darbeYon*guc*(85+Math.cos(z*23)*25);       // Akustik yatay savrulma (5-10px)
        velR+=darbeYon*guc*4.2;                          // Hoş sinematik mikro kamera egimi
      }
      // 808 alt-bas uzamasi boyunca tatli derin ugultu titresimi
      if(alt>.36||hedef>.42){
        const rum=Math.max(alt-.36,hedef-.42)*1.6;
        velX+=Math.sin(z*46)*rum*165*dt;
        velY+=Math.cos(z*41)*rum*165*dt;
        velZ+=rum*.28*dt;
      }
      S.bas+=(kis(hedef,0,1)-S.bas)*(1-Math.exp(-dt*(hedef>S.bas?46:11)));
      S.vurus=hedef;
    }

    // Elastik Subwoofer Yay Denklemi: hizli vurur, lastik gibi ipeksi sekilde yerine oturur
    const adim=Math.min(.032,dt);
    velZ+=(-175*spZ - 13.5*velZ)*adim; spZ+=velZ*adim;
    velX+=(-190*spX - 14.0*velX)*adim; spX+=velX*adim;
    velY+=(-190*spY - 14.0*velY)*adim; spY+=velY*adim;
    velR+=(-180*spR - 14.0*velR)*adim; spR+=velR*adim;
  };

  // Sahneyi, basligi, oynaticiyi ve uzay arka planini bu elastik subwoofer yayiyla salla!
  const heroMid=$(".hero-mid"),heroTop=$(".hero-top"),lyrEl=$(".lyrics"),playerEl=$(".player"),miniEl=$(".mini"),stageEl=$(".stage"),craftS=$(".craft-s");
  titre=function(z){
    const carpan=eqAyar.vurus??1.35;
    const b=(S.bas||0)*carpan;
    const dx=spX*carpan,dy=spY*carpan,dz=Math.max(-.02,spZ*carpan),dr=spR*carpan;
    // Yildizlarin da basla birlikte savrulmasi icin S.sx / S.sy guncellenir
    S.sx=dx*1.45; S.sy=dy*1.45;

    const aktif=Math.abs(dx)>.04||Math.abs(dy)>.04||Math.abs(dz)>.0004||b>.01;
    if(heroMid){
      heroMid.style.transform=aktif
        ?`translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) scale3d(${(1+dz*.95+b*.014).toFixed(4)},${(1+dz*.95+b*.014).toFixed(4)},1) rotate(${(dr*.14).toFixed(3)}deg)`
        :"none";
    }
    if(heroTop){
      heroTop.style.transform=aktif?`translate3d(${(dx*.45).toFixed(2)}px,${(dy*.45).toFixed(2)}px,0)`:"none";
    }
    if(lyrEl){
      lyrEl.style.transform=aktif
        ?`translate3d(${(dx*.65).toFixed(2)}px,${(dy*.65).toFixed(2)}px,0) scale3d(${(1+dz*.45).toFixed(4)},${(1+dz*.45).toFixed(4)},1)`
        :"none";
    }
    if(playerEl){
      playerEl.style.transform=aktif
        ?`translate3d(${(dx*.55).toFixed(2)}px,${(dy*.6).toFixed(2)}px,0) scale3d(${(1+dz*.38+b*.006).toFixed(4)},${(1+dz*.38+b*.006).toFixed(4)},1)`
        :"none";
      playerEl.style.boxShadow=b>.03
        ?`0 18px 46px rgba(0,0,0,.68), 0 0 ${(34*b).toFixed(1)}px rgba(255,255,255,${Math.min(.28,.13*b).toFixed(3)}), inset 0 0 0 1px rgba(255,255,255,${Math.min(.32,.09+.14*b).toFixed(3)})`
        :"";
    }
    if(miniEl&&miniEl.classList.contains("on")){
      miniEl.style.translate=aktif?`${(dx*.4).toFixed(2)}px ${(dy*.4).toFixed(2)}px`:"";
    }
    if(stageEl){
      stageEl.style.transform=aktif
        ?`translate3d(${(dx*.8).toFixed(2)}px,${(dy*.8).toFixed(2)}px,0) scale3d(${(1+dz*.45).toFixed(4)},${(1+dz*.45).toFixed(4)},1)`
        :"none";
    }
    if(craftS){
      craftS.style.transform=aktif
        ?`translate3d(${(dx*.75).toFixed(2)}px,${(dy*.75).toFixed(2)}px,0) scale3d(${(1+dz*.5).toFixed(4)},${(1+dz*.5).toFixed(4)},1)`
        :"none";
    }
    if(basAura){
      basAura.style.opacity=Math.min(.85,Math.max(0,dz*4.2+b*.24)).toFixed(3);
    }
  };

  // 32 Bant Gercek Spektrum Ekolayzer + Yuvarlatilmis Parlak Ekolayzer Barlari
  const eskiBant=Muzik.bant;
  Muzik.bant=function(i,z){
    if(!this.cal)return 0;
    // EQ sliderlarinin gorsel spektruma etkisi
    const bolge=Math.min(4,(i/32*5)|0);
    const eqBoost=Math.pow(10,(eqAyar.b[bolge]||0)/28);
    const canli=this.an?eskiBant.call(this,i,z):0;
    if(canli>.015)return kis(canli*eqBoost,0,1);

    // Onceden cikarilmis gercek 12-bant MP3 spektrum verisinden 32 banda pürüzsüz interpolasyon
    if(!this.sentez&&eqTablo&&eqTablo.length){
      const fIdx=Math.max(0,Math.min((eqTablo.length/6|0)-1,(Muzik.t*basFps)|0));
      const pos=(i/31)*11,b0=pos|0,b1=Math.min(11,b0+1),bf=pos-b0;
      const okuNib=b=>{const by=eqTablo[fIdx*6+(b>>1)];return((b&1)?(by&15):(by>>4))/15};
      const val=okuNib(b0)*(1-bf)+okuNib(b1)*bf;
      return kis(val*eqBoost*(.92+.08*Math.sin(z*11+i)),0,1);
    }
    const b=S.bas||0,low=Math.exp(-i/7),mid=Math.exp(-Math.pow((i-12)/8,2));
    return kis((b*low*.92+(.18+b*.55)*mid*(.55+.45*Math.sin(z*7.5+i*.65)))*eqBoost,0,1);
  };

  // Orijinal kutu-kutu viz cizimini modern, yuvarlak kapsullu ve tepe isikli ekolayzer cubuklariyla degistir
  const eqCub=new Float32Array(32),eqTepe=new Float32Array(32);
  window.muzikKare=function(dt,z){
    nabiz(dt,z);
    Muzik.kare(dt);
    window.sozKare();
    yaz("[data-sure]",sureYaz(Muzik.t)+" / "+sureYaz(Muzik.sure));
    const o=Muzik.t/Muzik.sure;
    if(document.activeElement!=seek||!seek.matches(":active"))seek.value=o;
    seek.style.setProperty("--f",o*100+"%");

    for(let i=0;i<32;i++){
      const h=Muzik.bant(i,z);
      const hiz=h>eqCub[i]?26:11;
      eqCub[i]+=(h-eqCub[i])*(1-Math.exp(-dt*hiz));
      eqTepe[i]=Math.max(eqCub[i],eqTepe[i]-dt*.65);
    }
    $$(".viz").forEach(c=>{
      const x=c.getContext("2d"),n=c.width>60?28:6,W2=c.width,H2=c.height;
      x.clearRect(0,0,W2,H2);
      const step=W2/n,bw=c.width>60?3.2:2.8;
      for(let i=0;i<n;i++){
        const idx=c.width>60?Math.round(i*31/(n-1)):i*3;
        const v=eqCub[idx];
        const h=Math.max(3,2.5+v*(H2-5));
        const px=i*step+(step-bw)/2,py=(H2-h)/2;
        x.globalAlpha=.28+v*.72;
        x.fillStyle=v>.72?"#ffffff":"#dcdFE8";
        x.beginPath();
        if(x.roundRect)x.roundRect(px,py,bw,h,9);
        else x.rect(px,py,bw,h);
        x.fill();
      }
      x.globalAlpha=1;
    });
    titre(z);
    if(window._avatarKare)window._avatarKare(z);
  };
}

// 2) SINEMATIK APPLE-MUSIC TARZI AKICI SARKI SOZLERI
// Satir degistiginde eski satir nazikce yukari suzulup erir, yeni satir asagidan ipeksi yaylanmayla gelir;
// Her kelime soylendigi milisaniyede soldan saga akici isik dolgusuyla (liquid gradient wipe) aydınlanir ve hafifce yukselir!
{
  const lyrBox=$(".lyrics");
  if(lyrBox){
    lyrBox.innerHTML=`
      <div class="lyr-stage">
        <p class="prev-line"></p>
        <p class="now-line"></p>
        <p class="next-line"></p>
      </div>`;
  }
  const stg=$(".lyr-stage"),pPrev=$(".prev-line"),pNow=$(".now-line"),pNext=$(".next-line"),pMini=$("[data-mini]"),tamEl=$(".full"),icEl=$("div",tamEl);
  let aktSatir=-2,kelimeler=[];

  const temiz=s=>(s||"").replace(/\*/g,"");

  window.sozKare=function(){
    const L=AYAR.sozler,t=Muzik.t,b=S.bas||0;
    let i=-1;while(i+1<L.length&&L[i+1][0]<=t)i++;
    const idx=Math.max(i,0);

    if(i!==aktSatir){
      const ileri=i>aktSatir&&aktSatir>=-1;
      aktSatir=i;
      const kayit=L[idx];
      const metin=kayit[1];
      const onceki=idx>0?temiz(L[idx-1][1]):"";
      const sonraki=L[idx+1]?temiz(L[idx+1][1]):"";

      pPrev.textContent=i>=0?onceki:"";
      pNext.textContent=sonraki;
      if(pMini)pMini.textContent=temiz(metin);

      // Satir gecis animasyonu: asagidan yukariya ipeksi kayma
      if(stg&&ileri){
        stg.classList.remove("slide");
        void stg.offsetWidth;
        stg.classList.add("slide");
      }

      pNow.textContent="";
      kelimeler=[];
      const parcalar=metin.split(" ");
      const wZaman=kayit[2]||null;
      const bitis=kayit[3]||(L[idx+1]?L[idx+1][0]:kayit[0]+4.2);
      const sure=Math.max(.6,bitis-kayit[0]);

      let kanca=false;
      parcalar.forEach((ham,wi)=>{
        if(ham.startsWith("*"))kanca=true;
        const vurgulu=kanca;
        if(ham.endsWith("*"))kanca=false;
        const yazi=temiz(ham);

        const sp=document.createElement("span");
        sp.className="lyr-w"+(vurgulu?" hook":"");
        sp.textContent=yazi;

        // Kelimenin gercek baslangic ve bitis saniyesi
        const ws=wZaman&&wZaman[wi]!==undefined ? wZaman[wi] : kayit[0]+(sure*.78)*(wi/parcalar.length);
        const we=wZaman&&wZaman[wi+1]!==undefined ? Math.max(ws+.18,wZaman[wi+1]) : Math.max(ws+.28, wi===parcalar.length-1 ? Math.min(bitis,ws+.85) : kayit[0]+(sure*.78)*((wi+1)/parcalar.length));

        pNow.append(sp," ");
        kelimeler.push({el:sp,ws,we,hook:vurgulu,p:-1});
      });

      if(icEl){
        [...icEl.children].forEach((x,j)=>x.classList.toggle("on",j===i));
        if(!tamEl.hidden&&i>=0&&icEl.children[i])icEl.children[i].scrollIntoView({block:"center",behavior:"smooth"});
      }
    }

    // Her karede kelimenin okunma yuzdesini (%0 -> %100) akici olarak guncelle
    for(let j=0;j<kelimeler.length;j++){
      const k=kelimeler[j];
      const hamP=i<0?0:kis((t-k.ws)/Math.max(.16,k.we-k.ws),0,1);
      // Smoothstep ile kadife dolgu
      const p=hamP*hamP*(3-2*hamP);
      const aktif=hamP>0&&hamP<1;
      // Bas vurdugunda o an okunan veya vurgulu kelime canli parlar
      const basLift=k.hook&&p>.15 ? b*2.5 : (aktif ? b*1.8 : 0);
      if(Math.abs(p-k.p)>.004||basLift>.05){
        k.p=p;
        k.el.style.setProperty("--p",(p*100).toFixed(1)+"%");
        const y=(-p*2.5 - basLift).toFixed(2);
        const sc=(1 + (aktif?Math.sin(p*3.1416)*.035:0) + (k.hook&&p>.2?b*.045:0)).toFixed(4);
        k.el.style.transform=`translate3d(0,${y}px,0) scale(${sc})`;
      }
      const bitti=p>=.99;
      if(k.el.classList.contains("lit")!==bitti)k.el.classList.toggle("lit",bitti);
      if(k.el.classList.contains("sing")!==aktif)k.el.classList.toggle("sing",aktif);
    }
  };

  if(typeof window.sozParca==="function")window.sozParca=function(){};
}

// 3) Profil ve muzik kapaginda 4K canli WebGL kristal kaya
{
  const avlar=$$("[data-avatar],[data-kapak]");
  if(avlar.length&&window.Tas){
    const boy=112,kanvaslar=[];
    avlar.forEach(el=>{
      el.style.backgroundImage="none";
      el.style.background="#0b0b0d";
      el.style.overflow="hidden";
      el.style.position="relative";
      const c=document.createElement("canvas");
      c.width=c.height=boy;
      c.style.cssText="width:100%;height:100%;display:block;border-radius:inherit";
      el.append(c);
      kanvaslar.push(c.getContext("2d"));
    });
    let sonAv=0;
    window._avatarKare=function(z){
      if(z-sonAv<.033)return;
      sonAv=z;
      Tas.ciz(boy,boy,1,boy/2,boy/2,boy*.92,0,S.bas||0,1,z*.85,0,0);
      for(const k of kanvaslar){
        k.clearRect(0,0,boy,boy);
        k.drawImage(Tas.cv,0,0,boy,boy);
      }
    };
  }
}

// 4) Modern, sik, sade, soft ozel ok imleci
{
  const nokta=$(".cursor i");
  $$(".cursor b").forEach(b=>b.style.display="none");
  if(!nokta.querySelector("svg")){
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 24 24");
    svg.setAttribute("class","cur-arrow");
    svg.innerHTML=`<path fill="#f5f6fa" stroke="rgba(12,12,15,0.82)" stroke-width="1.35" stroke-linejoin="round" d="M5.2 3.8c-.6-.5-1.5 0-1.5.8v14.2c0 .8.9 1.2 1.5.6l3.8-3.6c.3-.3.8-.5 1.2-.5h5.3c.8 0 1.2-.9.6-1.5L5.2 3.8Z"/>`;
    nokta.append(svg);
  }
  addEventListener("pointerdown",()=>nokta.classList.add("press"));
  addEventListener("pointerup",()=>nokta.classList.remove("press"));

  let x=-99,y=-99;
  imlecKare=function(dt){
    S.mv*=Math.exp(-dt*3);
    if(x<-50){x=S.mx;y=S.my}
    const k=1-Math.exp(-dt*55);
    x+=(S.mx-x)*k;
    y+=(S.my-y)*k;
    nokta.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
  };
}