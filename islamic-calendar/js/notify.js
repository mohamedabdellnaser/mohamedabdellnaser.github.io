/* Reminders: prayer times, adhkar, fasting days, occasions, suhoor & iftar.
   Delivered as a system notification when the browser allows it, and always as an in-app alert + inbox entry.
   Reminders are evaluated while the app is open (foreground or background tab / installed PWA). */
(function (IC) {
  'use strict';
  const N = IC.Notify = {};
  let swReg = null;
  N.setRegistration = r => { swReg = r; };
  /* Inside the Android app (Capacitor) reminders are handed to the system, so they fire while the app is closed */
  const cap = window.Capacitor;
  N.native = !!(cap && cap.isNativePlatform && cap.isNativePlatform() && cap.nativePromise);
  let nativePerm = 'default';
  const LN = (m, o) => cap.nativePromise('LocalNotifications', m, o || {});
  const mapPerm = r => (nativePerm = r && r.display === 'granted' ? 'granted' : r && r.display === 'denied' ? 'denied' : 'default');
  N.supported = () => N.native || typeof Notification !== 'undefined';
  N.permission = () => (N.native ? nativePerm : typeof Notification !== 'undefined' ? Notification.permission : 'unsupported');
  N.request = function () {
    if (N.native) return LN('requestPermissions').then(mapPerm, () => 'denied').then(r => { N.syncNative(); return r; });
    if (!N.supported()) return Promise.resolve('unsupported');
    try {
      const r = Notification.requestPermission();
      return r && r.then ? r : Promise.resolve(Notification.permission);
    } catch (e) { return Promise.resolve('denied'); }
  };

  let audio = null;
  function chime() {
    if (!IC.S.get('notif.sound')) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const now = audio.currentTime;
      [[523.25, 0], [659.25, 0.18], [783.99, 0.36]].forEach(([f, t]) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now + t);
        g.gain.exponentialRampToValueAtTime(0.18, now + t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.7);
        o.connect(g); g.connect(audio.destination);
        o.start(now + t); o.stop(now + t + 0.75);
      });
    } catch (e) { /* audio not allowed before a user gesture */ }
  }

  N.send = function (title, body, tag) {
    const inbox = IC.S.get('inbox') || [];
    inbox.unshift({ ts: Date.now(), title, body: body || '', read: false });
    IC.S.set('inbox', inbox.slice(0, 40));
    banner(title, body);
    chime();
    IC.vibrate([120, 60, 120]);
    if (!N.native && N.permission() === 'granted') {
      const opts = { body: body || '', tag: tag || 'ic', lang: IC.lang(), dir: IC.isAr() ? 'rtl' : 'ltr', icon: 'icon.svg', badge: 'icon.svg' };
      try {
        if (swReg && swReg.showNotification) swReg.showNotification(title, opts);
        else new Notification(title, opts);
      } catch (e) {
        try { if (swReg) swReg.showNotification(title, opts); } catch (e2) { /* in-app alert already shown */ }
      }
    }
    if (IC.onInbox) IC.onInbox();
  };
  function banner(title, body) {
    const host = IC.$('#toasts');
    if (!host) return;
    const b = document.createElement('div');
    b.className = 'toast alert'; b.setAttribute('role', 'alert');
    b.innerHTML = `${IC.icon('bell')}<div><strong></strong><span></span></div><button class="icon-btn" aria-label="${IC.L('إغلاق', 'Dismiss')}">${IC.icon('close')}</button>`;
    b.querySelector('strong').textContent = title;
    b.querySelector('span').textContent = body || '';
    b.querySelector('button').addEventListener('click', () => b.remove());
    host.appendChild(b);
    setTimeout(() => b.remove(), 15000);
  }

  /* Build today's reminders */
  N.schedule = function (day) {
    const n = IC.S.get('notif');
    const out = [];
    if (!n.enabled) return out;
    const today = day || IC.today(), p = IC.D.parts(today), tz = IC.tz();
    const t = IC.P.times(today), h = IC.H.fromG(today);
    const city = IC.cityName(IC.S.get('city'));
    const at = hm => { const [a, b] = String(hm || '0:0').split(':').map(Number); return IC.zoned(p.y, p.m, p.d, a || 0, b || 0, tz); };
    const WIN = 30 * 60000;

    for (const k of IC.P.KEYS) {
      if (!n.prayers[k] || !t[k]) continue;
      const nm = IC.P.name(k), tm = IC.fmtTime(t[k]);
      if (n.atTime) {
        out.push({
          key: 'p-' + k, at: t[k], win: WIN,
          title: k === 'sunrise' ? IC.L('وقت الشروق', 'Sunrise') : IC.L('حان الآن وقت صلاة ' + nm, 'It is time for ' + nm + ' prayer'),
          body: IC.L(`${nm} ${tm} — ${city}`, `${nm} ${tm} — ${city}`)
        });
      }
      if (+n.before > 0 && k !== 'sunrise') {
        out.push({
          key: 'pb-' + k, at: new Date(t[k].getTime() - n.before * 60000), win: n.before * 60000,
          title: IC.L(`بقي ${IC.N(n.before)} ${n.before <= 10 ? 'دقائق' : 'دقيقة'} على صلاة ${nm}`, `${n.before} minutes until ${nm}`),
          body: IC.L(`يدخل الوقت ${tm}`, `Begins at ${tm}`)
        });
      }
    }
    if (n.azkarM) out.push({ key: 'azkar-m', at: at(n.azkarMTime), win: 3 * 36e5, title: IC.L('أذكار الصباح', 'Morning adhkar'), body: IC.L('حان وقت أذكار الصباح', 'Time for your morning remembrance'), go: ['azkarList', { id: 'morning' }] });
    if (n.azkarE) out.push({ key: 'azkar-e', at: at(n.azkarETime), win: 3 * 36e5, title: IC.L('أذكار المساء', 'Evening adhkar'), body: IC.L('حان وقت أذكار المساء', 'Time for your evening remembrance'), go: ['azkarList', { id: 'evening' }] });

    if (h.m === 9) {
      if (n.suhoor && t.imsak) {
        out.push({
          key: 'suhoor', at: new Date(t.imsak.getTime() - n.suhoorBefore * 60000), win: n.suhoorBefore * 60000,
          title: IC.L('تنبيه السحور', 'Suhoor reminder'),
          body: IC.L(`بقي ${IC.N(n.suhoorBefore)} دقيقة على الإمساك (${IC.fmtTime(t.imsak)})`, `${n.suhoorBefore} minutes until imsak (${IC.fmtTime(t.imsak)})`)
        });
      }
      if (n.iftar && t.maghrib) {
        out.push({ key: 'iftar', at: t.maghrib, win: WIN, title: IC.L('حان وقت الإفطار', 'Time to break the fast'), body: IC.L('ذهب الظمأ وابتلّت العروق وثبت الأجر إن شاء الله', 'The thirst is gone, the veins are moistened and the reward is assured, if Allah wills') });
      }
    }

    /* The evening before */
    const eve = at(n.dayTime), tomorrow = IC.D.add(today, 1), info = IC.dayInfo(tomorrow), th = info.h;
    const endOfDay = IC.zoned(p.y, p.m, p.d, 23, 59, tz).getTime() - eve.getTime();
    const dayBefore = (key, title, body) => out.push({ key, at: eve, win: Math.max(endOfDay, WIN), title, body });
    const covered = new Set();
    if (n.ramadan && th.m === 9 && th.d === 1) { dayBefore('ramadan', IC.L('غداً أول أيام رمضان', 'Ramadan begins tomorrow'), IC.L('بحسب التقويم المعتمد لديك — ويثبت دخول الشهر برؤية الهلال. لا تنسَ تبييت النية.', 'According to your calendar setting; the month is confirmed by moon sighting. Remember to make your intention tonight.')); covered.add('ramadan'); }
    if (n.arafah && th.m === 12 && th.d === 9) { dayBefore('arafah', IC.L('غداً يوم عرفة', 'Tomorrow is the Day of ‘Arafah'), IC.L('صيامه يكفّر السنة الماضية والباقية — صحيح مسلم', 'Fasting it expiates the past year and the coming year — Sahih Muslim')); covered.add('arafah'); }
    if (n.ashura && th.m === 1 && (th.d === 9 || th.d === 10)) { dayBefore('ashura', th.d === 9 ? IC.L('غداً تاسوعاء وبعده عاشوراء', 'Tomorrow is the 9th of Muharram, then ‘Ashura') : IC.L('غداً يوم عاشوراء', 'Tomorrow is ‘Ashura'), IC.L('صيام عاشوراء يكفّر السنة التي قبله — صحيح مسلم', 'Fasting ‘Ashura expiates the previous year — Sahih Muslim')); covered.add('ashura'); }
    if (n.whiteDays && th.d === 13 && info.white && th.m !== 9) dayBefore('white', IC.L('غداً أول الأيام البيض', 'The White Days start tomorrow'), IC.L(`صيام ١٣ و١٤ و١٥ من ${IC.hm(th.m)} سنّة`, `Fasting the 13th–15th of ${IC.hm(th.m)} is a Sunnah`));
    if (n.monThu && info.monThu && th.m !== 9) dayBefore('monthu', IC.L(`غداً ${IC.wd(info.dow)}`, `Tomorrow is ${IC.wd(info.dow)}`), IC.L('صيام الاثنين والخميس سنّة', 'Fasting Mondays and Thursdays is a Sunnah'));
    if (n.events) {
      for (const e of info.events) {
        if (covered.has(e.id) || (e.days && th.d !== e.d)) continue;
        dayBefore('ev-' + e.id, IC.L('غداً: ' + e.name[0], 'Tomorrow: ' + e.name[1]), IC.fmtH(th));
      }
      for (const pe of info.personal) dayBefore('pe-' + pe.id, IC.L('غداً: ' + pe.title, 'Tomorrow: ' + pe.title), IC.fmtH(th));
    }
    return out;
  };

  N.tick = function () {
    let list;
    try { list = N.schedule(); } catch (e) { return; }
    if (!list.length) return;
    const dayKey = IC.D.ymd(IC.today());
    let fired = IC.S.get('fired') || {};
    if (fired.day !== dayKey) fired = { day: dayKey, keys: [] };
    const now = Date.now();
    let changed = false;
    for (const e of list) {
      const a = e.at.getTime();
      if (isNaN(a) || fired.keys.includes(e.key)) continue;
      if (now >= a && now < a + e.win) {
        fired.keys.push(e.key); changed = true;
        N.send(e.title, e.body, e.key);
      } else if (now >= a + e.win) { fired.keys.push(e.key); changed = true; }
    }
    if (changed) IC.S.set('fired', fired);
  };
  /* Native: replace the pending system notifications with the next 7 days of reminders */
  let syncTimer = null;
  N.syncNative = function () {
    if (!N.native) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      LN('getPending').then(r => (r && r.notifications && r.notifications.length ? LN('cancel', { notifications: r.notifications.map(x => ({ id: x.id })) }) : null)).catch(() => null).then(() => {
        if (!IC.S.get('notif.enabled') || nativePerm !== 'granted') return null;
        const today = IC.today(), from = Date.now() + 5000, list = [];
        for (let d = 0; d < 7; d++) {
          const day = IC.D.add(today, d), base = (Math.floor(day.getTime() / 864e5) % 20000) * 100;
          let entries = [];
          try { entries = N.schedule(day); } catch (e) { entries = []; }
          entries.forEach((e, i) => {
            const t = e.at.getTime();
            if (!isNaN(t) && t > from) list.push({ id: base + i, title: e.title, body: e.body || '', schedule: { at: new Date(t).toISOString(), allowWhileIdle: true } });
          });
        }
        list.sort((a, b) => (a.schedule.at < b.schedule.at ? -1 : 1));
        return list.length ? LN('schedule', { notifications: list.slice(0, 150) }) : null;
      }).catch(() => null);
    }, 1200);
  };
  N.initNative = function () {
    if (!N.native) return;
    LN('checkPermissions').then(mapPerm, () => 'default').then(r => {
      if (r === 'default' && IC.S.get('notif.enabled') && !IC.S.get('askedNotif')) { IC.S.set('askedNotif', true); return N.request(); }
      return r;
    }).then(() => { N.syncNative(); if (IC.refresh) IC.refresh(); });
    const set = IC.S.set;
    IC.S.set = function (path, val) {
      set(path, val);
      if (/^(notif|city|method|asr|highLat|imsakMin|hijri|lang|digits|timeFormat|personal)/.test(path)) N.syncNative();
    };
  };
  N.test = function () {
    if (N.native && nativePerm === 'granted') LN('schedule', { notifications: [{ id: 1999999, title: IC.L('تنبيه تجريبي', 'Test reminder'), body: IC.L('إشعار من النظام — سيصلك هكذا حتى والتطبيق مغلق', 'System notification — this is how it arrives even when the app is closed'), schedule: { at: new Date(Date.now() + 4000).toISOString(), allowWhileIdle: true } }] }).catch(() => null);
    N.send(IC.L('تنبيه تجريبي', 'Test reminder'), IC.L('هكذا ستظهر تنبيهات التقويم الإسلامي', 'This is how Islamic Calendar reminders will appear'), 'test');
  };
  N.unread = () => (IC.S.get('inbox') || []).filter(x => !x.read).length;
})(window.IC);
