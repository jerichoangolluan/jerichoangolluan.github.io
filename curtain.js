// Keep the orange cover across a normal page load without changing scroll history.
(() => {
  const root = document.documentElement;
  const key = 'portfolio:curtain';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let cover;
  function clearCurtain() {
    cover?.remove();
    cover = null;
    root.classList.remove('curtain-ready', 'curtain-open');
  }
  addEventListener('pagehide', clearCurtain);
  let arrival;
  try {
    arrival = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
  } catch { return; }
  if (reduce.matches || !Element.prototype.animate) return;

  if (arrival?.url === location.href && Date.now() - arrival.time < 12000) {
    root.classList.add('curtain-ready');
    const failSafe = setTimeout(clearCurtain, 3500);
    document.addEventListener('DOMContentLoaded', () => {
      clearTimeout(failSafe);
      if (!root.classList.contains('curtain-ready')) return;
      const cards = [...document.querySelectorAll('.curve-card:not([hidden])')];
      cards.sort((a,b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      root.classList.add('curtain-open');
      cards.forEach((card, index) => {
        // Leave the gallery's live perspective matrix untouched.
        const distance = Math.abs(index - (cards.length - 1) / 2);
        card.animate([
          {opacity:0, clipPath:'inset(0 49% 0 49% round 6px)', translate:'0 14px'},
          {opacity:1, clipPath:'inset(0 0% 0 0% round 6px)', translate:'0 0'}
        ], {duration:340, delay:115 + distance * 48, easing:'cubic-bezier(.2,.7,.2,1)', fill:'backwards'});
      });
      setTimeout(clearCurtain, 1050);
    }, {once:true});
  }

  const warmed = new Set();
  function prefetch(event) {
    const link = event.target.closest?.('a.project-card');
    if (!link || link.origin !== location.origin || warmed.has(link.href)) return;
    warmed.add(link.href);
    const hint = document.createElement('link');
    hint.rel = 'prefetch';
    hint.href = link.href;
    document.head.append(hint);
  }
  document.addEventListener('pointerover', prefetch);
  document.addEventListener('focusin', prefetch);

  document.addEventListener('click', event => {
    const link = event.target.closest('a.project-card');
    if (!link || link.origin !== location.origin || link.target || link.hasAttribute('download') ||
        event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey || reduce.matches || document.body.classList.contains('motion-paused')) return;
    if (cover) return event.preventDefault();
    const url = link.href;
    try { sessionStorage.setItem(key, JSON.stringify({url, time:Date.now()})); }
    catch { return; }
    event.preventDefault();
    const {top,right,bottom,left} = link.getBoundingClientRect();
    const bounds = [top, root.clientWidth - right, innerHeight - bottom, left].map(v => v + 'px').join(' ');
    cover = document.createElement('div');
    cover.className = 'project-curtain';
    document.body.append(cover);
    const sweep = cover.animate([
      {clipPath:'inset(' + bounds + ' round 9px)', opacity:.55},
      {clipPath:'inset(0px 0px 0px 0px round 0px)', opacity:1}
    ], {duration:290, easing:'cubic-bezier(.65,0,.23,1)', fill:'forwards'});
    sweep.onfinish = () => {
      if (!cover) return;
      setTimeout(clearCurtain, 5000);
      location.assign(url);
    };
  });
})();
