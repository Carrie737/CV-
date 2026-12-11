(() => {
  'use strict';
  const stage=document.querySelector('[data-art-stage]');
  const poster=stage?.querySelector(':scope > img:not([data-art-decoration])');
  const model=stage?.querySelector(':scope > canvas');
  const toggle=document.getElementById('home-lens-toggle');
  if(!stage || !poster || !model || !toggle)return;
  const openLabel=toggle.textContent;

  const lens=document.createElement('div');
  lens.className='home-art-lens';
  lens.setAttribute('aria-hidden','true');
  const glass=document.createElement('canvas');
  const brush=glass.getContext('2d');
  if(!brush)return;
  lens.append(glass);
  stage.append(lens);

  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const guide=document.createElement('p');
  guide.id='home-lens-guide';guide.hidden=true;
  guide.textContent='轻点画面选择位置，也可以在按钮上用方向键移动镜片。';
  const toolbar=toggle.closest('.art-caption,.gesture');
  if(toolbar.matches('.gesture'))toolbar.append(guide);
  else toolbar.after(guide);
  toggle.hidden=false;
  toggle.setAttribute('aria-describedby',guide.id);

  // A WebGL drawing buffer is only reliably readable within its render callback.
  // Keep one bounded snapshot while inspecting, so pointer moves need no 3D render.
  const snapshot=document.createElement('canvas');
  const copy=snapshot.getContext('2d');
  let cached=false, waiting=false, inspecting=false, pinned=false, raf=0;
  let x=.5, y=.5, size=0, pointer=null;
  const zoom=2;
  const clamp=(n,low,high)=>Math.min(high,Math.max(low,n));

  function draw(){
    raf=0;
    if(!inspecting || document.hidden)return;
    const w=stage.clientWidth, h=stage.clientHeight;
    if(!w || !h)return;
    const rect=stage.getBoundingClientRect();
    if(pointer){
      x=clamp((pointer.x-rect.left)/rect.width,0,1);
      y=clamp((pointer.y-rect.top)/rect.height,0,1);
      pointer=null;
    }
    const cx=x*w, cy=y*h;
    const diameter=Math.min(170,Math.max(86,h*.47),w,h);
    if(size!==diameter || glass.width!==Math.round(diameter*Math.min(devicePixelRatio,2))){
      size=diameter;
      lens.style.width=lens.style.height=size+'px';
      glass.width=glass.height=Math.round(size*Math.min(devicePixelRatio,2));
    }
    const r=size/2;
    const left=clamp(cx-r,0,w-size),top=clamp(cy-r,0,h-size);
    lens.style.transform='translate3d('+left+'px,'+top+'px,0)';
    lens.style.setProperty('--paper-size',w*zoom+'px '+h*zoom+'px');
    lens.style.setProperty('--paper-position',(r-cx*zoom)+'px '+(r-cy*zoom)+'px');
    const dpr=glass.width/size;
    brush.setTransform(dpr,0,0,dpr,0,0);
    brush.clearRect(0,0,size,size);
    for(const image of stage.querySelectorAll('img[data-art-decoration]:not([hidden])')){
      if(!image.complete || !image.naturalWidth)continue;
      const box=image.getBoundingClientRect();
      if(!box.width || !box.height)continue;
      const scale=Math.min(box.width/image.naturalWidth,box.height/image.naturalHeight);
      const iw=image.naturalWidth*scale, ih=image.naturalHeight*scale;
      const ix=box.left-rect.left+(box.width-iw)/2, iy=box.top-rect.top+(box.height-ih)/2;
      brush.globalAlpha=Number(getComputedStyle(image).opacity);
      brush.drawImage(image,r+(ix-cx)*zoom,r+(iy-cy)*zoom,iw*zoom,ih*zoom);
    }
    brush.globalAlpha=1;
    let source,width,height;
    if(!model.hidden){
      if(!cached){
        if(!waiting){
          waiting=true;stage.dispatchEvent(new Event('home-art:request-frame'));
        }
        return;
      }
      source=snapshot;width=w;height=h;
    }else{
      if(!poster.complete || !poster.naturalWidth)return;
      const scale=Math.min(w/poster.naturalWidth,h/poster.naturalHeight);
      source=poster;width=poster.naturalWidth*scale;height=poster.naturalHeight*scale;
    }
    // The poster is letterboxed with object-fit:contain, the model fills the stage.
    brush.drawImage(source,r+((w-width)/2-cx)*zoom,r+((h-height)/2-cy)*zoom,width*zoom,height*zoom);
    lens.classList.add('is-visible');
  }
  function schedule(){
    if(inspecting && !raf)raf=requestAnimationFrame(draw);
  }
  function start(){
    if(!inspecting){
      lens.style.setProperty('--lens-paper',getComputedStyle(stage).backgroundImage);
      inspecting=true;
    }
    schedule();
  }
  function stop(){
    inspecting=false;pinned=false;waiting=false;cached=false;pointer=null;
    if(raf)cancelAnimationFrame(raf);
    raf=0;lens.classList.remove('is-visible');guide.hidden=true;
    toggle.textContent=openLabel;toggle.setAttribute('aria-pressed','false');
  }
  function point(event){
    pointer={x:event.clientX,y:event.clientY};
    start();
  }
  stage.addEventListener('home-art:frame',()=>{
    if(!inspecting || model.hidden || !copy || !model.width || !model.height)return;
    const ratio=Math.min(1,1200/model.width,1200/model.height);
    const width=Math.max(1,Math.round(model.width*ratio));
    const height=Math.max(1,Math.round(model.height*ratio));
    if(snapshot.width!==width || snapshot.height!==height){
      snapshot.width=width;snapshot.height=height;
    }
    copy.clearRect(0,0,width,height);
    copy.drawImage(model,0,0,width,height);
    cached=true;waiting=false;schedule();
  });
  stage.addEventListener('home-art:change',()=>{cached=false;waiting=false;schedule();});
  stage.addEventListener('load',schedule,true);
  function follow(event){
    if(!event.buttons && !stage.classList.contains('is-orbiting') && !pinned && event.pointerType!=='touch' && fine.matches &&
      !reduced.matches && document.documentElement.dataset.motion!=='off' && !document.body.classList.contains('reduced'))point(event);
  }
  stage.addEventListener('pointerenter',follow,{passive:true});
  stage.addEventListener('home-art:dragstart',stop);
  stage.addEventListener('pointermove',follow,{passive:true});
  stage.addEventListener('pointerleave',()=>{if(!pinned)stop();});
  stage.addEventListener('click',event=>{if(pinned)point(event);});
  toggle.addEventListener('click',()=>{
    if(pinned){stop();return;}
    x=.5;y=.5;pinned=true;
    toggle.textContent='收起放大镜';toggle.setAttribute('aria-pressed','true');guide.hidden=false;
    start();
  });
  toggle.addEventListener('keydown',event=>{
    if(!pinned || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
    event.preventDefault();
    if(event.key==='ArrowLeft')x=clamp(x-.07,0,1);
    if(event.key==='ArrowRight')x=clamp(x+.07,0,1);
    if(event.key==='ArrowUp')y=clamp(y-.07,0,1);
    if(event.key==='ArrowDown')y=clamp(y+.07,0,1);
    schedule();
  });
  document.addEventListener('keydown',event=>{if(inspecting && event.key==='Escape')stop();});
  new ResizeObserver(schedule).observe(stage);
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop();}).observe(stage);
  fine.addEventListener('change',stop);reduced.addEventListener('change',stop);
  document.addEventListener('cv:motion',stop);
  window.addEventListener('gallerymotion',stop);
  document.addEventListener('desk:route',event=>{if(event.detail!=='home')stop();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  addEventListener('pagehide',stop);
})();
