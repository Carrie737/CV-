/* The controller passes a snapshot of the original CV, taken before its interactive
   exhibits rearrange those chapters. Catalogue and career copy have one source. */
window.renderDeskMaterial = function ({id, step, choices, sources, photos, objects, liveDrawing}) {
  const choose = (key, labels, index, next = '') => '<div class="pick-list">'+labels.map((label,i) =>
    '<button type="button" data-choice="'+key+'" data-value="'+i+'" '+(next?'data-go="'+next+'" ':'')+'aria-pressed="'+(i===index)+'">'+label+'</button>').join('')+'</div>';
  const figure = (url,caption,zoom=false) => '<figure class="sample-figure">'+(zoom?'<button id="sample-zoom" data-zoom="sample" aria-label="放大图录样本">':'')+'<img src="'+url+'" alt="'+caption+'">'+(zoom?'</button>':'')+'<figcaption>'+caption+'</figcaption></figure>';
  const sheet = (visual,text) => '<div class="open-sheet"><div>'+visual+'</div><div class="sheet-prose">'+text+'</div></div>';
  const pdf = (url,name) => '<a class="paper-link" target="_blank" rel="noopener" href="'+url+'">'+name+'（PDF，新标签打开）</a>';
  const text = (title,copy) => '<h2>'+title+'</h2><p>'+copy+'</p>';
  const num = (key,len) => Number.isInteger(choices[key]) && choices[key]>=0 && choices[key]<len ? choices[key] : 0;
  const article = '<a id="desk-article" class="paper-link" href="articles/morisot/index.html?from=desk-'+step+'">阅读莫里索互动文章</a>';
  const plan = pdf('assets/art-platform-plan.pdf','阅读项目计划书');
  const archive = 'assets/archive/';
  const image = 'articles/morisot/assets/exhibition/image4.jpeg';
  const local = (route,label) => '<a class="paper-link" href="?view=cv#'+route+'">'+label+'</a>';
  const cards = (items,key,index,next='') => '<div class="specimen-list">'+items.map((item,i)=>
    '<button data-choice="'+key+'" data-value="'+i+'" '+(next?'data-go="'+next+'" ':'')+'aria-pressed="'+(i===index)+'"><img src="'+item.src+'" alt=""><span>'+item.name+'</span></button>').join('')+'</div>';

  if(id==='catalogue'){
    const paper=pdf('assets/green-catalogues-article.pdf','阅读论文原文');
    if(step==='abstract') return sheet(figure('assets/green-catalogues.jpg','图录封面与价目表 · 论文第 39 页',true),
      text('《那些 1960—1970 年代的绿皮拍卖图录》',sources.research.querySelector('.research-layout p').textContent)+
      '<p>窦莉梅、郑珞萱、钟家沂 · 第三作者<br>《艺术市场》2023 年 1 月，38–43 页</p><p>苏富比 108 本 · 佳士得 51 本 · 合计 159 本</p>'+paper);
    const house=num('house',2), lens=num('lens',3);
    const tabs=['图录与记录','费用与规则','市场与启示'];
    const files=[house?'christies-price-list.jpg':'sothebys-back.jpg','research-rules-p41.jpg','research-conclusion-p43.jpg'];
    const captions=[house?'佳士得价目表 · 论文图版':'苏富比图录封底 · 论文图版','历史收费条款 · 论文第 41 页','研究结论 · 论文第 43 页'];
    return sheet(figure(archive+files[lens],captions[lens],true),
      choose('house',['苏富比','佳士得'],house)+'<h2>'+(house?'佳士得 · 51 本':'苏富比 · 108 本')+'</h2><p>占 159 本研究样本的 '+(house?'32.1%':'67.9%')+'。</p>'+
      choose('lens',tabs,lens)+sources.research.querySelectorAll('.research-panel')[lens].innerHTML+paper);
  }
  if(id==='morisot'){
    if(step==='author') return sheet(figure(image,'贝尔特·莫里索《午餐后》'),text('《她分明是她自己——莫里索作品的拍卖市场分析》','同一幅画，在两个拍卖时点留下怎样的记录？从《午餐后》切入，比较媒介、地区与价格，追踪作品市场认可度的变化。')+'<p>钟家沂、窦莉梅 · 第一作者<br>《艺术市场》2025 年 5 月，42–47 页</p>'+article);
    const year=num('year',2);
    return sheet(figure(image,'《午餐后》 · 两次均在佳士得成交'),'<div class="year-cards">'+['1997','2013'].map((s,i)=>'<button data-choice="year" data-value="'+i+'" aria-pressed="'+(i===year)+'"><b>'+s+'</b><span>'+['佳士得纽约','佳士得伦敦'][i]+'</span><strong>'+['325','1,094.0299'][i]+' 万美元</strong></button>').join('')+'</div>'+
      text(year?'2013 · 伦敦':'1997 · 纽约',year?'这次成交是文章考察的 2013 年市场高峰之一。当年三件作品合计贡献全年成交额的 90.16%。':'以纽约成交记录作为比较起点，沿同一件作品追踪十六年后的伦敦成交。')+'<p class="small">沿用原文的名义美元金额，未调整通胀、汇率与交易费用。</p>'+article);
  }
  if(id==='platform'){
    if(step==='origin') return sheet(figure(archive+'platform-plan-cover.jpg','“艺”拍即合 · 项目计划书'),text('“艺”拍即合 · 艺术社交平台项目构想',sources.projects.querySelector('.project-overview > div > p:not(.eyebrow)').textContent)+'<p>'+sources.projects.querySelector('.project-context p').textContent+'</p>'+plan+local('projects','履历中的项目概览'));
    if(step==='users'){
      const user=num('user',4), features=sources['platform-design'].querySelectorAll('.feature-card');
      const labels=['研究者','艺术家','艺术爱好者','收藏者'];
      return sheet(figure('assets/platform-artists.jpg','计划书中的艺术家展示页面 · 概念稿'),'<h2>从谁的需求看计划书？</h2>'+choose('user',labels,user)+text(features[user].querySelector('h3').textContent,features[user].querySelector('p').textContent)+plan+local('platform-design','履历中的用户与功能'));
    }
    return '<div class="paper-notes">'+[...sources['platform-model'].querySelectorAll('.roadmap-card')].map(c=>'<article>'+c.innerHTML+'</article>').join('')+'</div>'+sources['platform-model'].querySelector('.model-grid').outerHTML+plan+local('platform-model','履历中的运营构想');
  }
  if(id==='education'){
    const cards=[...sources.education.querySelectorAll('.education-card')], schools=[cards[1],cards[2],cards[0]];
    const names=['上海商学院','约克大学','岭南大学'], i=num('school',3);
    if(step==='route') return '<div class="route-notes">'+schools.map((c,j)=>'<button data-choice="school" data-value="'+j+'" data-go="school"><small>'+c.querySelector('.education-date').textContent.trim()+'</small><strong>'+names[j]+'</strong><span>'+['商务经济学本科','线上培训 · 战略领导力与创新证书','艺术科技与商业理学硕士 · 预计毕业'][j]+'</span></button>').join('')+'</div>';
    return choose('school',names,i)+'<div class="record-paper">'+schools[i].innerHTML+'</div>'+local('education','完整教育背景');
  }
  if(id==='work'){
    const jobs=[...sources.experience.querySelectorAll('.job')], names=jobs.map(j=>j.querySelector('strong').textContent);
    const i=num('job',jobs.length);
    if(step==='list') return '<div class="route-notes">'+jobs.map((j,n)=>'<button aria-pressed="'+(i===n)+'" data-choice="job" data-value="'+n+'" data-go="record"><strong>'+names[n]+'</strong><span>'+j.querySelector('.job-summary').innerHTML+'</span></button>').join('')+'</div>';
    return choose('job',names,i)+'<article class="record-paper"><h2>'+names[i]+'</h2><p>'+jobs[i].querySelector('.job-summary').innerHTML+'</p>'+jobs[i].querySelector('ul').outerHTML+'</article>'+local('experience','完整专业经历');
  }
  if(id==='photos'){
    const i=num('photo',photos.length), p=photos[i];
    const ordered=photos.slice().sort((a,b)=>a.position-b.position);
    if(step==='index' && !window.mountDeskPhotoWall)return '<a class="paper-link" href="album.html">翻翻相册</a>'+cards(photos,'photo',i,'photo');
    if(step==='index')return '<section class="photo-wall" aria-label="我的相片墙"><div class="wall-toolbar"><p>横向翻动相纸，点一张看大图。</p><div><button type="button" data-wall-pan="-1" aria-label="向左移动照片墙">←</button><button type="button" data-wall-pan="1" aria-label="向右移动照片墙">→</button></div></div>'+
      '<div class="wall-window"><div class="wall-track">'+ordered.map(p=>
        '<button type="button" class="wall-print print-'+p.key+'" id="wall-'+p.key+'" data-wall-photo="'+p.index+'" aria-label="看大图，'+p.name+'，第 '+p.position+'/5 张"><span class="wall-paper"><span class="wall-image"><img src="'+p.src+'" alt="'+p.alt+'" draggable="false"><span class="wall-zoom" aria-hidden="true">看大图 ↗</span></span><span class="wall-caption"><strong>'+p.name+'</strong><small>'+String(p.position).padStart(2,'0')+' / 05</small></span><span class="wall-note">'+p.note+'</span></span></button>').join('')+'</div></div></section>';
    return '<div class="specimen-list">'+ordered.map(p=>'<button data-choice="photo" data-value="'+p.index+'" aria-pressed="'+(i===p.index)+'"><img src="'+p.src+'" alt=""><span>'+p.name+'</span></button>').join('')+'</div><div class="photo-study"><button data-zoom="photo" id="photo-zoom" aria-label="放大'+p.name+'"><img src="'+p.src+'" alt="'+p.alt+'"></button><div><small>第 '+p.position+'/5 张</small><h2>'+p.name+'</h2><p>'+p.note+'</p><button data-zoom="photo">查看大图</button></div></div>';
  }
  if(id==='drawing'){
    const i=num('object',objects.length), item=objects[i], items=objects.map(o=>({src:'art-objects/'+o.poster,name:o.name}));
    if(step==='index') return '<p>选一件静物，看看它在纸上和动起来时的样子。</p>'+cards(items,'object',i,'compare');
    const savedMode=num('format',3), mode=savedMode===2&&!liveDrawing?0:savedMode, formats=['看手绘','看透明底图','看它动起来'];
    const staticView = mode===2 && (document.body.classList.contains('reduced') || matchMedia('(max-width:650px)').matches || location.protocol==='file:');
    const frame=mode===2&&!staticView?'<iframe class="model-study" inert title="'+item.name+'的互动浅浮雕" src="art-objects/index.html?study=1&amp;item='+i+'"></iframe>':'';
    const preview='<figure class="sample-figure"><div class="drawing-stage"><img src="art-objects/'+(mode===1?item.png:item.poster)+'" alt="'+item.name+'的手绘预览">'+frame+'</div><figcaption>'+item.name+' · '+['手绘静态预览','透明 PNG · 提取自原模型纹理',staticView?'手绘静态预览':'手绘与浅浮雕'][mode]+'</figcaption></figure>';
    return cards(items,'object',i)+sheet(preview,'<h2>'+item.name+'</h2>'+choose('format',formats,mode)+'<p data-drawing-note aria-live="polite">'+['沿着轮廓观察笔触和色块。','移除背景后，仍可看见原有线条的边缘。',staticView?'当前以手绘静态图展示作品。':'浅浮雕就绪后，移入作品可轻轻转动，移开即回正。'][mode]+'</p><a id="desk-gallery" class="paper-link" href="art-objects/index.html?from=desk-compare&amp;item='+i+'">进入「静物手记」展厅</a>');
  }
  throw Error('Unknown material');
};
