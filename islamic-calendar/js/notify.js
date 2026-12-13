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
  /* Native adhan: exact alarms + foreground service (alarm stream, exclusive focus) */
  const AD = (m, o) => cap.nativePromise('Adhan', m, o || {});
  function adhanModeFor(e, n) {
    return !!(n.sound && e && e.kind === 'prayer' && ((n.prayerSound || {})[e.prayer] || 'chime') === 'adhan');
  }
  /* Next `days` of full-adhan prayer entries for the native scheduler (pure over N.schedule output) */
  N.buildAdhanList = function (days) {
    const n = IC.S.get('notif');
    if (!n.enabled) return [];
    const voice = n.adhanVoice || 'adhan1';
    const NAMES = { fajr: ['الفجر', 'Fajr'], sunrise: ['الشروق', 'Sunrise'], dhuhr: ['الظهر', 'Dhuhr'], asr: ['العصر', 'Asr'], maghrib: ['المغرب', 'Maghrib'], isha: ['العشاء', 'Isha'] };
    const today = IC.today(), from = Date.now() + 5000, out = [];
    for (let d = 0; d < (days || 7); d++) {
      let entries = [];
      try { entries = N.schedule(IC.D.add(today, d)); } catch (e) { entries = []; }
      for (const e of entries) {
        const t = e.at.getTime();
        if (!isNaN(t) && t > from && adhanModeFor(e, n)) {
          const nm = NAMES[e.prayer] || ['', ''];
          out.push({ prayer: e.prayer, at: t, voice, title: e.title, body: e.body || '', prayerAr: nm[0], prayerEn: nm[1], timeText: IC.fmtTime(new Date(t)) });
        }
      }
    }
    out.sort((a, b) => a.at - b.at);
    return out.slice(0, 64);
  };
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

  /* Adhan playback while the app is open (audio/adhan1.mp3, audio/adhan2.mp3) */
  let adhanEl = null;
  N.stopAdhan = function () {
    if (adhanEl) { try { adhanEl.pause(); adhanEl.currentTime = 0; } catch (e) { /* already stopped */ } adhanEl = null; }
    if (N.native) AD('stopAdhan').catch(() => null);
  };
  /* Full-screen adhan screen permission (Android 14+ does not grant it
     automatically; without it the adhan screen never appears over the
     lock screen — the 2.0.2 Fajr failure). */
  N.fullScreenGranted = function () {
    if (!N.native) return Promise.resolve(true);
    return AD('canUseFullScreenIntent').then(r => !r || r.granted !== false).catch(() => true);
  };
  N.openFullScreenSettings = function () {
    if (N.native) AD('openFullScreenSettings').catch(() => null);
  };
  N.needsFullScreen = function () {
    if (!N.native) return false;
    const n = IC.S.get('notif');
    if (!n.enabled || !n.sound) return false;
    return ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].some(k =>
      n.prayers[k] && ((n.prayerSound || {})[k] || 'chime') === 'adhan');
  };
  N.playAdhan = function (voice) {
    N.stopAdhan();
    const v = voice || IC.S.get('notif.adhanVoice') || 'adhan1';
    try {
      adhanEl = new Audio('audio/' + v + '.mp3');
      adhanEl.preload = 'auto';
      const p = adhanEl.play();
      if (p && p.catch) p.catch(() => { adhanEl = null; chime(); });
      adhanEl.addEventListener('error', () => { adhanEl = null; chime(); });
      adhanEl.addEventListener('ended', () => { adhanEl = null; });
    } catch (e) { adhanEl = null; chime(); }
  };
  /* Sound for a fired reminder: per-prayer choice for prayer-time alerts, chime otherwise */
  function soundFor(entry) {
    if (!IC.S.get('notif.sound')) return;
    if (entry && entry.kind === 'prayer') {
      const mode = (IC.S.get('notif.prayerSound') || {})[entry.prayer] || 'chime';
      /* On Android the native service plays the adhan; WebView audio would double it */
      if (mode === 'adhan') { if (!N.native) N.playAdhan(); return; }
      if (mode === 'off') return;
    }
    chime();
  }

  N.send = function (title, body, tag, entry) {
    const inbox = IC.S.get('inbox') || [];
    inbox.unshift({ ts: Date.now(), title, body: body || '', read: false });
    IC.S.set('inbox', inbox.slice(0, 40));
    banner(title, body);
    soundFor(entry);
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
          key: 'p-' + k, at: t[k], win: WIN, kind: 'prayer', prayer: k,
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
    /* Azkar: prayer-relative (Fajr/Asr + offset minutes) or a fixed clock time */
    const azkarAt = (mode, offset, clock, prayerKey) => (mode === 'time' || !t[prayerKey] ? at(clock) : new Date(t[prayerKey].getTime() + (+offset || 0) * 60000));
    if (n.azkarM) out.push({ key: 'azkar-m', at: azkarAt(n.azkarMMode, n.azkarMOffset, n.azkarMTime, 'fajr'), win: 3 * 36e5, title: IC.L('أذكار الصباح', 'Morning adhkar'), body: IC.L('حان وقت أذكار الصباح', 'Time for your morning remembrance'), go: ['azkarList', { id: 'morning' }] });
    const azkarEAt = n.azkarEMode === 'maghrib' && t.maghrib ? new Date(t.maghrib.getTime() - (+n.azkarEOffset || 0) * 60000) : azkarAt(n.azkarEMode, n.azkarEOffset, n.azkarETime, 'asr');
    if (n.azkarE) out.push({ key: 'azkar-e', at: azkarEAt, win: 3 * 36e5, title: IC.L('أذكار المساء', 'Evening adhkar'), body: IC.L('حان وقت أذكار المساء', 'Time for your evening remembrance'), go: ['azkarList', { id: 'evening' }] });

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
    /* Major occasions: remind `eventLead` days ahead (1/3/7), at the evening reminder time */
    const lead = [1, 3, 7].includes(+n.eventLead) ? +n.eventLead : 1;
    const majors = [
      { id: 'ramadan', m: 9, d: 1, on: n.ramadan, name: ['رمضان', 'Ramadan'], body: IC.L('بحسب التقويم المعتمد لديك — ويثبت دخول الشهر برؤية الهلال. لا تنسَ تبييت النية.', 'According to your calendar setting; the month is confirmed by moon sighting. Remember to make your intention tonight.') },
      { id: 'fitr', m: 10, d: 1, on: n.eidFitr, name: ['عيد الفطر', 'Eid al-Fitr'], body: IC.L('أخرج زكاة الفطر قبل صلاة العيد، وتقبّل الله طاعتك.', 'Give Zakat al-Fitr before the Eid prayer, and may Allah accept your worship.') },
      { id: 'arafah', m: 12, d: 9, on: n.arafah, name: ['يوم عرفة', 'the Day of ‘Arafah'], body: IC.L('صيامه يكفّر السنة الماضية والباقية — صحيح مسلم', 'Fasting it expiates the past year and the coming year — Sahih Muslim') },
      { id: 'adha', m: 12, d: 10, on: n.eidAdha, name: ['عيد الأضحى', 'Eid al-Adha'], body: IC.L('يوم النحر — صلاة العيد ثم الأضحية لمن استطاع.', 'The Day of Sacrifice — Eid prayer, then the sacrifice for those who are able.') },
      { id: 'ashura', m: 1, d: 10, on: n.ashura, name: ['يوم عاشوراء', '‘Ashura'], body: IC.L('يُستحب صيام التاسع مع العاشر؛ وصيام عاشوراء يكفّر السنة التي قبله — صحيح مسلم', 'It is recommended to fast the 9th with the 10th; fasting ‘Ashura expiates the previous year — Sahih Muslim') }
    ];
    for (const ev of majors) {
      if (!ev.on) continue;
      covered.add(ev.id);
      for (const y of [h.y, h.y + 1]) {
        const g = IC.H.toG(y, ev.m, ev.d);
        if (!g || IC.D.diff(g, today) !== lead) continue;
        const when = lead === 1 ? IC.L('غداً ', 'Tomorrow: ') : IC.L(`بعد ${IC.N(lead)} أيام: `, `In ${lead} days: `);
        dayBefore('lead-' + ev.id, when + IC.L(ev.name[0], ev.name[1]), ev.body + ' — ' + IC.fmtH({ y, m: ev.m, d: ev.d }));
      }
    }
    if (n.whiteDays && th.d === 13 && info.white && th.m !== 9) dayBefore('white', IC.L('غداً أول الأيام البيض', 'The White Days start tomorrow'), IC.L(`صيام ١٣ و١٤ و١٥ من ${IC.hm(th.m)} سنّة`, `Fasting the 13th–15th of ${IC.hm(th.m)} is a Sunnah`));
    if (n.monThu && info.monThu && th.m !== 9) dayBefore('monthu', IC.L(`غداً ${IC.wd(info.dow)}`, `Tomorrow is ${IC.wd(info.dow)}`), IC.L('صيام الاثنين والخميس سنّة', 'Fasting Mondays and Thursdays is a Sunnah'));
    if (n.dhulHijjah !== false && th.m === 12 && th.d === 1) dayBefore('dhulhijjah', IC.L('غداً أول عشر ذي الحجة', 'The first ten of Dhul-Hijjah start tomorrow'), IC.L('صيام التسع الأوائل سنّة، والعمل الصالح فيها أحب إلى الله', 'Fasting the first nine days is a Sunnah; righteous deeds in them are most beloved to Allah'));
    if (n.shawwal6 !== false && th.m === 10 && th.d === 2) dayBefore('shawwal6', IC.L('الست من شوال', 'Six days of Shawwal'), IC.L('من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر — صحيح مسلم', 'Whoever fasts Ramadan and follows it with six of Shawwal, it is as if he fasted the year — Sahih Muslim'));
    if (n.ashura && th.m === 1 && th.d === 9) dayBefore('tasua', IC.L('غداً تاسوعاء', 'Tomorrow is Tasu\u2018a'), IC.L('يُستحب صيام التاسع مع عاشوراء — صحيح مسلم', 'It is recommended to fast the 9th with \u2018Ashura — Sahih Muslim'));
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
        N.send(e.title, e.body, e.key, e);
      } else if (now >= a + e.win) { fired.keys.push(e.key); changed = true; }
    }
    if (changed) IC.S.set('fired', fired);
  };
  /* Native: replace the pending system notifications with the next 7 days of reminders */
  let syncTimer = null, channelsReady = false;
  /* Android 8+ plays the channel's sound; one channel per adhan voice (channel sounds are immutable) */
  function ensureChannels() {
    if (channelsReady) return Promise.resolve();
    channelsReady = true;
    const mk = (id, name, sound) => LN('createChannel', { id, name, description: name, importance: 5, visibility: 1, vibration: true, sound }).catch(() => null);
    return Promise.all([
      mk('prayers-adhan1', 'Prayer adhan — Madinah', 'adhan1'),
      mk('prayers-adhan2', 'Prayer adhan — Makkah', 'adhan2'),
      mk('prayers-adhan3', 'Prayer adhan — Studio', 'adhan3'),
      mk('prayers-chime', 'Prayer reminders', 'default'),
      mk('reminders', 'Reminders', 'default')
    ]);
  }
  function nativeSoundFor(e) {
    const n = IC.S.get('notif');
    if (!n.sound) return { channelId: 'reminders' };
    if (e.kind === 'prayer') {
      const mode = (n.prayerSound || {})[e.prayer] || 'chime';
      if (mode === 'adhan') { const v = n.adhanVoice || 'adhan1'; return { channelId: 'prayers-' + v, sound: v }; }
      if (mode === 'off') return { channelId: 'reminders' };
      return { channelId: 'prayers-chime' };
    }
    return { channelId: 'reminders' };
  }
  N.syncNative = function () {
    if (!N.native) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      ensureChannels().then(() => LN('getPending')).then(r => (r && r.notifications && r.notifications.length ? LN('cancel', { notifications: r.notifications.map(x => ({ id: x.id })) }) : null)).catch(() => null).then(() => {
        if (!IC.S.get('notif.enabled') || nativePerm !== 'granted') { AD('cancelAdhans').catch(() => null); return null; }
        const n = IC.S.get('notif');
        const today = IC.today(), from = Date.now() + 5000, list = [], adhanFallback = [];
        for (let d = 0; d < 7; d++) {
          const day = IC.D.add(today, d), base = (Math.floor(day.getTime() / 864e5) % 20000) * 100;
          let entries = [];
          try { entries = N.schedule(day); } catch (e) { entries = []; }
          entries.forEach((e, i) => {
            const t = e.at.getTime();
            if (isNaN(t) || t <= from) return;
            const item = Object.assign({ id: base + i, title: e.title, body: e.body || '', schedule: { at: new Date(t).toISOString(), allowWhileIdle: true } }, nativeSoundFor(e));
            /* Full-adhan prayers go to the native foreground service, not a notification sound */
            if (adhanModeFor(e, n)) adhanFallback.push(item); else list.push(item);
          });
        }
        list.sort((a, b) => (a.schedule.at < b.schedule.at ? -1 : 1));
        const scheduleLn = items => (items.length ? LN('schedule', { notifications: items.slice(0, 150) }) : null);
        return AD('scheduleAdhans', { adhans: N.buildAdhanList(7) })
          .then(() => scheduleLn(list))
          .catch(() => scheduleLn(list.concat(adhanFallback))); /* plugin unavailable: old channel-sound behavior */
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
      if (/^(notif|city|method|asr|highLat|imsakMin|timeAdjust|hijri|lang|digits|timeFormat|personal)/.test(path)) N.syncNative();
    };
  };
  N.testAdhan = function () {
    /* Android: play through the native service (same path as a real
       prayer adhan, including the full adhan screen). Web: in-app audio. */
    if (N.native) {
      const v = IC.S.get('notif.adhanVoice') || 'adhan1';
      const NAMES = { fajr: ['الفجر', 'Fajr'], sunrise: ['الشروق', 'Sunrise'], dhuhr: ['الظهر', 'Dhuhr'], asr: ['العصر', 'Asr'], maghrib: ['المغرب', 'Maghrib'], isha: ['العشاء', 'Isha'] };
      let prayerAr = '', prayerEn = '', timeText = '';
      try {
        const nx = IC.P.next();
        if (nx && nx.next && NAMES[nx.next.key]) { prayerAr = NAMES[nx.next.key][0]; prayerEn = NAMES[nx.next.key][1]; timeText = IC.fmtTime(nx.next.time); }
      } catch (e) { /* screen falls back to generic labels */ }
      AD('playNow', { voice: v, prayer: 'test', prayerAr, prayerEn, timeText, title: IC.L('تجربة الأذان', 'Adhan test'), body: IC.L('هكذا سيصلك الأذان وقت الصلاة', 'This is how the adhan will play at prayer time') })
        .catch(() => N.playAdhan());
      return;
    }
    N.playAdhan();
  };
  N.test = function () {
    if (N.native && nativePerm === 'granted') LN('schedule', { notifications: [{ id: 1999999, title: IC.L('تنبيه تجريبي', 'Test reminder'), body: IC.L('إشعار من النظام — سيصلك هكذا حتى والتطبيق مغلق', 'System notification — this is how it arrives even when the app is closed'), schedule: { at: new Date(Date.now() + 4000).toISOString(), allowWhileIdle: true } }] }).catch(() => null);
    N.send(IC.L('تنبيه تجريبي', 'Test reminder'), IC.L('هكذا ستظهر تنبيهات التقويم الإسلامي', 'This is how Islamic Calendar reminders will appear'), 'test');
  };
  N.unread = () => (IC.S.get('inbox') || []).filter(x => !x.read).length;
})(window.IC);
