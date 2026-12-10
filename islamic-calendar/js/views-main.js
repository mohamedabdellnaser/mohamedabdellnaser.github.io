/* Home, Calendar, Events */
(function (IC) {
  'use strict';
  const { L, N, esc, D, H, P, icon } = IC;
  const C = IC.cmp, V = IC.views = IC.views || {};

  /* ============================ HOME ============================ */
  let fsBannerDone = false; // full-screen adhan permission banner: once per session
  V.home = function () {
    const today = IC.today(), h = H.fromG(today), len = H.monthLen(h.y, h.m), left = len - h.d;
    const times = P.times(today), nx = P.next();
    const ups = IC.upcomingEvents(), up = ups[0];
    const daily = IC.DAILY[Math.floor(today.getTime() / 864e5) % IC.DAILY.length];
    const dt = IC.itemText(daily);
    const city = IC.S.get('city'), info = IC.dayInfo(today);
    const tags = [];
    if (info.friday) tags.push(L('يوم الجمعة', 'Friday'));
    if (info.fast) tags.push(L('اليوم صيام: ', 'Fasting today: ') + IC.tx(info.fast.label));
    const nf = IC.nextFastDay(today, true);
    if (nf) tags.push((nf.inDays === 1 ? L('غداً صيام: ', 'Fasting tomorrow: ') : L('أقرب صيام: ', 'Next fast: ') + IC.wd(nf.info.dow) + ' ' + N(nf.info.h.d) + ' ' + IC.hm(nf.info.h.m) + ' — ') + IC.tx(nf.info.fast.label));
    info.events.forEach(e => tags.push(IC.tx(e.name)));
    info.personal.forEach(p => tags.push(p.title));
    const ram = h.m === 9;
    const nextIsTomorrow = nx && D.diff(nx.next.date, today) > 0;

    const html = `
    <div id="fs-banner"></div>
    <div class="cols">
     <div class="col">
      <section class="card hero" aria-label="${L('تاريخ اليوم', 'Today’s date')}">
        <div class="eyebrow"><span>${IC.wd(D.dow(today))}</span><span class="pill">${left === 0 ? L('آخر يوم في الشهر', 'Last day of the month') : L('باقٍ على نهاية الشهر: ', 'Left in month: ') + IC.daysWord(left)}</span></div>
        <div class="hero-date"><div class="hday num">${N(h.d)}</div>
          <div><div class="hmonth">${IC.hm(h.m)}</div><div class="hyear num">${N(h.y)} ${L('هـ', 'AH')}</div></div></div>
        <div class="monthbar" role="progressbar" aria-valuemin="0" aria-valuemax="${len}" aria-valuenow="${h.d}"><i style="width:${(h.d / len * 100).toFixed(1)}%"></i></div>
        <div class="greg"><span>${IC.fmtG(today)}</span><span class="row" style="gap:.3rem">${icon('pin')}${esc(IC.cityName(city))}</span></div>
        ${tags.length ? `<div class="chips" style="margin-top:.7rem">${tags.map(t => `<span class="pill">${esc(t)}</span>`).join('')}</div>` : ''}
      </section>

      <section class="card" aria-label="${L('مواقيت الصلاة', 'Prayer times')}">
        <div class="card-title"><h2>${L('مواقيت الصلاة', 'Prayer times')}</h2><button class="link" data-act="go" data-v="prayer">${L('التفاصيل', 'Details')}${icon('next', 'flip')}</button></div>
        ${nx ? `<div class="nextp"><div><div class="muted small">${L('الصلاة القادمة', 'Next prayer')}${nextIsTomorrow ? L(' (غداً)', ' (tomorrow)') : ''}</div>
          <div style="font-weight:700;font-size:1.15rem">${P.name(nx.next.key)} · ${IC.fmtTime(nx.next.time)}</div></div>
          <div style="text-align:end"><div class="muted small">${L('الوقت المتبقي', 'Time remaining')}</div><div class="big" id="np-count">--:--:--</div></div></div>`
        : `<div class="note">${icon('info')}<span>${L('تعذّر حساب المواقيت لهذا الموقع. غيّر طريقة الحساب أو خط العرض المرتفع من الإعدادات.', 'Times could not be calculated for this location. Adjust the method or the high-latitude rule in Settings.')}</span></div>`}
        ${C.prayerStrip(times, nx && !nextIsTomorrow ? nx.next.key : null, true)}
      </section>
      ${ram ? `<button class="card tint row" data-act="go" data-v="ramadan" style="text-align:start">${icon('crescent')}<span class="grow"><b>${L('رمضان مبارك', 'Ramadan Mubarak')}</b><br><span class="muted small">${L('اليوم ', 'Day ') + N(h.d) + L(' من رمضان — افتح وضع رمضان', ' of Ramadan — open Ramadan mode')}</span></span>${icon('next', 'flip')}</button>` : ''}
     </div>
     <div class="col">
      ${up ? `<section class="card" aria-label="${L('المناسبة القادمة', 'Next occasion')}">
        <div class="card-title"><h2>${L('المناسبة القادمة', 'Next occasion')}</h2><button class="link" data-act="tab" data-v="events">${L('كل المناسبات', 'All')}${icon('next', 'flip')}</button></div>
        <button class="row" data-act="event" data-id="${up.ev.id}" style="width:100%;text-align:start;margin-bottom:.8rem">
          <span class="lead gold">${icon(up.ev.icon)}</span>
          <span class="grow"><b style="font-size:1.1rem">${esc(IC.tx(up.ev.name))}</b><br><span class="muted small">${IC.wd(D.dow(up.date))}${L('، ', ', ')}${IC.fmtH({ y: up.hy, m: up.ev.m, d: up.ev.d })} · ${IC.fmtG(up.date)}</span></span></button>
        ${up.ongoing ? `<div class="result"><div class="big">${L('اليوم', 'Today')}</div></div>` : C.countdown('ev-count')}
      </section>` : ''}
      <section class="card" aria-label="${L('ذكر اليوم', 'Daily reminder')}">
        <div class="card-title"><h2>${L('ذكر اليوم', 'Daily reminder')}</h2><button class="icon-btn" data-act="copyDaily" aria-label="${L('نسخ', 'Copy')}">${icon('copy')}</button></div>
        <p class="${dt.quran ? 'quran-text' : 'ar-text'}" lang="ar" style="font-size:1.35rem">${esc(dt.ar)}</p>
        ${IC.isAr() ? '' : `<p class="tr-text">${esc(dt.en)}</p>`}
        <p class="src" style="margin-top:.4rem">${N(esc(dt.quran ? dt.ref : IC.tx(daily.s)))}</p>
      </section>
      <div class="quick">
        <button data-act="go" data-v="quran">${icon('book')}${L('القرآن', 'Qur’an')}</button>
        <button data-act="go" data-v="duas">${icon('heart')}${L('الأدعية', 'Duas')}</button>
        <button data-act="go" data-v="tasbih">${icon('beads')}${L('السبحة', 'Tasbih')}</button>
        <button data-act="go" data-v="qibla">${icon('compass')}${L('القبلة', 'Qibla')}</button>

      </div>
     </div>
    </div>`;
    const unread = IC.Notify.unread();
    return {
      title: L('التقويم الإسلامي', 'Islamic Calendar'),
      actions: `<button class="icon-btn" data-act="inbox" aria-label="${L('التنبيهات', 'Reminders')}">${icon('bell')}${unread ? `<span class="badge">${N(unread)}</span>` : ''}</button><button class="icon-btn" data-act="prefs" aria-label="${L('الإعدادات', 'Settings')}">${icon('settings')}</button>`,
      html,
      state: { nextKey: nx ? nx.next.key + nx.next.time.getTime() : '' },
      mount(root) {
        IC.bind(root, {
          click: {
            go: el => IC.go(el.dataset.v), tab: el => IC.tab(el.dataset.v),
            event: el => IC.go('event', { id: el.dataset.id }),
            fastYes: () => { const fl = IC.S.get('fastLog') || {}; const k = D.ymd(cal.sel); if (fl[k] === 1) delete fl[k]; else fl[k] = 1; IC.S.set('fastLog', fl); IC.refresh(); },
            fastMissed: () => { const fl = IC.S.get('fastLog') || {}; const k = D.ymd(cal.sel); if (fl[k] === 2) delete fl[k]; else fl[k] = 2; IC.S.set('fastLog', fl); IC.refresh(); },
            copyDaily: () => IC.copy(dt.ar + '\n' + (dt.quran ? dt.ref : IC.tx(daily.s))),
            fsSettings: () => IC.Notify.openFullScreenSettings()
          }
        });
        /* One-time-per-session warning if the adhan screen cannot
           appear over the lock screen (full-screen permission). */
        if (!fsBannerDone && IC.Notify.needsFullScreen()) {
          IC.Notify.fullScreenGranted().then(granted => {
            fsBannerDone = true;
            if (granted) return;
            const slot = IC.$('#fs-banner', root);
            if (!slot) return;
            slot.innerHTML = `<section class="card stack" style="border:2px solid var(--gold,#D9A441);margin-bottom:1rem">
              <b>${L('شاشة الأذان لن تظهر والهاتف مقفل', 'The adhan screen will not appear while the phone is locked')}</b>
              <span class="small">${L('اسمح للتطبيق بـ«الإشعارات بملء الشاشة» حتى تظهر شاشة الأذان وزرار الإيقاف فوق شاشة القفل.', 'Allow “Full-screen notifications” for the app so the adhan screen and its Stop button appear over the lock screen.')}</span>
              <div class="row wrap" style="gap:.5rem"><button class="btn sm" data-act="fsSettings">${icon('bell')}${L('فتح الإعدادات', 'Open settings')}</button><button class="btn ghost sm" data-act="go" data-v="notifs">${L('إعدادات التنبيهات', 'Reminder settings')}</button></div>
            </section>`;
            const b1 = slot.querySelector('[data-act="fsSettings"]');
            if (b1) b1.addEventListener('click', () => IC.Notify.openFullScreenSettings());
            const b2 = slot.querySelector('[data-act="go"]');
            if (b2) b2.addEventListener('click', () => IC.go('notifs'));
          });
        }
        this.tick(root);
      },
      tick(root) {
        const cur = P.next();
        if (cur && this.state.nextKey !== cur.next.key + cur.next.time.getTime()) { IC.refresh(); return; }
        const el = IC.$('#np-count', root);
        if (el && cur) el.textContent = IC.dur(cur.next.time.getTime() - Date.now());
        if (up && !up.ongoing) C.tickCountdown(root, 'ev-count', C.dayStart(up.date));
      }
    };
  };

  /* ============================ CALENDAR ============================ */
  const cal = { view: 'month', y: 0, m: 0, sel: null };
  function calInit() {
    if (!cal.sel) { cal.sel = IC.today(); const h = H.fromG(cal.sel); cal.y = h.y; cal.m = h.m; }
  }
  IC.calGoto = function (date, view) {
    cal.sel = date; const h = H.fromG(date); cal.y = h.y; cal.m = h.m;
    if (view) cal.view = view;
  };
  function dayTags(info) {
    const t = [];
    info.events.forEach(e => t.push(`<span class="tag">${esc(IC.tx(e.name))}</span>`));
    info.personal.forEach(p => t.push(`<span class="tag g">${esc(p.title)}</span>`));
    if (info.oddNight) t.push(`<span class="tag">${L('ليلة وترية', 'Odd night')}</span>`);
    if (info.friday) t.push(`<span class="tag g">${L('الجمعة', 'Friday')}</span>`);
    if (info.fast) t.push(`<span class="tag g">${esc(IC.tx(info.fast.label))}</span>`);
    return t.join('');
  }
  function dayPanel(date) {
    const info = IC.dayInfo(date), h = info.h, diff = D.diff(date, IC.today());
    const rel = diff === 0 ? L('اليوم', 'Today') : diff > 0 ? L('بعد ', 'In ') + IC.daysWord(diff) : L('قبل ', '') + IC.daysWord(-diff) + L('', ' ago');
    return `<section class="card" id="day-panel">
      <div class="card-title"><h2>${IC.wd(info.dow)}</h2><span class="chip">${rel}</span></div>
      <div class="kv"><span class="muted">${L('هجري', 'Hijri')}</span><b>${IC.fmtH(h)}</b></div>
      <div class="kv"><span class="muted">${L('ميلادي', 'Gregorian')}</span><b>${IC.fmtG(date)}</b></div>
      ${dayTags(info) ? `<div class="tags" style="margin:.6rem 0 .2rem">${dayTags(info)}</div>` : ''}
      ${info.fast ? `<p class="small" style="margin-top:.4rem"><b>${L('يوم صيام', 'Fasting day')}:</b> ${esc(IC.tx(info.fast.label))}${IC.fastVirtue(info.fast.kind) ? ' — ' + esc(IC.tx(IC.fastVirtue(info.fast.kind))) : ''}</p>` : ''}
      ${info.noFast ? `<p class="small muted" style="margin-top:.4rem">${L('يحرم صيام هذا اليوم.', 'Fasting is prohibited on this day.')}</p>` : ''}
      ${!info.noFast && diff <= 0 ? (() => { const fl = (IC.S.get('fastLog') || {})[D.ymd(date)]; return `<div class="row wrap" style="margin-top:.6rem;gap:.5rem"><button class="btn sm ${fl === 1 ? '' : 'ghost'}" data-act="fastYes">${icon('check')}${L('صمت هذا اليوم', 'I fasted this day')}</button>${info.h.m === 9 ? `<button class="btn sm ${fl === 2 ? '' : 'ghost'}" data-act="fastMissed">${L('أفطرت بعذر (قضاء)', 'Missed with excuse (qada)')}</button>` : ''}</div>`; })() : ''}
      ${info.events.length || info.personal.length ? `<div class="list" style="margin-top:.5rem">${info.events.map(e => `<button class="item" data-act="event" data-id="${e.id}"><span class="lead gold">${icon(e.icon)}</span><span class="grow"><span class="t">${esc(IC.tx(e.name))}</span></span>${icon('next', 'chev')}</button>`).join('')}${info.personal.map(p => `<button class="item" data-act="editPersonal" data-id="${p.id}"><span class="lead">${icon('user')}</span><span class="grow"><span class="t">${esc(p.title)}</span><br><span class="sub">${L('مناسبة شخصية', 'Personal occasion')}</span></span>${icon('next', 'chev')}</button>`).join('')}</div>` : ''}
      <div class="row wrap" style="margin-top:.8rem;gap:.5rem"><button class="btn sm ghost" data-act="addPersonal">${icon('plus')}${L('إضافة مناسبة', 'Add occasion')}</button>
      ${cal.view !== 'day' ? `<button class="btn sm ghost" data-act="dayView">${icon('clock')}${L('مواقيت هذا اليوم', 'Day view')}</button>` : ''}</div>
    </section>`;
  }
  function monthGrid() {
    const first = H.toG(cal.y, cal.m, 1), len = H.monthLen(cal.y, cal.m), start = D.dow(first);
    const total = Math.ceil((start + len) / 7) * 7, today = IC.today();
    let cells = '';
    for (let i = 0; i < total; i++) {
      const date = D.add(first, i - start), info = IC.dayInfo(date), g = D.parts(date);
      const other = i < start || i >= start + len;
      const cls = ['cal-cell', other ? 'other' : '', info.friday ? 'fri' : '', info.white ? 'white' : '', info.h.m === 9 ? 'ram' : '', info.events.length ? 'ev' : '',
        D.diff(date, today) === 0 ? 'today' : '', D.diff(date, cal.sel) === 0 ? 'sel' : ''].join(' ');
      const label = `${IC.wd(info.dow)} ${IC.fmtH(info.h)} — ${IC.fmtG(date)}`;
      cells += `<button class="${cls}" data-act="sel" data-d="${D.ymd(date)}" aria-label="${esc(label)}" ${D.diff(date, cal.sel) === 0 ? 'aria-current="date"' : ''}>
        <span class="hd">${N(info.h.d)}</span><span class="gd">${N(g.d)}${g.d === 1 || i === 0 ? ' ' + IC.gm(g.m, true).slice(0, IC.isAr() ? 20 : 3) : ''}</span>
        ${info.events.length || info.personal.length || info.oddNight || info.fast || info.noFast ? `<span class="dots">${info.events.length || info.oddNight ? '<i></i>' : ''}${info.personal.length ? '<i class="p"></i>' : ''}${info.fast && info.h.m !== 9 ? '<i class="f"></i>' : ''}${info.noFast ? '<i class="x"></i>' : ''}</span>` : ''}</button>`;
    }
    const last = D.add(first, len - 1), a = D.parts(first), b = D.parts(last);
    const range = a.m === b.m ? `${IC.gm(a.m)} ${N(a.y)}` : `${IC.gm(a.m)}${a.y !== b.y ? ' ' + N(a.y) : ''} – ${IC.gm(b.m)} ${N(b.y)}`;
    const evs = [], fasts = [], flog = IC.S.get('fastLog') || {};
    for (let d = 1; d <= len; d++) {
      const date = D.add(first, d - 1), info = IC.dayInfo(date);
      info.events.forEach(e => { if (!e.days || d === e.d) evs.push({ d, date, name: IC.tx(e.name), id: e.id }); });
      info.personal.forEach(p => evs.push({ d, date, name: p.title, pid: p.id }));
      if (info.fast) fasts.push({ d, date, name: IC.tx(info.fast.label), kind: info.fast.kind, logged: flog[D.ymd(date)] });
    }
    return {
      title: `${IC.hm(cal.m)} ${N(cal.y)}`, sub: range,
      body: `<div class="cal-grid" role="grid">${[0, 1, 2, 3, 4, 5, 6].map(i => `<div class="cal-dow ${i === 5 ? 'fri' : ''}">${IC.wd(i, true)}</div>`).join('')}${cells}</div>
        <div class="legend"><span><i style="background:var(--friday)"></i>${L('الجمعة', 'Friday')}</span><span><i style="background:var(--white-day)"></i>${L('الأيام البيض', 'White Days')}</span><span><i style="background:var(--ramadan)"></i>${L('رمضان', 'Ramadan')}</span><span><i style="background:var(--fast);border-radius:50%"></i>${L('يوم صيام', 'Fasting day')}</span><span><i style="background:var(--danger);border-radius:50%"></i>${L('يحرم صيامه', 'Fasting prohibited')}</span><span><i style="background:var(--gold);border-radius:50%"></i>${L('مناسبة', 'Occasion')}</span><span><i style="border:1.5px solid var(--gold)"></i>${L('اليوم', 'Today')}</span></div>`,
      events: evs, fasts
    };
  }
  function weekList() {
    const start = D.add(cal.sel, -D.dow(cal.sel)), today = IC.today();
    let rows = '';
    for (let i = 0; i < 7; i++) {
      const date = D.add(start, i), info = IC.dayInfo(date);
      rows += `<button class="weekrow ${info.friday ? 'fri' : ''} ${D.diff(date, today) === 0 ? 'today' : ''}" data-act="sel" data-d="${D.ymd(date)}">
        <span class="dn"><b class="num">${N(info.h.d)}</b><small>${IC.wd(info.dow, true)}</small></span>
        <span class="grow"><b>${IC.hm(info.h.m)} ${N(info.h.y)}</b><br><span class="muted small">${IC.fmtG(date)}</span><span class="tags">${dayTags(info)}</span></span>
        ${D.diff(date, cal.sel) === 0 ? icon('check') : ''}</button>`;
    }
    const end = D.add(start, 6), hs = H.fromG(start), he = H.fromG(end);
    return {
      title: hs.m === he.m ? `${N(hs.d)} – ${N(he.d)} ${IC.hm(hs.m)} ${N(hs.y)}` : `${N(hs.d)} ${IC.hm(hs.m)} – ${N(he.d)} ${IC.hm(he.m)}`,
      sub: `${IC.fmtG(start, { era: false })} – ${IC.fmtG(end, { era: false })}`, body: rows
    };
  }
  function dayBody() {
    const t = P.times(cal.sel);
    return {
      title: IC.fmtH(H.fromG(cal.sel)), sub: IC.wd(D.dow(cal.sel)) + L('، ', ', ') + IC.fmtG(cal.sel),
      body: `<div class="section-title" style="margin:0 0 .5rem">${L('مواقيت الصلاة في ', 'Prayer times in ') + esc(IC.cityName(IC.S.get('city')))}</div>${C.prayerStrip(t, null, false)}`
    };
  }
  V.calendar = function () {
    calInit();
    const v = cal.view === 'month' ? monthGrid() : cal.view === 'week' ? weekList() : dayBody();
    const html = `
      ${IC.ui.seg('view', cal.view, [['month', L('شهري', 'Month')], ['week', L('أسبوعي', 'Week')], ['day', L('يومي', 'Day')]])}
      <div class="cols"><div class="col">
      <section class="card">
        <div class="cal-nav">
          <button class="icon-btn" data-act="prev" aria-label="${L('السابق', 'Previous')}">${icon('prev', 'flip')}</button>
          <button class="title" data-act="picker" aria-label="${L('اختيار الشهر والسنة', 'Choose month and year')}"><b>${v.title}</b><small>${v.sub}</small></button>
          <button class="icon-btn" data-act="nextp" aria-label="${L('التالي', 'Next')}">${icon('next', 'flip')}</button>
        </div>
        <div style="margin-top:.6rem">${v.body}</div>
      </section>
      </div><div class="col">
      ${dayPanel(cal.sel)}
      ${cal.view === 'month' && v.events.length ? `<section class="card"><div class="card-title"><h2>${L('أحداث هذا الشهر', 'This month')}</h2></div><div class="list">${v.events.map(e => `<button class="item" data-act="sel" data-d="${D.ymd(e.date)}"><span class="lead ${e.pid ? '' : 'gold'} num">${N(e.d)}</span><span class="grow"><span class="t">${esc(e.name)}</span><br><span class="sub">${IC.wd(D.dow(e.date))}${L('، ', ', ')}${IC.fmtG(e.date)}</span></span></button>`).join('')}</div></section>` : ''}
      ${cal.view === 'month' && v.fasts && v.fasts.length ? `<section class="card"><div class="card-title"><h2>${L('أيام الصيام في هذا الشهر', 'Fasting days this month')}</h2><span class="chip">${N(v.fasts.filter(f => f.logged === 1).length)} / ${N(v.fasts.length)} ${L('صمتها', 'fasted')}</span></div>${cal.m === 9 ? `<p class="small muted">${L('كل أيام رمضان صيام. اضغط على أي يوم لتسجيل صيامك أو أيام القضاء.', 'Every day of Ramadan is a fast. Tap a day to log your fast or qada days.')}</p>` : ''}<div class="list">${v.fasts.map(f => `<button class="item" data-act="sel" data-d="${D.ymd(f.date)}"><span class="lead num">${N(f.d)}</span><span class="grow"><span class="t">${esc(f.name)}</span><br><span class="sub">${IC.wd(D.dow(f.date))}${L('، ', ', ')}${IC.fmtG(f.date)}${f.logged === 1 ? ' · ' + L('صمته ✓', 'Fasted ✓') : f.logged === 2 ? ' · ' + L('قضاء', 'Qada') : ''}</span></span></button>`).join('')}</div>${(() => { const fl = IC.S.get('fastLog') || {}; const q = Object.keys(fl).filter(k => fl[k] === 2).length; return q ? `<p class="small" style="margin-top:.5rem"><b>${L('أيام قضاء مسجلة', 'Recorded qada days')}:</b> ${N(q)}</p>` : ''; })()}</section>` : ''}
      <p class="muted small center">${L('طريقة التقويم: ', 'Calendar method: ')}${H.methodName(IC.S.get('hijriMethod'))}${+IC.S.get('hijriOffset') ? L(' · تعديل ', ' · adjusted ') + N((IC.S.get('hijriOffset') > 0 ? '+' : '') + IC.S.get('hijriOffset')) + L(' يوم', ' day') : ''}. ${L('قد تختلف بدايات الشهور بحسب رؤية الهلال.', 'Month starts may differ with moon sighting.')}</p>
      </div></div>`;
    return {
      title: L('التقويم الهجري', 'Hijri Calendar'),
      actions: `<button class="icon-btn" data-act="search" aria-label="${L('بحث عن تاريخ', 'Find a date')}">${icon('search')}</button><button class="btn sm ghost" data-act="today">${L('اليوم', 'Today')}</button>`,
      html,
      mount(root) {
        const step = dir => {
          if (cal.view === 'month') {
            const n = dir > 0 ? H.nextMonth(cal.y, cal.m) : H.prevMonth(cal.y, cal.m);
            if (n.y < H.MIN_Y || n.y > H.MAX_Y) { IC.toast(L('خارج نطاق التقويم المدعوم', 'Outside the supported range')); return; }
            cal.y = n.y; cal.m = n.m;
            const t = H.today();
            cal.sel = t.y === n.y && t.m === n.m ? IC.today() : H.toG(n.y, n.m, 1);
          } else IC.calGoto(D.add(cal.sel, dir * (cal.view === 'week' ? 7 : 1)));
          IC.refresh();
        };
        IC.bind(root, {
          click: {
            view: el => { cal.view = el.dataset.v; IC.calGoto(cal.sel); IC.refresh(); },
            prev: () => step(-1), nextp: () => step(1),
            sel: el => { IC.calGoto(D.parse(el.dataset.d)); IC.refresh(); },
            dayView: () => { cal.view = 'day'; IC.refresh(true); },
            event: el => IC.go('event', { id: el.dataset.id }),
            addPersonal: () => C.personalEditor(cal.sel),
            editPersonal: el => C.personalEditor(null, (IC.S.get('personal') || []).find(p => p.id === el.dataset.id)),
            picker: () => monthPicker()
          }
        });
      },
      topActions: {
        today: () => { IC.calGoto(IC.today()); IC.refresh(true); },
        search: () => calSearch()
      }
    };
  };
  function monthPicker() {
    let y = cal.y;
    const body = () => `<div class="row between"><button class="icon-btn" data-act="yPrev" aria-label="${L('السنة السابقة', 'Previous year')}">${icon('prev', 'flip')}</button>
      <b class="num" style="font-size:1.3rem">${N(y)} ${L('هـ', 'AH')}</b><button class="icon-btn" data-act="yNext" aria-label="${L('السنة التالية', 'Next year')}">${icon('next', 'flip')}</button></div>
      <div class="months">${IC.HM[IC.lang()].map((n, i) => `<button data-act="pickM" data-m="${i + 1}" class="${y === cal.y && i + 1 === cal.m ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>`;
    const m = IC.modal({
      title: L('اختيار الشهر', 'Choose month'), html: body(),
      handlers: {
        click: {
          yPrev() { if (y > H.MIN_Y) { y--; m.body.innerHTML = body(); } },
          yNext() { if (y < H.MAX_Y) { y++; m.body.innerHTML = body(); } },
          pickM(el) { cal.y = y; cal.m = +el.dataset.m; cal.sel = H.toG(cal.y, cal.m, 1); cal.view = 'month'; m.close(); IC.refresh(true); }
        }
      }
    });
  }
  function calSearch() {
    const norm = s => String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْ‘’']/g, '');
    const results = q => {
      const nq = norm(q.trim());
      if (!nq) return `<p class="muted small">${L('اكتب اسم مناسبة (مثل: عرفة، رمضان) لمعرفة موعدها القادم.', 'Type an occasion name (e.g. Arafah, Ramadan) to find its next date.')}</p>`;
      const rows = [];
      IC.EVENTS.forEach(e => {
        if (norm(e.name[0]).includes(nq) || norm(e.name[1]).includes(nq)) { const o = IC.nextOccurrence(e); if (o) rows.push({ name: IC.tx(e.name), date: o.date }); }
      });
      (IC.S.get('personal') || []).forEach(p => { if (norm(p.title).includes(nq)) { const g = IC.nextPersonal(p); if (g) rows.push({ name: p.title, date: g }); } });
      IC.HM.ar.forEach((n, i) => {
        if (norm(n).includes(nq) || norm(IC.HM.en[i]).includes(nq)) {
          const t = H.today(); const y = i + 1 >= t.m ? t.y : t.y + 1;
          rows.push({ name: L('أول ', '1 ') + IC.hm(i + 1) + ' ' + N(y), date: H.toG(y, i + 1, 1) });
        }
      });
      if (!rows.length) return IC.ui.empty('search', L('لا توجد نتائج', 'No results'));
      return '<div class="list">' + rows.map(r => `<button class="item" data-act="jump" data-d="${D.ymd(r.date)}"><span class="lead gold">${icon('calendar')}</span><span class="grow"><span class="t">${esc(r.name)}</span><br><span class="sub">${IC.wd(D.dow(r.date))}${L('، ', ', ')}${IC.fmtH(H.fromG(r.date))} · ${IC.fmtG(r.date)}</span></span></button>`).join('') + '</div>';
    };
    const m = IC.modal({
      title: L('البحث عن تاريخ', 'Find a date'),
      html: `<div class="field"><span>${L('الانتقال إلى تاريخ', 'Go to date')}</span>${C.dateField('cs', cal.sel, 'h')}</div>
        <button class="btn block" data-act="goDate">${L('عرض في التقويم', 'Show in calendar')}</button>
        <label class="field"><span>${L('أو ابحث باسم المناسبة أو الشهر', 'Or search by occasion or month name')}</span><input class="input" type="search" id="cs-q" placeholder="${L('مثال: عاشوراء', 'e.g. Ashura')}"></label>
        <div id="cs-res">${results('')}</div>`,
      handlers: {
        click: {
          goDate() {
            const d = C.readDate(m.el, 'cs');
            if (!d) { IC.toast(L('التاريخ غير صحيح', 'Invalid date')); return; }
            IC.calGoto(d, 'month'); m.close(); IC.refresh(true);
          },
          jump(el) { IC.calGoto(D.parse(el.dataset.d), 'month'); m.close(); IC.refresh(true); }
        }
      },
      onMount(api) {
        C.wireDates(api.el);
        IC.$('#cs-q', api.el).addEventListener('input', e => { IC.$('#cs-res', api.el).innerHTML = results(e.target.value); });
      }
    });
  }

  /* ============================ EVENTS ============================ */
  V.events = function () {
    const ups = IC.upcomingEvents(), today = IC.today();
    const personal = (IC.S.get('personal') || []).map(p => ({ p, date: IC.nextPersonal(p) })).sort((a, b) => (a.date || 9e15) - (b.date || 9e15));
    const first = ups[0];
    const html = `
      ${first ? `<section class="card hero">
        <div class="eyebrow"><span>${L('المناسبة القادمة', 'Next occasion')}</span><span class="pill">${first.ongoing ? L('اليوم', 'Today') : L('بعد ', 'In ') + IC.daysWord(first.days)}</span></div>
        <div class="hmonth" style="margin:.4rem 0 .2rem">${esc(IC.tx(first.ev.name))}</div>
        <div class="hyear">${IC.wd(D.dow(first.date))}${L('، ', ', ')}${IC.fmtH({ y: first.hy, m: first.ev.m, d: first.ev.d })} · ${IC.fmtG(first.date)}</div>
        ${first.ongoing ? '' : `<div style="margin-top:.9rem">${C.countdown('evs-count')}</div>`}
        <button class="btn gold block" style="margin-top:.9rem" data-act="event" data-id="${first.ev.id}">${L('فضلها وأعمالها وأدعيتها', 'Virtues, deeds and supplications')}</button>
      </section>` : ''}
      <div class="note">${icon('info')}<span>${L('التواريخ الميلادية محسوبة بحسب طريقة التقويم المختارة في الإعدادات، وقد تتقدم أو تتأخر يوماً بحسب ثبوت رؤية الهلال في بلدك.', 'Gregorian dates follow the calendar method chosen in Settings and may shift by a day depending on the confirmed moon sighting in your country.')}</span></div>
      <div class="cols"><div class="col">
      <section class="card"><div class="card-title"><h2>${L('المناسبات الإسلامية', 'Islamic occasions')}</h2></div>
        <div class="list">${ups.map(o => `<button class="item" data-act="event" data-id="${o.ev.id}">
          <span class="lead gold">${icon(o.ev.icon)}</span>
          <span class="grow"><span class="t">${esc(IC.tx(o.ev.name))}</span><br>
          <span class="sub">${o.ev.label ? esc(IC.tx(o.ev.label)) : N(o.ev.d) + (o.ev.days ? '–' + N(o.ev.d + o.ev.days - 1) : '') + ' ' + IC.hm(o.ev.m)} ${N(o.hy)} · ${IC.fmtG(o.date)}</span></span>
          <span class="chip ${o.ongoing ? 'on' : ''}">${o.ongoing ? L('اليوم', 'Today') : IC.daysWord(o.days)}</span></button>`).join('')}</div>
      </section>
      </div><div class="col">
      <section class="card"><div class="card-title"><h2>${L('مناسباتي الشخصية', 'My occasions')}</h2><button class="btn sm" data-act="addPersonal">${icon('plus')}${L('إضافة', 'Add')}</button></div>
        ${personal.length ? `<div class="list">${personal.map(x => `<button class="item" data-act="editPersonal" data-id="${x.p.id}"><span class="lead">${icon('user')}</span><span class="grow"><span class="t">${esc(x.p.title)}</span><br><span class="sub">${x.p.cal === 'h' ? N(x.p.d) + ' ' + IC.hm(x.p.m) : N(x.p.d) + ' ' + IC.gm(x.p.m)}${x.p.repeat ? L(' · سنوياً', ' · yearly') : ' ' + N(x.p.y)}${x.date ? ' · ' + IC.fmtG(x.date) : ''}</span></span>
          <span class="chip">${x.date ? IC.daysWord(D.diff(x.date, today)) : L('انتهت', 'Past')}</span></button>`).join('')}</div>`
        : IC.ui.empty('calendar', L('أضف مناسباتك الخاصة (بالهجري أو الميلادي) لتظهر في التقويم ويصلك تذكير بها.', 'Add your own occasions (Hijri or Gregorian) to see them in the calendar and get reminders.'))}
      </section></div></div>`;
    return {
      title: L('المناسبات', 'Occasions'), html,
      mount(root) {
        IC.bind(root, {
          click: {
            event: el => IC.go('event', { id: el.dataset.id }),
            addPersonal: () => C.personalEditor(IC.today()),
            editPersonal: el => C.personalEditor(null, (IC.S.get('personal') || []).find(p => p.id === el.dataset.id))
          }
        });
        this.tick(root);
      },
      tick(root) { if (first && !first.ongoing) C.tickCountdown(root, 'evs-count', C.dayStart(first.date)); }
    };
  };

  V.event = function (params) {
    const ev = IC.eventById(params.id) || IC.EVENTS[0];
    const o = IC.nextOccurrence(ev);
    const quote = q => `<div class="quote"><p class="ar-text" lang="ar" style="font-size:1.3rem">${esc(q.t[0])}</p>${IC.isAr() ? '' : `<p class="tr-text">${esc(q.t[1])}</p>`}<span class="src">${N(esc(IC.tx(q.src)))}</span></div>`;
    const html = `
      <section class="card hero">
        <div class="eyebrow"><span>${ev.label ? esc(IC.tx(ev.label)) : N(ev.d) + (ev.days ? '–' + N(ev.d + ev.days - 1) : '') + ' ' + IC.hm(ev.m)}</span>${o ? `<span class="pill">${o.ongoing ? L('اليوم', 'Today') : L('بعد ', 'In ') + IC.daysWord(o.days)}</span>` : ''}</div>
        <div class="hmonth" style="margin:.4rem 0 .2rem">${esc(IC.tx(ev.name))}</div>
        ${o ? `<div class="hyear">${IC.wd(D.dow(o.date))}${L('، ', ', ')}${IC.fmtH({ y: o.hy, m: ev.m, d: ev.d })} · ${IC.fmtG(o.date)}</div>
        ${o.ongoing ? '' : `<div style="margin-top:.9rem">${C.countdown('e-count')}</div>`}` : ''}
      </section>
      <div class="note">${icon('info')}<span>${L('الموعد محسوب فلكياً وقد يختلف يوماً بحسب ثبوت رؤية الهلال. يبدأ اليوم الهجري من غروب شمس اليوم الذي قبله.', 'The date is calculated and may differ by a day with the confirmed moon sighting. The Hijri day begins at sunset of the preceding day.')}</span></div>
      <div class="cols"><div class="col">
      <section class="card prose"><h2>${L('التعريف بالمناسبة', 'About')}</h2><p>${esc(IC.tx(ev.about))}</p>
        ${ev.ayah ? `<p class="quran-text" lang="ar" style="font-size:1.4rem">${esc(IC.AYAT[ev.ayah])}</p>${IC.isAr() ? '' : `<p class="tr-text">${esc(IC.AYAT_EN[ev.ayah])}</p>`}<span class="src">${esc(IC.ayahRefLabel(ev.ayah))}</span>` : ''}</section>
      <section class="card"><div class="card-title"><h2>${L('فضلها وأهميتها', 'Virtue and significance')}</h2></div>${ev.virtue.map(quote).join('')}</section>
      </div><div class="col">
      <section class="card prose"><h2>${L('الأعمال والعبادات المستحبة', 'Recommended deeds')}</h2><ul>${ev.deeds.map(d => `<li>${esc(IC.tx(d))}</li>`).join('')}</ul></section>
      <section class="card"><div class="card-title"><h2>${L('الأدعية والأذكار', 'Supplications')}</h2></div>
        ${ev.duas.length ? ev.duas.map(quote).join('') : ''}
        ${ev.note ? `<div class="note" style="margin-top:${ev.duas.length ? '.8rem' : '0'}">${icon('info')}<span>${esc(IC.tx(ev.note))}</span></div>` : ''}
        <button class="btn ghost block" style="margin-top:.8rem" data-act="azkar">${L('فتح مكتبة الأدعية', 'Open supplication library')}</button></section>
      </div></div>`;
    return {
      title: IC.tx(ev.name), html,
      mount(root) {
        IC.bind(root, { click: { azkar: () => IC.go('azkarList', { id: 'sunnahdua' }) } });
        this.tick(root);
      },
      tick(root) { if (o && !o.ongoing) C.tickCountdown(root, 'e-count', C.dayStart(o.date)); }
    };
  };
})(window.IC);
