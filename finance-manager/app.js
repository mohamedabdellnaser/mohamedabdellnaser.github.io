"use strict";
/* مدير مالي — Mohamed Abdellnaser */
const LS_KEY = "fm_v1";
const CUR = { EGP:"ج.م", USD:"$", EUR:"€", SAR:"ر.س", AED:"د.إ" };
const CAT_ICONS = {"أكل وشرب":"🍔","مواصلات":"🚗","فواتير وخدمات":"💡","سكن":"🏠","تسوق":"🛍️","صحة":"💊","ترفيه":"🎬","تعليم":"📚","قبض/راتب":"💼","دخل إضافي":"💰","سلفة":"🤝","أخرى":"📦"};
const CAT_COLORS = ["#0E7C86","#14264C","#E8A13A","#C0392B","#14B8A6","#7C5CBF","#E06C9F","#5B8C5A","#8A94A6","#D4A017"];

function defaultState(){
  return {
    settings:{currency:"EGP", startBalance:0, theme:"light"},
    cats:{out:["أكل وشرب","مواصلات","فواتير وخدمات","سكن","تسوق","صحة","ترفيه","تعليم","أخرى"],
          in:["قبض/راتب","دخل إضافي","أخرى"]},
    tx:[], debts:[], budgets:{}, recurring:[]
  };
}
let S = load();
function load(){
  try{ const raw = localStorage.getItem(LS_KEY); if(raw){ const d = JSON.parse(raw); const def = defaultState(); return {...def, ...d, settings:{...def.settings, ...(d.settings||{})}, cats:{...def.cats, ...(d.cats||{})}}; } }catch(e){}
  return defaultState();
}
function save(){ localStorage.setItem(LS_KEY, JSON.stringify(S)); }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,8); }
function fmt(n){
  const v = Math.round((Number(n)||0)*100)/100;
  return v.toLocaleString("en-US",{maximumFractionDigits:2}) + " " + (CUR[S.settings.currency]||"");
}
function todayStr(d){ d = d||new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function monthKey(ds){ return ds.slice(0,7); }
function esc(s){ return String(s??"").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

/* ---------- money math ---------- */
function balance(){
  let b = Number(S.settings.startBalance)||0;
  for(const t of S.tx) b += (t.type==="in" ? t.amount : -t.amount);
  return b;
}
function monthTotals(mk){
  let i=0,o=0;
  for(const t of S.tx){ if(monthKey(t.date)===mk){ if(t.type==="in") i+=t.amount; else o+=t.amount; } }
  return {i,o,net:i-o};
}
function debtRemaining(d){
  const repaid = d.repayments.reduce((a,r)=>a+r.amount,0);
  return Math.max(0, d.amount - repaid);
}
function debtTotals(){
  let lent=0, owed=0, lentN=0, owedN=0;
  for(const d of S.debts){
    const rem = debtRemaining(d);
    if(rem>0){ if(d.dir==="lent"){ lent+=rem; lentN++; } else { owed+=rem; owedN++; } }
  }
  return {lent, owed, lentN, owedN};
}

/* ---------- recurring auto-post ---------- */
function postRecurring(){
  const now = new Date(); const curMk = monthKey(todayStr(now));
  let changed = false;
  for(const r of S.recurring){
    if(!r.active) continue;
    let mk = r.lastPosted || curMk;
    if(!r.lastPosted){ r.lastPosted = curMk; changed = true; continue; }
    while(mk < curMk){
      const [y,m] = mk.split("-").map(Number);
      const nm = m===12 ? [y+1,1] : [y,m+1];
      mk = nm[0]+"-"+String(nm[1]).padStart(2,"0");
      const day = Math.min(r.day, new Date(nm[0], nm[1], 0).getDate());
      S.tx.push({id:uid(), type:r.type, amount:r.amount, cat:r.cat, date:mk+"-"+String(day).padStart(2,"0"), note:r.note||"حركة متكررة", method:"تحويل", recId:r.id});
      r.lastPosted = mk; changed = true;
    }
    if(mk === curMk && r.lastPosted < curMk){ /* handled above */ }
    if(r.lastPosted < curMk){
      const day = Math.min(r.day, now.getDate());
      if(now.getDate() >= r.day){
        S.tx.push({id:uid(), type:r.type, amount:r.amount, cat:r.cat, date:curMk+"-"+String(Math.min(r.day, new Date(now.getFullYear(), now.getMonth()+1, 0).getDate())).padStart(2,"0"), note:r.note||"حركة متكررة", method:"تحويل", recId:r.id});
        r.lastPosted = curMk; changed = true;
      }
    }
  }
  if(changed) save();
}

/* ---------- UI state ---------- */
let viewMonth = monthKey(todayStr());
let debtSeg = "lent";
let txType = "out", txCat = null, editingTx = null;
let debtDir = "lent", editingDebt = null;
let recType = "in", recCat = null;

const $ = id => document.getElementById(id);
function toast(msg){ const t=$("toast"); t.textContent=msg; t.hidden=false; setTimeout(()=>t.hidden=true, 2200); }
function openSheet(id){ $(id).hidden = false; }
function closeSheets(){ document.querySelectorAll(".sheet-backdrop").forEach(s=>s.hidden=true); }
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click", closeSheets));
document.querySelectorAll(".sheet-backdrop").forEach(s=>s.addEventListener("click", e=>{ if(e.target===s) closeSheets(); }));

function applyTheme(){
  document.documentElement.dataset.theme = S.settings.theme;
  $("themeBtn").textContent = S.settings.theme==="dark" ? "☀️" : "🌙";
}
$("themeBtn").addEventListener("click", ()=>{ S.settings.theme = S.settings.theme==="dark" ? "light" : "dark"; save(); applyTheme(); });

function showView(v){
  document.querySelectorAll(".view").forEach(s=>s.classList.remove("active"));
  $("view-"+v).classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active", b.dataset.view===v));
  render();
}
document.querySelectorAll(".nav-btn").forEach(b=>b.addEventListener("click", ()=>showView(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click", ()=>showView(b.dataset.goto)));

function shiftMonth(delta){
  let [y,m] = viewMonth.split("-").map(Number);
  m += delta; if(m<1){m=12;y--;} if(m>12){m=1;y++;}
  viewMonth = y+"-"+String(m).padStart(2,"0"); render();
}
$("prevMonth").addEventListener("click", ()=>shiftMonth(-1));
$("nextMonth").addEventListener("click", ()=>shiftMonth(1));
const MONTHS_AR = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
function monthLabel(mk){ const [y,m]=mk.split("-").map(Number); return MONTHS_AR[m-1]+" "+y; }

function txItem(t){
  const icon = CAT_ICONS[t.cat] || "📦";
  const sign = t.type==="in" ? "+" : "−";
  return `<button class="item" data-tx="${t.id}">
    <span class="ic">${icon}</span>
    <span class="mid"><span class="t1">${esc(t.cat)}${t.note? " · "+esc(t.note):""}</span>
    <span class="t2">${t.date} · ${esc(t.method||"")}</span></span>
    <span class="amt ${t.type}">${sign}${fmt(t.amount)}</span></button>`;
}
function bindTxItems(root){
  root.querySelectorAll("[data-tx]").forEach(el=>el.addEventListener("click", ()=>{
    const t = S.tx.find(x=>x.id===el.dataset.tx); if(t) openTxSheet(t);
  }));
}

/* ---------- render ---------- */
function render(){
  applyTheme();
  $("monthLabel").textContent = monthLabel(viewMonth);
  const mt = monthTotals(viewMonth);
  $("balance").textContent = fmt(balance());
  $("mIn").textContent = fmt(mt.i); $("mOut").textContent = fmt(mt.o); $("mNet").textContent = fmt(mt.net);
  const dt = debtTotals();
  $("lentTotal").textContent = fmt(dt.lent); $("owedTotal").textContent = fmt(dt.owed);
  $("lentCount").textContent = dt.lentN ? dt.lentN+" شخص" : "مفيش حد مستلف";
  $("owedCount").textContent = dt.owedN ? dt.owedN+" شخص" : "مش عليك حاجة";
  const recent = [...S.tx].sort((a,b)=> b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0,6);
  $("recentList").innerHTML = recent.length ? recent.map(txItem).join("") : `<div class="empty">لسه مفيش حركات. دوس ＋ وسجل أول مصروف أو دخل.</div>`;
  bindTxItems($("recentList"));
  renderTx(); renderDebts(); renderInsights(); renderMore();
}
function renderTx(){
  const q = ($("txSearch").value||"").trim();
  const ft = $("txFilterType").value, fc = $("txFilterCat").value;
  let list = S.tx.filter(t=> monthKey(t.date)===viewMonth);
  if(ft!=="all") list = list.filter(t=>t.type===ft);
  if(fc!=="all") list = list.filter(t=>t.cat===fc);
  if(q) list = list.filter(t=> (t.cat+" "+(t.note||"")).includes(q));
  list.sort((a,b)=> b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  $("txList").innerHTML = list.length ? list.map(txItem).join("") : `<div class="empty">مفيش حركات في ${monthLabel(viewMonth)}.</div>`;
  bindTxItems($("txList"));
}
["txSearch","txFilterType","txFilterCat"].forEach(id=>$(id).addEventListener("input", renderTx));

function debtStatus(d){
  const rem = debtRemaining(d);
  if(rem<=0) return `<span class="badge done">خلص ✓</span>`;
  const late = d.due && d.due < todayStr();
  if(late) return `<span class="badge late">متأخر</span>`;
  return d.repayments.length ? `<span class="badge part">سداد جزئي</span>` : `<span class="badge open">لسه</span>`;
}
function renderDebts(){
  $("segLent").classList.toggle("active", debtSeg==="lent");
  $("segOwed").classList.toggle("active", debtSeg==="owed");
  const list = S.debts.filter(d=>d.dir===debtSeg).sort((a,b)=> (debtRemaining(b)>0)-(debtRemaining(a)>0) || b.date.localeCompare(a.date));
  $("debtList").innerHTML = list.length ? list.map(d=>{
    const rem = debtRemaining(d); const pct = d.amount>0 ? Math.round((d.amount-rem)/d.amount*100) : 100;
    return `<button class="item" data-debt="${d.id}">
      <span class="ic">🤝</span>
      <span class="mid"><span class="t1">${esc(d.person)} ${debtStatus(d)}</span>
      <span class="debt-meta"><span>الأصل ${fmt(d.amount)}</span><span>من ${d.date}</span>${d.due?`<span>السداد ${d.due}</span>`:""}</span>
      <span class="progress"><i style="width:${pct}%"></i></span>
      <span class="t2">اتسدد ${pct}%</span></span>
      <span class="amt ${d.dir==="lent"?"in":"out"}">${fmt(rem)}</span></button>`;
  }).join("") : `<div class="empty">${debtSeg==="lent" ? "مفيش حد مستلف منك. لما تسلف حد سجله هنا عشان متنساش." : "مش عليك ديون. لو استلفت من حد سجله هنا."}</div>`;
  $("debtList").querySelectorAll("[data-debt]").forEach(el=>el.addEventListener("click", ()=>{
    const d = S.debts.find(x=>x.id===el.dataset.debt); if(d) openDebtSheet(d);
  }));
}
$("segLent").addEventListener("click", ()=>{ debtSeg="lent"; renderDebts(); });
$("segOwed").addEventListener("click", ()=>{ debtSeg="owed"; renderDebts(); });

/* ---------- insights ---------- */
function renderInsights(){
  const byCat = {};
  for(const t of S.tx){ if(t.type==="out" && monthKey(t.date)===viewMonth) byCat[t.cat] = (byCat[t.cat]||0)+t.amount; }
  const entries = Object.entries(byCat).sort((a,b)=>b[1]-a[1]);
  const total = entries.reduce((a,e)=>a+e[1],0);
  if(!entries.length){
    $("donutWrap").innerHTML = `<div class="empty">سجل مصاريف في ${monthLabel(viewMonth)} وهتظهر هنا متقسمة.</div>`;
    $("donutLegend").innerHTML = "";
  } else {
    const R=70, C=2*Math.PI*R; let off=0;
    const segs = entries.map((e,i)=>{
      const frac = e[1]/total; const dash = frac*C;
      const s = `<circle r="${R}" cx="100" cy="100" fill="none" stroke="${CAT_COLORS[i%CAT_COLORS.length]}" stroke-width="26" stroke-dasharray="${dash} ${C-dash}" stroke-dashoffset="${-off}" transform="rotate(-90 100 100)"/>`;
      off += dash; return s;
    }).join("");
    $("donutWrap").innerHTML = `<svg viewBox="0 0 200 200" style="width:200px;max-width:60vw;display:block;margin:auto">${segs}<text x="100" y="96" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">${fmt(total)}</text><text x="100" y="116" text-anchor="middle" font-size="10" fill="currentColor" opacity=".6">مصاريف الشهر</text></svg>`;
    $("donutLegend").innerHTML = entries.map((e,i)=>`<span><span class="dot" style="background:${CAT_COLORS[i%CAT_COLORS.length]}"></span>${esc(e[0])} <b>${fmt(e[1])}</b> (${Math.round(e[1]/total*100)}%)</span>`).join("");
  }
  /* bars: last 6 months ending at viewMonth */
  const months = [];
  let [y,m] = viewMonth.split("-").map(Number);
  for(let k=5;k>=0;k--){ let mm=m-k, yy=y; while(mm<1){mm+=12;yy--;} months.push(yy+"-"+String(mm).padStart(2,"0")); }
  const data = months.map(mk=>({mk, ...monthTotals(mk)}));
  const max = Math.max(1, ...data.map(d=>Math.max(d.i,d.o)));
  const W=340,H=170,bw=16,gap=40;
  const bars = data.map((d,idx)=>{
    const x = 20+idx*gap+ (idx*8);
    const hi = d.i/max*120, ho = d.o/max*120;
    return `<rect x="${x}" y="${140-hi}" width="${bw}" height="${hi}" rx="4" fill="#0E7C86"/>
      <rect x="${x+bw+3}" y="${140-ho}" width="${bw}" height="${ho}" rx="4" fill="#C0392B"/>
      <text x="${x+bw}" y="158" text-anchor="middle" font-size="10" fill="currentColor" opacity=".7">${MONTHS_AR[Number(d.mk.slice(5))-1]}</text>`;
  }).join("");
  $("barsWrap").innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%">${bars}</svg>
    <div class="legend"><span><span class="dot in"></span>دخل</span><span><span class="dot out"></span>مصاريف</span></div>`;
  /* compare */
  let [py,pm] = viewMonth.split("-").map(Number); pm--; if(pm<1){pm=12;py--;}
  const prev = monthTotals(py+"-"+String(pm).padStart(2,"0"));
  const cur = monthTotals(viewMonth);
  const diff = cur.o - prev.o;
  $("compareCard").innerHTML = `<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
    <div>مصاريف ${monthLabel(viewMonth)}<br><b>${fmt(cur.o)}</b></div>
    <div>الشهر اللي فات<br><b>${fmt(prev.o)}</b></div>
    <div>الفرق<br><b class="${diff>0?"over-txt":""}">${diff>0?"+":""}${fmt(diff)}</b></div></div>
    <p class="hint">${prev.o===0 && cur.o===0 ? "لسه مفيش بيانات كفاية للمقارنة." : diff>0 ? "مصاريفك زادت عن الشهر اللي فات." : diff<0 ? "مصاريفك قلت عن الشهر اللي فات، أحسنت." : "نفس مستوى الشهر اللي فات."}</p>`;
  /* budgets */
  const bCats = Object.keys(S.budgets);
  $("budgetList").innerHTML = bCats.length ? bCats.map(c=>{
    const spent = byCat[c]||0, lim = S.budgets[c];
    const pct = lim>0 ? Math.min(100, Math.round(spent/lim*100)) : 0;
    const over = spent>lim;
    return `<div class="budget-row"><div class="br-head"><span>${CAT_ICONS[c]||"📦"} ${esc(c)}</span><span class="${over?"over-txt":""}">${fmt(spent)} / ${fmt(lim)}</span></div>
      <div class="progress ${over?"over":""}"><i style="width:${pct}%"></i></div>
      <div class="t2" style="font-size:.76rem;color:var(--muted)">${over? "عديت الميزانية بـ "+fmt(spent-lim) : "فاضل "+fmt(lim-spent)}</div></div>`;
  }).join("") : `<div class="empty">حط حد شهري لأي تصنيف وهنبهك لو عديته.</div>`;
}

/* ---------- more: recurring + settings ---------- */
function renderMore(){
  $("recList").innerHTML = S.recurring.length ? S.recurring.map(r=>`<div class="item" style="cursor:default">
    <span class="ic">${r.type==="in"?"💼":"🔁"}</span>
    <span class="mid"><span class="t1">${esc(r.cat)}${r.note?" · "+esc(r.note):""}</span>
    <span class="t2">كل شهر يوم ${r.day} · ${r.active?"شغالة":"موقوفة"}</span></span>
    <span class="amt ${r.type}">${r.type==="in"?"+":"−"}${fmt(r.amount)}</span>
    <button class="icon-btn" data-rec-toggle="${r.id}" aria-label="تشغيل/إيقاف">${r.active?"⏸":"▶️"}</button>
    <button class="icon-btn" data-rec-del="${r.id}" aria-label="حذف">🗑</button></div>`).join("")
    : `<div class="empty">سجل قبضك والإيجار والاشتراكات هنا وهيتسجلوا لوحدهم كل شهر.</div>`;
  $("recList").querySelectorAll("[data-rec-toggle]").forEach(b=>b.addEventListener("click", ()=>{
    const r = S.recurring.find(x=>x.id===b.dataset.recToggle); r.active=!r.active; save(); render();
  }));
  $("recList").querySelectorAll("[data-rec-del]").forEach(b=>b.addEventListener("click", ()=>{
    if(confirm("حذف الحركة المتكررة دي؟")){ S.recurring = S.recurring.filter(x=>x.id!==b.dataset.recDel); save(); render(); }
  }));
  $("setCurrency").value = S.settings.currency;
  $("setStart").value = S.settings.startBalance;
}
$("saveSettings").addEventListener("click", ()=>{
  S.settings.currency = $("setCurrency").value;
  S.settings.startBalance = parseFloat($("setStart").value)||0;
  save(); render(); toast("اتحفظت الإعدادات ✓");
});
$("exportCsv").addEventListener("click", ()=>{
  const rows = [["date","type","amount","category","method","note"]];
  for(const t of [...S.tx].sort((a,b)=>a.date.localeCompare(b.date))) rows.push([t.date, t.type==="in"?"income":"expense", t.amount, t.cat, t.method||"", (t.note||"").replace(/,/g," ")]);
  download(new Blob(["\ufeff"+rows.map(r=>r.join(",")).join("\n")],{type:"text/csv"}), "finance-transactions.csv");
});
$("exportJson").addEventListener("click", ()=>{
  download(new Blob([JSON.stringify(S,null,2)],{type:"application/json"}), "finance-backup.json");
});
$("importJson").addEventListener("change", e=>{
  const f = e.target.files[0]; if(!f) return;
  f.text().then(txt=>{
    try{ const d = JSON.parse(txt); if(!d || !Array.isArray(d.tx)) throw 0;
      S = {...defaultState(), ...d}; save(); render(); toast("تم الاستيراد ✓");
    }catch(_){ toast("الملف مش صالح"); }
  });
});
$("resetData").addEventListener("click", ()=>{
  if(confirm("متأكد؟ كل البيانات هتتمسح نهائياً.")){ S = defaultState(); save(); render(); toast("اتمسحت البيانات"); }
});
function download(blob, name){
  if(window.AndroidBridge && AndroidBridge.saveTextFile){
    blob.text().then(txt=>{ AndroidBridge.saveTextFile(name, txt); toast("اتحفظ في التنزيلات ✓"); });
    return;
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
}

/* ---------- transaction sheet ---------- */
function fillCats(el, type, selected, onPick){
  el.innerHTML = S.cats[type].map(c=>`<button type="button" class="chip ${c===selected?"active":""}" data-cat="${esc(c)}">${CAT_ICONS[c]||"📦"} ${esc(c)}</button>`).join("")
    + `<button type="button" class="chip" data-cat="__new">＋ تصنيف جديد</button>`;
  el.querySelectorAll("[data-cat]").forEach(b=>b.addEventListener("click", ()=>{
    if(b.dataset.cat==="__new"){
      const name = prompt("اسم التصنيف الجديد:"); if(!name) return;
      if(!S.cats[type].includes(name)) S.cats[type].push(name);
      save(); onPick(name); return;
    }
    onPick(b.dataset.cat);
  }));
}
function setTxType(t){
  txType = t;
  $("txTypeOut").classList.toggle("active", t==="out");
  $("txTypeIn").classList.toggle("active", t==="in");
  if(!S.cats[t].includes(txCat)) txCat = S.cats[t][0];
  fillCats($("txCats"), t, txCat, c=>{ txCat=c; setTxType(txType); });
}
$("txTypeOut").addEventListener("click", ()=>setTxType("out"));
$("txTypeIn").addEventListener("click", ()=>setTxType("in"));
function openTxSheet(t){
  editingTx = t || null;
  $("txSheetTitle").textContent = t ? "تعديل حركة" : "حركة جديدة";
  $("txAmount").value = t ? t.amount : "";
  $("txDate").value = t ? t.date : todayStr();
  $("txMethod").value = t ? (t.method||"كاش") : "كاش";
  $("txNote").value = t ? (t.note||"") : "";
  $("txDelete").hidden = !t;
  txCat = t ? t.cat : null;
  setTxType(t ? t.type : "out");
  openSheet("txSheet");
  setTimeout(()=>$("txAmount").focus(), 60);
}
$("txSave").addEventListener("click", ()=>{
  const amount = parseFloat($("txAmount").value);
  if(!amount || amount<=0){ toast("اكتب المبلغ الأول"); return; }
  const data = {type:txType, amount, cat:txCat||S.cats[txType][0], date:$("txDate").value||todayStr(), method:$("txMethod").value, note:$("txNote").value.trim()};
  if(editingTx){ Object.assign(editingTx, data); }
  else { S.tx.push({id:uid(), ...data}); }
  save(); closeSheets(); render(); toast("اتحفظت ✓");
});
$("txDelete").addEventListener("click", ()=>{
  if(editingTx && confirm("حذف الحركة دي؟")){ S.tx = S.tx.filter(x=>x.id!==editingTx.id); save(); closeSheets(); render(); }
});
$("fab").addEventListener("click", ()=>openTxSheet(null));
$("qaExpense").addEventListener("click", ()=>openTxSheet(null));
$("qaIncome").addEventListener("click", ()=>{ openTxSheet(null); setTxType("in"); });

/* ---------- debt sheet ---------- */
function setDebtDir(d){
  debtDir = d;
  $("debtDirLent").classList.toggle("active", d==="lent");
  $("debtDirOwed").classList.toggle("active", d==="owed");
}
$("debtDirLent").addEventListener("click", ()=>setDebtDir("lent"));
$("debtDirOwed").addEventListener("click", ()=>setDebtDir("owed"));
function openDebtSheet(d){
  editingDebt = d || null;
  $("debtSheetTitle").textContent = d ? "تفاصيل السلفة" : "سلفة جديدة";
  $("debtPerson").value = d ? d.person : "";
  $("debtAmount").value = d ? d.amount : "";
  $("debtDate").value = d ? d.date : todayStr();
  $("debtDue").value = d ? (d.due||"") : "";
  $("debtNote").value = d ? (d.note||"") : "";
  $("debtLinked").checked = d ? !!d.linked : true;
  $("debtLinked").disabled = !!d;
  setDebtDir(d ? d.dir : debtSeg);
  $("repayBox").hidden = !d;
  $("repayDate").value = todayStr(); $("repayAmount").value = "";
  renderRepayments();
  openSheet("debtSheet");
}
function renderRepayments(){
  if(!editingDebt){ $("repayList").innerHTML=""; return; }
  const d = editingDebt;
  $("repayList").innerHTML = d.repayments.length ? d.repayments.map(r=>`<div class="item" style="cursor:default">
    <span class="ic">💵</span><span class="mid"><span class="t1">${fmt(r.amount)}</span><span class="t2">${r.date}</span></span>
    <button class="icon-btn" data-repay-del="${r.id}" aria-label="حذف">🗑</button></div>`).join("")
    : `<div class="empty">لسه مفيش سدادات. الباقي: ${fmt(debtRemaining(d))}</div>`;
  $("repayList").querySelectorAll("[data-repay-del]").forEach(b=>b.addEventListener("click", ()=>{
    const r = d.repayments.find(x=>x.id===b.dataset.repayDel);
    d.repayments = d.repayments.filter(x=>x.id!==r.id);
    if(d.linked) S.tx = S.tx.filter(t=>t.repayId!==r.id);
    save(); renderRepayments(); render();
  }));
}
$("debtSave").addEventListener("click", ()=>{
  const person = $("debtPerson").value.trim();
  const amount = parseFloat($("debtAmount").value);
  if(!person){ toast("اكتب اسم الشخص"); return; }
  if(!amount || amount<=0){ toast("اكتب المبلغ"); return; }
  if(editingDebt){
    Object.assign(editingDebt, {person, amount, date:$("debtDate").value||todayStr(), due:$("debtDue").value||"", note:$("debtNote").value.trim()});
  } else {
    const d = {id:uid(), dir:debtDir, person, amount, date:$("debtDate").value||todayStr(), due:$("debtDue").value||"", note:$("debtNote").value.trim(), linked:$("debtLinked").checked, repayments:[]};
    S.debts.push(d);
    if(d.linked){
      S.tx.push({id:uid(), type: d.dir==="lent" ? "out" : "in", amount, cat:"سلفة", date:d.date, note:(d.dir==="lent"?"سلفت ":"استلفت من ")+person, method:"كاش", debtId:d.id});
    }
    editingDebt = d;
  }
  save(); render(); renderRepayments(); toast("اتحفظت ✓");
  $("repayBox").hidden = false;
});
$("repayAdd").addEventListener("click", ()=>{
  if(!editingDebt) return;
  const amount = parseFloat($("repayAmount").value);
  if(!amount || amount<=0){ toast("اكتب مبلغ السداد"); return; }
  const r = {id:uid(), amount, date:$("repayDate").value||todayStr()};
  editingDebt.repayments.push(r);
  if(editingDebt.linked){
    S.tx.push({id:uid(), type: editingDebt.dir==="lent" ? "in" : "out", amount, cat:"سلفة", date:r.date, note:(editingDebt.dir==="lent"?"سداد من ":"سداد لـ ")+editingDebt.person, method:"كاش", debtId:editingDebt.id, repayId:r.id});
  }
  $("repayAmount").value = "";
  save(); renderRepayments(); render(); toast("اتسجل السداد ✓");
});
$("debtDelete").addEventListener("click", ()=>{
  if(editingDebt && confirm("حذف السلفة دي بكل سداداتها؟")){
    S.tx = S.tx.filter(t=>t.debtId!==editingDebt.id);
    S.debts = S.debts.filter(x=>x.id!==editingDebt.id);
    save(); closeSheets(); render();
  }
});
$("addDebtBtn").addEventListener("click", ()=>openDebtSheet(null));
$("qaLoan").addEventListener("click", ()=>{ debtSeg="lent"; openDebtSheet(null); });

/* ---------- budget sheet ---------- */
$("addBudgetBtn").addEventListener("click", ()=>{
  $("budgetCat").innerHTML = S.cats.out.map(c=>`<option>${esc(c)}</option>`).join("");
  $("budgetAmount").value = "";
  openSheet("budgetSheet");
});
$("budgetSave").addEventListener("click", ()=>{
  const amount = parseFloat($("budgetAmount").value);
  if(!amount || amount<=0){ toast("اكتب الحد الشهري"); return; }
  S.budgets[$("budgetCat").value] = amount;
  save(); closeSheets(); render(); toast("اتحفظت الميزانية ✓");
});

/* ---------- recurring sheet ---------- */
function setRecType(t){
  recType = t;
  $("recTypeIn").classList.toggle("active", t==="in");
  $("recTypeOut").classList.toggle("active", t==="out");
  if(!S.cats[t].includes(recCat)) recCat = S.cats[t][0];
  fillCats($("recCats"), t, recCat, c=>{ recCat=c; setRecType(recType); });
}
$("recTypeIn").addEventListener("click", ()=>setRecType("in"));
$("recTypeOut").addEventListener("click", ()=>setRecType("out"));
$("addRecBtn").addEventListener("click", ()=>{ $("recAmount").value=""; $("recNote").value=""; setRecType("in"); openSheet("recSheet"); });
$("recSave").addEventListener("click", ()=>{
  const amount = parseFloat($("recAmount").value);
  if(!amount || amount<=0){ toast("اكتب المبلغ"); return; }
  const day = Math.min(31, Math.max(1, parseInt($("recDay").value)||1));
  S.recurring.push({id:uid(), type:recType, amount, cat:recCat||S.cats[recType][0], day, note:$("recNote").value.trim(), active:true, lastPosted: monthKey(todayStr())});
  save(); closeSheets(); render(); toast("اتحفظت ✓ هتتسجل كل شهر يوم "+day);
});

/* ---------- init ---------- */
function fillFilterCats(){
  const all = [...new Set([...S.cats.out, ...S.cats.in])];
  $("txFilterCat").innerHTML = `<option value="all">كل التصنيفات</option>` + all.map(c=>`<option>${esc(c)}</option>`).join("");
}
postRecurring();
fillFilterCats();
render();
if("serviceWorker" in navigator){ navigator.serviceWorker.register("sw.js").catch(()=>{}); }
