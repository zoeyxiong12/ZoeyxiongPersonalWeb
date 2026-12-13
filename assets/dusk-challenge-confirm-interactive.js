(() => {
 const box=document.querySelector('#decisions [data-interactive="confirm"]');if(!box)return;
 const frame=box.querySelector('iframe'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let ready=false,visible=false,zoomed=reduced.matches,started=false;
 const timers=new Set();
 function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id)}
 function clearTimers(){timers.forEach(clearTimeout);timers.clear()}
 function draw(){
  const w=box.clientWidth,h=box.clientHeight,scale=zoomed?w/680:w/918;
  frame.style.transform=`translate(${zoomed?-198*scale:0}px,${zoomed?-(645-h/scale)*scale:0}px) scale(${scale})`;
 }
 function start(){
  if(!ready||!visible||started||reduced.matches)return;
  started=true;box.dataset.demoPhase='overview';
  later(()=>{
   if(!visible)return;
   zoomed=true;box.dataset.demoPhase='focus';box.classList.add('zoom-animating');draw();
   later(()=>{
    if(!visible)return;
    box.dataset.demoPhase='settled';
    later(()=>{
     if(!visible)return;
     box.dataset.demoPhase='highlight';
     frame.contentWindow.postMessage({type:'dusk-challenge-highlight'},location.origin);
    },700);
   },1600);
  },750);
 }
 function reset(){
  clearTimers();started=false;zoomed=reduced.matches;
  box.classList.remove('zoom-animating');box.dataset.demoPhase='idle';draw();
  frame.contentWindow?.postMessage({type:'dusk-challenge-stop'},location.origin);
 }
  function inReadingPosition(box) {
    const rect = box.closest('.design-challenge').getBoundingClientRect();
    const header = document.querySelector('body > header');
    const top = Math.min(innerHeight * .22, Math.max(80, (header?.getBoundingClientRect().bottom || 64) + 20));
    const bottom = innerHeight - 28, available = bottom - top;
    const visible = Math.max(0, Math.min(rect.bottom, bottom) - Math.max(rect.top, top));
    const required = Math.min(rect.height * .86, available * .9);
    const center = (rect.top + rect.bottom) / 2;
    return visible >= required && center <= top + available * .6 && center >= top + available * .2;
  }
 function checkReadingPosition(){
  const rect=box.getBoundingClientRect();
  if(rect.bottom<=0||rect.top>=innerHeight){
   if(visible||started||zoomed!==reduced.matches)reset();
   visible=false;
  } else if(inReadingPosition(box)){
   visible=true;start();
  } else if(!zoomed){
   visible=false;clearTimers();started=false;box.dataset.demoPhase='idle';
  }
 }
 let pending=false;
 function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;checkReadingPosition()})}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 document.fonts.ready.then(schedule);
 addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.origin!==location.origin)return;
  if(event.data?.type==='dusk-challenge-ready'){ready=true;checkReadingPosition()}
  if(event.data?.type==='dusk-challenge-highlight-complete'&&visible&&started)box.dataset.demoPhase='held';
 });
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)reset();else start();
 });
 new ResizeObserver(draw).observe(box);
 reduced.addEventListener('change',()=>{reset();if(!reduced.matches)start()});
 draw();schedule();
})();
