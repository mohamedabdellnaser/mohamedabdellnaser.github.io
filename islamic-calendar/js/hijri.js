/* Hijri <-> Gregorian conversion.
   Methods: Umm al-Qura (official Saudi tables, via the platform's ICU data),
   tabular civil (epoch Fri 16 Jul 622) and tabular astronomical (epoch Thu 15 Jul 622).
   A manual day offset and a per-country offset model local moon sighting. */
(function (IC) {
  'use strict';
  const D = IC.D;
  const EP_CIVIL = 1948439.5, EP_ASTRO = 1948438.5;
  const H = IC.H = {};
  H.MIN_Y = 1318; H.MAX_Y = 1500; /* 1900 – 2077 CE, inside the Umm al-Qura tables */

  const toJD = dt => dt.getTime() / 864e5 + 2440587.5;
  const fromJD = jd => new Date(Math.round((jd - 2440587.5) * 864e5));
  function tabToJD(y, m, d, ep) {
    return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + ep - 1;
  }
  function jdToTab(jd, ep) {
    jd = Math.floor(jd) + 0.5;
    const y = Math.floor((30 * (jd - ep) + 10646) / 10631);
    const m = Math.min(12, Math.ceil((jd - (29 + tabToJD(y, 1, 1, ep))) / 29.5) + 1);
    const d = jd - tabToJD(y, m, 1, ep) + 1;
    return { y, m, d };
  }

  let uqFmt = null;
  H.uqSupported = false;
  try {
    const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
    if (f.resolvedOptions().calendar === 'islamic-umalqura') {
      uqFmt = f;
      const t = uq(D.make(2024, 7, 7)); /* 1 Muharram 1446 */
      H.uqSupported = t.y === 1446 && t.m === 1 && t.d === 1;
    }
  } catch (e) { H.uqSupported = false; }
  function uq(dt) {
    const o = {};
    for (const p of uqFmt.formatToParts(dt)) {
      if (p.type === 'day') o.d = +p.value;
      else if (p.type === 'month') o.m = +p.value;
      else if (p.type === 'year' || p.type === 'relatedYear') o.y = +p.value;
    }
    return o;
  }

  function base(method, dt) {
    if (method === 'umalqura' && H.uqSupported) return uq(dt);
    return jdToTab(toJD(dt), method === 'astro' ? EP_ASTRO : EP_CIVIL);
  }
  function baseInv(method, y, m, d) {
    if (method === 'umalqura' && H.uqSupported) {
      const est = fromJD(tabToJD(y, m, d, EP_CIVIL));
      for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
        const c = D.add(est, k), h = uq(c);
        if (h.y === y && h.m === m && h.d === d) return c;
      }
      return null;
    }
    const ep = method === 'astro' ? EP_ASTRO : EP_CIVIL;
    const dt = fromJD(tabToJD(y, m, d, ep));
    const back = jdToTab(toJD(dt), ep);
    return back.y === y && back.m === m && back.d === d ? dt : null;
  }

  H.cfg = function () {
    let method = IC.S.get('hijriMethod'), off = +IC.S.get('hijriOffset') || 0;
    if (method === 'country') {
      const cc = (IC.S.get('city') || {}).cc;
      off += (IC.HIJRI_COUNTRY_OFFSET && IC.HIJRI_COUNTRY_OFFSET[cc]) || 0;
      method = 'umalqura';
    }
    return { method, off };
  };
  /* Gregorian day -> {y,m,d} */
  H.fromG = function (dt, cfg) {
    cfg = cfg || H.cfg();
    return base(cfg.method, D.add(dt, cfg.off));
  };
  /* Hijri -> Gregorian day (null when the day does not exist, e.g. the 30th of a 29-day month) */
  H.toG = function (y, m, d, cfg) {
    cfg = cfg || H.cfg();
    const r = baseInv(cfg.method, y, m, d);
    return r ? D.add(r, -cfg.off) : null;
  };
  H.monthLen = function (y, m, cfg) {
    cfg = cfg || H.cfg();
    return baseInv(cfg.method, y, m, 30) ? 30 : 29;
  };
  H.nextMonth = (y, m) => (m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 });
  H.prevMonth = (y, m) => (m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 });
  H.today = () => H.fromG(IC.today());
  H.methodName = function (k) {
    return {
      umalqura: IC.L('تقويم أم القرى', 'Umm al-Qura'),
      country: IC.L('حسب الدولة المختارة', 'By selected country'),
      civil: IC.L('الحساب الجدولي (المدني)', 'Tabular (civil)'),
      astro: IC.L('الحساب الجدولي (الفلكي)', 'Tabular (astronomical)')
    }[k];
  };
})(window.IC);
