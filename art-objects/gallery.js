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
  const limit=12*Math.PI/180;
  const constrain=n=>Math.max(-limit,Math.min(limit,n));
  let active = -1;
  let renderer,viewerPromise;
  let request = 0;
  let angle = 0;
  let drag;
  let suppressClick = false;
  const number = n => String(n).padStart(2, '0');

  function setMotion(enabled) {
    document.documentElement.dataset.motion = enabled ? 'on' : 'off';
    motion.setAttribute('aria-pressed', String(enabled));
    renderer?.setMotion(enabled);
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
      if (event.detail && stage.getBoundingClientRect().bottom < 70) {
        stage.scrollIntoView({block: 'center'});
      }
    };
    cards.append(button);
  }

  function focusState(focused) {
    stage.setAttribute('aria-pressed', String(focused));
    stage.setAttribute('aria-label', items[active].name + (canvas.hidden?'，看它动起来':focused ? '，取消聚焦' : '，点击聚焦'));
  }
  stage.onclick = () => {
    if(canvas.hidden){if(!action.disabled)showModel();return;}
    if (!suppressClick) focusState(stage.getAttribute('aria-pressed') !== 'true');
    suppressClick = false;
  };
  stage.onkeydown = event => {
    if (!['ArrowLeft','ArrowRight','Home'].includes(event.key) || canvas.hidden) return;
    event.preventDefault();
    angle = event.key === 'Home' ? 0 : constrain(angle + (event.key === 'ArrowLeft' ? -.08 : .08));
    renderer.setEngaged(true);
    renderer.rotate(angle);
  };
  stage.onpointerdown = event => {
    suppressClick = false;
    if (event.button !== 0 || canvas.hidden || !event.isPrimary) return;
    drag = {x: event.clientX, angle, id: event.pointerId};
    stage.setPointerCapture(event.pointerId);
  };
  stage.onpointermove = event => {
    if (!renderer || canvas.hidden) return;
    if (drag && drag.id === event.pointerId) {
      const dx = event.clientX - drag.x;
      if (Math.abs(dx) > 4) suppressClick = true;
      angle = constrain(drag.angle + dx * .004);
      renderer.rotate(angle);
    } else if (!drag && event.pointerType === 'mouse' && motion.getAttribute('aria-pressed') === 'true') {
      const rect = stage.getBoundingClientRect();
      renderer.setEngaged(true);
      renderer.rotate(constrain(((event.clientX - rect.left) / rect.width - .5) * 2 * limit));
    }
  };
  function rest(){angle=0;renderer?.rest();}
  stage.onpointerleave = () => { if (!drag)rest(); };
  stage.onblur=rest;
  window.addEventListener('blur',rest);
  if(embedded)window.addEventListener('message',e=>{if(e.source===parent && e.origin===location.origin && e.data==='relief-rest')rest();});
  stage.onlostpointercapture = () => {drag=null;if(!stage.matches(':hover'))rest();};
  stage.onpointerenter=()=>renderer?.setEngaged(!canvas.hidden);
  const report=message=>{if(embedded)parent.postMessage(message,location.origin);};
  action.onclick=()=>canvas.hidden?showModel():showPoster();
  function showPoster(){
    ++request;rest();poster.hidden=false;canvas.hidden=true;
    action.disabled=false;action.textContent='看它动起来';hint.textContent='';
    focusState(false);
  }
  function showFallback(){
    showPoster();action.textContent='再试一次';hint.textContent='静态预览 · 仍可查看手绘';
    report('relief-static');
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();if(!canvas.hidden||action.disabled)showFallback();
  });

  async function showModel() {
    const ticket = ++request;
    const item = items[active];
    poster.hidden = false;
    canvas.hidden = true;
    action.disabled=true;action.textContent='正在展开';hint.textContent='';
    try {
      if(location.protocol==='file:')throw Error('Static preview');
      if(!viewerPromise)viewerPromise=import('./viewer.js').then(({createViewer})=>createViewer(canvas,stage));
      renderer=await viewerPromise;
      if(ticket!==request)return;
      renderer.setMotion(motion.getAttribute('aria-pressed')==='true');
      const ready = await renderer.load(item.model);
      if (ticket !== request)return;
      if(!ready)throw Error('Static preview');
      renderer.rotate(angle);
      canvas.hidden = false;
      poster.hidden = true;
      focusState(false);
      renderer.setEngaged(stage.matches(':hover,:focus-visible'));
      action.disabled=false;action.textContent='看手绘';
      hint.textContent = '轻转作品 · 移开回正';
      report('relief-ready');
    } catch {
      if (ticket === request){
        if(!renderer)viewerPromise=null;
        showFallback();
      }
    }
  }
  function select(index) {
    if (active === index) return;
    active = index;
    const item = items[index];
    Array.from(cards.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    document.querySelector('#object-name').textContent = item.name;
    document.querySelector('#object-en').textContent = item.english;
    document.querySelector('#object-id').textContent = 'OBJECT ' + number(index + 1) + ' / ' + number(items.length);
    poster.src = item.poster;
    angle = 0;
    drag = null;
    showPoster();
  }
  document.querySelector('#total').textContent = number(items.length) + ' 件藏品';
  const requestedItem = Number(new URLSearchParams(location.search).get('item'));
  select(Number.isInteger(requestedItem) && items[requestedItem] ? requestedItem : 0);
  if(embedded)showModel();
})();
