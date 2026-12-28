// The intro is only for the homepage. A direct link to a section stays direct.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (location.hash || reduced.matches) return;
  try {
    if (sessionStorage.getItem('portfolio-intro') && !new URLSearchParams(location.search).has('intro')) return;
  } catch { /* Storage is optional. */ }

  const loader = document.createElement('dialog');
  loader.className = 'portfolio-intro';
  loader.setAttribute('aria-labelledby', 'intro-name');
  loader.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <div class="intro-center">
      <div id="intro-name">JERICHO ANGOLLUAN</div>
      <div class="intro-description">
        <span class="intro-role"><span>Poster</span></span> Designer
        <span class="intro-dot" aria-hidden="true"></span>
        <span role="status">Loading portfolio</span>
      </div>
      <button class="intro-capsule" type="button" disabled>
        <span class="intro-water"></span>
        <span class="intro-progress">0%</span>
      </button>
    </div>`;
  const canvas = loader.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const capsule = loader.querySelector('button');
  const progress = loader.querySelector('.intro-progress');
  const water = loader.querySelector('.intro-water');
  const status = loader.querySelector('[role="status"]');
  const role = loader.querySelector('.intro-role span');
  const roles = ['Poster', 'Packaging', 'Social Media', 'Marketing', 'Graphic', 'Web'];
  const pictures = Object.values(projectThumbnails).flat().map(id => {
    const img = new Image();
    img.decoding = 'async';
    img.src = 'assets/thumbnails/' + id + '-220.webp';
    return img;
  });
  for (let i = pictures.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pictures[i], pictures[j]] = [pictures[j], pictures[i]];
  }

  document.body.prepend(loader);
  document.documentElement.classList.add('intro-playing');
  loader.showModal();
  let width, height, size, rx, ry, portrait;
  function resize() {
    width = loader.clientWidth;
    height = loader.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    portrait = width / height < .93;
    rx = width * (portrait ? .46 : .413);
    ry = height * (portrait ? .405 : .55);
    size = Math.min(width * (portrait ? .19 : .103), height * .15);
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(loader);

  // Six overlapping fans turn slowly. At the leading edge, each print
  // peels away from its stack and shrinks toward the vanishing point.
  function paint(seconds) {
    ctx.clearRect(0, 0, width, height);
    const count = pictures.length;
    const arms = 6;
    const step = seconds / .88;
    for (let arm = 0; arm < arms; arm++) {
      const clock = step + arm * .035;
      for (let slot = 0; slot < 8; slot++) {
        const t = (slot + clock % 1) / 8;
        const index = ((Math.floor(clock) - slot) * arms + arm + count * 8) % count;
        const img = pictures[index];
        if (!img.naturalWidth) continue;
        const turn = Math.min(1, t / .81);
        const inward = Math.max(0, (t - .76) / .24);
        const distance = 1 - .86 * inward ** 1.35;
        const spread = portrait ? .64 : .80;
        const base = arm * Math.PI / 3 + (portrait ? Math.PI / 6 : 0);
        const angle = base + spread * (.42 - turn);
        const edge = size * (1 - inward) * (.93 + .07 * turn);
        const x = width / 2 + Math.cos(angle) * rx * distance;
        const y = height / 2 + Math.sin(angle) * ry * distance;
        const tilt = (turn - .45) * .98 + Math.sin(arm * 4.2) * .32;
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(tilt);
        // Keep the card face readable where several prints overlap.
        ctx.fillStyle = '#090909';
        ctx.globalAlpha = Math.min(1, t * 6) * (1 - inward);
        ctx.fillRect(-edge/2, -edge/2, edge, edge);
        ctx.globalAlpha = Math.min(t * 1.6, .085 + turn ** 1.6 * .47) * (1 - inward ** 3);
        ctx.drawImage(img, -edge/2, -edge/2, edge, edge);
        ctx.restore();
      }
    }
  }

  const start = performance.now();
  let frame, lastRole = 0, ready = false;
  function tick(now) {
    const elapsed = now - start;
    if (ctx) paint(elapsed / 1000);
    const nextRole = Math.floor(elapsed / 1600) % roles.length;
    if (lastRole !== nextRole) {
      const tag = role.parentElement;
      const previousWidth = tag.offsetWidth;
      role.textContent = roles[nextRole];
      tag.animate([{width: previousWidth + 'px'}, {width: tag.offsetWidth + 'px'}],
        {duration:300, easing:'ease-out'});
      role.animate([{opacity:0,filter:'blur(4px)',transform:'translateY(4px)'},
        {opacity:1,filter:'none',transform:'none'}], {duration:320, easing:'ease-out'});
      lastRole = nextRole;
    }
    if (!ready) {
      const t = Math.min(1, Math.max(0,elapsed / 5100));
      const percent = 100 * t * (.75 + .25*t);
      const label = Math.floor(percent) + '%';
      if (progress.textContent !== label) progress.textContent = label;
      water.style.transform = 'translateY(' + (100 - percent) + '%)';
      if (elapsed >= 5500) {
        ready = true;
        status.textContent = 'Portfolio ready';
        progress.textContent = 'Enter portfolio ↗';
        capsule.disabled = false;
        capsule.focus({preventScroll:true, focusVisible:false});
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function dismiss() {
    if (loader.classList.contains('intro-exit')) return;
    cancelAnimationFrame(frame);
    observer.disconnect();
    reduced.removeEventListener('change', dismiss);
    document.documentElement.classList.remove('intro-playing');
    loader.classList.add('intro-exit');
    try { sessionStorage.setItem('portfolio-intro', 'seen'); } catch {}
    setTimeout(() => {
      loader.close();
      loader.remove();
    }, reduced.matches ? 0 : 460);
  }
  capsule.addEventListener('click', dismiss);
  loader.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
  reduced.addEventListener('change', dismiss);
  frame = requestAnimationFrame(tick);
})();
