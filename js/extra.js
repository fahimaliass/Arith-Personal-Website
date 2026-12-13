/* Fahim's Website v5 — extra scripting
   Toast notifications, dark mode, font-size + contrast tools, search overlay,
   typing effect, scroll reveal, counters, skill bars, lightbox, image-map resize,
   contact-form validation, time-on-site timer, bubbles. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const root=document.documentElement;

/* ---- Toast notifications ---- */
let box=$("#toasts");
if(!box){box=document.createElement("div");box.id="toasts";box.setAttribute("role","status");box.setAttribute("aria-live","polite");document.body.append(box)}
function toast(title,msg,icon="🔔",ms=4500){
  const t=document.createElement("div");t.className="toast";
  t.innerHTML=`<span class="ti">${icon}</span><div><b>${title}</b>${msg}</div>`;
  box.append(t);
  const kill=()=>{t.classList.add("out");setTimeout(()=>t.remove(),400)};
  t.addEventListener("click",kill);setTimeout(kill,ms);
}
window.fahimToast=toast;

/* ---- Theme (dark), font size, high contrast ---- */
const themeBtn=$("#themeBtn"),contrastBtn=$("#contrastBtn"),fontUp=$("#fontUp"),fontDown=$("#fontDown");
function setTheme(d){root.dataset.theme=d?"dark":"light";store.set("fm_theme",d?"dark":"light");if(themeBtn){themeBtn.textContent=d?"☀":"🌙";themeBtn.setAttribute("aria-pressed",d)}}
setTheme(store.get("fm_theme")==="dark");
if(themeBtn)themeBtn.addEventListener("click",()=>{const d=root.dataset.theme!=="dark";setTheme(d);toast(d?"Dark mode":"Light mode","Theme saved for your next visit.",d?"🌙":"☀️",2500)});
let fs=parseInt(store.get("fm_fs")||100,10);
function setFs(n){fs=Math.max(85,Math.min(140,n));root.style.fontSize=fs+"%";store.set("fm_fs",fs)}
setFs(fs);
if(fontUp)fontUp.addEventListener("click",()=>{setFs(fs+10);toast("Text size",fs+"%","🔠",1800)});
if(fontDown)fontDown.addEventListener("click",()=>{setFs(fs-10);toast("Text size",fs+"%","🔡",1800)});
function setHc(on){root.classList.toggle("hc",on);store.set("fm_hc",on?"1":"0");if(contrastBtn)contrastBtn.setAttribute("aria-pressed",on)}
setHc(store.get("fm_hc")==="1");
if(contrastBtn)contrastBtn.addEventListener("click",()=>{const on=!root.classList.contains("hc");setHc(on);toast("High contrast",on?"On":"Off","◐",2000)});

/* ---- Welcome notification (once per tab session) ---- */
if(!sessionStorage.getItem("fm_welcome")&&$(".hero")){
  try{sessionStorage.setItem("fm_welcome","1")}catch(e){}
  const h=new Date().getHours(),g=h<12?"Good morning":h<18?"Good afternoon":"Good evening";
  setTimeout(()=>toast(g+"!","Welcome to Fahim's Website. Tap the music button to play background music.","👋",6000),900);
}

/* ---- Time-on-site timer in footer ---- */
const vt=$("#visitTimer");
if(vt){const t0=Date.now();setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);vt.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")},1000)}

/* ---- Typing effect ---- */
$$(".typing[data-words]").forEach(el=>{
  const words=el.dataset.words.split("|");let w=0,c=0,del=false;
  (function loop(){
    const word=words[w];el.textContent=word.slice(0,c);
    if(!del&&c===word.length){del=true;return setTimeout(loop,1500)}
    if(del&&c===0){del=false;w=(w+1)%words.length}
    c+=del?-1:1;setTimeout(loop,del?45:90);
  })();
});

/* ---- Scroll reveal, counters, skill bars ---- */
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  const el=e.target;io.unobserve(el);
  if(el.classList.contains("reveal"))el.classList.add("in");
  if(el.classList.contains("bar"))el.classList.add("go");
  if(el.dataset.count!==undefined){
    const end=+el.dataset.count,t0=performance.now();
    (function step(t){const p=Math.min((t-t0)/1400,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)})(t0);
  }
}),{threshold:.2});
$$(".reveal,.bar,[data-count]").forEach(el=>io.observe(el));

/* ---- Floating bubbles in hero / page header ---- */
$$(".hero,.page-header").forEach(h=>{
  const b=document.createElement("div");b.className="bubbles";b.setAttribute("aria-hidden","true");
  for(let i=0;i<10;i++){const s=document.createElement("span"),z=14+Math.random()*46;
    s.style.cssText=`left:${Math.random()*100}%;width:${z}px;height:${z}px;animation-duration:${9+Math.random()*12}s;animation-delay:${-Math.random()*14}s`;b.append(s)}
  h.append(b);
});

/* ---- Search overlay (site-wide) ---- */
const INDEX=[
 {t:"Home",u:"index.html",k:"welcome clock hero start main"},
 {t:"Biodata",u:"biodata.html",k:"about me profile name nickname birth nationality"},
 {t:"Biodata › Hobbies",u:"biodata.html#hobbies",k:"hobby hobbies interests photos"},
 {t:"Biodata › Goals",u:"biodata.html#goals",k:"goals plan ordered list future"},
 {t:"Biodata › Contact",u:"biodata.html#contact",k:"email programme study contact"},
 {t:"Experience",u:"experience.html",k:"work job association club project volunteer"},
 {t:"Experience › Skills",u:"experience.html#skills",k:"skills html css javascript table level"},
 {t:"Education",u:"education.html",k:"school primary secondary university uitm"},
 {t:"Family",u:"family.html",k:"father mother sister brother parents siblings"},
 {t:"Family › Family Tree",u:"family.html#tree",k:"tree nested list relatives"},
 {t:"Gallery",u:"gallery.html",k:"photos pictures images lightbox"},
 {t:"Gallery › Videos",u:"gallery.html#videos",k:"video audio sound movie"},
 {t:"Contact",u:"contact.html",k:"contact author form message email credentials"}
];
const ov=document.createElement("div");ov.className="search-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Search this website");
ov.innerHTML='<div class="search-box"><input type="search" id="sInput" placeholder="Search this website… (e.g. gallery, skills, contact)" aria-label="Search"><ul id="sList"></ul><p class="search-hint">Press <kbd>Esc</kbd> to close · <kbd>/</kbd> to open search anywhere</p></div>';
document.body.append(ov);
const sIn=$("#sInput",ov),sList=$("#sList",ov);
function renderSearch(q){
  q=q.trim().toLowerCase();
  const r=INDEX.filter(i=>!q||(i.t+" "+i.k).toLowerCase().includes(q));
  sList.innerHTML=r.length?r.map(i=>`<li><a href="${i.u}"><span>${i.t}</span><small>${i.u}</small></a></li>`).join(""):'<li style="padding:12px;color:var(--muted)">No results found. Try another word.</li>';
}
function openSearch(){ov.classList.add("open");sIn.value="";renderSearch("");setTimeout(()=>sIn.focus(),50)}
function closeSearch(){ov.classList.remove("open")}
$$(".search-open").forEach(b=>b.addEventListener("click",openSearch));
sIn.addEventListener("input",()=>renderSearch(sIn.value));
sIn.addEventListener("keydown",e=>{if(e.key==="Enter"){const a=$("a",sList);if(a)location.href=a.getAttribute("href")}});
ov.addEventListener("click",e=>{if(e.target===ov)closeSearch()});
addEventListener("keydown",e=>{
  if(e.key==="Escape"){closeSearch();closeLb();closePops()}
  if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();openSearch()}
});

/* ---- Pop-ups: social media (biodata) + school location (education) ---- */
const pops=$$(".pop");let popOpener=null;
function openPop(p,opener){if(!p)return;popOpener=opener||null;p.classList.add("open");document.body.style.overflow="hidden";const f=$(".pop-close",p);if(f)setTimeout(()=>f.focus(),50)}
function closePops(){pops.forEach(p=>p.classList.remove("open"));document.body.style.overflow="";if(popOpener){popOpener.focus();popOpener=null}}
pops.forEach(p=>p.addEventListener("click",e=>{if(e.target===p||e.target.closest(".pop-close"))closePops()}));
$$("[data-pop]").forEach(t=>{
  const open=()=>openPop(document.getElementById(t.dataset.pop),t);
  t.addEventListener("click",open);
  t.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}});
});
$$("[data-map]").forEach(b=>b.addEventListener("click",()=>{
  const m=document.getElementById("mapModal");if(!m)return;
  $("#mapName",m).textContent=b.dataset.name;$("#mapAddr",m).textContent=b.dataset.addr;$("#mapLink",m).href=b.dataset.map;openPop(m,b);
}));

/* ---- Lightbox for gallery photos ---- */
const lb=document.createElement("div");lb.className="lightbox";lb.setAttribute("role","dialog");lb.setAttribute("aria-label","Photo viewer");
lb.innerHTML='<button aria-label="Close photo">✕</button><div><img alt=""><p></p></div>';document.body.append(lb);
function closeLb(){lb.classList.remove("open")}
lb.addEventListener("click",e=>{if(e.target===lb||e.target.tagName==="BUTTON")closeLb()});
$$(".gallery .shot:not(.video-shot) .media, .imgzoom").forEach(m=>m.addEventListener("click",()=>{
  const img=m.matches("img")?m:$("img",m);if(!img)return toast("No photo yet","Add your image into the images folder.","🖼️",3000);
  const li=$("img",lb);li.src=img.src;li.alt=img.alt;$("p",lb).textContent=(m.closest("figure")?.querySelector("figcaption")?.textContent)||img.alt;lb.classList.add("open");
}));

/* ---- Responsive image map (rescale area coords) ---- */
$$("img[usemap]").forEach(img=>{
  const map=$("map[name='"+img.getAttribute("usemap").slice(1)+"']");if(!map)return;
  const areas=$$("area",map);areas.forEach(a=>a.dataset.c=a.coords);
  const fit=()=>{const k=img.clientWidth/(img.naturalWidth||img.width||1);if(!k)return;areas.forEach(a=>a.coords=a.dataset.c.split(",").map(n=>Math.round(n*k)).join(","))};
  img.addEventListener("load",fit);addEventListener("resize",fit);fit();
  areas.forEach(a=>a.addEventListener("mouseenter",()=>{img.title=a.alt}));
});

/* ---- Copy e-mail button ---- */
$$("[data-copy]").forEach(b=>b.addEventListener("click",()=>{
  const v=b.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast("Copied!",v,"📋",2500)).catch(()=>toast("Copy","Select the text and press Ctrl+C.","📋",3000));
}));

/* ---- Contact form validation ---- */
const form=$("#contactForm");
if(form){
  const msg=$("#cMsg"),cnt=$("#cCount");
  if(msg&&cnt)msg.addEventListener("input",()=>cnt.textContent=msg.value.length+" / 300");
  const rules={cName:v=>v.trim().length>=2,cEmail:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),cMsg:v=>v.trim().length>=10};
  form.addEventListener("submit",e=>{
    e.preventDefault();let ok=true;
    Object.keys(rules).forEach(id=>{const f=document.getElementById(id),good=rules[id](f.value);f.closest(".field").classList.toggle("invalid",!good);if(!good)ok=false});
    if(!ok)return toast("Please check the form","Some fields need your attention.","⚠️");
    const to=form.dataset.to,sub=encodeURIComponent($("#cTopic").value+" — message from "+$("#cName").value),
          body=encodeURIComponent($("#cMsg").value+"\n\n— "+$("#cName").value+" ("+$("#cEmail").value+")");
    toast("Message ready!","Your email app will open now.","✅");
    setTimeout(()=>{location.href=`mailto:${to}?subject=${sub}&body=${body}`},900);
  });
}

/* ---- Footer: current year ---- */
$$(".yr").forEach(s=>s.textContent=new Date().getFullYear());
})();
