(() => {
  const items = window.stillroomCollection;
  const cards = document.querySelector('#cards');
  const stage = document.querySelector('#sculpture');
  const canvas = document.querySelector('#model');
  const poster = document.querySelector('#poster');
  const hint = document.querySelector('#gesture span');
  const motion = document.querySelector('#motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const embedded=document.documentElement.classList.contains('embedded-study');
  const action=document.getElementById('relief-action');
  const focusButton=document.getElementById('art-focus');
  let active=-1, renderer=null, request=0, phase='poster', visible=false;
  let preferModel=embedded || !navigator.connection?.saveData;
  const number = n => String(n).padStart(2, '0');

  function setMotion(enabled) {
    document.documentElement.dataset.motion = enabled ? 'on' : 'off';
    motion.setAttribute('aria-pressed', String(enabled));
    window.dispatchEvent(new Event('gallerymotion'));
  }
  setMotion(!preference.matches);
  motion.onclick = () => setMotion(motion.getAttribute('aria-pressed') !== 'true');
  preference.addEventListener('change', () => setMotion(!preference.matches));

  for (const [index, item] of items.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'card';
    button.style.setProperty('--tint', item.tint);
    button.innerHTML = '<span class="swatch"><span class="card-code" aria-hidden="true"></span><img alt="" draggable="false"><span class="check" aria-hidden="true">✓</span></span><span class="caption"><strong></strong><em lang="en"></em></span>';
    button.querySelector('.card-code').textContent = number(index + 1);
    button.querySelector('img').src = item.poster;
    button.querySelector('strong').textContent = item.name;
    button.querySelector('em').textContent = item.english;
    button.setAttribute('aria-pressed', 'false');
    button.onclick = event => {
      select(index);
      if (!embedded) {
        const address = new URL(location.href);
        address.searchParams.set('item', index);
        history.replaceState(history.state, '', address);
      }
      if (event.detail && stage.getBoundingClientRect().bottom < 70) {
        stage.scrollIntoView({block: 'center'});
      }
    };
    cards.append(button);
  }

  function display(value) {
    phase=value;stage.dataset.artPhase=value;
    const showing=value==='model';
    canvas.hidden=!showing;poster.hidden=showing;
    stage.dispatchEvent(new Event('home-art:change'));
    action.disabled=value==='loading';
    action.textContent={model:'看手绘',poster:'查看立体',loading:'正在载入',error:'重试立体'}[value];
    hint.textContent={model:'拖动旋转 · 方向键微调',poster:'',loading:'',error:'模型暂未载入，当前显示手绘图。'}[value];
    focusButton.hidden=!showing;
    if(!showing){stage.classList.remove('is-focused');focusButton.setAttribute('aria-pressed','false');focusButton.textContent='放大';}
    if(embedded && (showing || value==='error'))parent.postMessage(showing?'study-model-ready':'study-model-failed',location.origin);
  }
  focusButton.onclick=()=>{
    const on=stage.classList.toggle('is-focused');
    focusButton.setAttribute('aria-pressed',String(on));focusButton.textContent=on?'还原':'放大';
    renderer?.requestFrame();
  };
  async function showModel() {
    if(phase==='loading' || phase==='model')return;
    const item=items[active], ticket=++request;
    display('loading');
    try{
      const shared=window.homeArtCollection?.find(work=>work.id===item.id);
      const work=shared?{...shared,model:new URL(shared.model,new URL('../',document.baseURI)).href}:item;
      if(!work.model || location.protocol==='file:')throw Error('Missing model');
      const {createHomeArtViewer}=await import('../home-art-viewer.js');
      if(ticket!==request)return;
      if(!renderer)renderer=createHomeArtViewer(canvas,{
        onFrame:()=>stage.dispatchEvent(new Event('home-art:frame')),
        onError:(_error,failed)=>{if(failed?.id===items[active].id && phase!=='poster')display('error');}
      });
      renderer.setActive(visible && !document.hidden);
      const ready=await renderer.show(work);
      if(ticket!==request)return;
      display(ready?'model':'error');
      if(ready)renderer.requestFrame();
    }catch{
      if(ticket===request)display('error');
    }
  }
  function refresh() {
    const activeStage=visible && !document.hidden;
    renderer?.setActive(activeStage && (phase==='model'||phase==='loading'));
    if(activeStage && phase==='poster' && preferModel && location.protocol!=='file:')showModel();
  }
  action.hidden=location.protocol==='file:';
  action.onclick=()=>{
    if(phase==='model'){preferModel=false;renderer.setActive(false);display('poster');}
    else{preferModel=true;showModel();}
  };
  function select(index) {
    if(active===index)return;
    ++request;active=index;
    const item=items[index];
    Array.from(cards.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    document.querySelector('#object-name').textContent=item.name;
    document.querySelector('#object-en').textContent=item.english;
    document.querySelector('#object-id').textContent='OBJECT '+number(index+1)+' / '+number(items.length);
    poster.src=item.poster;poster.alt=item.name+'的手绘图';
    canvas.setAttribute('aria-label',item.name+'，可旋转的三维模型');
    display('poster');refresh();
  }
  document.querySelector('#total').textContent=number(items.length)+' 件藏品';
  stage.addEventListener('home-art:request-frame',()=>renderer?.requestFrame());
  const initial=Number(new URLSearchParams(location.search).get('item'));
  select(Number.isInteger(initial) && items[initial]?initial:0);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();}).observe(stage);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pagehide',()=>{++request;renderer?.dispose();renderer=null;display('poster');});
  window.addEventListener('pageshow',refresh);
})();
