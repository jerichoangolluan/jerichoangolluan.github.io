// A circular hallway. The camera travels between two concentric walls.
// Both the room and the prints use the same perspective and world units.
(() => {
  const walk = document.querySelector('.walk');
  const room = walk.querySelector('.walk-room');
  const canvas = room.querySelector('canvas');
  const ctx = canvas.getContext('2d', {alpha:false});
  const wall = room.querySelector('.walk-wall');
  const back = room.querySelector('.walk-return');
  const hint = room.querySelector('.walk-hint');
  const artwork = [
    [23,'Campfire','Youth activity'], [20,'Go for It','Youth conference'],
    [21,'Esports','Gaming tournament'], [26,'Haier','Year-end celebration'],
    [14,'Institute Kickoff','Event poster'], [19,'Game Evening','Family home evening'],
    [15,'Sports Fest','Youth sports']
  ];
  const inner = 14.4, outer = 17.6, mid = 16;
  const step = .153, repeat = artwork.length*step;
  const printHeight = 1.44;
  const wrap = (n,range) => ((n % range)+range)%range;
  const clamp = v => Math.min(1,Math.max(0,v));
  const prints = [];
  for (const side of [-1,1]) {
    const layer = document.createElement('div');
    layer.className = side > 0 ? 'outer-wall' : 'inner-wall';
    wall.append(layer);
    artwork.forEach((_, i) => {
      const [n,title,subtitle] = artwork[(i+(side<0?4:0))%artwork.length];
      const tile = document.querySelector('[data-piece="'+n+'"]');
      const source = tile.querySelector('img');
      const element = document.createElement('button');
      element.type = 'button';
      element.className='walk-frame';
      element.setAttribute('aria-label','Look closer at '+title);
      const img = source.cloneNode();
      img.draggable=false;
      img.loading='lazy';
      const ratio = Number(source.getAttribute('width'))/Number(source.getAttribute('height'));
      element.style.setProperty('--print-width',900*ratio+'px');
      element.innerHTML='<span>'+title+'<small>'+subtitle+'</small></span>';
      element.prepend(img);
      layer.append(element);
      const print = {element,tile,side,title,ratio,angle:step*i+(side>0 ? .181 : .177)};
      prints.push(print);
      element.addEventListener('click', e=>{
        if (e.detail && performance.now()<ignoreUntil) return;
        if (focus===print && zoom>.96) {
          tile.click();
          lastTrigger = element;
        }
        else select(print);
      });
    });
  }
  const innerLayer=wall.querySelector('.inner-wall');
  const outerLayer=wall.querySelector('.outer-wall');
  let width,height,cx,cy,f,baseYaw;
  let travel=0, offset=0, scrollPos=0, zoom=0, focus=null, returning=false;
  let frame=0, last=0, ignoreUntil=0, drag=null, active=false;
  let previousView='';
  const floor = getComputedStyle(room).getPropertyValue('--orange').trim();
  function resize() {
    width=room.clientWidth;
    height=room.clientHeight;
    cx=width/2;
    cy=height*.395;
    f=Math.min(.97*height,Math.max(.68*height,.62*width));
    baseYaw=Math.min(0,Math.atan(.213*width/f)-Math.acos(inner/mid));
    const d=Math.min(1.5,devicePixelRatio);
    canvas.width=Math.round(width*d);
    canvas.height=Math.round(height*d);
    ctx.setTransform(d,0,0,d,0,0);
    previousView='';
    updateScroll();
    render();
  }

  // For each screen column intersect the viewing ray with the nearest cylinder.
  // Travelling around a circle leaves this background fixed until the camera turns.
  function paintRoom(radius,yaw) {
    const key=radius.toFixed(3)+'/'+yaw.toFixed(4);
    if(key===previousView)return;
    previousView=key;
    const co=Math.cos(yaw), si=Math.sin(yaw);
    const horizon=Math.acos(inner/radius);
    const tangent=-horizon-yaw;
    const edge=tangent<=-Math.PI/2 ? 0 : tangent>=Math.PI/2 ? width : cx+Math.tan(tangent)*f;
    outerLayer.style.clipPath='inset(0 0 0 '+Math.max(0,edge)+'px)';
    innerLayer.style.clipPath='inset(0 '+Math.max(0,width-edge)+'px 0 0)';
    const floorPaint=ctx.createLinearGradient(0,cy,0,height);
    floorPaint.addColorStop(0,'#cb4917');
    floorPaint.addColorStop(.53,floor);
    floorPaint.addColorStop(1,'#ff8036');
    ctx.fillStyle=floorPaint;
    ctx.fillRect(0,0,width,height);
    for (let x=0;x<width;x++) {
      const q=(x-cx)/f, dx=si+q*co, l=1+q*q;
      const b=radius*dx;
      const disc=b*b-l*(radius*radius-inner*inner);
      const inside=dx<0 && disc>0;
      const depth=(inside ? -b-Math.sqrt(disc) : -b+Math.sqrt(b*b-l*(radius*radius-outer*outer)))/l;
      const scale=f/depth;
      const foot=cy+1.64*scale, top=cy-2.15*scale;
      const shade=Math.round(183+Math.min(1,depth/13)*22+(inside?8:0));
      ctx.fillStyle='#d9d6d0';
      ctx.fillRect(x,0,1.15,Math.max(0,top));
      const wallPaint=ctx.createLinearGradient(0,top,0,foot);
      const stone=n=>'rgb('+(shade+n)+','+(shade+n-3)+','+(shade+n-9)+')';
      wallPaint.addColorStop(0,stone(-20));
      wallPaint.addColorStop(.23,stone(8));
      wallPaint.addColorStop(.61,stone(1));
      wallPaint.addColorStop(.93,stone(-12));
      wallPaint.addColorStop(1,stone(-30));
      ctx.fillStyle=wallPaint;
      ctx.fillRect(x,top,1.15,foot-top);
      const shadow=ctx.createLinearGradient(0,foot,0,foot+scale*.24);
      shadow.addColorStop(0,'#4918008c');
      shadow.addColorStop(.15,'#6d25004d');
      shadow.addColorStop(1,'#701d0000');
      ctx.fillStyle=shadow;
      ctx.fillRect(x,foot,1.15,scale*.24);
    }
  }
  function render() {
    const z=zoom*zoom*(3-2*zoom);
    const face=focus?.side||1;
    const distance=Math.min(2.94,f*printHeight/Math.min(.54*height,.71*width/(focus?.ratio||1)));
    const radius=mid+face*(1.6-distance)*z;
    // Track the selected print while walking up to it, then face the wall.
    const rFocus=face>0?outer:inner;
    const gap=focusTravel-travel;
    const aim=shifting ? face*Math.PI/2 : Math.atan2(rFocus*Math.cos(gap)-radius,rFocus*Math.sin(gap));
    const yaw=baseYaw+(aim-baseYaw)*Math.min(1,z*2.2);
    const centerY=cy+height*.025*z;
    paintRoom(radius,yaw);
    const si=Math.sin(yaw),co=Math.cos(yaw);
    const unit=printHeight/900;
    for(const print of prints) {
      const {side,element,ratio} = print;
      const r=side<0?inner:outer;
      const start=.016-z*repeat/2;
      const a=wrap(print.angle-travel-start,repeat)+start;
      const ca=Math.cos(a),sa=Math.sin(a);
      const x=r*ca-radius, depth=r*sa;
      const dx=side*sa, dz=-side*ca;
      const vx=dx*co-dz*si, vz=dz*co+dx*si;
      const screenX=x*co-depth*si, screenZ=x*si+depth*co;
      const half=printHeight*ratio/2;
      const x0=screenX-half*vx, z0=screenZ-half*vz;
      const outside=screenZ<=0 || z0<=0 || screenZ+half*vz<=0 ||
        (side<0 && radius*ca<r) || Math.abs(screenX)*f>cx*screenZ+half*(f+cx)+30;
      element.hidden=outside;
      if(outside)continue;
      const k=unit/z0;
      element.style.transform='matrix3d('+[
        k*(f*vx+cx*vz), k*centerY*vz, 0, k*vz,
        0,k*f,0,0, 0,0,1,0,
        cx+f*x0/z0, centerY-f*printHeight*.5/z0,0,1
      ].join(',')+')';
      element.tabIndex=(focus && focus!==print)?-1:0;
    }
  }

  let focusTravel=0, focusStart=0, shifting=false;
  function select(print) {
    if (focus && zoom<.99 && !reduced.matches) return;
    if (focus && zoom>.99) {
      if (print.side!==focus.side) return;
      focusTravel+=wrap(print.angle-focusTravel+repeat/2,repeat)-repeat/2;
      shifting=true;
    } else {
      focusStart=travel;
      focusTravel=travel+wrap(print.angle-travel-.016,repeat)+.016;
    }
    focus=print;
    returning=false;
    back.hidden=false;
    hint.textContent='Select again to enlarge';
    schedule();
  }
  function leave() {
    if (!focus)return;
    returning=true;
    shifting=false;
    focusStart=scrollPos+offset;
    if (zoom===1) focusTravel=travel;
    back.hidden=true;
    hint.textContent='Scroll or drag to explore';
    schedule();
  }
  function move(dir) {
    if (focus && !returning) {
      const row=prints.filter(p=>p.side===focus.side);
      select(row[wrap(row.indexOf(focus)-dir*focus.side,row.length)]);
    } else {
      offset+=dir*step;
      schedule();
    }
  }
  function updateScroll() {
    const box=walk.getBoundingClientRect();
    const t=clamp(-box.top/Math.max(1,box.height-height));
    const next=reduced.matches?0:t*repeat;
    if(focus && Math.abs(next-scrollPos)>.0001)leave();
    scrollPos=next;
    if(returning)focusStart=scrollPos+offset;
    active=box.top<innerHeight && box.bottom>0;
    if(active)schedule();
  }
  function schedule() {
    if(!frame)frame=requestAnimationFrame(animate);
  }
  function animate(now) {
    frame=0;
    const dt=Math.min(50,now-last||16);last=now;
    const dest=scrollPos+offset;
    let moving=false;
    if(focus && !shifting) {
      zoom=clamp(zoom+(returning?-1:1)*(reduced.matches?1:dt/850));
      const t=zoom*zoom*(3-2*zoom);
      travel=focusStart+(focusTravel-focusStart)*t;
      moving=zoom>0 && zoom<1;
      if(!zoom && returning){focus=null;returning=false;}
    } else {
      const target=focus?focusTravel:dest;
      travel+=(target-travel)*(drag||reduced.matches?1:1-Math.exp(-dt/115));
      moving=Math.abs(travel-target)>.00003;
      if(!moving)travel=target;
    }
    render();
    if(moving && active)schedule();
  }
  room.querySelector('.walk-prev').onclick=()=>move(-1);
  room.querySelector('.walk-next').onclick=()=>move(1);
  back.onclick=leave;
  room.addEventListener('dragstart',e=>e.preventDefault());
  room.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary || e.target.closest('.walk-tools,.walk-return'))return;
    drag={id:e.pointerId,x:e.clientX,initial:offset,moved:false};
  });
  room.addEventListener('pointermove',e=>{
    if (!drag || e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x;
    if(!drag.moved && Math.abs(dx)<6)return;
    drag.moved=true;
    room.setPointerCapture(e.pointerId);
    room.classList.add('dragging');
    if(focus)leave();
    offset=drag.initial+dx/width*step*4;
    if(returning)focusStart=scrollPos+offset;
    schedule();
  });
  function release(e) {
    if(!drag || e.pointerId!==drag.id)return;
    if(drag.moved)ignoreUntil=performance.now()+320;
    room.classList.remove('dragging');
    drag=null;
  }
  room.addEventListener('pointerup',release);
  room.addEventListener('pointercancel',release);
  room.addEventListener('click',e=>{
    if(!e.target.closest('button') && performance.now()>=ignoreUntil)leave();
  });
  document.addEventListener('keydown',e=>{
    if(!active || modal.open)return;
    if(e.key==='Escape'){leave();return;}
    if(!room.contains(e.target))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();move(e.key==='ArrowRight'?1:-1);
    }
  });
  window.addEventListener('scroll',updateScroll,{passive:true});
  reduced.addEventListener('change',updateScroll);
  new ResizeObserver(resize).observe(room);
  resize();
})();
