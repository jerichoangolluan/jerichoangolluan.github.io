(() => {
  // The project page already provides reduced, paused, modal and the visible video observer.
  const scene = document.querySelector('.social-scene');
  const section = scene.closest('.social-showcase');
  const reel = scene.querySelector('.post-orbit');
  const feed = scene.querySelector('.feed-flow');
  const feedWindow = feed.parentElement;
  const paths = {
    heart: 'M12 21C-8 8 6-2 12 6C18-2 32 8 12 21Z',
    chat: 'M21 11.5a9.5 9.5 0 0 1-13.8 8.4L2 22l1.5-5.7A9.5 9.5 0 1 1 21 11.5Z',
    send: 'M2 4h20L13 22l-2-10zM11 12 22 4',
    save: 'M5 3h14v18l-7-5-7 5Z',
    home: 'M2 11 12 2l10 9v10h-7v-7H9v7H2Z',
    search: 'M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l6 6',
    plus: 'M7 2h10q5 0 5 5v10q0 5-5 5H7q-5 0-5-5V7q0-5 5-5ZM7 12h10M12 7v10',
    play: 'M7 2h10q5 0 5 5v10q0 5-5 5H7q-5 0-5-5V7q0-5 5-5ZM3 8h18M8 2l4 6M15 2l4 6M10 12l5 3-5 3Z'
  };
  const icons = (...names) => names.map(name =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`
  ).join('');
  const photo = id => `<img class="post-photo" loading="lazy" decoding="async" src="assets/adsflova/small/png${id}.webp" alt="" draggable="false">`;
  const actions = '<div class="social-actions">' + icons('heart','chat','send','save') + '</div>';
  const orbit = [217, 336, 194, '435-v2', 270, 99, 344, 100];
  const posts = [[310,'BX99'],['421-v2','ACE66'],[219,'BX99'],[444,'ACE66']];
  scene.querySelector('.social-top .social-actions').innerHTML = icons('heart','send');
  scene.querySelector('.social-nav').innerHTML = icons('home','search','plus','play') + photo(100);
  scene.querySelector('.stories').innerHTML = orbit.slice(0,6).map(id => '<i>' + photo(id) + '</i>').join('');
  posts.forEach(([id,brand]) => {
    feed.insertAdjacentHTML('beforeend', `<div class="feed-post">
      <div class="post-head"><i>${photo(id)}</i><b>${brand}</b><b>···</b></div>
      ${photo(id)}${actions}</div>`);
  });
  reel.insertAdjacentHTML('beforeend', orbit.map(id =>
    `<div aria-hidden="true" class="orbit-post">${photo(id)}${actions}</div>`).join(''));
  const orbitCards = [...reel.querySelectorAll('.orbit-post')];
  const device = reel.querySelector('.device');
  const floor = scene.querySelector('.orbit-floor');
  const phoneShadow = floor.querySelector('.phone-shadow');
  const shadows = orbitCards.map(() => floor.appendChild(document.createElement('i')));
  const turn = 2 * Math.PI / orbitCards.length;
  let phase = -turn / 2, speed = 0, radius = 0, feedDistance = 0;
  let floatTime = 0, pitch = 0, yaw = 0, targetPitch = 0, targetYaw = 0;

  function paintOrbit() {
    orbitCards.forEach((card, i) => {
      const angle = phase + i * turn;
      const depth = Math.cos(angle);
      const side = Math.sin(angle);
      const x = radius * side;
      const y = radius * (.292 * depth - .095 * side);
      const z = radius * .88 * depth;
      // The screen is at z=0. Perspective and occlusion come from the shared scene.
      card.style.transform = `translate(-50%, -50%) translate3d(${x}px,${y}px,${z}px)
        rotateZ(${-6 + side * 4}deg) rotateY(${side * 59}deg) rotateX(4deg)`;
      const groundScale = 1 / (1 - .21 * depth);
      shadows[i].style.transform = `translate(-50%, -50%) translate(${x * groundScale}px,${radius * (.165 * depth - .06 * side)}px)
        rotate(${-side * 12}deg) scale(${groundScale * (.34 + .6 * Math.abs(depth))}, ${groundScale})`;
    });
  }

  function paintPhone(dt) {
    floatTime += dt;
    const follow = 1 - Math.exp(-dt / 175);
    pitch += (targetPitch - pitch) * follow;
    yaw += (targetYaw - yaw) * follow;
    const lift = reduced.matches ? 0 : Math.sin(floatTime * Math.PI / 2400);
    device.style.transform = `translate(-50%,-50%) translateY(${-lift * radius * .018}px)
      rotateY(${-7 + yaw}deg) rotateX(${4 + pitch}deg) rotateZ(-12deg)`;
    phoneShadow.style.transform = `translate(-50%,-50%) translateX(${-yaw * .003 * radius}px)
      rotate(8deg) scale(${1 + lift * .06})`;
    phoneShadow.style.opacity = .86 - lift * .12;
  }
  const pin = section.querySelector('.social-pin');
  pin.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduced.matches || paused) return;
    const rect = pin.getBoundingClientRect();
    targetYaw = ((e.clientX - rect.left) / rect.width - .5) * 14;
    targetPitch = (.5 - (e.clientY - rect.top) / rect.height) * 10;
  });
  pin.addEventListener('pointerleave', () => { targetYaw = targetPitch = 0; });
  function scrollFeed() {
    const bounds = section.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -bounds.top / Math.max(1, bounds.height - innerHeight)));
    feed.style.transform = reduced.matches ? 'none' : `translateY(${-progress * feedDistance}px)`;
  }

  // Use pointer capture only after an intentional horizontal swipe.
  function draggable(element, onMove, onEnd) {
    let drag = null, blockClick = false;
    element.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      blockClick = false;
      drag = {id:e.pointerId, x:e.clientX, last:e.clientX, time:performance.now(), moved:false};
      element.classList.add('dragging');
      if (e.pointerType === 'mouse') e.preventDefault();
    });
    element.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.moved && Math.abs(e.clientX-drag.x) < 5) return;
      if (!drag.moved) element.setPointerCapture(drag.id);
      drag.moved = true;
      const now = performance.now();
      onMove(e.clientX - drag.last, Math.max(8, now - drag.time));
      drag.time = now;
      drag.last = e.clientX;
    });
    function finish(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const done = drag;
      drag = null;
      element.classList.remove('dragging');
      blockClick = done.moved;
      if (element.hasPointerCapture(done.id)) element.releasePointerCapture(done.id);
      onEnd(e.type === 'pointerup' ? e.clientX - done.x : 0, performance.now() - done.time);
    }
    window.addEventListener('pointerup',finish);
    window.addEventListener('pointercancel',finish);
    // Touch may transfer implicit capture from the child to this surface.
    element.addEventListener('lostpointercapture',e => {
      if (e.target === element) finish(e);
    });
    element.addEventListener('click', e => {
      if (blockClick && e.detail) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }

  draggable(scene, (dx, dt) => {
    phase += dx / radius;
    speed = Math.max(-.008, Math.min(.008, dx / radius / dt));
    paintOrbit();
  }, (dx, idle) => { if (!dx || idle > 70 || reduced.matches || paused) speed = 0; });
  scene.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    phase += e.key === 'ArrowRight' ? turn : -turn;
    paintOrbit();
  });
  window.addEventListener('scroll', scrollFeed, {passive:true});

  const wall = document.querySelector('.motion-wall');
  const rows = [...wall.querySelectorAll('.motion-row')].map((element,i) => ({
    element, cards:[...element.children], offset:0, base:0, time:0, direction:i===1 ? -1 : 1
  }));
  const pieces = rows.flatMap(row => row.cards);
  const wrap = (value, count) => ((value % count) + count) % count;
  function draw(row) {
    const n = row.cards.length;
    row.cards.forEach((card,i) => {
      const x = (wrap(i + row.offset + n/2, n) - n/2) * row.step;
      card.style.transform = `translateX(calc(-50% + ${x}px))`;
    });
  }
  // Opposing rows advance one ad, overshoot slightly and settle at a whole column.
  const holdMs = 800, slideMs = 600, settleMs = 130;
  const smooth = t => t * t * (3 - 2 * t);
  function advance(row, dt) {
    if (row.snap) {
      row.snap.time += dt;
      const t = Math.min(1, row.snap.time / 210);
      row.offset = row.snap.from + (row.base - row.snap.from) * (1 - (1-t)**3);
      if (t === 1) row.snap = null;
    } else {
      row.time += dt;
      const elapsed = row.time - holdMs;
      if (elapsed < 0) return;
      const over = Math.min(.026, 9 / row.step);
      if (elapsed < slideMs) {
        row.offset = row.base + row.direction * (1 + over) * smooth(elapsed / slideMs);
      } else if (elapsed < slideMs + settleMs) {
        const t = (elapsed - slideMs) / settleMs;
        row.offset = row.base + row.direction * (1 + over * (1 - smooth(t)));
      } else {
        row.offset = row.base = wrap(row.base + row.direction, row.cards.length);
        row.time = 0;
      }
    }
    draw(row);
  }
  function centerCard(card) {
    const row = rows.find(r => r.cards.includes(card));
    row.offset = row.base = -row.cards.indexOf(card);
    row.time = 0;
    row.snap = null;
    draw(row);
  }
  rows.forEach(row => {
    draggable(row.element, dx => {
      row.offset += dx / row.step;
      draw(row);
    }, dx => {
      if (!dx) return;
      row.base = Math.round(row.offset);
      row.time = 0;
      if (paused || reduced.matches) {
        row.offset = row.base;
        draw(row);
      } else {
        row.snap = {from:row.offset, time:0};
      }
    });
    row.element.addEventListener('focusin', e => {
      if (e.target.matches(':focus-visible') && !modal.open && !busy) centerCard(e.target);
    });
  });

  function layout() {
    radius = scene.clientWidth * (innerWidth < 760 ? .308 : .36);
    feedDistance = feed.offsetHeight - feedWindow.clientHeight;
    if (reduced.matches) pitch = yaw = targetPitch = targetYaw = 0;
    paintOrbit();
    paintPhone(0);
    scrollFeed();
    const gap = parseFloat(getComputedStyle(wall).columnGap);
    const step = (wall.getBoundingClientRect().width + gap) / 3;
    rows.forEach(row => {
      row.step = step;
      draw(row);
    });
  }
  const sizing = new ResizeObserver(layout);
  sizing.observe(scene);
  sizing.observe(wall);
  reduced.addEventListener('change',layout);
  layout();

  let sceneVisible = false, wallVisible = false, last = 0, raf = 0;
  function tick(time) {
    raf = 0;
    if (paused || reduced.matches || modal.open || document.hidden || (!sceneVisible && !wallVisible)) return;
    const dt = Math.min(48, time - last);
    last = time;
    if (sceneVisible) paintPhone(dt);
    if (sceneVisible && !scene.classList.contains('dragging')) {
      phase += (.000118 + speed) * dt;
      speed *= Math.exp(-dt / 175);
      paintOrbit();
    }
    if (wallVisible) {
      for (const row of rows) {
        if (row.element.classList.contains('dragging') || row.element.matches(':focus-within')) continue;
        advance(row, dt);
      }
    }
    raf = requestAnimationFrame(tick);
  }
  function resume() { if (!raf) raf = requestAnimationFrame(tick); }
  const inView = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === scene) sceneVisible = entry.isIntersecting;
      else wallVisible = entry.isIntersecting;
    }
    resume();
  });
  inView.observe(scene);
  inView.observe(wall);
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',resume);
  document.querySelector('.motion-toggle').addEventListener('click',resume);

  // Keep the motion preview in the same accessible dialog as the other ads.
  const player = modal.querySelector('.motion-player');
  const frame = player.querySelector('.player-frame');
  const closeButton = modal.querySelector('.lightbox-close');
  const [previous,next] = player.querySelectorAll('button');
  const counter = player.querySelector('.player-nav span');
  let current = null, busy = false, keyboardOpened = false;
  let closeRequested = false;
  function finishPreviewTransition() {
    busy = false;
    if (closeRequested) zoomOut();
  }
  const transition = ms => ({duration:reduced.matches ? 0 : ms, easing:'cubic-bezier(.22,1,.36,1)'});
  function loadPreview(card) {
    current?.classList.remove('selected');
    current = card;
    lastTrigger = card;
    current.classList.add('selected');
    const source = current.querySelector('video');
    const video = source.cloneNode(true);
    video.muted = true;
    if (source.currentTime > 0) video.currentTime = source.currentTime;
    const row = current.parentElement;
    frame.style.setProperty('--ratio', getComputedStyle(row).getPropertyValue('--ratio'));
    frame.append(video);
    loopObserver.observe(video);
    counter.textContent = String(pieces.indexOf(card)+1).padStart(2,'0') + ' / ' + pieces.length;
    return video;
  }
  function initialTransform() {
    const a = current.getBoundingClientRect();
    const b = frame.getBoundingClientRect();
    return `translate(${a.x + a.width/2 - b.x - b.width/2}px, ${a.y + a.height/2 - b.y - b.height/2}px) scale(${a.width/b.width})`;
  }
  function zoomIn(card) {
    if (busy || modal.open) return;
    busy = true;
    previewImage.hidden = true;
    player.hidden = false;
    modal.classList.add('motion-view');
    modal.setAttribute('aria-label','Motion ad preview');
    document.body.classList.add('dialog-open');
    modal.showModal();
    const video = loadPreview(card);
    syncLoops();
    const origin = initialTransform();
    const chosen = card.getBoundingClientRect();
    const bounds = pieces.map(piece=>piece.getBoundingClientRect());
    pieces.forEach((piece,i) => {
      const rect = bounds[i];
      const sameRow = card.parentElement === piece.parentElement;
      piece.style.setProperty('--exit-x', sameRow ? (rect.x < chosen.x ? '-42vw':'42vw') : '0px');
      piece.style.setProperty('--exit-y', sameRow ? '0px' : (rect.y < chosen.y ? '-34vh':'34vh'));
    });
    rows.forEach(row => row.element.classList.add('retreat'));
    modal.classList.add('expanded');
    video.animate([{transform:origin},{transform:'none'}],transition(490)).onfinish=finishPreviewTransition;
  }
  function browse(dir) {
    if (busy || !current) return;
    busy = true;
    const old = frame.firstElementChild;
    const box = old.getBoundingClientRect();
    old.style.width = box.width+'px';
    old.style.height = box.height+'px';
    old.style.left='50%';
    old.style.top='50%';
    const card = pieces[wrap(pieces.indexOf(current)+dir,pieces.length)];
    const video = loadPreview(card);
    centerCard(card);
    const from = dir * 100 + 'vw';
    const out = old.animate([{transform:'translate(-50%,-50%)'},
      {transform:`translate(calc(-50% - ${from}),-50%)`}],transition(480));
    video.animate([{transform:`translateX(${from})`},{transform:'none'}],transition(480));
    out.onfinish=()=>{
      loopObserver.unobserve(old);
      visibleLoops.delete(old);
      old.pause();
      old.remove();
      finishPreviewTransition();
    };
  }
  function zoomOut() {
    if (!current) return;
    if (busy) {
      closeRequested = true;
      return;
    }
    busy=true;
    rows.forEach(row => row.element.classList.remove('retreat'));
    modal.classList.remove('expanded');
    const video=frame.firstElementChild;
    const original = current.querySelector('video');
    if (original.readyState && video.readyState) original.currentTime = video.currentTime;
    const animation=video.animate([{transform:'none'},{transform:initialTransform()}],transition(400));
    animation.onfinish=()=>{
      current.classList.remove('selected');
      current=null;
      modal.close();
    };
  }
  for (const card of pieces) card.addEventListener('click', e => {
    keyboardOpened = e.detail === 0;
    zoomIn(card);
  });
  closeButton.onclick = () => current ? zoomOut() : modal.close();
  previous.onclick = () => browse(-1);
  next.onclick = () => browse(1);
  player.addEventListener('click', e => { if (!e.target.closest('.player-nav')) zoomOut(); });
  draggable(player, () => {}, dx => { if (Math.abs(dx)>40) browse(dx<0 ? 1 : -1); });
  modal.addEventListener('cancel', e => { if (current) { e.preventDefault(); zoomOut(); } });
  modal.addEventListener('keydown', e => {
    if (!current) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      browse(e.key==='ArrowLeft'?-1:1);
    }
  });
  modal.addEventListener('close', () => {
    if (!player.hidden) {
      player.hidden=true;
      modal.classList.remove('motion-view');
      modal.setAttribute('aria-label','Design image preview');
      busy=false;
      closeRequested=false;
      if (!keyboardOpened) lastTrigger?.blur();
    }
    resume();
  });
})();
