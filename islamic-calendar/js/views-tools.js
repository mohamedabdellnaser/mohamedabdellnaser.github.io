/* Tools: converter, age, days between, qibla, zakat, daily worship, inbox, about */
(function (IC) {
  'use strict';
  const { L, N, esc, D, H, P, icon } = IC;
  const C = IC.cmp, V = IC.views;

  /* ---------- Date converter ---------- */
  V.converter = function () {
    return {
      title: L('تحويل التاريخ', 'Date converter'),
      html: `<section class="card stack"><p class="muted small">${L('اختر التقويم ثم أدخل التاريخ ليظهر مقابله مباشرة.', 'Pick a calendar and enter a date to see its equivalent.')}</p>
        ${C.dateField('cv', IC.today(), 'g')}
        <div class="result" id="cv-out"></div>
        <div class="row wrap" style="gap:.5rem"><button class="btn sm ghost" data-act="today">${L('تاريخ اليوم', 'Today')}</button><button class="btn sm ghost" data-act="show">${icon('calendar')}${L('عرض في التقويم', 'Show in calendar')}</button><button class="btn sm ghost" data-act="cp">${icon('copy')}${L('نسخ', 'Copy')}</button></div></section>
        <p class="muted small center">${L('التحويل وفق: ', 'Converted using: ') + H.methodName(IC.S.get('hijriMethod'))}. ${L('النطاق المدعوم 1318–1500 هـ (1900–2077 م).', 'Supported range 1318–1500 AH (1900–2077 CE).')}</p>`,
      mount(root) {
        let text = '';
        const out = () => {
          const d = C.readDate(root, 'cv'), el = IC.$('#cv-out', root);
          if (!d) { el.innerHTML = `<span class="muted">${L('أدخل تاريخاً صحيحاً', 'Enter a valid date')}</span>`; text = ''; return; }
          const h = H.fromG(d), diff = D.diff(d, IC.today());
          text = `${IC.wd(D.dow(d))} — ${IC.fmtH(h)} — ${IC.fmtG(d)}`;
          el.innerHTML = `<div class="muted small">${IC.wd(D.dow(d))}</div><div class="big">${IC.fmtH(h)}</div><div class="big" style="color:var(--gold-strong)">${IC.fmtG(d)}</div>
            <div class="muted small">${diff === 0 ? L('اليوم', 'Today') : diff > 0 ? L('بعد ', 'In ') + IC.daysWord(diff) : L('قبل ', '') + IC.daysWord(-diff) + L('', ' ago')}</div>`;
        };
        C.wireDates(root, out); out();
        IC.bind(root, {
          click: {
            today: () => IC.refresh(),
            show: () => { const d = C.readDate(root, 'cv'); if (d) { IC.calGoto(d, 'month'); IC.tab('calendar'); } },
            cp: () => text && IC.copy(text)
          }
        });
      }
    };
  };

  /* ---------- Age ---------- */
  function hijriAge(b, t) {
    const hb = H.fromG(b), ht = H.fromG(t);
    let y = ht.y - hb.y, m = ht.m - hb.m, d = ht.d - hb.d;
    if (d < 0) { m--; const pm = H.prevMonth(ht.y, ht.m); d += H.monthLen(pm.y, pm.m); }
    if (m < 0) { y--; m += 12; }
    return { y, m, d, hb };
  }
  function gregAge(b, t) {
    const a = D.parts(b), c = D.parts(t);
    let y = c.y - a.y, m = c.m - a.m, d = c.d - a.d;
    if (d < 0) { m--; d += new Date(Date.UTC(c.y, c.m - 1, 0)).getUTCDate(); }
    if (m < 0) { y--; m += 12; }
    return { y, m, d };
  }
  const ymdWords = a => IC.isAr() ? `${N(a.y)} سنة و${N(a.m)} شهر و${N(a.d)} يوم` : `${a.y} years, ${a.m} months, ${a.d} days`;
  V.age = function () {
    const saved = IC.S.get('birth');
    return {
      title: L('حساب العمر', 'Age calculator'),
      html: `<section class="card stack"><div class="field"><span>${L('تاريخ الميلاد', 'Date of birth')}</span>${C.dateField('ag', saved ? D.parse(saved) : D.make(2000, 1, 1), 'g')}</div>
        <div id="ag-out" class="stack"></div></section>`,
      mount(root) {
        const out = () => {
          const b = C.readDate(root, 'ag'), el = IC.$('#ag-out', root), t = IC.today();
          if (!b || D.diff(t, b) < 0) { el.innerHTML = `<div class="result muted">${L('أدخل تاريخ ميلاد صحيحاً في الماضي', 'Enter a valid past date of birth')}</div>`; return; }
          IC.S.set('birth', D.ymd(b));
          const ha = hijriAge(b, t), ga = gregAge(b, t), total = D.diff(t, b);
          let nb = null;
          for (const y of [H.fromG(t).y, H.fromG(t).y + 1]) { const g = H.toG(y, ha.hb.m, ha.hb.d) || H.toG(y, ha.hb.m, 29); if (g && D.diff(g, t) >= 0) { nb = g; break; } }
          el.innerHTML = `<div class="result"><div class="muted small">${L('عمرك بالتقويم الهجري', 'Your age in the Hijri calendar')}</div><div class="big">${ymdWords(ha)}</div></div>
            <div class="result"><div class="muted small">${L('عمرك بالتقويم الميلادي', 'Your age in the Gregorian calendar')}</div><div class="big" style="color:var(--gold-strong)">${ymdWords(ga)}</div></div>
            <div><div class="kv"><span class="muted">${L('تاريخ الميلاد هجرياً', 'Hijri date of birth')}</span><b>${IC.fmtH(ha.hb)}</b></div>
            <div class="kv"><span class="muted">${L('يوم الميلاد', 'Day of birth')}</span><b>${IC.wd(D.dow(b))}</b></div>
            <div class="kv"><span class="muted">${L('عدد الأيام', 'Total days')}</span><b>${N(total.toLocaleString('en-US'))}</b></div>
            <div class="kv"><span class="muted">${L('عدد الأسابيع', 'Total weeks')}</span><b>${N(Math.floor(total / 7).toLocaleString('en-US'))}</b></div>
            ${nb ? `<div class="kv"><span class="muted">${L('ذكرى الميلاد الهجرية القادمة', 'Next Hijri birthday')}</span><b>${IC.fmtG(nb)} (${IC.daysWord(D.diff(nb, t))})</b></div>` : ''}</div>`;
        };
        C.wireDates(root, out); out();
      }
    };
  };

  /* ---------- Days between ---------- */
  V.between = function () {
    return {
      title: L('الأيام بين تاريخين', 'Days between dates'),
      html: `<section class="card stack"><div class="field"><span>${L('من تاريخ', 'From')}</span>${C.dateField('b1', IC.today(), 'g')}</div>
        <div class="field"><span>${L('إلى تاريخ', 'To')}</span>${C.dateField('b2', D.add(IC.today(), 30), 'g')}</div>
        <div id="bt-out"></div></section>`,
      mount(root) {
        const out = () => {
          const a = C.readDate(root, 'b1'), b = C.readDate(root, 'b2'), el = IC.$('#bt-out', root);
          if (!a || !b) { el.innerHTML = `<div class="result muted">${L('أدخل تاريخين صحيحين', 'Enter two valid dates')}</div>`; return; }
          const n = Math.abs(D.diff(b, a)), lo = D.diff(b, a) >= 0 ? a : b, hi = lo === a ? b : a;
          const ha = hijriAge(lo, hi), ga = gregAge(lo, hi);
          el.innerHTML = `<div class="result"><div class="big num">${N(n.toLocaleString('en-US'))} ${L('يوماً', n === 1 ? 'day' : 'days')}</div><div class="muted small">${N(Math.floor(n / 7))} ${L('أسبوعاً و', 'weeks and ')}${N(n % 7)} ${L('أيام', 'days')}</div></div>
            <div style="margin-top:.6rem"><div class="kv"><span class="muted">${L('بالحساب الهجري', 'In Hijri terms')}</span><b>${ymdWords(ha)}</b></div><div class="kv"><span class="muted">${L('بالحساب الميلادي', 'In Gregorian terms')}</span><b>${ymdWords(ga)}</b></div></div>`;
        };
        C.wireDates(root, out); out();
      }
    };
  };

  /* ---------- Qibla ---------- */
  V.qibla = function () {
    const c = IC.S.get('city'), q = P.qibla(c.lat, c.lng), km = P.distanceKm(c.lat, c.lng);
    const ticks = Array.from({ length: 72 }, (_, i) => `<line x1="100" y1="${i % 6 ? 14 : 10}" x2="100" y2="20" transform="rotate(${i * 5} 100 100)" stroke="var(--muted)" stroke-width="${i % 18 ? 1 : 2}"/>`).join('');
    const card = [[100, 38, L('ش', 'N')], [166, 105, L('ق', 'E')], [100, 172, L('ج', 'S')], [34, 105, L('غ', 'W')]].map((x, i) => `<text x="${x[0]}" y="${x[1]}" text-anchor="middle" font-size="13" font-weight="700" fill="${i === 0 ? 'var(--danger)' : 'var(--ink)'}">${x[2]}</text>`).join('');
    const dirName = (() => { const names = IC.isAr() ? ['الشمال', 'الشمال الشرقي', 'الشرق', 'الجنوب الشرقي', 'الجنوب', 'الجنوب الغربي', 'الغرب', 'الشمال الغربي'] : ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west']; return names[Math.round(q / 45) % 8]; })();
    return {
      title: L('اتجاه القبلة', 'Qibla direction'),
      html: `<section class="card stack center">
        <div class="row between"><button class="chip" data-act="city">${icon('pin')}${esc(IC.cityName(c))}</button><span class="chip gold num">${N(Math.round(km).toLocaleString('en-US'))} ${L('كم إلى الكعبة', 'km to the Ka‘bah')}</span></div>
        <div class="compass" aria-label="${L('بوصلة القبلة', 'Qibla compass')}">
          <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="var(--surface-2)" stroke="var(--line)" stroke-width="2"/>
            <g class="dial" id="qb-dial">${ticks}${card}
              <g transform="rotate(${q.toFixed(1)} 100 100)"><line x1="100" y1="100" x2="100" y2="46" stroke="var(--gold)" stroke-width="3" stroke-linecap="round"/>
                <rect x="89" y="22" width="22" height="22" rx="3" fill="#1b1b1b" stroke="var(--gold)" stroke-width="1.5"/><rect x="89" y="28" width="22" height="4" fill="var(--gold)"/></g>
            </g>
            <circle cx="100" cy="100" r="5" fill="var(--green)"/><path d="M100 2 l6 10 h-12 z" fill="var(--green)"/></svg></div>
        <div class="result" id="qb-box"><div class="big num" dir="ltr">${N(q.toFixed(1))}°</div><div class="muted small">${L('من الشمال الحقيقي باتجاه عقارب الساعة — نحو ', 'clockwise from true north — towards ') + dirName}</div><div class="small" id="qb-status" style="margin-top:.3rem"></div></div>
        <div class="stats">
          <div class="stat"><b>${N(Math.round(km).toLocaleString('en-US'))} ${L('كم', 'km')}</b><span>${L('المسافة إلى الكعبة', 'Distance to the Ka‘bah')}</span></div>
          <div class="stat"><b>${esc(dirName)}</b><span>${L('الاتجاه العام', 'General direction')}</span></div>
          <div class="stat"><b class="num" dir="ltr">${N(q.toFixed(1))}°</b><span>${L('زاوية القبلة', 'Qibla bearing')}</span></div>
        </div>
        <div class="note">${icon('compass')}<span><b>${L('معايرة البوصلة:', 'Compass calibration:')}</b> ${L('١) ضع الهاتف أفقياً على سطح مستوٍ. ٢) ابتعد عن المعادن والأجهزة الكهربائية وأغطية الهاتف المغناطيسية. ٣) حرّك الهاتف على شكل ∞ عدة مرات. ٤) أعد المعايرة إذا تغيّرت القراءة فجأة أو بعد تغيير مكانك.', '1) Hold the phone flat on a level surface. 2) Move away from metal, electrical devices and magnetic phone covers. 3) Move the phone in a figure-8 a few times. 4) Recalibrate if the reading jumps or after changing location.')}</span></div>
        ${km < 20 ? `<div class="note">${icon('info')}<span>${L('أنت في مكة المكرمة أو قريب جداً منها؛ اتجه مباشرة نحو المسجد الحرام.', 'You are in or very near Makkah; face al-Masjid al-Haram directly.')}</span></div>` : ''}
        <button class="btn block" data-act="start" id="qb-start">${icon('compass')}${L('تشغيل البوصلة', 'Start compass')}</button>
        ${c.gps ? '' : `<div class="note">${icon('pin')}<span>${L('الاتجاه محسوب لمدينة ', 'The direction is calculated for ') + esc(IC.cityName(c)) + L('. لدقة أعلى فعّل موقعك الحالي. ', '. For better accuracy, use your current location. ')}<button class="link" data-act="gps">${L('تحديد موقعي', 'Use my location')}</button></span></div>`}
        <p class="muted small">${L('ضع الهاتف أفقياً بعيداً عن المعادن، وحرّكه على شكل ∞ لمعايرة البوصلة. عند تطابق رمز الكعبة مع السهم العلوي تكون متجهاً إلى القبلة. بدون بوصلة: استخدم الزاوية أعلاه مع اتجاه الشمال.', 'Hold the phone flat, away from metal, and move it in a figure-8 to calibrate. When the Ka‘bah marker lines up with the top arrow you are facing the Qibla. Without a compass, use the bearing above from true north.')}</p>
      </section>`,
      mount(root) {
        const dial = IC.$('#qb-dial', root), status = IC.$('#qb-status', root), box = IC.$('#qb-box', root);
        let got = false, aligned = false, smooth = null;
        const apply = hd => {
          got = true;
          if (smooth == null) smooth = hd;
          const diff = ((hd - smooth + 540) % 360) - 180;
          smooth = (smooth + diff * 0.25 + 360) % 360;
          dial.style.transform = `rotate(${-smooth}deg)`;
          const off = ((q - smooth + 540) % 360) - 180, ok = Math.abs(off) < 4;
          status.textContent = ok ? L('أنت متجه إلى القبلة', 'You are facing the Qibla') : off > 0 ? L(`أدر الهاتف ${N(Math.round(off))}° نحو اليمين`, `Turn ${Math.round(off)}° to the right`) : L(`أدر الهاتف ${N(Math.round(-off))}° نحو اليسار`, `Turn ${Math.round(-off)}° to the left`);
          box.style.outline = ok ? '2px solid var(--gold)' : 'none';
          if (ok && !aligned) IC.vibrate(60);
          aligned = ok;
          const btn = IC.$('#qb-start', root); if (btn) btn.hidden = true;
        };
        const onOri = e => {
          let hd = null;
          if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) hd = e.webkitCompassHeading;
          else if (e.absolute && e.alpha != null) hd = 360 - e.alpha;
          if (hd != null) apply(hd);
        };
        const noCompass = () => { if (!got && root.isConnected) status.textContent = L('لم يُعثر على بوصلة (مستشعر مغناطيسي) في هذا الجهاز. استخدم زاوية الاتجاه أعلاه.', 'No compass (magnetic sensor) was found on this device. Use the bearing above.'); };
        const native = IC.Notify.native;
        let nativeSub = null, listening = false;
        const listen = () => {
          if (listening) return;
          listening = true;
          status.textContent = L('جارٍ قراءة البوصلة…', 'Reading the compass…');
          if (native) {
            /* Android app: read the device sensors directly (true north, corrected for magnetic declination) */
            try { nativeSub = window.Capacitor.addListener('Compass', 'heading', d => { if (d && typeof d.heading === 'number') apply(d.heading); }); } catch (e) { nativeSub = null; }
            window.Capacitor.nativePromise('Compass', 'start', { lat: c.lat, lng: c.lng }).then(r => { if (r && r.available === false) { got = false; noCompass(); } }, () => {
              window.addEventListener('deviceorientationabsolute', onOri, true); window.addEventListener('deviceorientation', onOri, true);
            });
          } else {
            window.addEventListener('deviceorientationabsolute', onOri, true);
            window.addEventListener('deviceorientation', onOri, true);
          }
          setTimeout(noCompass, 4000);
        };
        this.unmount = () => {
          window.removeEventListener('deviceorientationabsolute', onOri, true); window.removeEventListener('deviceorientation', onOri, true);
          if (native) { try { if (nativeSub) nativeSub.remove(); } catch (e) { /* ignore */ } window.Capacitor.nativePromise('Compass', 'stop', {}).catch(() => null); }
        };
        const DOE = window.DeviceOrientationEvent;
        /* Start automatically where no permission prompt is needed (Android); iOS requires a tap */
        if (native || (DOE && typeof DOE.requestPermission !== 'function')) listen();
        else if (DOE) {
          /* Browsers that expose a permission call: listen anyway and ask quietly; iPhone still needs the button tap */
          window.addEventListener('deviceorientationabsolute', onOri, true); window.addEventListener('deviceorientation', onOri, true);
          try { DOE.requestPermission().then(r => { if (r === 'granted') listen(); }, () => null); } catch (e) { /* needs a tap */ }
        }
        IC.bind(root, {
          click: {
            city: () => C.cityPicker(),
            gps: () => C.locate(),
            start() {
              if (native) { listening = false; listen(); return; }
              if (!DOE) { status.textContent = L('هذا المتصفح لا يدعم مستشعر الاتجاه. استخدم زاوية الاتجاه أعلاه.', 'This browser has no orientation sensor support. Use the bearing above.'); return; }
              if (typeof DOE.requestPermission === 'function') {
                DOE.requestPermission().then(r => { if (r === 'granted') listen(); else status.textContent = L('لم يُسمح باستخدام مستشعر الحركة.', 'Motion sensor permission was not granted.'); })
                  .catch(() => { status.textContent = L('تعذّر تشغيل البوصلة.', 'Could not start the compass.'); });
              } else { listening = false; listen(); }
            }
          }
        });
      }
    };
  };

  /* ---------- 99 Names of Allah ---------- */
  V.names = function () {
    const list = IC.NAMES99 || [];
    const card = (n, i) => `<div class="name-card" data-search="${esc((n[0] + ' ' + n[1] + ' ' + n[2]).toLowerCase())}">
      <span class="name-num num">${N(i + 1)}</span>
      <div class="name-ar" lang="ar">${esc(n[0])}</div>
      <div class="name-tr">${esc(n[1])}</div>
      <div class="name-mean">${esc(IC.isAr() ? n[3] : n[2])}</div>
      <button class="icon-btn" data-act="cp" data-i="${i}" aria-label="${L('نسخ الاسم', 'Copy name')}">${icon('copy')}</button>
    </div>`;
    return {
      title: L('أسماء الله الحسنى', '99 Names of Allah'),
      html: `<section class="card stack">
        <p class="muted small">${L('«ولله الأسماء الحسنى فادعوه بها» — الأعراف 180. وقال ﷺ: «إن لله تسعة وتسعين اسماً، من أحصاها دخل الجنة» — متفق عليه.', '“And to Allah belong the most beautiful names, so call upon Him by them” — Al-A‘raf 180. The Prophet ﷺ said: “Allah has ninety-nine names; whoever learns them by heart will enter Paradise.” — agreed upon.')}</p>
        <label class="field"><span>${L('بحث بالاسم أو المعنى', 'Search by name or meaning')}</span><input class="input" type="search" id="nm-search" placeholder="${L('مثال: الرحمن، النور، الرزاق', 'e.g. Ar-Rahman, An-Nur, Ar-Razzaq')}" autocomplete="off"></label>
        <div class="names-grid" id="nm-grid">${list.map(card).join('')}</div>
        <div class="empty" id="nm-empty" hidden>${icon('search')}<p>${L('لا توجد أسماء مطابقة لبحثك.', 'No names match your search.')}</p></div>
      </section>`,
      mount(root) {
        const grid = IC.$('#nm-grid', root), empty = IC.$('#nm-empty', root);
        IC.$('#nm-search', root).addEventListener('input', e => {
          const q = e.target.value.trim().toLowerCase();
          let shown = 0;
          IC.$$('.name-card', grid).forEach(c => { const hit = !q || c.dataset.search.includes(q); c.hidden = !hit; if (hit) shown++; });
          empty.hidden = shown > 0;
        });
        IC.bind(root, {
          click: {
            cp(el) {
              const n = list[+el.dataset.i];
              IC.copy(IC.isAr() ? `${n[0]} — ${n[3]}` : `${n[0]} (${n[1]}) — ${n[2]}`);
            }
          }
        });
      }
    };
  };

  /* ---------- Zakat ---------- */
  V.zakat = function () {
    const z = Object.assign({ cash: '', gold: '', karat: 24, silver: '', trade: '', owed: '', debts: '', goldPrice: '', silverPrice: '', basis: 'gold', cur: '' }, IC.S.get('zakat') || {});
    const f = (k, label, ph) => `<label class="field"><span>${label}</span><input class="input num" id="zk-${k}" data-ch="in" data-k="${k}" inputmode="decimal" value="${esc(z[k])}" placeholder="${ph || '0'}"></label>`;
    return {
      title: L('حاسبة الزكاة', 'Zakat calculator'),
      html: `<div class="cols"><div class="col">
        <section class="card stack"><div class="card-title" style="margin:0"><h2>${L('أسعار اليوم', 'Today’s prices')}</h2></div>
          <p class="muted small">${L('أدخل سعر الغرام بعملتك المحلية (يتغير يومياً، لذا لا يُجلب تلقائياً).', 'Enter the price per gram in your currency (it changes daily, so it is not fetched automatically).')}</p>
          <div class="fields">${f('goldPrice', L('سعر غرام الذهب عيار 24', 'Gold price per gram (24k)'))}${f('silverPrice', L('سعر غرام الفضة', 'Silver price per gram'))}
          <label class="field"><span>${L('العملة (اختياري)', 'Currency (optional)')}</span><input class="input" id="zk-cur" data-ch="in" data-k="cur" maxlength="8" value="${esc(z.cur)}" placeholder="${L('ريال', 'USD')}"></label></div>
          <div class="field"><span>${L('أساس حساب النصاب', 'Nisab basis')}</span>${IC.ui.seg('basis', z.basis, [['gold', L('الذهب (85 غ)', 'Gold (85 g)')], ['silver', L('الفضة (595 غ)', 'Silver (595 g)')]])}</div></section>
        <section class="card stack"><div class="card-title" style="margin:0"><h2>${L('الأموال الزكوية', 'Zakatable assets')}</h2></div>
          <div class="fields">${f('cash', L('النقد والأرصدة البنكية', 'Cash and bank balances'))}${f('trade', L('قيمة عروض التجارة', 'Trade goods value'))}${f('owed', L('ديون مرجوّة لك', 'Receivables you expect'))}
          ${f('gold', L('الذهب (بالغرام)', 'Gold (grams)'))}<label class="field"><span>${L('عيار الذهب', 'Gold karat')}</span>${IC.ui.select('karat', z.karat, [[24, '24'], [22, '22'], [21, '21'], [18, '18']], 'zk-karat')}</label>${f('silver', L('الفضة (بالغرام)', 'Silver (grams)'))}
          ${f('debts', L('ديون حالّة عليك (تُخصم)', 'Debts due now (deducted)'))}</div>
          <button class="btn ghost sm" data-act="clear">${icon('reset')}${L('مسح الحقول', 'Clear fields')}</button></section>
        </div><div class="col">
        <section class="card stack" id="zk-out"></section>
        <div class="note">${icon('info')}<span>${L('تجب الزكاة إذا بلغ المال النصاب وحال عليه الحول الهجري، ومقدارها ربع العُشر (2.5%). اختلف الفقهاء في زكاة الحُلي المعدّ للاستعمال وفي بعض الديون؛ فراجع أهل العلم في الحالات الخاصة. هذه الحاسبة للمساعدة في التقدير فقط.', 'Zakat is due once wealth reaches the nisab and a full Hijri year has passed, at a rate of 2.5%. Scholars differ on jewellery kept for personal use and on some debts; consult a scholar for specific cases. This calculator is an estimating aid only.')}</span></div>
        </div></div>`,
      mount(root) {
        const calc = () => {
          const v = k => IC.parseNum(z[k]);
          const gp = v('goldPrice'), sp = v('silverPrice');
          const goldVal = v('gold') * (z.karat / 24) * gp, silverVal = v('silver') * sp;
          const total = v('cash') + v('trade') + v('owed') + goldVal + silverVal - v('debts');
          const nisab = z.basis === 'gold' ? 85 * gp : 595 * sp;
          const cur = z.cur ? ' ' + esc(z.cur) : '';
          const el = IC.$('#zk-out', root);
          const needPrice = (z.basis === 'gold' && !gp) || (z.basis === 'silver' && !sp);
          const due = !needPrice && total >= nisab && total > 0;
          el.innerHTML = `<div class="card-title" style="margin:0"><h2>${L('النتيجة', 'Result')}</h2></div>
            <div><div class="kv"><span class="muted">${L('قيمة الذهب', 'Gold value')}</span><b>${IC.money(goldVal)}${cur}</b></div>
            <div class="kv"><span class="muted">${L('قيمة الفضة', 'Silver value')}</span><b>${IC.money(silverVal)}${cur}</b></div>
            <div class="kv"><span class="muted">${L('صافي المال الزكوي', 'Net zakatable wealth')}</span><b>${IC.money(Math.max(0, total))}${cur}</b></div>
            <div class="kv"><span class="muted">${L('النصاب', 'Nisab')}</span><b>${needPrice ? '—' : IC.money(nisab) + cur}</b></div></div>
            <div class="result">${needPrice ? `<span class="muted">${L('أدخل سعر غرام ', 'Enter the price per gram of ') + (z.basis === 'gold' ? L('الذهب', 'gold') : L('الفضة', 'silver')) + L(' لحساب النصاب', ' to compute the nisab')}</span>`
              : due ? `<div class="muted small">${L('الزكاة الواجبة (2.5%)', 'Zakat due (2.5%)')}</div><div class="big num">${IC.money(total * 0.025)}${cur}</div>`
              : `<div class="big" style="font-size:1.15rem">${L('لم يبلغ المال النصاب، فلا زكاة واجبة', 'Wealth is below the nisab; no zakat is due')}</div>`}</div>
            ${due ? `<div><div class="kv"><span class="muted">${L('زكاة الذهب وحده', 'On gold alone')}</span><b>${IC.money(goldVal * 0.025)}${cur}</b></div><div class="kv"><span class="muted">${L('زكاة الفضة وحدها', 'On silver alone')}</span><b>${IC.money(silverVal * 0.025)}${cur}</b></div><div class="kv"><span class="muted">${L('زكاة النقد والتجارة', 'On cash and trade')}</span><b>${IC.money(Math.max(0, v('cash') + v('trade') + v('owed') - v('debts')) * 0.025)}${cur}</b></div></div>` : ''}`;
        };
        const save = () => IC.S.set('zakat', z);
        IC.bind(root, {
          click: {
            basis: el => { z.basis = el.dataset.v; save(); IC.$$('[data-act="basis"]', root).forEach(b => b.classList.toggle('on', b === el)); calc(); },
            clear: () => { IC.S.set('zakat', { goldPrice: z.goldPrice, silverPrice: z.silverPrice, cur: z.cur, basis: z.basis }); IC.refresh(); }
          },
          input: { in: el => { z[el.dataset.k] = el.value; save(); calc(); } },
          change: { karat: el => { z.karat = +el.value; save(); calc(); } }
        });
        calc();
      }
    };
  };

  /* ---------- Daily worship checklist ---------- */
  const BASE_TASKS = [
    ['fajr', ['صلاة الفجر', 'Fajr prayer']], ['dhuhr', ['صلاة الظهر', 'Dhuhr prayer']], ['asr', ['صلاة العصر', 'Asr prayer']], ['maghrib', ['صلاة المغرب', 'Maghrib prayer']], ['isha', ['صلاة العشاء', 'Isha prayer']],
    ['rawatib', ['السنن الرواتب', 'Sunnah prayers']], ['witr', ['صلاة الوتر', 'Witr prayer']], ['duha', ['صلاة الضحى', 'Duha prayer']],
    ['azkar-m', ['أذكار الصباح', 'Morning adhkar']], ['azkar-e', ['أذكار المساء', 'Evening adhkar']], ['quran', ['ورد القرآن', 'Qur’an portion']], ['sadaqah', ['صدقة', 'Charity']]
  ];
  const tv = { off: 0 };
  V.tasks = function () {
    const today = IC.today(), date = D.add(today, tv.off), key = D.ymd(date);
    const T = IC.S.get('tasks'); T.custom = T.custom || []; T.done = T.done || {};
    const all = BASE_TASKS.map(t => ({ id: t[0], title: IC.tx(t[1]) })).concat(T.custom.map(c => ({ id: c.id, title: c.title, custom: true })));
    const done = T.done[key] || [];
    const week = Array.from({ length: 7 }, (_, i) => { const d = D.add(today, i - 6), k = D.ymd(d); return { d, n: (T.done[k] || []).filter(id => all.some(a => a.id === id)).length }; });
    return {
      title: L('عبادات اليوم', 'Daily worship'),
      html: `<section class="card">
        <div class="cal-nav"><button class="icon-btn" data-act="prev" aria-label="${L('اليوم السابق', 'Previous day')}">${icon('prev', 'flip')}</button>
          <div class="title"><b style="font-size:1.05rem">${tv.off === 0 ? L('اليوم', 'Today') : IC.wd(D.dow(date))}</b><small>${IC.fmtH(H.fromG(date))} · ${IC.fmtG(date)}</small></div>
          <button class="icon-btn" data-act="next" ${tv.off >= 0 ? 'disabled style="opacity:.3"' : ''} aria-label="${L('اليوم التالي', 'Next day')}">${icon('next', 'flip')}</button></div>
        <div class="row" style="margin:.7rem 0 .3rem"><div class="progress grow"><i style="width:${all.length ? done.filter(id => all.some(a => a.id === id)).length / all.length * 100 : 0}%"></i></div><span class="small num muted">${N(done.filter(id => all.some(a => a.id === id)).length)}/${N(all.length)}</span></div>
        <div class="list">${all.map(t => `<div class="item"><button class="check ${done.includes(t.id) ? 'on' : ''} grow" style="background:none;padding:.1rem 0" data-act="tog" data-id="${t.id}" aria-pressed="${done.includes(t.id)}"><span class="box">${icon('check')}</span>${esc(t.title)}</button>${t.custom ? `<button class="icon-btn" data-act="del" data-id="${t.id}" aria-label="${L('حذف', 'Delete')}">${icon('trash')}</button>` : ''}</div>`).join('')}</div>
      </section>
      <section class="card stack"><label class="field"><span>${L('إضافة مهمة أو عبادة', 'Add a task')}</span><span class="row"><input class="input grow" id="tk-new" maxlength="60" placeholder="${L('مثال: صلة رحم', 'e.g. Call a relative')}"><button class="btn" data-act="add" aria-label="${L('إضافة', 'Add')}">${icon('plus')}</button></span></label></section>
      <section class="card"><div class="card-title"><h2>${L('آخر سبعة أيام', 'Last seven days')}</h2></div>
        <div class="stats" style="grid-template-columns:repeat(7,1fr)">${week.map(w => `<div class="stat"><b style="font-size:1.1rem">${N(w.n)}</b><span>${IC.wd(D.dow(w.d), true)}</span></div>`).join('')}</div></section>`,
      mount(root) {
        const save = () => {
          const keys = Object.keys(T.done).sort();
          while (keys.length > 90) delete T.done[keys.shift()];
          IC.S.set('tasks', T);
        };
        const add = () => {
          const v = IC.$('#tk-new', root).value.trim();
          if (!v) { IC.toast(L('اكتب اسم المهمة', 'Enter a task name')); return; }
          T.custom.push({ id: 'c' + Date.now(), title: v }); save(); IC.refresh();
        };
        IC.bind(root, {
          click: {
            prev: () => { tv.off--; IC.refresh(); }, next: () => { if (tv.off < 0) { tv.off++; IC.refresh(); } },
            tog(el) { const id = el.dataset.id; T.done[key] = done.includes(id) ? done.filter(x => x !== id) : done.concat([id]); save(); IC.vibrate(12); IC.refresh(); },
            del(el) { T.custom = T.custom.filter(c => c.id !== el.dataset.id); save(); IC.refresh(); },
            add
          }
        });
        IC.$('#tk-new', root).addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
      }
    };
  };

  /* ---------- Inbox ---------- */
  V.inbox = function () {
    const list = IC.S.get('inbox') || [];
    const fmt = ts => { const d = new Date(ts), p = IC.zoneParts(d, IC.tz()); return IC.fmtG(D.make(p.y, p.m, p.d), { era: false }) + ' · ' + IC.fmtTime(d); };
    const html = `${list.length ? `<section class="card"><div class="list">${list.map(n => `<div class="item"><span class="lead ${n.read ? '' : 'gold'}">${icon('bell')}</span><span class="grow"><span class="t">${esc(n.title)}</span><br><span class="sub">${esc(n.body)}</span><br><span class="sub num">${fmt(n.ts)}</span></span></div>`).join('')}</div></section>
      <button class="btn ghost" data-act="clear">${icon('trash')}${L('مسح الكل', 'Clear all')}</button>` : `<div class="card">${IC.ui.empty('bell', L('لا توجد تنبيهات بعد. ستظهر هنا تنبيهات الصلاة والأذكار والمناسبات.', 'No reminders yet. Prayer, adhkar and occasion alerts will appear here.'))}</div>`}
      <button class="btn block" data-act="settings">${icon('settings')}${L('إعدادات التنبيهات', 'Reminder settings')}</button>`;
    return {
      title: L('التنبيهات', 'Reminders'), html,
      mount(root) {
        if (list.some(n => !n.read)) { list.forEach(n => { n.read = true; }); IC.S.set('inbox', list); }
        IC.bind(root, { click: { clear: () => { IC.S.set('inbox', []); IC.refresh(); }, settings: () => IC.go('notifs') } });
      }
    };
  };

  /* ---------- About ---------- */
  V.about = function () {
    return {
      title: L('عن التطبيق', 'About'),
      html: `<section class="card hero center"><div class="hmonth">${L('نور: التقويم الإسلامي', 'Noor: Islamic Calendar')}</div><div class="hyear">Noor: Islamic Calendar · ${L('الإصدار', 'Version')} ${N('2.1.0')}</div></section>
        <section class="card prose"><h2>${L('المصادر', 'Sources')}</h2><ul>
          <li>${L('التاريخ الهجري: تقويم أم القرى (جداول يونيكود CLDR/ICU المضمّنة في المتصفح)، مع الحساب الجدولي كبديل، وإمكانية التعديل اليدوي بحسب الرؤية.', 'Hijri dates: the Umm al-Qura calendar (Unicode CLDR/ICU tables built into the browser), with tabular arithmetic as an alternative and a manual adjustment for local sighting.')}</li>
          <li>${L('مواقيت الصلاة: حساب فلكي لموضع الشمس وفق زوايا الهيئات المعتمدة (أم القرى، رابطة العالم الإسلامي، الهيئة المصرية، وغيرها).', 'Prayer times: astronomical solar-position calculation using the angles of recognised authorities (Umm al-Qura, Muslim World League, Egyptian Authority and others).')}</li>
          <li>${L('نص المصحف: الرسم العثماني برواية حفص من «موسوعة القرآن الكريم» (quranenc.com)، والترجمة الإنجليزية «صحيح إنترناشيونال».', 'Qur’an text: Uthmani script (Hafs) from The Noble Qur’an Encyclopedia (quranenc.com); English translation: Saheeh International.')}</li>
          <li>${L('الأذكار والأحاديث: من صحيحي البخاري ومسلم والسنن، مع ذكر المصدر ورقم الحديث عند كل نص.', 'Adhkar and hadith: from Sahih al-Bukhari, Sahih Muslim and the Sunan collections, with the source and number shown beside each text.')}</li></ul></section>
        <section class="card prose"><h2>${L('أصوات الأذان — الحقوق والتراخيص', 'Adhan recordings — credits & licences')}</h2><ul>
          <li>${L('أذان المدينة المنورة (الصوت الافتراضي): تسجيل ejaz215، برخصة CC BY 3.0، عبر Wikimedia Commons (حُوّل إلى MP3 وقُصّ الصمت من طرفيه).', 'Madinah adhan recording (default voice): ejaz215, CC BY 3.0, via Wikimedia Commons (converted to MP3, silence trimmed).')} <span class="small" dir="ltr">https://creativecommons.org/licenses/by/3.0/</span></li>
          <li>${L('أذان مكة المكرمة (الحرم): تسجيل Seyfula Islam، برخصة CC BY 3.0، عبر Wikimedia Commons (حُوّل إلى MP3 وقُصّ الصمت من طرفيه).', 'Makkah adhan recording: Seyfula Islam, CC BY 3.0, via Wikimedia Commons (converted to MP3, silence trimmed).')} <span class="small" dir="ltr">https://creativecommons.org/licenses/by/3.0/</span></li>
          <li>${L('أذان الاستوديو: تسجيل Aaqib Azeez / Atcovi، برخصة CC BY-SA 4.0، عبر Wikimedia Commons (حُوّل إلى MP3 وقُصّ الصمت من طرفيه).', 'Studio adhan recording: Aaqib Azeez / Atcovi, CC BY-SA 4.0, via Wikimedia Commons (converted to MP3, silence trimmed).')} <span class="small" dir="ltr">https://creativecommons.org/licenses/by-sa/4.0/</span></li></ul></section>
        <section class="card prose"><h2>${L('صور شاشة الأذان — الحقوق والتراخيص', 'Adhan screen photos — credits & licences')}</h2><ul>
          <li>${L('صورة المسجد النبوي: Adli Wahid، برخصة CC BY-SA 4.0، عبر Wikimedia Commons (قُصّت لتناسب الشاشة).', 'Prophet’s Mosque photo: Adli Wahid, CC BY-SA 4.0, via Wikimedia Commons (cropped to fit the screen).')} <span class="small" dir="ltr">https://creativecommons.org/licenses/by-sa/4.0/</span></li>
          <li>${L('صورة الكعبة المشرفة: Shahin Olakara، برخصة CC BY 2.0، عبر Wikimedia Commons (قُصّت لتناسب الشاشة).', 'Kaaba photo: Shahin Olakara, CC BY 2.0, via Wikimedia Commons (cropped to fit the screen).')} <span class="small" dir="ltr">https://creativecommons.org/licenses/by/2.0/</span></li></ul></section>
        <section class="card prose"><h2>${L('تنبيهات مهمة', 'Important notes')}</h2><ul>
          <li>${L('بدايات الشهور الهجرية تثبت شرعاً برؤية الهلال، والتواريخ المعروضة حسابية قد تختلف يوماً.', 'Hijri months are confirmed by moon sighting; the dates shown are calculated and may differ by a day.')}</li>
          <li>${L('المواقيت تقريبية بدقة دقائق؛ والمرجع هو التقويم المعتمد في بلدك.', 'Prayer times are accurate to within minutes; your local official timetable takes precedence.')}</li>
          <li>${L('بياناتك (الإعدادات، العلامات، المتابعة) محفوظة على جهازك فقط.', 'Your data (settings, bookmarks, tracking) is stored only on your device.')}</li></ul></section>
        ${IC.signature()}`
    };
  };
})(window.IC);
