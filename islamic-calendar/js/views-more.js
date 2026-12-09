/* More menu, Prayer times, Qur'an, Ramadan */
(function (IC) {
  'use strict';
  const { L, N, esc, D, H, P, icon } = IC;
  const C = IC.cmp, V = IC.views;

  /* ============================ MORE ============================ */
  V.more = function () {
    const items = [
      ['prayer', 'mosque', L('مواقيت الصلاة', 'Prayer times'), L('المواقيت والتنبيهات', 'Times and alerts')],
      ['timetable', 'days', L('جدول الصلاة الشهري', 'Monthly timetable'), L('مواقيت الشهر للمشاركة', 'Share the month’s times')],
      ['quran', 'book', L('القرآن الكريم', 'The Qur’an'), L('١١٤ سورة مع العلامات', '114 surahs, bookmarks')],
      ['names', 'star', L('أسماء الله الحسنى', '99 Names of Allah'), L('٩٩ اسماً بالمعاني', '99 names with meanings')],
      ['ramadan', 'crescent', L('رمضان', 'Ramadan'), L('الإمساكية والختمة والعبادات', 'Timetable, khatmah, tracker')],
      ['qibla', 'compass', L('اتجاه القبلة', 'Qibla direction'), L('بوصلة وزاوية الاتجاه', 'Compass and bearing')],
      ['converter', 'swap', L('تحويل التاريخ', 'Date converter'), L('هجري ⇄ ميلادي', 'Hijri ⇄ Gregorian')],
      ['age', 'cake', L('حساب العمر', 'Age calculator'), L('بالهجري والميلادي', 'Hijri and Gregorian')],
      ['between', 'days', L('الأيام بين تاريخين', 'Days between dates'), L('عدّاد الأيام', 'Day counter')],
      ['zakat', 'coins', L('حاسبة الزكاة', 'Zakat calculator'), L('المال والذهب والفضة', 'Cash, gold and silver')],
      ['tasks', 'tasks', L('عبادات اليوم', 'Daily worship'), L('قائمة المهام اليومية', 'Daily checklist')],
      ['duas', 'heart', L('الأدعية', 'Supplications'), L('من القرآن والسنة', 'From Qur’an and Sunnah')],
      ['seerah', 'crescent', L('سيرة النبي ﷺ', 'Seerah of the Prophet ﷺ'), L('من المولد إلى الوفاة', 'From birth to passing')],
      ['prophets', 'star', L('قصص الأنبياء', 'Stories of the Prophets'), L('٢٥ نبياً في القرآن', '25 prophets in the Qur’an')],
      ['tasbih', 'beads', L('السبحة', 'Tasbih'), L('عدّاد التسبيح', 'Dhikr counter')],
      ['inbox', 'bell', L('التنبيهات', 'Reminders'), L('آخر التنبيهات', 'Recent alerts')],
      ['prefs', 'settings', L('الإعدادات', 'Settings'), L('اللغة والمظهر والحساب', 'Language, theme, methods')]
    ];
    return {
      title: L('المزيد', 'More'),
      html: `<div class="menu">${items.map(i => `<button data-act="go" data-v="${i[0]}"><span class="lead">${icon(i[1])}</span><b>${i[2]}</b><small>${i[3]}</small></button>`).join('')}</div>
        <button class="card row" data-act="go" data-v="about" style="text-align:start">${icon('info')}<span class="grow"><b>${L('عن التطبيق والمصادر', 'About & sources')}</b></span>${icon('next', 'flip')}</button>
        ${IC.signature()}`,
      mount(root) { IC.bind(root, { click: { go: el => IC.go(el.dataset.v) } }); }
    };
  };
  IC.signature = () => `<div class="signature" aria-label="${L('توقيع', 'Signature')}"><span>${L('تصميم وتطوير', 'Designed & developed by')}</span><b lang="ar">محمد عبدالناصر</b></div>`;

  /* ============================ PRAYER TIMES ============================ */
  const pv = { off: 0 };
  V.prayer = function () {
    const today = IC.today(), date = D.add(today, pv.off), t = P.times(date), nx = P.next();
    const city = IC.S.get('city'), n = IC.S.get('notif'), h = H.fromG(date);
    const isToday = pv.off === 0;
    const keys = (h.m === 9 ? ['imsak'] : []).concat(P.KEYS);
    const perm = IC.Notify.permission();
    const html = `
      <div class="cols"><div class="col">
      <section class="card hero">
        <div class="eyebrow"><button class="row pill" data-act="city" style="color:inherit">${icon('pin')}${esc(IC.cityName(city))}${city.cc ? L('، ', ', ') + esc(IC.countryName(city.cc)) : ''}</button><span>${L('تغيير', 'Change')}</span></div>
        ${nx ? `<div style="margin-top:.8rem" class="row between wrap"><div><div class="hyear">${L('الصلاة القادمة', 'Next prayer')}</div><div class="hmonth">${P.name(nx.next.key)} · ${IC.fmtTime(nx.next.time)}</div></div>
          <div style="text-align:end"><div class="hyear">${L('الوقت المتبقي', 'Remaining')}</div><div class="hmonth num" id="pt-count" style="direction:ltr">--:--:--</div></div></div>` : ''}
      </section>
      <section class="card">
        <div class="cal-nav"><button class="icon-btn" data-act="dprev" aria-label="${L('اليوم السابق', 'Previous day')}">${icon('prev', 'flip')}</button>
          <div class="title"><b style="font-size:1.05rem">${isToday ? L('اليوم', 'Today') + ' · ' : ''}${IC.wd(D.dow(date))}</b><small>${IC.fmtH(h)} · ${IC.fmtG(date)}</small></div>
          <button class="icon-btn" data-act="dnext" aria-label="${L('اليوم التالي', 'Next day')}">${icon('next', 'flip')}</button></div>
        <div style="margin-top:.6rem">${keys.map(k => `<div class="prow ${isToday && nx && nx.next.key === k && D.diff(nx.next.date, today) === 0 ? 'next' : ''}">${icon(P.icon(k))}<span class="nm">${P.name(k === 'dhuhr' && D.dow(date) === 5 ? 'jumuah' : k)}</span><span class="tm">${IC.fmtTime(t[k])}</span>
          ${k === 'imsak' ? '<span style="width:2.2rem"></span>' : `<button class="icon-btn ${n.prayers[k] ? '' : 'off'}" data-act="bell" data-k="${k}" aria-pressed="${!!n.prayers[k]}" aria-label="${L('تنبيه ', 'Alert for ') + P.name(k)}">${icon(n.prayers[k] ? 'bell' : 'bellOff')}</button>`}</div>`).join('')}</div>
        ${isToday ? '' : `<button class="btn ghost sm block" style="margin-top:.6rem" data-act="dtoday">${L('العودة إلى اليوم', 'Back to today')}</button>`}
      </section>
      </div><div class="col">
      ${n.enabled && perm !== 'granted' ? `<div class="note">${icon('bell')}<span>${perm === 'unsupported' || perm === 'denied'
        ? L('إشعارات النظام غير متاحة في هذا العرض؛ ستظهر التنبيهات داخل التطبيق ما دام مفتوحاً.', 'System notifications are not available in this view; alerts will appear inside the app while it is open.')
        : L('فعّل إشعارات النظام ليصلك التنبيه خارج نافذة التطبيق. ', 'Enable system notifications to be alerted outside the app window. ') + `<button class="link" data-act="perm">${L('تفعيل', 'Enable')}</button>`}</span></div>` : ''}
      <section class="card stack">
        <div class="card-title" style="margin:0"><h2>${L('طريقة الحساب', 'Calculation')}</h2></div>
        <label class="field"><span>${L('الجهة المعتمدة', 'Method')}</span>${IC.ui.select('method', IC.S.get('method'), Object.keys(P.METHODS).map(k => [k, L(P.METHODS[k].ar, P.METHODS[k].en)]), 'pt-method')}</label>
        <div class="field"><span>${L('وقت العصر', 'Asr time')}</span>${IC.ui.seg('asr', IC.S.get('asr'), [['shafi', L('الجمهور (شافعي، مالكي، حنبلي)', 'Standard (Shafi‘i, Maliki, Hanbali)')], ['hanafi', L('حنفي', 'Hanafi')]])}</div>
        <div class="row between"><span>${L('تنبيه قبل الصلاة بـ', 'Alert before prayer')}</span>${IC.ui.select('before', n.before, [[0, L('بدون', 'Off')], [5, N(5) + L(' دقائق', ' min')], [10, N(10) + L(' دقائق', ' min')], [15, N(15) + L(' دقيقة', ' min')], [20, N(20) + L(' دقيقة', ' min')], [30, N(30) + L(' دقيقة', ' min')]], 'pt-before').replace('class="input"', 'class="input" style="width:auto"')}</div>
        <button class="btn ghost block" data-act="notifs">${icon('bell')}${L('كل إعدادات التنبيهات', 'All reminder settings')}</button>
        <button class="btn ghost block" data-act="timetable">${icon('days')}${L('جدول الصلاة الشهري', 'Monthly prayer timetable')}</button>
      </section>
      <p class="muted small center">${L('المواقيت محسوبة فلكياً بحسب إحداثيات المدينة وطريقة الحساب، وقد تختلف دقائق عن التقويم المحلي المعتمد.', 'Times are calculated astronomically from the city coordinates and chosen method, and may differ by a few minutes from your local official timetable.')}</p>
      </div></div>`;
    return {
      title: L('مواقيت الصلاة', 'Prayer times'), html,
      state: { k: nx ? nx.next.key : '' },
      mount(root) {
        IC.bind(root, {
          click: {
            city: () => C.cityPicker(),
            dprev: () => { pv.off--; IC.refresh(); }, dnext: () => { pv.off++; IC.refresh(); }, dtoday: () => { pv.off = 0; IC.refresh(); },
            bell(el) {
              const k = el.dataset.k, v = !IC.S.get('notif.prayers.' + k);
              IC.S.set('notif.prayers.' + k, v);
              IC.toast(v ? L('تم تفعيل تنبيه ', 'Alert on: ') + P.name(k) : L('تم إيقاف تنبيه ', 'Alert off: ') + P.name(k));
              IC.refresh();
            },
            asr: el => { IC.S.set('asr', el.dataset.v); IC.refresh(); },
            perm: () => IC.Notify.request().then(() => IC.refresh()),
            notifs: () => IC.go('notifs'),
            timetable: () => IC.go('timetable')
          },
          change: {
            method: el => { IC.S.set('method', el.value); IC.S.set('autoMethod', false); IC.refresh(); },
            before: el => { IC.S.set('notif.before', +el.value); }
          }
        });
        this.tick(root);
      },
      tick(root) {
        const cur = P.next();
        if (cur && cur.next.key !== this.state.k) { IC.refresh(); return; }
        const el = IC.$('#pt-count', root);
        if (el && cur) el.textContent = IC.dur(cur.next.time.getTime() - Date.now());
      }
    };
  };

  /* ============================ MONTHLY TIMETABLE ============================ */
  const tt = { y: 0, m: 0 };
  V.timetable = function () {
    const today = IC.today(), tp = D.parts(today);
    if (!tt.y) { tt.y = tp.y; tt.m = tp.m; }
    const city = IC.S.get('city');
    const rows = P.monthTable(tt.y, tt.m);
    const hasRamadan = rows.some(r => r.hijri.m === 9);
    const cols = (hasRamadan ? ['imsak'] : []).concat(P.KEYS);
    const monthName = IC.gm(tt.m) + ' ' + N(tt.y);
    const cell = v => esc(IC.fmtTime(v));
    const tableHtml = `<div class="table-wrap tt-wrap"><table><thead><tr>
      <th>${L('اليوم', 'Day')}</th><th>${L('هجري', 'Hijri')}</th>${cols.map(k => `<th>${P.name(k)}</th>`).join('')}
      </tr></thead><tbody>
      ${rows.map(r => { const p = D.parts(r.date); return `<tr class="${D.diff(r.date, today) === 0 ? 'today' : ''}"><td>${N(p.d)} ${IC.wd(D.dow(r.date), true)}</td><td>${N(r.hijri.d)} ${IC.hm(r.hijri.m)}</td>${cols.map(k => `<td>${cell(r.times[k])}</td>`).join('')}</tr>`; }).join('')}
      </tbody></table></div>`;
    const asText = () => {
      const head = [L('جدول مواقيت الصلاة', 'Prayer timetable') + ' — ' + IC.cityName(city) + ' — ' + monthName,
        [L('اليوم', 'Day'), L('هجري', 'Hijri')].concat(cols.map(k => P.name(k))).join(' | ')];
      const lines = rows.map(r => {
        const p = D.parts(r.date);
        return [`${p.d} ${IC.wd(D.dow(r.date), true)}`, `${r.hijri.d} ${IC.hm(r.hijri.m)}`].concat(cols.map(k => IC.fmtTime(r.times[k]))).join(' | ');
      });
      return head.concat(lines).join('\n');
    };
    const shareImage = () => {
      const W = 1240, rowH = 44, headH = 170;
      const Hh = headH + (rows.length + 1) * rowH + 70;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
      const ctx = cv.getContext('2d');
      const ar = IC.isAr();
      ctx.fillStyle = '#FFFCF4'; ctx.fillRect(0, 0, W, Hh);
      ctx.fillStyle = '#0E4636'; ctx.fillRect(0, 0, W, 120);
      ctx.fillStyle = '#F7F1DF'; ctx.textAlign = 'center';
      ctx.font = '700 44px "Reem Kufi", "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(L('جدول مواقيت الصلاة', 'Prayer Timetable'), W / 2, 58);
      ctx.font = '500 30px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(IC.cityName(city) + ' — ' + monthName, W / 2, 100);
      const headers = [L('اليوم', 'Day'), L('هجري', 'Hijri')].concat(cols.map(k => P.name(k)));
      const colW = W / headers.length;
      ctx.direction = ar ? 'rtl' : 'ltr';
      const drawRow = (cells, y, bold, bg) => {
        if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, y, W, rowH); }
        ctx.fillStyle = '#1D2A24'; ctx.font = (bold ? '700 ' : '500 ') + '26px "IBM Plex Sans Arabic", sans-serif';
        cells.forEach((c, i) => {
          const x = ar ? W - colW * (i + 0.5) : colW * (i + 0.5);
          ctx.fillText(String(c), x, y + rowH / 2 + 9);
        });
      };
      drawRow(headers, 130, true, '#EDE4CE');
      rows.forEach((r, i) => {
        const p = D.parts(r.date);
        const cells = [`${p.d} ${IC.wd(D.dow(r.date), true)}`, `${r.hijri.d} ${IC.hm(r.hijri.m)}`].concat(cols.map(k => IC.fmtTime(r.times[k])));
        drawRow(cells, 130 + (i + 1) * rowH, D.diff(r.date, today) === 0, i % 2 ? '#F4EEDF' : null);
      });
      ctx.fillStyle = '#667066'; ctx.font = '400 22px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(L('التقويم الإسلامي — Noor: Islamic Calendar', 'Noor: Islamic Calendar'), W / 2, Hh - 24);
      cv.toBlob(blob => {
        if (!blob) { IC.toast(L('تعذّر إنشاء الصورة', 'Could not create the image')); return; }
        const file = new File([blob], 'prayer-timetable-' + tt.y + '-' + tt.m + '.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: L('جدول مواقيت الصلاة', 'Prayer timetable') }).catch(() => null);
        } else {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = file.name;
          document.body.appendChild(a); a.click(); a.remove();
          IC.toast(L('تم تنزيل صورة الجدول', 'Timetable image downloaded'));
        }
      }, 'image/png');
    };
    return {
      title: L('جدول الصلاة الشهري', 'Monthly timetable'),
      html: `<section class="card">
        <div class="cal-nav"><button class="icon-btn" data-act="prev" aria-label="${L('الشهر السابق', 'Previous month')}">${icon('prev', 'flip')}</button>
          <div class="title"><b style="font-size:1.05rem">${monthName}</b><small>${esc(IC.cityName(city))}${city.cc ? L('، ', ', ') + esc(IC.countryName(city.cc)) : ''}</small></div>
          <button class="icon-btn" data-act="next" aria-label="${L('الشهر التالي', 'Next month')}">${icon('next', 'flip')}</button></div>
        ${tableHtml}
        <div class="row wrap" style="gap:.5rem;margin-top:.8rem">
          <button class="btn sm" data-act="share">${icon('save')}${L('مشاركة كصورة', 'Share as image')}</button>
          <button class="btn ghost sm" data-act="cp">${icon('copy')}${L('نسخ كنص', 'Copy as text')}</button>
          <button class="btn ghost sm" data-act="city">${icon('pin')}${L('تغيير المدينة', 'Change city')}</button>
        </div>
        <p class="muted small" style="margin-top:.6rem">${L('المواقيت محسوبة لمدينتك وطريقة الحساب المختارة، وقد تختلف دقائق عن التقويم المحلي المعتمد.', 'Times use your city and chosen calculation method, and may differ by a few minutes from your local official timetable.')}</p>
      </section>`,
      mount(root) {
        IC.bind(root, {
          click: {
            prev: () => { tt.m--; if (tt.m < 1) { tt.m = 12; tt.y--; } IC.refresh(); },
            next: () => { tt.m++; if (tt.m > 12) { tt.m = 1; tt.y++; } IC.refresh(); },
            share: () => shareImage(),
            cp: () => IC.copy(asText()),
            city: () => C.cityPicker()
          }
        });
      }
    };
  };

  /* ============================ QUR'AN ============================ */
  const Q = IC.Q = { data: null, en: null, offsets: null };
  Q.load = function () {
    if (Q.data) return Promise.resolve(Q.data);
    if (Q.loading) return Q.loading;
    Q.loading = fetch('data/quran-ar.json').then(r => { if (!r.ok) throw new Error('http'); return r.json(); }).then(j => {
      Q.data = j; Q.offsets = []; let acc = 0;
      j.s.forEach(s => { Q.offsets.push(acc); acc += s.v.length; });
      return j;
    }).catch(e => { Q.loading = null; throw e; });
    return Q.loading;
  };
  Q.loadEn = function () {
    if (Q.en) return Promise.resolve(Q.en);
    return fetch('data/quran-en.json').then(r => r.json()).then(j => (Q.en = j));
  };
  const idxOf = (arr, id) => { let lo = 0, hi = arr.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (arr[mid] <= id) lo = mid; else hi = mid - 1; } return lo; };
  Q.pos = function (s, a) {
    const id = Q.offsets[s - 1] + a, rub = idxOf(Q.data.rub, id);
    return { juz: idxOf(Q.data.juz, id) + 1, hizb: Math.floor(rub / 4) + 1, quarter: rub % 4, page: idxOf(Q.data.page, id) + 1 };
  };
  Q.posLabel = function (p) {
    const q = ['', '¼', '½', '¾'][p.quarter];
    return L(`الجزء ${N(p.juz)} · الحزب ${N(p.hizb)}${q ? ' ' + q : ''} · صفحة ${N(p.page)}`, `Juz ${p.juz} · Hizb ${p.hizb}${q ? ' ' + q : ''} · Page ${p.page}`);
  };
  Q.name = s => L('سورة ' + Q.data.s[s - 1].n, 'Surat ' + Q.data.s[s - 1].t);
  const qnorm = s => String(s).replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[ٱأإآا]/g, '').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();

  function loadingView(title, retryView, params) {
    return {
      title,
      html: `<div class="card empty" id="q-load">${icon('book')}<p>${L('جارٍ تحميل المصحف…', 'Loading the mushaf…')}</p></div>`,
      mount(root) {
        Q.load().then(() => (IC.isAr() || !IC.S.get('quran.translation') ? null : Q.loadEn().catch(() => null))).then(() => IC.refresh(), () => {
          IC.$('#q-load', root).innerHTML = `${icon('info')}<p>${L('تعذّر تحميل نص المصحف. تحقق من الاتصال ثم أعد المحاولة؛ بعد أول تحميل يعمل القرآن دون إنترنت.', 'Could not load the mushaf text. Check your connection and retry; after the first load it works offline.')}</p><button class="btn" id="q-retry">${L('إعادة المحاولة', 'Retry')}</button>`;
          IC.$('#q-retry', root).addEventListener('click', () => IC.refresh());
        });
      }
    };
  }

  let qtab = 'surahs';
  V.quran = function () {
    if (!Q.data) return loadingView(L('القرآن الكريم', 'The Qur’an'));
    const qs = IC.S.get('quran'), last = qs.last, marks = qs.bookmarks || [];
    const row = (s, i) => {
      const p = Q.pos(i + 1, 1);
      return `<button class="surah-row" data-act="open" data-s="${i + 1}"><span class="surah-medal"><span class="num">${N(i + 1)}</span></span>
        <span class="grow"><span class="surah-name" lang="ar">${IC.isAr() ? 'سورة ' + esc(s.n) : esc(s.n)}</span>${IC.isAr() ? '' : `<br><span class="small">${esc(s.t)} · ${esc(s.e)}</span>`}
        <span class="surah-meta"><span class="tag">${s.m ? L('مكية', 'Meccan') : L('مدنية', 'Medinan')}</span><span class="tag num">${N(s.v.length)} ${L('آية', 'verses')}</span><span class="tag num">${L('الجزء ', 'Juz ') + N(p.juz)}</span><span class="tag num">${L('صفحة ', 'Page ') + N(p.page)}</span></span></span>
        ${icon('next', 'chev')}</button>`;
    };
    const juzStart = j => { const id = Q.data.juz[j]; let s = 0; while (s < 113 && Q.offsets[s + 1] < id) s++; return { s: s + 1, a: id - Q.offsets[s] }; };
    const juzHtml = `<div class="juz-grid">${Q.data.juz.map((_, j) => { const st = juzStart(j); return `<button class="juz-btn" data-act="openAt" data-s="${st.s}" data-a="${st.a}">${L('الجزء ', 'Juz ')}<span class="num">${N(j + 1)}</span><small>${esc(Q.name(st.s))} · ${N(st.a)}</small></button>`; }).join('')}</div>`;
    const html = `
      ${last ? `<button class="card hero row" data-act="resume" style="text-align:start"><span class="grow"><span class="hyear">${L('متابعة القراءة', 'Continue reading')}</span><br><span class="hmonth">${esc(Q.name(last.s))}</span><br><span class="hyear">${L('الآية ', 'Verse ') + N(last.a)} · ${Q.posLabel(Q.pos(last.s, last.a))}</span></span>${icon('book')}</button>` : ''}
      <label class="field"><span>${L('بحث عن سورة أو آية', 'Search surah or verse')}</span><input class="input" type="search" id="q-search" placeholder="${L('اسم السورة، رقمها، أو كلمات من آية', 'Surah name, number, or words from a verse')}" autocomplete="off"></label>
      <div id="q-results" hidden></div>
      <div id="q-main" class="stack">
      ${marks.length ? `<section class="card"><div class="card-title"><h2>${L('العلامات المرجعية', 'Bookmarks')}</h2></div><div class="list">${marks.map(b => `<div class="item"><button class="row grow" data-act="openAt" data-s="${b.s}" data-a="${b.a}" style="text-align:start"><span class="lead gold">${icon('bookmark')}</span><span class="grow"><span class="t">${esc(Q.name(b.s))} · ${L('الآية ', 'Verse ') + N(b.a)}</span><br><span class="sub">${Q.posLabel(Q.pos(b.s, b.a))}</span></span></button><button class="icon-btn" data-act="unmark" data-s="${b.s}" data-a="${b.a}" aria-label="${L('حذف العلامة', 'Remove bookmark')}">${icon('trash')}</button></div>`).join('')}</div></section>` : ''}
      ${IC.ui.seg('qtab', qtab, [['surahs', L('السور', 'Surahs')], ['juz', L('الأجزاء', 'Juz')]])}
      <div id="q-surahs" ${qtab === 'juz' ? 'hidden' : ''}>${Q.data.s.map(row).join('')}</div>
      <div id="q-juz" ${qtab === 'juz' ? '' : 'hidden'}>${juzHtml}</div>
      <p class="muted small center">${L('نص المصحف بالرسم العثماني (رواية حفص عن عاصم) من «موسوعة القرآن الكريم»، وترقيم الأجزاء والأحزاب والصفحات وفق مصحف المدينة.', 'Uthmani text (Hafs ‘an ‘Asim) from The Noble Qur’an Encyclopedia; juz, hizb and page numbering follow the Madinah mushaf. English: Saheeh International.')}</p>
      </div>`;
    return {
      title: L('القرآن الكريم', 'The Qur’an'), html,
      mount(root) {
        let cache = null;
        const search = q => {
          const res = IC.$('#q-results', root), main = IC.$('#q-main', root);
          q = q.trim();
          if (!q) { res.hidden = true; main.hidden = false; return; }
          main.hidden = true; res.hidden = false;
          const num = Math.round(IC.parseNum(q)), nq = qnorm(q), lq = q.toLowerCase();
          const surahs = Q.data.s.map((s, i) => ({ s, i })).filter(x => (/^[\d٠-٩]+$/.test(q) && x.i + 1 === num) || (nq && qnorm(x.s.n).includes(nq)) || x.s.t.toLowerCase().replace(/[^a-z]/g, '').includes(lq.replace(/[^a-z]/g, '') || '§') || x.s.e.toLowerCase().includes(lq));
          let verses = [];
          const isArabic = /[؀-ۿ]/.test(q) && !/^[\d٠-٩\s]+$/.test(q);
          if (isArabic && nq.length >= 3) {
            cache = cache || Q.data.s.map(s => s.v.map(qnorm));
            outer: for (let i = 0; i < 114; i++) for (let j = 0; j < cache[i].length; j++) {
              if (cache[i][j].includes(nq)) { verses.push([i + 1, j + 1]); if (verses.length >= 80) break outer; }
            }
          } else if (!isArabic && Q.en && lq.length >= 3 && !/^\d+$/.test(lq)) {
            outer2: for (let i = 0; i < 114; i++) for (let j = 0; j < Q.en[i].length; j++) {
              if (Q.en[i][j].toLowerCase().includes(lq)) { verses.push([i + 1, j + 1]); if (verses.length >= 80) break outer2; }
            }
          }
          const ref = /^([\d٠-٩]+)\s*[:：\s]\s*([\d٠-٩]+)$/.exec(q);
          if (ref) { const s = IC.parseNum(ref[1]), a = IC.parseNum(ref[2]); if (s >= 1 && s <= 114 && a >= 1 && a <= Q.data.s[s - 1].v.length) verses.unshift([s, a]); }
          res.innerHTML = (surahs.length ? `<section class="card"><div class="card-title"><h2>${L('السور', 'Surahs')}</h2></div><div class="list">${surahs.map(x => row(x.s, x.i)).join('')}</div></section>` : '') +
            (verses.length ? `<section class="card" style="margin-top:1rem"><div class="card-title"><h2>${L('الآيات', 'Verses')} <span class="muted small num">(${N(verses.length)}${verses.length >= 80 ? '+' : ''})</span></h2></div><div class="list">${verses.map(v => `<button class="item" data-act="openAt" data-s="${v[0]}" data-a="${v[1]}"><span class="grow"><span class="quran-text" lang="ar" style="font-size:1.25rem;line-height:2.2;display:block">${esc(Q.data.s[v[0] - 1].v[v[1] - 1])}</span>${!IC.isAr() && Q.en ? `<span class="tr-text" style="display:block">${esc(Q.en[v[0] - 1][v[1] - 1])}</span>` : ''}<span class="src">${esc(Q.name(v[0]))} · ${N(v[1])}</span></span></button>`).join('')}</div></section>` : '') +
            (!surahs.length && !verses.length ? `<div class="card">${IC.ui.empty('search', L('لا توجد نتائج. جرّب كلمات أخرى أو اكتب رقم السورة والآية مثل 2:255', 'No results. Try other words, or a reference such as 2:255'))}</div>` : '');
        };
        let tmr;
        IC.$('#q-search', root).addEventListener('input', e => { clearTimeout(tmr); const v = e.target.value; tmr = setTimeout(() => search(v), 220); });
        IC.bind(root, {
          click: {
            qtab: el => { qtab = el.dataset.v; IC.refresh(); },
            open: el => IC.go('surah', { s: +el.dataset.s }),
            openAt: el => IC.go('surah', { s: +el.dataset.s, a: +el.dataset.a }),
            resume: () => IC.go('surah', { s: last.s, a: last.a }),
            unmark(el) { IC.S.set('quran.bookmarks', marks.filter(b => !(b.s === +el.dataset.s && b.a === +el.dataset.a))); IC.refresh(); }
          }
        });
      }
    };
  };

  V.surah = function (params) {
    if (!Q.data || (!IC.isAr() && IC.S.get('quran.translation') && !Q.en)) return loadingView(L('القرآن الكريم', 'The Qur’an'));
    const sN = Math.min(114, Math.max(1, params.s || 1)), s = Q.data.s[sN - 1];
    const qs = IC.S.get('quran');
    const showTr = !IC.isAr() && qs.translation && Q.en;
    const isMark = a => (IC.S.get('quran.bookmarks') || []).some(b => b.s === sN && b.a === a);
    /* Mushaf-style pages: ayahs flow continuously inside a framed
       page (like the printed Madinah mushaf), grouped by mushaf page. */
    let body = '', curPage = null, pageBuf = '', pageJuz = 1;
    const flushPage = () => {
      if (curPage === null) return;
      body += `<div class="mushaf-page"><div class="mushaf-top"><span>${esc(Q.name(sN))}</span><span>${L('الجزء ', 'Juz ') + N(pageJuz)}</span></div><div class="mushaf-text" lang="ar">${pageBuf}</div><div class="mushaf-foot"><span class="pnum num">${N(curPage)}</span></div></div>`;
      pageBuf = '';
    };
    s.v.forEach((t, i) => {
      const p = Q.pos(sN, i + 1);
      if (curPage !== null && p.page !== curPage) flushPage();
      if (curPage !== p.page) { curPage = p.page; pageJuz = p.juz; }
      if (i === 0) {
        pageBuf += `<div class="surah-band"><h2 lang="ar">سورة ${esc(s.n)}</h2><div class="smeta">${IC.isAr() ? '' : esc(s.t) + ' · ' + esc(s.e) + ' · '}${s.m ? L('مكية', 'Meccan') : L('مدنية', 'Medinan')} · ${N(s.v.length)} ${L('آية', 'verses')}</div></div>`;
        if (sN !== 1 && sN !== 9) pageBuf += `<div class="mushaf-basmala" lang="ar">${esc(Q.data.s[0].v[0])}</div>`;
      }
      pageBuf += `<span class="ayah ${isMark(i + 1) ? 'mark' : ''}" id="ay-${i + 1}" data-act="ayah" data-a="${i + 1}" tabindex="0" role="button">${esc(t)}<span class="an num">${N(i + 1)}</span></span>${showTr ? `<span class="tr-text">${esc(Q.en[sN - 1][i])}</span>` : ' '}`;
    });
    flushPage();
    const p0 = Q.pos(sN, params.a || 1);
    const html = `
      <div class="reader-bar"><span class="pos" id="rd-pos">${Q.posLabel(p0)}</span>
        <span class="row" style="gap:.1rem">
          <button class="icon-btn" data-act="smaller" aria-label="${L('تصغير الخط', 'Smaller text')}"><span style="font-weight:700;font-size:.85rem">${L('أ−', 'A−')}</span></button>
          <button class="icon-btn" data-act="bigger" aria-label="${L('تكبير الخط', 'Larger text')}"><span style="font-weight:700;font-size:1.15rem">${L('أ+', 'A+')}</span></button>
          <button class="icon-btn" data-act="night" aria-pressed="${!!qs.night}" aria-label="${L('الوضع الليلي للقراءة', 'Night reading mode')}">${icon(qs.night ? 'sun' : 'moon')}</button>
          ${IC.isAr() ? '' : `<button class="icon-btn" data-act="tr" aria-pressed="${!!qs.translation}" aria-label="Translation">${icon('globe')}</button>`}
        </span></div>
      <div id="reader" style="font-size:${qs.font}rem">
        ${body}</div>
      <div class="row between">
        ${sN > 1 ? `<button class="btn ghost sm" data-act="goS" data-s="${sN - 1}">${icon('prev', 'flip')}${esc(L(Q.data.s[sN - 2].n, Q.data.s[sN - 2].t))}</button>` : '<span></span>'}
        ${sN < 114 ? `<button class="btn ghost sm" data-act="goS" data-s="${sN + 1}">${esc(L(Q.data.s[sN].n, Q.data.s[sN].t))}${icon('next', 'flip')}</button>` : '<span></span>'}
      </div>`;
    return {
      title: Q.name(sN), html, viewClass: qs.night ? 'force-dark' : '',
      mount(root) {
        const scroller = IC.$('#view'), reader = IC.$('#reader', root);
        const ayahs = IC.$$('.ayah', root);
        if (params.a && params.a > 1) {
          const t = IC.$('#ay-' + params.a, root);
          if (t) { requestAnimationFrame(() => { t.scrollIntoView({ block: 'start' }); t.classList.add('last'); }); }
        }
        let tmr = null;
        const onScroll = () => {
          clearTimeout(tmr);
          tmr = setTimeout(() => {
            if (!root.isConnected) return;
            const top = scroller.getBoundingClientRect().top + 56;
            let lo = 0, hi = ayahs.length - 1;
            while (lo < hi) { const mid = (lo + hi) >> 1; if (ayahs[mid].getBoundingClientRect().bottom > top) hi = mid; else lo = mid + 1; }
            const a = lo + 1;
            IC.$('#rd-pos', root).textContent = Q.posLabel(Q.pos(sN, a));
            IC.S.set('quran.last', { s: sN, a });
          }, 180);
        };
        scroller.addEventListener('scroll', onScroll, { passive: true });
        this.unmount = () => scroller.removeEventListener('scroll', onScroll);
        if (!params.a) IC.S.set('quran.last', { s: sN, a: 1 });
        const setFont = d => { const f = Math.min(3, Math.max(1.1, +(IC.S.get('quran.font') + d).toFixed(2))); IC.S.set('quran.font', f); reader.style.fontSize = f + 'rem'; };
        IC.bind(root, {
          click: {
            smaller: () => setFont(-0.15), bigger: () => setFont(0.15),
            night: () => { IC.S.set('quran.night', !IC.S.get('quran.night')); IC.refresh(); },
            tr: () => { IC.S.set('quran.translation', !IC.S.get('quran.translation')); IC.refresh(); },
            goS: el => IC.replace('surah', { s: +el.dataset.s }),
            ayah(el) {
              const a = +el.dataset.a, p = Q.pos(sN, a), marked = isMark(a);
              const m = IC.modal({
                title: Q.name(sN) + ' · ' + L('الآية ', 'Verse ') + N(a),
                html: `<p class="quran-text" lang="ar" style="font-size:1.4rem">${esc(s.v[a - 1])}</p><p class="src">${Q.posLabel(p)}</p>
                  <button class="btn block" data-act="mark">${icon('bookmark')}${marked ? L('إزالة العلامة المرجعية', 'Remove bookmark') : L('إضافة علامة مرجعية', 'Add bookmark')}</button>
                  <button class="btn ghost block" data-act="setLast">${icon('check')}${L('توقفت هنا (حفظ موضع القراءة)', 'I stopped here (save position)')}</button>
                  <button class="btn ghost block" data-act="cp">${icon('copy')}${L('نسخ الآية', 'Copy verse')}</button>`,
                handlers: {
                  click: {
                    mark() {
                      let b = IC.S.get('quran.bookmarks') || [];
                      b = marked ? b.filter(x => !(x.s === sN && x.a === a)) : b.concat([{ s: sN, a, ts: Date.now() }]);
                      IC.S.set('quran.bookmarks', b); el.classList.toggle('mark', !marked); m.close();
                      IC.toast(marked ? L('أُزيلت العلامة', 'Bookmark removed') : L('أُضيفت العلامة', 'Bookmark added'));
                    },
                    setLast() { IC.S.set('quran.last', { s: sN, a }); ayahs.forEach(x => x.classList.remove('last')); el.classList.add('last'); m.close(); IC.toast(L('حُفظ موضع القراءة', 'Reading position saved')); },
                    cp() { IC.copy(s.v[a - 1] + ' ﴿' + a + '﴾ [' + s.n + ']'); m.close(); }
                  }
                }
              });
            }
          }
        });
        root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('ayah')) e.target.click(); });
      }
    };
  };

  /* ============================ SEERAH & PROPHETS ============================ */
  V.seerah = function () {
    const list = window.SEERAH || [];
    return {
      title: L('سيرة النبي ﷺ', 'Seerah of the Prophet ﷺ'),
      html: `<section class="card hero center"><div class="hmonth">${L('سيرة سيدنا محمد ﷺ', 'The Life of Prophet Muhammad ﷺ')}</div><div class="hyear">${L('فصول مرتبة من المولد إلى الوفاة، مع دروس مستفادة', 'Chapters from birth to passing, with lessons')}</div></section>
        <div class="stack">${list.map((c, i) => `<button class="card seerah-card" data-act="open" data-i="${i}"><span class="seerah-era">${esc(IC.tx(c.era))}${c.year ? ' · ' + esc(c.year) : ''}</span><br><b style="font-size:1.15rem">${esc(IC.tx(c.title))}</b></button>`).join('')}</div>
        <p class="muted small center">${L('ملخصات موجزة بأسلوبنا من كتب السيرة المعتمدة (سيرة ابن هشام والرحيق المختوم).', 'Concise summaries in our own words, drawn from the recognised seerah works (Ibn Hisham, Ar-Raheeq Al-Makhtum).')}</p>`,
      mount(root) { IC.bind(root, { click: { open: el => IC.go('seerahChapter', { i: +el.dataset.i }) } }); }
    };
  };
  V.seerahChapter = function (params) {
    const list = window.SEERAH || [], i = Math.min(list.length - 1, Math.max(0, params.i || 0)), c = list[i] || { title: ['', ''], body: [], lessons: [] };
    return {
      title: IC.tx(c.title),
      html: `<section class="card hero center"><div class="seerah-era">${esc(IC.tx(c.era))}${c.year ? ' · ' + esc(c.year) : ''}</div><div class="hmonth">${esc(IC.tx(c.title))}</div></section>
        <section class="card prose-reader" lang="ar" dir="rtl">${(c.body || []).map(p => `<p>${esc(p)}</p>`).join('')}
        ${(c.lessons || []).length ? `<div class="lesson-box"><b>${L('دروس مستفادة', 'Lessons')}</b><ul>${c.lessons.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}</section>
        <div class="row between">
          ${i > 0 ? `<button class="btn ghost sm" data-act="go" data-i="${i - 1}">${icon('prev', 'flip')}${esc(IC.tx(list[i - 1].title))}</button>` : '<span></span>'}
          ${i < list.length - 1 ? `<button class="btn ghost sm" data-act="go" data-i="${i + 1}">${esc(IC.tx(list[i + 1].title))}${icon('next', 'flip')}</button>` : '<span></span>'}
        </div>`,
      mount(root) { IC.bind(root, { click: { go: el => IC.replace('seerahChapter', { i: +el.dataset.i }) } }); }
    };
  };
  V.prophets = function () {
    const list = window.PROPHETS || [];
    return {
      title: L('قصص الأنبياء', 'Stories of the Prophets'),
      html: `<p class="muted small">${L('الأنبياء الخمسة والعشرون المذكورون في القرآن الكريم، وقصصهم كما وردت فيه.', 'The twenty-five prophets named in the Qur’an, and their stories as told in it.')}</p>
        <div class="stack">${list.map((p, i) => `<button class="card prophet-card" data-act="open" data-i="${i}"><b style="font-size:1.15rem">${esc(IC.tx(p.name))}</b>${p.title ? `<br><span class="seerah-era">${esc(p.title)}</span>` : ''}</button>`).join('')}</div>`,
      mount(root) { IC.bind(root, { click: { open: el => IC.go('prophet', { i: +el.dataset.i }) } }); }
    };
  };
  V.prophet = function (params) {
    const list = window.PROPHETS || [], i = Math.min(list.length - 1, Math.max(0, params.i || 0)), p = list[i] || { name: ['', ''], story: [], refs: [] };
    return {
      title: IC.tx(p.name),
      html: `<section class="card hero center"><div class="hmonth">${esc(IC.tx(p.name))}</div>${p.title ? `<div class="hyear">${esc(p.title)}</div>` : ''}</section>
        <section class="card prose-reader" lang="ar" dir="rtl">${(p.story || []).map(x => `<p>${esc(x)}</p>`).join('')}
        ${(p.refs || []).length ? `<p class="src">${L('مواضع القصة في القرآن: ', 'Qur’anic references: ')}${p.refs.map(esc).join(' · ')}</p>` : ''}</section>
        <div class="row between">
          ${i > 0 ? `<button class="btn ghost sm" data-act="go" data-i="${i - 1}">${icon('prev', 'flip')}${esc(IC.tx(list[i - 1].name))}</button>` : '<span></span>'}
          ${i < list.length - 1 ? `<button class="btn ghost sm" data-act="go" data-i="${i + 1}">${esc(IC.tx(list[i + 1].name))}${icon('next', 'flip')}</button>` : '<span></span>'}
        </div>`,
      mount(root) { IC.bind(root, { click: { go: el => IC.replace('prophet', { i: +el.dataset.i }) } }); }
    };
  };

  /* ============================ RAMADAN ============================ */
  const rv = { day: 0, tab: 'today' };
  const WORSHIP = [
    ['fast', L => L('الصيام', 'Fasting')], ['fajr', L => L('الفجر', 'Fajr')], ['dhuhr', L => L('الظهر', 'Dhuhr')], ['asr', L => L('العصر', 'Asr')],
    ['maghrib', L => L('المغرب', 'Maghrib')], ['isha', L => L('العشاء', 'Isha')], ['taraweeh', L => L('التراويح', 'Tarawih')], ['qiyam', L => L('قيام الليل', 'Night prayer')],
    ['quran', L => L('ورد القرآن', 'Qur’an portion')], ['azkar', L => L('الأذكار', 'Adhkar')], ['sadaqah', L => L('صدقة', 'Charity')], ['dua', L => L('دعاء عند الإفطار', 'Dua at iftar')]
  ];
  V.ramadan = function () {
    const today = IC.today(), h = H.fromG(today), inR = h.m === 9;
    const y = h.m <= 9 ? h.y : h.y + 1;
    const first = H.toG(y, 9, 1), len = H.monthLen(y, 9), daysTo = D.diff(first, today);
    if (!rv.day) rv.day = inR ? h.d : 1;
    rv.day = Math.min(rv.day, len);
    const t = P.times(today), n = IC.S.get('notif');
    const store = IC.S.get('ramadan') || {}, yr = store[y] || { days: {} };
    const dayData = yr.days[rv.day] || {};
    const count = k => Object.values(yr.days).filter(d => d[k]).length;
    const juz = (IC.S.get('khatma.juz') || []);
    const now = Date.now();
    let target = null, targetLabel = '';
    if (inR) {
      if (t.maghrib && now < t.maghrib.getTime() && t.fajr && now >= t.fajr.getTime()) { target = t.maghrib; targetLabel = L('الوقت المتبقي للإفطار', 'Time until iftar'); }
      else {
        const nt = now < (t.fajr ? t.fajr.getTime() : 0) ? t : P.times(D.add(today, 1));
        target = nt.imsak; targetLabel = L('الوقت المتبقي للإمساك', 'Time until imsak');
      }
    }
    let table = '';
    for (let d = 1; d <= len; d++) {
      const date = D.add(first, d - 1), pt = P.times(date);
      table += `<tr class="${inR && d === h.d ? 'today' : ''} ${d >= 21 && d % 2 ? 'odd-night' : ''}"><td>${N(d)}</td><td>${IC.wd(D.dow(date), true)}</td><td>${N(D.parts(date).d)} ${IC.gm(D.parts(date).m, true)}</td><td>${IC.fmtTime(pt.imsak)}</td><td>${IC.fmtTime(pt.fajr)}</td><td>${IC.fmtTime(pt.maghrib)}</td></tr>`;
    }
    const tabs = IC.ui.seg('rtab', rv.tab, [['today', L('اليوم', 'Today')], ['table', L('الإمساكية', 'Timetable')], ['track', L('العبادات', 'Tracker')], ['khatma', L('الختمة', 'Khatmah')], ['duas', L('الأدعية', 'Duas')]]);
    let panel = '';
    if (rv.tab === 'today') {
      panel = `<section class="card"><div class="card-title"><h2>${inR ? L('صيام اليوم', 'Today’s fast') : L('مواقيت اليوم (للصيام النافلة)', 'Today’s times (for voluntary fasts)')}</h2></div>
        <div class="stats"><div class="stat"><b>${IC.fmtTime(t.imsak)}</b><span>${L('الإمساك', 'Imsak')}</span></div><div class="stat"><b>${IC.fmtTime(t.fajr)}</b><span>${L('الفجر', 'Fajr')}</span></div><div class="stat"><b>${IC.fmtTime(t.maghrib)}</b><span>${L('الإفطار (المغرب)', 'Iftar (Maghrib)')}</span></div></div>
        ${t.fajr && t.maghrib ? `<p class="muted small center" style="margin-top:.6rem">${L('مدة الصيام: ', 'Fasting duration: ') + IC.durWords(t.maghrib - t.fajr)} · ${L('الإمساك قبل الفجر بـ ', 'Imsak is ') + N(IC.S.get('imsakMin')) + L(' دقائق احتياطاً', ' min before Fajr as a precaution')}</p>` : ''}</section>
        <section class="card stack"><div class="card-title" style="margin:0"><h2>${L('تنبيهات السحور والإفطار', 'Suhoor and iftar alerts')}</h2></div>
          <div class="row between"><span>${L('تنبيه السحور قبل الإمساك بـ ', 'Suhoor alert before imsak: ') + N(n.suhoorBefore) + L(' دقيقة', ' min')}</span>${IC.ui.toggle('suhoor', n.suhoor, L('تنبيه السحور', 'Suhoor alert'))}</div>
          <div class="row between"><span>${L('تنبيه وقت الإفطار', 'Iftar time alert')}</span>${IC.ui.toggle('iftar', n.iftar, L('تنبيه الإفطار', 'Iftar alert'))}</div>
          <p class="muted small">${L('تعمل هذه التنبيهات خلال شهر رمضان.', 'These alerts run during Ramadan.')}</p></section>
        <section class="card"><div class="stats"><div class="stat"><b>${N(count('fast'))}</b><span>${L('أيام صيام', 'Days fasted')}</span></div><div class="stat"><b>${N(count('taraweeh'))}</b><span>${L('ليالي تراويح', 'Tarawih nights')}</span></div><div class="stat"><b>${N(count('qiyam'))}</b><span>${L('ليالي قيام', 'Qiyam nights')}</span></div><div class="stat"><b>${N(juz.length)}/${N(30)}</b><span>${L('أجزاء مقروءة', 'Juz read')}</span></div></div></section>`;
    } else if (rv.tab === 'table') {
      panel = `<section class="card"><div class="card-title"><h2>${L('إمساكية رمضان ', 'Ramadan ') + N(y)} — ${esc(IC.cityName(IC.S.get('city')))}</h2></div>
        <div class="table-wrap" style="max-height:60vh;overflow-y:auto"><table><thead><tr><th>${L('رمضان', 'Day')}</th><th>${L('اليوم', 'Weekday')}</th><th>${L('ميلادي', 'Date')}</th><th>${L('الإمساك', 'Imsak')}</th><th>${L('الفجر', 'Fajr')}</th><th>${L('الإفطار', 'Iftar')}</th></tr></thead><tbody>${table}</tbody></table></div>
        <p class="muted small" style="margin-top:.6rem">${L('الليالي الوترية من العشر الأواخر مميّزة باللون الذهبي. بداية الشهر ونهايته تثبتان برؤية الهلال.', 'Odd nights of the last ten are marked in gold. The start and end of the month are confirmed by moon sighting.')}</p></section>`;
    } else if (rv.tab === 'track') {
      const doneN = WORSHIP.filter(w => dayData[w[0]]).length;
      panel = `<section class="card stack"><div class="card-title" style="margin:0"><h2>${L('متابعة عبادات يوم ', 'Worship for day ') + N(rv.day)}</h2><span class="chip num">${N(doneN)}/${N(WORSHIP.length)}</span></div>
        <div class="chips scroll">${Array.from({ length: len }, (_, i) => { const dd = yr.days[i + 1] || {}; const c = WORSHIP.filter(w => dd[w[0]]).length; return `<button class="chip ${rv.day === i + 1 ? 'on' : c ? 'gold' : 'outline'} num" data-act="rday" data-d="${i + 1}">${N(i + 1)}</button>`; }).join('')}</div>
        <div class="progress"><i style="width:${doneN / WORSHIP.length * 100}%"></i></div>
        <div class="checks">${WORSHIP.map(w => `<button class="check ${dayData[w[0]] ? 'on' : ''}" data-act="wtoggle" data-k="${w[0]}" aria-pressed="${!!dayData[w[0]]}"><span class="box">${icon('check')}</span>${w[1](L)}</button>`).join('')}</div>
        <p class="muted small">${IC.wd(D.dow(D.add(first, rv.day - 1)))}${L('، ', ', ')}${IC.fmtG(D.add(first, rv.day - 1))}</p></section>`;
    } else if (rv.tab === 'khatma') {
      panel = `<section class="card stack"><div class="card-title" style="margin:0"><h2>${L('ختم القرآن الكريم', 'Qur’an completion')}</h2><span class="chip num">${N(juz.length)}/${N(30)}</span></div>
        <div class="progress"><i style="width:${juz.length / 30 * 100}%"></i></div>
        <p class="muted small">${juz.length >= 30 ? L('أتممت الختمة، تقبّل الله منك.', 'Khatmah complete — may Allah accept it.') : inR ? L(`بقي ${N(30 - juz.length)} جزءاً و${N(len - h.d + 1)} يوماً — يلزمك نحو ${N(Math.ceil((30 - juz.length) / Math.max(1, len - h.d + 1) * 10) / 10)} جزء يومياً.`, `${30 - juz.length} juz and ${len - h.d + 1} days left — about ${Math.ceil((30 - juz.length) / Math.max(1, len - h.d + 1) * 10) / 10} juz per day.`) : L('اضغط على رقم الجزء بعد قراءته. جزء واحد يومياً يختم القرآن في الشهر.', 'Tap a juz once you have read it. One juz a day completes the Qur’an in the month.')}</p>
        <div class="juz-grid">${Array.from({ length: 30 }, (_, i) => `<button class="${juz.includes(i + 1) ? 'on' : ''} num" data-act="juz" data-j="${i + 1}" aria-pressed="${juz.includes(i + 1)}" aria-label="${L('الجزء ', 'Juz ') + (i + 1)}">${N(i + 1)}</button>`).join('')}</div>
        <div class="row wrap" style="gap:.5rem"><button class="btn sm" data-act="readQ">${icon('book')}${L('فتح المصحف', 'Open the Qur’an')}</button><button class="btn sm ghost" data-act="resetK">${icon('reset')}${L('ختمة جديدة', 'New khatmah')}</button></div></section>`;
    } else {
      panel = `<div class="stack">${IC.RAMADAN_DUAS.map((it, i) => C.dhikr(it, i, null)).join('')}</div>`;
    }
    const html = `
      <section class="card hero">
        <div class="eyebrow"><span>${L('رمضان ', 'Ramadan ') + N(y) + L(' هـ', ' AH')}</span><span class="pill">${IC.fmtG(first)}</span></div>
        ${inR ? `<div class="hero-date"><div class="hday num">${N(h.d)}</div><div><div class="hmonth">${L('رمضان', 'Ramadan')}</div><div class="hyear">${targetLabel}</div><div class="hmonth num" id="rm-count" style="direction:ltr;text-align:start">--:--:--</div></div></div>`
        : `<div class="hmonth" style="margin:.5rem 0">${L('باقٍ على رمضان', 'Until Ramadan')}</div>${C.countdown('rm-days')}`}
      </section>
      ${tabs}${panel}`;
    return {
      title: L('رمضان', 'Ramadan'), html,
      mount(root) {
        const saveDay = d => { yr.days[rv.day] = d; store[y] = yr; IC.S.set('ramadan', store); };
        IC.bind(root, {
          click: {
            rtab: el => { rv.tab = el.dataset.v; IC.refresh(); },
            rday: el => { rv.day = +el.dataset.d; IC.refresh(); },
            wtoggle(el) { const d = yr.days[rv.day] || {}; d[el.dataset.k] = !d[el.dataset.k]; saveDay(d); IC.vibrate(12); IC.refresh(); },
            juz(el) { const j = +el.dataset.j; const cur = IC.S.get('khatma.juz') || []; IC.S.set('khatma.juz', cur.includes(j) ? cur.filter(x => x !== j) : cur.concat([j])); IC.refresh(); },
            resetK: () => IC.confirm(L('بدء ختمة جديدة وتصفير الأجزاء المقروءة؟', 'Start a new khatmah and clear the juz read?'), () => { IC.S.set('khatma.juz', []); IC.refresh(); }),
            readQ: () => IC.go('quran'),
            copy: el => IC.copy(C.dhikrCopyText(IC.RAMADAN_DUAS[+el.dataset.i]))
          },
          change: { suhoor: el => IC.S.set('notif.suhoor', el.checked), iftar: el => IC.S.set('notif.iftar', el.checked) }
        });
        this.tick(root);
      },
      tick(root) {
        if (inR) { const el = IC.$('#rm-count', root); if (el && target) { const ms = target.getTime() - Date.now(); if (ms < -1000) { IC.refresh(); return; } el.textContent = IC.dur(ms); } }
        else C.tickCountdown(root, 'rm-days', C.dayStart(first));
      }
    };
  };
})(window.IC);
