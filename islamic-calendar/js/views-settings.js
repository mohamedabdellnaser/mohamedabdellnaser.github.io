/* Settings and reminder management */
(function (IC) {
  'use strict';
  const { L, N, esc, H, P, icon } = IC;
  const C = IC.cmp, V = IC.views, S = IC.S;
  const rowT = (label, key, on, sub) => `<div class="item"><span class="grow"><span class="t" style="font-weight:500">${label}</span>${sub ? `<br><span class="sub">${sub}</span>` : ''}</span>${IC.ui.toggle(key, on, label)}</div>`;

  function saveFile(name, text) {
    const fallback = () => {
      try {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
        a.download = name; document.body.appendChild(a); a.click(); a.remove();
        IC.toast(L('تم تجهيز ملف النسخة الاحتياطية', 'Backup file prepared'));
      } catch (e) { IC.copy(text); }
    };
    if (IC.Notify.native) { IC.copy(text); IC.toast(L('نُسخت النسخة الاحتياطية إلى الحافظة — الصقها في ملاحظة أو رسالة لنفسك لحفظها', 'Backup copied to the clipboard — paste it into a note or a message to yourself to keep it'), 5000); return; }
    if (window.claude && typeof window.claude.use === 'function') {
      window.claude.use('downloads').then(dl => {
        if (!dl) { IC.copy(text); IC.toast(L('الحفظ كملف غير متاح هنا؛ نُسخت البيانات إلى الحافظة', 'Saving a file is unavailable here; the data was copied instead'), 4000); return; }
        return dl.save({ filename: name, data: text }).then(() => IC.toast(L('تم حفظ النسخة الاحتياطية', 'Backup saved')), err => {
          if (err && err.code === 'declined') return;
          IC.copy(text); IC.toast(L('تعذّر حفظ الملف؛ نُسخت البيانات إلى الحافظة', 'Could not save the file; the data was copied instead'), 4000);
        });
      }).catch(() => IC.copy(text));
    } else fallback();
  }

  V.prefs = function () {
    const city = S.get('city'), off = +S.get('hijriOffset') || 0, hm = S.get('hijriMethod');
    const th = H.today();
    const html = `
      <div class="cols"><div class="col">
      <section class="card stack"><div class="card-title" style="margin:0"><h2>${L('اللغة والمظهر', 'Language & appearance')}</h2></div>
        <div class="field"><span>${L('اللغة', 'Language')}</span>${IC.ui.seg('lang', S.get('lang'), [['ar', 'العربية'], ['en', 'English']])}</div>
        <div class="field"><span>${L('المظهر', 'Theme')}</span>${IC.ui.seg('theme', S.get('theme'), [['auto', L('تلقائي', 'Auto')], ['light', L('فاتح', 'Light')], ['dark', L('داكن', 'Dark')], ['amoled', L('أسود نقي', 'AMOLED')]])}</div>
        <div class="field"><span>${L('حجم الخط', 'Text size')}</span>${IC.ui.seg('font', String(S.get('fontScale')), [['0.9', L('صغير', 'Small')], ['1', L('عادي', 'Normal')], ['1.15', L('كبير', 'Large')], ['1.3', L('أكبر', 'Largest')]])}</div>
        ${IC.isAr() ? `<div class="field"><span>الأرقام</span>${IC.ui.seg('digits', S.get('digits'), [['arab', '١٢٣ عربية'], ['latn', '123 إنجليزية']])}</div>` : ''}
        <div class="field"><span>${L('صيغة الوقت', 'Time format')}</span>${IC.ui.seg('tf', S.get('timeFormat'), [['12', L('12 ساعة', '12-hour')], ['24', L('24 ساعة', '24-hour')]])}</div>
      </section>
      <section class="card stack"><div class="card-title" style="margin:0"><h2>${L('الدولة والمدينة', 'Country & city')}</h2></div>
        <button class="item" data-act="city" style="border:0;padding:0"><span class="lead">${icon('pin')}</span><span class="grow"><span class="t">${esc(IC.cityName(city))}</span><br><span class="sub">${esc(IC.countryName(city.cc))}${city.cc ? ' · ' : ''}<span class="num" dir="ltr">${city.lat.toFixed(2)}, ${city.lng.toFixed(2)}</span>${city.gps ? L(' · تحديد تلقائي', ' · auto-detected') : ''}</span></span><span class="link">${L('تغيير', 'Change')}</span></button>
        <button class="btn ghost block" data-act="gps">${icon('pin')}${L('تحديد موقعي تلقائياً', 'Detect my location')}</button>
      </section>
      <section class="card stack"><div class="card-title" style="margin:0"><h2>${L('مواقيت الصلاة', 'Prayer times')}</h2></div>
        <label class="field"><span>${L('طريقة الحساب', 'Calculation method')}</span>${IC.ui.select('method', S.get('method'), Object.keys(P.METHODS).map(k => [k, L(P.METHODS[k].ar, P.METHODS[k].en)]), 'st-method')}</label>
        <div class="list">${rowT(L('اختيار الطريقة تلقائياً حسب الدولة', 'Pick the method automatically by country'), 'autoMethod', S.get('autoMethod'))}</div>
        <div class="field"><span>${L('مذهب حساب العصر', 'Asr calculation')}</span>${IC.ui.seg('asr', S.get('asr'), [['shafi', L('الجمهور', 'Standard')], ['hanafi', L('حنفي', 'Hanafi')]])}</div>
        <label class="field"><span>${L('خطوط العرض المرتفعة (الفجر والعشاء)', 'High latitudes (Fajr and Isha)')}</span>${IC.ui.select('highLat', S.get('highLat'), [['angle', L('بحسب الزاوية (موصى به)', 'Angle-based (recommended)')], ['middle', L('منتصف الليل', 'Middle of the night')], ['seventh', L('سُبع الليل', 'One-seventh of the night')], ['none', L('بدون تعديل', 'No adjustment')]], 'st-highlat')}</label>
        <label class="field"><span>${L('الإمساك قبل الفجر (بالدقائق)', 'Imsak before Fajr (minutes)')}</span>${IC.ui.select('imsak', S.get('imsakMin'), [0, 5, 10, 15, 20].map(v => [v, N(v)]), 'st-imsak')}</label>
        <label class="field"><span>${L('تعديل المواقيت يدوياً (بالدقائق)', 'Manual time adjustment (minutes)')}</span>${IC.ui.select('timeAdjust', S.get('timeAdjust') || 0, [-30,-25,-20,-15,-12,-10,-8,-5,-3,-2,-1,0,1,2,3,5,8,10,12,15,20,25,30].map(v => [v, v === 0 ? L('بدون تعديل', 'No adjustment') : (v > 0 ? '+' : '−') + N(Math.abs(v))]), 'st-timeadjust')}</label>
        <p class="muted small">${L('لو مسجدك بيأذن بعد المواقيت المحسوبة أو قبلها بدقائق ثابتة، ظبط التعديل هنا وهيتطبق على كل الصلوات والأذان.', 'If your mosque calls the adhan a fixed number of minutes after or before the calculated times, set the adjustment here; it applies to all prayers and the adhan.')}</p>
      </section>
      </div><div class="col">
      <section class="card stack"><div class="card-title" style="margin:0"><h2>${L('التقويم الهجري', 'Hijri calendar')}</h2></div>
        <label class="field"><span>${L('طريقة اعتماد التقويم', 'Calendar method')}</span>${IC.ui.select('hmethod', hm, ['umalqura', 'country', 'civil', 'astro'].map(k => [k, H.methodName(k)]), 'st-hmethod')}</label>
        <p class="muted small">${{
          umalqura: L('التقويم الرسمي في المملكة العربية السعودية، وتعتمده كثير من الدول والتطبيقات.', 'The official calendar of Saudi Arabia, followed by many countries and apps.'),
          country: L('أم القرى مع فرق تقريبي للدول التي تعتمد الرؤية المحلية وتتأخر غالباً يوماً (مثل المغرب وباكستان والهند وبنغلاديش). الفرق الحالي لدولتك: ', 'Umm al-Qura with an approximate shift for countries that rely on local sighting and are usually a day later (e.g. Morocco, Pakistan, India, Bangladesh). Current shift for your country: ') + N((IC.HIJRI_COUNTRY_OFFSET[city.cc] || 0)) + L(' يوم.', ' day.'),
          civil: L('حساب حسابي ثابت بدورة 30 سنة (الأشهر الفردية 30 يوماً والزوجية 29). قد يختلف يوماً أو يومين عن الرؤية.', 'A fixed arithmetic 30-year cycle (odd months 30 days, even months 29). May differ from sighting by a day or two.'),
          astro: L('كالحساب الجدولي مع بداية التقويم يوم الخميس 15 يوليو 622م.', 'As the tabular calendar, with the epoch on Thursday 15 July 622 CE.')
        }[hm]}</p>
        ${!H.uqSupported && (hm === 'umalqura' || hm === 'country') ? `<div class="note">${icon('info')}<span>${L('متصفحك لا يوفر جداول أم القرى، لذا يُستخدم الحساب الجدولي بدلاً منها.', 'Your browser does not provide the Umm al-Qura tables, so tabular arithmetic is used instead.')}</span></div>` : ''}
        <div class="field"><span>${L('تعديل التاريخ الهجري يدوياً (بحسب رؤية الهلال)', 'Manual Hijri adjustment (for moon sighting)')}</span>
          <div class="row"><button class="btn ghost" data-act="offMinus" aria-label="${L('تأخير يوم', 'One day earlier')}" ${off <= -2 ? 'disabled' : ''}>−</button>
          <div class="grow center"><b class="num" style="font-size:1.2rem">${off === 0 ? L('بدون تعديل', 'No adjustment') : N((off > 0 ? '+' : '−') + Math.abs(off)) + ' ' + L(Math.abs(off) === 1 ? 'يوم' : 'يومان', Math.abs(off) === 1 ? 'day' : 'days')}</b></div>
          <button class="btn ghost" data-act="offPlus" aria-label="${L('تقديم يوم', 'One day later')}" ${off >= 2 ? 'disabled' : ''}>+</button></div></div>
        <div class="result"><div class="muted small">${L('تاريخ اليوم بهذه الإعدادات', 'Today with these settings')}</div><div class="big">${IC.fmtH(th)}</div></div>
      </section>
      <section class="card"><div class="list">
        <button class="item" data-act="notifs"><span class="lead">${icon('bell')}</span><span class="grow"><span class="t">${L('إدارة التنبيهات', 'Manage reminders')}</span><br><span class="sub">${L('الصلاة، الأذكار، الصيام، المناسبات', 'Prayer, adhkar, fasting, occasions')}</span></span>${icon('next', 'chev')}</button>
        <button class="item" data-act="about"><span class="lead">${icon('info')}</span><span class="grow"><span class="t">${L('عن التطبيق والمصادر', 'About & sources')}</span></span>${icon('next', 'chev')}</button>
      </div></section>
      <section class="card stack"><div class="card-title" style="margin:0"><h2>${L('الخصوصية', 'Privacy')}</h2></div>
        <p class="small">${L('لا يوجد حساب ولا خادم: كل بياناتك تبقى على هذا الجهاز. يُستخدم موقعك الجغرافي لحساب المواقيت والقبلة فقط، ولا يُرسل إلى أي جهة.', 'No account and no server: all your data stays on this device. Your location is used only to calculate prayer times and the Qibla, and is never sent anywhere.')}</p>
        <div class="list">${rowT(L('حفظ موقعي المحدَّد تلقائياً', 'Remember my detected location'), 'saveLoc', S.get('saveLocation'), L('عند الإيقاف يُحذف الموقع الدقيق ويُعتمد أقرب مدينة', 'When off, precise coordinates are dropped in favour of the nearest city'))}</div>
        <div class="row wrap" style="gap:.5rem"><button class="btn ghost sm" data-act="clearInbox">${L('مسح سجل التنبيهات', 'Clear reminder history')}</button><button class="btn danger sm" data-act="wipe">${icon('trash')}${L('حذف كل البيانات', 'Delete all data')}</button></div>
        ${S.ok() ? '' : `<div class="note">${icon('info')}<span>${L('التخزين المحلي غير متاح في هذا المتصفح (ربما وضع التصفح الخاص)، فلن تُحفظ التغييرات بعد إغلاق الصفحة.', 'Local storage is unavailable in this browser (perhaps private mode), so changes will not persist after closing the page.')}</span></div>`}
      </section>
      <section class="card stack"><div class="card-title" style="margin:0"><h2>${L('النسخ الاحتياطي والاستعادة', 'Backup & restore')}</h2></div>
        <p class="muted small">${L('يشمل الإعدادات، العلامات المرجعية، المناسبات الشخصية، السبحة، ومتابعة رمضان والعبادات.', 'Includes settings, bookmarks, personal occasions, tasbih, and Ramadan and worship tracking.')}</p>
        <div class="row wrap" style="gap:.5rem"><button class="btn sm" data-act="export">${icon('save')}${L('حفظ نسخة احتياطية', 'Save backup')}</button><button class="btn ghost sm" data-act="copyBackup">${icon('copy')}${L('نسخ كنص', 'Copy as text')}</button></div>
        <label class="field"><span>${L('استعادة من ملف', 'Restore from file')}</span><input class="input" type="file" id="st-file" accept=".json,application/json,text/plain"></label>
        <label class="field"><span>${L('أو الصق نص النسخة الاحتياطية', 'Or paste the backup text')}</span><textarea class="input" id="st-paste" placeholder='{"app":"islamic-calendar", …}'></textarea></label>
        <button class="btn ghost block" data-act="import">${L('استعادة البيانات', 'Restore data')}</button>
      </section>
      </div></div>`;
    return {
      title: L('الإعدادات', 'Settings'), html,
      mount(root) {
        const set = (k, v) => { S.set(k, v); IC.applySettings(); IC.refresh(); };
        const restore = text => {
          try { S.importAll(text); IC.applySettings(); IC.toast(L('تمت استعادة البيانات', 'Data restored')); IC.refresh(true); }
          catch (e) { IC.toast(L('الملف غير صالح: ليس نسخة احتياطية من هذا التطبيق', 'Invalid file: not a backup from this app'), 4000); }
        };
        IC.bind(root, {
          click: {
            lang: el => set('lang', el.dataset.v), theme: el => set('theme', el.dataset.v), font: el => set('fontScale', +el.dataset.v),
            digits: el => set('digits', el.dataset.v), tf: el => set('timeFormat', el.dataset.v), asr: el => set('asr', el.dataset.v),
            city: () => C.cityPicker(), gps: () => C.locate(),
            offMinus: () => set('hijriOffset', Math.max(-2, off - 1)), offPlus: () => set('hijriOffset', Math.min(2, off + 1)),
            notifs: () => IC.go('notifs'), about: () => IC.go('about'),
            clearInbox: () => { S.set('inbox', []); IC.toast(L('تم المسح', 'Cleared')); },
            wipe: () => IC.confirm(L('سيُحذف كل شيء: الإعدادات والعلامات والمتابعة والمناسبات الشخصية. لا يمكن التراجع.', 'Everything will be deleted: settings, bookmarks, tracking and personal occasions. This cannot be undone.'), () => { S.reset(); IC.applySettings(); IC.toast(L('تم حذف كل البيانات', 'All data deleted')); IC.tab('home'); }, L('حذف الكل', 'Delete all')),
            export: () => saveFile('islamic-calendar-backup-' + IC.D.ymd(IC.today()) + '.json', S.exportAll()),
            copyBackup: () => IC.copy(S.exportAll()),
            import: () => { const t = IC.$('#st-paste', root).value.trim(); if (!t) { IC.toast(L('اختر ملفاً أو الصق النص أولاً', 'Choose a file or paste the text first')); return; } restore(t); }
          },
          change: {
            method: el => { S.set('autoMethod', false); set('method', el.value); },
            autoMethod: el => { S.set('autoMethod', el.checked); if (el.checked) C.setCity(S.get('city'), true); else IC.refresh(); },
            highLat: el => set('highLat', el.value), imsak: el => set('imsakMin', +el.value), timeAdjust: el => set('timeAdjust', +el.value), hmethod: el => set('hijriMethod', el.value),
            saveLoc: el => {
              S.set('saveLocation', el.checked);
              const c = S.get('city');
              if (!el.checked && c.gps) { const near = IC.nearestCity(c.lat, c.lng).city; C.setCity(Object.assign({}, near), true); IC.toast(L('اعتُمدت أقرب مدينة: ', 'Using nearest city: ') + IC.cityName(near)); }
            }
          }
        });
        IC.$('#st-file', root).addEventListener('change', e => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => restore(String(r.result));
          r.onerror = () => IC.toast(L('تعذّرت قراءة الملف', 'Could not read the file'));
          r.readAsText(f);
        });
      }
    };
  };

  V.notifs = function () {
    const n = S.get('notif'), perm = IC.Notify.permission();
    const permText = { granted: L('مفعّلة', 'Enabled'), denied: L('محظورة من إعدادات المتصفح', 'Blocked in browser settings'), default: L('غير مفعّلة بعد', 'Not enabled yet'), unsupported: L('غير مدعومة في هذا العرض', 'Not supported in this view') }[perm];
    const time = (key, val, label) => `<input type="time" class="input" style="width:auto;min-height:2.2rem" data-ch="${key}" value="${esc(val)}" aria-label="${label}">`;
    const html = `
      <div id="fs-slot"></div>
      <section class="card stack">
        <div class="list">${rowT(`<b>${L('تفعيل التنبيهات', 'Enable reminders')}</b>`, 'enabled', n.enabled)}${rowT(L('صوت التنبيه', 'Reminder sound'), 'sound', n.sound)}</div>
        <div class="kv"><span class="muted">${L('إشعارات النظام', 'System notifications')}</span><b>${permText}</b></div>
        <div class="row wrap" style="gap:.5rem">${perm === 'default' ? `<button class="btn sm" data-act="perm">${icon('bell')}${L('السماح بالإشعارات', 'Allow notifications')}</button>` : ''}<button class="btn ghost sm" data-act="test">${L('تجربة تنبيه', 'Send a test')}</button></div>
        <div class="note">${icon('info')}<span>${(IC.Notify.native ? L('تُجدوَل التنبيهات على الجهاز لسبعة أيام قادمة وتصلك حتى والتطبيق مغلق. افتح التطبيق مرة كل بضعة أيام لتجديد الجدولة، واستثنِه من «توفير البطارية» إن تأخرت التنبيهات.', 'Reminders are scheduled on the device for the next seven days and arrive even when the app is closed. Open the app every few days to renew them, and exempt it from battery saving if alerts arrive late.') : L('تعمل التنبيهات ما دام التطبيق مفتوحاً أو يعمل في الخلفية، وتظهر دائماً داخل التطبيق وفي سجل التنبيهات. لضمان وصولها ثبّت التطبيق على الشاشة الرئيسية واسمح بالإشعارات.', 'Reminders run while the app is open or in the background, and always appear in-app and in the reminder history. For best results, install the app to your home screen and allow notifications.'))}</span></div>
      </section>
      <div class="cols"><div class="col">
      <section class="card"><div class="card-title"><h2>${L('أوقات الصلاة', 'Prayer times')}</h2></div><div class="list">
        ${P.KEYS.map(k => `<div class="item"><span class="grow"><span class="t" style="font-weight:500">${P.name(k)}</span></span>${IC.ui.select('ps-' + k, (n.prayerSound || {})[k] || 'chime', [['adhan', L('أذان كامل', 'Full adhan')], ['chime', L('تنبيه قصير', 'Short tone')], ['off', L('صامت', 'Silent')]], 'nf-ps-' + k).replace('class="input"', 'class="input" style="width:auto;min-height:2.2rem"')}${IC.ui.toggle('p-' + k, n.prayers[k], P.name(k))}</div>`).join('')}
        <div class="item"><span class="grow"><span class="t" style="font-weight:500">${L('صوت الأذان', 'Adhan voice')}</span><br><span class="sub">${L('يُشغَّل الأذان كاملاً داخل التطبيق، ويُستخدم صوته في إشعار النظام', 'The full adhan plays in the app, and its sound is used for the system notification')}</span></span>${IC.ui.select('adhanVoice', n.adhanVoice || 'adhan1', [['adhan1', L('المدينة المنورة (الافتراضي)', 'Madinah (default)')], ['adhan2', L('مكة المكرمة — الحرم', 'Makkah — Haram')], ['adhan3', L('تسجيل استوديو', 'Studio recording')]], 'nf-voice').replace('class="input"', 'class="input" style="width:auto;min-height:2.2rem"')}</div>
        <div class="row wrap" style="gap:.5rem;padding:.5rem 0"><button class="btn ghost sm" data-act="testAdhan">${icon('bell')}${L('تجربة الأذان وشاشته', 'Test adhan & its screen')}</button><button class="btn ghost sm" data-act="stopAdhan">${L('إيقاف', 'Stop')}</button></div>
        ${rowT(L('تنبيه عند دخول الوقت', 'Alert when the time begins'), 'atTime', n.atTime)}
        <div class="item"><span class="grow"><span class="t" style="font-weight:500">${L('تنبيه قبل دخول الوقت', 'Alert before the time')}</span></span>${IC.ui.select('before', n.before, [[0, L('بدون', 'Off')], [5, N(5) + L(' د', ' min')], [10, N(10) + L(' د', ' min')], [15, N(15) + L(' د', ' min')], [20, N(20) + L(' د', ' min')], [30, N(30) + L(' د', ' min')]], 'nf-before').replace('class="input"', 'class="input" style="width:auto;min-height:2.2rem"')}</div>
      </div></section>
      <section class="card"><div class="card-title"><h2>${L('الأذكار', 'Adhkar')}</h2></div><div class="list">
        <div class="item"><span class="grow"><span class="t" style="font-weight:500">${L('أذكار الصباح', 'Morning adhkar')}</span><br><span class="sub">${n.azkarMMode === 'time' ? L('وقت ثابت', 'Fixed time') : L('بعد الفجر بـ ', 'After Fajr by ') + N(n.azkarMOffset) + L(' دقيقة', ' min')}</span></span>${IC.ui.toggle('azkarM', n.azkarM, L('أذكار الصباح', 'Morning adhkar'))}</div>
        <div class="item"><span class="grow"><span class="t" style="font-weight:500">${L('توقيت أذكار الصباح', 'Morning timing')}</span></span>${IC.ui.select('azkarMMode', n.azkarMMode || 'fajr', [['fajr', L('بعد الفجر', 'After Fajr')], ['time', L('وقت ثابت', 'Fixed time')]], 'nf-azm-mode').replace('class="input"', 'class="input" style="width:auto;min-height:2.2rem"')}${n.azkarMMode === 'time' ? time('azkarMTime', n.azkarMTime, L('وقت أذكار الصباح', 'Morning time')) : IC.ui.select('azkarMOffset', n.azkarMOffset, [0, 15, 30, 45, 60].map(v => [v, N(v) + L(' د', ' min')]), 'nf-azm-off').replace('class="input"', 'class="input" style="width:auto;min-height:2.2rem"')}</div>
        <div class="item"><span class="grow"><span class="t" style="font-weight:500">${L('أذكار المساء', 'Evening adhkar')}</span><br><span class="sub">${n.azkarEMode === 'time' ? L('وقت ثابت', 'Fixed time') : n.azkarEMode === 'maghrib' ? L('قبل المغرب بـ ', 'Before Maghrib by ') + N(n.azkarEOffset) + L(' دقيقة', ' min') : L('بعد العصر بـ ', 'After Asr by ') + N(n.azkarEOffset) + L(' دقيقة', ' min')}</span></span>${IC.ui.toggle('azkarE', n.azkarE, L('أذكار المساء', 'Evening adhkar'))}</div>
        <div class="item"><span class="grow"><span class="t" style="font-weight:500">${L('توقيت أذكار المساء', 'Evening timing')}</span></span>${IC.ui.select('azkarEMode', n.azkarEMode || 'asr', [['asr', L('بعد العصر', 'After Asr')], ['maghrib', L('قبل المغرب', 'Before Maghrib')], ['time', L('وقت ثابت', 'Fixed time')]], 'nf-aze-mode').replace('class="input"', 'class="input" style="width:auto;min-height:2.2rem"')}${n.azkarEMode === 'time' ? time('azkarETime', n.azkarETime, L('وقت أذكار المساء', 'Evening time')) : IC.ui.select('azkarEOffset', n.azkarEOffset, [0, 15, 30, 45, 60].map(v => [v, N(v) + L(' د', ' min')]), 'nf-aze-off').replace('class="input"', 'class="input" style="width:auto;min-height:2.2rem"')}</div>
      </div></section>
      </div><div class="col">
      <section class="card"><div class="card-title"><h2>${L('الصيام والمناسبات', 'Fasting & occasions')}</h2></div><div class="list">
        ${rowT(L('الأيام البيض', 'White Days'), 'whiteDays', n.whiteDays, L('تذكير مساء يوم 12 من كل شهر هجري', 'Reminder on the evening of the 12th of each Hijri month'))}
        ${rowT(L('صيام الاثنين والخميس', 'Monday & Thursday fasts'), 'monThu', n.monThu, L('تذكير في المساء السابق', 'Reminder the evening before'))}
        ${rowT(L('يوم عرفة', 'Day of ‘Arafah'), 'arafah', n.arafah)}${rowT(L('عاشوراء وتاسوعاء', '‘Ashura and the 9th'), 'ashura', n.ashura)}
        ${rowT(L('عشر ذي الحجة', 'First ten of Dhul-Hijjah'), 'dhulHijjah', n.dhulHijjah !== false, L('تذكير مساء آخر يوم من ذي القعدة', 'Reminder on the last evening of Dhul-Qa‘dah'))}${rowT(L('الست من شوال', 'Six of Shawwal'), 'shawwal6', n.shawwal6 !== false, L('تذكير مساء يوم العيد', 'Reminder on Eid evening'))}
        ${rowT(L('بداية شهر رمضان', 'Start of Ramadan'), 'ramadan', n.ramadan)}
        ${rowT(L('عيد الفطر', 'Eid al-Fitr'), 'eidFitr', n.eidFitr)}${rowT(L('عيد الأضحى', 'Eid al-Adha'), 'eidAdha', n.eidAdha)}
        <div class="item"><span class="grow"><span class="t" style="font-weight:500">${L('التذكير قبل المناسبات الكبرى بـ', 'Remind me before major occasions')}</span><br><span class="sub">${L('رمضان والعيدان وعرفة وعاشوراء', 'Ramadan, the two Eids, ‘Arafah and ‘Ashura')}</span></span>${IC.ui.select('eventLead', n.eventLead || 1, [[1, L('يوم واحد', '1 day')], [3, N(3) + L(' أيام', ' days')], [7, N(7) + L(' أيام', ' days')]], 'nf-lead').replace('class="input"', 'class="input" style="width:auto;min-height:2.2rem"')}</div>
        ${rowT(L('المناسبات الإسلامية والشخصية القادمة', 'Upcoming Islamic and personal occasions'), 'events', n.events)}
        <div class="item"><span class="grow"><span class="t" style="font-weight:500">${L('وقت تذكير المساء السابق', 'Evening-before reminder time')}</span></span>${time('dayTime', n.dayTime, L('وقت التذكير', 'Reminder time'))}</div>
      </div></section>
      <section class="card"><div class="card-title"><h2>${L('رمضان', 'Ramadan')}</h2></div><div class="list">
        <div class="item"><span class="grow"><span class="t" style="font-weight:500">${L('تنبيه السحور قبل الإمساك', 'Suhoor alert before imsak')}</span></span>${IC.ui.select('suhoorBefore', n.suhoorBefore, [15, 30, 45, 60, 90].map(v => [v, N(v) + L(' د', ' min')]), 'nf-suhoor').replace('class="input"', 'class="input" style="width:auto;min-height:2.2rem"')}${IC.ui.toggle('suhoor', n.suhoor, L('تنبيه السحور', 'Suhoor alert'))}</div>
        ${rowT(L('تنبيه وقت الإفطار', 'Iftar time alert'), 'iftar', n.iftar)}
      </div></section>
      <section class="card stack"><div class="card-title" style="margin:0"><h2>${L('إذا تأخرت التنبيهات: استثناء البطارية', 'If alerts arrive late: battery exemption')}</h2></div>
        <p class="small">${L('بعض الهواتف توقف التطبيقات في الخلفية لتوفير البطارية، فتتأخر تنبيهات الصلاة أو لا تصل. الحل: استثنِ هذا التطبيق من قيود البطارية.', 'Some phones stop background apps to save battery, which can delay or drop prayer alerts. The fix: exempt this app from battery restrictions.')}</p>
        <ul class="small" style="margin:0;padding-inline-start:1.2rem;line-height:1.9">
          <li><b>${L('أندرويد عام', 'Android (general)')}</b>: ${L('الإعدادات ← التطبيقات ← نور ← البطارية ← «غير مقيد».', 'Settings → Apps → Noor → Battery → “Unrestricted”.')}</li>
          <li><b>${L('سامسونج', 'Samsung')}</b>: ${L('الإعدادات ← العناية بالبطارية ← حدود الاستخدام في الخلفية ← «التطبيقات التي لا تنام أبداً» ← أضف التطبيق. وأيضاً: الإعدادات ← التطبيقات ← نور ← البطارية ← «غير مقيد».', 'Settings → Battery care → Background usage limits → “Never sleeping apps” → add the app. Also: Settings → Apps → Noor → Battery → “Unrestricted”.')}</li>
          <li><b>${L('شاومي (MIUI/HyperOS)', 'Xiaomi (MIUI/HyperOS)')}</b>: ${L('الإعدادات ← التطبيقات ← إدارة التطبيقات ← نور ← موفر البطارية ← «بدون قيود»، وفعّل «التشغيل التلقائي» واسمح بالإشعارات.', 'Settings → Apps → Manage apps → Noor → Battery saver → “No restrictions”, and turn on “Autostart” and allow notifications.')}</li>
          <li>${L('إذا طلب النظام إذن «المنبهات والتذكيرات» فاسمح به، فهو ما يجعل تنبيه الصلاة يصل في وقته بالضبط.', 'If the system asks for the “Alarms & reminders” permission, allow it — it is what lets prayer alerts arrive exactly on time.')}</li>
          <li>${L('إذا لم تظهر شاشة الأذان والهاتف مقفل، فاسمح للتطبيق بـ«الإشعارات بملء الشاشة» من: الإعدادات ← التطبيقات ← نور ← الإشعارات. وعلى هواتف شاومي فعّل أيضاً «الإشعارات العائمة» و«عرض النوافذ المنبثقة أثناء العمل في الخلفية» و«العرض على شاشة القفل» من صفحة أذونات التطبيق.', 'If the adhan screen does not appear while the phone is locked, allow “Full-screen notifications” for the app: Settings → Apps → Noor → Notifications. On Xiaomi phones also enable “Floating notifications”, “Display pop-up windows while running in the background” and “Show on Lock screen” in the app permissions page.')}</li>
        </ul>
      </section>
      </div></div>`;
    return {
      title: L('إدارة التنبيهات', 'Reminders'), html,
      mount(root) {
        const simple = ['enabled', 'sound', 'atTime', 'azkarM', 'azkarE', 'whiteDays', 'monThu', 'arafah', 'ashura', 'dhulHijjah', 'shawwal6', 'ramadan', 'eidFitr', 'eidAdha', 'events', 'suhoor', 'iftar'];
        const change = {};
        simple.forEach(k => { change[k] = el => { S.set('notif.' + k, el.checked); if (k === 'enabled' && el.checked && IC.Notify.permission() === 'default') IC.Notify.request().then(() => IC.refresh()); }; });
        P.KEYS.forEach(k => { change['p-' + k] = el => S.set('notif.prayers.' + k, el.checked); change['ps-' + k] = el => { S.set('notif.prayerSound.' + k, el.value); }; });
        ['azkarMTime', 'azkarETime', 'dayTime'].forEach(k => { change[k] = el => { if (/^\d\d:\d\d$/.test(el.value)) S.set('notif.' + k, el.value); }; });
        change.before = el => S.set('notif.before', +el.value);
        change.suhoorBefore = el => S.set('notif.suhoorBefore', +el.value);
        change.adhanVoice = el => { S.set('notif.adhanVoice', el.value); };
        change.azkarMMode = el => { S.set('notif.azkarMMode', el.value); IC.refresh(); };
        change.azkarEMode = el => { S.set('notif.azkarEMode', el.value); IC.refresh(); };
        change.azkarMOffset = el => S.set('notif.azkarMOffset', +el.value);
        change.azkarEOffset = el => S.set('notif.azkarEOffset', +el.value);
        change.eventLead = el => S.set('notif.eventLead', +el.value);
        IC.bind(root, {
          click: {
            perm: () => IC.Notify.request().then(r => { IC.toast(r === 'granted' ? L('تم تفعيل الإشعارات', 'Notifications enabled') : L('لم يُسمح بالإشعارات؛ ستظهر التنبيهات داخل التطبيق', 'Not allowed; reminders will appear in-app')); IC.refresh(); }),
            test: () => IC.Notify.test(),
            testAdhan: () => IC.Notify.testAdhan(),
            stopAdhan: () => IC.Notify.stopAdhan(),
            fsSettings: () => IC.Notify.openFullScreenSettings()
          },
          change
        });
        /* Full-screen adhan permission card: without it the adhan
           screen never appears over the lock screen (Android 14+). */
        const fsSlot = IC.$('#fs-slot', root);
        const fsCheck = () => {
          if (!fsSlot || !IC.Notify.needsFullScreen()) return;
          IC.Notify.fullScreenGranted().then(granted => {
            if (granted) { fsSlot.innerHTML = ''; return; }
            fsSlot.innerHTML = `<section class="card stack" style="border:2px solid var(--gold,#D9A441)">
              <div class="card-title" style="margin:0"><h2>${L('شاشة الأذان تحتاج إذناً', 'The adhan screen needs permission')}</h2></div>
              <p class="small">${L('شاشة الأذان لن تظهر والهاتف مقفل حتى تسمح للتطبيق بـ«الإشعارات بملء الشاشة». بدون هذا الإذن سيصلك إشعار فقط ولن تظهر شاشة الإيقاف فوق القفل.', 'The adhan screen will not appear while the phone is locked until you allow “Full-screen notifications” for the app. Without it you only get a notification, with no stop screen over the lock screen.')}</p>
              <div class="row wrap" style="gap:.5rem"><button class="btn sm" data-act="fsSettings">${icon('bell')}${L('فتح الإعدادات', 'Open settings')}</button></div>
            </section>`;
            const btn = fsSlot.querySelector('[data-act="fsSettings"]');
            if (btn) btn.addEventListener('click', () => IC.Notify.openFullScreenSettings());
          });
        };
        fsCheck();
        const fsRecheck = () => { if (!document.hidden) fsCheck(); };
        document.addEventListener('visibilitychange', fsRecheck);
        window.addEventListener('focus', fsRecheck);
      }
    };
  };
})(window.IC);
