(() => {
  'use strict';
  const viewer=document.querySelector('#album-viewer');
  if(typeof viewer.showModal!=='function')return;
  const photos=[...document.querySelectorAll('main figure')];
  const buttons=photos.map((photo,index)=>{
    const button=document.createElement('button');
    button.className='open-photo';button.type='button';
    button.setAttribute('aria-label','放大照片：'+photo.querySelector('h2').textContent);
    const img=photo.querySelector('img');img.before(button);button.append(img);
    button.onclick=()=>{
      if(viewer.open)return;
      history.pushState({...history.state,albumPhoto:index},'');sync();
    };
    return button;
  });
  let shown=null,closing=false;
  function sync(){
    closing=false;
    const index=history.state?.albumPhoto;
    if(!Number.isInteger(index)||!photos[index]){
      if(viewer.open){
        viewer.close();
        buttons[shown]?.focus();
      }
      shown=null;return;
    }
    const photo=photos[index],image=photo.querySelector('img'),large=viewer.querySelector('img');
    large.src=image.src;large.alt=image.alt;
    document.getElementById('viewer-title').textContent=photo.querySelector('h2').textContent;
    document.getElementById('viewer-position').textContent='第 '+(index+1)+' / '+photos.length+' 张';
    for(const b of viewer.querySelectorAll('[data-offset]'))b.disabled=!photos[index+Number(b.dataset.offset)];
    shown=index;if(!viewer.open)viewer.showModal();
  }
  function change(delta){
    const next=shown+delta;if(closing||!photos[next])return;
    history.replaceState({...history.state,albumPhoto:next},'');sync();
  }
  function close(){if(!closing && viewer.open){closing=true;history.back();}}
  viewer.querySelector('[data-close]').onclick=close;
  viewer.addEventListener('cancel',e=>{e.preventDefault();close();});
  viewer.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();change(e.key==='ArrowLeft'?-1:1);}
  });
  for(const b of viewer.querySelectorAll('[data-offset]'))b.onclick=()=>change(Number(b.dataset.offset));
  addEventListener('popstate',sync);sync();
})();
