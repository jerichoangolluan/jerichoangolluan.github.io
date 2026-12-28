// Carry only a local thumbnail ID between static pages. Direct links always work.
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'project-flight';
  let incoming, leaving = false, canvas;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    if (!reduced.matches && saved?.url === location.href && Date.now()-saved.time < 10000 &&
        /^assets\/thumbnails\/[a-z]+-[a-f0-9]{10}-600\.webp$/.test(saved.src)) {
      incoming = saved;
      root.classList.add('arriving');
      root.style.setProperty('--arrival-image', 'url("' + saved.src + '")');
    }
  } catch { /* Storage may be disabled in private browsers. */ }
  window.projectJourney = { incoming };
  function clear() {
    leaving = false;
    canvas?.remove();
    root.classList.remove('arriving','departing','landed');
    root.style.removeProperty('--arrival-image');
  }
  window.addEventListener('pageshow', event => { if (event.persisted) clear(); });
  window.addEventListener('pagehide', clear);
  const viewport = () => ({left:0,top:0,width:innerWidth,height:innerHeight});
  // Remap vertical slices. The middle keeps its proportions on widescreens,
  // while the outer slices expand progressively toward the viewport edges.
  function fly(image, box, arriving) {
    canvas = document.createElement('canvas');
    canvas.className = 'flight-canvas';
    canvas.setAttribute('aria-hidden','true');
    document.body.append(canvas);
    const ctx = canvas.getContext('2d');
    const full = viewport();
    const scale = Math.min(1.5, devicePixelRatio);
    canvas.width = full.width * scale;
    canvas.height = full.height * scale;
    ctx.scale(scale,scale);
    const duration = arriving ? 720 : 530;
    const start = performance.now();
    return new Promise(resolve => {
      function paint(now) {
        const t = Math.max(0, Math.min(1, (now-start)/duration));
        const p = arriving ? Math.pow(1-t,3) : t*t*(3-2*t);
        const mix = k => box[k] + (full[k]-box[k])*p;
        const x = mix('left'), y = mix('top'), w = mix('width'), h = mix('height');
        ctx.clearRect(0,0,full.width,full.height);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x,y,w,h, (1-p)*(arriving ? 4 : 10));
        ctx.clip();
        const strength = p * Math.min(.7, Math.max(.19,1-h/w));
        const edge = u => x + w * (.5 + (u-.5) * (1-strength+strength*(2*u-1)**2));
        const strips = Math.min(160,Math.ceil(w/4));
        for(let i=0;i<strips;i++){
          const a = i/strips, b = (i+1)/strips;
          ctx.drawImage(image,a*image.naturalWidth,0,image.naturalWidth/strips,image.naturalHeight,
            edge(a),y,edge(b)-edge(a)+.8,h);
        }
        ctx.restore();
        if(t<1 && !reduced.matches) requestAnimationFrame(paint);
        else resolve();
      }
      paint(start);
    });
  }
  document.addEventListener('click', async event => {
    const card = event.target.closest('a.project-card');
    if (!card || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || reduced.matches || document.body.classList.contains('motion-paused')) return;
    if (leaving) { event.preventDefault(); return; }
    const box = card.querySelector('.project-image').getBoundingClientRect();
    const images = [...card.querySelectorAll('.project-image img')];
    const image = images.sort((a,b)=>Math.abs(a.getBoundingClientRect().left-box.left)-Math.abs(b.getBoundingClientRect().left-box.left))[0];
    const src = image?.getAttribute('src');
    if (!image?.naturalWidth || !src?.startsWith('assets/thumbnails/')) return;
    try { sessionStorage.setItem(key,JSON.stringify({url:card.href,src,time:Date.now()})); }
    catch { return; }
    event.preventDefault();
    leaving = true;
    root.classList.add('departing');
    const hint = document.createElement('link');
    hint.rel='prefetch'; hint.href=card.href; document.head.append(hint);
    try { await fly(image,box,false); } finally {
      location.assign(card.href);
      setTimeout(clear,5000);
    }
  });
  if (!incoming) return;
  const photo = new Image();
  photo.src = incoming.src;
  const safety = setTimeout(clear,3600);
  document.addEventListener('DOMContentLoaded', async () => {
    const center = document.querySelector('.curve-card');
    if (!center) return clear();
    try {
      await Promise.race([Promise.all([photo.decode(),document.fonts.ready]),new Promise(r=>setTimeout(r,600))]);
      if (!photo.naturalWidth || !root.classList.contains('arriving')) return;
      const panel = center.querySelector('img');
      if (!panel.naturalWidth) { panel.removeAttribute('srcset'); panel.src = photo.src; }
      const rect = center.getBoundingClientRect();
      if (rect.bottom > innerHeight - 30) {
        const offset = Math.min(document.querySelector('.project-intro h1').getBoundingClientRect().top - 40,
          rect.top + rect.height/2 - innerHeight*.69);
        window.scrollBy({top:Math.max(0,offset),behavior:'instant'});
      }
      const goal = center.getBoundingClientRect();
      await fly(photo,goal,true);
      canvas.remove();
      const neighbors = [...document.querySelectorAll('.curve-card:not([hidden])')].filter(n=>n!==center);
      for (const card of neighbors) {
        const dx = card.getBoundingClientRect().left - goal.left;
        card.style.setProperty('--domino-delay', (neighbors.filter(n=>Math.abs(n.getBoundingClientRect().left-goal.left)<Math.abs(dx)-1).length * 48 + (dx>0?45:0))+'ms');
        card.style.setProperty('--domino-x', (dx<0?22:-22)+'px');
      }
      root.classList.add('landed');
      await new Promise(r=>setTimeout(r,840));
    } finally {
      clearTimeout(safety);
      clear();
    }
  }, {once:true});
})();

