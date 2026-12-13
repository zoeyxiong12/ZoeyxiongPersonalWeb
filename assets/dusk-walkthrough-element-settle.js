/* Keep Problem and video visible; reveal only Solution after a brief pause.
   Card geometry and native page scrolling are never changed. */
(() => {
  const section = document.querySelector('#product.walkthrough-preview');
  if (!section || !('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = [...section.querySelectorAll('.walkthrough-item')];
  const specs = [['.walkthrough-solution-group', 0, 20, 260]];
  const states = cards.flatMap(card => specs.flatMap(([selector, x, y, delay]) => {
    const element = card.querySelector(selector);
    return element ? [{card, element, x, y, delay, entered:false, animation:null, generation:0, direction:1}] : [];
  }));
  const byElement = new Map(states.map(state => [state.element, state]));
  function offset(state) {
    return `translate3d(${state.x}px,${state.y * state.direction}px,0)`;
  }
  function reset(state, direction) {
    state.generation++;
    state.animation?.cancel();
    state.animation = null;
    state.entered = false;
    state.direction = direction;
    if (reduced.matches) {
      state.element.style.removeProperty('transform');
      state.element.style.removeProperty('opacity');
    } else {
      state.element.style.transform = offset(state);
      state.element.style.opacity = '0';
    }
  }
  function reveal(state) {
    if (state.entered || reduced.matches) return;
    state.entered = true;
    const generation = ++state.generation;
    state.animation = state.element.animate([
      {transform:offset(state), opacity:0},
      {transform:'translate3d(0,0,0)', opacity:1}
    ], {
      duration:550, delay:state.delay, easing:'cubic-bezier(.2,.75,.2,1)', fill:'both'
    });
    state.animation.finished.then(() => {
      if (state.generation !== generation) return;
      state.element.style.removeProperty('transform');
      state.element.style.removeProperty('opacity');
      state.animation.cancel();
      state.animation = null;
    }).catch(() => {});
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) reveal(byElement.get(entry.target));
  }, {rootMargin:'0px 0px -10% 0px', threshold:0});
  states.forEach(state => {
    reset(state, state.card.getBoundingClientRect().bottom < 0 ? -1 : 1);
    observer.observe(state.element);
  });
  let pending = false;
  function checkOutside() {
    pending = false;
    if (reduced.matches) return;
    for (const card of cards) {
      const rect = card.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > innerHeight + 100) {
        for (const state of states.filter(state => state.card === card && state.entered)) {
          reset(state, rect.bottom < 0 ? -1 : 1);
        }
      }
    }
  }
  function schedule() {
    if (!pending) {pending = true; requestAnimationFrame(checkOutside);}
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule, {passive:true});
  reduced.addEventListener('change', () => {
    for (const state of states) {
      reset(state, 1);
      if (!reduced.matches) {
        const rect = state.element.getBoundingClientRect();
        if (rect.top < innerHeight * .9 && rect.bottom > 0) reveal(state);
      }
    }
  });
  section.addEventListener('focusin', event => {
    const state = states.find(state => state.element.contains(event.target));
    if (!state) return;
    state.generation++;
    state.animation?.cancel();
    state.animation = null;
    state.entered = true;
    state.element.style.removeProperty('transform');
    state.element.style.removeProperty('opacity');
  });
})();
