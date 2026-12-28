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
