/* Homepage content. Keep originals in DESIGN; only public website assets live here. */
document.documentElement.classList.add('js');

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const projects = [
  {title:'Aegis Building Supplies', collection:'aegis', page:'aegis.html', tags:'Marketing · Web · Product · Print', description:'Marketing and Digital Assets Manager. Brochures, flyers, cut sheets, landing pages, packaging, product visuals and mockups, business cards, signage, and truck graphics.'},
  {title:'Adsflova / Reload Media', collection:'reload', page:'adsflova.html', tags:'Gaming Brands · Static Ads · GIFs', description:'Graphic Artist creating static and GIF social media ads for gaming brands.'},
  {title:'Postwork', collection:'postwork', page:'postwork.html', tags:'Editable Templates · Moodboards · Posters', description:'Editable templates, moodboards and posters for Postwork.'},
  {title:'Event Graphics', collection:'events', page:'event-graphics.html', tags:'Posters · Banners', description:'Posters and banners for events.'}
];
const clients = [
  ['Aegis','AEGIS WHITE LOGO.png'],['Reload Media','RELOAD MEDIA WHITE LOGO.png'],['ACE66','ACE66 WHITE LOGO.png'],['UO8','UO8 WHITE LOGO.png'],['BX99','bx99-wordmark.png'],['Sungrow','sungrow-wordmark.png'],['Bismark Collision','BISMARK COLLISION WHITE LOGO.png'],['YE55','YE55 WHITE LOGO.png']
];
const services = ['Social Media Advertising','Marketing Materials','Landing Page & Website Design','Amazon Product Listing & A+ Content','Packaging & Product Visuals','Email Newsletter Design'];
const experience = [
  {date:'Jan 2023 – Present',company:'Upbeat Digital',role:'Assistant Producer'},
  {date:'2023 – 2025',company:'Volunteer Representative',role:'The Church of Jesus Christ of Latter-day Saints'},
  {date:'Jul 2025 – Present',company:'Reload Media',role:'Graphic Artist'},
  {date:'Sep 2025 – Nov 2025',company:'Sungrow',role:'Amazon Product Listing Designer'},
  {date:'Oct – Dec 2025',company:'Postwork.ai',role:'Graphic Designer'},
  {date:'Nov 2025 – Present',company:'Aegis Building Supplies Ltd.',role:'Graphic Designer'}
];
const tools = [
  {name:'Canva',icon:'canva',mark:'Canva'}, {name:'Adobe Photoshop',icon:'photoshop',mark:'Ps'},
  {name:'Sony Vegas Pro',icon:'vegas',mark:'VEGAS'}, {name:'Figma',icon:'figma',mark:'F'},
  {name:'Framer',icon:'framer',mark:'Framer'}, {name:'GPT-6 Astra',icon:'openai',mark:'OpenAI'},
  {name:'Nano Banana Pro',icon:'gemini',mark:'Gemini'}, {name:'Codex',icon:'openai',mark:'OpenAI'},
  {name:'Claude',icon:'claude',mark:'Claude'}, {name:'Odoo',icon:'odoo',mark:'odoo'},
  {name:'Slack',icon:'slack',mark:'Slack'}, {name:'Buzz',icon:null,mark:'Buzz'},
  {name:'VS Code',icon:'vscode',mark:'VS Code'}, {name:'GitHub',icon:'github',mark:'GitHub'},
  {name:'CapCut',icon:'capcut',mark:'CapCut'}
];
const socials = [
  {name:'LinkedIn',url:'https://www.linkedin.com/in/angolluanjericho',icon:'linkedin',mark:'in'},
  {name:'Upwork',url:'https://www.upwork.com/freelancers/~012f0e1a8ed2a07b6a',icon:'upwork',mark:'Up'},
  {name:'Instagram',url:'https://www.instagram.com/echooest/',icon:'instagram',mark:'◎'}
];

function loopContent(target, content, groupClass = '') {
  const track = document.getElementById(target);
  track.innerHTML = `<div class="marquee-group ${groupClass}">${content}</div><div class="marquee-group ${groupClass}" aria-hidden="true" inert>${content}</div>`;
}
// Normalize transparent padding in CSS rather than changing the original files.
const clientBounds={
  Aegis:[800,800,150,317,650,482], 'Reload Media':[800,447,73,12,656,435],
  ACE66:[800,198,1,0,800,197], UO8:[800,400,16,19,786,381],
  BX99:[477,140,0,0,477,140], Sungrow:[640,99,0,0,640,99],
  'Bismark Collision':[800,191,23,16,779,174],
  YE55:[800,370,27,25,773,346]
};
loopContent('brand-track', clients.map(([name,file]) => {
  const [width,height,left,top,right,bottom]=clientBounds[name];
  const maxWidth = { Sungrow: 175, BX99: 102 }[name] ?? 122;
  const scale=Math.min(maxWidth/(right-left),34/(bottom-top));
  return `<div class="brand${name === 'Sungrow' ? ' brand-wide' : ''}"><span class="brand-crop" style="width:${(right-left)*scale}px;height:${(bottom-top)*scale}px"><img style="width:${width*scale}px;height:${height*scale}px;left:${-left*scale}px;top:${-top*scale}px" src="assets/clients/${encodeURIComponent(file)}" alt="${escapeHTML(name)}" loading="lazy" decoding="async"></span></div>`;
}).join(''));
// The four folders supply the card slides, mockup wall and intro.
const thumbnail = (id, size = 600) => `assets/thumbnails/${id}-${size}.webp`;
const covers = {aegis:'aegis-39765c76ed', reload:'reload-7324890ace',
  postwork:'postwork-b449779bd1', events:'events-7aba1b7a38'};
// Alternate the four T-shirt mockups with posters, including the loop boundary.
const shirts = new Set(['events-c02868f087','events-f18e1a2b3f','events-a145bd7a58','events-b65f41225a']);
const shirtsInUse = projectThumbnails.events.filter(id=>shirts.has(id));
const prints = projectThumbnails.events.filter(id=>!shirts.has(id));
shirtsInUse.forEach((id, i)=>prints.splice(i*3 + 1,0,id));
projectThumbnails.events = prints;
for (const {collection} of projects) {
  const ids = projectThumbnails[collection];
  const first = ids.indexOf(covers[collection]);
  if (first > 0) ids.push(...ids.splice(0, first));
}
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const projectGrid = document.getElementById('project-grid');
projectGrid.innerHTML = projects.map((project, index) => {
  const ids = projectThumbnails[project.collection];
  const slides = [...ids, ids[0]].map(id =>
    `<img class="project-slide" src="${thumbnail(id)}" alt="" width="600" height="600" loading="lazy" decoding="async">`
  ).join('');
  return `<a href="${project.page}" class="project-card reveal" data-project="${index}" aria-label="View ${escapeHTML(project.title)}">
    <span class="project-image"><span class="project-slides">${slides}</span></span>
    <span class="project-label"><strong>${escapeHTML(project.title)}</strong><small>${escapeHTML(project.tags)}</small></span>
  </a>`;
}).join('');

// Hold each design for the same time, regardless of the number of slides.
const slideshows = [...projectGrid.querySelectorAll('.project-slides')].map((track, index) => {
  const count = track.children.length - 1;
  const frames = [];
  const position = i => `translateX(${-100*i}%)`;
  for (let i = 0; i < count; i++) {
    frames.push({offset: i / count, transform: position(i)},
      {offset: (i + .84) / count, transform: position(i), easing: 'cubic-bezier(.22,1,.36,1)'});
  }
  frames.push({offset: 1, transform: position(count)});
  const options = {iterations: Infinity, delay: -index * 1000};
  const slide = track.animate(frames, {...options, duration: count * 5000});
  const focus = track.parentElement.animate([
    {filter:'none',offset:0}, {filter:'none',offset:.84},
    {filter:'blur(4px)',offset:.90}, {filter:'none',offset:1}
  ], {...options, duration:5000});
  return [slide, focus];
}).flat();
let gridVisible = false;
function syncSlides() {
  const play = gridVisible && !reducedMotion.matches && !document.body.classList.contains('motion-paused');
  for (const animation of slideshows) play ? animation.play() : animation.pause();
}
syncSlides();
new IntersectionObserver(([entry]) => {
  gridVisible = entry.isIntersecting;
  syncSlides();
}, {rootMargin:'120px'}).observe(projectGrid);
reducedMotion.addEventListener('change', syncSlides);
const serviceList = document.getElementById('service-list');
services.forEach(service => {
  const link = document.createElement('a');
  const subject = encodeURIComponent('Project inquiry — ' + service);
  const body = encodeURIComponent('Hi Jericho,\r\n\r\nI’m interested in ' + service + '. Could you share your availability, rates, and what you need to get started?\r\n\r\nThanks!');
  link.href = 'mailto:angolluan.jericho@gmail.com?subject=' + subject + '&body=' + body;
  link.className = 'service-item';
  link.textContent = service;
  link.setAttribute('aria-label', 'Email Jericho about ' + service);
  serviceList.append(link);
});
loopContent('experience-track',experience.map(item => `<div class="experience-item"><time>${escapeHTML(item.date)}</time><strong>${escapeHTML(item.company)}</strong><span>${escapeHTML(item.role)}</span></div>`).join(''));
loopContent('tools-track',tools.map(tool => `<div class="tool-card"><div class="tool-icon ${tool.icon || ''}">${tool.icon ? `<img src="assets/tools/${tool.icon}.svg" alt="" loading="lazy">` : ''}<span class="tool-fallback ${tool.icon || ''}"${tool.icon ? ' hidden' : ''}>${escapeHTML(tool.mark)}</span></div><span>${escapeHTML(tool.name)}</span></div>`).join(''));
document.getElementById('socials').innerHTML = socials.map(social => `<a class="social-link" href="${social.url}" target="_blank" rel="noopener noreferrer" aria-label="${social.name} (opens in a new tab)"><img src="assets/tools/${social.icon}.svg" alt=""><span class="social-text" hidden>${social.mark}</span></a>`).join('');

// Interleave collections so each column travels through all four projects.
const mockups = [];
const longest = Math.max(...projects.map(p => projectThumbnails[p.collection].length));
for (let i=0; i<longest; i++) {
  for (const project of projects) {
    const id = projectThumbnails[project.collection][i];
    if (id) mockups.push({id, title:project.title});
  }
}
document.getElementById('gallery-grid').innerHTML = [0,1,2].map(column => {
  const items = mockups.filter((_,i) => i % 3 === column);
  const group = duplicate => `<div class="gallery-group"${duplicate ? ' aria-hidden="true"' : ''}>${items.map(item => {
    const index = mockups.indexOf(item);
    return `<button class="gallery-tile" data-mockup="${index}"${duplicate ? ' tabindex="-1"' : ''} aria-label="Enlarge ${item.title} design ${index + 1}"><img src="${thumbnail(item.id)}" alt="${item.title}" width="600" height="600" loading="lazy" decoding="async"></button>`;
  }).join('')}</div>`;
  return `<div class="gallery-column" style="--gallery-duration:${items.length * [13,16,14][column]}s"><div class="gallery-track">${group(false)}${group(true)}</div></div>`;
}).join('');

// Transformed offscreen slides can move into view before native lazy loading
// catches up. Warm all 42 shared thumbnails as either display approaches.
const warmThumbnails = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
    warmThumbnails.unobserve(entry.target);
  }
}, {rootMargin: '1200px 0px'});
warmThumbnails.observe(projectGrid);
warmThumbnails.observe(document.getElementById('gallery-grid'));

// Retry the same artwork at another exported size, including in the lightbox.
const thumbnailImages = document.querySelectorAll('.project-slide,.gallery-tile img,.preview-image');
function recoverThumbnail(img) {
  const match = img.getAttribute('src')?.match(/^assets\/thumbnails\/(.+)-(600|1440|220)\.webp$/);
  if (!match) return;
  const [, id, size] = match;
  const next = img.matches('.preview-image') ? {1440:600,600:220} : {600:1440,1440:220};
  if (next[size]) img.src = thumbnail(id, next[size]);
}
thumbnailImages.forEach(img => {
  img.addEventListener('error', () => recoverThumbnail(img));
  if (img.complete && !img.naturalWidth) recoverThumbnail(img);
});
window.addEventListener('online', () => {
  for (const img of thumbnailImages) {
    if (img.complete && !img.naturalWidth && img.src.endsWith('-220.webp')) {
      img.src = img.src.replace('-220.webp', '-600.webp');
    }
  }
});

// Missing third-party artwork must remain readable; never show a broken logo.
document.querySelectorAll('.tool-icon img,.social-link img').forEach(img => {
  const fallback = () => { img.hidden = true; img.nextElementSibling.hidden = false; };
  img.addEventListener('error',fallback);
  if (img.complete && !img.naturalWidth) fallback();
});


function spinExperience(stats) {
  if (reducedMotion.matches || document.body.classList.contains('motion-paused')) return;
  const counters = [...stats.querySelectorAll('strong')].map(node => {
    const final = node.textContent;
    node.innerHTML = '<span class="sr-only">' + final + '</span><span aria-hidden="true"></span>';
    return {node, final, digit:node.lastChild};
  });
  const start = performance.now();
  let last = -1;
  function change(now) {
    const elapsed = now - start;
    if (elapsed >= 1000 || reducedMotion.matches || document.body.classList.contains('motion-paused')) {
      for (const {node,final} of counters) node.textContent = final;
      return;
    }
    const tick = Math.floor(elapsed / 66);
    if (tick !== last) {
      last = tick;
      for (const {digit} of counters) {
        let value;
        do { value = (1 + Math.floor(Math.random() * 9)) + '+'; } while (digit.textContent === value);
        digit.textContent = value;
      }
    }
    requestAnimationFrame(change);
  }
  change(start);
}

const smallScreen = window.matchMedia('(max-width: 760px)');
const pendingReveals = new Map();
const revealObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const element = entry.target;
    clearTimeout(pendingReveals.get(element));
    pendingReveals.delete(element);
    if (entry.intersectionRatio < .2) continue;
    const timer = setTimeout(() => {
      element.classList.add('visible');
      if (element.matches('.stats')) spinExperience(element);
      revealObserver.unobserve(element);
      pendingReveals.delete(element);
    }, element.matches('.project-card') ? 160 : 420);
    pendingReveals.set(element, timer);
  }
}, {threshold: .2, rootMargin: '0px 0px -40px 0px'});
document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));
const animationObserver = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('offscreen',!entry.isIntersecting);
},{rootMargin:'120px'});
document.querySelectorAll('.marquee-window,.mockup-gallery').forEach(element => animationObserver.observe(element));

// Scrub the existing looping animation, preserving the current position on release.
document.querySelectorAll('.marquee-window').forEach(viewport => {
  const track = viewport.querySelector('.marquee-track');
  let drag = null;
  const animation = () => track.getAnimations()[0];
  function shiftTo(time) {
    const motion = animation();
    if (!motion) return;
    const duration = Number(motion.effect.getTiming().duration);
    motion.currentTime = ((time % duration) + duration) % duration;
  }
  function finish(event) {
    if (!drag || (event?.pointerId != null && event.pointerId !== drag.id)) return;
    const id = drag.id;
    drag = null;
    viewport.classList.remove('is-pressed', 'is-dragging');
    if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
  }
  viewport.addEventListener('dragstart', event => event.preventDefault());
  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    const motion = animation();
    drag = {id:event.pointerId,x:event.clientX,time:Number(motion?.currentTime || 0),scroll:viewport.scrollLeft};
    viewport.classList.add('is-pressed');
    viewport.setPointerCapture(event.pointerId);
    // Mouse dragging must not leave the row permanently keyboard-focused.
    if (event.pointerType === 'mouse') event.preventDefault();
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const distance = event.clientX - drag.x;
    if (Math.abs(distance) > 5) viewport.classList.add('is-dragging');
    const motion = animation();
    if (!motion) { viewport.scrollLeft = drag.scroll - distance; return; }
    const cycle = track.firstElementChild.getBoundingClientRect().width;
    const duration = Number(motion.effect.getTiming().duration);
    if (cycle) shiftTo(drag.time + distance * duration / cycle * (track.classList.contains('to-right') ? 1 : -1));
  });
  viewport.addEventListener('pointerup', finish);
  viewport.addEventListener('pointercancel', finish);
  viewport.addEventListener('lostpointercapture', finish);
  window.addEventListener('blur', () => finish());
  viewport.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key) || !animation()) return;
    event.preventDefault();
    const cycle = track.firstElementChild.getBoundingClientRect().width;
    const motion = animation();
    const distance = event.key === 'ArrowRight' ? -100 : 100;
    shiftTo(Number(motion.currentTime || 0) + distance * Number(motion.effect.getTiming().duration) / cycle * (track.classList.contains('to-right') ? 1 : -1));
  });
});

const serviceSection = document.querySelector('.services');
const serviceWindow = document.querySelector('.service-window');
const serviceItems = [...document.querySelectorAll('.service-item')];
function serviceProgress() {
  const bounds = serviceSection.getBoundingClientRect();
  const available = serviceSection.offsetHeight - window.innerHeight;
  return available > 0 ? Math.max(0,Math.min(1,-bounds.top / available)) : 0;
}
function updateServices() {
  if (smallScreen.matches || reducedMotion.matches) { serviceList.style.transform = ''; return; }
  const progress = serviceProgress();
  const firstCenter = serviceItems[0].offsetTop + serviceItems[0].offsetHeight / 2;
  const lastCenter = serviceItems.at(-1).offsetTop + serviceItems.at(-1).offsetHeight / 2;
  const center = firstCenter + (lastCenter-firstCenter)*Math.min(1,progress*1.15);
  serviceList.style.transform = `translateY(${serviceWindow.clientHeight/2-center}px)`;
  const nearest = serviceItems.reduce((best,item,i) => Math.abs(item.offsetTop+item.offsetHeight/2-center)<Math.abs(serviceItems[best].offsetTop+serviceItems[best].offsetHeight/2-center) ? i : best,0);
  serviceItems.forEach((item,i) => { item.classList.toggle('active',i===nearest); if(i===nearest)item.setAttribute('aria-current','true');else item.removeAttribute('aria-current'); });
}
let scrollFrame = 0;
function scheduleServices(){if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{updateServices();scrollFrame=0;});}
window.addEventListener('scroll',scheduleServices,{passive:true});
window.addEventListener('resize',scheduleServices);
reducedMotion.addEventListener('change',scheduleServices);
smallScreen.addEventListener('change',scheduleServices);
serviceItems.forEach((item,i) => item.addEventListener('focus',()=>{
  if (!item.matches(':focus-visible') || smallScreen.matches || reducedMotion.matches) return;
  serviceWindow.scrollTop = 0;
  const start = serviceSection.getBoundingClientRect().top + window.scrollY;
  const distance = serviceSection.offsetHeight - window.innerHeight;
  window.scrollTo({top:start+distance*(i/(services.length-1))/1.15,behavior:'instant'});
}));
document.fonts.ready.then(scheduleServices);
updateServices();

const menuButton = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
const siteHeader = document.querySelector('.site-header');
const revealZone = document.querySelector('.nav-reveal-zone');
const hoverNavigation = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px)');
let headerHovered = false;
let nearTopEdge = false;
let keyboardNavigation = false;
let headerHideTimer;
function updateHeader(){
  const scrolled = window.scrollY > 40;
  const keyboardFocus = keyboardNavigation && siteHeader.contains(document.activeElement);
  const hide = hoverNavigation.matches && scrolled && !headerHovered && !nearTopEdge && !keyboardFocus && !mainNav.classList.contains('open');
  siteHeader.classList.toggle('scrolled',scrolled);
  siteHeader.classList.toggle('is-hidden',hide);
}
function revealHeader(){clearTimeout(headerHideTimer);updateHeader();}
siteHeader.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){headerHovered=true;revealHeader();}});
siteHeader.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'){headerHovered=false;nearTopEdge=false;headerHideTimer=setTimeout(updateHeader,250);}});
document.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse')return;
  const atEdge = event.clientY <= 24;
  if(atEdge!==nearTopEdge){nearTopEdge=atEdge;if(atEdge)revealHeader();else if(!headerHovered){clearTimeout(headerHideTimer);headerHideTimer=setTimeout(updateHeader,250);}}
},{passive:true});
revealZone.addEventListener('pointerenter',()=>{nearTopEdge=true;revealHeader();});
document.addEventListener('keydown',event=>{if(event.key==='Tab'){keyboardNavigation=true;}});
document.addEventListener('pointerdown',()=>{keyboardNavigation=false;},{passive:true});
siteHeader.addEventListener('focusin',revealHeader);
siteHeader.addEventListener('focusout',()=>queueMicrotask(updateHeader));
hoverNavigation.addEventListener('change',()=>{headerHovered=false;nearTopEdge=false;updateHeader();});
window.addEventListener('scroll',updateHeader,{passive:true});
window.addEventListener('pageshow',updateHeader);
updateHeader();
function closeMenu(){menuButton.setAttribute('aria-expanded','false');mainNav.classList.remove('open');siteHeader.classList.remove('menu-open');updateHeader();}
menuButton.addEventListener('click',()=>{const open = menuButton.getAttribute('aria-expanded') !== 'true';menuButton.setAttribute('aria-expanded',String(open));mainNav.classList.toggle('open',open);siteHeader.classList.toggle('menu-open',open);updateHeader();});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});

const dialog = document.querySelector('.image-dialog');
let previewTrigger;
function openPreview(file,title,description,kicker,trigger){
  previewTrigger=trigger;
  dialog.querySelector('#preview-title').textContent=title;
  dialog.querySelector('#preview-kicker').textContent=kicker;
  const img=dialog.querySelector('.preview-image'); img.src=file;img.alt=title;
  dialog.querySelector('.preview-description').textContent=description;
  dialog.showModal();document.body.classList.add('dialog-open');
}
// Hover keeps the wall moving. Holding a primary pointer pauses it immediately;
// only a short, stationary click opens an image, including keyboard activation.
const gallery = document.querySelector('.mockup-gallery');
let galleryPress = null;
let suppressGalleryClickUntil = 0;
gallery.addEventListener('dragstart', event => event.preventDefault());
gallery.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('.gallery-pause')) return;
  galleryPress = {id:event.pointerId,time:performance.now(),x:event.clientX,y:event.clientY};
  gallery.classList.add('gallery-held');
});
function releaseGallery(event) {
  if (!galleryPress || (event?.pointerId != null && event.pointerId !== galleryPress.id)) return;
  const held = performance.now() - galleryPress.time >= 250;
  const moved = event?.clientX != null && Math.hypot(event.clientX-galleryPress.x,event.clientY-galleryPress.y) > 8;
  if (held || moved || event?.type !== 'pointerup') suppressGalleryClickUntil = performance.now()+500;
  galleryPress = null;
  gallery.classList.remove('gallery-held');
}
window.addEventListener('pointerup', releaseGallery);
window.addEventListener('pointercancel', releaseGallery);
window.addEventListener('blur', () => releaseGallery());
document.querySelectorAll('[data-mockup]').forEach(button=>button.addEventListener('click',event=>{
  if (event.detail > 0 && performance.now() < suppressGalleryClickUntil) { event.preventDefault(); return; }
  const index=Number(button.dataset.mockup);openPreview(thumbnail(mockups[index].id,1440),mockups[index].title,'','Design gallery',button);
}));
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');previewTrigger?.focus({preventScroll:true});});

const copyButton=document.getElementById('copy-email');
copyButton.addEventListener('click',async()=>{
  const email='angolluan.jericho@gmail.com';
  try {
    if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(email);
    else {const input=document.createElement('textarea');input.value=email;input.style.position='fixed';input.style.opacity='0';document.body.append(input);input.select();const copied=document.execCommand('copy');input.remove();if(!copied)throw new Error('Copy unavailable');}
    copyButton.querySelector('.copy-label').textContent='Copied!';
    document.getElementById('copy-status').textContent='Email address copied.';
    setTimeout(()=>{copyButton.querySelector('.copy-label').textContent='Copy email';},2300);
  }catch{copyButton.querySelector('.copy-label').textContent='Select email';document.getElementById('copy-status').textContent='Please select and copy the email address.';const range=document.createRange();range.selectNodeContents(document.querySelector('.email-control>a'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);}
});
document.querySelector('.gallery-pause').addEventListener('click',event=>{const button=event.currentTarget;const paused=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(paused));button.setAttribute('aria-label',paused?'Play mockup gallery':'Pause mockup gallery');button.innerHTML=paused?'▶ <span>Play gallery</span>':'Ⅱ <span>Pause gallery</span>';document.querySelector('.mockup-gallery').classList.toggle('gallery-stopped',paused);});
document.querySelector('.motion-toggle').addEventListener('click',event=>{const button=event.currentTarget;const paused=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(paused));button.textContent=paused?'Play animations':'Pause animations';document.body.classList.toggle('motion-paused',paused);syncSlides();});
document.getElementById('year').textContent=new Date().getFullYear();
const requestedProject = new URLSearchParams(location.search).get('project');
if (requestedProject === '1') document.querySelector(`[data-project="${requestedProject}"]`)?.click();

// The welcome dialog inherits this position, so the light stays put on entry.
const lightPointer = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
document.body.classList.add('home-light');
let lightX=0, lightY=230, targetX=0, targetY=230, lightFrame=0;
function moveLight() {
  lightFrame=0;
  if (!lightPointer.matches || document.body.classList.contains('motion-paused')) return;
  lightX += (targetX-lightX)*.13;
  lightY += (targetY-lightY)*.13;
  document.body.style.setProperty('--light-x',lightX+'px');
  document.body.style.setProperty('--light-y',lightY+'px');
  if (Math.hypot(targetX-lightX,targetY-lightY)>.4) lightFrame=requestAnimationFrame(moveLight);
}
window.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse'||!lightPointer.matches)return;
  targetX=event.clientX;
  targetY=event.clientY;
  if(!lightFrame)lightFrame=requestAnimationFrame(moveLight);
},{passive:true});
