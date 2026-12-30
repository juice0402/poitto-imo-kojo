// ゲーム画面にかぶさる物の点検（ver 3.4・App Store のレビュー 12/30 から）
//   node tools/hud_look.mjs [--langs ja,en,de] [--file <index.html>]
// index.html の写しを作り（はしのよけ幅 safe-area を変えられる形にして、中の関数をのぞく口をつける）、Playwright で開いて、
//   フィーバーの札・お知らせ・レア芋の小窓・実績の小窓・めあての付箋・メニューのロゴ を、言語ごと・画面の大きさごとに
//   「いちばん長い字」で出して数える：画面の外・字が枠から出る／切れる・手でポイッする場所やベルトにかぶる・下のボタンや札どうしの重なり
// 画面：はば 360 のスマホ・iPhone SE・ノッチのある iPhone（たて・よこ）・iPad（たて・よこ）。見つけた数 0 にする（約10分）
// i18n_look.mjs は「字のはみ出し」を場面ごとに見る道具で、ここで見る「かぶさる物の場所」は見ていない（両方回す）
// 字：DotGothic16（npm の @fontsource/dotgothic16。なければ IMO_FONTS=<そのフォルダ>）／Playwright：IMO_PLAYWRIGHT=<パス> でも
import { createRequire } from 'module';
import fs from 'fs'; import os from 'os'; import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(import.meta.url);
const tryReq = ps => { for (const p of ps){ if (!p) continue; try { return req(p); } catch (e){} } return null; };
const pw = tryReq([process.env.IMO_PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright']);
if (!pw){ console.error('Playwright が見つからない（IMO_PLAYWRIGHT=<パス>）'); process.exit(2); }
const { chromium } = pw;
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const LANGS = arg('langs', 'ja,en,de,fr,es,pt-BR,ko,zh-Hans,zh-Hant').split(',');
const SRC = path.resolve(arg('file', path.join(ROOT, 'index.html'))), I18N = path.join(ROOT, 'src/i18n') + path.sep;
/* たしかめ用の写し：はしのよけ幅を CSS の変数にして、中の関数をのぞく口（window.__dbg）をつける。リポジトリには置かない */
const HOOK = "window.__dbg={G,KINDS,ACH,GOALS,startFever:l=>startFever(l),toast:(m,k)=>toast(m,k),t:(k,v)=>t(k,v),rare:(k,f)=>showRarePop(k,f),questShow:s=>questShow(s),questHide:()=>questHide(),setQuest:(a,b,c,p)=>setQuest(a,b,c,p),money:v=>money(v),fmt:v=>fmt(v),fitLine:(e,a,f)=>fitLine(e,a,f),fitFever:()=>fitFever(),fitAch:()=>fitAch(),get S(){return S},get A(){return A},set feverT(v){feverT=v}};\n";
let html = fs.readFileSync(SRC, 'utf8');
for (const [k, v] of [['top', '--sat'], ['bottom', '--sab'], ['left', '--sal'], ['right', '--sar']]) html = html.split(`env(safe-area-inset-${k},0px)`).join(`var(${v},0px)`);
const at = html.indexOf('function shotGo(){'); if (at < 0){ console.error('index.html に shotGo がない（のぞく口をつけられない）'); process.exit(2); }
const FILE = path.join(os.tmpdir(), `imo-hud-look-${process.pid}.html`); fs.writeFileSync(FILE, html.slice(0, at) + HOOK + html.slice(at));
// [名前, 幅, 高さ, 上, 下, 左, 右 のよけ幅]
const DEV = [
  ['iPhone SE', 375, 667, 20, 0, 0, 0], ['小さい Android', 360, 640, 0, 0, 0, 0], ['iPhone 16 Pro', 402, 874, 62, 34, 0, 0], ['iPad たて', 631, 908, 20, 0, 0, 0],
  ['iPhone よこ（ノッチ）', 874, 402, 0, 21, 62, 62], ['スマホ よこ', 844, 390, 0, 0, 0, 0], ['iPhone SE よこ', 667, 375, 0, 0, 0, 0], ['iPad よこ', 1180, 820, 24, 20, 0, 0],
];
let fontDir = process.env.IMO_FONTS || '', fontCss = '';
if (!fontDir){ for (const base of [process.cwd(), ROOT]){ try { fontDir = path.dirname(createRequire(path.join(base, 'x.js')).resolve('@fontsource/dotgothic16/package.json')); break; } catch (e){} } }
if (!fontDir || !fs.existsSync(fontDir)) console.error('DotGothic16 がない（npm i @fontsource/dotgothic16 か IMO_FONTS=<フォルダ>）→ 端末の字で数える（はばがちがうので、目安）');
else fontCss = ['japanese-400.css', 'latin-400.css', 'latin-ext-400.css'].map(f => fs.readFileSync(path.join(fontDir, f), 'utf8')).join('\n')
  .replace(/url\(\.\/files\//g, 'url(https://fonts.gstatic.com/f/').replace(/font-display: swap/g, 'font-display: block');
async function open(b, w, h, ins, q){
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'ja-JP', timezoneId: 'Asia/Tokyo' });
  const page = await ctx.newPage();
  if (fontCss) await page.route('**fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: fontCss }));
  if (fontCss) await page.route('**fonts.gstatic.com/f/**', r => r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(path.join(fontDir, 'files', path.basename(new URL(r.request().url()).pathname))) }));
  await page.addInitScript((ins) => {
    let s = 12345; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    window.APP_GAMECENTER = true; for (const f of ['APP_RANKING', 'APP_ACHIEVEMENTS', 'APP_REVIEW', 'APP_SCORE', 'APP_ACHIEVE']) window[f] = () => {};
    document.addEventListener('DOMContentLoaded', () => { const st = document.documentElement.style; ['--sat', '--sab', '--sal', '--sar'].forEach((k, i) => st.setProperty(k, ins[i] + 'px')); });
  }, ins);
  await page.goto('file://' + path.resolve(FILE) + q + '#shot=belt'); await page.waitForTimeout(1200);
  await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
  await page.evaluate(() => window.dispatchEvent(new Event('resize'))); await page.waitForTimeout(400);
  return { ctx, page };
}
const wl = s => [...s].reduce((a, c) => a + (c.codePointAt(0) > 0x2e7f ? 2 : 1), 0);
function extraFor(lang){
  const tab = { ...JSON.parse(fs.readFileSync(I18N + 'ja.json', 'utf8')), ...JSON.parse(fs.readFileSync(I18N + lang + '.json', 'utf8')) };
  const top = (re, n) => Object.keys(tab).filter(k => re.test(k)).sort((a, b) => wl(tab[b]) - wl(tab[a])).slice(0, n);
  const pairs = [];
  for (const pre of ['perk', 'upg']){
    const ids = Object.keys(tab).filter(k => new RegExp('^' + pre + '\\.[^.]+\\.desc$').test(k)).map(k => k.split('.')[1]).filter(i => tab[`${pre}.${i}.name`]);
    ids.sort((a, b) => wl(tab[`${pre}.${b}.name`] + tab[`${pre}.${b}.desc`]) - wl(tab[`${pre}.${a}.name`] + tab[`${pre}.${a}.desc`]));
    for (const i of ids.slice(0, 3)) pairs.push([tab[`${pre}.${i}.name`], tab[`${pre}.${i}.desc`]]);
  }
  const farmU = top(/^upg\.farm[^.]*\.name$/, 1)[0], farmN = top(/^farm\.[^.]+$/, 1)[0];
  return { bld: top(/^bld\.[^.]+\.name$/, 3).map(k => tab[k]), pairs, farm: [farmU ? tab[farmU] : '', farmN ? tab[farmN] : ''] };
}
/* ページの中で動かす点検 */
const RUN = async (extra) => {
  const d = window.__dbg, A = d.A, G = d.G, VW = innerWidth, VH = innerHeight, root = document.documentElement, wide = root.classList.contains('wide');
  const ix0 = G.ix0*A, ix1 = G.ix1*A, x0 = G.x0*A, gate = G.gateY*A, zone = G.zoneY*A;
  const $ = id => document.getElementById(id) || document.querySelector(id), R = e => e.getBoundingClientRect();
  const vis = e => { if (!e || e.hidden || e.closest('[hidden]')) return false; const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > .5 && R(e).width > 0; };
  const ov = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1.5;
  const bad = new Map(), info = { wide, A: +A.toFixed(2), n: {} };
  const add = (where, what, label) => { const k = where + '｜' + what; if (!bad.has(k)) bad.set(k, { where, what, n: 0, ex: [] }); const o = bad.get(k); o.n++; if (o.ex.length < 3) o.ex.push(String(label).replace(/\s+/g, ' ').slice(0, 90)); };
  const cnt = k => info.n[k] = (info.n[k] || 0) + 1;
  const raf = () => new Promise(r => requestAnimationFrame(() => r()));
  const box = q => `[${Math.round(q.left)},${Math.round(q.top)}-${Math.round(q.right)},${Math.round(q.bottom)}]`;
  const textCheck = (el, where, label) => {
    const rr = R(el);
    for (const e of [el, ...el.querySelectorAll('*')]){
      const own = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!own.length) continue;
      const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || e.hidden || e.closest('[hidden]')) continue;
      const rg = document.createRange(); let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
      for (const n of own){ rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > .5){ l = Math.min(l, q.left); r = Math.max(r, q.right); t = Math.min(t, q.top); b = Math.max(b, q.bottom); } }
      if (r < l) continue;
      if (l < -1 || r > VW + 1 || t < -1 || b > VH + 1) add(where, '字が画面の外', label);
      if (cs.position !== 'absolute' && (l < rr.left - 1 || r > rr.right + 1 || t < rr.top - 3 || b > rr.bottom + 3)) add(where, '字が枠から出る', label);
      if (cs.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1) add(where, '字が切れる', label + ` (${e.scrollWidth}>${e.clientWidth})`);
      if (parseFloat(cs.fontSize) < 10) add(where, '字が10pxより小さい', label);
    }
  };
  const boxCheck = (el, where, label, o = {}) => {
    const q = R(el);
    if (q.left < (o.leftOk ?? -1) || q.right > VW + (o.rightOk ?? 1) || q.top < -1 || q.bottom > VH + 1) add(where, '画面の外', label + ' ' + box(q));
    if (!o.handOk && q.right > ix0 + 1 && q.left < ix1 - 1 && q.top < zone - 1) add(where, '手でポイッする場所にかぶる', label + ' ' + box(q) + ` 線 ${Math.round(zone)}`);
    if (o.noBelt && q.right > ix0 + 1 && q.left < ix1 - 1 && q.top < gate - 1) add(where, 'ベルトにかぶる', label + ' ' + box(q) + ` 出口 ${Math.round(gate)}`);
    if (o.side && wide && q.right > x0 + 1) add(where, 'よこ画面でベルトのレールにかかる', label + ' ' + box(q) + ` レール ${Math.round(x0)}`);
    for (const id of o.others || []){ const e = $(id); if (e && e !== el && vis(e) && ov(q, R(e))) add(where, id + ' にかさなる', label + ' ' + box(q) + ' と ' + box(R(e))); }
  };
  const K = d.KINDS, rares = Object.keys(K).filter(k => K[k].cat === 'rare'), wl = s => [...s].reduce((a, c) => a + (c.codePointAt(0) > 0x2e7f ? 2 : 1), 0);
  const byLen = rares.slice().sort((a, b) => wl(K[b].name) - wl(K[a].name)), big = d.money(9.999e67);

  /* A. フィーバーの札（4つの段 × 倍率 × 秒） */
  d.S.stats.fevers = 0;
  const tag = $('fever'); let tagW = 0, tagFs = 99; const fitFv = () => { try { d.fitFever(); } catch (e){} };
  for (const star of [4, 5, 6, 7]){
    d.startFever(star); await raf();
    if (!vis(tag)) add('フィーバーの札', '出ていない', '★' + star);
    for (const m of ['5', '7', '10', '14', '100', '1000']) for (const s of ['50', '20', '9']){
      $('feverM').textContent = m; $('feverT').textContent = s; fitFv(); tagFs = Math.min(tagFs, parseFloat(getComputedStyle(tag).fontSize)); const q = R(tag), lab = `★${star} ×${m} ${s}`; tagW = Math.max(tagW, q.right); cnt('札');
      if (q.right > ix0 + .5) add('フィーバーの札', 'ベルトの中にかかる', lab + ` 右はし ${q.right.toFixed(1)} > ベルト ${ix0.toFixed(1)}`);
      textCheck(tag, 'フィーバーの札', lab); boxCheck(tag, 'フィーバーの札', lab, { leftOk: -30, others: ['wallet', 'rankBtn', 'achBtn', 'menuBtn', 'questTab'] });
    }
  }
  info.tagRight = +tagW.toFixed(1); info.tagFont = tagFs; info.ix0 = +ix0.toFixed(1); info.dock = box(R($('zukanBtn'))) + box(R($('shopBtn'))); info.gate = Math.round(gate);
  $('feverM').textContent = '1000'; $('feverT').textContent = '50'; d.feverT = 50; fitFv();

  /* B. お知らせ（ベルトの画面）：フィーバーの札を出したまま */
  const T = (k, v) => d.t(k, v);
  const msgs = [
    ['rareLost', T('toast.rareLost', { k: K[byLen[0]].name })], ['rareLost', T('toast.rareLost', { k: K[byLen[1]].name })],
    ['rush', T('toast.rush')], ['rush', T('toast.rush').split('\n')[0]], ['rushEnd', T('toast.rushEnd', { n: 99 }) + '\n' + T('toast.rushBonus', { m: big })],
    ['canPres', T('toast.canPres')], ['welcome', T('toast.welcome')], ['reset', T('toast.reset')], ['short', T('toast.short', { m: big })],
    ['seedShort', T('toast.seedShort', { n: 9999 })], ['kiseki', T('toast.kiseki', { n: 99 })], ['pres', T('toast.pres', { n: d.fmt(1.23e12) })],
    ...['part', 'air', 'hatake', 'robo'].map(i => ['first', T('toast.first.' + i)]), ...extra.bld.map(b => ['first', T('toast.first', { b })]),
    ...extra.pairs.map(([u, dd]) => ['upg', T('toast.upg', { u, d: dd })]), ['farm', T('toast.farm', { u: extra.farm[0], farm: extra.farm[1] })],
    ...[0, 1, 2, 3].map(i => ['fever', T('fever.' + i) + '\n' + T('toast.fever', { s: 50, m: 1000 })]), ...[0, 1, 2, 3].map(i => ['fever', T('fever.' + i)]),
  ];
  const toastEl = $('toast'); let maxLines = 0, maxH = 0, tallest = '';
  d.rare(byLen[0], true);
  for (const [k, m] of msgs){
    d.toast(m, 'gold'); const q = R(toastEl), lh = parseFloat(getComputedStyle(toastEl).lineHeight) || 20, lines = Math.round((q.height - 12)/lh); cnt('お知らせ');
    if (q.height > maxH){ maxH = q.height; maxLines = lines; tallest = k + '：' + m.replace(/\n/g, ' / ').slice(0, 60); }
    textCheck(toastEl, 'お知らせ', k + '：' + m); boxCheck(toastEl, 'お知らせ', k + '：' + m, { side: true, others: ['zukanBtn', 'shopBtn', 'rarePop', 'fever', 'wallet', 'questTab'] });
  }
  info.toastLines = maxLines; info.toastTallest = tallest;

  /* C. レア芋の小窓（ぜんぶのレア芋 × NEW／数）：いちばん長いお知らせと、フィーバーの札を出したまま */
  d.toast(msgs.slice().sort((a, b) => wl(b[1]) - wl(a[1]))[0][1], 'gold');
  const rp = $('rarePop'), nm = $('rpName'); let rpFs = 99;
  for (const k of rares) for (const first of [true, false]){
    if (!first) d.S.found[k] = K[k].star >= 6 ? 999 : K[k].star >= 4 ? 9999 : 99999; d.rare(k, first); cnt('レア芋の小窓');
    const lab = (first ? 'NEW ' : '× ') + K[k].name; rpFs = Math.min(rpFs, parseFloat(getComputedStyle(nm).fontSize));
    if (!vis(rp)){ add('レア芋の小窓', '出ていない', lab); continue; }
    textCheck(rp, 'レア芋の小窓', lab); boxCheck(rp, 'レア芋の小窓', lab, { noBelt: true, others: ['zukanBtn', 'shopBtn', 'toast', 'fever'] });
    if (nm.scrollWidth > nm.clientWidth + 1) add('レア芋の小窓', '名前が入りきらない', lab + ` (${nm.scrollWidth}>${nm.clientWidth})`);
    if (nm.scrollHeight > nm.clientHeight + 2) add('レア芋の小窓', '名前が切れる（たて）', lab + ` (${nm.scrollHeight}>${nm.clientHeight})`);
    if (rp.classList.contains('wrap2')) cnt('小窓の2行'); if (/^★\d/.test($('rpStar').textContent)) cnt('★を数字に');
    if (first){ const rg = document.createRange(); rg.selectNodeContents(nm); if (ov(R($('rpNew')), rg.getBoundingClientRect())) add('レア芋の小窓', 'NEW が名前にかさなる', lab); }
    if (first) for (const o of ['zukanBtn', 'shopBtn']) if (ov(R($('rpNew')), R($(o)))) add('レア芋の小窓', 'NEW が下のボタンにかさなる', lab + ' ' + box(R($('rpNew'))) + ' と ' + box(R($(o))));
  }
  info.rpMinFont = rpFs;
  rp.classList.remove('show'); toastEl.classList.remove('show');

  /* D. 実績の小窓（ぜんぶの実績の名前）：フィーバーの札を出したまま */
  const ap = $('achPop'), an = $('achPopName'); let achFs = 99, achH = 0; ap.classList.add('show');
  for (const n of [...d.ACH.map(a => a.name), T('ach.many', { n: 12 }), T('ach.many', { n: 242 })]){
    an.textContent = n; try { d.fitAch(); } catch (e){ d.fitLine(an, [14, 12]); } cnt('実績の小窓'); achFs = Math.min(achFs, parseFloat(getComputedStyle(an).fontSize)); achH = Math.max(achH, R(ap).height);
    textCheck(ap, '実績の小窓', n); boxCheck(ap, '実績の小窓', n, { side: true, others: ['zukanBtn', 'shopBtn', 'fever', 'wallet', 'questTab'] });
  }
  ap.classList.remove('show'); info.achFont = achFs; info.achH = Math.round(achH);

  /* E. めあての付箋（ぜんぶのめあて）：しまった形・ひらいた形・達成の形 */
  const near = n => n < 1e6 ? Math.max(0, n - 1) : n*0.9999; const qn = $('questTab'), head = qn.querySelector('.qhead'); d.questHide(); let qLeft = 1e9;
  for (let i = 0; i < d.GOALS.length; i++){
    const g = d.GOALS[i]; d.setQuest(g.t, `${d.fmt(near(g.n))}/${d.fmt(g.n)}`, '+' + d.money(g.r), 50); cnt('付箋');
    const q = R(qn); qLeft = Math.min(qLeft, q.left);
    if (q.left < ix1 - 1) add('めあての付箋（しまった形）', 'ベルトの中にかかる', `めあて ${i} 左はし ${q.left.toFixed(1)} < ベルト ${ix1.toFixed(1)}`);
    if (head){ const hq = R(head), rg = document.createRange(); rg.selectNodeContents(head); const tq = rg.getBoundingClientRect(); if (tq.right > VW + 1 || tq.left < hq.left - 1) add('めあての付箋（しまった形）', '字が切れる', `めあて ${i}`); }
    for (const o of ['fever', 'menuBtn', 'achBtn', 'rankBtn']){ const e = $(o); if (e && vis(e) && ov(q, R(e))) add('めあての付箋（しまった形）', o + ' にかさなる', `めあて ${i}`); }
  }
  info.questLeft = +qLeft.toFixed(1); info.ix1 = +ix1.toFixed(1);
  d.questShow(600);
  for (let i = 0; i < d.GOALS.length; i++) for (const done of [false, true]){
    const g = d.GOALS[i]; d.setQuest(g.t, done ? T('quest.done') : `${d.fmt(near(g.n))}/${d.fmt(g.n)}`, '+' + d.money(g.r), done ? 100 : 50); cnt('付箋');
    const lab = `めあて ${i}${done ? '（達成）' : ''}：${g.t}`;
    textCheck(qn, 'めあての付箋（ひらいた形）', lab); boxCheck(qn, 'めあての付箋（ひらいた形）', lab, { handOk: true, rightOk: 30, others: ['menuBtn', 'achBtn', 'rankBtn', 'wallet', 'fever'] });
  }
  d.questHide(); d.feverT = 0.01; await raf(); await raf();

  /* F. メニューのロゴ */
  $('menuBtn').click(); await raf(); await raf();
  const logo = document.querySelector('.kobo-logo svg'), close = $('menuClose'), panel = document.querySelector('#menuModal .mpanel'), sc = document.querySelector('#menuModal .mscroll');
  if (!logo || !vis(logo)) add('メニューのロゴ', '出ていない', '');
  else {
    const q = R(logo), pq = R(panel); info.logo = box(q); info.close = box(R(close)); info.menuScroll = sc ? sc.clientHeight : -1; cnt('メニュー');
    if (q.left < pq.left - 1 || q.right > pq.right + 1 || q.top < pq.top - 1 || q.bottom > pq.bottom + 1) add('メニューのロゴ', '窓から出る', box(q) + ' 窓 ' + box(pq));
    if (q.left < -1 || q.right > VW + 1 || q.top < -1 || q.bottom > VH + 1) add('メニューのロゴ', '画面の外', box(q));
    const sq = sc ? R(sc) : null, clip = e => { const r = R(e); if (!sq || !sc.contains(e)) return r; return { left: Math.max(r.left, sq.left), right: Math.min(r.right, sq.right), top: Math.max(r.top, sq.top), bottom: Math.min(r.bottom, sq.bottom) }; };
    for (const e of panel.querySelectorAll('button,.mrow,select,h2')){ const er = clip(e); if (vis(e) && er.bottom > er.top && ov(q, er)) add('メニューのロゴ', 'ほかの物にかさなる', (e.id || e.className) + ' ' + box(er) + ' ロゴ ' + box(q)); }
    if (sq && ov(q, sq)) add('メニューのロゴ', '項目の欄にかさなる', box(sq) + ' ロゴ ' + box(q));
    const cq = R(close); if (cq.bottom > VH + 1 || cq.top < -1 || cq.left < -1 || cq.right > VW + 1) add('メニュー', '「とじる」が画面の外', box(cq));
    if (sc && sc.clientHeight < 60) add('メニュー', '項目の欄が低い', sc.clientHeight + 'px');
  }
  close.click(); await raf();

  /* G. お知らせ（工場の引き出しを開いているとき） */
  $('shopBtn').click(); await raf(); await raf();
  for (const [k, m] of msgs){
    if (!/^(short|first|upg|farm|kiseki|seedShort|pres)$/.test(k)) continue;
    d.toast(m, 'gold'); cnt('お知らせ（引き出し）'); if (!toastEl.classList.contains('dr')){ add('お知らせ（引き出し）', '引き出しの形になっていない', k); break; }
    textCheck(toastEl, 'お知らせ（引き出し）', k + '：' + m); boxCheck(toastEl, 'お知らせ（引き出し）', k + '：' + m, { handOk: true });
  }
  return { bad: [...bad.values()], info };
};
const b = await chromium.launch(); let total = 0;
for (const lang of LANGS){
  const extra = extraFor(lang);
  for (const [name, w, h, ...ins] of DEV){
    const { ctx, page } = await open(b, w, h, ins, '?lang=' + lang);
    let r; try { r = await page.evaluate(RUN, extra); } catch (e){ r = { bad: [{ where: '道具', what: 'エラー', n: 1, ex: [String(e).slice(0, 200)] }], info: {} }; }
    const n = r.bad.reduce((a, o) => a + o.n, 0); total += n;
    console.log(`${n ? 'NG' : 'OK'} ${lang}・${name}｜札の右 ${r.info.tagRight}/${r.info.ix0}・付箋の左 ${r.info.questLeft}/${r.info.ix1}・お知らせ ${r.info.toastLines}行・札の字 ${r.info.tagFont}px・小窓の字 ${r.info.rpMinFont}px（2行 ${r.info.n['小窓の2行'] || 0}・★数字 ${r.info.n['★を数字に'] || 0}）・実績の字 ${r.info.achFont}px 高さ ${r.info.achH}・下のボタン ${r.info.dock}・出口 ${r.info.gate}・ロゴ ${r.info.logo}・項目の欄 ${r.info.menuScroll}px・とじる ${r.info.close}${r.info.wide ? '・よこの形' : ''}`);
    for (const o of r.bad) console.log(`   ${o.where}：${o.what} ×${o.n}  例）${o.ex.join(' ／ ')}`);
    await ctx.close();
  }
}
console.log(`見つけた数：${total}（${LANGS.length}言語 × ${DEV.length}つの大きさ）`);
await b.close(); fs.unlinkSync(FILE);
process.exit(total ? 1 : 0);
