// 日本語の見た目が前と同じかの確かめ（ver 3.4・issue #16）
//   git show main:index.html > /tmp/old.html
//   node tools/ja_same.mjs /tmp/old.html [index.html] [--sizes 360x640,…] [--lang ja]
// 2つの index.html を ?lang=ja で開き（時計を止め・Math.random を固定）、場面ごとに見えている字の「字・場所・字の大きさ」をくらべる。
// 絵はベルトのアニメでゆれるので、字の表だけでくらべる（数字は 0 に・しまった付箋は見ない）。DotGothic16 は IMO_FONTS（tools/i18n_look.mjs と同じ）
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(import.meta.url);
const tryReq = ps => { for (const p of ps) { if (!p) continue; try { return req(p); } catch (e) {} } return null; };
const pw = tryReq([process.env.IMO_PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright']);
const pos = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !(all[i - 1] || '').startsWith('--'));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const A = path.resolve(pos[0]), B = path.resolve(pos[1] || path.join(ROOT, 'index.html'));
const SIZES = arg('sizes', '360x640,390x844,631x900,844x390,820x1180').split(',').map(s => s.split('x').map(Number));
const LANG = arg('lang', 'ja');
let fontDir = process.env.IMO_FONTS || '';
if (!fontDir) { for (const base of [process.cwd(), ROOT]) { try { fontDir = path.dirname(createRequire(path.join(base, 'x.js')).resolve('@fontsource/dotgothic16/package.json')); break; } catch (e) {} } }
const css = fontDir ? ['japanese-400.css', 'latin-400.css', 'latin-ext-400.css'].map(f => fs.readFileSync(path.join(fontDir, f), 'utf8')).join('\n').replace(/url\(\.\/files\//g, 'url(https://fonts.gstatic.com/f/').replace(/font-display: swap/g, 'font-display: block') : '';

const STATES = [
  ['belt', '#shot=belt', []], ['quest', '#shot=belt', ['#questTab']], ['fever', '#shot=fever', []],
  ['zukan', '#shot=zukan', []], ['zukan2', '#shot=zukan', ['#zkTabs button[data-c=good]']], ['card', '#shot=card:niko', []], ['card2', '#shot=card:wataame', []],
  ['shop', '#shot=shop', []], ['shop2', '#shot=shop', ['#shopTabs button[data-t=s]']], ['pres', '#shot=shop', ['#shopTabs button[data-t=s]', '#presBox button']],
  ['ach', '#shot=belt', ['#achBtn']], ['ach3', '#shot=belt', ['#achBtn', '#achTabs button[data-a=all]']],
  ['menu', '#shot=belt', ['#menuBtn']], ['help', '#shot=belt', ['#menuBtn', '#helpOpen']], ['title', '', []], ['start', '', ['#title']],
  /* セーブを入れて見る場面（12/19：いもの奇跡の行の Lv. が日本語で次の行に落ちたのを、前の場面では見つけられなかった）。[名前, hash, クリック, セーブ, 画面に出す部品] */
  ['newshop', '', ['#title', '#shopBtn'], null], ['upgd', '#shot=shop', ['#upgGrid > *:nth-child(1)']],
  ['seeds', '', ['#title', '#shopBtn', '#shopTabs button[data-t=s]'], { seeds: 12345, kiseki: 12, tut: 7, seenHelp: true, presNotified: true, stats: { earned: 1e13, earnedRun: 1e13 } }, '.brow[data-k]'],
  ['notice', '', ['#title'], { coins: 0, goal: 1, tut: 3, stats: { shipped: 100 } }],
];
const TEXTS = () => {
  const out = [];
  for (const e of document.body.querySelectorAll('*')) {
    const own = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!own.length) continue;
    const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') continue;
    /* しまっている付箋は「ちらっ」の動き（CSS・時計で止まらない）でゆれるので見ない */
    if (e.closest('.qnote:not(.open)')) continue;
    const rg = document.createRange(); let r = null;
    for (const n of own) { rg.selectNodeContents(n); const q = rg.getBoundingClientRect(); if (q.width) r = q; }
    if (!r || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    /* 数字（お金・出荷数）は読みこみの時間でずれるので 0 にしてくらべる */
    out.push(`${own.map(n => n.textContent.trim()).join(' ').replace(/\d/g, '0')} @${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} ${s.fontSize}`);
  }
  return out;
};
const browser = await pw.chromium.launch();
async function grab(file, [w, h], [, hash, clicks, save, show]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'ja-JP', timezoneId: 'Asia/Tokyo' });
  const page = await ctx.newPage();
  if (css) { await page.route('**fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css })); await page.route('**fonts.gstatic.com/f/**', r => r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(path.join(fontDir, 'files', path.basename(new URL(r.request().url()).pathname))) })); }
  await page.clock.install({ time: new Date('2026-06-10T12:00:00+09:00') });
  await page.addInitScript(sv => { let s = 12345; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; try { if (sv) localStorage.setItem('imo-v2', JSON.stringify({ sound: false, bgm: false, ...sv })); else localStorage.removeItem('imo-v2'); } catch (e) {} }, save || null);
  await page.goto('file://' + file + '?lang=' + LANG + hash);
  await page.evaluate(() => document.fonts.ready); await page.clock.runFor(1500);
  for (const c of clicks) { await page.locator(c).first().click({ force: true, timeout: 2500 }).catch(() => {}); await page.clock.runFor(900); }
  if (show) { await page.evaluate(q => { const e = document.querySelector(q); if (e) e.scrollIntoView({ block: 'center' }); }, show); }
  await page.clock.runFor(600);
  const t = await page.evaluate(TEXTS); await ctx.close(); return t.filter(x => !/^ver /.test(x));
}
let diff = 0;
for (const size of SIZES) for (const st of STATES) {
  const [a, b] = await Promise.all([grab(A, size, st), grab(B, size, st)]);
  const sa = new Set(a), sb = new Set(b), gone = a.filter(x => !sb.has(x)), added = b.filter(x => !sa.has(x));
  if (!gone.length && !added.length) continue;
  diff += gone.length + added.length;
  console.log(`[${size.join('x')} ${st[0]}]`); for (const x of gone) console.log('  - ' + x); for (const x of added) console.log('  + ' + x);
}
await browser.close();
console.log(`---\nちがい：${diff}（${SIZES.length}つの大きさ × 場面 ${STATES.length}・?lang=${LANG}）`);
process.exit(diff ? 1 : 0);
