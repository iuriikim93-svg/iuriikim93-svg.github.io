// Optional portfolio metrics. No tag or pixel before opt-in. Exclusions run first.
(() => {
  'use strict';
  const page = new URL(location.href);
  if (page.protocol !== 'https:' || !['kimyu.ru','www.kimyu.ru'].includes(page.hostname)) return;
  const id = 115293166, key = 'kimyu.metrics.v1', testKey = key + '.check';
  const mode = page.searchParams.get('metrics');
  const get = () => { try { return localStorage.getItem(key); } catch { return 'blocked'; } };
  const set = value => {
    try { localStorage.setItem(key, value); return get() === value; } catch { return false; }
  };
  if (mode === 'off' || mode === 'check' || mode === 'reset') {
    try {
      page.searchParams.delete('metrics');
      history.replaceState(history.state,'',page.href);
    } catch { /* Still exclude this visit. */ }
  }
  if (mode === 'off') {
    const ok = set('owner');
    const note = document.createElement('p');
    note.textContent = ok ? 'Посещения из этого браузера исключены из статистики kimyu.ru.' :
      'Хранилище недоступно. Аналитика для этого посещения отключена.';
    note.setAttribute('role','status');
    note.style.cssText='position:fixed;left:12px;bottom:12px;max-width:85vw;z-index:3000;background:#173f39;color:white;padding:13px;border-radius:10px;font:15px/1.5 system-ui';
    document.body.append(note);
    setTimeout(() => note.remove(), 9500);
    return;
  }
  try {
    if (mode === 'reset') {
      sessionStorage.removeItem(testKey);
      localStorage.removeItem(key);
    }
    if (mode === 'check') sessionStorage.setItem(testKey,'1');
    if (mode === 'check' || sessionStorage.getItem(testKey) || navigator.webdriver ||
        navigator.globalPrivacyControl || ['blocked','owner'].includes(get())) return;
  } catch { return; }

  const book = page.pathname.match(/^\/books\/([a-z0-9-]+)\/(?:index\.html)?$/)?.[1];
  const section = book || page.pathname.split('/')[1].replace('index.html','') || 'home';
  const chapter = () => document.querySelector('article[id]:not([hidden])')?.id;
  let active = false;
  function start() {
    if (active || get() !== 'yes') return;
    if (document.visibilityState === 'hidden') {
      document.addEventListener('visibilitychange', start, {once:true});
      return;
    }
    active = true;
    const queue = window.ym = window.ym || function(){ (queue.a=queue.a||[]).push(arguments); };
    queue.l = Date.now();
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id;
    tag.referrerPolicy = 'no-referrer';
    document.head.append(tag);
    const safe = new URL(page.pathname, page.origin);
    for (const k of ['utm_source','utm_medium','utm_campaign','utm_content']) {
      const v = page.searchParams.get(k);
      if (v && /^[a-z0-9_-]{1,70}$/i.test(v)) safe.searchParams.set(k,v);
    }
    let source = '';
    try { source = new URL(document.referrer).origin + '/'; } catch { /* Direct visit. */ }
    window.ym(id,'init',{ssr:true,webvisor:false,clickmap:false,trackLinks:false,
      accurateTrackBounce:true,trackHash:false,referrer:source,url:safe.href});
    const goal = (name,data={}) => {
      if (active && get()==='yes') window.ym(id,'reachGoal',name,{portfolio:{[name]:{page:section,...data}}});
    };
    let lastChapter;
    const chapterChanged = () => {
      const next = chapter();
      if (!next || next === lastChapter) return;
      lastChapter = next;
      goal('case_chapter',{book,chapter:next});
    };
    if (book) {
      goal('case_view',{book,format:'book'});
      if (chapter() === 'readme') lastChapter='readme';
      else chapterChanged();
      window.addEventListener('hashchange',()=>queueMicrotask(chapterChanged));
    }
    function click(event) {
      if (event.button !== 0 && event.button !== 1) return;
      const el = event.target.closest?.('button[data-case],a');
      if (!el) return;
      if (el.dataset.case) {
        goal('case_view',{book:el.dataset.case,format:'brief'});
      } else if (el.hasAttribute('download')) {
        goal('material_download',{book:book||section,chapter:chapter()||'overview',
          file:el.getAttribute('download')||el.dataset.asset||'material'});
      } else if (el.protocol === 'mailto:') goal('contact_email');
      else if (el.hostname === 't.me') goal('contact_telegram');
      else if (el.hostname === 'github.com') goal('contact_github');
    }
    document.addEventListener('click',click,true);
    document.addEventListener('auxclick',e=>{ if (e.button===1) click(e); },true);
  }

  // The footer button also lets a visitor withdraw permission later.
  const slot = document.querySelector('footer .base,aside#side') || document.body;
  const host = document.createElement('div');
  document.body.append(host);
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
    :host{font:14px/1.45 system-ui,sans-serif;color:#213e3b;text-align:left;letter-spacing:normal;text-transform:none}
    button{font:inherit;cursor:pointer;color:#115749;background:transparent;border:0;padding:0}
    a{text-decoration:underline;text-underline-offset:3px;color:#115749}
    section{position:fixed;bottom:14px;right:14px;z-index:1500;box-sizing:border-box;width:min(410px,calc(100vw - 28px));max-height:68vh;overflow:auto;background:#fffefa;color:#193936;padding:14px 17px;border:1px solid #c5d6cd;box-shadow:0 6px 26px #142c2724;border-radius:15px}
    p{margin:0 0 11px}strong{font-weight:650}section button{padding:8px 14px;border:1px solid #a1b9b1;border-radius:8px;font-weight:600;background:white}
    .choices{display:flex;flex-wrap:wrap;gap:8px}#yes{background:#115749;color:white;border-color:#115749}
    button:focus-visible,a:focus-visible{outline:3px solid #d7913e;outline-offset:2px}
    @media(max-width:550px){section{font-size:13px;padding:12px 14px;bottom:10px}section button{min-height:40px}}
    @media print{:host{display:none}}
    </style>
    <section id="prefs" aria-label="Статистика сайта" hidden>
      <p><strong>Статистика портфолио</strong></p>
      <p>Чтобы узнать, какие кейсы полезны, я использую Яндекс Метрику. С вашего согласия она использует cookie и получает данные об устройстве, просмотрах, скачиваниях и кликах. <a href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener noreferrer">Подробнее</a></p>
      <div class="choices"><button type="button" id="yes">Разрешить</button><button type="button" id="no">Отказаться</button></div>
    </section>`;
  const panel=root.querySelector('section'), prefs=document.createElement('button');
  prefs.textContent='Настройки аналитики';
  prefs.type='button';
  prefs.style.cssText='font:13px/1.5 system-ui;color:inherit;text-decoration:underline;text-underline-offset:3px;padding:9px 0;border:none;background:none;cursor:pointer';
  slot.append(prefs);
  panel.hidden = !!get();
  prefs.onclick = event => {
    event.stopPropagation();
    panel.hidden = !panel.hidden;
    if (!panel.hidden) root.querySelector('#no').focus();
  };
  function choose(value) {
    panel.hidden=true;
    const ok=set(value);
    if (value === 'yes' && ok) start();
    else if (active) { active=false; location.reload(); }
  }
  root.querySelector('#yes').onclick=()=>choose('yes');
  root.querySelector('#no').onclick=()=>choose('no');
  window.addEventListener('storage',e=>{
    if ((e.key===key || e.key===null) && get()!=='yes' && active) {
      active=false; location.reload();
    }
  });
  if (get()==='yes') start();
})();
