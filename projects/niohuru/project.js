(() => {
  'use strict';
  const controls=document.querySelector('.work-switch');
  const buttons=[...controls.querySelectorAll('button[data-work]')];
  const stateKey='niohuruWork';
  function show(id){
    const current=buttons.some(b=>b.dataset.work===id)?id:buttons[0].dataset.work;
    for(const b of buttons){
      const selected=b.dataset.work===current;
      b.setAttribute('aria-pressed',String(selected));
      document.getElementById('work-'+b.dataset.work).hidden=!selected;
    }
  }
  for(const b of buttons)b.addEventListener('click',()=>{
    show(b.dataset.work);
    history.replaceState({...history.state,[stateKey]:b.dataset.work},'');
  });
  const restore=()=>show(history.state?.[stateKey]);
  restore();controls.hidden=false;
  addEventListener('popstate',restore);
})();
