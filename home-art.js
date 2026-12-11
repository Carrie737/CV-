(() => {
  'use strict';
  const works=window.homeArtCollection;
  if(!works?.length)return;
  const stage=document.querySelector('[data-art-stage]');
  const poster=document.querySelector('#home-art-poster');
  const canvas=document.querySelector('#home-art-canvas');
  const picker=document.querySelector('#art-picker');
  const mode=document.querySelector('#art-mode');
  const status=document.querySelector('#art-status');
  let selected=works[0], viewer=null, generation=0, inView=false;
  let onDesk=document.body.classList.contains('exploring') && !document.querySelector('#desk-home').hidden;
  let phase='poster';
  const decorations=[...stage.querySelectorAll('[data-art-decoration]')];
  for(const image of decorations){
    const work=works.find(item=>item.id===image.dataset.artDecoration);
    if(work)image.src=work.poster;
  }
  const active=()=>onDesk && inView && !document.hidden;
  const change=()=>stage.dispatchEvent(new Event('home-art:change'));
  function display(value){
    phase=value;
    stage.dataset.artPhase=value;
    canvas.hidden=value!=='model';poster.hidden=value==='model';
    canvas.setAttribute('aria-label',selected.name+'，可旋转的三维模型');
    const hint=document.getElementById('art-orbit-hint');
    hint.hidden=value!=='model';
    mode.hidden=!selected.model || location.protocol==='file:';
    mode.textContent=value==='model'?'看原画':'看立体版';
    mode.setAttribute('aria-busy',String(value==='loading'));
    mode.setAttribute('aria-disabled',String(value==='loading'));
    status.textContent=value==='error'?'暂时无法打开立体版':value==='loading'?'正在加载立体版…':'';
    change();
  }
  async function showModel(){
    if(!onDesk || !selected.model || phase==='loading' || phase==='model')return;
    const ticket=++generation, work=selected;
    display('loading');
    try{
      const {createHomeArtViewer}=await import('./home-art-viewer.js');
      if(ticket!==generation)return;
      if(!viewer)viewer=createHomeArtViewer(canvas,{
        onFrame:()=>stage.dispatchEvent(new Event('home-art:frame')),
        onError:(error,item)=>{
          if(item!==selected || phase==='poster')return;
          console.warn('无法加载立体画稿',item.model,error);
          display('error');
        }
      });
      viewer.setActive(active());
      const ready=await viewer.show(work);
      if(ticket!==generation)return;
      display(ready?'model':'error');
      if(ready)viewer.requestFrame();
    }catch(error){
      if(ticket!==generation)return;
      console.warn('无法打开三维展台',work.model,error);
      display('error');
    }
  }
  function select(work){
    ++generation;viewer?.setActive(false);
    if(phase==='loading'){viewer?.dispose();viewer=null;}
    selected=work;
    for(const image of decorations)image.hidden=work!==works[0] || !image.hasAttribute('src');
    if(poster.getAttribute('src')!==work.poster)poster.src=work.poster;
    poster.alt=work.name;poster.width=work.width;poster.height=work.height;
    document.getElementById('art-name').textContent=work.name;
    for(const tab of picker.children)tab.setAttribute('aria-pressed',String(tab.dataset.work===work.id));
    display('poster');
  }
  for(const work of works){
    const b=document.createElement('button');b.type='button';b.dataset.work=work.id;
    b.setAttribute('aria-label',work.name);
    const img=document.createElement('img');img.src=work.poster;img.alt='';img.width=25;img.height=30;
    b.append(img,document.createTextNode(work.shortName||work.name));picker.append(b);
    b.onclick=()=>{
      if(work===selected)return;
      select(work);
    };
  }
  mode.onclick=event=>{
    if(event.detail>1 || phase==='loading')return;
    if(phase==='model'){viewer.setActive(false);display('poster');}
    else showModel();
  };
  stage.addEventListener('home-art:request-frame',()=>{if(phase==='model' && active())viewer?.requestFrame();});
  function refresh(){
    viewer?.setActive(active() && ['loading','model'].includes(phase));
  }
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh();}).observe(stage);
  function release(){
    ++generation;viewer?.dispose();viewer=null;display('poster');
  }
  document.addEventListener('desk:route',e=>{onDesk=e.detail==='home';if(onDesk)refresh();else release();});
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pagehide',release);
  window.addEventListener('pageshow',refresh);
  select(selected);
})();
