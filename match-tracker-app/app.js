"use strict";
/* تراكر الماتشات — live scores, standings, scorers. ESPN public API + curated data.json */
const TZ = "Africa/Cairo";
const DATA_URL = "https://mohamedabdellnaser.github.io/match-tracker-app/data.json";

/* ---------- competitions ---------- */
const LEAGUES = [
  { key: "egy",     name: "الدوري المصري",            curated: true },
  { key: "egycup",  name: "كأس عاصمة مصر",            curated: true },
  { key: "caf.confed",    name: "كأس الكونفدرالية",   espn: "caf.confed" },
  { key: "caf.champions", name: "دوري أبطال أفريقيا", espn: "caf.champions" },
  { key: "eng.1",   name: "الدوري الإنجليزي",         espn: "eng.1", zones: { ucl: 4, uel: 5, rel: 3 } },
  { key: "esp.1",   name: "الدوري الإسباني",          espn: "esp.1", zones: { ucl: 4, uel: 5, rel: 3 } },
  { key: "uefa.champions", name: "دوري أبطال أوروبا", espn: "uefa.champions", zones: { q: 8 } },
  { key: "ita.1",   name: "الدوري الإيطالي",          espn: "ita.1", zones: { ucl: 4, uel: 5, rel: 3 } },
  { key: "ger.1",   name: "الدوري الألماني",          espn: "ger.1", zones: { ucl: 4, uel: 5, rel: 2 } },
  { key: "fra.1",   name: "الدوري الفرنسي",           espn: "fra.1", zones: { ucl: 4, uel: 5, rel: 2 } },
  { key: "ksa.1",   name: "الدوري السعودي",           espn: "ksa.1", zones: { rel: 3 } },
  { key: "eng.fa",  name: "كأس الاتحاد الإنجليزي",    espn: "eng.fa", cup: true },
  { key: "eng.league_cup", name: "كأس الرابطة الإنجليزية", espn: "eng.league_cup", cup: true },
  { key: "esp.copa_del_rey", name: "كأس ملك إسبانيا", espn: "esp.copa_del_rey", cup: true },
  { key: "ita.coppa_italia", name: "كأس إيطاليا",    espn: "ita.coppa_italia", cup: true },
  { key: "ger.dfb_pokal", name: "كأس ألمانيا",        espn: "ger.dfb_pokal", cup: true },
  { key: "fra.coupe_de_france", name: "كأس فرنسا",    espn: "fra.coupe_de_france", cup: true },
];
const LEAGUE_BY_KEY = Object.fromEntries(LEAGUES.map(l => [l.key, l]));

/* ---------- favorite teams ---------- */
const FAVORITES = [
  { id: 10207, name: "الأهلي", color: "#C8102E", arName: "الأهلي" },
  { id: 8392,  name: "الزمالك", color: "#D8D8D8", arName: "الزمالك" },
  { id: 20220, name: "بيراميدز", color: "#2E7CD6", arName: "بيراميدز" },
  { id: 86,    name: "ريال مدريد", color: "#C9A227" },
  { id: 83,    name: "برشلونة", color: "#A50044" },
  { id: 364,   name: "ليفربول", color: "#C8102E" },
  { id: 382,   name: "مانشستر سيتي", color: "#6CABDD" },
  { id: 359,   name: "أرسنال", color: "#EF0107" },
  { id: 360,   name: "مانشستر يونايتد", color: "#DA291C" },
  { id: 363,   name: "تشيلسي", color: "#2E6BD8" },
  { id: 367,   name: "توتنهام", color: "#5B7DB1" },
  { id: 1068,  name: "أتلتيكو مدريد", color: "#CB3524" },
  { id: 132,   name: "بايرن ميونخ", color: "#DC052D" },
  { id: 124,   name: "بوروسيا دورتموند", color: "#D9B400" },
  { id: 160,   name: "باريس سان جيرمان", color: "#4A7FB5" },
  { id: 111,   name: "يوفنتوس", color: "#D8D8D8" },
  { id: 110,   name: "إنتر", color: "#0068A8" },
  { id: 103,   name: "ميلان", color: "#FB090B" },
  { id: 114,   name: "نابولي", color: "#12A0D7" },
  { id: 929,   name: "الهلال", color: "#2E6BD8" },
  { id: 817,   name: "النصر", color: "#D9B400" },
  { id: 2276,  name: "الاتحاد", color: "#E8B33C" },
  { id: 8346,  name: "الأهلي السعودي", color: "#2FBF71" },
];

/* ---------- Arabic team names by ESPN id ---------- */
const AR_NAMES = {
  598:"يونيون برلين",103:"ميلان",887:"آيك أثينا",349:"بورنموث",172:"أوكسير",21801:"الجيش الملكي",22429:"مانيما يونيون",174:"موناكو",104:"روما",
  21806:"أسكو كارا",21833:"أبها",8346:"الأهلي السعودي",18827:"الأهلي طرابلس",10207:"الأهلي",131746:"الدرعية",8363:"الاتفاق",21446:"الفيصلي",
  13033:"الفتح",21827:"الفيحاء",21964:"الحزم",929:"الهلال",18832:"الهلال السوداني",2276:"الاتحاد",21829:"الخليج",22028:"الخلود",817:"النصر",
  22022:"القادسية",21965:"الرياض",793:"الشباب",18459:"التعاون",96:"ألافيس",7868:"أنجيه",359:"أرسنال",22425:"بلاك بولز",362:"أستون فيلا",
  105:"أتالانتا",93:"أتلتيك بيلباو",1068:"أتلتيكو مدريد",131551:"أزام",83:"برشلونة",131:"باير ليفركوزن",132:"بايرن ميونخ",2980:"بودو/غليمت",
  107:"بولونيا",124:"بوروسيا دورتموند",268:"بوروسيا مونشنغلادباخ",337:"برينتفورد",6997:"بريست",331:"برايتون",19159:"بريميرو دي أغوستو",
  20853:"شباب بلوزداد",2925:"كالياري",85:"سيلتا فيغو",363:"تشيلسي",18816:"النادي الأفريقي",570:"كلوب بروج",8380:"النادي الصفاقسي",
  132911:"كولومب",2572:"كومو",388:"كوفنتري سيتي",384:"كريستال بالاس",90:"ديبورتيفو لاكورونيا",22348:"ديربان سيتي",125:"آينتراخت فرانكفورت",
  3751:"إلتشي",88:"إسبانيول",8377:"الترجي",368:"إيفرتون",3841:"أوغسبورغ",122:"كولن",20219:"نواذيبو",437:"بورتو",436:"فنربخشة",
  142:"فينورد",109:"فيورنتينا",4057:"فروزينوني",370:"فولهام",432:"غلطة سراي",3263:"جنوى",2922:"خيتافي",127:"هامبورغ",18822:"هورويا",
  306:"هال سيتي",110:"إنتر",373:"إيبسويتش تاون",111:"يوفنتوس",4411:"لاسك لينتس",112:"لاتسيو",3236:"لوهافر",2697:"لو مان",113:"ليتشي",
  357:"ليدز يونايتد",175:"لانس",1538:"ليفانتي",166:"ليل",364:"ليفربول",273:"لوريان",167:"ليون",7501:"مولودية الجزائر",132912:"المغرب الفاسي",
  2950:"ماينز",382:"مانشستر سيتي",360:"مانشستر يونايتد",176:"مارسيليا",4007:"مونزا",99:"ملقة",114:"نابولي",130899:"نيوم",361:"نيوكاسل يونايتد",
  2502:"نيس",393:"نوتنغهام فورست",7085:"أورلاندو بايرتس",97:"أوساسونا",148:"آيندهوفن",6851:"باريس إف سي",160:"باريس سان جيرمان",115:"بارما",
  19436:"بترو دي لواندا",20220:"بيراميدز",11420:"لايبزيغ",19221:"نهضة بركان",87:"راسينغ سانتاندير",8618:"الرجاء",101:"رايو فايكانو",
  244:"ريال بيتيس",86:"ريال مدريد",89:"ريال سوسيداد",8062:"ريد أروز",21800:"ريال باماكو",126:"فرايبورغ",3307:"بادربورن",10388:"إلفرسبرغ",
  21922:"صباح",3997:"ساسولو",133:"شالكه",243:"إشبيلية",493:"شاختار دونيتسك",19414:"سيمبا",131549:"سينغيدا",494:"سلافيا براغ",
  521:"سلوفان براتيسلافا",2250:"سبورتينغ لشبونة",169:"رين",180:"ستراسبورغ",366:"سندرلاند",7911:"هوفنهايم",239:"تورينو",367:"توتنهام",
  179:"تولوز",170:"تروا",7517:"اتحاد العاصمة",118:"أودينيزي",94:"فالنسيا",17530:"فينيسيا",134:"شتوتغارت",510:"فايكينغ",102:"فياريال",
  137:"فيردر بريمن",132914:"ويليتي",19223:"يانغ أفريكانز",8392:"الزمالك"
};
const EGY_LOGOS = { "الأهلي":10207, "الزمالك":8392, "بيراميدز":20220 };

/* ---------- state ---------- */
const state = {
  tab: "home",
  date: cairoToday(),
  standingsLeague: "egy",
  scorersLeague: "eng.1",
  scorersKind: "goalsLeaders",
  data: null,
  matchesCache: {},      // dateStr -> [match]
  espnDayCache: {},      // leagueKey|espnDate -> [match]
  standingsCache: {},    // leagueKey -> groups
  leadersCache: {},      // leagueKey -> categories
  heroCache: null,
  liveTimer: null,
  countdownTimer: null,
};

function favorite() {
  const id = Number(localStorage.getItem("favTeamId") || 10207);
  return FAVORITES.find(f => f.id === id) || FAVORITES[0];
}
function applyTheme() {
  const f = favorite();
  document.documentElement.style.setProperty("--acc", f.color);
  document.documentElement.style.setProperty("--acc-soft", hexA(f.color, .16));
  document.documentElement.style.setProperty("--acc-text", luminance(f.color) > .62 ? "#14161C" : "#FFFFFF");
  document.getElementById("brandSub").textContent = "فريقك: " + f.name + " · نتائج لايف · جداول · هدافين";
}
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

/* ---------- dates (Cairo) ---------- */
function cairoToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function addDays(dateStr, n) {
  const d = new Date(dateStr + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function cairoDateOf(iso) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
}
function cairoTimeOf(iso) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
}
function fmtDayLabel(dateStr) {
  const today = cairoToday();
  if (dateStr === today) return "النهاردة";
  if (dateStr === addDays(today, 1)) return "بكرة";
  if (dateStr === addDays(today, -1)) return "امبارح";
  return new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(dateStr + "T12:00:00Z"));
}
function ymd(dateStr) { return dateStr.replaceAll("-", ""); }

/* ---------- fetch helpers ---------- */
async function fetchJSON(url, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
async function loadData() {
  try {
    state.data = await fetchJSON(DATA_URL + "?v=" + Date.now(), 10000);
  } catch (e) {
    try { state.data = await fetchJSON("data.json", 8000); }
    catch (e2) { state.data = null; }
  }
  return state.data;
}
function channelFor(match) {
  const chs = (state.data && state.data.channels) || [];
  return chs.find(c => c.date === match.dateStr && Number(c.homeId) === Number(match.home.id) && Number(c.awayId) === Number(match.away.id)) || null;
}

/* ---------- ESPN parsing ---------- */
function arName(team) {
  if (!team) return "";
  return AR_NAMES[team.id] || team.displayName || team.name || "";
}
function crestHTML(team, cls = "crest") {
  const id = team && team.id;
  const logo = (team && team.logo) || (id ? `https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png` : null);
  const name = arName(team) || "?";
  if (logo) return `<span class="${cls}"><img src="${logo}" alt="" loading="lazy" onerror="this.parentNode.classList.add('letter');this.parentNode.textContent='${name.slice(0, 1)}'"></span>`;
  return `<span class="${cls} letter">${name.slice(0, 1)}</span>`;
}
function egyCrestHTML(teamName) {
  const id = EGY_LOGOS[teamName];
  if (id) return `<span class="crest"><img src="https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png" alt="" loading="lazy" onerror="this.parentNode.classList.add('letter');this.parentNode.textContent='${teamName.slice(0, 1)}'"></span>`;
  return `<span class="crest letter">${teamName.slice(0, 1)}</span>`;
}
function parseEvent(ev, leagueKey) {
  const comp = (ev.competitions || [])[0] || {};
  const st = ev.status || comp.status || {};
  const stateName = (st.type && st.type.state) || "pre";
  const home = (comp.competitors || []).find(c => c.homeAway === "home") || {};
  const away = (comp.competitors || []).find(c => c.homeAway === "away") || {};
  const scorers = { home: [], away: [] };
  (comp.details || []).forEach(d => {
    if (!d.scoringPlay) return;
    const side = String(d.team && d.team.id) === String(home.team && home.team.id) ? "home" : "away";
    const ath = (d.athletesInvolved || [])[0];
    const nm = ath ? (ath.shortName || ath.displayName || "") : "";
    const min = (d.clock && d.clock.displayValue) || "";
    const og = d.ownGoal ? " (عكسي)" : "";
    const pen = d.penaltyKick ? " (جزاء)" : "";
    scorers[side].push(`${nm} ${min}${og}${pen}`.trim());
  });
  return {
    id: ev.id, leagueKey, dateISO: ev.date, dateStr: cairoDateOf(ev.date),
    state: stateName, minute: st.displayClock || "",
    statusText: (st.type && (st.type.shortDetail || st.type.detail)) || "",
    home: { id: home.team && home.team.id, displayName: home.team && home.team.displayName, logo: home.team && home.team.logo, score: home.score, winner: !!home.winner },
    away: { id: away.team && away.team.id, displayName: away.team && away.team.displayName, logo: away.team && away.team.logo, score: away.score, winner: !!away.winner },
    scorers,
    venue: (comp.venue && comp.venue.fullName) || "",
  };
}
async function fetchEspnDay(league, espnDateStr, force = false) {
  const key = league.key + "|" + espnDateStr;
  if (!force && state.espnDayCache[key]) return state.espnDayCache[key];
  const d = await fetchJSON(`https://site.api.espn.com/apis/site/v2/sports/soccer/${league.espn}/scoreboard?dates=${ymd(espnDateStr)}&limit=200`);
  const evs = (d.events || []).map(ev => parseEvent(ev, league.key));
  state.espnDayCache[key] = evs;
  return evs;
}
async function fetchMatchesForDate(dateStr, force = false) {
  if (!force && state.matchesCache[dateStr]) return state.matchesCache[dateStr];
  const espnLeagues = LEAGUES.filter(l => l.espn);
  // Cairo day spans 22:00Z previous day -> 22:00Z same day, so ESPN days D-1 and D cover it
  const espnDays = [addDays(dateStr, -1), dateStr];
  const jobs = [];
  espnLeagues.forEach(l => espnDays.forEach(ds => jobs.push(fetchEspnDay(l, ds, force))));
  const results = await Promise.allSettled(jobs);
  let matches = [];
  const seen = new Set();
  results.forEach(r => {
    if (r.status !== "fulfilled") return;
    r.value.forEach(m => { if (!seen.has(m.id)) { seen.add(m.id); matches.push(m); } });
  });
  matches = matches.filter(m => m.dateStr === dateStr);
  const espnOk = results.some(r => r.status === "fulfilled" && r.value.length);
  const espnAnyOk = results.some(r => r.status === "fulfilled");
  // curated Egyptian matches for this date
  matches = matches.concat(curatedMatchesForDate(dateStr));
  matches.sort((a, b) => (a.dateISO || "").localeCompare(b.dateISO || ""));
  matches.espnDown = !espnAnyOk;
  state.matchesCache[dateStr] = matches;
  return matches;
}
function curatedMatchesForDate(dateStr) {
  const out = [];
  const d = state.data;
  if (!d) return out;
  const push = (f, leagueKey) => {
    if (f.date !== dateStr) return;
    out.push({
      id: "cur-" + leagueKey + "-" + f.home + "-" + f.away, leagueKey, curated: true,
      dateISO: dateStr + "T" + (f.time || "18:00") + ":00+02:00", dateStr,
      state: f.status === "finished" ? "post" : "pre", minute: "", statusText: f.status === "finished" ? "انتهت" : "",
      home: { id: EGY_LOGOS[f.home] || null, displayName: f.home, ar: f.home, score: f.homeScore },
      away: { id: EGY_LOGOS[f.away] || null, displayName: f.away, ar: f.away, score: f.awayScore },
      scorers: { home: f.scorersHome || [], away: f.scorersAway || [] },
      channel: f.channel, venue: f.venue || "", group: f.group || "",
    });
  };
  (d.egyptianLeague.fixtures || []).forEach(f => push(f, "egy"));
  (d.capitalCup.fixtures || []).forEach(f => push(f, "egycup"));
  (d.capitalCup.results || []).forEach(r => push({ ...r, status: "finished" }, "egycup"));
  return out;
}
async function fetchStandings(leagueKey, force = false) {
  if (!force && state.standingsCache[leagueKey]) return state.standingsCache[leagueKey];
  const lg = LEAGUE_BY_KEY[leagueKey];
  const res = await fetchJSON(`https://site.api.espn.com/apis/v2/sports/soccer/${lg.espn}/standings`);
  const groups = (res.children || []).map(ch => {
    const entries = ((ch.standings && ch.standings.entries) || []).map(e => {
      const stats = {};
      (e.stats || []).forEach(s => { stats[s.name] = s.displayValue; });
      return {
        rank: Number(stats.rank || 0),
        team: { id: e.team.id, displayName: e.team.displayName, logo: (e.team.logos && e.team.logos[0] && e.team.logos[0].href) || null },
        p: stats.gamesPlayed, w: stats.wins, d: stats.ties, l: stats.losses,
        gf: stats.pointsFor, ga: stats.pointsAgainst, gd: stats.pointDifferential, pts: stats.points,
        form: stats.form || "",
      };
    }).sort((a, b) => a.rank - b.rank);
    let gname = ch.name || "";
    const gm = gname.match(/Group\s+([A-Z])/i);
    if (gm) gname = "المجموعة " + gm[1];
    else if (/League Phase/i.test(gname)) gname = "مرحلة الدوري";
    else gname = lg.name;
    return { name: gname, entries };
  });
  state.standingsCache[leagueKey] = groups;
  return groups;
}
async function fetchLeaders(leagueKey, force = false) {
  if (!force && state.leadersCache[leagueKey]) return state.leadersCache[leagueKey];
  const lg = LEAGUE_BY_KEY[leagueKey];
  const season = new Date().getFullYear();
  const res = await fetchJSON(`https://sports.core.api.espn.com/v2/sports/soccer/leagues/${lg.espn}/seasons/${season}/types/1/leaders?lang=en&region=us&limit=50`);
  const cats = {};
  (res.categories || []).forEach(c => { cats[c.name] = c; });
  state.leadersCache[leagueKey] = cats;
  return cats;
}
async function fetchAthlete(ref) {
  try {
    const a = await fetchJSON(ref.replace("http://", "https://"), 10000);
    return a;
  } catch (e) { return null; }
}

/* ---------- rendering helpers ---------- */
const view = document.getElementById("view");
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function skeletons(n = 3) { return Array.from({ length: n }, () => `<div class="skeleton"></div>`).join(""); }
function isFavMatch(m) {
  const f = favorite();
  return Number(m.home.id) === f.id || Number(m.away.id) === f.id || m.home.ar === f.arName || m.away.ar === f.arName;
}
function statusBadge(m) {
  if (m.state === "in") return `<span class="status live">لايف ${esc(m.minute)}</span>`;
  if (m.state === "post") return `<span class="status ft">انتهت</span>`;
  return `<span class="status">${esc(cairoTimeOf(m.dateISO))}</span>`;
}
function matchCard(m) {
  const lg = LEAGUE_BY_KEY[m.leagueKey];
  const hn = m.home.ar || arName(m.home), an = m.away.ar || arName(m.away);
  const hCrest = m.curated ? egyCrestHTML(m.home.displayName) : crestHTML(m.home);
  const aCrest = m.curated ? egyCrestHTML(m.away.displayName) : crestHTML(m.away);
  const finished = m.state === "post", live = m.state === "in";
  const hWin = finished && Number(m.home.score) > Number(m.away.score);
  const aWin = finished && Number(m.away.score) > Number(m.home.score);
  const center = (live || finished)
    ? `<div class="score ${live ? "live-score" : ""}">${esc(m.home.score ?? "-")} - ${esc(m.away.score ?? "-")}</div>${live ? `<div class="minute">${esc(m.minute)}</div>` : ""}`
    : `<div class="kickoff">${esc(cairoTimeOf(m.dateISO))}</div><div class="minute" style="color:var(--muted)">بتوقيت القاهرة</div>`;
  const scorers = (m.scorers.home.length || m.scorers.away.length)
    ? `<div class="scorers-line">${m.scorers.home.length ? `<b>${esc(hn)}:</b> ${m.scorers.home.map(esc).join("، ")}` : ""}${m.scorers.home.length && m.scorers.away.length ? "<br>" : ""}${m.scorers.away.length ? `<b>${esc(an)}:</b> ${m.scorers.away.map(esc).join("، ")}` : ""}</div>` : "";
  const ch = m.channel ? { channel: m.channel } : channelFor(m);
  const chLine = ch ? `<div class="channel-line"><span class="ch">${esc(ch.channel)}</span>${ch.commentator ? `<span>تعليق: ${esc(ch.commentator)}</span>` : ""}${ch.note ? `<span>${esc(ch.note)}</span>` : ""}</div>` : "";
  const grp = m.group ? ` · ${esc(m.group)}` : "";
  return `<button class="match ${isFavMatch(m) ? "fav" : ""}" data-match='${esc(JSON.stringify({ id: m.id, leagueKey: m.leagueKey, curated: !!m.curated }))}'>
    <div class="match-top"><span>${esc(lg.name)}${grp}</span>${statusBadge(m)}</div>
    <div class="match-row">
      <div class="team">${hCrest}<div class="tname ${hWin ? "winner" : aWin ? "loser" : ""}">${esc(hn)}</div></div>
      <div class="scorebox">${center}</div>
      <div class="team">${aCrest}<div class="tname ${aWin ? "winner" : hWin ? "loser" : ""}">${esc(an)}</div></div>
    </div>${scorers}${chLine}
  </button>`;
}
function groupByLeague(matches) {
  const order = LEAGUES.map(l => l.key);
  const map = {};
  matches.forEach(m => { (map[m.leagueKey] = map[m.leagueKey] || []).push(m); });
  return order.filter(k => map[k]).map(k => ({ league: LEAGUE_BY_KEY[k], matches: map[k] }));
}
function updateLivePill(matches) {
  const live = (matches || []).filter(m => m.state === "in").length;
  const pill = document.getElementById("livePill");
  pill.hidden = live === 0;
  document.getElementById("liveCount").textContent = live;
}
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------- home ---------- */
async function heroData(force = false) {
  if (!force && state.heroCache) return state.heroCache;
  const f = favorite();
  const espnLeagues = LEAGUES.filter(l => l.espn && !l.cup);
  const results = await Promise.allSettled(espnLeagues.map(l =>
    fetchJSON(`https://site.api.espn.com/apis/site/v2/sports/soccer/${l.espn}/teams/${f.id}/schedule`)
      .then(d => (d.events || []).map(ev => parseEvent(ev, l.key)))
  ));
  let all = [];
  const seenIds = new Set();
  results.forEach(r => {
    if (r.status !== "fulfilled") return;
    r.value.forEach(m => { if (!seenIds.has(m.id)) { seenIds.add(m.id); all.push(m); } });
  });
  // curated fixtures for Egyptian favorites
  if (state.data) {
    const d = state.data;
    const collect = (list, key) => (list || []).forEach(x => {
      if (!x.date) return;
      all.push({
        id: "cur-" + key + x.home + x.away, leagueKey: key, curated: true,
        dateISO: x.date + "T" + (x.time || "18:00") + ":00+02:00", dateStr: x.date,
        state: x.status === "finished" ? "post" : "pre", minute: "", statusText: "",
        home: { id: EGY_LOGOS[x.home] || null, displayName: x.home, ar: x.home, score: x.homeScore },
        away: { id: EGY_LOGOS[x.away] || null, displayName: x.away, ar: x.away, score: x.awayScore },
        scorers: { home: x.scorersHome || [], away: x.scorersAway || [] },
        channel: x.channel, venue: x.venue || "",
      });
    });
    collect(d.egyptianLeague.fixtures, "egy");
    collect(d.capitalCup.fixtures, "egycup");
    collect((d.capitalCup.results || []).map(r => ({ ...r, status: "finished" })), "egycup");
    if (f.id === 10207 && d.ahly) {
      const nm = d.ahly.nextMatch, lr = d.ahly.lastResult;
      all.push({ id: "cur-ahly-next", leagueKey: "caf.confed", curated: true, dateISO: nm.date + "T" + nm.time + ":00+02:00", dateStr: nm.date, state: "pre", minute: "", statusText: "", home: { id: 21806, displayName: nm.home, ar: nm.home }, away: { id: 10207, displayName: nm.away, ar: nm.away }, scorers: { home: [], away: [] }, channel: nm.channel, venue: nm.venue, compLabel: nm.competition });
      all.push({ id: "cur-ahly-last", leagueKey: "caf.confed", curated: true, dateISO: lr.date + "T18:00:00+02:00", dateStr: lr.date, state: "post", minute: "", statusText: "انتهت", home: { id: 10207, displayName: lr.home, ar: lr.home, score: lr.homeScore }, away: { id: 19159, displayName: lr.away, ar: lr.away, score: lr.awayScore }, scorers: { home: [], away: [] }, compLabel: lr.competition });
    }
  }
  const mine = all.filter(m => Number(m.home.id) === f.id || Number(m.away.id) === f.id || m.home.ar === f.arName || m.away.ar === f.arName)
    .sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  const now = Date.now();
  const live = mine.find(m => m.state === "in");
  const next = live || mine.find(m => m.state === "pre" && new Date(m.dateISO).getTime() >= now - 3 * 3600e3);
  const last = [...mine].reverse().find(m => m.state === "post");
  // league position
  let position = null;
  try {
    const posLeague = f.id === 10207 ? "caf.confed" : (LEAGUES.find(l => l.espn && !l.cup && l.key !== "caf.confed" && l.key !== "caf.champions") || {}).key;
    const tryLeagues = f.id === 10207 ? ["caf.confed"] : ["eng.1", "esp.1", "ita.1", "ger.1", "fra.1", "ksa.1", "caf.champions", "uefa.champions"];
    for (const lk of tryLeagues) {
      const groups = await fetchStandings(lk);
      const hit = groups.flatMap(g => g.entries).find(e => Number(e.team.id) === f.id);
      if (hit) { position = { rank: hit.rank, pts: hit.pts, league: LEAGUE_BY_KEY[lk].name }; break; }
    }
    if (!position && state.data && (f.id === 10207 || f.id === 8392 || f.id === 20220)) {
      const row = state.data.egyptianLeague.standings.find(r => r.team === f.arName);
      if (row) position = { rank: row.pos, pts: row.pts, league: "الدوري المصري" };
    }
  } catch (e) { /* position optional */ }
  state.heroCache = { next, last, position };
  return state.heroCache;
}
function heroHTML(h) {
  const f = favorite();
  const crest = `<span class="hero-crest"><img src="https://a.espncdn.com/i/teamlogos/soccer/500/${f.id}.png" alt="" onerror="this.parentNode.textContent='${f.name.slice(0, 1)}'"></span>`;
  let matchBlock = `<div class="hero-match"><div class="hero-match-label">الماتش الجاي</div><div class="hero-meta">مفيش ماتش قريب متسجل دلوقتي — هيظهر هنا أول ما يتحدد.</div></div>`;
  if (h.next) {
    const m = h.next;
    const hn = m.home.ar || arName(m.home), an = m.away.ar || arName(m.away);
    const lg = m.compLabel || LEAGUE_BY_KEY[m.leagueKey].name;
    const ch = m.channel ? { channel: m.channel } : channelFor(m);
    const when = m.state === "in"
      ? `<b>لايف دلوقتي ${esc(m.minute)}</b> — ${esc(m.home.score)} - ${esc(m.away.score)}`
      : `${esc(fmtDayLabel(m.dateStr))} ${esc(m.dateStr)} · الساعة ${esc(cairoTimeOf(m.dateISO))} بتوقيت القاهرة`;
    matchBlock = `<div class="hero-match">
      <div class="hero-match-label">${m.state === "in" ? "ماتش شغال دلوقتي" : "الماتش الجاي"} · ${esc(lg)}</div>
      <div class="hero-teams"><span>${esc(hn)}</span><span class="hero-vs">ضد</span><span>${esc(an)}</span></div>
      <div class="hero-meta">${when}${m.venue ? `<br>${esc(m.venue)}` : ""}${ch ? `<br>القناة: ${esc(ch.channel)}${ch.commentator ? " · تعليق: " + esc(ch.commentator) : ""}` : ""}</div>
      ${m.state !== "in" ? `<div class="countdown" data-countdown="${esc(m.dateISO)}"></div>` : ""}
    </div>`;
  }
  let lastBlock = "";
  if (h.last) {
    const m = h.last;
    const hn = m.home.ar || arName(m.home), an = m.away.ar || arName(m.away);
    lastBlock = `<div class="hero-last">آخر نتيجة: <b>${esc(hn)} ${esc(m.home.score)} - ${esc(m.away.score)} ${esc(an)}</b> (${esc(m.dateStr)})</div>`;
  }
  const pos = h.position ? `<span class="hero-pos">المركز ${esc(h.position.rank)} · ${esc(h.position.pts)} نقطة</span>` : "";
  return `<section class="hero">
    <div class="hero-top">${crest}<div><div class="hero-team">${esc(f.name)}</div><div class="hero-league">${h.position ? esc(h.position.league) : "فريقك المفضل"}</div></div>${pos}</div>
    ${matchBlock}${lastBlock}
  </section>`;
}
function startCountdown() {
  clearInterval(state.countdownTimer);
  const tick = () => {
    const el = document.querySelector("[data-countdown]");
    if (!el) return;
    const diff = new Date(el.dataset.countdown).getTime() - Date.now();
    if (diff <= 0) { el.innerHTML = `<div class="cd"><b>بدأ</b><span>الماتش</span></div>`; return; }
    const d = Math.floor(diff / 86400e3), hh = Math.floor(diff / 3600e3) % 24, mm = Math.floor(diff / 60e3) % 60, ss = Math.floor(diff / 1e3) % 60;
    el.innerHTML = [["يوم", d], ["ساعة", hh], ["دقيقة", mm], ["ثانية", ss]].map(([l, v]) => `<div class="cd"><b>${v}</b><span>${l}</span></div>`).join("");
  };
  tick();
  state.countdownTimer = setInterval(tick, 1000);
}
async function renderHome(force = false) {
  view.innerHTML = skeletons(2);
  const today = cairoToday();
  try {
    const [h, matches] = await Promise.all([heroData(force), fetchMatchesForDate(today, force)]);
    updateLivePill(matches);
    const live = matches.filter(m => m.state === "in");
    const favMatches = matches.filter(isFavMatch);
    const featured = matches.filter(m => !isFavMatch(m)).slice(0, 8);
    let html = heroHTML(h);
    if (live.length) {
      html += `<div class="section-title">لايف دلوقتي</div>` + live.map(matchCard).join("");
    }
    if (favMatches.length) {
      html += `<div class="section-title">ماتشات ${esc(favorite().name)} النهاردة</div>` + favMatches.map(matchCard).join("");
    }
    html += `<div class="section-title">أهم ماتشات النهاردة</div>`;
    html += featured.length ? featured.map(matchCard).join("") : `<div class="card empty">مفيش ماتشات تانية النهاردة في البطولات المتابعة.</div>`;
    html += `<div class="updated-note">آخر تحديث للبيانات: ${new Date().toLocaleTimeString("ar-EG", { timeZone: TZ, hour: "2-digit", minute: "2-digit" })} بتوقيت القاهرة</div>`;
    view.innerHTML = html;
    startCountdown();
    bindMatchCards(matches);
  } catch (e) {
    view.innerHTML = `<div class="error-note">معرفتش أوصل لمصدر النتائج دلوقتي. اتأكد من النت وحاول تاني.</div><button class="close-btn" onclick="renderHome(true)">حاول تاني</button>`;
  }
}

/* ---------- matches ---------- */
async function renderMatches(force = false) {
  const today = cairoToday();
  const chips = [-2, -1, 0, 1, 2, 3].map(n => {
    const ds = addDays(today, n);
    return `<button class="chip ${ds === state.date ? "active" : ""}" data-date="${ds}">${fmtDayLabel(ds)}</button>`;
  }).join("");
  view.innerHTML = `<div class="date-chips">${chips}<input type="date" class="date-input" id="dateInput" value="${state.date}"></div><div id="matchesBody">${skeletons(4)}</div>`;
  view.querySelectorAll("[data-date]").forEach(b => b.addEventListener("click", () => { state.date = b.dataset.date; renderMatches(); }));
  document.getElementById("dateInput").addEventListener("change", e => { if (e.target.value) { state.date = e.target.value; renderMatches(); } });
  const body = document.getElementById("matchesBody");
  try {
    const matches = await fetchMatchesForDate(state.date, force);
    updateLivePill(matches);
    if (!matches.length) {
      body.innerHTML = `<div class="card empty">مفيش ماتشات في البطولات المتابعة يوم ${esc(fmtDayLabel(state.date))}.</div>`;
      return;
    }
    const favs = matches.filter(isFavMatch);
    let html = matches.espnDown ? `<div class="error-note">مصدر النتائج العالمية مش متاح دلوقتي — المعروض ماتشات مصر بس، وهرجع أجرب تلقائياً.</div>` : "";
    if (favs.length) html += `<div class="league-head"><span class="lg-dot"></span>ماتشات ${esc(favorite().name)}<span class="lg-count">${favs.length}</span></div>` + favs.map(matchCard).join("");
    groupByLeague(matches.filter(m => !isFavMatch(m))).forEach(g => {
      html += `<div class="league-head"><span class="lg-dot"></span>${esc(g.league.name)}<span class="lg-count">${g.matches.length} ماتش</span></div>` + g.matches.map(matchCard).join("");
    });
    body.innerHTML = html;
    bindMatchCards(matches);
    scheduleLiveRefresh(matches);
  } catch (e) {
    body.innerHTML = `<div class="error-note">معرفتش أجيب ماتشات اليوم ده دلوقتي. اتأكد من النت وحاول تاني.</div>`;
  }
}
function scheduleLiveRefresh(matches) {
  clearTimeout(state.liveTimer);
  if (!matches.some(m => m.state === "in")) return;
  state.liveTimer = setTimeout(async () => {
    if (state.tab !== "matches" && state.tab !== "home") return;
    delete state.matchesCache[state.date];
    Object.keys(state.espnDayCache).forEach(k => { if (k.endsWith(cairoToday()) || k.endsWith(addDays(cairoToday(), -1))) delete state.espnDayCache[k]; });
    state.heroCache = null;
    if (state.tab === "matches") renderMatches(true);
    else renderHome(true);
  }, 60000);
}
function bindMatchCards(matches) {
  const byId = {};
  matches.forEach(m => { byId[m.id] = m; });
  view.querySelectorAll("[data-match]").forEach(el => {
    el.addEventListener("click", () => {
      const ref = JSON.parse(el.dataset.match);
      const m = byId[ref.id];
      if (m) openMatchDetail(m);
    });
  });
}

/* ---------- standings ---------- */
function standingsTable(rows, zones, total) {
  const f = favorite();
  const body = rows.map(r => {
    let zc = "";
    if (zones) {
      if (zones.ucl && r.pos <= zones.ucl) zc = "zone-ucl";
      else if (zones.uel && r.pos === zones.uel) zc = "zone-uel";
      else if (zones.q && r.pos <= zones.q) zc = "zone-q";
      else if (zones.rel && total && r.pos > total - zones.rel) zc = "zone-rel";
    }
    const isFav = Number(r.teamId) === f.id || r.team === f.arName;
    const form = r.form ? `<span class="form-dots">${String(r.form).split("").slice(-5).map(c => `<i class="${c}">${c === "W" ? "ف" : c === "D" ? "ت" : "خ"}</i>`).join("")}</span>` : "";
    return `<tr class="${zc} ${isFav ? "fav-row" : ""}">
      <td><span class="pos-badge">${esc(r.pos)}</span></td>
      <td class="team-cell"><span class="tc">${r.crest}<span>${esc(r.team)}</span></span></td>
      <td>${esc(r.p)}</td><td>${esc(r.w)}</td><td>${esc(r.d)}</td><td>${esc(r.l)}</td>
      <td>${esc(r.gf)}</td><td>${esc(r.ga)}</td><td>${esc(r.gd)}</td>
      <td class="pts">${esc(r.pts)}</td>${form ? `<td>${form}</td>` : ""}
    </tr>`;
  }).join("");
  const hasForm = rows.some(r => r.form);
  return `<div class="tbl-wrap"><table class="standings">
    <thead><tr><th>#</th><th style="text-align:start">الفريق</th><th>لعب</th><th>فاز</th><th>تعادل</th><th>خسر</th><th>له</th><th>عليه</th><th>فارق</th><th>نقاط</th>${hasForm ? "<th>آخر 5</th>" : ""}</tr></thead>
    <tbody>${body}</tbody></table></div>`;
}
async function renderStandings(force = false) {
  const chips = LEAGUES.filter(l => !l.cup).map(l =>
    `<button class="chip ${l.key === state.standingsLeague ? "active" : ""}" data-lg="${l.key}">${esc(l.name)}</button>`).join("");
  view.innerHTML = `<div class="date-chips">${chips}</div><div id="stBody">${skeletons(2)}</div>`;
  view.querySelectorAll("[data-lg]").forEach(b => b.addEventListener("click", () => { state.standingsLeague = b.dataset.lg; renderStandings(); }));
  const body = document.getElementById("stBody");
  const key = state.standingsLeague;
  const lg = LEAGUE_BY_KEY[key];
  try {
    if (key === "egy") {
      if (!state.data) throw new Error("no data");
      const rows = state.data.egyptianLeague.standings.map(r => ({ ...r, crest: egyCrestHTML(r.team), teamId: EGY_LOGOS[r.team] || null }));
      body.innerHTML = `<div class="section-sub">${esc(state.data.egyptianLeague.note)}</div>` +
        standingsTable(rows, { ucl: 2, rel: 4 }, rows.length) +
        `<div class="legend">أخضر: تأهل أفريقي · أحمر: هبوط</div>`;
      return;
    }
    if (key === "egycup") {
      if (!state.data) throw new Error("no data");
      body.innerHTML = `<div class="section-sub">${esc(state.data.capitalCup.note)}</div>` +
        state.data.capitalCup.groups.map(g => {
          const rows = g.rows.map(r => ({ ...r, crest: egyCrestHTML(r.team), teamId: EGY_LOGOS[r.team] || null }));
          return `<div class="group-title">${esc(g.name)}</div>` + standingsTable(rows, { q: 2 }, rows.length);
        }).join("") + `<div class="legend">أخضر: تأهل لربع النهائي</div>`;
      return;
    }
    const groups = await fetchStandings(key, force);
    body.innerHTML = groups.map(g => {
      const rows = g.entries.map(e => ({
        pos: e.rank, team: arName(e.team), teamId: e.team.id, crest: crestHTML(e.team),
        p: e.p, w: e.w, d: e.d, l: e.l, gf: e.gf, ga: e.ga, gd: e.gd, pts: e.pts, form: e.form,
      }));
      const zones = groups.length > 1 ? { q: 2 } : lg.zones;
      return (groups.length > 1 ? `<div class="group-title">${esc(g.name)}</div>` : "") + standingsTable(rows, zones, rows.length);
    }).join("") + (lg.zones && lg.zones.ucl ? `<div class="legend">أخضر: دوري الأبطال · دهبي: الدوري الأوروبي · أحمر: هبوط</div>` : groups.length > 1 ? `<div class="legend">أخضر: تأهل للدور الجاي</div>` : "");
  } catch (e) {
    body.innerHTML = `<div class="error-note">معرفتش أجيب جدول ${esc(lg.name)} دلوقتي. اتأكد من النت وحاول تاني.</div>`;
  }
}

/* ---------- scorers ---------- */
async function renderScorers(force = false) {
  const leagues = LEAGUES.filter(l => !l.cup);
  const chips = leagues.map(l =>
    `<button class="chip ${l.key === state.scorersLeague ? "active" : ""}" data-lg="${l.key}">${esc(l.name)}</button>`).join("");
  view.innerHTML = `<div class="date-chips">${chips}</div>
    <div class="toggle-row">
      <button class="chip ${state.scorersKind === "goalsLeaders" ? "active" : ""}" data-kind="goalsLeaders">الأهداف</button>
      <button class="chip ${state.scorersKind === "assistsLeaders" ? "active" : ""}" data-kind="assistsLeaders">الصناعة</button>
    </div>
    <div id="scBody">${skeletons(4)}</div>`;
  view.querySelectorAll("[data-lg]").forEach(b => b.addEventListener("click", () => { state.scorersLeague = b.dataset.lg; renderScorers(); }));
  view.querySelectorAll("[data-kind]").forEach(b => b.addEventListener("click", () => { state.scorersKind = b.dataset.kind; renderScorers(); }));
  const body = document.getElementById("scBody");
  const key = state.scorersLeague;
  try {
    if (key === "egy" || key === "egycup") {
      const list = key === "egy" ? (state.data && state.data.egyptianLeague.scorers) : null;
      if (!list || !list.length) {
        body.innerHTML = `<div class="card empty">${key === "egycup" ? "هدافين كأس عاصمة مصر هيتحدثوا مع تقدم البطولة." : "قائمة الهدافين هتتحدث مع عودة الدوري."}</div>`;
        return;
      }
      body.innerHTML = list.map((s, i) => `<div class="scorer-row ${i === 0 ? "top1" : ""}"><span class="scorer-rank">${i + 1}</span><div class="scorer-info"><div class="scorer-name">${esc(s.name)}</div><div class="scorer-team">${esc(s.team)}</div></div><div class="scorer-num">${esc(s.goals)} <small>هدف</small></div></div>`).join("");
      return;
    }
    const cats = await fetchLeaders(key, force);
    const cat = cats[state.scorersKind] || cats.goalsLeaders;
    if (!cat || !cat.leaders || !cat.leaders.length) {
      body.innerHTML = `<div class="card empty">مفيش بيانات هدافين متاحة للبطولة دي دلوقتي.</div>`;
      return;
    }
    const top = cat.leaders.slice(0, 15);
    const athletes = await Promise.all(top.map(l => {
      const ref = l.athlete && l.athlete.$ref;
      return ref ? fetchAthlete(ref) : Promise.resolve(null);
    }));
    body.innerHTML = top.map((l, i) => {
      const a = athletes[i];
      const name = a ? (a.displayName || a.shortName || "") : "";
      const teamId = a && a.team && a.team.id;
      const teamName = teamId ? (AR_NAMES[teamId] || "") : "";
      const matches = (String(l.shortDisplayValue || "").match(/M:\s*(\d+)/) || [])[1];
      return `<div class="scorer-row ${i === 0 ? "top1" : ""}"><span class="scorer-rank">${i + 1}</span>
        <div class="scorer-info"><div class="scorer-name">${esc(name || "—")}</div><div class="scorer-team">${esc(teamName)}${matches ? ` · لعب ${esc(matches)}` : ""}</div></div>
        <div class="scorer-num">${esc(l.value)} <small>${state.scorersKind === "assistsLeaders" ? "صناعة" : "هدف"}</small></div></div>`;
    }).join("");
  } catch (e) {
    body.innerHTML = `<div class="error-note">معرفتش أجيب الهدافين دلوقتي. اتأكد من النت وحاول تاني.</div>`;
  }
}

/* ---------- favorite team ---------- */
function renderTeam() {
  const f = favorite();
  view.innerHTML = `
    <div class="section-title">فريقك المفضل</div>
    <div class="section-sub">اختار فريقك وهيبقى لون التطبيق كله على لونه، وماتشاته هتتثبت فوق وبطاقة الرئيسية هتبقى بتاعته.</div>
    <div class="fav-grid">
      ${FAVORITES.map(t => `<button class="fav-card ${t.id === f.id ? "selected" : ""}" data-fav="${t.id}">
        <span class="crest"><img src="https://a.espncdn.com/i/teamlogos/soccer/500/${t.id}.png" alt="" loading="lazy" onerror="this.parentNode.classList.add('letter');this.parentNode.textContent='${t.name.slice(0, 1)}'"></span>
        <span class="fname">${esc(t.name)}</span>
        <span class="swatch" style="background:${t.color}"></span>
        ${t.id === f.id ? `<span class="sel-tag">فريقك الحالي</span>` : ""}
      </button>`).join("")}
    </div>
    <div class="section-title">عن التطبيق</div>
    <div class="card" style="font-size:13px;line-height:1.9;color:var(--muted)">
      النتائج والجداول والهدافين بيتحدثوا لايف من مصادر النتائج العالمية، والدوري المصري وكأس عاصمة مصر والقنوات والمعلقين بيتحدثوا يومياً.
      ${state.data ? `<br>آخر تحديث لبيانات الدوري المصري والقنوات: ${esc(String(state.data.updatedAt).slice(0, 16).replace("T", " "))}` : ""}
    </div>`;
  view.querySelectorAll("[data-fav]").forEach(b => b.addEventListener("click", () => {
    localStorage.setItem("favTeamId", b.dataset.fav);
    state.heroCache = null;
    applyTheme();
    renderTeam();
    toast("بقى فريقك: " + favorite().name);
  }));
}

/* ---------- match detail ---------- */
const sheetBackdrop = document.getElementById("sheetBackdrop");
const sheetContent = document.getElementById("sheetContent");
sheetBackdrop.addEventListener("click", e => { if (e.target === sheetBackdrop) closeSheet(); });
function closeSheet() { sheetBackdrop.hidden = true; }
function statLabel(name) {
  const map = {
    possessionPct: "الاستحواذ %", totalShots: "التسديدات", shotsOnTarget: "على المرمى", wonCorners: "ركنيات",
    foulsCommitted: "أخطاء", yellowCards: "إنذارات", redCards: "طرد", offsides: "تسلل", saves: "تصديات",
    totalPasses: "تمريرات", accuratePasses: "تمريرات صحيحة", passPct: "دقة التمرير %", totalGoals: "أهداف",
  };
  return map[name] || null;
}
async function openMatchDetail(m) {
  const lg = LEAGUE_BY_KEY[m.leagueKey];
  const hn = m.home.ar || arName(m.home), an = m.away.ar || arName(m.away);
  const ch = m.channel ? { channel: m.channel } : channelFor(m);
  const head = `<div class="detail-head">
    <div class="detail-league">${esc(m.compLabel || lg.name)} · ${esc(fmtDayLabel(m.dateStr))} ${esc(m.dateStr)}</div>
    <div class="detail-teams">
      <div class="team">${m.curated ? egyCrestHTML(m.home.displayName) : crestHTML(m.home)}<div class="tname">${esc(hn)}</div></div>
      <div><div class="detail-score">${m.state === "pre" ? esc(cairoTimeOf(m.dateISO)) : `${esc(m.home.score ?? "-")} - ${esc(m.away.score ?? "-")}`}</div>
      <div class="minute">${m.state === "in" ? "لايف " + esc(m.minute) : m.state === "post" ? "انتهت" : "بتوقيت القاهرة"}</div></div>
      <div class="team">${m.curated ? egyCrestHTML(m.away.displayName) : crestHTML(m.away)}<div class="tname">${esc(an)}</div></div>
    </div>
    <div class="detail-meta">${m.venue ? esc(m.venue) + "<br>" : ""}${ch ? `القناة: ${esc(ch.channel)}${ch.commentator ? " · تعليق: " + esc(ch.commentator) : ""}` : ""}</div>
  </div>`;
  sheetContent.innerHTML = head + skeletons(2) + `<button class="close-btn" onclick="closeSheet()">إغلاق</button>`;
  sheetBackdrop.hidden = false;
  if (m.curated || !lg.espn) {
    const scorers = (m.scorers.home.length || m.scorers.away.length)
      ? `<h3>الأهداف</h3><div class="card">${m.scorers.home.length ? `<b>${esc(hn)}:</b> ${m.scorers.home.map(esc).join("، ")}<br>` : ""}${m.scorers.away.length ? `<b>${esc(an)}:</b> ${m.scorers.away.map(esc).join("، ")}` : ""}</div>` : "";
    sheetContent.innerHTML = head + scorers +
      `<div class="card empty">التشكيل والإحصائيات التفصيلية مش متاحة لماتشات الدوري المصري وكأس عاصمة مصر من مصدر النتائج — النتيجة والقناة فوق، والجداول بتتحدث بعد كل جولة.</div>
       <button class="close-btn" onclick="closeSheet()">إغلاق</button>`;
    return;
  }
  try {
    const s = await fetchJSON(`https://site.api.espn.com/apis/site/v2/sports/soccer/${lg.espn}/summary?event=${m.id}`);
    let html = head;
    // events
    const events = (s.keyEvents || []).filter(e => e.scoringPlay || /card|substitution|goal/i.test((e.type && e.type.text) || ""));
    if (events.length) {
      html += `<h3>أحداث الماتش</h3>` + events.map(e => {
        const ath = (e.participants || []).map(p => p.athlete && (p.athlete.shortName || p.athlete.displayName)).filter(Boolean).join(" ← ");
        const typeAr = e.scoringPlay ? "هدف" : /yellow/i.test(e.type.text) ? "إنذار" : /red/i.test(e.type.text) ? "طرد" : /sub/i.test(e.type.text) ? "تبديل" : esc(e.type.text);
        const teamName = e.team && e.team.id ? (AR_NAMES[e.team.id] || "") : "";
        return `<div class="event-row"><span class="event-min">${esc((e.clock && e.clock.displayValue) || "")}</span><div class="event-body"><b>${typeAr}</b>${ath ? " · " + esc(ath) : ""}<small>${esc(teamName)}${e.text ? " — " + esc(e.text) : ""}</small></div></div>`;
      }).join("");
    } else if (m.scorers.home.length || m.scorers.away.length) {
      html += `<h3>الأهداف</h3><div class="card">${m.scorers.home.length ? `<b>${esc(hn)}:</b> ${m.scorers.home.map(esc).join("، ")}<br>` : ""}${m.scorers.away.length ? `<b>${esc(an)}:</b> ${m.scorers.away.map(esc).join("، ")}` : ""}</div>`;
    }
    // stats
    const teams = (s.boxscore && s.boxscore.teams) || [];
    if (teams.length === 2) {
      const hStats = {}, aStats = {};
      (teams[0].statistics || []).forEach(x => { hStats[x.name] = x.displayValue; });
      (teams[1].statistics || []).forEach(x => { aStats[x.name] = x.displayValue; });
      const keys = Object.keys(hStats).filter(k => statLabel(k) && aStats[k] !== undefined);
      if (keys.length) {
        html += `<h3>الإحصائيات</h3>` + keys.map(k => {
          const hv = parseFloat(hStats[k]) || 0, av = parseFloat(aStats[k]) || 0;
          const total = hv + av || 1;
          return `<div class="stat-row"><div class="stat-labels"><b>${esc(hStats[k])}</b><span>${statLabel(k)}</span><b>${esc(aStats[k])}</b></div>
            <div class="stat-bar"><div class="sb-h" style="width:${(hv / total) * 100}%"></div><div class="sb-a" style="width:${(av / total) * 100}%"></div></div></div>`;
        }).join("");
      }
    }
    // lineups
    const rosters = s.rosters || [];
    if (rosters.length === 2 && rosters.some(r => (r.roster || []).length)) {
      const col = (r, fallbackName) => {
        const players = r.roster || [];
        const starters = players.filter(p => p.starter);
        const bench = players.filter(p => !p.starter);
        const pname = p => (p.athlete && (p.athlete.shortName || p.athlete.displayName)) || "";
        const row = p => `<div class="player"><span class="jnum">${esc(p.jersey || "")}</span><span>${esc(pname(p))}</span><span class="pos">${esc((p.position && p.position.abbreviation) || "")}</span></div>`;
        return `<div class="lineup"><h4>${esc(fallbackName)} ${r.formation ? `<span class="formation">${esc(r.formation)}</span>` : ""}</h4>
          ${starters.map(row).join("")}${bench.length ? `<div class="bench-label">الاحتياطي</div>${bench.map(row).join("")}` : ""}</div>`;
      };
      const hRoster = rosters.find(r => String(r.team && r.team.id) === String(m.home.id)) || rosters[0];
      const aRoster = rosters.find(r => String(r.team && r.team.id) === String(m.away.id)) || rosters[1];
      html += `<h3>التشكيل</h3><div class="lineup-cols">${col(hRoster, hn)}${col(aRoster, an)}</div>`;
    }
    if (m.state === "pre" && !events.length) {
      html += `<div class="card empty">التشكيل والإحصائيات هيظهروا هنا قبل الماتش ما يبدأ.</div>`;
    }
    html += `<button class="close-btn" onclick="closeSheet()">إغلاق</button>`;
    sheetContent.innerHTML = html;
  } catch (e) {
    sheetContent.innerHTML = head + `<div class="error-note">معرفتش أجيب تفاصيل الماتش دلوقتي.</div><button class="close-btn" onclick="closeSheet()">إغلاق</button>`;
  }
}

/* ---------- navigation & init ---------- */
const RENDERERS = { home: renderHome, matches: renderMatches, standings: renderStandings, scorers: renderScorers, team: renderTeam };
function go(tab) {
  state.tab = tab;
  document.querySelectorAll("#tabbar button").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  clearTimeout(state.liveTimer);
  window.scrollTo(0, 0);
  RENDERERS[tab]();
}
document.querySelectorAll("#tabbar button").forEach(b => b.addEventListener("click", () => go(b.dataset.tab)));
document.getElementById("refreshBtn").addEventListener("click", async () => {
  const btn = document.getElementById("refreshBtn");
  btn.classList.add("spinning");
  state.matchesCache = {}; state.espnDayCache = {}; state.standingsCache = {}; state.leadersCache = {}; state.heroCache = null;
  await loadData();
  await RENDERERS[state.tab](true);
  btn.classList.remove("spinning");
  toast("اتحدثت البيانات");
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && (state.tab === "home" || state.tab === "matches")) {
    state.heroCache = null;
    delete state.matchesCache[state.date];
    RENDERERS[state.tab](true);
  }
});
(async function init() {
  applyTheme();
  await loadData();
  renderHome();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
