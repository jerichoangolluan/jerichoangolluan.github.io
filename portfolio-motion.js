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

  function shuffleTotals(stats) {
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
      if (elapsed >= 1000 || reduced.matches || document.body.classList.contains('motion-paused')) {
        for (const {node,final} of counters) node.textContent = final;
        return;
      }
      const tick = Math.floor(elapsed / 66);
      if (tick !== last) {
        last = tick;
        for (const {digit,final} of counters) {
          let value;
          do { value = final.replace(/[0-9]/g, () => 1 + Math.floor(Math.random() * 9)); } while (digit.textContent === value);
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
    const onScreen = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      onScreen.disconnect();
      shuffleTotals(totals);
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
      if (!node.textContent.trim() || node.parentElement.closest('.arrow, #year, .sr-only')) continue;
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
