(() => {
  'use strict';
  const $ = (s, el=document) => el.querySelector(s);
  const all = (s, el=document) => [...el.querySelectorAll(s)];
  const root=$('#research-desk'), home=$('#desk-home'), panel=$('#desk-module'), dialog=$('#life-album');
  const titleBeforeDesk=document.title;
  const {modules:materials,ids}=DeskLibrary;
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const first=id=>Object.keys(materials[id].steps)[0];
  const validId=id=>typeof id==='string' && own(materials,id);
  const url=(id,step)=>'#desk/'+id+'/'+step;
  const sources=Object.fromEntries(['research','projects','platform-design','platform-model','education','experience','contact'].map(id=>[id,document.getElementById(id).cloneNode(true)]));
  const objects=window.stillroomCollection;
  const photos=window.lifePhotos;
  const overviewPhoto=photos.find(photo=>photo.key==='exhibition');
  $('#overview-photo').dataset.snapshot=overviewPhoto.index;
  $('#overview-photo').setAttribute('aria-label','放大生活照：'+overviewPhoto.name);
  const card=id=>document.getElementById('entry-'+id);
  const directory=$('#desk-directory');
  for(const group of new Set(ids.map(id=>materials[id].group))){
    const section=document.createElement('section');
    const heading=document.createElement('h3');heading.textContent=group;section.append(heading);
    for(const id of ids.filter(id=>materials[id].group===group)){
      const a=document.createElement('a');a.id='entry-'+id;a.dataset.enter=id;a.href=materials[id].href;
      const name=document.createElement('span');name.className='entry-name';name.textContent=materials[id].name;
      const status=document.createElement('small');status.className='entry-status';
      const arrow=document.createElement('i');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';
      a.append(name,status,arrow);section.append(a);
    }
    directory.append(section);
  }
  for(const object of all('[data-object]')){
    const m=materials[object.dataset.object];
    if(!m){object.hidden=true;continue;}
    object.dataset.enter=m.id;object.href=m.href;object.setAttribute('aria-label',m.name);
    const tag=document.createElement('span');tag.className='object-tag';tag.textContent=m.name;object.append(tag);
  }
  const key='jzy.researchDesk.v1';
  let storageOK=true, state, current=null, requested=0, loader=null, acceptedURL='', historyBusy=false;
  let lastAdvance=0, notice='';
  const readNav=()=>history.state?.deskNav || {};
  function saveNav(patch){
    history.replaceState({...history.state,deskNav:{...readNav(),...patch}},'');
  }
  function readState(){
    let raw={};
    try { raw=JSON.parse(localStorage.getItem(key)||'{}') || {}; }
    catch(e){ if(e.name!=='SyntaxError'){storageOK=false;raw=history.state?.deskMemory||{};} }
    const records={};
    for(const id of ids){
      const old=raw.records?.[id] || {};
      const choices={};
      for(const [k,v] of Object.entries(old.choices||{})) if(['house','lens','year','user','school','job','photo','object','format'].includes(k)&&Number.isInteger(v)&&v>=0&&v<5) choices[k]=v;
      const step=own(materials[id].steps,old.step)?old.step:first(id);
      records[id]={step,choices,opened:old.opened===true||old.done===true,done:old.done===true,y:Number.isFinite(old.y)&&old.step===step?Math.max(0,old.y):0};
      if(id==='photos' && Number.isFinite(old.wallX))records[id].wallX=Math.max(0,old.wallX);
    }
    return {records,last:validId(raw.last)?raw.last:null};
  }
  state=readState();
  function save(){
    try{localStorage.setItem(key,JSON.stringify(state));}catch{storageOK=false;history.replaceState({...history.state,deskMemory:state},'');}
    $('#desk-storage-note').hidden=storageOK;
  }
  const startStep=id=>state.records[id].step;
  function announce(message){ $('#desk-announcement').textContent=message; }
  function readingAction(visits){
    const steps=Object.keys(materials.platform.steps);
    const step=steps.find(key=>!visits.platformSteps.includes(key));
    if(step){
      const label=visits.platformSteps.length
        ? '接着看：'+materials.platform.steps[step]+'（'+(steps.indexOf(step)+1)+'/'+steps.length+'）'
        : '看「艺」拍即合项目';
      return {id:'platform',href:url('platform',step),label};
    }
    const id=visits.last==='platform' || !visits.seen.includes('catalogue')?'catalogue':DeskLibrary.recommend(visits);
    if(!id)return {href:$('#desk-cv').href,label:'查看完整履历'};
    return {id,href:materials[id].href,label:'看'+materials[id].name};
  }
  function overview(){
    const visits=DeskLibrary.visits(), action=readingAction(visits), next=action.id;
    const countText='已浏览 '+visits.seen.length+' / '+ids.length;
    $('#desk-count').textContent=countText;
    directory.querySelector('.entry-next')?.remove();
    for(const id of ids){
      const item=card(id), recent=id===visits.last;
      const href=materials[id].href.startsWith('#') && id!=='platform'?url(id,startStep(id)):materials[id].href;
      item.href=href;
      const object=document.getElementById('object-'+id);
      if(object)object.href=href;
      item.dataset.status=recent?'recent':visits.seen.includes(id)?'seen':id===next?'next':'new';
      const status=recent?'↶ 刚看过':visits.seen.includes(id)?'✓ 已浏览':id===next?'→ 建议下一项':'';
      $('.entry-status',item).textContent=[status,id==='catalogue' && next==='platform'?'相关材料':''].filter(Boolean).join(' · ');
      if(recent && next){
        const note=document.createElement('p');note.className='entry-next';
        note.textContent=next==='platform'?action.label:'接下来看：'+materials[next].name;
        item.after(note);
      }
    }
    const primary=$('#desk-recommend');
    primary.href=action.href;
    if(next)primary.dataset.enter=next;else delete primary.dataset.enter;
    primary.textContent=action.label;
    return countText+'。'+primary.textContent;
  }
  function position(focus,y=0){
    const target=document.getElementById(focus) || (home.hidden?$('h1',panel):$('h1',home));
    target?.focus({preventScroll:true});
    window.scrollTo({top:Math.max(0,Number(y)||0),behavior:'instant'});
  }
  function captureOrigin(button){
    return {focus:button.id,y:scrollY,sceneY:$('#profile').scrollTop,reading:document.body.classList.contains('reading')};
  }
  function restoreOrigin(origin){
    if(!origin)return;
    const address=location.href, target=document.getElementById(origin.focus);
    target?.focus({preventScroll:true});
    const restoreScroll=()=>{
      if(address!==location.href||dialog.open||![target,document.body].includes(document.activeElement))return;
      position(origin.focus,origin.y);
      if(origin.kind==='cv')$('#profile').scrollTop=origin.sceneY||0;
    };
    restoreScroll();
    requestAnimationFrame(()=>{
      if(address!==location.href||dialog.open)return;
      if(origin.kind==='cv' && document.body.classList.contains('reading')!==origin.reading){
        $('#read').click();requestAnimationFrame(restoreScroll);
      }else restoreScroll();
    });
  }
  function remember(){
    if(!current || current.type==='cv' || acceptedURL!==location.href || historyBusy || dialog.open) return;
    const y=window.scrollY;
    const wallPosition=wall?{wallX:wall.offset}:{};
    if(wall)state.records.photos.wallX=wall.offset;
    saveNav({y,focus:document.activeElement?.id||'',...wallPosition});
    if(current.id && current.ready){state.records[current.id].y=y;save();}
  }
  function readRoute(){
    normalizeDeskAddress();
    if(!isResearchDeskAddress()) return {type:'cv'};
    const [,id,rawStep]=location.hash.split('/');
    if(id==='more')return {type:'more'};
    if(!id)return {type:'home'};
    if(!validId(id)){notice='这份材料已移出目录，已回到研究桌。';return {type:'home',canonical:'#desk'};}
    if(!first(id))return {type:'standalone',href:materials[id].href};
    const legacy={catalogue:{records:['samples','lens',0],fees:['samples','lens',1]},morisot:{market:['sales','year',1]},platform:{database:['users','user',0],artists:['users','user',1]}};
    const alias=legacy[id] && own(legacy[id],rawStep)?legacy[id][rawStep]:null;
    if(alias)state.records[id].choices[alias[1]]=alias[2];
    const step=alias?alias[0]:!rawStep?startStep(id):own(materials[id].steps,rawStep)?rawStep:first(id);
    return {type:'material',id,step,canonical:rawStep!==step?url(id,step):null};
  }
  function loadContent(){
    if(window.renderDeskMaterial)return Promise.resolve();
    if(!loader)loader=new Promise((resolve,reject)=>{
      const s=document.createElement('script');s.src='desk-materials.js';
      s.onload=()=>{loader=null;s.remove();window.renderDeskMaterial?resolve():reject(Error('Missing renderer'));};
      s.onerror=()=>{loader=null;s.remove();reject(Error('Cannot load material'));};
      document.head.append(s);
    });
    return loader;
  }
  function materialContent(r){
    return window.renderDeskMaterial({...r,choices:state.records[r.id].choices,sources,photos,objects});
  }
  function materialMarkup(r){
    const m=materials[r.id], keys=Object.keys(m.steps), i=keys.indexOf(r.step), last=i===keys.length-1;
    const title=m.steps[r.step], content=materialContent(r);
    return '<nav class="desk-crumbs" aria-label="面包屑"><a href="#desk" data-home>研究桌</a> ／ '+m.name+' ／ <span aria-current="page">'+title+'</span></nav>'+
      '<div class="module-head"><div><p class="desk-kicker">'+m.name+' · 第 '+(i+1)+'/'+keys.length+' 步</p><h1 tabindex="-1">'+title+'</h1></div><a href="#desk" data-home>返回研究桌</a></div>'+
      '<nav class="step-tabs" aria-label="材料步骤">'+keys.map((k,j)=>'<a href="'+url(r.id,k)+'" data-step-link="'+k+'" '+(k===r.step?'aria-current="step"':'')+'><small>'+String(j+1).padStart(2,'0')+'</small>'+m.steps[k]+(k===r.step?'<span>正在看</span>':'')+'</a>').join('')+'</nav>'+
      '<div class="desk-leaf">'+content+'</div><div class="step-actions">'+(i?'<a href="'+url(r.id,keys[i-1])+'" data-step-link="'+keys[i-1]+'">上一步：'+m.steps[keys[i-1]]+'</a>':'<a data-home href="#desk">返回研究桌</a>')+
      (last?'<button class="desk-primary" data-finish>'+ '返回研究桌'+'</button>':'<button class="desk-primary" data-advance="'+keys[i+1]+'">下一步：'+m.steps[keys[i+1]]+'</button>')+'</div>';
  }
  function moreMarkup(){
    const contact=sources.contact,sections=[
      ['校园经历',$('.leadership',sources.projects).innerHTML],['荣誉',all('.honor-row',contact).map(el=>el.outerHTML).join('')],
      ['语言',all('.language-row',contact).map(el=>el.outerHTML).join('')],['技能',$('.tags',contact).outerHTML],['联系方式',$('.contact-block',contact).innerHTML]];
    return '<nav class="desk-crumbs"><a href="#desk" data-home>研究桌</a> ／ 附页</nav><h1 tabindex="-1">更多经历与联系</h1><div class="appendix">'+sections.map(([title,body])=>'<details><summary>'+title+'</summary>'+body+'</details>').join('')+'</div><button class="desk-primary" data-home>返回研究桌</button>';
  }
  function checkPapers(){
    if(location.protocol==='file:')return;
    for(const link of all('a[href*=".pdf"]',panel)){
      fetch(link.href,{method:'HEAD'}).then(response=>{
        if(!response.ok && response.status!==405)throw Error('Unavailable PDF');
      }).catch(()=>{
        if(!link.isConnected)return;
        const note=document.createElement('p');
        note.className='small';note.textContent='PDF 暂不可用，可继续阅读本页摘要或返回研究桌。';
        link.after(note);
      });
    }
  }
  function displayImage(img,label,title,note,index,turn){
    const big=$('.album-full',dialog);big.hidden=false;big.src=img.src;big.alt=img.alt;
    $('#photo-title').textContent=title;
    $('#photo-note').textContent=note;$('#photo-note').hidden=!note;
    $('.album-bar span',dialog).textContent=label;
    $('.album-turn',dialog).hidden=!turn;
    for(const b of all('[data-album-step]',dialog))b.disabled=Number(b.dataset.albumStep)<0?index===0:index===photos.length-1;
    if(!dialog.open)dialog.showModal();
  }
  let snapshotOrigin=null,wall=null;
  addEventListener('message',e=>{
    const frame=$('.model-study',panel);
    if(!frame || e.origin!==location.origin || e.source!==frame.contentWindow)return;
    if(e.data==='study-model-ready'){
      frame.inert=false;frame.classList.add('ready');
      $('[data-drawing-note]',panel).textContent='拖动可环绕作品，方向键可微调视角。';
    }
    if(e.data==='study-model-failed'){
      frame.inert=true;frame.classList.remove('ready');
      $('[data-drawing-note]',panel).textContent='暂时无法打开立体版。可点「看立体版」重试。';
    }
  });
  function openLayer(type,index,button){
    if(historyBusy||dialog.open)return;
    if(!button.id)button.id='desk-zoom-link';
    remember();saveNav({focus:button.id});
    history.pushState({...history.state,deskNav:{...readNav(),layer:{type,index}}},'');
    current.layerChanged=false;renderLayer();
  }
  function installWall(){
    const el=$('.photo-wall',panel);
    if(!el)return;
    const record=state.records.photos;
    wall=window.mountDeskPhotoWall(el,{
      selected:record.choices.photo||0,offset:readNav().wallX??record.wallX,
      onScroll(x){if(current?.id==='photos' && !dialog.open){record.wallX=x;saveNav({wallX:x});save();}},
      onOpen(index,button){record.choices.photo=index;save();openLayer('photo',index,button);}
    });
  }
  function renderLayer(){
    const snap=history.state?.snapshot;
    if(snap && ['cv','home'].includes(current?.type) && photos[snap.index]){
      const img=photos[snap.index];snapshotOrigin=snap.origin;
      displayImage(img,'我的相册 · 第 '+img.position+'/5 张',img.name,img.note,snap.index,false);return;
    }
    const layer=readNav().layer;
    if(!current?.ready || !layer || !['sample','photo'].includes(layer.type)){
      if(dialog.open)dialog.close();return;
    }
    const photo=layer.type==='photo' && current.id==='photos';
    if(!photo && (layer.type!=='sample'||current.id!=='catalogue'))return;
    const index=Number.isInteger(layer.index)?Math.max(0,Math.min(photos.length-1,layer.index)):0;
    const img=photo?photos[index]:$('figure img',panel);
    if(!img)return;
    if(photo){wall?.freeze();state.records.photos.choices.photo=index;save();}
    displayImage(img,photo?'我的相册':'图录样本',photo?img.name+' · 第 '+img.position+'/5 张':img.alt,photo?img.note:'',photo?img.position-1:index,photo);
  }
  async function sync({focus=true,restore=false}={}){
    const ticket=++requested, previous=current, r=readRoute();
    if(r.type==='standalone'){location.replace(r.href);return;}
    if(r.canonical)history.replaceState(history.state,'',r.canonical);
    historyBusy=false;
    root.hidden=r.type==='cv'; document.body.classList.toggle('exploring',!root.hidden);
    document.dispatchEvent(new CustomEvent('desk:route',{detail:r.type}));
    if('scrollRestoration' in history) history.scrollRestoration=root.hidden?'auto':'manual';
    if(previous?.type===r.type && (snapshotOrigin || history.state?.snapshot)){
      if(history.state?.snapshot)renderLayer();
      else{dialog.close();restoreOrigin(snapshotOrigin);snapshotOrigin=null;}
      acceptedURL=location.href;return;
    }
    snapshotOrigin=null;
    if(root.hidden){
      wall?.destroy();wall=null;
      current=r;acceptedURL=location.href;panel.replaceChildren();document.title=titleBeforeDesk;
      renderLayer();return;
    }
    const sameLayer=previous?.ready && previous.id===r.id && previous.step===r.step && r.type==='material' && (dialog.open||readNav().layer);
    if(sameLayer){
      if(!readNav().layer && dialog.open){
        dialog.close();
        if(wall){wall.resume(state.records.photos.choices.photo||0,previous.layerChanged);previous.layerChanged=false;acceptedURL=location.href;return;}
        panel.innerHTML=materialMarkup(r);
        const photoButton=$('[data-choice="photo"][aria-pressed="true"]',panel);
        const el=previous.layerChanged?photoButton:document.getElementById(readNav().focus);
        (el||photoButton||$('#sample-zoom'))?.focus({preventScroll:true});previous.layerChanged=false;
      }else renderLayer();
      acceptedURL=location.href;return;
    }
    if(dialog.open)dialog.close();
    wall?.destroy();wall=null;
    if(r.type==='material'){
      try{
        await loadContent();
        if(ticket!==requested)return;
        const markup=materialMarkup(r);
        panel.innerHTML=markup;
        checkPapers();
        const record=state.records[r.id]; record.opened=true;record.step=r.step;
        current={...r,ready:true,origin:readNav().origin};DeskLibrary.visit(r.id,r.step);state.last=r.id;save();
        document.title=materials[r.id].steps[r.step]+' · '+materials[r.id].name+'｜钟家沂';
        notice='';announce($('.desk-kicker',panel).textContent+'，'+$('h1',panel).textContent+'。'+$('.desk-primary',panel).textContent);
      }catch{
        if(ticket!==requested)return;
        current={...r,ready:false};document.title='材料暂未载入｜钟家沂';
        panel.innerHTML='<h1 tabindex="-1">材料暂未载入</h1><p>'+materials[r.id].name+'</p><button data-retry class="desk-primary">重试</button> <a href="#desk" data-home>返回研究桌</a>';
        announce('材料暂未载入，可以重试或返回研究桌。');
      }
    }else if(r.type==='more'){
      current=r;document.title='更多经历与联系｜钟家沂';panel.innerHTML=moreMarkup();announce('更多经历与联系，附页。');
    }else{
      current=r;panel.replaceChildren();document.title='钟家沂的研究桌';
      announce(overview());
    }
    home.hidden=r.type!=='home';panel.hidden=!home.hidden;
    if(current?.id==='photos' && current.step==='index' && current.ready)installWall();
    root.querySelector('.desk-footer').hidden=home.hidden;
    acceptedURL=location.href;
    const nav=readNav();
    if(!home.hidden){$('#desk-resume').hidden=!notice;$('#desk-resume').textContent=notice;notice='';}
    if(!home.hidden){
      const anchor=location.hash.startsWith('#entry-')?location.hash.slice(7):'';
      const direct=validId(anchor);
      let source=previous?.origin || history.state?.deskSource;
      if(direct){
        source={id:anchor,focus:'entry-'+anchor,y:null};
        history.replaceState({...history.state,deskSource:source},'','#desk');
      }else if(previous?.origin){
        history.replaceState({...history.state,deskSource:source},'');
      }
      if(focus && (source || previous?.id || direct)){
        restoreDesk(source || {id:previous.id,focus:'entry-'+previous.id,y:null});
      }else if(focus)position(nav.focus,restore?nav.y:0);
    }else if(focus)position(restore?nav.focus:'',restore?nav.y:0);
    renderLayer();
  }
  function restoreDesk(source){
    const original=document.getElementById(source.focus);
    const visible=original?.getClientRects().length && getComputedStyle(original).visibility==='visible';
    const target=(source.id!=='photos' && visible && original) || card(source.id) || $('#desk-name');
    const restore=()=>{
      if(current?.type!=='home'||dialog.open)return;
      if(Number.isFinite(source.y))window.scrollTo({top:source.y,behavior:'instant'});
      target.focus({preventScroll:true});
      const box=target.getBoundingClientRect(), top=$('.desk-header').getBoundingClientRect().bottom;
      if(box.top<top || box.bottom>innerHeight)target.scrollIntoView({block:'center',behavior:'instant'});
    };
    restore();
    requestAnimationFrame(()=>{if(document.activeElement===target||document.activeElement===document.body)restore();});
  }
  function captureDesk(id,button){
    const source={id,focus:button.id,y:scrollY,key:window.navigation?.currentEntry?.key};
    history.replaceState({...history.state,deskSource:source},'');
    return source;
  }
  function go(hash,opts={}){
    if(location.hash===hash && !readNav().layer)return;
    remember();
    const nav=readNav(), fromHome=current?.type==='home' && acceptedURL===location.href;
    const origin=opts.origin || (fromHome?history.state?.deskSource:nav.origin || history.state?.deskTrip?.origin);
    // An uncommitted material has no content to return to.
    const pending=current?.type==='home' && acceptedURL!==location.href;
    const depth=fromHome?1:pending?nav.depth:Number.isInteger(nav.depth??history.state?.deskTrip?.depth)?(nav.depth??history.state.deskTrip.depth)+1:null;
    const navigation={deskNav:{depth,origin,y:opts.y||0}};
    history[pending?'replaceState':'pushState'](navigation,'',hash);
    sync({restore:!!opts.y});
  }
  function leaveDeskMaterial(){
    if(historyBusy)return;
    remember();
    const nav=readNav();
    if(!nav.origin && history.state?.deskTrip){window.returnToResearchDesk(new URL('#entry-'+current.id,location.href));return;}
    if(nav.origin && Number.isInteger(nav.depth) && nav.depth>0){
      historyBusy=true;history.go(-nav.depth);return;
    }
    const id=current?.id;
    const source={id,focus:id?'entry-'+id:'desk-more',y:null};
    history.replaceState({deskSource:source},'','#desk');sync({restore:true});
  }
  function showChoice(button){
    const id=current.id, step=current.step, record=state.records[id];
    record.choices[button.dataset.choice]=Number(button.dataset.value);save();
    if(button.dataset.go){go(url(id,button.dataset.go));return;}
    $('.desk-leaf',panel).innerHTML=materialContent(current);
    checkPapers();
    $('[data-choice="'+button.dataset.choice+'"][data-value="'+button.dataset.value+'"]',panel)?.focus({preventScroll:true});
    announce(materials[id].steps[step]+'，已选择'+button.textContent.trim());
  }
  function movePhoto(dir){
    const layer=readNav().layer;
    if(layer?.type!=='photo')return;
    const next=photos.find(p=>p.position===photos[layer.index]?.position+dir);
    if(!next)return;
    const index=next.index;
    saveNav({layer:{...layer,index}});
    current.layerChanged=true;renderLayer();
  }
  function closeLayer(){if(!historyBusy){historyBusy=true;history.back();}}
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeLayer();});
  dialog.addEventListener('click',e=>{
    if(e.target.closest('[data-album-close]'))closeLayer();
    const b=e.target.closest('[data-album-step]');if(b)movePhoto(Number(b.dataset.albumStep));
  });
  dialog.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();movePhoto(e.key==='ArrowLeft'?-1:1);}
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest('[data-snapshot]');
    if(!a||e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    e.preventDefault();if(historyBusy||dialog.open)return;
    const origin={...captureOrigin(a),kind:root.hidden?'cv':'home'};
    history.pushState({...history.state,snapshot:{origin,index:Number(a.dataset.snapshot)}},'');
    renderLayer();
  });
  let lastDeskControl=null;
  root.addEventListener('click',e=>{
    const b=e.target.closest('a,button');if(!b||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    if(b.hasAttribute('data-snapshot'))return;
    if(historyBusy || (e.detail>1 && b===lastDeskControl)){e.preventDefault();return;}
    lastDeskControl=b;
    if(b.dataset.enter){
      const id=b.dataset.enter;
      if(current?.type!=='home'){e.preventDefault();return;}
      const source=captureDesk(id,b);lastAdvance=0;
      if(!materials[id].href.startsWith('#'))return;
      e.preventDefault();
      go(b.hash,{origin:source,y:b.hash===url(id,startStep(id))?state.records[id].y:0});return;
    }
    if(b.matches('#desk-more')){
      e.preventDefault();go('#desk/more',{origin:current?.type==='home'?captureDesk(null,b):readNav().origin});return;
    }
    if(b.matches('[data-retry]')){sync();return;}
    if(b.dataset.stepLink){e.preventDefault();go(url(current.id,b.dataset.stepLink));return;}
    if(b.dataset.advance || b.hasAttribute('data-finish')){
      if(performance.now()-lastAdvance<320 && lastAdvance)return;
      lastAdvance=performance.now();
      if(b.dataset.advance)go(url(current.id,b.dataset.advance));else leaveDeskMaterial();
      return;
    }
    if(b.hasAttribute('data-choice')){showChoice(b);return;}
    if(b.dataset.zoom){
      openLayer(b.dataset.zoom,state.records.photos.choices.photo||0,b);return;
    }
    if(b.matches('[data-home],.desk-brand')){e.preventDefault();if(home.hidden || location.hash.startsWith('#desk/'))leaveDeskMaterial();else position('',0);return;}
    if(b.matches('a')){
      if(current?.type==='home' && b.id)captureDesk(b.dataset.enter||null,b);
      remember();if(b.id)saveNav({focus:b.id});
    }
  });
  let scrollTimer;
  addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(remember,100);},{passive:true});
  addEventListener('pagehide',remember);
  addEventListener('popstate',()=>{sync({restore:true});});
  addEventListener('hashchange',()=>{if(acceptedURL!==location.href)sync({restore:true});});
  addEventListener('pageshow',e=>{if(e.persisted)sync({restore:true});else if(current?.type==='home' && history.state?.deskSource)restoreDesk(history.state.deskSource);});
  root.addEventListener('error',e=>{
    if(e.target.tagName!=='IMG')return;
    const img=e.target;
    if(img.closest('#desk-surface')){img.style.visibility='hidden';return;}
    if(img.dataset.failed)return;img.dataset.failed='true';
    img.hidden=true;
    const msg=document.createElement('span');msg.className='image-note';msg.textContent='图像暂不可用 · '+(img.alt||'可继续阅读文字');img.after(msg);
  },true);
  $('.album-full',dialog).onerror=e=>{e.target.hidden=true;$('#photo-title').textContent+=' · 图片暂不可用';};
  $('#desk-motion').hidden=false;
  $('#desk-motion').onclick=()=>$('#motion').click();
  document.addEventListener('cv:motion',e=>{
    $('#desk-motion').setAttribute('aria-pressed',String(e.detail.reduced));
  });
  const cvBrand=$('.site-header .brand');
  cvBrand.href='#desk';cvBrand.setAttribute('aria-label','返回研究桌');
  cvBrand.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();window.returnToResearchDesk(new URL('#desk',location.href));
  });
  addEventListener('storage',e=>{if(e.key===key)state=readState();if(current?.type==='home')overview();});
  overview();sync({restore:true});
})();
