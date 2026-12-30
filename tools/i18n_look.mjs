// 言語ごとの見た目の点検（ver 3.4・issue #16）
//   node tools/i18n_look.mjs [--langs en,de] [--sizes 360x640,844x390] [--fonts dot,off] [--states belt,shop] [--jobs 6] [--shots <フォルダ>] [--list]
// index.html を Playwright で開き（?lang=…#shot=… とセーブの「試験値」）、時計を止めて、見えている字の
//   はみ出し（画面・枠の外）・「…」・行の数で切れる・1行のはずの所が2行・となりとのかさなり・10px より小さい字
// と、ベルトの上の字（キャンバス）が画面の外に出ていないかを数える。ja も同じに回し、ja にもある形はのぞく。
// 字：dot＝DotGothic16 を差しこむ（npm の @fontsource/dotgothic16。なければ IMO_FONTS=<そのフォルダ>）／off＝外の字を止める（アプリのオフライン）
// Playwright：require('playwright') か /opt/npm-tools/node_modules/playwright（IMO_PLAYWRIGHT=<パス> でも）
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(import.meta.url);
const tryReq = ps => { for (const p of ps) { if (!p) continue; try { return req(p); } catch (e) {} } return null; };
const pw = tryReq([process.env.IMO_PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright']);
if (!pw) { console.error('Playwright が見つからない（IMO_PLAYWRIGHT=<パス>）'); process.exit(2); }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const LANGS_ALL = ['en', 'de', 'fr', 'es', 'pt-BR', 'ko', 'zh-Hans', 'zh-Hant'];
const LANGS = arg('langs', LANGS_ALL.join(',')).split(',').filter(l => l !== 'ja');
const SIZES = arg('sizes', '360x640,390x844,631x900,844x390,820x1180').split(',').map(s => s.split('x').map(Number));
let FONTS = arg('fonts', 'dot,off').split(',');
const JOBS = +arg('jobs', 4);
const SHOTS = arg('shots', '');
const FILE = path.resolve(arg('file', path.join(ROOT, 'index.html')));

/* DotGothic16 */
let fontDir = process.env.IMO_FONTS || '';
if (!fontDir) { for (const base of [process.cwd(), ROOT]) { try { fontDir = path.dirname(createRequire(path.join(base, 'x.js')).resolve('@fontsource/dotgothic16/package.json')); break; } catch (e) {} } }
let fontCss = '';
if (FONTS.includes('dot')) {
  if (!fontDir || !fs.existsSync(fontDir)) { console.error('DotGothic16 がない（npm i @fontsource/dotgothic16 か IMO_FONTS=<フォルダ>）→ dot はとばす'); FONTS = FONTS.filter(f => f !== 'dot'); }
  else fontCss = ['japanese-400.css', 'latin-400.css', 'latin-ext-400.css'].map(f => fs.readFileSync(path.join(fontDir, f), 'utf8')).join('\n')
    .replace(/url\(\.\/files\//g, 'url(https://fonts.gstatic.com/f/').replace(/font-display: swap/g, 'font-display: block');
}

/* セーブの「試験値」（codex-irai #26 の報告と同じ形）。id はことばの表から */
const JA = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/i18n/ja.json'), 'utf8'));
const ids = re => [...new Set(Object.keys(JA).filter(k => re.test(k)).map(k => k.split('.')[1]))];
const all = (list, v) => Object.fromEntries(list.map(k => [k, v]));
const BLDS = ids(/^bld\.[^.]+\.name$/), KINDS = ids(/^kind\.[^.]+\.name$/), PERKS = ids(/^perk\.[^.]+\.name$/);
const base = { sound: false, bgm: false, seenHelp: true, presNotified: true, tut: 7, lastSeen: 0 };
const SAVES = {
  full: { ...base, bld: all(BLDS, 100), found: all(KINDS, 5), perk: all(PERKS, 1), seeds: 12345, kiseki: 12, coins: 1.23e100, prestiges: 3, stats: { earned: 1.23e100, earnedRun: 1e32, shipped: 1e9 }, buy: 100 },
  big: { ...base, goal: 45, coins: 9.999e67, stats: { earned: 9.999e67, earnedRun: 9.999e67 } },
  big2: { ...base, goal: 45, coins: 1.23e100, bld: all(BLDS, 100), stats: { earned: 1.23e100, earnedRun: 1.23e100 } },
  seeds: { ...base, seeds: 12345, kiseki: 12, stats: { earned: 1e12, earnedRun: 1e12 } },
  pres: { ...base, stats: { earned: 1e12, earnedRun: 1e12 } },
  notice: { ...base, coins: 1000, goal: 1, tut: 3, stats: { shipped: 100 } },
  away: { ...base, bld: { part: 1 }, lastSeen: 'AWAY' },
  fresh: { sound: false, bgm: false },
};
const T_START = new Date('2026-06-10T12:00:00+09:00').getTime();
const SF = '#shopTabs button[data-t=s]', ACHB = '#achBtn';
/* [名前, hash, セーブ, クリック] */
const STATES = [
  ['belt', '#shot=belt', null, []],
  ['fever', '#shot=fever', null, []],
  ['quest', '#shot=belt', null, ['#questTab']],
  ['zukan', '#shot=zukan', null, []],
  ['zukan2', '#shot=zukan', null, ['#zkTabs button[data-c=good]']],
  ['zukan3', '#shot=zukan', null, ['#zkTabs button[data-c=bad]']],
  ['card', '#shot=card:niko', null, []],
  ['card2', '#shot=card:wataame', null, []],
  ['card3', '#shot=card:hikoushi', null, []],
  ['shop', '#shot=shop', null, []],
  ['shop2', '#shot=shop', null, [SF]],
  ['upg', '#shot=shop', null, ['#upgGrid .ucell']],
  ['ach', '#shot=belt', null, [ACHB]],
  ['ach2', '#shot=belt', null, [ACHB, '#achTabs button[data-a=got]']],
  ['ach3', '#shot=belt', null, [ACHB, '#achTabs button[data-a=all]']],
  ['menu', '#shot=belt', null, ['#menuBtn']],
  ['help', '#shot=belt', null, ['#menuBtn', '#helpOpen']],
  ['fx', '#shot=fx', null, []],
  ['title', '', 'fresh', []],
  ['start', '', 'fresh', ['#title']],
  ['fullshop', '', 'full', ['#title', '#shopBtn']],
  ['fullseed', '', 'full', ['#title', '#shopBtn', SF]],
  ['fullzukan', '', 'full', ['#title', '#zukanBtn']],
  ['fullach', '', 'full', ['#title', ACHB, '#achTabs button[data-a=got]']],
  ['big', '', 'big', ['#title', '#questTab']],
  ['big2', '', 'big2', ['#title', '#questTab']],
  ['big2shop', '', 'big2', ['#title', '#shopBtn']],
  ['seeds', '', 'seeds', ['#title', '#shopBtn', SF]],
  ['pres', '', 'pres', ['#title', '#shopBtn', SF, '#presBox button']],
  ['notice', '', 'notice', ['#title']],
  ['away', '', 'away', ['#title']],
  /* アプリのまね（Game Center にログインした形）：ランキングのボタン・実績の窓の「Game Center の実績」 */
  /* #shot= の間は Game Center のボタンは出ない（gcOn）ので、ふつうに始めた形で見る（12/21・codex-irai #27-1：前は出ていないボタンを見ていた）。
     gcLate＝実績の窓を開いたあとでログインした形 */
  ['achgc', '', 'full', ['#title', ACHB], { gc: true, need: '#gcAchBtn' }],
  ['achgc2', '', 'notice', ['#title', ACHB], { gcLate: true, need: '#gcAchBtn' }],
  ['gcbig', '', 'big2', ['#title'], { gc: true }],
];
const ONLY = arg('states', '') ? arg('states', '').split(',') : null;
if (process.argv.includes('--list')) { console.log(STATES.map(s => s[0]).join(' ')); process.exit(0); }

/* ページの中で：見えている字をしらべる */
const SCAN = async () => {
  const bad = new Map(), VW = innerWidth, VH = innerHeight;
  const nm = e => e.id ? '#' + e.id : '.' + (String(e.className).split(' ')[0] || e.tagName.toLowerCase());
  const path = e => nm(e) + '<' + nm(e.parentElement);
  /* 1行のはずの字（ボタン・タブ・見出し・.fit など）。行の数をきめた説明（line-clamp）は2行より多くてよい */
  const one = e => { const s = getComputedStyle(e); if (s.webkitLineClamp && s.webkitLineClamp !== 'none') return false;
    if (e.matches('.fit') && s.whiteSpace !== 'nowrap') return false;
    if (e.matches('.achpop b') && s.whiteSpace !== 'nowrap') return false;   /* よこ画面の実績の小窓は、名前を折り返す（ver 3.4） */
    return e.matches('button,h1,h2,h3,.fit,.dl,.rpt b,.achpop b,#qText,#qProg,#qRew,.zs,#coins,.rate,.mrow b,.logo span,.tap,.tabs button *,#cardName') || (e.parentElement && e.parentElement.matches('.tabs button,.mrow,.two button,button.big,.dh h2')); };
  const add = (e, txt, why) => { const k = path(e) + ' 「' + txt.replace(/\s+/g, ' ').slice(0, 40) + '」 ' + why.join('・'); if (!bad.has(k)) bad.set(k, { sel: path(e), why: why.map(w => w.replace(/\(.*$/, '')) }); };
  const scan = () => {
    for (const e of document.body.querySelectorAll('*')) {
      const own = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
      if (!own.length) continue;
      const br = e.getBoundingClientRect(); if (!br.width || br.bottom < 0 || br.top > VH || br.right < 0 || br.left > VW) continue;
      if (/Badge$|New$|^rpNew$/.test(e.id) || e.closest('#title[hidden]') || e.closest('.qnote:not(.open) .qbody')) continue;
      const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) continue;
      let op = e; let hiddenUp = false; while (op && op !== document.body) { const os = getComputedStyle(op); if (+os.opacity === 0 || os.visibility === 'hidden') { hiddenUp = true; break; } op = op.parentElement; } if (hiddenUp) continue;
      const rg = document.createRange(), rects = [];
      for (const n of own) { rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > .5) rects.push(q); }
      if (!rects.length) continue;
      const tr = { l: Math.min(...rects.map(q => q.left)), r: Math.max(...rects.map(q => q.right)), t: Math.min(...rects.map(q => q.top)), b: Math.max(...rects.map(q => q.bottom)) };
      const cx = (tr.l + tr.r) / 2, cy = (tr.t + tr.b) / 2;
      if (cy < 0 || cy > VH) continue;
      if (cx < 0 || cx > VW) { if (!(tr.r > 0 && tr.l < VW)) continue; }
      const top = document.elementFromPoint(Math.min(VW - 1, Math.max(0, cx)), Math.min(VH - 1, Math.max(0, cy)));
      if (!top || !(top === e || e.contains(top) || top.contains(e))) continue;
      const txt = own.map(n => n.textContent.trim()).join(' '), fsz = parseFloat(s.fontSize);
      const tops = [...new Set(rects.map(q => Math.round(q.top)))].sort((a, b) => a - b), lines = [];
      for (const y of tops) if (!lines.length || y - lines[lines.length - 1] > fsz * .6) lines.push(y);
      const why = [];
      if (tr.l < -1 || tr.r > VW + 1) why.push('画面の横の外');
      /* 「…」は 1px より小さい差でも出る（scrollWidth は整数にまるまる）ので、字のはば（小数）と欄の中のはばもくらべる（12/21・#27-2） */
      if (s.textOverflow === 'ellipsis' && s.overflowX !== 'visible' && !(e.scrollWidth > e.clientWidth + 1)) {
        const rg2 = document.createRange(); rg2.selectNodeContents(e); const tw = rg2.getBoundingClientRect().width;
        const cw = e.getBoundingClientRect().width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth);
        if (tw > cw + .05) why.push('…で切れる(字 ' + tw.toFixed(1) + '>欄 ' + cw.toFixed(1) + ')');
      }
      if (e.scrollWidth > e.clientWidth + 1 && s.overflowX !== 'visible') why.push(s.textOverflow === 'ellipsis' ? '…で切れる(' + e.scrollWidth + '>' + e.clientWidth + ')' : '横が切れる(' + e.scrollWidth + '>' + e.clientWidth + ')');
      if (e.scrollHeight > e.clientHeight + 2 && s.overflowY === 'hidden') why.push((s.webkitLineClamp && s.webkitLineClamp !== 'none' ? '行の数で切れる' : '縦が切れる') + '(' + e.scrollHeight + '>' + e.clientHeight + ')');
      for (let p = e.parentElement, k = 0; p && p !== document.body && k < 5; p = p.parentElement, k++) {
        const ps = getComputedStyle(p), pr = p.getBoundingClientRect();
        const boxed = ps.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(ps.borderTopWidth) > 0 || ps.overflow !== 'visible' || ps.backgroundImage !== 'none' || p.classList.contains('pix');
        if (!boxed) continue;
        if (/(auto|scroll)/.test(ps.overflowY)) break;
        if (tr.l < pr.left - 1 || tr.r > pr.right + 1) why.push('枠の横から出る(' + nm(p) + ')');
        if (tr.t < pr.top - 3 || tr.b > pr.bottom + 3) why.push('枠の縦から出る(' + nm(p) + ')');
        break;
      }
      if (lines.length >= 2 && one(e)) why.push('1行のはずが' + lines.length + '行');
      if (lines.length >= 2) { const ly = lines[lines.length - 1], lw = rects.filter(q => Math.abs(q.top - ly) < fsz * .6).reduce((a, q) => a + q.width, 0); if (lw < fsz * 1.3 && !/^[\d\s.,+%/×-]+$/.test(txt)) why.push('最後の行が1〜2字'); }
      if (fsz < 10) why.push('字が10pxより小さい');
      for (const sib of e.parentElement.children) {
        if (sib === e || sib.contains(e) || e.contains(sib) || /Badge$|New$/.test(sib.id)) continue;
        const ss = getComputedStyle(sib); if (ss.display === 'none' || ss.visibility === 'hidden' || ss.position === 'absolute' || s.position === 'absolute') continue;
        const so = [...sib.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!so.length) continue;
        const r2 = document.createRange(); r2.selectNodeContents(so[0]); const q = r2.getBoundingClientRect(); if (!q.width) continue;
        if (Math.min(tr.r, q.right) - Math.max(tr.l, q.left) > 2 && Math.min(tr.b, q.bottom) - Math.max(tr.t, q.top) > Math.max(3, Math.min(tr.b - tr.t, q.height) * .4)) why.push('となりの字にかさなる(' + nm(sib) + ')'); /* 行の間がせまい字の上下のすきま（字の箱）は数えない */
      }
      if (why.length) add(e, txt, why);
    }
    /* お知らせどうしのかさなり（めあての付箋・雇用の案内・実績・レアの小窓・上のお知らせ） */
    const vis = ['#shopTip', '#achPop.show', '#rarePop.show', '#toast.show'].map(q => document.querySelector(q)).filter(e => e && !e.hidden && getComputedStyle(e).display !== 'none');
    for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
      const a = vis[i].getBoundingClientRect(), b = vis[j].getBoundingClientRect();
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) { const k = nm(vis[i]) + ' と ' + nm(vis[j]) + ' がかさなる'; if (!bad.has(k)) bad.set(k, { sel: nm(vis[i]) + '+' + nm(vis[j]), why: ['お知らせのかさなり'] }); }
    }
    /* ベルトの上の字（キャンバス） */
    for (const [s, q] of Object.entries(window.__imoText || {})) {
      const why = []; if (q.l < -1 || q.r > q.W + 1) why.push('キャンバスの字が画面の外'); if (q.fs < 10) why.push('字が10pxより小さい');
      if (why.length) { const k = 'canvas 「' + s.slice(0, 40) + '」 ' + why.join('・') + ` (${Math.round(q.l)}〜${Math.round(q.r)}/${q.W})`; bad.set(k, { sel: 'canvas', why }); }
    }
  };
  scan();
  const scs = [...document.querySelectorAll('*')].filter(e => { const s = getComputedStyle(e); if (!/(auto|scroll)/.test(s.overflowY) || e.scrollHeight <= e.clientHeight + 4) return false; const r = e.getBoundingClientRect(); if (r.width < 50 || r.height < 30) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (e === t || e.contains(t)); });
  for (const sc of scs) { let g = 0; while (sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2 && g++ < 120) { sc.scrollTop += Math.max(40, sc.clientHeight * .85); await new Promise(r => setTimeout(r, 0)); scan(); } sc.scrollTop = 0; }
  /* 横画面などで、スクロールの箱が1件ぶんも見えないとき */
  for (const id of ['achList', 'zkGrid', 'bldList']) { const e = document.getElementById(id); if (!e || !e.offsetParent) continue; const r = e.getBoundingClientRect(), row = e.firstElementChild; if (row && r.height + 1 < Math.min(row.getBoundingClientRect().height, 60)) bad.set('#' + id + ' の高さが1件ぶんより小さい(' + Math.round(r.height) + ')', { sel: '#' + id, why: ['一覧が低い'] }); }
  /* ボタンが画面の外（カードの「つづける」など） */
  for (const b of document.querySelectorAll('.modal:not([hidden]) button.big')) { const r = b.getBoundingClientRect(); if (r.height && (r.bottom > VH + 1 || r.top < -1)) bad.set(nm(b) + ' ボタンが画面の外', { sel: nm(b), why: ['ボタンが画面の外'] }); }
  return [...bad.entries()];
};

/* キャンバスの字を記録（#cv の fillText だけ。center そろえ・ふちどりの太さもいれる） */
const HOOK = () => {
  const P = CanvasRenderingContext2D.prototype, f0 = P.fillText;
  window.__imoText = {};
  P.fillText = function (s, x, y, mw) {
    try {
      if (this.canvas && this.canvas.id === 'cv') {
        const m = this.getTransform(), w = this.measureText(s).width * m.a, X = m.a * x + m.e, lw = this.lineWidth * m.a / 2;
        const W = this.canvas.clientWidth, al = this.textAlign, l = al === 'center' ? X - w / 2 : al === 'right' || al === 'end' ? X - w : X;
        window.__imoText[s] = { l: l - lw, r: l + w + lw, W, fs: parseFloat(this.font) * m.a };
      }
    } catch (e) {}
    return f0.call(this, s, x, y, mw);
  };
};

const browser = await pw.chromium.launch();
async function run(lang, [VW, VH], font, st) {
  const [name, hash, saveK, clicks, opt = {}] = st;
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1, locale: 'ja-JP', timezoneId: 'Asia/Tokyo' });
  const page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  if (font === 'dot') {
    await page.route('**fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: fontCss }));
    await page.route('**fonts.gstatic.com/f/**', r => r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(path.join(fontDir, 'files', path.basename(new URL(r.request().url()).pathname))) }));
  } else await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.clock.install({ time: new Date(T_START) });
  await page.addInitScript(() => { let s = 12345; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; });
  await page.addInitScript(HOOK);
  if (opt.gc) await page.addInitScript(() => { window.APP_GAMECENTER = true; for (const f of ['APP_RANKING', 'APP_ACHIEVEMENTS', 'APP_REVIEW', 'APP_SCORE', 'APP_ACHIEVE']) window[f] = () => {}; });
  if (saveK) {
    const sv = JSON.parse(JSON.stringify(SAVES[saveK])); if (sv.lastSeen === 'AWAY') sv.lastSeen = T_START - 2 * 3600e3;
    await page.addInitScript(v => { if (!sessionStorage.getItem('imoT')) { sessionStorage.setItem('imoT', '1'); localStorage.setItem('imo-v2', v); } }, JSON.stringify(sv));
  }
  await page.goto('file://' + FILE + '?lang=' + lang + hash);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.runFor(1500);
  for (const c of clicks) {
    /* ふつうに押せないとき（動きの途中など）は DOM の click で */
    await page.locator(c).first().click({ force: true, timeout: 2500 }).catch(async () => { const ok = await page.evaluate(q => { const e = document.querySelector(q); if (e) e.click(); return !!e; }, c); if (!ok) errs.push('クリックできない ' + c); });
    await page.clock.runFor(900);
  }
  if (opt.gcLate) { await page.evaluate(() => { window.APP_GAMECENTER = true; for (const f of ['APP_RANKING', 'APP_ACHIEVEMENTS', 'APP_REVIEW', 'APP_SCORE', 'APP_ACHIEVE']) window[f] = () => {}; window.dispatchEvent(new Event('app-gamecenter')); }); await page.clock.runFor(300); }
  /* その場面で出ているはずの部品が出ていなければ、点検になっていないので知らせる */
  if (opt.need && !(await page.evaluate(q => { const e = document.querySelector(q); return !!e && !e.hidden && e.getBoundingClientRect().width > 0; }, opt.need))) errs.push('出ているはずの部品がない ' + opt.need);
  await page.clock.runFor(name === 'notice' ? 3000 : 600);
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${lang}-${VW}x${VH}-${font}-${name}.png`) });
  const p = page.evaluate(SCAN); let done = false, out = [];
  p.then(v => { out = v; done = true; }).catch(e => { out = [['点検のエラー ' + String(e).slice(0, 120), { sel: 'err', why: ['err'] }]]; done = true; });
  for (let i = 0; i < 600 && !done; i++) await page.clock.runFor(20);
  await ctx.close();
  return { out, errs };
}

if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const tasks = [];
for (const size of SIZES) for (const font of FONTS) for (const st of STATES) { if (ONLY && !ONLY.includes(st[0])) continue; for (const lang of ['ja', ...LANGS]) tasks.push({ lang, size, font, st }); }
const res = new Map();
let next = 0;
await Promise.all(Array.from({ length: JOBS }, async () => { while (next < tasks.length) { const tk = tasks[next++]; let r; try { r = await run(tk.lang, tk.size, tk.font, tk.st); } catch (e) { r = { out: [['開けない ' + String(e).slice(0, 120), { sel: 'err', why: ['err'] }]], errs: [] }; } res.set(tk, r); if (process.stderr.isTTY || process.env.IMO_PROGRESS) process.stderr.write(`\r${res.size}/${tasks.length}`); } }));
await browser.close();

/* ja にもある形（同じ部品・同じ理由）はのぞく */
let total = 0; const perLang = {};
const groups = new Map();
for (const [tk, r] of res) { const g = tk.size.join('x') + ' ' + tk.font + ' ' + tk.st[0]; if (!groups.has(g)) groups.set(g, {}); groups.get(g)[tk.lang] = r; }
for (const [g, byLang] of groups) {
  const ja = new Set(((byLang.ja || {}).out || []).flatMap(([, v]) => v.why.map(w => v.sel + '|' + w)));
  for (const lang of LANGS) {
    const r = byLang[lang]; if (!r) continue;
    const left = r.out.filter(([, v]) => !v.why.every(w => ja.has(v.sel + '|' + w)));
    const errs = [...new Set(r.errs)];
    if (!left.length && !errs.length) continue;
    total += left.length + errs.length; perLang[lang] = (perLang[lang] || 0) + left.length + errs.length;
    console.log(`[${lang} ${g}]`); for (const [k] of left) console.log('  ' + k); for (const e of errs) console.log('  エラー ' + e);
  }
}
console.log('---');
console.log('言語ごと：' + (LANGS.map(l => l + ' ' + (perLang[l] || 0)).join('・')));
console.log(`見つけた数：${total}（${LANGS.length}言語 × ${SIZES.length}つの大きさ × 字 ${FONTS.join('・')} × 場面 ${ONLY ? ONLY.length : STATES.length}）`);
process.exit(total ? 1 : 0);
