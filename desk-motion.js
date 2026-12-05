(() => {
  'use strict';
  const opening=document.getElementById('desk-opening');
  function firstVisit(){
    if(!['','#desk','#about'].includes(location.hash) || location.search ||
      (performance.getEntriesByType('navigation')[0]?.type||'navigate')!=='navigate')return false;
    try{
      if(localStorage.getItem('jzy.deskVisited') || DeskLibrary.visits().seen.length)return false;
      localStorage.setItem('jzy.deskVisited','1');
      if(document.referrer && new URL(document.referrer).origin===location.origin)return false;
      const saved=JSON.parse(localStorage.getItem('jzy.researchDesk.v1')||'{}');
      return !Object.values(saved?.records||{}).some(r=>r?.opened);
    }catch{return false;}
  }
  if(firstVisit() && matchMedia('(min-width:801px)').matches){
    const images=[...document.querySelectorAll('#desk-surface img')];
    const pending=new Set(images.filter(img=>!img.complete));
    if(pending.size){
      const listeners=new AbortController();
      const progress=opening.querySelector('progress');
      const percentage=opening.querySelector('output');
      function update(){
        progress.max=images.length;progress.value=images.length-pending.size;
        percentage.textContent=Math.round(100*progress.value/progress.max)+'%';
      }
      function finish(){
        clearTimeout(timer);listeners.abort();
        opening.hidden=true;
      }
      const timer=setTimeout(()=>{
        if(!pending.size){finish();return;}
        update();opening.hidden=false;
      },220);
      for(const img of pending){
        const settle=()=>{
          pending.delete(img);
          if(!pending.size)finish();else update();
        };
        img.addEventListener('load',settle,{signal:listeners.signal});
        img.addEventListener('error',settle,{signal:listeners.signal});
      }
      document.addEventListener('desk:route',e=>{if(e.detail!=='home')finish();},{signal:listeners.signal});
      addEventListener('pagehide',finish,{once:true,signal:listeners.signal});
    }
  }

  window.mountDeskPhotoWall=function(wall,{offset,selected,onScroll,onOpen}){
    const viewport=wall.querySelector('.wall-window'), track=wall.querySelector('.wall-track');
    const cards=[...track.querySelectorAll('.wall-print')];
    const arrows=[...wall.querySelectorAll('[data-wall-pan]')];
    const fine=matchMedia('(hover:hover) and (pointer:fine)');
    let drag=null, suppressClick=false, frozen=false, saveTimer=0, frame=0;
    const limit=()=>Math.max(0,viewport.scrollWidth-viewport.clientWidth);
    function bounds(){
      arrows[0].disabled=viewport.scrollLeft<=1;
      arrows[1].disabled=viewport.scrollLeft>=limit()-1;
    }
    function reveal(card,center=false){
      if(!card)return;
      const left=card.offsetLeft-viewport.scrollLeft;
      if(center)viewport.scrollLeft+=left+(card.offsetWidth-viewport.clientWidth)/2;
      else if(left<8)viewport.scrollLeft+=left-12;
      else if(left+card.offsetWidth>viewport.clientWidth-8)viewport.scrollLeft+=left+card.offsetWidth-viewport.clientWidth+12;
    }
    function select(index){
      const card=cards.find(b=>Number(b.dataset.wallPhoto)===index);
      cards.forEach(b=>b.setAttribute('aria-pressed',String(b===card)));
      return card;
    }
    const active=select(selected);
    if(Number.isFinite(offset))viewport.scrollLeft=offset;
    else reveal(active,true);
    bounds();
    const size=new ResizeObserver(bounds);size.observe(viewport);
    viewport.onscroll=()=>{
      bounds();clearTimeout(saveTimer);
      saveTimer=setTimeout(()=>{if(!frozen && wall.isConnected)onScroll(viewport.scrollLeft);},120);
    };
    for(const button of arrows)button.onclick=()=>{
      viewport.scrollLeft+=Number(button.dataset.wallPan)*Math.round(viewport.clientWidth*.68);
      bounds();
    };
    viewport.onpointerdown=e=>{
      if(frozen||!e.isPrimary||e.button!==0)return;
      suppressClick=false;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:viewport.scrollLeft,pan:false};
    };
    function relax(){
      cancelAnimationFrame(frame);frame=0;
      track.style.removeProperty('--drift-x');track.style.removeProperty('--drift-y');
    }
    viewport.onpointermove=e=>{
      if(frozen)return;
      if(drag && e.pointerId===drag.id){
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!drag.pan && Math.abs(dx)>=8 && Math.abs(dx)>Math.abs(dy)){
          suppressClick=drag.pan=true;viewport.classList.add('panning');relax();
          if(e.pointerType!=='touch')viewport.setPointerCapture(e.pointerId);
        }
        if(drag.pan && e.pointerType!=='touch')viewport.scrollLeft=drag.left-dx;
        return;
      }
      if(!fine.matches||document.body.classList.contains('reduced')||e.target.closest('button')||track.matches(':has(:focus-visible)'))return;
      const rect=viewport.getBoundingClientRect();
      const x=1-2*(e.clientX-rect.left)/rect.width, y=1-2*(e.clientY-rect.top)/rect.height;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        track.style.setProperty('--drift-x',Math.max(-1,Math.min(1,x)));
        track.style.setProperty('--drift-y',Math.max(-1,Math.min(1,y)));
      });
    };
    function release(e){
      if(!drag||drag.id!==e.pointerId)return;
      if(e.type==='pointerup' && Math.abs(e.clientX-drag.x)>=8 && Math.abs(e.clientX-drag.x)>Math.abs(e.clientY-drag.y))suppressClick=true;
      if(viewport.hasPointerCapture(e.pointerId))viewport.releasePointerCapture(e.pointerId);
      drag=null;viewport.classList.remove('panning');
    }
    viewport.onpointerup=viewport.onpointercancel=viewport.onlostpointercapture=release;
    viewport.onpointerleave=e=>{
      if(!viewport.hasPointerCapture(e.pointerId))release(e);
      if(!frozen)relax();
    };
    viewport.onclick=e=>{
      const card=e.target.closest('[data-wall-photo]');
      if(suppressClick && e.detail){e.preventDefault();suppressClick=false;return;}
      if(!frozen && card)onOpen(Number(card.dataset.wallPhoto),card);
    };
    viewport.onkeydown=e=>{
      const card=e.target.closest('[data-wall-photo]');
      if(!card||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const i=cards.indexOf(card);
      const next=cards[e.key==='Home'?0:e.key==='End'?cards.length-1:Math.max(0,Math.min(cards.length-1,i+(e.key==='ArrowLeft'?-1:1)))];
      next.focus({preventScroll:true});reveal(next);
    };
    viewport.onfocusin=e=>{if(!frozen && e.target.matches(':focus-visible'))reveal(e.target);};
    return {
      get offset(){return viewport.scrollLeft;},
      freeze(){frozen=true;clearTimeout(saveTimer);viewport.classList.add('frozen');},
      resume(index,changed){
        const card=select(index);
        card?.focus({preventScroll:true});frozen=false;viewport.classList.remove('frozen');
        if(changed)reveal(card);
        bounds();
      },
      destroy(){size.disconnect();clearTimeout(saveTimer);cancelAnimationFrame(frame);}
    };
  };
})();
