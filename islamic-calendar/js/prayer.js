/* Prayer times (standard solar-position algorithm, as used by PrayTimes.org) and Qibla */
(function (IC) {
  'use strict';
  const P = IC.P = {};
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const sin = d => Math.sin(rad(d)), cos = d => Math.cos(rad(d)), tan = d => Math.tan(rad(d));
  const asin = x => deg(Math.asin(x)), acos = x => deg(Math.acos(x)), atan2 = (y, x) => deg(Math.atan2(y, x));
  const acot = x => deg(Math.atan(1 / x));
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };

  /* [fajr angle, isha angle or minutes after maghrib, maghrib angle (optional)] */
  P.METHODS = {
    makkah: { ar: 'أم القرى – مكة المكرمة', en: 'Umm al-Qura, Makkah', fajr: 18.5, ishaMin: 90 },
    mwl: { ar: 'رابطة العالم الإسلامي', en: 'Muslim World League', fajr: 18, isha: 17 },
    egypt: { ar: 'الهيئة المصرية العامة للمساحة', en: 'Egyptian General Authority of Survey', fajr: 19.5, isha: 17.5 },
    karachi: { ar: 'جامعة العلوم الإسلامية – كراتشي', en: 'University of Islamic Sciences, Karachi', fajr: 18, isha: 18 },
    isna: { ar: 'الجمعية الإسلامية لأمريكا الشمالية', en: 'Islamic Society of North America', fajr: 15, isha: 15 },
    dubai: { ar: 'دبي – الإمارات', en: 'Dubai, UAE', fajr: 18.2, isha: 18.2 },
    kuwait: { ar: 'الكويت', en: 'Kuwait', fajr: 18, isha: 17.5 },
    qatar: { ar: 'قطر', en: 'Qatar', fajr: 18, ishaMin: 90 },
    gulf: { ar: 'منطقة الخليج', en: 'Gulf Region', fajr: 19.5, ishaMin: 90 },
    turkey: { ar: 'رئاسة الشؤون الدينية – تركيا', en: 'Diyanet, Turkey', fajr: 18, isha: 17 },
    morocco: { ar: 'وزارة الأوقاف – المغرب', en: 'Morocco', fajr: 19, isha: 17 },
    algeria: { ar: 'وزارة الشؤون الدينية – الجزائر', en: 'Algeria', fajr: 18, isha: 17 },
    tunisia: { ar: 'وزارة الشؤون الدينية – تونس', en: 'Tunisia', fajr: 18, isha: 18 },
    singapore: { ar: 'سنغافورة', en: 'Singapore (MUIS)', fajr: 20, isha: 18 },
    jakim: { ar: 'ماليزيا (JAKIM)', en: 'Malaysia (JAKIM)', fajr: 20, isha: 18 },
    kemenag: { ar: 'إندونيسيا (Kemenag)', en: 'Indonesia (Kemenag)', fajr: 20, isha: 18 },
    france: { ar: 'اتحاد المنظمات الإسلامية – فرنسا', en: 'France (UOIF, 12°)', fajr: 12, isha: 12 },
    russia: { ar: 'الإدارة الدينية لمسلمي روسيا', en: 'Russia', fajr: 16, isha: 15 },
    tehran: { ar: 'معهد الجيوفيزياء – طهران', en: 'Institute of Geophysics, Tehran', fajr: 17.7, isha: 14, maghrib: 4.5 },
    jafari: { ar: 'الجعفري – قم', en: 'Shia Ithna-Ashari (Qum)', fajr: 16, isha: 14, maghrib: 4 }
  };
  P.COUNTRY_METHOD = {
    SA: 'makkah', EG: 'egypt', SD: 'egypt', LY: 'egypt', SY: 'egypt', LB: 'egypt', IQ: 'egypt', PS: 'egypt', JO: 'mwl', YE: 'makkah',
    AE: 'dubai', KW: 'kuwait', QA: 'qatar', BH: 'gulf', OM: 'gulf', TR: 'turkey', PK: 'karachi', IN: 'karachi', BD: 'karachi', AF: 'karachi',
    IR: 'tehran', US: 'isna', CA: 'isna', SG: 'singapore', MY: 'jakim', BN: 'jakim', ID: 'kemenag', DZ: 'algeria', TN: 'tunisia', MA: 'morocco',
    FR: 'france', RU: 'russia'
  };
  P.HANAFI_COUNTRIES = ['PK', 'IN', 'BD', 'AF'];
  P.KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  P.name = function (k) {
    return {
      imsak: IC.L('الإمساك', 'Imsak'), fajr: IC.L('الفجر', 'Fajr'), sunrise: IC.L('الشروق', 'Sunrise'), dhuhr: IC.L('الظهر', 'Dhuhr'),
      asr: IC.L('العصر', 'Asr'), maghrib: IC.L('المغرب', 'Maghrib'), isha: IC.L('العشاء', 'Isha'), jumuah: IC.L('الجمعة', 'Jumu‘ah')
    }[k];
  };
  P.icon = k => ({ fajr: 'crescent', sunrise: 'sunrise', dhuhr: 'sun', asr: 'sun', maghrib: 'sunset', isha: 'moon', imsak: 'fork' }[k]);

  function sunPosition(jd) {
    const D = jd - 2451545.0;
    const g = fix(357.529 + 0.98560028 * D, 360);
    const q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
    const e = 23.439 - 0.00000036 * D;
    const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fix(RA, 24) };
  }
  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  /* Returns hours (UTC, relative to the civil date's UTC midnight); NaN when the sun never reaches the angle */
  function compute(y, m, d, lat, lng, cfg) {
    const jd = julian(y, m, d) - lng / (15 * 24);
    const midDay = t => fix(12 - sunPosition(jd + t).eqt, 24);
    const angleTime = (angle, t, ccw) => {
      const decl = sunPosition(jd + t).decl, noon = midDay(t);
      const v = acos((-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / 15;
      return noon + (ccw ? -v : v);
    };
    const asrTime = (factor, t) => {
      const decl = sunPosition(jd + t).decl;
      return angleTime(-acot(factor + tan(Math.abs(lat - decl))), t, false);
    };
    const M = P.METHODS[cfg.method] || P.METHODS.mwl;
    let t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, maghrib: 18, isha: 18 };
    for (let i = 0; i < 2; i++) {
      const p = {}; for (const k in t) p[k] = t[k] / 24;
      t = {
        fajr: angleTime(M.fajr, p.fajr, true),
        sunrise: angleTime(0.833, p.sunrise, true),
        dhuhr: midDay(p.dhuhr),
        asr: asrTime(cfg.asr === 'hanafi' ? 2 : 1, p.asr),
        sunset: angleTime(0.833, p.sunset, false),
        maghrib: M.maghrib ? angleTime(M.maghrib, p.maghrib, false) : 0,
        isha: M.ishaMin ? 0 : angleTime(M.isha, p.isha, false)
      };
    }
    /* High-latitude adjustment of Fajr and Isha */
    const night = fix(t.sunrise - t.sunset, 24);
    const portion = angle => {
      if (cfg.highLat === 'middle') return night / 2;
      if (cfg.highLat === 'seventh') return night / 7;
      return night * angle / 60;
    };
    if (cfg.highLat !== 'none' && !isNaN(night)) {
      const pf = portion(M.fajr);
      if (isNaN(t.fajr) || fix(t.sunrise - t.fajr, 24) > pf) t.fajr = t.sunrise - pf;
      if (!M.ishaMin) {
        const pi = portion(M.isha);
        if (isNaN(t.isha) || fix(t.isha - t.sunset, 24) > pi) t.isha = t.sunset + pi;
      }
      if (M.maghrib) {
        const pm = portion(M.maghrib);
        if (isNaN(t.maghrib) || fix(t.maghrib - t.sunset, 24) > pm) t.maghrib = t.sunset + pm;
      }
    }
    if (!M.maghrib) t.maghrib = t.sunset;
    if (M.ishaMin) t.isha = t.maghrib + (cfg.ramadan && cfg.method === 'makkah' ? 120 : M.ishaMin) / 60;
    for (const k in t) t[k] = t[k] - lng / 15;
    /* keep each time near its expected place in the day */
    const base = 12 - lng / 15;
    for (const k in t) {
      if (isNaN(t[k])) continue;
      while (t[k] - base > 12) t[k] -= 24;
      while (t[k] - base < -12) t[k] += 24;
    }
    if (t.isha < t.maghrib) t.isha += 24;
    return t;
  }

  P.cfg = () => ({ method: IC.S.get('method'), asr: IC.S.get('asr'), highLat: IC.S.get('highLat') });
  const cache = {};
  /* date: UTC-midnight Date of the civil day at the city. Returns instants. */
  P.times = function (date) {
    const c = IC.S.get('city'), cfg = P.cfg();
    const h = IC.H.fromG(date);
    cfg.ramadan = h.m === 9;
    const adj = +IC.S.get('timeAdjust') || 0;
    const key = [IC.D.ymd(date), c.lat, c.lng, cfg.method, cfg.asr, cfg.highLat, cfg.ramadan, IC.S.get('imsakMin'), adj].join('|');
    if (cache[key]) return cache[key];
    const p = IC.D.parts(date);
    const t = compute(p.y, p.m, p.d, c.lat, c.lng, cfg);
    const out = {};
    const round = ms => Math.round(ms / 60000) * 60000;
    for (const k of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      out[k] = isNaN(t[k]) ? null : new Date(round(date.getTime() + t[k] * 36e5) + adj * 60000);
    }
    out.imsak = out.fajr ? new Date(out.fajr.getTime() - (+IC.S.get('imsakMin') || 0) * 60000) : null;
    cache[key] = out;
    return out;
  };
  /* One row per day of a Gregorian month: { date, hijri, times } for the selected city/method */
  P.monthTable = function (y, m) {
    const rows = [];
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    for (let d = 1; d <= last; d++) {
      const date = IC.D.make(y, m, d);
      rows.push({ date, hijri: IC.H.fromG(date), times: P.times(date) });
    }
    return rows;
  };
  /* Next and previous prayer relative to now */
  P.next = function (now) {
    now = now || new Date();
    const today = IC.today();
    const list = [];
    for (const off of [-1, 0, 1]) {
      const d = IC.D.add(today, off), t = P.times(d);
      for (const k of P.KEYS) if (t[k]) list.push({ key: k, time: t[k], date: d });
    }
    const idx = list.findIndex(x => x.time.getTime() > now.getTime());
    if (idx < 0) return null;
    return { next: list[idx], prev: list[idx - 1] || null };
  };

  /* Qibla */
  const KAABA = { lat: 21.4225, lng: 39.8262 };
  P.qibla = function (lat, lng) {
    const dL = lng - KAABA.lng;
    const b = atan2(sin(-dL), cos(lat) * tan(KAABA.lat) - sin(lat) * cos(-dL));
    return fix(b, 360);
  };
  P.distanceKm = function (lat, lng) {
    const a = sin((KAABA.lat - lat) / 2) ** 2 + cos(lat) * cos(KAABA.lat) * sin((KAABA.lng - lng) / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
})(window.IC);
