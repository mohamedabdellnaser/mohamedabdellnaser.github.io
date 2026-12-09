/* Shared UI components: date field, countdown, city picker, personal-event editor, dhikr card */
(function (IC) {
  'use strict';
  const { L, N, esc, D, H } = IC;
  const C = IC.cmp = {};

  /* ---------- Date field (Gregorian or Hijri input) ---------- */
  C.dateField = function (id, date, mode) {
    date = date || IC.today(); mode = mode || 'g';
    const h = H.fromG(date);
    const days = Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}" ${h.d === i + 1 ? 'selected' : ''}>${N(i + 1)}</option>`).join('');
    const months = IC.HM[IC.lang()].map((m, i) => `<option value="${i + 1}" ${h.m === i + 1 ? 'selected' : ''}>${esc(m)}</option>`).join('');
    return `<div class="datefield" data-df="${id}" data-mode="${mode}">
      <div class="seg"><button type="button" data-dfm="g" class="${mode === 'g' ? 'on' : ''}">${L('ميلادي', 'Gregorian')}</button><button type="button" data-dfm="h" class="${mode === 'h' ? 'on' : ''}">${L('هجري', 'Hijri')}</button></div>
      <div class="df-g" ${mode === 'g' ? '' : 'hidden'}><input type="date" class="input" id="${id}-g" value="${D.ymd(date)}" min="1900-01-01" max="2077-12-31" aria-label="${L('التاريخ الميلادي', 'Gregorian date')}"></div>
      <div class="df-h" ${mode === 'h' ? '' : 'hidden'}>
        <select class="input" id="${id}-hd" aria-label="${L('اليوم', 'Day')}">${days}</select>
        <select class="input" id="${id}-hm" aria-label="${L('الشهر', 'Month')}">${months}</select>
        <input type="number" class="input" id="${id}-hy" value="${h.y}" min="${H.MIN_Y}" max="${H.MAX_Y}" inputmode="numeric" aria-label="${L('السنة الهجرية', 'Hijri year')}">
      </div>
      <div class="df-echo"></div></div>`;
  };
  C.readDate = function (root, id) {
    const el = IC.$(`[data-df="${id}"]`, root);
    if (!el) return null;
    if (el.dataset.mode === 'g') {
      const d = D.parse(IC.$(`#${id}-g`, el).value);
      if (!d) return null;
      const y = d.getUTCFullYear();
      return y >= 1900 && y <= 2077 ? d : null;
    }
    const y = +IC.$(`#${id}-hy`, el).value, m = +IC.$(`#${id}-hm`, el).value, d = +IC.$(`#${id}-hd`, el).value;
    if (!(y >= H.MIN_Y && y <= H.MAX_Y)) return null;
    return H.toG(y, m, d);
  };
  C.readHijri = function (root, id) {
    const el = IC.$(`[data-df="${id}"]`, root);
    return { y: +IC.$(`#${id}-hy`, el).value, m: +IC.$(`#${id}-hm`, el).value, d: +IC.$(`#${id}-hd`, el).value };
  };
  C.dateMode = (root, id) => IC.$(`[data-df="${id}"]`, root).dataset.mode;
  C.wireDates = function (root, onChange) {
    const echo = el => {
      const id = el.dataset.df, d = C.readDate(root, id), e = IC.$('.df-echo', el);
      e.classList.toggle('err', !d);
      if (!d) { e.textContent = el.dataset.mode === 'h' ? L('هذا التاريخ غير موجود (الشهر ٢٩ يوماً أو السنة خارج النطاق)', 'This date does not exist (29-day month or year out of range)') : L('أدخل تاريخاً صحيحاً بين 1900 و2077', 'Enter a valid date between 1900 and 2077'); return; }
      e.textContent = IC.wd(D.dow(d)) + L('، ', ', ') + (el.dataset.mode === 'g' ? IC.fmtH(H.fromG(d)) : IC.fmtG(d));
    };
    IC.$$('[data-df]', root).forEach(el => {
      echo(el);
      el.addEventListener('click', ev => {
        const b = ev.target.closest('[data-dfm]');
        if (!b || b.dataset.dfm === el.dataset.mode) return;
        const id = el.dataset.df, cur = C.readDate(root, id) || IC.today();
        el.dataset.mode = b.dataset.dfm;
        IC.$$('[data-dfm]', el).forEach(x => x.classList.toggle('on', x === b));
        IC.$('.df-g', el).hidden = el.dataset.mode !== 'g';
        IC.$('.df-h', el).hidden = el.dataset.mode !== 'h';
        const h = H.fromG(cur);
        IC.$(`#${id}-g`, el).value = D.ymd(cur);
        IC.$(`#${id}-hd`, el).value = h.d; IC.$(`#${id}-hm`, el).value = h.m; IC.$(`#${id}-hy`, el).value = h.y;
        echo(el); if (onChange) onChange(id);
      });
      const ch = () => { echo(el); if (onChange) onChange(el.dataset.df); };
      el.addEventListener('change', ch); el.addEventListener('input', ch);
    });
  };

  /* ---------- Countdown ---------- */
  C.dayStart = function (date) { const p = D.parts(date); return IC.zoned(p.y, p.m, p.d, 0, 0, IC.tz()); };
  C.countdown = id => `<div class="countdown num" id="${id}" aria-live="off">
      <div><b data-u="d">–</b><span>${L('يوم', 'days')}</span></div><div><b data-u="h">–</b><span>${L('ساعة', 'hrs')}</span></div>
      <div><b data-u="m">–</b><span>${L('دقيقة', 'min')}</span></div><div><b data-u="s">–</b><span>${L('ثانية', 'sec')}</span></div></div>`;
  C.tickCountdown = function (root, id, target) {
    const el = IC.$('#' + id, root);
    if (!el) return;
    let ms = Math.max(0, target.getTime() - Date.now());
    const s = Math.floor(ms / 1000);
    const v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
    for (const k in v) { const b = IC.$(`[data-u="${k}"]`, el); if (b) b.textContent = N(k === 'd' ? v[k] : String(v[k]).padStart(2, '0')); }
  };

  /* ---------- Dhikr card ---------- */
  C.dhikr = function (it, idx, count) {
    const tx = IC.itemText(it);
    const src = tx.quran ? tx.ref + (it.s ? L(' — ', ' — ') + IC.tx(it.s) : '') : IC.tx(it.s);
    const done = count >= it.n;
    return `<article class="card dhikr ${done ? 'done' : ''}" data-i="${idx}">
      ${it.note ? `<span class="chip gold">${esc(IC.tx(it.note))}</span>` : ''}
      <p class="${tx.quran ? 'quran-text' : 'ar-text'}" lang="ar">${esc(tx.ar)}</p>
      ${IC.isAr() ? '' : `<p class="tr-text">${esc(tx.en)}</p>`}
      <div class="dhikr-foot"><span class="src">${N(esc(src || ''))}</span>
      <span class="row" style="gap:.3rem"><button class="icon-btn" data-act="copy" data-i="${idx}" aria-label="${L('نسخ', 'Copy')}">${IC.icon('copy')}</button>
      ${count == null ? '' : `<button class="counter ${done ? 'done' : ''}" data-act="count" data-i="${idx}" aria-label="${L('عدّ', 'Count')}">${done ? IC.icon('check') : ''}<span>${N(Math.min(count, it.n))} / ${N(it.n)}</span></button>`}</span></div>
    </article>`;
  };
  C.dhikrCopyText = function (it) {
    const tx = IC.itemText(it);
    return tx.ar + '\n' + (tx.quran ? tx.ref : IC.tx(it.s) || '');
  };

  /* ---------- City picker ---------- */
  C.setCity = function (c, silent) {
    IC.S.set('city', c);
    if (IC.S.get('autoMethod') && c.cc) {
      const m = IC.P.COUNTRY_METHOD[c.cc];
      if (m) IC.S.set('method', m);
      IC.S.set('asr', IC.P.HANAFI_COUNTRIES.includes(c.cc) ? 'hanafi' : 'shafi');
    }
    if (!silent) {
      /* Confirm with the new city's actual times, so a location
         change is visibly reflected in the prayer times. */
      let extra = '';
      try {
        const t = IC.P.times(IC.today());
        if (t.fajr && t.maghrib) extra = ' · ' + L('الفجر ', 'Fajr ') + IC.fmtTime(t.fajr) + ' · ' + L('المغرب ', 'Maghrib ') + IC.fmtTime(t.maghrib);
      } catch (e) { /* times unavailable; city name alone is fine */ }
      IC.toast(L('تم اختيار ', 'Location set: ') + IC.cityName(c) + extra, 4200);
    }
    IC.refresh();
  };
  /* Fresh position: native plugin inside the Android app (the
     WebView geolocation returned stale fixes on some devices),
     navigator.geolocation on the web. Always a fresh fix. */
  function getPosition() {
    if (IC.Notify.native && window.Capacitor && window.Capacitor.nativePromise) {
      return window.Capacitor.nativePromise('Location', 'getCurrentPosition', { timeout: 15000 })
        .then(r => ({ lat: r.latitude, lng: r.longitude, acc: r.accuracy }))
        .catch(e => { throw { code: e && e.code === 'denied' ? 1 : 2 }; });
    }
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) { reject({ code: 0 }); return; }
      navigator.geolocation.getCurrentPosition(
        pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy }),
        err => reject(err),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
  }
  C.locate = function (done, silent) {
    if (!silent) IC.toast(L('جارٍ تحديد موقعك…', 'Finding your location…'));
    getPosition().then(p => {
      const lat = +p.lat.toFixed(4), lng = +p.lng.toFixed(4);
      const near = IC.nearestCity(lat, lng);
      let tz;
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { tz = near.city.tz; }
      const close = near.km < 60;
      const c = {
        ar: close ? near.city.ar : 'موقعي الحالي', en: close ? near.city.en : 'My location',
        cc: near.km < 400 ? near.city.cc : '', lat, lng, tz: tz || near.city.tz, gps: true,
        gov: close ? (near.city.gov || '') : '', govEn: close ? (near.city.govEn || '') : ''
      };
      IC.S.set('locMode', 'auto');
      IC.S.set('lastFixAt', Date.now());
      const old = IC.S.get('city');
      /* background refresh: keep the current place unless the device really moved (~3 km) */
      if (silent && old.gps && Math.hypot(old.lat - lat, (old.lng - lng) * Math.cos(lat * Math.PI / 180)) * 111 < 3) return;
      C.setCity(c, silent);
      if (done) done();
    }).catch(err => {
      const msg = err && err.code === 1
        ? L('لم يُسمح بالوصول إلى الموقع. اختر المدينة يدوياً.', 'Location permission was not granted. Choose your city manually.')
        : L('تعذّر تحديد الموقع. تأكد أن خدمة الموقع (GPS) مفعّلة، أو اختر المدينة يدوياً.', 'Could not determine location. Make sure device location (GPS) is on, or choose a city manually.');
      if (!silent) IC.toast(msg, 4500);
    });
  };
  C.cityPicker = function () {
    const cur = IC.S.get('city');
    const norm = s => String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْ]/g, '');
    const list = (q, cc) => {
      const nq = norm(q || '');
      const rows = IC.CITIES.filter(c => (!cc || c.cc === cc) && (!nq || norm(c.ar).includes(nq) || norm(c.en).includes(nq) || norm(c.gov || '').includes(nq) || norm(c.govEn || '').includes(nq) || norm(IC.COUNTRIES[c.cc][0]).includes(nq) || norm(IC.COUNTRIES[c.cc][1]).includes(nq)));
      if (!rows.length) return IC.ui.empty('pin', L('لا توجد مدينة مطابقة. يمكنك إدخال الإحداثيات يدوياً بالأسفل.', 'No matching city. You can enter coordinates below.'));
      return '<div class="list">' + rows.map(c => `<button class="item" data-act="pick" data-i="${IC.CITIES.indexOf(c)}"><span class="lead">${IC.icon('pin')}</span><span class="grow"><span class="t">${esc(IC.L(c.ar, c.en))}</span><br><span class="sub">${esc([IC.L(c.gov || '', c.govEn || ''), IC.countryName(c.cc)].filter(Boolean).join(IC.L('، ', ', ')))}</span></span>${c.ar === cur.ar && c.lat === cur.lat ? IC.icon('check') : ''}</button>`).join('') + '</div>';
    };
    const countries = Object.keys(IC.COUNTRIES).filter(cc => IC.CITIES.some(c => c.cc === cc)).sort((a, b) => IC.countryName(a).localeCompare(IC.countryName(b), IC.lang()));
    const m = IC.modal({
      title: L('اختيار الموقع', 'Choose location'),
      html: `<button class="btn block" data-act="gps">${IC.icon('pin')}${L('استخدام موقعي الحالي', 'Use my current location')}</button>
        <div class="fields"><label class="field"><span>${L('الدولة', 'Country')}</span><select class="input" id="cp-country" data-ch="filter"><option value="">${L('كل الدول', 'All countries')}</option>${countries.map(cc => `<option value="${cc}" ${cc === cur.cc ? 'selected' : ''}>${esc(IC.countryName(cc))}</option>`).join('')}</select></label>
        <label class="field"><span>${L('بحث عن مدينة', 'Search city')}</span><input class="input" id="cp-q" type="search" data-ch="filter" placeholder="${L('اسم المدينة', 'City name')}"></label></div>
        <div id="cp-list">${list('', cur.cc)}</div>
        <details><summary class="link">${L('إدخال الإحداثيات يدوياً', 'Enter coordinates manually')}</summary>
        <div class="fields" style="margin-top:.6rem"><label class="field"><span>${L('خط العرض', 'Latitude')}</span><input class="input" id="cp-lat" inputmode="decimal" value="${cur.lat}"></label>
        <label class="field"><span>${L('خط الطول', 'Longitude')}</span><input class="input" id="cp-lng" inputmode="decimal" value="${cur.lng}"></label></div>
        <button class="btn ghost block" style="margin-top:.6rem" data-act="coords">${L('اعتماد الإحداثيات', 'Use these coordinates')}</button>
        <p class="muted small" style="margin-top:.4rem">${L('تُحسب الأوقات بتوقيت جهازك عند إدخال الإحداثيات يدوياً.', 'Times use your device time zone when coordinates are entered manually.')}</p></details>`,
      handlers: {
        click: {
          gps() { C.locate(() => m.close()); },
          pick(el) { IC.S.set('locMode', 'manual'); m.close(); C.setCity(Object.assign({}, IC.CITIES[+el.dataset.i])); },
          coords() {
            const lat = IC.parseNum(IC.$('#cp-lat', m.el).value), lng = IC.parseNum(IC.$('#cp-lng', m.el).value);
            if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) { IC.toast(L('إحداثيات غير صحيحة', 'Invalid coordinates')); return; }
            let tz; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { tz = ''; }
            const near = IC.nearestCity(lat, lng);
            IC.S.set('locMode', 'manual'); m.close();
            C.setCity({ ar: 'موقع مخصص', en: 'Custom location', cc: near.km < 400 ? near.city.cc : '', lat, lng, tz });
          }
        }
      }
    });
    const upd = () => { IC.$('#cp-list', m.el).innerHTML = list(IC.$('#cp-q', m.el).value, IC.$('#cp-country', m.el).value); };
    IC.$('#cp-q', m.el).addEventListener('input', upd);
    IC.$('#cp-country', m.el).addEventListener('change', upd);
  };

  /* ---------- Personal event editor ---------- */
  C.personalEditor = function (date, existing) {
    const init = existing ? (existing.cal === 'h' ? H.toG(existing.y, existing.m, existing.d) : D.make(existing.y, existing.m, existing.d)) : date;
    const m = IC.modal({
      title: existing ? L('تعديل المناسبة', 'Edit occasion') : L('مناسبة شخصية جديدة', 'New personal occasion'),
      html: `<label class="field"><span>${L('اسم المناسبة', 'Title')}</span><input class="input" id="pe-title" maxlength="60" value="${esc(existing ? existing.title : '')}" placeholder="${L('مثال: ذكرى الزواج', 'e.g. Wedding anniversary')}"></label>
        <div class="field"><span>${L('التاريخ (يُحفظ بالتقويم المختار)', 'Date (saved in the calendar you choose)')}</span>${C.dateField('pe', init || IC.today(), existing ? existing.cal : 'h')}</div>
        <div class="row between"><span>${L('تتكرر كل سنة', 'Repeats every year')}</span>${IC.ui.toggle('pe-rep', existing ? existing.repeat : true, L('تتكرر كل سنة', 'Repeats yearly'))}</div>`,
      footer: `${existing ? `<button class="btn ghost" data-act="del">${IC.icon('trash')}${L('حذف', 'Delete')}</button>` : ''}<button class="btn" data-act="save">${L('حفظ', 'Save')}</button>`,
      handlers: {
        click: {
          save() {
            const title = IC.$('#pe-title', m.el).value.trim();
            const d = C.readDate(m.el, 'pe');
            if (!title) { IC.toast(L('اكتب اسم المناسبة', 'Enter a title')); return; }
            if (!d) { IC.toast(L('التاريخ غير صحيح', 'Invalid date')); return; }
            const cal = C.dateMode(m.el, 'pe');
            const parts = cal === 'h' ? C.readHijri(m.el, 'pe') : D.parts(d);
            const rec = { id: existing ? existing.id : 'p' + Date.now(), title, cal, y: parts.y, m: parts.m, d: parts.d, repeat: IC.$('[data-ch="pe-rep"]', m.el).checked };
            const all = (IC.S.get('personal') || []).filter(p => p.id !== rec.id);
            all.push(rec); IC.S.set('personal', all);
            m.close(); IC.toast(L('تم الحفظ', 'Saved')); IC.refresh();
          },
          del() {
            IC.S.set('personal', (IC.S.get('personal') || []).filter(p => p.id !== existing.id));
            m.close(); IC.toast(L('تم الحذف', 'Deleted')); IC.refresh();
          }
        }
      },
      onMount(api) { C.wireDates(api.el); }
    });
  };

  /* Prayer strip used on Home */
  C.prayerStrip = function (times, nextKey, isToday) {
    const now = Date.now();
    return `<div class="ptimes">${IC.P.KEYS.map(k => `<div class="ptime ${isToday && k === nextKey ? 'next' : ''} ${isToday && times[k] && times[k].getTime() < now && k !== nextKey ? 'past' : ''}">${IC.icon(IC.P.icon(k))}<span>${IC.P.name(k)}</span><b>${IC.fmtTime(times[k])}</b></div>`).join('')}</div>`;
  };
})(window.IC);
