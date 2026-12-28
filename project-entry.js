// Use normal anchor navigation so links, history and the project scroll position stay native.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'portfolio:project';
  let next, arrival;
  try {
    arrival = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
  } catch { /* Links still work with storage disabled. */ }

  const entering = arrival?.url === location.href && Date.now() - arrival.time < 12000 && !reduce.matches;
  if (entering) {
    root.classList.add('project-arrival');
    // Leave content visible if the gallery script fails to load.
    document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(() => {
      if (!root.classList.contains('project-running')) root.classList.remove('project-arrival','live-swap');
    }), {once:true});
  }
  addEventListener('pageswap', event => {
    if (!next || next !== event.activation?.entry?.url) event.viewTransition?.skipTransition();
  });
  addEventListener('pagereveal', event => {
    if (!entering || !root.classList.contains('project-arrival')) event.viewTransition?.skipTransition();
    else if (event.viewTransition) root.classList.add('live-swap');
  });
  addEventListener('pagehide', () => {
    next = null;
    root.classList.remove('project-arrival','live-swap','project-running','project-leaving');
  });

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
    try { sessionStorage.setItem(key, JSON.stringify({url:link.href, time:Date.now()})); }
    catch { return; }
    next = link.href;
    if (!('onpageswap' in window)) {
      event.preventDefault();
      root.classList.add('project-leaving');
      setTimeout(() => location.assign(link.href), 150);
      setTimeout(() => root.classList.remove('project-leaving'), 2500);
    }
  });
})();
