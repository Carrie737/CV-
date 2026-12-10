(() => {
  'use strict';
  const handoffKey='jzy.desk.departure';
  const plainClick=e=>!e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && e.button===0;
  const path=url=>url.origin+url.pathname+url.search;
  function readTrip(){
    const state=history.state||{};
    if(state.deskNav?.origin && state.deskNav.depth>0)return {origin:state.deskNav.origin,depth:state.deskNav.depth};
    if(state.deskTrip)return state.deskTrip;
    if(state.deskSource && document.getElementById('desk-home')?.getClientRects().length)return {origin:state.deskSource,depth:0};
    return null;
  }
  // Consume only the departure made for this document, never a referrer from another tab.
  if(!history.state?.deskTrip && performance.getEntriesByType('navigation')[0]?.type==='navigate'){
    try{
      const pending=JSON.parse(sessionStorage.getItem(handoffKey));
      if(pending && pending.to===path(location) && document.referrer && path(new URL(document.referrer))===pending.from){
        sessionStorage.removeItem(handoffKey);
        history.replaceState({...history.state,deskTrip:pending.trip},'');
      }
    }catch{}
  }
  window.addEventListener('click',e=>{
    const link=e.target.closest('a[href]');
    if(!plainClick(e)||!link||link.target==='_blank'||link.hasAttribute('download'))return;
    const destination=new URL(link.href), trip=readTrip();
    if(!trip||destination.origin!==location.origin)return;
    if(path(destination)===path(location)){
      if(document.body?.dataset.deskMaterial && destination.hash && destination.hash!==location.hash){
        const section=document.getElementById(destination.hash.slice(1));
        if(!section)return;
        e.preventDefault();
        history.pushState({...history.state,deskTrip:{...trip,depth:trip.depth+1}},'',destination);
        section.scrollIntoView();
      }
      return;
    }
    if(!destination.pathname.endsWith('.html') && !destination.pathname.endsWith('/'))return;
    try{sessionStorage.setItem(handoffKey,JSON.stringify({from:path(location),to:path(destination),trip:{...trip,depth:trip.depth+1}}));}catch{}
  });
  let returning=false;
  window.returnToResearchDesk=function(destination){
    if(returning)return;
    markStandalone();
    returning=true;
    const trip=readTrip();
    const home=new URL(destination);
    home.searchParams.delete('view');
    const replace=()=>location.replace(home.href);
    if(trip?.depth>0){
      const entry=window.navigation?.entries().find(e=>e.key===trip.origin.key && e.index<window.navigation.currentEntry.index);
      if(entry){window.navigation.traverseTo(entry.key).finished.catch(replace);return;}
      if(trip.depth<history.length){history.go(-trip.depth);return;}
    }
    replace();
  };
  addEventListener('pageshow',()=>returning=false);
  addEventListener('popstate',()=>returning=false);
  document.addEventListener('click',e=>{
    const link=e.target.closest('[data-parent-link]');
    if(!link || !plainClick(e))return;
    e.preventDefault();window.returnToResearchDesk(link.href);
  });
  function markStandalone(){
    const standalone=document.body?.dataset.deskMaterial;
    if(!standalone || document.documentElement.classList.contains('embedded-study'))return;
    const ready={morisot:'#viewport .cover h1',drawing:'#cards .card',photos:'figure img',niohuru:'main h1'}[standalone];
    if(ready && document.querySelector(ready))DeskLibrary.visit(standalone);
  }
  if(document.readyState==='complete')markStandalone();
  else document.addEventListener('DOMContentLoaded',markStandalone,{once:true});
  addEventListener('pageshow',e=>{if(e.persisted)markStandalone();});
  addEventListener('pagehide',markStandalone);

  // Native dialogs outside the desk photo viewer use the same one-entry rule.
  function connectDialogs(){
    const dialogs=[...document.querySelectorAll('dialog:not(#life-album,[data-managed-history])')];
    const openers=new Map();
    let trigger=null;
    document.addEventListener('click',e=>{
      const control=e.target.closest('button,a');
      if(control && !control.closest('dialog'))trigger=control;
    },true);
    function replay(){
      const selected=history.state?.popup;
      for(const d of dialogs){
        if(d.id===selected && !d.open)d.showModal();
        else if(d.id!==selected && d.open){
          d.close();
          const opener=openers.get(d.id)||document.getElementById('openContents');
          // The browser restores its own persisted focus after popstate returns.
          requestAnimationFrame(()=>{if(!d.open)opener?.focus({preventScroll:true});});
        }
      }
    }
    for(const d of dialogs){
      new MutationObserver(()=>{
        if(d.open && history.state?.popup!==d.id){
          openers.set(d.id,trigger);
          history.pushState({...history.state,popup:d.id},'');
        }else if(!d.open && history.state?.popup===d.id){
          openers.get(d.id)?.focus({preventScroll:true});
          history.back();
        }
      }).observe(d,{attributes:true,attributeFilter:['open']});
    }
    addEventListener('popstate',replay);
    if(history.state?.popup)replay();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',connectDialogs,{once:true});else connectDialogs();
})();
