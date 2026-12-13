(() => {
 const players=[...document.querySelectorAll('[data-video-player]')];if(!players.length)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),ratios=new Map(),manualPause=new WeakSet();let seeking=null;
 const time=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
 const playIcon='<path d="m9 5 10 7-10 7Z"/>',pauseIcon='<path d="M7 5h4v14H7zm7 0h4v14h-4z"/>';
 const update=()=>{
  const candidates=players.filter(p=>(ratios.get(p)||0)>=.35),active=candidates.sort((a,b)=>ratios.get(b)-ratios.get(a))[0];
  players.forEach(p=>{const v=p.querySelector('video');if(p===active&&!document.hidden&&!reduced.matches&&!manualPause.has(v)&&seeking!==v)v.play().catch(()=>{});else if(p!==active||document.hidden)v.pause()});
 };
 players.forEach(p=>{
  const v=p.querySelector('video'),controls=p.querySelector('.walkthrough-video-controls'),play=p.querySelector('[data-video-play]'),seek=p.querySelector('[data-video-seek]'),clock=p.querySelector('[data-video-time]'),name=v.getAttribute('aria-label');
  v.muted=true;v.controls=false;
  const cover=document.createElement('img');cover.className='walkthrough-start-poster';cover.src=v.poster;cover.alt='';cover.setAttribute('aria-hidden','true');v.after(cover);
  const reveal=()=>{cover.hidden=true};
  // Keep the exact first-frame image until a decoded video frame has been presented.
  if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(reveal);
  else v.addEventListener('playing',()=>requestAnimationFrame(()=>requestAnimationFrame(reveal)),{once:true});
  v.preload='auto';

 });
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{entries.forEach(e=>ratios.set(e.target,e.intersectionRatio));update()},{threshold:[0,.2,.35,.5,.65,.8,1]});players.forEach(p=>observer.observe(p))}
 document.addEventListener('visibilitychange',update);reduced.addEventListener('change',()=>{if(reduced.matches)players.forEach(p=>p.querySelector('video').pause());else update()});
})();
