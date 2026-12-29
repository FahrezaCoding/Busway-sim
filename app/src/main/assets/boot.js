/* muat model & suara di belakang layar, menu tampil duluan */
(()=>{const btn=document.getElementById('start'),label=btn.innerHTML;btn.disabled=true;btn.style.opacity=.6;btn.textContent='MEMUAT…';
let done=false;const ready=()=>{if(done)return;done=true;btn.disabled=false;btn.style.opacity='';btn.innerHTML=label;};
const load=src=>new Promise(r=>{const s=document.createElement('script');s.src=src;s.onload=s.onerror=r;document.body.appendChild(s);});
/* suara diunduh utuh dulu supaya bisa loncat ke tiap halte */
const audio=(el,src)=>fetch(src).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{el.src=URL.createObjectURL(b);}).catch(()=>{});
const model=()=>new Promise(r=>{const t=setInterval(()=>{if(window._glb){clearInterval(t);r();}},150);});
requestAnimationFrame(()=>requestAnimationFrame(async()=>{const a=Promise.all([audio(VO,'vo.mp3'),audio(KK,'kk.mp3')]);
  await load('world.js');await load('bus.js');await Promise.all([a,model()]);ready();}));
setTimeout(ready,20000);})();