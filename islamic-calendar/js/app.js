/* App shell, navigation and timers */
(function (IC) {
  'use strict';
  const { L, icon } = IC;
  const TABS = [
    ['home', 'home', () => L('الرئيسية', 'Home')], ['calendar', 'calendar', () => L('التقويم', 'Calendar')], ['events', 'star', () => L('المناسبات', 'Occasions')],
    ['azkar', 'beads', () => L('الأذكار', 'Adhkar')], ['more', 'grid', () => L('المزيد', 'More')]
  ];
  const TAB_OF = { azkarList: 'azkar', tasbih: 'azkar', event: 'events' };
  let stack = [{ name: 'home', params: {} }];
  let current = null, lastDay = '';
  const standalone = (() => { try { return window.top === window; } catch (e) { return false; } })();

  IC.applySettings = function () {
    const root = document.documentElement, lang = IC.S.get('lang'), theme = IC.S.get('theme');
    root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (theme === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', theme);
    root.style.setProperty('--scale', IC.S.get('fontScale'));
    document.title = L('نور: التقويم الإسلامي', 'Noor: Islamic Calendar');
  };

  function shell() {
    IC.$('#app').innerHTML = `<div class="shell">
      <div class="stage"><header class="topbar"><button class="icon-btn" id="back" hidden>${icon('back', 'flip')}</button><h1 id="title"></h1><div class="actions" id="actions"></div></header>
      <main id="view" tabindex="-1"></main></div>
      <nav class="tabbar" id="tabbar"></nav></div>
      <div id="modals"></div><div id="toasts" aria-live="polite"></div>`;
    IC.$('#back').addEventListener('click', () => IC.back());
    IC.$('#tabbar').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) IC.tab(b.dataset.tab); });
    IC.$('#actions').addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const a = b.dataset.act;
      if (current && current.topActions && current.topActions[a]) current.topActions[a](b);
      else if (a === 'inbox') IC.go('inbox');
      else if (a === 'prefs') IC.go('prefs');
    });
  }

  function render(resetScroll) {
    const top = stack[stack.length - 1], view = IC.$('#view');
    const keep = resetScroll ? 0 : (top.scroll || 0);
    if (current && current.unmount) { try { current.unmount(); } catch (e) { /* ignore */ } }
    let v;
    try { v = IC.views[top.name](top.params || {}); }
    catch (err) {
      console.error(err);
      v = { title: L('حدث خطأ', 'Something went wrong'), html: `<div class="card empty">${icon('info')}<p>${L('تعذّر عرض هذه الصفحة. عُد إلى الرئيسية وحاول مرة أخرى.', 'This page could not be displayed. Go back home and try again.')}</p><button class="btn" id="err-home">${L('الرئيسية', 'Home')}</button></div>`, mount(r) { IC.$('#err-home', r).addEventListener('click', () => IC.tab('home')); } };
    }
    current = v;
    const root = document.createElement('div');
    root.className = 'page page-' + top.name;
    root.innerHTML = v.html;
    view.className = v.viewClass || '';
    view.replaceChildren(root);
    IC.$('#title').textContent = v.title || '';
    IC.$('#actions').innerHTML = v.actions || '';
    const back = IC.$('#back');
    back.hidden = stack.length < 2;
    back.setAttribute('aria-label', L('رجوع', 'Back'));
    const activeTab = TAB_OF[stack[0].name] || stack[0].name;
    const lead = TABS.some(t => t[0] === stack[0].name) ? stack[0].name : 'more';
    IC.$('#tabbar').innerHTML = `<div class="brand">${icon('crescent')}</div>` + TABS.map(t => `<button class="tab ${t[0] === (TABS.some(x => x[0] === activeTab) ? activeTab : lead) ? 'on' : ''}" data-tab="${t[0]}" ${t[0] === activeTab ? 'aria-current="page"' : ''}>${icon(t[1])}<span>${t[2]()}</span></button>`).join('');
    try { if (v.mount) v.mount(root); } catch (err) { console.error(err); }
    view.scrollTop = keep;
  }
  const remember = () => { const v = IC.$('#view'); if (v && stack.length) stack[stack.length - 1].scroll = v.scrollTop; };

  IC.go = function (name, params) {
    if (!IC.views[name]) return;
    remember();
    stack.push({ name, params: params || {} });
    if (standalone) { try { history.pushState({ ic: stack.length }, ''); } catch (e) { /* ignore */ } }
    render(true);
  };
  IC.replace = function (name, params) { stack[stack.length - 1] = { name, params: params || {} }; render(true); };
  IC.tab = function (name) { stack = [{ name, params: {} }]; render(true); };
  function pop() { if (stack.length > 1) { stack.pop(); render(false); return true; } return false; }
  IC.back = function () {
    if (standalone && history.state && history.state.ic) { history.back(); return; }
    pop();
  };
  IC.refresh = function (resetScroll) { if (!resetScroll) remember(); render(!!resetScroll); };
  IC.onInbox = function () { if (stack[stack.length - 1].name === 'home' || stack[stack.length - 1].name === 'inbox') IC.refresh(); };

  function splash(done) {
    const el = document.createElement('div');
    el.id = 'splash';
    el.innerHTML = `<div class="splash-in"><svg viewBox="0 0 512 512" aria-hidden="true"><path d="M330 356a124 124 0 1 1-52-236 100 100 0 0 0 52 236z" fill="#E3C57C"/><path d="M352 170l12 28 30 3-23 20 7 30-26-16-26 16 7-30-23-20 30-3z" fill="#F7F1DF"/></svg>
      <h1>${L('نور: التقويم الإسلامي', 'Noor: Islamic Calendar')}</h1><p>${L('Noor: Islamic Calendar', 'نور: التقويم الإسلامي')}</p></div>
      <div class="splash-sign"><span>${L('تصميم وتطوير', 'Designed & developed by')}</span><b lang="ar">محمد عبدالناصر</b></div>`;
    document.body.appendChild(el);
    let gone = false;
    const hide = () => { if (gone) return; gone = true; el.classList.add('out'); setTimeout(() => { el.remove(); done(); }, 350); };
    el.addEventListener('click', hide);
    setTimeout(hide, 2200);
  }
  function start() {
    IC.applySettings();
    shell();
    lastDay = IC.D.ymd(IC.today());
    render(true);
    splash(() => {
      /* Location is automatic: ask once on first launch, then refresh quietly on later launches */
      if (!IC.S.get('locAsked')) { IC.S.set('locAsked', true); IC.cmp.locate(); }
      else if (IC.S.get('locMode') === 'auto' && IC.S.get('saveLocation') !== false) IC.cmp.locate(null, true);
    });
    window.addEventListener('popstate', () => { const m = IC.$('.modal-wrap'); if (m) m.remove(); pop(); });
    let n = 0;
    setInterval(() => {
      if (document.hidden) { if (++n % 20 === 0) IC.Notify.tick(); return; }
      const day = IC.D.ymd(IC.today());
      if (day !== lastDay) { lastDay = day; IC.refresh(); }
      if (current && current.tick) { try { current.tick(IC.$('#view').firstElementChild); } catch (e) { /* ignore */ } }
      if (++n % 20 === 0) IC.Notify.tick();
    }, 1000);
    setTimeout(() => IC.Notify.tick(), 1500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { IC.Notify.tick(); if (current && current.tick) IC.refresh(); } });
    /* Travelling with automatic location: re-check the position on
       resume when the last fix is stale, so prayer times follow the
       user to the new city without a manual refresh. */
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      if (IC.S.get('locMode') === 'auto' && IC.S.get('saveLocation') !== false
        && Date.now() - (+IC.S.get('lastFixAt') || 0) > 30 * 60000) IC.cmp.locate(null, true);
    });
    window.addEventListener('online', () => IC.toast(L('عاد الاتصال بالإنترنت', 'Back online')));
    window.addEventListener('offline', () => IC.toast(L('لا يوجد اتصال — الوظائف الأساسية تعمل دون إنترنت', 'Offline — core features still work'), 3500));
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios && standalone && !navigator.standalone && !IC.S.get('iosHint')) {
      setTimeout(() => {
        IC.S.set('iosHint', true);
        IC.modal({
          title: L('تثبيت التطبيق على iPhone', 'Install on iPhone'),
          html: `<ol class="prose" style="padding-inline-start:1.2rem;margin:0"><li>${L('اضغط زر المشاركة أسفل Safari (المربع والسهم).', 'Tap the Share button at the bottom of Safari (the square with an arrow).')}</li><li>${L('اختر «إضافة إلى الشاشة الرئيسية».', 'Choose “Add to Home Screen”.')}</li><li>${L('اضغط «إضافة»، ثم افتح التطبيق من أيقونته.', 'Tap “Add”, then open the app from its icon.')}</li></ol><p class="muted small">${L('بعد التثبيت يفتح التطبيق بملء الشاشة ويعمل دون إنترنت.', 'Once installed, the app opens full screen and works offline.')}</p>`,
          footer: `<button class="btn" data-act="close">${L('فهمت', 'Got it')}</button>`
        });
      }, 2500);
    }
    if (IC.Notify.native) {
      IC.Notify.initNative();
      document.addEventListener('visibilitychange', () => { if (!document.hidden) IC.Notify.syncNative(); });
      try {
        window.Capacitor.addListener('App', 'backButton', () => {
          const m = IC.$('.modal-wrap');
          if (m) { m.remove(); return; }
          if (stack.length > 1) IC.back();
          else window.Capacitor.nativePromise('App', 'exitApp', {}).catch(() => null);
        });
      } catch (e) { /* default back behaviour */ }
    }
    if (!IC.Notify.native && standalone && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').then(reg => IC.Notify.setRegistration(reg)).catch(() => { /* offline cache unavailable */ });
    }
    if (IC.S.get('locMode') === 'auto' && IC.S.get('saveLocation') === false) {
      const c = IC.S.get('city'); if (c.gps) IC.S.set('city', Object.assign({}, IC.nearestCity(c.lat, c.lng).city));
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window.IC);
