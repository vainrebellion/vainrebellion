const menu=document.querySelector('.menu'),nav=document.querySelector('#nav'),lang=document.querySelector('.language');
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');menu.textContent=open?'×':'☰'});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='☰'}));
let current='en';
lang.addEventListener('click',()=>{current=current==='en'?'uk':'en';document.documentElement.lang=current;document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset[current]);lang.textContent=current==='en'?'UA':'EN';lang.setAttribute('aria-label',current==='en'?'Switch to Ukrainian':'Switch to English');});

const tracks=document.querySelector('.tracks'),wrap=document.querySelector('.tracks-wrap'),prev=document.querySelector('.prev'),next=document.querySelector('.next');
function updateEdges(){const max=tracks.scrollWidth-tracks.clientWidth, left=tracks.scrollLeft>3,right=tracks.scrollLeft<max-3;wrap.classList.toggle('fade-left',left);wrap.classList.toggle('fade-right',right);prev.disabled=!left;next.disabled=!right}
let scrollAnimation=0, scrollTarget=null;
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
function stopSlide(){
  if(scrollAnimation)cancelAnimationFrame(scrollAnimation);
  scrollAnimation=0;scrollTarget=null;tracks.classList.remove('is-sliding');
}
function moveCards(dir){
  const card=tracks.querySelector('.track-card');
  const step=card.getBoundingClientRect().width+(parseFloat(getComputedStyle(tracks).gap)||20);
  const max=tracks.scrollWidth-tracks.clientWidth;
  const base=scrollTarget===null?tracks.scrollLeft:scrollTarget;
  const destination=Math.min(max,Math.max(0,Math.round(base/step+3*dir)*step));
  if(scrollAnimation)cancelAnimationFrame(scrollAnimation);
  scrollTarget=destination;tracks.classList.add('is-sliding');
  const from=tracks.scrollLeft, distance=destination-from;
  if(reduceMotion.matches||Math.abs(distance)<2){tracks.scrollLeft=destination;stopSlide();updateEdges();return}
  const start=performance.now(),duration=660;
  function frame(now){
    const t=Math.min(1,(now-start)/duration);
    const eased=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    tracks.scrollLeft=from+distance*eased;
    if(t<1){scrollAnimation=requestAnimationFrame(frame)}else{tracks.scrollLeft=destination;stopSlide();updateEdges()}
  }
  scrollAnimation=requestAnimationFrame(frame);
}
prev.addEventListener('click',()=>moveCards(-1));next.addEventListener('click',()=>moveCards(1));
tracks.addEventListener('scroll',updateEdges,{passive:true});
tracks.addEventListener('pointerdown',stopSlide,{passive:true});
tracks.addEventListener('wheel',stopSlide,{passive:true});
window.addEventListener('resize',()=>{stopSlide();updateEdges()});updateEdges();

const cards=Array.from(document.querySelectorAll('.track-card'));
const dialog=document.querySelector('#listen-dialog'), dialogTitle=document.querySelector('#dialog-heading'),dialogCover=document.querySelector('#dialog-cover');
let lastPlay=null;
function loadStats(id){try{return JSON.parse(localStorage.getItem('vr-track-'+id))||{liked:false,plays:0}}catch{return {liked:false,plays:0}}}
function saveStats(id,stats){try{localStorage.setItem('vr-track-'+id,JSON.stringify(stats))}catch{}}
cards.forEach(card=>{
  const id=card.dataset.track,play=card.querySelector('.play'),like=card.querySelector('.like'),title=card.querySelector('h3').textContent,stats=loadStats(id);
  function renderStats(){like.setAttribute('aria-pressed',String(stats.liked));like.innerHTML=(stats.liked?'♥':'♡')+' <span class="like-count">'+(stats.liked?1:0)+'</span>'}
  renderStats();
  like.addEventListener('click',()=>{stats.liked=!stats.liked;saveStats(id,stats);renderStats()});
  play.addEventListener('click',()=>{lastPlay=play;dialogTitle.textContent=title;dialogCover.src=card.querySelector('.track-cover').getAttribute('src');dialog.showModal()});
});
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>lastPlay?.focus({preventScroll:true}));

// Scroll-linked color depth: begin just before the city recedes, deepen beneath it.
const heroSection=document.querySelector('.hero');
let depthFrame=0;
function paintDepth(){
  const end=heroSection.getBoundingClientRect().bottom+window.scrollY;
  const start=end-window.innerHeight*.49;
  const range=Math.max(window.innerHeight*.71,285);
  const progress=Math.min(1,Math.max(0,(window.scrollY-start)/range));
  const eased=progress*progress*(3-2*progress);
  document.documentElement.style.setProperty('--depth',(eased*100).toFixed(2)+'%');
  document.documentElement.style.setProperty('--depth-opacity',eased.toFixed(3));
  depthFrame=0;
}
function queueDepth(){if(!depthFrame)depthFrame=requestAnimationFrame(paintDepth)}
window.addEventListener('scroll',queueDepth,{passive:true});
window.addEventListener('resize',queueDepth);
paintDepth();


// Header returns after a short upward motion, with a small dead zone against jitter.
const header=document.querySelector('.header');
let previousY=Math.max(0,window.scrollY), direction=0, travel=0, headerFrame=0;
function paintHeader(){
  const y=Math.max(0,window.scrollY),delta=y-previousY;previousY=y;
  if(y<35||nav.classList.contains('open')){header.classList.remove('is-hidden');travel=0;direction=0}
  else if(delta!==0){
    const nextDirection=delta>0?1:-1;
    if(nextDirection!==direction){travel=0;direction=nextDirection}
    travel+=Math.abs(delta);
    if(travel>=10){if(direction<0)header.classList.remove('is-hidden');else if(y>header.offsetHeight+15)header.classList.add('is-hidden');travel=0}
  }
  headerFrame=0;
}
window.addEventListener('scroll',()=>{if(!headerFrame)headerFrame=requestAnimationFrame(paintHeader)},{passive:true});
header.addEventListener('focusin',()=>{if(header.querySelector(':focus-visible'))header.classList.remove('is-hidden')});
