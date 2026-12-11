(() => {
  'use strict';
  const surface=document.getElementById('desk-surface');
  const directory=document.getElementById('desk-directory');
  const reading=directory.closest('.desk-reading');
  const objects=new Map([...surface.querySelectorAll('[data-object]:not([hidden])')].map(a=>[a.dataset.object,a]));
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let onDesk=!document.getElementById('desk-home').hidden && document.body.classList.contains('exploring');
  let inView=false, overReading=false, hover=null, focus=null, linked=null, nearby=null, frame=0, point=null;

  function link(id,value){
    objects.get(id)?.classList.toggle('linked',value);
    document.getElementById('entry-'+id)?.classList.toggle('linked',value);
  }
  function resetDrift(){
    cancelAnimationFrame(frame);frame=0;
    if(nearby){
      nearby.style.removeProperty('--object-x');nearby.style.removeProperty('--object-y');
      nearby=null;
    }
  }
  function update(){
    const active=onDesk && inView && !document.hidden;
    const moving=active && fine.matches && !reduced.matches && !document.body.classList.contains('reduced');
    if(!moving || overReading)resetDrift();
    const selected=onDesk?((fine.matches && hover) || nearby?.dataset.object || focus):null;
    if(selected!==linked){link(linked,false);link(selected,true);linked=selected;}
    surface.toggleAttribute('data-moving',moving);
    surface.toggleAttribute('data-quiet',Boolean(overReading || selected));
  }
  function draw(){
    frame=0;
    let nearest=null, distance=100, cx=0, cy=0;
    for(const object of objects.values()){
      const box=object.getBoundingClientRect();
      const dx=Math.max(box.left-point.x,point.x-box.right,0);
      const dy=Math.max(box.top-point.y,point.y-box.bottom,0);
      const d=Math.hypot(dx,dy);
      if(d<distance || (d===0 && object.dataset.object===hover)){nearest=object;distance=d;cx=(box.left+box.right)/2;cy=(box.top+box.bottom)/2;}
    }
    if(nearby!==nearest)resetDrift();
    if(!nearest){update();return;}
    nearby=nearest;
    const dx=point.x-cx, dy=point.y-cy, scale=2.7*(1-distance/100)/(Math.hypot(dx,dy)||1);
    nearest.style.setProperty('--object-x',(dx*scale).toFixed(2)+'px');
    nearest.style.setProperty('--object-y',(dy*scale).toFixed(2)+'px');
    update();
  }
  const desk=document.getElementById('desk-home');
  function moduleAt(node){return node?.closest?.('[data-enter]')?.dataset.enter||null;}
  desk.addEventListener('pointerover',e=>{
    if(!fine.matches || e.pointerType==='touch')return;
    hover=moduleAt(e.target);overReading=reading.contains(e.target);update();
  });
  desk.addEventListener('pointerout',e=>{
    if(!fine.matches || e.pointerType==='touch')return;
    hover=moduleAt(e.relatedTarget);overReading=reading.contains(e.relatedTarget);update();
  });
  desk.addEventListener('focusin',e=>{resetDrift();focus=moduleAt(e.target);hover=null;update();});
  desk.addEventListener('focusout',e=>{focus=moduleAt(e.relatedTarget);update();});
  surface.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch' || !surface.hasAttribute('data-moving'))return;
    point={x:e.clientX,y:e.clientY};
    if(!frame)frame=requestAnimationFrame(draw);
  },{passive:true});
  surface.addEventListener('pointerleave',()=>{resetDrift();update();});
  document.addEventListener('desk:route',e=>{
    onDesk=e.detail==='home';focus=null;hover=null;overReading=false;update();
  });
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;update();}).observe(surface);
  for(const query of [fine,reduced])query.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  document.addEventListener('cv:motion',update);
  addEventListener('resize',()=>{resetDrift();update();},{passive:true});
})();
