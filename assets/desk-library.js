/* One published directory for the desk, its objects and the standalone detail pages. */
(() => {
  'use strict';
  const catalogue = [
    {id:'platform',published:true,group:'研究与项目',name:'「艺」拍即合 · 艺术社交平台构想',href:'#desk/platform/origin',steps:{origin:'项目缘起',users:'用户与功能',operations:'运营构想'}},
    {id:'catalogue',published:true,group:'研究与项目',name:'拍卖图录研究',href:'#desk/catalogue/abstract',steps:{abstract:'论文摘要',samples:'图录样本'}},
    {id:'morisot',published:true,group:'研究与项目',name:'莫里索作品的拍卖市场',href:'articles/morisot/index.html',steps:{author:'作者与问题',sales:'两次成交'}},
    {id:'niohuru',published:true,group:'研究与项目',name:'纽祜禄 · 旧衣材料再设计',href:'projects/niohuru/index.html',steps:{}},
    {id:'education',published:true,group:'学习与经历',name:'学历',href:'#desk/education/route',steps:{route:'学习路线',school:'院校卡'}},
    {id:'work',published:true,group:'学习与经历',name:'工作经验',href:'#desk/work/list',steps:{list:'岗位清单',record:'一段工作记录'}},
    {id:'drawing',published:true,group:'个人与创作',name:'绘画',href:'art-objects/index.html',steps:{index:'静物索引',compare:'作品对照'}},
    {id:'photos',published:true,group:'个人与创作',name:'生活照',href:'album.html',steps:{index:'相册索引',photo:'照片与说明'}}
  ];
  const modules=Object.fromEntries(catalogue.filter(item=>item.published && item.href).map(item=>[item.id,item]));
  const ids=Object.keys(modules), key='jzy.desk.visits.v2';
  let memory={seen:[],last:null};
  function read(key,session=false){
    try{return JSON.parse((session?sessionStorage:localStorage).getItem(key));}catch{return null;}
  }
  function visits(){
    const legacy=read('jzy.researchDesk.v1');
    const old=ids.filter(id=>legacy?.records?.[id]?.opened===true || legacy?.records?.[id]?.done===true);
    const copies=[read(key,true),read(key),history.state?.deskVisits,memory].filter(Boolean);
    const seen=ids.filter(id=>old.includes(id) || copies.some(copy=>Array.isArray(copy.seen) && copy.seen.includes(id)));
    const last=[...copies.map(copy=>copy.last),legacy?.last,...seen].find(id=>seen.includes(id))||null;
    // Old records can confirm their last open section, but give no evidence about earlier ones.
    const prior=legacy?.records?.platform;
    const records=copies.filter(copy=>Array.isArray(copy.platformSteps));
    const known=records.length?records.flatMap(copy=>copy.platformSteps):
      (prior?.opened===true || prior?.done===true)?[prior.step]:[];
    const platformSteps=Object.keys(modules.platform.steps).filter(step=>known.includes(step));
    return {seen,last,platformSteps};
  }
  function visit(id,step){
    if(!modules[id])return;
    const current=visits();
    const platformSteps=current.platformSteps;
    if(id==='platform' && Object.hasOwn(modules.platform.steps,step) && !platformSteps.includes(step))platformSteps.push(step);
    memory={seen:[...new Set([...current.seen,id])],last:id,platformSteps};
    const json=JSON.stringify(memory);
    try{
      localStorage.setItem(key,json);
      try{sessionStorage.removeItem(key);}catch{}
    }catch{try{sessionStorage.setItem(key,json);}catch{}}
    history.replaceState({...history.state,deskVisits:memory},'');
  }
  function recommend({seen,last}){
    const remaining=ids.filter(id=>!seen.includes(id));
    return remaining.find(id=>modules[id].group===modules[last]?.group)||remaining[0];
  }
  window.DeskLibrary={modules,ids,visits,visit,recommend,key};
})();
