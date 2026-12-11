(() => {
  'use strict';
  const viewer=document.querySelector('#album-viewer');
  const indexNav=document.querySelector('nav[aria-label="照片索引"]');
  const ordered=window.lifePhotos.slice().sort((a,b)=>a.position-b.position);
  const photos=ordered.map(photo=>{
    const figure=document.getElementById(photo.key);
    const link=document.createElement('a');
    link.href='#'+photo.key;link.textContent=photo.name;indexNav.append(link);
    const caption=document.createElement('figcaption'), title=document.createElement('h2'), count=document.createElement('small');
    title.textContent=photo.name;count.textContent=photo.position+'/'+ordered.length;
    caption.append(title,photo.note,count);figure.append(caption);
    return figure;
  });
  if(typeof viewer.showModal!=='function')return;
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
        const thumbnail=buttons[shown];
        viewer.close();
        // Browser history can restore its own focus and scroll after popstate.
        requestAnimationFrame(()=>{
          if(viewer.open || !thumbnail || Number.isInteger(history.state?.albumPhoto))return;
          thumbnail.focus({preventScroll:true});
          thumbnail.scrollIntoView({block:'nearest',behavior:'instant'});
        });
      }
      shown=null;return;
    }
    const photo=photos[index],image=photo.querySelector('img'),large=viewer.querySelector('img');
    large.src=image.src;large.alt=image.alt;
    document.getElementById('viewer-title').textContent=ordered[index].name;
    document.getElementById('viewer-note').textContent=ordered[index].note;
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
