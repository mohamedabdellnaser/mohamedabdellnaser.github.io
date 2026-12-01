/* Adhkar library and electronic tasbih */
(function (IC) {
  'use strict';
  const { L, N, esc, icon } = IC;
  const C = IC.cmp, V = IC.views;

  function progressOf(id) {
    const day = IC.D.ymd(IC.today());
    const all = IC.S.get('azkarProgress') || {};
    const cat = IC.AZKAR.find(c => c.id === id);
    let p = all[id];
    if (!p || p.day !== day || p.counts.length !== cat.items.length) p = { day, counts: cat.items.map(() => 0) };
    return p;
  }
  function saveProgress(id, p) {
    const all = IC.S.get('azkarProgress') || {};
    all[id] = p; IC.S.set('azkarProgress', all);
  }
  const doneCount = (cat, p) => cat.items.filter((it, i) => p.counts[i] >= it.n).length;

  function catRow(c) {
    const dua = c.group === 'dua', p = dua ? null : progressOf(c.id), d = dua ? 0 : doneCount(c, p);
    return `<button class="item" data-act="open" data-id="${c.id}"><span class="lead ${dua ? 'gold' : ''}">${icon(c.icon)}</span>
      <span class="grow"><span class="t">${esc(IC.tx(c.name))}</span><br><span class="sub">${esc(IC.tx(c.hint))}</span></span>
      <span class="chip ${!dua && d === c.items.length ? 'on' : ''} num">${dua ? N(c.items.length) : N(d) + '/' + N(c.items.length)}</span>${icon('next', 'chev')}</button>`;
  }
  /* Supplications only: reached from the Home shortcut */
  V.duas = function () {
    const cats = IC.AZKAR.filter(c => c.group === 'dua'), total = cats.reduce((n, c) => n + c.items.length, 0);
    return {
      title: L('الأدعية', 'Supplications'),
      html: `<section class="card"><div class="list">${cats.map(catRow).join('')}</div></section>
        <p class="muted small center">${N(total)} ${L('دعاء من القرآن الكريم والسنة النبوية، مع ذكر المصدر بجوار كل دعاء.', 'supplications from the Qur’an and the Sunnah, each shown with its source.')}</p>`,
      mount(root) { IC.bind(root, { click: { open: el => IC.go('azkarList', { id: el.dataset.id }) } }); }
    };
  };
  V.azkar = function () {
    const tb = IC.S.get('tasbih');
    const phrase = tb.phrase === -1 ? tb.custom : IC.TASBIH[tb.phrase][0];
    const html = `
      <button class="card hero row" data-act="tasbih" style="text-align:start">
        <span class="grow"><span class="eyebrow"><span>${L('السبحة الإلكترونية', 'Electronic tasbih')}</span></span>
        <span class="ar-text" style="display:block;font-size:1.5rem;line-height:1.8" lang="ar">${esc(phrase)}</span>
        <span class="hyear num">${N(tb.count)} / ${N(tb.target)} · ${L('الإجمالي ', 'Total ') + N(tb.total)}</span></span>
        ${icon('beads')}</button>
      <h2 class="section-title">${L('الأذكار', 'Adhkar')}</h2>
      <section class="card"><div class="list">${IC.AZKAR.filter(c => c.group !== 'dua').map(catRow).join('')}</div></section>
      <h2 class="section-title" id="duas-title">${L('الأدعية', 'Supplications')}</h2>
      <section class="card"><div class="list">${IC.AZKAR.filter(c => c.group === 'dua').map(catRow).join('')}</div></section>
      <p class="muted small center">${L('النصوص مأخوذة من القرآن الكريم وكتب السنة المعتمدة مع ذكر المصدر. يُعاد ضبط العدّادات يومياً.', 'Texts are taken from the Qur’an and the recognised hadith collections, with sources shown. Counters reset daily.')}</p>`;
    return {
      title: L('الأذكار والأدعية', 'Adhkar & Duas'), html,
      mount(root) { IC.bind(root, { click: { tasbih: () => IC.go('tasbih'), open: el => IC.go('azkarList', { id: el.dataset.id }) } }); }
    };
  };

  V.azkarList = function (params) {
    const cat = IC.AZKAR.find(c => c.id === params.id) || IC.AZKAR[0];
    const p = progressOf(cat.id), isDua = cat.group === 'dua';
    const cnt = i => (isDua && cat.items[i].n === 1 ? null : p.counts[i]);
    const html = `
      <section class="card flat tint" ${isDua ? 'hidden' : ''}><div class="row between"><span class="small">${esc(IC.tx(cat.hint))}</span><button class="btn sm ghost" data-act="reset">${icon('reset')}${L('إعادة', 'Reset')}</button></div>
        <div class="progress" style="margin-top:.6rem"><i id="az-bar" style="width:${doneCount(cat, p) / cat.items.length * 100}%"></i></div>
        <div class="small muted num" id="az-sum" style="margin-top:.3rem">${N(doneCount(cat, p))} / ${N(cat.items.length)}</div></section>
      <div class="stack" id="az-list">${cat.items.map((it, i) => C.dhikr(it, i, cnt(i))).join('')}</div>`;
    return {
      title: IC.tx(cat.name), html,
      mount(root) {
        const upd = i => {
          const old = IC.$(`.dhikr[data-i="${i}"]`, root);
          const tmp = document.createElement('div');
          tmp.innerHTML = C.dhikr(cat.items[i], i, cnt(i));
          old.replaceWith(tmp.firstElementChild);
          const d = doneCount(cat, p);
          IC.$('#az-bar', root).style.width = d / cat.items.length * 100 + '%';
          IC.$('#az-sum', root).textContent = N(d) + ' / ' + N(cat.items.length);
        };
        IC.bind(root, {
          click: {
            count(el) {
              const i = +el.dataset.i, it = cat.items[i];
              if (p.counts[i] >= it.n) return;
              p.counts[i]++; saveProgress(cat.id, p);
              IC.vibrate(p.counts[i] >= it.n ? [30, 40, 30] : 15);
              upd(i);
              if (p.counts[i] >= it.n) {
                const next = IC.$(`.dhikr[data-i="${i + 1}"]`, root);
                if (next) next.scrollIntoView({ behavior: 'smooth', block: 'start' });
                else if (!isDua && doneCount(cat, p) === cat.items.length) IC.toast(L('أتممت الأذكار، تقبّل الله منك', 'Completed — may Allah accept from you'));
              }
            },
            copy: el => IC.copy(C.dhikrCopyText(cat.items[+el.dataset.i])),
            reset() { p.counts = cat.items.map(() => 0); saveProgress(cat.id, p); IC.refresh(true); }
          }
        });
      }
    };
  };

  V.tasbih = function () {
    const tb = IC.S.get('tasbih');
    const phrase = () => (tb.phrase === -1 ? (tb.custom || L('ذكر مخصص', 'Custom dhikr')) : IC.TASBIH[tb.phrase][0]);
    const targets = [33, 34, 99, 100, 1000];
    const html = `
      <section class="card tasbih">
        <p class="ar-text center" id="tb-phrase" lang="ar" style="text-align:center;font-size:1.7rem">${esc(phrase())}</p>
        <button class="tasbih-btn" data-act="tap" aria-label="${L('تسبيحة', 'Count')}"><span><b id="tb-count" class="num">${N(tb.count)}</b><small id="tb-target">${L('من ', 'of ') + N(tb.target)}</small></span></button>
        <div class="ring"><div class="progress"><i id="tb-bar" style="width:${Math.min(100, tb.count / tb.target * 100)}%"></i></div></div>
        <div class="stats" style="width:100%"><div class="stat"><b id="tb-rounds">${N(tb.rounds)}</b><span>${L('دورات مكتملة', 'Rounds done')}</span></div><div class="stat"><b id="tb-total">${N(tb.total)}</b><span>${L('إجمالي التسبيحات', 'Total count')}</span></div></div>
        <div class="row wrap" style="justify-content:center;gap:.5rem"><button class="btn ghost sm" data-act="reset">${icon('reset')}${L('تصفير العداد', 'Reset counter')}</button><button class="btn ghost sm" data-act="resetAll">${icon('trash')}${L('تصفير الإجمالي', 'Reset total')}</button></div>
      </section>
      <section class="card stack">
        <label class="field"><span>${L('الذكر', 'Dhikr')}</span><select class="input" id="tb-sel" data-ch="phrase">${IC.TASBIH.map((t, i) => `<option value="${i}" ${tb.phrase === i ? 'selected' : ''}>${esc(t[0])}${IC.isAr() ? '' : ' — ' + esc(t[1])}</option>`).join('')}<option value="-1" ${tb.phrase === -1 ? 'selected' : ''}>${L('ذكر مخصص…', 'Custom…')}</option></select></label>
        <label class="field" id="tb-custom-wrap" ${tb.phrase === -1 ? '' : 'hidden'}><span>${L('اكتب الذكر', 'Enter dhikr')}</span><input class="input" id="tb-custom" data-ch="custom" maxlength="120" value="${esc(tb.custom)}"></label>
        <div class="field"><span>${L('العدد المستهدف', 'Target')}</span>
          <div class="chips">${targets.map(t => `<button class="chip ${tb.target === t ? 'on' : ''}" data-act="target" data-v="${t}">${N(t)}</button>`).join('')}
          <input class="input num" id="tb-tnum" data-ch="tnum" type="number" min="1" max="100000" inputmode="numeric" value="${tb.target}" style="width:6rem;min-height:2rem" aria-label="${L('عدد مخصص', 'Custom target')}"></div></div>
        <div class="row between"><span>${L('اهتزاز عند كل تسبيحة', 'Vibrate on each count')}</span>${IC.ui.toggle('vib', tb.vibrate, L('اهتزاز', 'Vibrate'))}</div>
        <p class="muted small">${L('يُحفظ العدد تلقائياً. الاهتزاز يعمل على الأجهزة التي تدعمه.', 'Your count is saved automatically. Vibration works on devices that support it.')}</p>
      </section>`;
    return {
      title: L('السبحة الإلكترونية', 'Tasbih'), html,
      mount(root) {
        const save = () => IC.S.set('tasbih', tb);
        const paint = () => {
          IC.$('#tb-count', root).textContent = N(tb.count);
          IC.$('#tb-target', root).textContent = L('من ', 'of ') + N(tb.target);
          IC.$('#tb-bar', root).style.width = Math.min(100, tb.count / tb.target * 100) + '%';
          IC.$('#tb-rounds', root).textContent = N(tb.rounds);
          IC.$('#tb-total', root).textContent = N(tb.total);
          IC.$('#tb-phrase', root).textContent = phrase();
          IC.$$('[data-act="target"]', root).forEach(b => b.classList.toggle('on', +b.dataset.v === tb.target));
        };
        IC.bind(root, {
          click: {
            tap() {
              tb.count++; tb.total++;
              if (tb.count >= tb.target) {
                tb.rounds++; if (tb.vibrate) IC.vibrate([60, 50, 60]);
                IC.toast(L('أتممت ', 'Completed ') + N(tb.target));
                paint(); tb.count = 0; save();
                setTimeout(paint, 700);
                return;
              }
              if (tb.vibrate) IC.vibrate(12);
              save(); paint();
            },
            reset() { tb.count = 0; save(); paint(); },
            resetAll() { IC.confirm(L('تصفير العداد والإجمالي والدورات؟', 'Reset the counter, total and rounds?'), () => { tb.count = 0; tb.total = 0; tb.rounds = 0; save(); paint(); }); },
            target(el) { tb.target = +el.dataset.v; tb.count = Math.min(tb.count, tb.target - 1); IC.$('#tb-tnum', root).value = tb.target; save(); paint(); }
          },
          change: {
            phrase(el) { tb.phrase = +el.value; tb.count = 0; IC.$('#tb-custom-wrap', root).hidden = tb.phrase !== -1; save(); paint(); },
            vib(el) { tb.vibrate = el.checked; save(); if (tb.vibrate) IC.vibrate(30); },
            tnum(el) { const v = Math.round(IC.parseNum(el.value)); if (v >= 1 && v <= 100000) { tb.target = v; tb.count = Math.min(tb.count, v - 1); save(); paint(); } }
          },
          input: { custom(el) { tb.custom = el.value; save(); IC.$('#tb-phrase', root).textContent = phrase(); } }
        });
      }
    };
  };
})(window.IC);
