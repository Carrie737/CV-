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
  let phase='poster', preferModel=true;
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
    hint.hidden=value!=='model' && value!=='error';
    hint.textContent=value==='error'?'三维模型暂未载入，当前显示原画。':'拖动旋转 · 方向键微调';
    mode.textContent={poster:'查看立体',loading:'加载中…',model:'看原画',error:'重试立体'}[value];
    mode.setAttribute('aria-busy',String(value==='loading'));
    status.textContent=value==='error'?'立体版本暂时无法显示，可继续查看原画。':selected.name+' · '+({poster:'原画',loading:'正在加载三维模型',model:'三维模型已就绪'}[value]);
    change();
  }
  async function showModel(){
    if(!onDesk || phase==='loading' || phase==='model')return;
    const ticket=++generation, work=selected;
    display('loading');
    try{
      const {createHomeArtViewer}=await import('./home-art-viewer.js');
      if(ticket!==generation)return;
      if(!viewer)viewer=createHomeArtViewer(canvas,{
        onFrame:()=>stage.dispatchEvent(new Event('home-art:frame')),
        onError:(_error,item)=>{if(item===selected && phase!=='poster')display('error');}
      });
      viewer.setActive(active());
      const ready=await viewer.show(work);
      if(ticket!==generation)return;
      display(ready?'model':'error');
      if(ready)viewer.requestFrame();
    }catch{if(ticket===generation)display('error');}
  }
  function select(work){
    ++generation;viewer?.setActive(false);
    if(phase==='loading'){viewer?.dispose();viewer=null;}
    selected=work;
    for(const image of decorations)image.hidden=work!==works[0] || !image.hasAttribute('src');
    poster.src=work.poster;poster.alt=work.name;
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
      refresh();
    };
  }
  mode.hidden=location.protocol==='file:';
  mode.onclick=()=>{
    if(phase==='model'){preferModel=false;viewer.setActive(false);display('poster');}
    else {preferModel=true;showModel();}
  };
  stage.addEventListener('home-art:request-frame',()=>{if(phase==='model' && active())viewer?.requestFrame();});
  function refresh(){
    viewer?.setActive(active() && ['loading','model'].includes(phase));
    if(active() && preferModel && phase==='poster' && !navigator.connection?.saveData && location.protocol!=='file:')showModel();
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
