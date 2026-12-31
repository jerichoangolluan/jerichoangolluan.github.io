(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const progress = document.querySelector('.reading-progress');
  if (progress) {
    function updateProgress() {
      const max = document.documentElement.scrollHeight - innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      progress.style.transform = 'scaleX(' + ratio + ')';
    }
    new ResizeObserver(updateProgress).observe(document.body);
    addEventListener('scroll', updateProgress, {passive:true});
    addEventListener('resize', updateProgress);
    addEventListener('pageshow', updateProgress);
    updateProgress();
  }
  if (reduced.matches) return;

  function shuffleTotals(stats, duration = 1000) {
    if (reduced.matches || document.body.classList.contains('motion-paused')) return;
    const counters = [...stats.querySelectorAll('strong,dd')].map(node => {
      const final = node.textContent;
      node.innerHTML = '<span class="sr-only">' + final + '</span><span aria-hidden="true"></span>';
      return {node, final, digit:node.lastChild};
    });
    const start = performance.now();
    let last = -1;
    function change(now) {
      const elapsed = now - start;
      if (elapsed >= duration || reduced.matches || document.body.classList.contains('motion-paused')) {
        for (const {node,final} of counters) node.textContent = final;
        return;
      }
      const tick = Math.floor(elapsed / 66);
      if (tick !== last) {
        last = tick;
        for (const {digit,final} of counters) {
          let value;
          const [number, scale] = final.split('/');
          do {
            value = number.replace(/[0-9]/g, () => 1 + Math.floor(Math.random() * 9));
            if (scale) value += '/' + scale;
          } while (digit.textContent === value);
          digit.textContent = value;
        }
      }
      requestAnimationFrame(change);
    }
    change(start);
  }

  const experience = document.querySelector('.stats');
  experience?.addEventListener('stats-visible', () => shuffleTotals(experience), {once:true});
  const totals = document.querySelector('.project-totals');
  if (totals) {
    // The slow float owns CSS translate. Let the pointer pull each tilted card
    // independently after its entrance, even over the click-through gallery.
    const hero = totals.closest('.project-hero');
    const mouse = matchMedia('(any-hover: hover) and (any-pointer: fine)');
    const cards = Array.from(totals.children);
    let frame, idle, x, y;
    function relax() {
      clearTimeout(idle);
      cancelAnimationFrame(frame);
      frame = 0;
      for (const card of cards) card.style.removeProperty('--pull');
    }
    function attract() {
      frame = 0;
      const boxes = cards.map(card => card.getBoundingClientRect());
      cards.forEach((card, i) => {
        const box = boxes[i];
        const dx = x - box.left - box.width / 2;
        const dy = y - box.top - box.height / 2;
        const reach = Math.min(20, innerWidth * .016) / Math.hypot(135, dx, dy);
        card.style.setProperty('--pull', 'translate(' + (dx * reach).toFixed(2) +
          'px,' + (dy * reach * .78).toFixed(2) + 'px)');
      });
    }
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !mouse.matches || e.buttons || reduced.matches ||
          document.body.classList.contains('motion-paused') || !totals.classList.contains('dealt')) return;
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(attract);
      clearTimeout(idle);
      idle = setTimeout(relax, 520);
    }, {passive:true});
    hero.addEventListener('pointerleave', relax);
    hero.addEventListener('pointerdown', relax);
    reduced.addEventListener('change', relax);
    window.addEventListener('blur', relax);

    totals.classList.add('dealing');
    function dealCards() {
      const button = document.querySelector('.project-intro .button').getBoundingClientRect();
      const boxes = cards.map(card => card.getBoundingClientRect());
      totals.classList.remove('dealing');
      totals.classList.add('dealt');
      if (reduced.matches || document.body.classList.contains('motion-paused')) return;

      cards.forEach((card, i) => {
        const box = boxes[i];
        const dx = button.left + button.width/2 - box.left - box.width/2;
        const dy = button.top + button.height/2 - box.top - box.height/2;
        const side = dx > 0 ? -1 : 1;
        const delay = (root.classList.contains('project-opened') ? 80 : 610) + i * 165;
        const flight = card.animate([
          {transform:'translate('+dx+'px,'+dy+'px) scale(.42,.08)', opacity:0},
          {offset:.31, transform:'translate('+dx*.64+'px,'+(dy*.66-24)+'px) perspective(500px) rotateX(44deg) rotate('+side*16+'deg) scale(.83)', opacity:.98},
          {offset:.8, transform:'translate('+(-dx*.025)+'px,-6px) rotate('+side*10+'deg) scale(1.02)', opacity:1},
          {transform:'var(--pull, translate(0,0)) rotate(var(--tilt))', opacity:1}
        ], {delay, duration:990, easing:'cubic-bezier(.33,.52,.24,1)', fill:'backwards'});
        // Blur along the travel axis, then bring the text into focus before the card settles.
        const fx = document.createElementNS('http://www.w3.org/2000/svg','svg');
        const id = 'paper-blur-' + i;
        fx.setAttribute('width', '0');
        fx.setAttribute('height', '0');
        fx.setAttribute('aria-hidden', 'true');
        fx.style.position = 'absolute';
        fx.innerHTML = '<defs><filter id="'+id+'" x="-70%" y="-70%" width="240%" height="240%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0"/></filter></defs>';
        document.body.append(fx);
        const blur = fx.querySelector('feGaussianBlur');
        const horizontal = Math.abs(dx) > Math.abs(dy);
        let frame;
        function trackBlur() {
          const t = flight.effect.getComputedTiming().progress ?? 1;
          if (t >= .85) return clearBlur();
          if (t > 0) {
            const k = Math.min(1,(.85-t)/.47);
            const x = horizontal ? 19 : 4, y = horizontal ? 4 : 14;
            blur.setAttribute('stdDeviation', (x*k).toFixed(1)+' '+(y*k).toFixed(1));
            card.style.filter = 'url(#'+id+')';
          }
          frame = requestAnimationFrame(trackBlur);
        }
        function clearBlur() {
          cancelAnimationFrame(frame);
          card.style.removeProperty('filter');
          fx.remove();
        }
        trackBlur();
        const timer = setTimeout(() => shuffleTotals(card, 1800), delay + 45);
        function settle() {
          clearTimeout(timer);
          flight.cancel();
        }
        const pause = document.querySelector('.motion-toggle');
        pause?.addEventListener('click', settle);
        reduced.addEventListener('change', settle);
        flight.finished.catch(() => {}).finally(() => {
          clearBlur();
          pause?.removeEventListener('click', settle);
          reduced.removeEventListener('change', settle);
        });
      });
    }
    const onScreen = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      onScreen.disconnect();
      dealCards();
    });
    // The ribbon is still moving across the page until the hero finishes opening.
    const root = document.documentElement;
    if (root.classList.contains('project-arrival')) {
      const arrival = new MutationObserver(() => {
        if (root.classList.contains('project-arrival')) return;
        arrival.disconnect();
        onScreen.observe(totals);
      });
      arrival.observe(root,{attributes:true, attributeFilter:['class']});
    } else onScreen.observe(totals);
  }

  const textSelector = [
    'h1', 'h2', 'p', '.project-label strong', '.project-label small', '.stats div > span',
    '.experience-item strong', '.experience-item > span', '.experience-item time',
    '.tool-card > span', '.service-item', '.wordmark', '.main-nav a', '.button', '.footer-nav a',
    '.footer-bottom > span', '.footer-bottom > a', '.motion-toggle', '.copy-label'
  ].join(',');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('words-enter');
      observer.unobserve(entry.target);
    }
  }, {rootMargin: '0px 0px -28px 0px'});
  for (const block of document.querySelectorAll(textSelector)) {
    if (block.closest('dialog') || block.matches('.hero h1')) continue;
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const count = block.textContent.trim().split(/\s+/).length;
    const spacing = Math.min(100, 1100 / count);
    let index = 0;
    for (const node of nodes) {
      if (!node.textContent.trim() || node.parentElement.closest('.arrow, .nav-arrow, #year, .sr-only')) continue;
      const fragment = document.createElement('span');
      for (const token of node.textContent.split(/(\s+)/)) {
        if (!token.trim()) { fragment.append(token); continue; }
        const word = document.createElement('span');
        word.className = 'entrance-word';
        word.style.setProperty('--word-delay', Math.round(index++ * spacing) + 'ms');
        word.textContent = token;
        fragment.append(word);
      }
      node.replaceWith(fragment);
    }
    block.classList.add('word-sequence');
    const reveal = block.closest('.reveal');
    if (reveal) block.classList.add('words-with-reveal');
    else observer.observe(block);
  }

  // Queue individual pieces in reading order, even inside a stacked column.
  const pending = new Set();
  let next = 0;
  const tiles = [...document.querySelectorAll('.design-row .art-tile, .art-row .art-tile, .product-marquee .art-tile, .motion-piece video')];
  for (const row of document.querySelectorAll('.art-row.reveal')) row.classList.remove('reveal');
  function revealPiece() {
    const tile = tiles.find(item => pending.has(item));
    if (!tile) { next = 0; return; }
    pending.delete(tile);
    tile.classList.add('art-enter');
    artwork.unobserve(tile);
    next = setTimeout(revealPiece, 145);
  }
  const artwork = new IntersectionObserver(entries => {
    for (const {target,isIntersecting,boundingClientRect} of entries) {
      if (isIntersecting) pending.add(target);
      else {
        pending.delete(target);
        if (boundingClientRect.bottom < 0) {
          target.classList.add('art-enter');
          artwork.unobserve(target);
        }
      }
    }
    if (pending.size && !next) next = setTimeout(revealPiece, 150);
  }, {rootMargin:'0px 0px -12% 0px'});
  for (const tile of tiles) {
    tile.classList.add('art-wait');
    tile.addEventListener('focus', () => tile.classList.add('art-enter'), {once:true});
    artwork.observe(tile);
  }

  // Soften the lettering itself without sampling the rectangular background.
  const brands = document.querySelector('.brands-window');
  if (brands) {
    const items = [...brands.querySelectorAll('.brand-crop')];
    let frame = 0;
    function paint() {
      const bounds = brands.getBoundingClientRect();
      const middle = bounds.left + bounds.width / 2;
      const distances = items.map(item => {
        const box = item.getBoundingClientRect();
        return Math.abs(box.left + box.width / 2 - middle) / (bounds.width / 2);
      });
      items.forEach((item, i) => {
        const blur = Math.min(2.5, Math.max(0, (distances[i] - .62) * 7));
        item.style.filter = blur ? 'blur(' + blur.toFixed(1) + 'px)' : 'none';
      });
      frame = requestAnimationFrame(paint);
    }
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(paint);
    }).observe(brands);
  }
})();
