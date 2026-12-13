/* Core: storage, language, formatting, dates, UI primitives */
window.IC = window.IC || {};
(function (IC) {
  'use strict';

  /* ---------- Storage (single JSON document in localStorage, in-memory fallback) ---------- */
  const KEY = 'islamic-calendar.v1';
  const DEFAULTS = {
    lang: 'ar', theme: 'auto', fontScale: 1, digits: 'arab', timeFormat: '12',
    city: { ar: 'مكة المكرمة', en: 'Makkah', cc: 'SA', lat: 21.4225, lng: 39.8262, tz: 'Asia/Riyadh' },
    locMode: 'manual', saveLocation: true,
    method: 'makkah', asr: 'shafi', highLat: 'angle', imsakMin: 10, autoMethod: true, timeAdjust: 0,
    hijriMethod: 'umalqura', hijriOffset: 0,
    notif: {
      enabled: true, sound: true,
      prayers: { fajr: true, sunrise: false, dhuhr: true, asr: true, maghrib: true, isha: true },
      /* Per-prayer sound at the prayer time: 'adhan' (full call), 'chime' (short tone) or 'off' */
      prayerSound: { fajr: 'adhan', sunrise: 'chime', dhuhr: 'adhan', asr: 'adhan', maghrib: 'adhan', isha: 'adhan' },
      adhanVoice: 'adhan1',
      before: 10, atTime: true,
      /* Azkar reminders: mode 'fajr'/'asr' = minutes after that prayer; mode 'time' = fixed clock time */
      azkarM: true, azkarMMode: 'fajr', azkarMOffset: 30, azkarMTime: '06:30',
      azkarE: true, azkarEMode: 'asr', azkarEOffset: 30, azkarETime: '17:00',
      whiteDays: true, monThu: true, arafah: true, ashura: true, events: true, ramadan: true,
      dhulHijjah: true, shawwal6: true,
      eidFitr: true, eidAdha: true, eventLead: 1,
      suhoor: true, suhoorBefore: 45, iftar: true, dayTime: '20:00'
    },
    tasbih: { phrase: 0, custom: '', target: 33, count: 0, total: 0, vibrate: true, rounds: 0 },
    quran: { last: null, bookmarks: [], font: 1.6, night: false, translation: true },
    azkarProgress: {}, personal: [], tasks: { custom: [], done: {} },
    ramadan: {}, khatma: { juz: [] }, zakat: {}, inbox: [], fired: {}, fastLog: {}
  };
  let mem = {};
  let storageOk = true;
  function load() {
    try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { mem = {}; storageOk = false; }
  }
  let saveTimer = null;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(mem)); storageOk = true; }
      catch (e) { storageOk = false; }
    }, 60);
  }
  function dig(obj, parts) {
    let o = obj;
    for (const p of parts) { if (o == null || typeof o !== 'object') return undefined; o = o[p]; }
    return o;
  }
  IC.S = {
    get(path) {
      const parts = path.split('.');
      const v = dig(mem, parts);
      if (v !== undefined) return v;
      const d = dig(DEFAULTS, parts);
      return d === undefined ? undefined : JSON.parse(JSON.stringify(d));
    },
    set(path, val) {
      const parts = path.split('.');
      let o = mem; let d = DEFAULTS;
      for (let i = 0; i < parts.length - 1; i++) {
        const p = parts[i];
        d = d && typeof d === 'object' ? d[p] : undefined;
        if (o[p] == null || typeof o[p] !== 'object') {
          o[p] = d && typeof d === 'object' && !Array.isArray(d) ? JSON.parse(JSON.stringify(d)) : {};
        }
        o = o[p];
      }
      o[parts[parts.length - 1]] = val;
      persist();
    },
    exportAll() { return JSON.stringify({ app: 'islamic-calendar', version: 1, exported: new Date().toISOString(), data: mem }, null, 1); },
    importAll(text) {
      const j = JSON.parse(text);
      if (!j || j.app !== 'islamic-calendar' || typeof j.data !== 'object') throw new Error('bad');
      mem = j.data; persist();
    },
    reset() { mem = {}; persist(); },
    ok() { return storageOk; }
  };
  load();
  /* Migration: users who had customised a fixed azkar clock time keep it (new default is prayer-relative) */
  if (mem.notif && typeof mem.notif === 'object') {
    if (mem.notif.azkarMMode === undefined && mem.notif.azkarMTime && mem.notif.azkarMTime !== '06:30') mem.notif.azkarMMode = 'time';
    if (mem.notif.azkarEMode === undefined && mem.notif.azkarETime && mem.notif.azkarETime !== '17:00') mem.notif.azkarEMode = 'time';
  }

  /* ---------- Language & numbers ---------- */
  IC.lang = () => IC.S.get('lang');
  IC.isAr = () => IC.lang() === 'ar';
  IC.L = (ar, en) => (IC.lang() === 'ar' ? ar : (en == null ? ar : en));
  const AR_DIG = '٠١٢٣٤٥٦٧٨٩';
  IC.N = function (v) {
    const s = String(v);
    if (IC.lang() === 'ar' && IC.S.get('digits') === 'arab') return s.replace(/\d/g, d => AR_DIG[d]);
    return s;
  };
  IC.parseNum = function (s) {
    if (typeof s === 'number') return s;
    s = String(s || '').replace(/[٠-٩]/g, d => AR_DIG.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[,٬\s]/g, '').replace('٫', '.');
    const n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  };
  IC.money = v => IC.N((Math.round(v * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }));
  IC.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Names ---------- */
  IC.WD = {
    ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    arS: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
    enS: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  };
  IC.GM = {
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    enS: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  };
  IC.HM = {
    ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
    en: ['Muharram', 'Safar', 'Rabi‘ al-Awwal', 'Rabi‘ al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Sha‘ban', 'Ramadan', 'Shawwal', 'Dhu al-Qa‘dah', 'Dhu al-Hijjah']
  };
  IC.wd = (i, short) => IC.WD[IC.lang() + (short ? 'S' : '')][i];
  IC.gm = (m, short) => (IC.lang() === 'en' && short ? IC.GM.enS : IC.GM[IC.lang()])[m - 1];
  IC.hm = m => IC.HM[IC.lang()][m - 1];

  /* ---------- Dates: a calendar day is a Date at UTC midnight ---------- */
  const DAY = 864e5;
  IC.D = {
    make: (y, m, d) => new Date(Date.UTC(y, m - 1, d)),
    add: (dt, n) => new Date(dt.getTime() + n * DAY),
    diff: (a, b) => Math.round((a.getTime() - b.getTime()) / DAY),
    ymd: dt => dt.toISOString().slice(0, 10),
    parse(s) {
      const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s || '');
      if (!m) return null;
      const d = IC.D.make(+m[1], +m[2], +m[3]);
      return d.getUTCMonth() === +m[2] - 1 ? d : null;
    },
    dow: dt => dt.getUTCDay(),
    parts: dt => ({ y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() })
  };
  /* Zone helpers */
  const zf = {};
  function zoneFmt(tz) {
    if (!zf[tz]) {
      try {
        zf[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
      } catch (e) { zf[tz] = null; }
    }
    return zf[tz];
  }
  IC.zoneParts = function (instant, tz) {
    const f = tz && zoneFmt(tz);
    if (!f) {
      return { y: instant.getFullYear(), m: instant.getMonth() + 1, d: instant.getDate(), h: instant.getHours(), mi: instant.getMinutes(), s: instant.getSeconds() };
    }
    const o = {};
    for (const p of f.formatToParts(instant)) o[p.type] = +p.value;
    return { y: o.year, m: o.month, d: o.day, h: o.hour % 24, mi: o.minute, s: o.second };
  };
  /* Instant for a wall-clock time in a zone */
  IC.zoned = function (y, m, d, h, mi, tz) {
    let guess = Date.UTC(y, m - 1, d, h, mi);
    for (let i = 0; i < 2; i++) {
      const p = IC.zoneParts(new Date(guess), tz);
      const shown = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi);
      guess -= shown - Date.UTC(y, m - 1, d, h, mi);
    }
    return new Date(guess);
  };
  IC.tz = () => IC.S.get('city').tz || undefined;
  IC.today = function () {
    const p = IC.zoneParts(new Date(), IC.tz());
    return IC.D.make(p.y, p.m, p.d);
  };
  IC.fmtTime = function (instant, withSec) {
    if (!instant || isNaN(instant)) return '—';
    const p = IC.zoneParts(instant, IC.tz());
    const mm = String(p.mi).padStart(2, '0');
    const ss = withSec ? ':' + String(p.s).padStart(2, '0') : '';
    if (IC.S.get('timeFormat') === '24') return IC.N(String(p.h).padStart(2, '0') + ':' + mm + ss);
    const h = p.h % 12 || 12;
    return IC.N(h + ':' + mm + ss) + ' ' + (p.h < 12 ? IC.L('ص', 'AM') : IC.L('م', 'PM'));
  };
  IC.fmtG = function (dt, opts) {
    const p = IC.D.parts(dt);
    const s = IC.isAr() ? `${p.d} ${IC.gm(p.m)} ${p.y}` : `${IC.gm(p.m)} ${p.d}, ${p.y}`;
    return IC.N(s) + (opts && opts.era === false ? '' : IC.L(' م', ''));
  };
  IC.fmtH = function (h, opts) {
    const s = `${h.d} ${IC.hm(h.m)} ${h.y}`;
    return IC.N(s) + (opts && opts.era === false ? '' : IC.L(' هـ', ' AH'));
  };
  IC.dur = function (ms) {
    if (ms < 0) ms = 0;
    const s = Math.floor(ms / 1000);
    const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
    return IC.N(String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0'));
  };
  IC.durWords = function (ms) {
    if (ms < 0) ms = 0;
    const m = Math.round(ms / 60000), h = Math.floor(m / 60), r = m % 60;
    if (h && r) return IC.N(h) + IC.L(' س ', 'h ') + IC.N(r) + IC.L(' د', 'm');
    if (h) return IC.N(h) + IC.L(' ساعة', 'h');
    return IC.N(r) + IC.L(' دقيقة', ' min');
  };
  IC.daysWord = function (n) {
    if (IC.isAr()) {
      if (n === 0) return 'اليوم';
      if (n === 1) return 'يوم واحد';
      if (n === 2) return 'يومان';
      if (n >= 3 && n <= 10) return IC.N(n) + ' أيام';
      return IC.N(n) + ' يوماً';
    }
    return n === 0 ? 'Today' : n + (n === 1 ? ' day' : ' days');
  };

  /* ---------- Icons (inline SVG, 24px stroke) ---------- */
  const P = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    star: '<path d="M12 3.5 14.2 9l5.8.4-4.5 3.7 1.5 5.7L12 15.6 6.9 18.8l1.5-5.7L4 9.4 9.8 9z"/>',
    beads: '<circle cx="12" cy="5" r="2"/><circle cx="18" cy="9" r="2"/><circle cx="17" cy="16" r="2"/><circle cx="7" cy="16" r="2"/><circle cx="6" cy="9" r="2"/><path d="M12 18v3"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    back: '<path d="M9 5l7 7-7 7"/>',
    prev: '<path d="M9 5l7 7-7 7"/>', next: '<path d="M15 5l-7 7 7 7"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    bellOff: '<path d="M6 16.5V11a6 6 0 0 1 9.5-4.9M18 11v5.5l1.5 2H8"/><path d="M10 20.5a2 2 0 0 0 4 0M4 4l16 16"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    sunrise: '<path d="M4 18h16M7 14a5 5 0 0 1 10 0M12 4v4M9.5 6.5 12 4l2.5 2.5M3 14h1.5M19.5 14H21"/>',
    sunset: '<path d="M4 18h16M7 14a5 5 0 0 1 10 0M12 8V4M9.5 5.5 12 8l2.5-2.5M3 14h1.5M19.5 14H21"/>',
    pin: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5v13"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    swap: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
    coins: '<ellipse cx="9" cy="8" rx="5.5" ry="3"/><path d="M3.5 8v4c0 1.7 2.5 3 5.5 3M3.5 12v4c0 1.7 2.5 3 5.5 3 1 0 2-.1 2.800-.4"/><ellipse cx="15.500" cy="14.500" rx="5" ry="2.800"/><path d="M10.500 14.500v3.500c0 1.500 2.200 2.800 5 2.800s5-1.300 5-2.800v-3.500"/>',
    check: '<path d="m5 12.5 4.500 4.500L19 7.500"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M5 7h14M9.500 7V4.500h5V7M7 7l.8 12.500h8.400L17 7"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    bookmark: '<path d="M7 4h10v16l-5-3.500L7 20z"/>',
    reset: '<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400"/><path d="M4 4v4h4"/>',
    cake: '<path d="M4 20h16M5.500 20v-7h13v7M5.500 16c2 1.500 4.500-1.500 6.500 0s4.500-1.500 6.500 0M12 13V9.500M12 6.500v.2"/>',
    days: '<path d="M4 7h16M4 12h16M4 17h10"/><circle cx="18.500" cy="17" r="1.800"/>',
    tasks: '<path d="m4 6.500 1.800 1.800L9 5M4 13l1.800 1.800L9 11.500M12.500 7h7.500M12.500 13.500h7.500M4.500 19.500h.2M12.500 19.500h7.500"/>',
    crescent: '<path d="M17.500 16.500A8 8 0 1 1 13 3.500a6.500 6.500 0 0 0 4.500 13z"/><path d="m18 6 .7 1.600 1.700.2-1.300 1.100.4 1.700-1.500-.9-1.500.9.4-1.700-1.300-1.100 1.700-.2z"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.500v.3"/>',
    copy: '<rect x="8" y="8" width="11.500" height="11.500" rx="2"/><path d="M5 15.500V6a1.500 1.500 0 0 1 1.500-1.500H15"/>',
    globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.500 3.500 5.500 3.500 8.500s-1 6-3.500 8.500c-2.500-2.500-3.500-5.500-3.500-8.500s1-6 3.500-8.500z"/>',
    shield: '<path d="M12 3.500 5 6v5.500c0 4.500 3 7.500 7 9 4-1.500 7-4.500 7-9V6z"/>',
    save: '<path d="M12 4v10.500M7.500 10.500l4.500 4.500 4.500-4.500M5 19.500h14"/>',
    text: '<path d="M5 18 9.500 6l4.500 12M6.500 14.500h6M15.500 18l2.500-7 2.500 7M16.300 16h3.400"/>',
    user: '<circle cx="12" cy="8.500" r="3.500"/><path d="M5 20c.5-4 3.500-6 7-6s6.500 2 7 6"/>',
    mosque: '<path d="M4 20V11M20 20V11M2.500 20h19M4 11c0-1 .7-1.500.7-2.500M20 11c0-1-.7-1.500-.7-2.500M7 20v-5.500c0-3.500 2.500-4.500 5-7.500 2.500 3 5 4 5 7.500V20M12 7V4.500M10.500 20v-3a1.500 1.500 0 0 1 3 0v3"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    list: '<path d="M8 6.500h12M8 12h12M8 17.500h12M4 6.500h.2M4 12h.2M4 17.500h.2"/>',
    fork: '<path d="M7 3.500v6a2 2 0 0 0 4 0v-6M9 9.500V20.500M16.500 20.500V3.500c-2 1.500-3 4-3 7.500h3"/>',
    heart: '<path d="M12 19.500C7 16 4 13 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500c0 3.500-3 6.500-8 10z"/>'
  };
  IC.icon = (name, cls) => `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;

  /* ---------- DOM helpers ---------- */
  IC.$ = (sel, root) => (root || document).querySelector(sel);
  IC.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  /* Delegated events: click -> data-act, change/input -> data-ch */
  IC.bind = function (root, handlers) {
    const click = handlers.click || {}, change = handlers.change || {}, input = handlers.input || {};
    root.addEventListener('click', e => {
      const el = e.target.closest('[data-act]');
      if (!el || !root.contains(el)) return;
      const fn = click[el.dataset.act];
      if (fn) fn(el, e);
    });
    root.addEventListener('change', e => {
      const el = e.target.closest('[data-ch]');
      if (el && change[el.dataset.ch]) change[el.dataset.ch](el, e);
    });
    root.addEventListener('input', e => {
      const el = e.target.closest('[data-ch]');
      if (el && input[el.dataset.ch]) input[el.dataset.ch](el, e);
    });
  };

  /* ---------- Toast ---------- */
  IC.toast = function (msg, ms) {
    let host = IC.$('#toasts');
    if (!host) return;
    const t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    host.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, ms || 2600);
  };

  /* ---------- Modal / sheet ---------- */
  IC.modal = function (opts) {
    const host = IC.$('#modals');
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap';
    wrap.innerHTML = `<div class="modal ${opts.cls || ''}" role="dialog" aria-modal="true" aria-label="${IC.esc(opts.title || '')}">
      <div class="modal-head"><h3>${IC.esc(opts.title || '')}</h3>
      <button class="icon-btn" data-act="close" aria-label="${IC.L('إغلاق', 'Close')}">${IC.icon('close')}</button></div>
      <div class="modal-body">${opts.html || ''}</div>
      ${opts.footer ? `<div class="modal-foot">${opts.footer}</div>` : ''}</div>`;
    const close = () => { wrap.remove(); if (opts.onClose) opts.onClose(); };
    wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
    const handlers = Object.assign({ click: {} }, opts.handlers || {});
    handlers.click = Object.assign({ close }, handlers.click || {});
    IC.bind(wrap, handlers);
    host.appendChild(wrap);
    const api = { el: wrap, close, body: IC.$('.modal-body', wrap) };
    if (opts.onMount) opts.onMount(api);
    return api;
  };
  IC.confirm = function (msg, onYes, yesLabel) {
    const m = IC.modal({
      title: IC.L('تأكيد', 'Confirm'), cls: 'small',
      html: `<p class="confirm-msg">${IC.esc(msg)}</p>`,
      footer: `<button class="btn ghost" data-act="close">${IC.L('إلغاء', 'Cancel')}</button><button class="btn danger" data-act="yes">${IC.esc(yesLabel || IC.L('نعم، متأكد', 'Yes'))}</button>`,
      handlers: { click: { yes() { m.close(); onYes(); } } }
    });
  };
  IC.copy = function (text) {
    const done = () => IC.toast(IC.L('تم النسخ', 'Copied'));
    try {
      navigator.clipboard.writeText(text).then(done, fallback);
    } catch (e) { fallback(); }
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { IC.toast(IC.L('تعذّر النسخ', 'Could not copy')); }
      ta.remove();
    }
  };
  IC.vibrate = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* unsupported */ } };

  /* Small shared pieces */
  IC.ui = {
    toggle: (key, on, label) => `<label class="switch"><input type="checkbox" data-ch="${key}" ${on ? 'checked' : ''} aria-label="${IC.esc(label || '')}"><span></span></label>`,
    seg: (key, value, options) => `<div class="seg" role="tablist">${options.map(o => `<button role="tab" aria-selected="${o[0] === value}" class="${o[0] === value ? 'on' : ''}" data-act="${key}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`,
    select: (key, value, options, id) => `<select class="input" id="${id || key}" data-ch="${key}">${options.map(o => `<option value="${IC.esc(o[0])}" ${String(o[0]) === String(value) ? 'selected' : ''}>${IC.esc(o[1])}</option>`).join('')}</select>`,
    empty: (icon, text) => `<div class="empty">${IC.icon(icon)}<p>${text}</p></div>`
  };
})(window.IC);
