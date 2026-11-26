/* Each object opens two questions. Stable fragments also work on a static host. */
(() => {
  'use strict';

  const root = document.querySelector('#research-desk');
  const page = document.querySelector('#desk-page');
  const originalTitle = document.title;
  const cvBrand = document.querySelector('.site-header .brand');
  cvBrand.href = '#desk';
  cvBrand.setAttribute('aria-label','返回研究桌首页');
  const archive = 'assets/archive/';
  const painting = 'articles/morisot/assets/exhibition/image4.jpeg';
  const article = 'articles/morisot/index.html';
  const paper = 'assets/green-catalogues-article.pdf';
  const plan = 'assets/art-platform-plan.pdf';

  const materials = {
    catalogue: {
      title: '绿皮拍卖图录', category: '拍卖史料', date: '1960—1970 年代',
      prompt: '落槌之后，一本图录还留下了什么？',
      intro: '把两家拍卖行的 159 本图录放在一起读。封面告诉我们拍了什么，夹在书里的价目表和印在内页的条款，还能回答两个不同的问题。',
      role: '第三作者', credit: '《艺术市场》· 2023 年 1 月',
      sourceLabel: '阅读论文原文',
      questions: {
        records: {
          label: '交易记录', question: '一件拍品卖给了谁？', action: '翻开价目表',
          title: '循着买方姓名，追踪一件拍品。',
          text: '把价目表中的拍品序号与图录内页对照，就能把作品、买方姓名和成交价连起来。这些线索，让一场已经结束的拍卖仍然可以被研究。',
          image: archive + 'christies-price-list.jpg', alt: '论文收录的历史价目表，列有拍品序号、价格与买方姓名',
          caption: '历史价目表 · 论文第 39 页图版', url: paper + '#page=2',
          next: ['#desk/platform/database', '如果要查很多本图录，该怎样整理这些字段？']
        },
        fees: {
          label: '费用条款', question: '拍卖行怎样收取佣金？', action: '读费用条款',
          title: '成交价不同，卖方佣金也不同。',
          text: '1971 年，苏富比对绘画及其他艺术品采用三档卖方佣金。读这些细则，可以看到拍卖行怎样为不同价位的交易定价。',
          image: archive + 'research-rules-p41.jpg', alt: '论文第 41 页讨论苏富比历史佣金制度的节选',
          caption: '收费规则的研究节选 · 论文第 41 页', url: paper + '#page=4',
          facts: [['低于 £500', '15%'], ['£500 至 £10,000', '12.5%'], ['高于 £10,000', '10%']]
        }
      }
    },
    morisot: {
      title: '莫里索《午餐后》', category: '作品研究', date: '1997 / 2013',
      prompt: '同一幅画，两次成交能告诉我们什么？',
      intro: '从贝尔特·莫里索的一幅画出发。沿着时间看，可以比较它的两次成交。把视野拉远，又能看到几件高价作品对整年市场的影响。',
      role: '第一作者', credit: '《艺术市场》· 2025 年 5 月',
      sourceLabel: '阅读莫里索互动文章',
      questions: {
        sales: {
          label: '两次成交', question: '同一幅画，两次卖了多少？', action: '对照成交记录',
          title: '从纽约到伦敦，读两次成交。',
          text: '1997 年和 2013 年，《午餐后》先后在佳士得纽约和伦敦成交。把作品固定下来，便能沿着它在两个时点留下的价格记录观察市场。',
          facts: [['1997 · 佳士得纽约', '325 万美元'], ['2013 · 佳士得伦敦', '1,094.0299 万美元']],
          image: painting, alt: '贝尔特·莫里索的绘画《午餐后》', caption: '贝尔特·莫里索《午餐后》 · 互动文章作品图',
          note: '沿用文章的名义美元计价，未调整通胀、汇率与交易费用。', url: article + '#chapter-5'
        },
        market: {
          label: '同年市场', question: '三件作品，占了全年成交额的多少？', action: '看 2013 年市场',
          title: '三件作品，撑起九成成交额。',
          text: '研究所列的 2013 年莫里索拍卖记录中，《午餐后》《拿着扇子的女人》《尼斯海滩》合计贡献了全年总成交额的 90.16%。年度高点背后，少数作品的影响尤其明显。',
          chart: true, caption: '2013 年莫里索作品成交额构成 · 据互动文章年度数据', url: article + '#chapter-4'
        }
      }
    },
    platform: {
      title: '“艺”拍即合', category: '产品构想', date: '项目计划书',
      prompt: '把研究变成平台，会先帮到谁？',
      intro: '同一份计划书里，有两种起点。研究者想找回散在纸页里的记录，艺术家则需要一个能讲清作品来历的地方。',
      role: '共同发起人', credit: '大学生创新创业大赛 · 创意项目',
      sourceLabel: '阅读项目计划书',
      questions: {
        database: {
          label: '图录数据库', question: '怎样帮研究者查到一条拍卖记录？', action: '查看字段设计',
          title: '把散落在纸上的记录，连成可查的资料。',
          text: '计划书提出，以拍卖专场和拍品序号组织记录，再关联作品信息、成交价与买方。研究者便有机会从一件作品回到它所在的拍场，核对原始资料。',
          fields: [['拍卖专场', '拍卖行、专场主题、日期'], ['拍品条目', '序号、作者、作品名、材质与尺寸'], ['成交记录', '英镑价、美元价、买方姓名']],
          caption: '计划书 3.2.1「拍卖图录数据库」· 字段整理示意', url: plan + '#page=21',
          next: ['#desk/catalogue/records', '这些字段最初记录在哪里？']
        },
        artists: {
          label: '艺术家专栏', question: '怎样让一位艺术家的作品被理解？', action: '翻看专栏概念稿',
          title: '让观众从一件作品，读到它的作者。',
          text: '计划书设想与中小拍卖行合作，为本土艺术家设置专栏。把作者介绍、创作背景与作品放在一起，再通过主题展览延伸观看，是这套展示方案的起点。',
          image: 'assets/platform-artists.jpg', alt: '项目计划书中的艺术家展示页面概念稿',
          caption: '计划书印刷页第 24 页 · 图 3.4 艺术家展示页面', url: plan + '#page=25'
        }
      }
    }
  };

  function object(id) {
    const images = {
      catalogue: [archive + 'christies-price-list.jpg', archive + 'christies-cover.jpg'],
      morisot: [painting],
      platform: [archive + 'platform-plan-cover.jpg', 'assets/platform-artists.jpg']
    };
    return `<span class="desk-still still-${id}" aria-hidden="true">
      <span class="desk-assembly">${images[id].map((src,i) => `<img src="${src}" alt="" draggable="false" style="view-transition-name:sheet-${id}-${i}">`).join('')}</span>
    </span>`;
  }

  function home() {
    return `<div class="desk-intro">
      <div><p class="desk-kicker">钟家沂的研究桌</p><h1 tabindex="-1">你想先翻开<br><em>哪一份材料？</em></h1></div>
      <div class="desk-note"><img src="assets/life-photo.jpg" alt="钟家沂在展厅观看艺术装置"><p>我从商务经济学走进艺术市场，<br>读拍卖图录，也探索艺术与科技的连接。</p></div>
    </div>
    <div class="desk-shelf">${Object.entries(materials).map(([id,m]) => `
      <a class="desk-file theme-${id}" href="#desk/${id}">
        <span class="desk-file-tab">${m.category}</span>${object(id)}
        <span class="desk-file-caption"><span class="desk-file-date">${m.date}</span>
          <strong>${m.title}</strong><span class="desk-file-prompt">${m.prompt}</span></span>
      </a>`).join('')}</div>`;
  }

  function crumbs(id,m,q) {
    return `<nav class="desk-crumbs" aria-label="探索路径"><a href="#desk">研究桌首页</a>
      <span aria-hidden="true">/</span>${q ? `<a href="#desk/${id}">${m.title}</a><span aria-hidden="true">/</span><span aria-current="page">${q.label}</span>` : `<span aria-current="page">${m.title}</span>`}</nav>`;
  }

  function questions(id,m) {
    return `${crumbs(id,m)}<div class="desk-open theme-${id}">
      <div class="desk-material">${object(id)}<p>${m.date}<span>${m.category}</span></p></div>
      <section class="desk-questions"><p class="desk-kicker">${m.category} · ${m.role}</p>
        <h1 tabindex="-1">${m.title}</h1><p class="desk-intro-copy">${m.intro}</p>
        <h2>你想先了解什么？</h2>
        <div class="desk-question-list">${Object.entries(m.questions).map(([key,q]) =>
          `<a href="#desk/${id}/${key}"><strong>${q.question}</strong><span>${q.action}</span></a>`).join('')}</div>
        <a class="desk-back" href="#desk">换一份材料</a>
      </section></div>`;
  }

  function evidence(id,key,q) {
    if (q.chart) return `<div class="desk-chart" role="img" aria-label="三件作品占全年成交额的 90.16%，其他作品占 9.84%">
      <p>2013 年 · 莫里索作品成交额</p><b>90.16<span>%</span></b><div class="desk-bar"><i></i></div>
      <div class="desk-chart-key"><span>三件作品</span><span>其余 9.84%</span></div></div>`;
    if (q.fields) return `<div class="desk-fields"><h2>图录数据库拟收录字段</h2><dl>${q.fields.map(([k,v]) =>
      `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>`;
    const sheet = {records:'sheet-catalogue-0',sales:'sheet-morisot-0',artists:'sheet-platform-1'}[key];
    return `<div class="desk-facsimile"><img src="${q.image}" alt="${q.alt}" style="view-transition-name:${sheet || 'evidence-'+id}"></div>`;
  }

  function answer(id,m,key) {
    const q = m.questions[key];
    return `${crumbs(id,m,q)}<article class="desk-answer theme-${id}">
      <figure class="desk-evidence">${evidence(id,key,q)}<figcaption>${q.caption}</figcaption></figure>
      <div class="desk-finding"><p class="desk-kicker">${m.title} · ${q.label}</p><h1 tabindex="-1">${q.title}</h1>
        <p class="desk-intro-copy">${q.text}</p>
        ${q.facts ? `<dl class="desk-facts">${q.facts.map(([k,v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
        ${q.note ? `<p class="desk-note-small">${q.note}</p>` : ''}
        <div class="desk-source"><p>${m.credit} · ${m.role}</p><a class="desk-source-link" href="${q.url}" target="_blank" rel="noopener">${m.sourceLabel}<small>${id === 'morisot' ? '新标签页' : 'PDF · 新标签页'}</small></a></div>
        <div class="desk-return"><a href="#desk/${id}">换个问题</a><a href="#desk">换一份材料</a><button type="button" data-copy-link>复制此页链接</button></div>
        <span class="sr-only" role="status" data-copy-status></span>
      </div></article>${q.next ? `<a class="desk-thread" href="${q.next[0]}"><small>沿着这条线索</small><strong>${q.next[1]}</strong></a>` : ''}
      ${id === 'platform' ? '<a class="desk-further" href="?view=cv#platform-model">继续读项目的运营与商业模式</a>' : ''}`;
  }

  function route() {
    const hash = location.hash;
    if (!hash && new URLSearchParams(location.search).get('view') !== 'cv') return [];
    if (hash !== '#desk' && !hash.startsWith('#desk/')) return null;
    const [id,key] = hash.slice(1).split('/').slice(1);
    if (!Object.hasOwn(materials,id)) return [];
    return Object.hasOwn(materials[id].questions,key) ? [id,key] : [id];
  }

  let displayed = null;
  let transition = null;
  let saveTimer = 0;
  const focusTargets = 'a[href], button, input';
  function remember() {
    if (!displayed || displayed !== location.href) return;
    const control = root.contains(document.activeElement) ? document.activeElement.closest(focusTargets) : null;
    const focus = control ? [...root.querySelectorAll(focusTargets)].indexOf(control) : -1;
    const y = window.scrollY;
    if (history.state?.deskPosition?.y !== y || history.state?.deskPosition?.focus !== focus) {
      history.replaceState({...history.state, deskPosition:{y,focus}}, '');
    }
  }

  function display(parts,restore,focus) {
    const [id,key] = parts;
    const m = materials[id];
    page.innerHTML = !m ? home() : key ? answer(id,m,key) : questions(id,m);
    document.title = (key ? m.questions[key].label + ' · ' + m.title : m?.title || '个人研究桌') + '｜钟家沂';
    displayed = location.href;
    const target = restore?.focus >= 0 ? root.querySelectorAll(focusTargets)[restore.focus] : null;
    if (focus) (target || page.querySelector('h1')).focus({preventScroll:true});
    window.scrollTo({top:restore?.y || 0,behavior:'instant'});
  }

  function sync({animate=false, restore=false, focus=true}={}) {
    transition?.skipTransition();
    const parts = route();
    const active = parts !== null;
    const wasActive = !root.hidden;
    document.body.classList.toggle('exploring',active);
    root.hidden = !active;
    if ('scrollRestoration' in history) history.scrollRestoration = active ? 'manual' : 'auto';
    if (!active) {
      displayed = null;
      document.title = originalTitle;
      if (wasActive) window.dispatchEvent(new Event('resize'));
      return;
    }
    const address = location.href;
    const position = restore && history.state?.deskPosition;
    const update = () => { if (address === location.href) display(parts,position,focus); };
    if (animate && document.startViewTransition && !document.body.classList.contains('reduced')) {
      document.documentElement.classList.toggle('opening-sheet',parts.length === 2 && !!page.querySelector('.desk-open'));
      transition = document.startViewTransition(update);
      const current = transition;
      current.finished.finally(() => {
        if (transition !== current) return;
        document.documentElement.classList.remove('opening-sheet');
        transition = null;
      });
    } else update();
  }

  root.addEventListener('click',event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    remember();
    if (!link.getAttribute('href').startsWith('#desk')) return;
    event.preventDefault();
    if (location.hash === link.hash) return;
    history.pushState(null,'',link.hash);
    sync({animate:true});
  });
  window.addEventListener('scroll',() => {
    if (saveTimer || !displayed) return;
    saveTimer = setTimeout(() => { saveTimer = 0; remember(); },160);
  },{passive:true});
  root.addEventListener('focusin',remember);
  window.addEventListener('pagehide',remember);
  window.addEventListener('popstate',() => sync({restore:true}));
  window.addEventListener('hashchange',() => {
    if (displayed !== location.href && (displayed || route())) sync({restore:true});
  });
  page.addEventListener('click',async event => {
    const button = event.target.closest('[data-copy-link]');
    if (!button) return;
    try {
      await navigator.clipboard.writeText(location.href);
      button.textContent = '链接已复制';
      if (button.isConnected) page.querySelector('[data-copy-status]').textContent = '已复制此页链接';
    } catch {
      if (!button.isConnected) return;
      let field = page.querySelector('.desk-copy-url');
      if (!field) {
        field = document.createElement('input');
        field.className = 'desk-copy-url';
        field.readOnly = true;
        field.setAttribute('aria-label','此页链接，可手动复制');
        button.parentElement.after(field);
      }
      field.value = location.href;
      button.textContent = '手动复制链接';
      field.focus();
      field.select();
    }
  });
  const motion = document.querySelector('#desk-motion');
  motion.addEventListener('click',() => document.querySelector('#motion').click());
  document.addEventListener('cv:motion',event => {
    motion.setAttribute('aria-pressed',String(event.detail.reduced));
    if (event.detail.reduced) transition?.skipTransition();
  });
  sync({restore:true,focus:false});
})();
