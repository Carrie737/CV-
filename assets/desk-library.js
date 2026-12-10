/* One published directory for the desk, its objects and the standalone detail pages. */
(() => {
  'use strict';
  const catalogue = [
    {id:'platform',published:true,group:'研究与项目',name:'艺术拍卖平台项目',href:'#desk/platform/origin',steps:{origin:'项目缘起',users:'用户与功能',operations:'运营构想'}},
    {id:'catalogue',published:true,group:'研究与项目',name:'艺术拍卖文章',href:'#desk/catalogue/abstract',steps:{abstract:'论文摘要',samples:'图录样本'}},
    {id:'morisot',published:true,group:'研究与项目',name:'贝尔特·莫里索研究文章',href:'articles/morisot/index.html',steps:{author:'作者与问题',sales:'两次成交'}},
    {id:'niohuru',published:true,group:'研究与项目',name:'纽祜禄·Niohuru',href:'projects/niohuru/index.html',steps:{}},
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
    const saved=read(key)||read(key,true)||history.state?.deskVisits||memory;
    const seen=ids.filter(id=>old.includes(id) || (Array.isArray(saved.seen) && saved.seen.includes(id)) || memory.seen.includes(id));
    const last=[saved.last,memory.last,legacy?.last,...seen].find(id=>seen.includes(id))||null;
    return {seen,last};
  }
  function visit(id){
    if(!modules[id])return;
    const current=visits();
    memory={seen:[...new Set([...current.seen,id])],last:id};
    try{localStorage.setItem(key,JSON.stringify(memory));}
    catch{try{sessionStorage.setItem(key,JSON.stringify(memory));}catch{}}
    history.replaceState({...history.state,deskVisits:memory},'');
  }
  function recommend({seen,last}){
    const remaining=ids.filter(id=>!seen.includes(id));
    return remaining.find(id=>modules[id].group===modules[last]?.group)||remaining[0];
  }
  window.DeskLibrary={modules,ids,visits,visit,recommend,key};
})();
