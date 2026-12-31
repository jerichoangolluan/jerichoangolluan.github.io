document.documentElement.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
// A fixed layer behind the content: opaque artwork and the teal laptop section
// naturally cover it. Only animate while catching up with a mouse movement.
const glowPointer = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px)');
const glowLayer = document.createElement('div');
glowLayer.className = 'cursor-light';
glowLayer.setAttribute('aria-hidden','true');
const glowOrb = document.createElement('div');
glowOrb.className = 'cursor-light-orb';
glowLayer.append(glowOrb);
document.body.prepend(glowLayer);
let glowX=0, glowY=230, glowTargetX=0, glowTargetY=230, glowFrame=0, glowTime=0;
function glowEnabled(){return glowPointer.matches&&!reduced.matches;}
function paintGlow(){glowOrb.style.transform=`translate3d(${glowX-650}px,${glowY-650}px,0)`;}
function followGlow(now){
  glowFrame=0;
  if(!glowEnabled()||paused||document.hidden)return;
  const dt=Math.min(40,glowTime ? now-glowTime : 16);glowTime=now;
  const smoothing=1-Math.exp(-dt/160);
  glowX+=(glowTargetX-glowX)*smoothing;glowY+=(glowTargetY-glowY)*smoothing;
  paintGlow();
  if(Math.abs(glowTargetX-glowX)+Math.abs(glowTargetY-glowY)>.4)glowFrame=requestAnimationFrame(followGlow);
}
function syncGlow(){
  document.body.classList.toggle('cursor-glow-on',glowEnabled());
  if(glowFrame)cancelAnimationFrame(glowFrame);glowFrame=0;glowTime=0;paintGlow();
}
document.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse'||!glowEnabled()||paused)return;
  glowTargetX=event.clientX;glowTargetY=event.clientY;
  if(!glowFrame){glowTime=0;glowFrame=requestAnimationFrame(followGlow);}
},{passive:true});
glowPointer.addEventListener('change',syncGlow);reduced.addEventListener('change',syncGlow);syncGlow();
const modal = document.querySelector('.aegis-lightbox');
let lastTrigger;
let suppressClick = 0;
const curve = document.querySelector('.curve-gallery');
// Keep the curated opening images and include every distinct design once.
const stills = new Map([...curve.children].map(card => [card.querySelector('img').src, card]));
if (!curve.hasAttribute('data-curated')) for (const image of document.querySelectorAll('.project-body .art-tile img')) {
  if (stills.has(image.src)) continue;
  const card = image.closest('.art-tile').cloneNode(true);
  card.className = 'curve-card';
  if (image.hasAttribute('srcset')) card.querySelector('img').sizes = '(max-width: 760px) 205px, 30vw';
  stills.set(image.src, card);
}

// Distribute motion ads throughout the same rotation as the stills.
const ads = curve.hasAttribute('data-curated') ? [] : [...document.querySelectorAll('.portfolio-art-grid video')];
const curveCards = [...stills.values()];
ads.forEach((ad, i) => {
  const card = document.createElement('button');
  card.className = 'curve-card';
  card.dataset.image = '';
  card.setAttribute('aria-label', 'Enlarge ' + ad.getAttribute('aria-label'));
  // Keep the poster visible while the browser decodes the first frame.
  if (ad.poster) card.style.background = 'center / cover url("' + ad.poster + '")';
  card.append(ad.cloneNode(true));
  const after = Math.round((i + 1) * stills.size / (ads.length + 1));
  curveCards.splice(after + i, 0, card);
});
curve.replaceChildren(...curveCards);

// Run only visible loops, including the enlarged preview when a dialog is open.
const visibleLoops = new Set();
function syncLoops() {
  for (const video of visibleLoops) {
    if (paused || reduced.matches || document.hidden || modal.open !== modal.contains(video)) {
      video.pause();
    } else if (video.paused) {
      video.muted = true;
      video.play().catch(() => {}); // The poster remains if playback is blocked.
    }
  }
}
const loopObserver = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (isIntersecting) visibleLoops.add(target);
    else {
      visibleLoops.delete(target);
      target.pause();
    }
  }
  syncLoops();
});
document.querySelectorAll('video').forEach(video => loopObserver.observe(video));
document.addEventListener('visibilitychange', syncLoops);
reduced.addEventListener('change', syncLoops);

const previewImage = modal.querySelector('img');
document.querySelectorAll('[data-image]').forEach(button => button.addEventListener('click', () => {
  if (performance.now() < suppressClick) return;
  const video = button.querySelector('video');
  previewImage.hidden = !!video;
  if (video) {
    const preview = video.cloneNode(true);
    modal.append(preview);
    loopObserver.observe(preview);
  } else {
    const image = button.querySelector('img');
    previewImage.src = image.src;
    previewImage.alt = image.alt;
  }
  lastTrigger = button;
  modal.showModal();
  modal.scrollTop = 0;
  syncLoops();
  document.body.classList.add('dialog-open');
}));
modal.querySelector('button').onclick = () => modal.close();
modal.addEventListener('click', event => { if(event.target === modal) modal.close(); });
modal.addEventListener('close', () => {
  const preview = modal.querySelector('video');
  if (preview) {
    loopObserver.unobserve(preview);
    visibleLoops.delete(preview);
    preview.pause();
    preview.remove();
  }
  syncLoops();
  document.body.classList.remove('dialog-open');
  lastTrigger?.focus({preventScroll:true});
});
let heroIndex = 0, heroDrag = null;
const heroSlideMs = 580, heroRestMs = 800;
let heroVelocity = 0, heroTween = null, nextHeroMove = performance.now() + heroRestMs;
// Sample both edges of each panel on the same continuous perspective wall.
const heroSpacing = () => curve.clientWidth * (curve.clientWidth <= 760 ? .16 : .072);
// The first few designs bow sideways as one band. Draw scanlines from a
// single flat strip, then hand the straight panels to the live 3D gallery.
function makeRibbon(width, height, pitch, top) {
  const canvas = document.createElement('canvas');
  canvas.className = 'entry-ribbon';
  canvas.setAttribute('aria-hidden','true');
  const flat = document.createElement('canvas');
  const out = canvas.getContext('2d'), ink = flat.getContext('2d');
  if (!out || !ink) return;
  const density = Math.min(devicePixelRatio, 1.5, 1920 / width);
  canvas.width = Math.round(width * density);
  canvas.height = flat.height = Math.round(height * density);
  canvas.style.height = height + 'px';
  canvas.style.top = top + 'px';
  flat.width = Math.ceil(pitch * 5 * density);
  curve.append(canvas);
  curve.classList.add('has-ribbon');
  const panels = [-2,-1,0,1,2].map((slot,i) => {
    const media = curveCards[(slot + curveCards.length) % curveCards.length].firstElementChild;
    if (media instanceof HTMLImageElement) media.decoding = 'sync';
    const x = i * pitch * density, w = .94 * pitch * density;
    ink.fillStyle = '#191919';
    ink.fillRect(x,0,w,flat.height);
    return {media,x,w};
  });
  return {
    draw(left, bow) {
      for (const panel of panels) {
        const {media,x,w} = panel;
        if (panel.painted || media.complete === false || media.readyState < 2) continue;
        const mw = media.naturalWidth || media.videoWidth;
        const mh = media.naturalHeight || media.videoHeight;
        if (!mw || !mh) continue;
        // Clip the destination, since srcset reports density-adjusted dimensions.
        const scale = w / Math.min(mw,mh);
        ink.save();
        ink.beginPath();
        ink.rect(x,0,w,flat.height);
        ink.clip();
        ink.drawImage(media,x+(w-mw*scale)/2,(flat.height-mh*scale)/2,mw*scale,mh*scale);
        ink.restore();
        panel.painted = true;
      }
      out.clearRect(0,0,canvas.width,canvas.height);
      for (let y=0; y<canvas.height; y++) {
        const v = (y+.5) * 2 / canvas.height - 1;
        const x = (left + bow * v * v) * density;
        out.drawImage(flat,0,y,flat.width,1,x,y,flat.width,1);
      }
    },
    remove() {
      canvas.remove();
      curve.classList.remove('has-ribbon');
    }
  };
}

let entrance;
function startProjectEntry() {
  const root = document.documentElement;
  if (!root.classList.contains('project-arrival')) return;
  const heading = document.querySelector('.project-intro h1');
  const width = curve.clientWidth;
  const pitch = width * (width < 620 ? .55 : .43);
  const height = Math.min(pitch * .64, Math.max(pitch * .5, innerHeight * .32));
  const top = heading.getBoundingClientRect().bottom - curve.getBoundingClientRect().top + 18;
  const ribbon = makeRibbon(width,height,pitch,top);
  entrance = {start:performance.now(), pitch, height, y:top+height/2-curve.clientHeight*.59, ribbon};
  root.classList.add('project-opened','project-running');
  updateProjectEntry(entrance.start);
}
function finishProjectEntry() {
  if (!entrance) return;
  entrance.ribbon?.remove();
  entrance = null;
  document.documentElement.classList.remove('project-arrival','project-running','live-swap');
  curve.style.removeProperty('--entry-radius');
  curve.style.removeProperty('--entry-zoom');
  positionHero();
  nextHeroMove = performance.now() + heroRestMs;
}
function updateProjectEntry(now) {
  const elapsed = Math.max(0,now-entrance.start);
  if (elapsed >= 2080 || reduced.matches || paused) return finishProjectEntry();
  const {pitch,ribbon} = entrance;
  const distance = curve.clientWidth/2 + 2.47*pitch;
  const progress = Math.max(0,elapsed-455)/1625;
  entrance.shift = distance * (1-progress)**3;
  if (ribbon && elapsed < 1240) {
    if (elapsed < 455) return;
    const bow = Math.min(1, (1240-elapsed)/690);
    if (elapsed >= 1050) {
      entrance.arc = 0;
      positionHero();
    }
    ribbon.draw(entrance.shift - distance + curve.clientWidth, pitch * .36 * bow**2);
    return;
  }
  ribbon?.remove();
  entrance.ribbon = null;
  const t = Math.max(0,elapsed-1240)/840;
  entrance.arc = t*t*(3-2*t);
  curve.style.setProperty('--entry-radius', 5*entrance.arc+'px');
  const zoom = .94 * pitch / entrance.height;
  curve.style.setProperty('--entry-zoom', 1 + (zoom-1)*(1-entrance.arc)**2);
  positionHero();
}
if (document.documentElement.classList.contains('project-arrival')) {
  document.addEventListener('DOMContentLoaded',startProjectEntry,{once:true});
  addEventListener('resize',finishProjectEntry);
  addEventListener('pagehide',finishProjectEntry);
}

function positionHero() {
  const width = curve.clientWidth;
  const visiblePanels = width <= 760 ? 5 : 9;
  const sidePanels = (visiblePanels - 1) / 2;
  const step = heroSpacing();
  const bend = .39;
  const centerHeight = width * (width <= 760 ? .194 : .105);
  const sideRise = Math.max(65, width * .215);
  const edgeX = slot => step * Math.sinh(bend * slot) / bend;
  // Put the inner edge of a departing panel at the viewport boundary
  // exactly when its replacement enters on the opposite side.
  const halfPanel = .47;
  const boundary = sidePanels + .5 - halfPanel;
  const extension = width / 2 - edgeX(boundary);
  function panelEdge(slot) {
    const outer = Math.max(0, Math.min(1, Math.abs(slot) - boundary + 1));
    const x = edgeX(slot) + Math.sign(slot) * extension * outer * outer * (3 - 2 * outer);
    // Keep the middle nearly flat, then open the upper edge more than the lower.
    const rise = sideRise * Math.pow(Math.max(0, Math.abs(x) * 2 / width - .12) / .88, 1.48);
    const y = -.2 * rise, height = centerHeight + 1.6 * rise;
    if (!entrance) return {x,y,height};
    const {pitch, shift, y:bandY, height:bandHeight, arc=0} = entrance;
    return {
      x: (slot*pitch + shift)*(1-arc) + x*arc,
      y: bandY*(1-arc) + y*arc,
      height: bandHeight*(1-arc) + height*arc
    };
  }

  curveCards.forEach((card, index) => {
    const total = curveCards.length;
    const slot = ((index - heroIndex + total / 2) % total + total) % total - total / 2;
    // Load the visible art first, then warm up one neighbor on either side.
    const image = card.firstElementChild;
    if (image.loading === 'lazy' && Math.abs(slot) <= sidePanels + 1) {
      image.fetchPriority = Math.abs(slot) <= sidePanels ? 'high' : 'low';
      image.loading = 'eager';
    }
    const outside = slot < -visiblePanels / 2 || slot >= visiblePanels / 2;
    if (card.hidden !== outside) card.hidden = outside;
    if (outside) return;
    const left = panelEdge(slot - halfPanel);
    const right = panelEdge(slot + halfPanel);
    // Align each vertical edge independently, including while dragging.
    const ratio = left.height / right.height;
    const horizontal = (right.x * ratio - left.x) / 160;
    const vertical = (right.y * ratio - left.y) / 160;
    card.style.transform = `matrix3d(${horizontal},${vertical},0,${(ratio-1)/160},0,${left.height/160},0,0,0,0,1,0,${left.x},${left.y},0,1)`;
    // Use the same smooth falloff for the image stretch and its defocus.
    const offset = (left.x + right.x) / width;
    const t = Math.min(1, Math.max(0, (Math.abs(offset) - .5) / .55));
    const intensity = t * t * (3 - 2 * t) * (entrance ? entrance.arc || 0 : 1);
    card.style.setProperty('--edge-origin', offset < 0 ? 'right' : 'left');
    card.style.setProperty('--edge-stretch', 1 + .85 * intensity);
    card.style.setProperty('--edge-blur', 1.65 * intensity + 'px');
  });
}
curve.addEventListener('dragstart',e=>e.preventDefault());
curve.addEventListener('pointerdown', e=>{
  if(e.button!==0||!e.isPrimary)return;
  heroDrag={id:e.pointerId,x:e.clientX,lastX:e.clientX,lastTime:performance.now(),down:performance.now(),moved:false};
  if(e.pointerType==='mouse')e.preventDefault();
});
curve.addEventListener('pointermove',e=>{
  if(!heroDrag||e.pointerId!==heroDrag.id)return;
  const now=performance.now(),dx=e.clientX-heroDrag.x;
  if(!heroDrag.moved && Math.abs(dx)<=4)return;
  if(!heroDrag.moved){heroDrag.moved=true;curve.setPointerCapture(e.pointerId);curve.classList.add('dragging');}
  // Only a horizontal movement takes control. A stationary press keeps playing.
  heroTween=null;
  heroIndex-=(e.clientX-heroDrag.lastX)/heroSpacing();
  const dt=Math.max(8,now-heroDrag.lastTime);
  heroVelocity=0;
  heroDrag.speed=-(e.clientX-heroDrag.lastX)/heroSpacing()/dt;
  heroDrag.lastX=e.clientX;heroDrag.lastTime=now;
  positionHero();
});
function finishHeroDrag(e){
  if(!heroDrag||e.pointerId!==heroDrag.id)return;
  if(heroDrag.moved || performance.now()-heroDrag.down>300)suppressClick=performance.now()+350;
  if(heroDrag.moved && performance.now()-heroDrag.lastTime<=90){
    if(e.type==='pointerup'&&!reduced.matches)heroVelocity=heroDrag.speed;
    nextHeroMove=performance.now()+heroRestMs;
  }
  const id=heroDrag.id;heroDrag=null;curve.classList.remove('dragging');
  if(curve.hasPointerCapture(id))curve.releasePointerCapture(id);
}
window.addEventListener('pointerup',finishHeroDrag);
window.addEventListener('pointercancel',finishHeroDrag);
curve.addEventListener('lostpointercapture',finishHeroDrag);
let lastHeroFrame=performance.now();
function animateHero(now){
  const dt=Math.min(32,now-lastHeroFrame);lastHeroFrame=now;
  const available=!paused&&!modal.open&&!document.hidden;
  if(entrance) updateProjectEntry(now);
  else if(available && !(heroDrag?.moved && now-heroDrag.lastTime < 90)){
    if(Math.abs(heroVelocity)>.000015&&!reduced.matches){heroIndex+=heroVelocity*dt;heroVelocity*=Math.exp(-dt/150);positionHero();nextHeroMove=now+heroRestMs;}
    else if(heroTween){
      const t=Math.min(1,(now-heroTween.time)/heroSlideMs);
      heroIndex=heroTween.from-(1-Math.pow(1-t,3));
      positionHero();
      if(t===1){heroTween=null;nextHeroMove=now+heroRestMs;}
    }else if(!reduced.matches&&now>=nextHeroMove&&curve.getBoundingClientRect().bottom>0){heroTween={from:heroIndex,time:now};}
  }
  requestAnimationFrame(animateHero);
}
requestAnimationFrame(animateHero);
positionHero();

addEventListener('resize',positionHero);
const viewport=document.querySelector('.product-marquee');
if (viewport) {
  const track=viewport.querySelector('.marquee-track');
  let drag=null;
  const animation=()=>track.getAnimations()[0];
  function shift(time){const motion=animation();if(motion){const duration=motion.effect.getTiming().duration;motion.currentTime=((time%duration)+duration)%duration;}}
  viewport.addEventListener('dragstart',e=>e.preventDefault());
  viewport.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    drag={id:e.pointerId,x:e.clientX,time:Number(animation()?.currentTime||0),scroll:viewport.scrollLeft,moved:false};
    viewport.classList.add('dragging');
    // Capture only after movement, so a normal click can open an image.
    if(e.pointerType==='mouse') e.preventDefault();
  });
  viewport.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const distance=e.clientX-drag.x;
    if(Math.abs(distance)>5){drag.moved=true;viewport.setPointerCapture(e.pointerId);}
    const motion=animation();
    if(motion)shift(drag.time+distance*motion.effect.getTiming().duration/track.firstElementChild.offsetWidth);
    else viewport.scrollLeft=drag.scroll-distance;
  });
  function endDrag(e){if(!drag||e.pointerId!==drag.id)return;if(drag.moved)suppressClick=performance.now()+350;const id=drag.id;drag=null;viewport.classList.remove('dragging');if(viewport.hasPointerCapture(id))viewport.releasePointerCapture(id);}
  window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag);
  viewport.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const motion=animation();if(motion)shift(Number(motion.currentTime)+(e.key==='ArrowRight'?-1:1)*motion.effect.getTiming().duration*200/track.firstElementChild.offsetWidth);else viewport.scrollBy({left:e.key==='ArrowRight'?200:-200});}});
  const visibility=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('offscreen',!e.isIntersecting)));visibility.observe(viewport);
}
// Measure in layout coordinates so transforms never feed back into the scroll position.
const heroStack = document.querySelector('.hero-stack');
const projectHero = heroStack.querySelector('.project-hero');
const facts = projectHero.querySelector('.project-facts');
const highlight = projectHero.nextElementSibling;
let centerScroll, lift, travel, scrollPadding, lastProgress;

function positionHighlight() {
  const distance = scrollY - centerScroll;
  const progress = Math.min(1, Math.max(0, distance / travel));
  if (progress === lastProgress) return;
  lastProgress = progress;

  // Ease the hero toward 30% speed without ever pinning the copy.
  const t = progress * travel;
  const ramp = travel * .14;
  const drift = .7 * (t < ramp ? t * t / (2 * ramp) : t - ramp / 2);
  projectHero.style.translate = drift ? '0 ' + drift + 'px' : '';

  // The highlight catches up with its normal position just as its scene takes over.
  const shift = lift * (1 - progress * progress * (3 - 2 * progress));
  highlight.style.translate = shift ? '0 ' + shift + 'px' : '';
  highlight.style.scrollMarginTop = (shift - scrollPadding) + 'px';
}
function measureHighlight() {
  lastProgress = undefined;
  if (reduced.matches || paused) {
    removeEventListener('scroll', positionHighlight);
    projectHero.style.translate = highlight.style.translate = highlight.style.scrollMarginTop = '';
    return;
  }
  const middle = facts.offsetTop + facts.offsetHeight / 2;
  centerScroll = heroStack.getBoundingClientRect().top + scrollY + middle - innerHeight / 2;
  travel = Math.max(1, highlight.offsetTop - middle + innerHeight / 2);
  lift = Math.max(0, innerHeight - travel);
  scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  positionHighlight();
  addEventListener('scroll', positionHighlight, {passive:true});
}
const heroSize = new ResizeObserver(measureHighlight);
heroSize.observe(projectHero);
heroSize.observe(facts);
addEventListener('resize', measureHighlight);
addEventListener('pageshow', measureHighlight);
reduced.addEventListener('change', measureHighlight);
measureHighlight();

const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.1});
document.querySelectorAll('.reveal').forEach(e=>observer.observe(e));
document.querySelector('.motion-toggle').onclick=e=>{paused=!paused;syncLoops();measureHighlight();document.body.classList.toggle('motion-paused',paused);e.currentTarget.setAttribute('aria-pressed',String(paused));e.currentTarget.textContent=paused?'Play animations':'Pause animations';};

document.getElementById('year').textContent=new Date().getFullYear();
document.getElementById('socials').innerHTML=[['linkedin','LinkedIn','https://www.linkedin.com/in/angolluanjericho'],['upwork','Upwork','https://www.upwork.com/freelancers/~012f0e1a8ed2a07b6a'],['instagram','Instagram','https://www.instagram.com/echooest/']].map(([icon,title,url])=>`<a class="social-link" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${title} (opens in a new tab)"><img src="assets/tools/${icon}.svg" alt=""></a>`).join('');

// One scroll position controls both the camera and the contents of the display.
function pinScene(section, paint, smooth = 0) {
  let frame = 0, current, target, last = 0;
  function render(now) {
    frame = 0;
    const dt = Math.min(65, now - last);
    last = now;
    current += (target-current) * (smooth ? 1 - Math.exp(-dt/smooth) : 1);
    if (Math.abs(current-target)<.00008) current = target;
    paint(current);
    if (current!==target) frame=requestAnimationFrame(render);
  }
  function update() {
    if (paused || reduced.matches) return;
    const {top,height}=section.getBoundingClientRect();
    const progress=Math.min(1,Math.max(0,-top/Math.max(1,height-innerHeight)));
    if (current==null) current=progress;
    target=progress;
    if (!frame) frame=requestAnimationFrame(render);
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  reduced.addEventListener('change', update);
  document.querySelector('.motion-toggle').addEventListener('click',update);
  section.querySelectorAll('img').forEach(img=>img.addEventListener('load',update));
  update();
}
const laptopSection=document.querySelector('.laptop-scroll');
if(laptopSection){
  const laptop=laptopSection.querySelector('.laptop');
  const display=laptop.querySelector('.laptop-screen');
  const website=display.querySelector('img');
  pinScene(laptopSection,p=>{
    const z=Math.min(1,p/.17);
    laptop.style.setProperty('--zoom', .72 + .28*z*z*(3-2*z));
    const track=Math.max(0, website.offsetHeight-display.clientHeight);
    const distance=Math.min(1, Math.max(0,(p-.17)/.8))*track;
    website.style.transform='translate3d(0,'+(-distance)+'px,0)';
  },85);
}
const board=document.querySelector('.mood-scroll');
if (board) {
  const scraps = ['.colour-print','.textile','.detail-print','.fabric','.sample-strip','.dancer','.jewellery'].map(s=>board.querySelector(s));
  const paths = [[-65,-50],[62,-88],[-72,35],[-32,-88],[67,26],[-22,91],[65,78]];
  pinScene(board, p=>{
    board.style.setProperty('--shade-x',(p*27-12)+'%');
    board.style.setProperty('--shade-y',(6-p*14)+'%');
    scraps.forEach((item,i)=>{
      const t=Math.min(1,Math.max(0,(p-.065*i)/.43));
      const offset=(1-t)**3;
      item.style.translate = paths[i][0]*offset+'vw '+paths[i][1]*offset+'svh';
      item.style.rotate = (i%2?1:-1)*offset*24+'deg';
    });
  });
  const stage=document.querySelector('.mail-stage');
  const email=stage.querySelector('img');
  const reader=stage.querySelector('.mail-reader');
  let frame=0, destination=0;
  function stopGlide(){
    cancelAnimationFrame(frame);
    frame=0;
  }
  function readEmail(){
    stage.classList.add('is-readable');
  }
  email.addEventListener('animationend',event=>{
    if(event.animationName==='email-tour') readEmail();
  });
  if(reduced.matches) readEmail();
  reduced.addEventListener('change',()=>{if(reduced.matches) readEmail()});
  const replay=()=>{
    stopGlide();
    reader.scrollTop=0;
    stage.classList.remove('play','is-readable');
    void email.offsetHeight;
    stage.classList.add('play');
  };
  // Only smooth wheel input inside the finished preview. Touch and keys scroll natively.
  function glide(){
    const remaining=destination-reader.scrollTop;
    if(Math.abs(remaining)<3){
      reader.scrollTop=destination;
      frame=0;
      return;
    }
    reader.scrollTop+=remaining*.22;
    frame=requestAnimationFrame(glide);
  }
  stage.addEventListener('wheel',event=>{
    if(!stage.classList.contains('is-readable') || event.ctrlKey || !event.deltaY || reduced.matches || paused) return;
    const limit=reader.scrollHeight-reader.clientHeight;
    if(event.deltaY>0 ? reader.scrollTop>=limit-1 : reader.scrollTop<=0) return;
    event.preventDefault();
    const unit=event.deltaMode===1?16:event.deltaMode===2?reader.clientHeight:1;
    if(!frame || (destination-reader.scrollTop)*event.deltaY<0) destination=reader.scrollTop;
    destination=Math.min(limit,Math.max(0,destination+event.deltaY*unit));
    if(!frame) frame=requestAnimationFrame(glide);
  },{passive:false});
  reader.addEventListener('pointerdown',stopGlide);
  reader.addEventListener('keydown',stopGlide);
  new ResizeObserver(stopGlide).observe(reader);
  stage.querySelector('.mail-replay').addEventListener('click',replay);
  new IntersectionObserver(([entry])=>{
    stage.classList.toggle('offscreen',!entry.isIntersecting);
    if(entry.intersectionRatio>.25) email.decode().then(()=>stage.classList.add('play')).catch(()=>{});
  },{threshold:[0,.25,.5]}).observe(stage);
}
