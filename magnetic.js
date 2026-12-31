// Translate separately so the button can keep its own hover and entrance transforms.
(() => {
  const input = matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)');
  const selector = 'button:enabled, a.button, a.service-item, a.project-card, a.social-link, [role="button"]';
  const moving = new Map();
  let active, frame, last;

  function settle() {
    if (active) active.tx = active.ty = 0;
    active = null;
  }
  function reset() {
    settle();
    cancelAnimationFrame(frame);
    frame = last = 0;
    for (const el of moving.keys()) el.style.removeProperty('translate');
    moving.clear();
  }
  function draw(time) {
    frame = 0;
    const dt = Math.min(32, time - (last || time - 16));
    last = time;
    const gain = 1 - Math.exp(-dt / 72);
    for (const [el, state] of moving) {
      state.x += (state.tx - state.x) * gain;
      state.y += (state.ty - state.y) * gain;
      const distance = Math.hypot(state.tx - state.x, state.ty - state.y);
      if (!el.isConnected || (state !== active && distance < .05)) {
        el.style.removeProperty('translate');
        moving.delete(el);
        continue;
      }
      el.style.translate = state.x.toFixed(2) + 'px ' + state.y.toFixed(2) + 'px';
      if (distance >= .05) schedule();
    }
    if (!frame) last = 0;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function release() {
    if (!active) return;
    settle();
    schedule();
  }
  document.addEventListener('pointermove', event => {
    if (!input.matches || event.pointerType !== 'mouse' || event.buttons ||
        document.body.classList.contains('motion-paused')) return release();
    const el = event.target.closest(selector);
    if (!el) return release();
    if (!moving.has(el)) moving.set(el, {x:0, y:0, tx:0, ty:0});
    const state = moving.get(el);
    if (state !== active) settle();
    active = state;
    const box = el.getBoundingClientRect();
    // Measure from the resting center. Keep artwork in tightly spaced galleries aligned.
    const dx = event.clientX - (box.left + box.width / 2 - state.x);
    const dy = event.clientY - (box.top + box.height / 2 - state.y);
    const limit = el.matches('.button,.intro-capsule,.service-item') ? 9 :
      el.matches('.curve-card,.motion-piece,.walk-frame,.art-tile,.gallery-tile') ? 2 : 5;
    state.tx = Math.tanh(dx / Math.max(20, box.width * .44)) * limit;
    state.ty = Math.tanh(dy / Math.max(18, box.height * .5)) * Math.min(limit, 6);
    schedule();
  }, {passive:true});
  document.addEventListener('pointerout', event => {
    if (!active) return;
    const from = event.target.closest(selector);
    if (moving.get(from) === active && !from.contains(event.relatedTarget)) release();
  });
  document.addEventListener('pointerdown', release, true);
  document.addEventListener('click', reset, true);
  document.addEventListener('scroll', release, {capture:true, passive:true});
  input.addEventListener('change', reset);
  addEventListener('blur', reset);
  addEventListener('pagehide', reset);
})();
