// Menu mobile
const menuBtn=document.getElementById("menuBtn"),navLinks=document.getElementById("navLinks");
if(menuBtn&&navLinks)menuBtn.addEventListener("click",()=>navLinks.classList.toggle("open"));

// Scroll progress + back to top
const bar=document.querySelector(".scroll-bar"),top_=document.querySelector(".to-top");
addEventListener("scroll",()=>{
  const h=document.documentElement,p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);
  if(bar)bar.style.width=(p*100)+"%";
  if(top_)top_.classList.toggle("show",h.scrollTop>400);
});
if(top_)top_.addEventListener("click",()=>scrollTo({top:0,behavior:"smooth"}));

// Muzik latar (ingat on/off & kedudukan lagu antara halaman)
(function(){
  const btn=document.getElementById("musicBtn");if(!btn)return;
  const mp3=document.createElement("source");mp3.src="audio/music.mp3";mp3.type="audio/mpeg";
  const wav=document.createElement("source");wav.src="audio/music.wav";wav.type="audio/wav";
  // guna <audio> sebenar supaya fallback mp3 -> wav berfungsi
  const el=document.createElement("audio");el.loop=true;el.volume=0.5;el.append(mp3,wav);document.body.append(el);
  const label=btn.querySelector(".lbl");
  const save=()=>{try{localStorage.setItem("fm_t",el.currentTime)}catch(e){}};
  const ui=on=>{btn.classList.toggle("playing",on);label.textContent=on?"Music on":"Music off";btn.setAttribute("aria-pressed",on)};
  const play=()=>el.play().then(()=>{ui(true);localStorage.setItem("fm_on","1")}).catch(()=>ui(false));
  const t=parseFloat(localStorage.getItem("fm_t")||0);
  el.addEventListener("loadedmetadata",()=>{if(t&&t<el.duration)el.currentTime=t},{once:true});
  setInterval(save,1000);addEventListener("pagehide",save);
  btn.addEventListener("click",e=>{e.stopPropagation();
    if(el.paused){localStorage.setItem("fm_off","");play()}else{el.pause();ui(false);localStorage.setItem("fm_on","");localStorage.setItem("fm_off","1")}});
  ui(false);
  // cuba autoplay; kalau disekat browser, mula pada klik/ketik pertama
  if(localStorage.getItem("fm_off")!=="1"){
    play();
    const first=()=>{if(el.paused&&localStorage.getItem("fm_off")!=="1")play();removeEventListener("pointerdown",first)};
    addEventListener("pointerdown",first);
  }
})();

// Jam 24 jam
const hh=document.getElementById("hh");
if(hh){
  const mm=document.getElementById("mm"),ss=document.getElementById("ss"),dateEl=document.getElementById("clockDate"),
        greetEl=document.getElementById("clockGreeting"),dp=document.getElementById("dayProgress"),pct=document.getElementById("dayPercent");
  const pad=n=>String(n).padStart(2,"0");
  function tick(){
    const n=new Date(),h=n.getHours();
    hh.textContent=pad(h);mm.textContent=pad(n.getMinutes());ss.textContent=pad(n.getSeconds());
    dateEl.textContent=n.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
    greetEl.textContent=h<12?"Good morning":h<18?"Good afternoon":"Good evening";
    const p=(h*3600+n.getMinutes()*60+n.getSeconds())/864;
    dp.style.width=p.toFixed(1)+"%";pct.textContent=Math.round(p)+"%";
  }
  tick();setInterval(tick,1000);
}
