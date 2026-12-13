(() => {
  const section = document.querySelector('#decisions.design-challenges');
  if (!section) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const app = {x:42,y:198,width:1008,height:708};
  const states = [...section.querySelectorAll('.decision-zoom:not([data-interactive])')].map(box => ({
    box, img:box.querySelector('img'), crop:box.dataset.focus.split(',').map(Number),
    zoomed:reduced.matches, timer:null, visible:false
  }));
  function transform(state, zoomed) {
    const [x,y,width,height] = state.crop;
    const w = state.box.clientWidth, h = state.box.clientHeight;
    const scale = zoomed ? w / width : Math.min(w / app.width, h / app.height);
    const tx = zoomed ? -x*scale : (w-app.width*scale)/2-app.x*scale;
    const ty = zoomed ? -y*scale : (h-app.height*scale)/2-app.y*scale;
    return `translate(${tx}px,${ty}px) scale(${scale})`;
  }
  function draw(state) {
    state.img.style.transform = transform(state, state.zoomed);
    state.box.classList.add('zoom-ready');
  }
  function start(state) {
    if (state.timer || state.zoomed || !state.visible || !state.img.complete || !state.img.naturalWidth) return;
    state.timer = setTimeout(() => {
      state.timer = null;
      if (!state.visible) return;
      state.zoomed = true;
      state.box.classList.add('zoom-animating');
      draw(state);
    }, 750);
  }
  function reset(state) {
    clearTimeout(state.timer);state.timer=null;
    state.box.classList.remove('zoom-animating');
    state.zoomed = reduced.matches;
    draw(state);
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
  function checkReadingPosition() {
    for (const state of states) {
      const rect=state.box.getBoundingClientRect();
      if(rect.bottom<=0 || rect.top>=innerHeight) {
        if(state.visible || state.timer || state.zoomed!==reduced.matches)reset(state);
        state.visible=false;
      } else if(inReadingPosition(state.box)) {
        state.visible=true;start(state);
      } else if(!state.zoomed) {
        state.visible=false;clearTimeout(state.timer);state.timer=null;
      }
    }
  }
  for (const state of states) {
    draw(state);
    state.img.addEventListener('load', checkReadingPosition);

  }
  let pending=false;
  function schedule(){
    if(pending)return;pending=true;
    requestAnimationFrame(()=>{pending=false;checkReadingPosition()});
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{
    states.forEach(state=>{state.box.classList.remove('zoom-animating');draw(state)});
    schedule();
  },{passive:true});
  document.fonts.ready.then(schedule);
  schedule();
  reduced.addEventListener('change',()=>states.forEach(state=>{
    reset(state);if(!reduced.matches)start(state);
  }));
})();
