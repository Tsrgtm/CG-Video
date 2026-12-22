function animate(gsap, root, n) {
  const tl = gsap.timeline({ paused: true }), q = (s) => root.querySelector(s), all = (s) => Array.from(root.querySelectorAll(s));
  const curve = (x1, y1, x2, y2) => (p) => {
    let l = 0, h = 1, t;
    const f = (u, v) => 3 * t * (1 - t) * ((1 - t) * u + t * v) + t * t * t;
    for (let j = 0; j < 14; j++) {
      t = (l + h) / 2;
      if (f(x1, x2) < p) l = t;
      else h = t;
    }
    return f(y1, y2);
  };
  const roll = curve(0.18, 0.8, 0.2, 1), lift = curve(0.22, 0.86, 0.19, 1.04), out = curve(0.5, 0.01, 0.8, 0.35);
  tl.fromTo(q(".sun"), { y: 65, x: 0 }, { x: 0, y: -45, duration: 5.9, ease: "sine.inOut" }, 0).to(q(".sun"), { y: 65, duration: 1.3, ease: "sine.inOut" }, 5.9);
  tl.fromTo(q(".base"), { opacity: 0 }, { opacity: 1, duration: 0.37, ease: "sine.out" }, 0);
  tl.to(q(".base"), { opacity: 0, duration: 0.35, ease: "sine.in" }, 6.85);
  all(".title,.script,.subtitle,.footer,.flagbox").forEach((el, j) => tl.from(el, { opacity: 0, y: 52, duration: 0.76, ease: roll }, 0.08 + 0.13 * j));
  if (q(".when")) tl.from(q(".when"), { opacity: 0, duration: 0.38 }, 0).to(q(".when"), { opacity: 0, duration: 0.28 }, 6.92);
  if (q(".arc")) {
    tl.fromTo(q(".plane"), { offsetDistance: "0%", opacity: 0 }, { offsetDistance: "100%", opacity: 1, duration: 2.15, ease: curve(0.33, 0.38, 0.15, 0.99) }, 0.27);
    tl.fromTo(q(".arc"), { clipPath: "inset(-40px 100% -50px 0)" }, { clipPath: "inset(-40px 6% -50px 0)", duration: 2.15, ease: curve(0.33, 0.38, 0.15, 0.99) }, 0.27);
    tl.to(q(".arc path"), { strokeDashoffset: -45, duration: 6.7, ease: "none" }, 0);
  }
  const cards = all(".portrait");
  cards.forEach((el, i) => {
    const t = 0.07 + 0.145 * i;
    tl.from(el, { y: n % 3 === 1 ? 82 : 108, x: n % 3 === 2 ? 84 : 0, rotation: i % 2 ? 4 : -4, opacity: 0, duration: 0.85, ease: lift }, t);
    const seal = el.querySelector(".award");
    if (seal) tl.from(seal, { scale: 0.15, opacity: 0, rotation: -50, duration: 0.52, ease: curve(0.25, 1.48, 0.35, 1) }, t + 0.45);
    const face = el.querySelector(".face");
    if (face) tl.fromTo(face, { scale: 1.005 }, { scale: face.classList.contains("still") ? 1.065 : 1.027, duration: 7.2, ease: "sine.inOut" }, 0);
    const over = el.querySelector(".over");
    if (over) {
      tl.to(over.querySelector("img"), { scale: 1.07, duration: 3.58, ease: "sine.inOut" }, 0);
      tl.to(over, { clipPath: "inset(0 0 100% 0)", duration: 0.75, ease: curve(0.6, 0, 0.19, 1) }, 2.76 + i * 0.13);
    }
    tl.to(el, { y: -48, opacity: 0, duration: 0.42, ease: out }, 6.73 - i * 0.048);
  });
  all(".decor b").forEach((el, i) => tl.to(el, { y: 1730, x: 110 * Math.sin(i * 13), rotation: 400 + i * 37, rotationY: i * 125 + 380, opacity: 0.58, duration: 4.3 + i % 5 * 0.31, ease: "none" }, i % 4 * 0.17));
  return tl;
}
;(()=>{
"use strict"
const $=id=>document.getElementById(id)
const stage=$('stage'),screen=$('screen'),controls=$('controls'),bed=$('bed'),play=$('transport'),sound=$('sound'),expand=$('expand')
const scenes=Array.from(document.querySelectorAll('template[data-index]'))
const seconds=7.2,period=seconds*scenes.length
const local=location.protocol==='file:'
const cache=new Map()
async function cached(url){
 if(local)return url
 if(!cache.has(url))cache.set(url,(async()=>{
  for(let attempt=0;attempt<3;attempt++){
   try{
    const res=await fetch(url,{cache:'force-cache'})
    if(!res.ok)throw Error('HTTP '+res.status)
    const blob=await res.blob()
    const expected=Number(res.headers.get('content-length'))
    if(expected&&blob.size!==expected)throw Error('Incomplete media')
    return URL.createObjectURL(blob)
   }catch{await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)))}
  }
  cache.delete(url)
  return url
 })())
 return cache.get(url)
}
let running=false
let current,next,started=performance.now(),held=0,paused=false,silent=true,timer,wake,wasHidden=false
function size(){
 const scale=Math.min(screen.clientWidth/1920,screen.clientHeight/1080)
 stage.style.transform='scale('+scale+') translate(-50%,-50%)'
}
size()
window.addEventListener('resize',size)
function make(n){
 const el=scenes[n].content.firstElementChild.cloneNode(true)
 el.classList.add('queued')
 const ready=[...el.querySelectorAll('video')].map(async v=>{
  const url=v.dataset.src
  const blob=await cached(url)
  if(el.dataset.retired)return
  v.src=blob
  v.load()
  await new Promise(resolve=>{
   v.addEventListener('canplay',resolve,{once:true})
   v.addEventListener('error',resolve,{once:true})
   setTimeout(resolve,5000)
  })
 })
 stage.appendChild(el)
 ready.push(...[...el.querySelectorAll('img')].map(img=>img.decode?.().catch(()=>{})))
 const films=[...el.querySelectorAll('video')].map(v=>{
  v.muted=true
  v.disableRemotePlayback=true
  const delay=v.parentNode.querySelector('.over')?2.55:0
  return {v,delay}
 })
 return {el,n,films,ready:Promise.all(ready),line:animate(gsap,el,n)}
}
function release(scene){
 if(!scene)return
 scene.el.dataset.retired='yes';scene.line.kill()
 scene.el.remove()
 for(const {v} of scene.films){v.pause();v.removeAttribute('src');v.load()}
}
function cue(c,t){
 for(const {v,delay} of c.films){
  const s=t-delay
  if(!v.src||s<0||v.ended||v.error)continue
  if(v.readyState>=1&&Math.abs(v.currentTime-s)>.36&&s<v.duration-.12&&!v.seeking)v.currentTime=s
  if(v.paused&&!paused&&!document.hidden&&!v.ended)v.play().catch(()=>{})
 }
}
function time(){if(!running)return 0;return (held+(paused?0:(performance.now()-started)/1000))%period}
let last=-1
function show(t){
 const n=Math.min(scenes.length-1,Math.floor(t/seconds)),within=t-n*seconds
 if(!current||current.n!==n){
  const old=current
  if(next&&next.n!==n){release(next);next=null}
  current=next||make(n);next=null
  current.line.seek(within)
  current.el.classList.remove('queued')
  release(old)
  last=-1
 }
 current.line.seek(within)
 if(within>.7&&!next)next=make((n+1)%scenes.length)
 if(last<0||within-last>.15){
  cue(current,within)
  if(!silent&&bed.paused&&bed.src&&!bed.error)bed.play().catch(()=>{})
  if(!silent&&!bed.paused&&Math.abs(bed.currentTime-t)>.38&&Math.abs(bed.currentTime-t)<period-.4)bed.currentTime=t
  last=within
 }
}
function tick(){
 if(!paused&&!document.hidden)show(time())
 requestAnimationFrame(tick)
}
function label(){
 sound.setAttribute('aria-label',silent?'Turn sound on':'Mute')
 play.setAttribute('aria-label',paused?'Play':'Pause')
 expand.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')
 $('waves').setAttribute('d',silent?'M16 10l5 5m0-5-5 5':'M16 8q4 4 0 8M19 5q6 7 0 14')
 play.querySelector('path').setAttribute('d',paused?'M6 4l13 8-13 8z':'M8 5v14M16 5v14')
 expand.querySelector('path').setAttribute('d',document.fullscreenElement?'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5':'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5')
}
function reveal(){
 clearTimeout(timer);controls.classList.remove('hidden');screen.classList.add('awake')
 timer=setTimeout(()=>{if(!paused){controls.classList.add('hidden');screen.classList.remove('awake')}},2200)
}
function music(on){
 silent=!on
 if(silent||paused||document.hidden||!bed.src){bed.pause();label();return}
 if(bed.readyState>=1)bed.currentTime=time()
 bed.play().catch(e=>{if(e.name!=='AbortError'){silent=true;label()}})
 label()
}
async function keepAwake(){
 if(!navigator.wakeLock||wake||paused||document.hidden)return
 try{wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null)}catch{}
}
function pause(){
 if(!paused){held=time();paused=true;bed.pause();current?.films.forEach(({v})=>v.pause());wake?.release()}
 else{paused=false;started=performance.now();last=-1;music(!silent);keepAwake()}
 label();reveal()
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 else if(screen.requestFullscreen)screen.requestFullscreen().catch(()=>{})
 else if(screen.webkitRequestFullscreen)screen.webkitRequestFullscreen()
 keepAwake()
}
let tried=false
function firstSound(){
 if(!running&&!bed.src){bed.src='media/departure.mp3';bed.play().catch(()=>{})}
 if(!tried){tried=true;if(silent)music(true)}
}
function launch(){
 firstSound();fullscreen()
 controls.classList.add('hidden');screen.classList.remove('awake');clearTimeout(timer)
}
screen.addEventListener('pointermove',reveal)
screen.addEventListener('pointerdown',reveal)
screen.addEventListener('click',e=>{
 if(controls.contains(e.target))return
 if(!document.fullscreenElement&&!document.webkitFullscreenElement)launch()
 else{firstSound();reveal()}
})
play.onclick=pause
expand.onclick=launch
sound.onclick=()=>{tried=true;music(silent);reveal()}
controls.addEventListener('focusin',reveal)
document.addEventListener('fullscreenchange',()=>{size();label()})
document.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.key==='Tab'){reveal();return}
 if((e.key==='Enter'||e.key===' ')&&controls.contains(e.target)&&!controls.classList.contains('hidden'))return
 if(['Enter',' ','f','F','m','M','k','K'].includes(e.key))e.preventDefault()
 if(e.key==='Enter'||e.key.toLowerCase()==='f')launch()
 if(e.key===' '||e.key.toLowerCase()==='k')pause()
 if(e.key.toLowerCase()==='m')sound.click()
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  wasHidden=!paused
  if(wasHidden)pause()
 }else if(wasHidden){wasHidden=false;pause()}
})
bed.volume=.56
async function boot(){
 next=make(0)
 const audioReady=cached('media/departure.mp3').then(url=>{if(!bed.src||bed.paused){bed.src=url;bed.load()}})
 await Promise.race([Promise.all([next.ready,document.fonts.ready,audioReady]),new Promise(r=>setTimeout(r,10000))])
 started=performance.now()
 running=true
 show(0);tick();music(!tried||!silent);keepAwake()
}
boot()
})()
