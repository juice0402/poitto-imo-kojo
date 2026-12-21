(() => {
'use strict';
/* ---------- ことば（i18n・ver 3.3） ----------
   画面に出る字は src/i18n/<言語>.json の「ことばの表」から t('節.名前', {n:…}) で引く（コードに字を直書きしない）
   ・表は build.mjs が I18N_TABLES に埋めこむ（ja はかならずある）。表にない言葉は en → ja の順でさがす
   ・えらび方：URL の ?lang=<言語>（セーブしない）→ セーブの S.lang（メニューの「ことば」・null＝自動）→ 端末の言語（navigator.languages）
   ・?lang=xx は確かめ用（メニューに出さない）。ja の文をアクセントつきのラテン文字にして、見た目の幅を約1.5倍にした表を、その場で作る
   ・shell.html の字は <!--t:キー--> （その場所に文字を入れる）と data-ta="キー"（aria-label）
   ・大きい数：ja・ko・zh は4けたごとの単位（num.units）、ほかは K・M・B・T → aa・ab…（1e15 = aa）。1e76 から ×10^ */
const I18N_TABLES = /*@@i18n*/{};
const JA = I18N_TABLES.ja;
const LANG_ORDER = ['ja', 'en', 'de', 'fr', 'es', 'pt-BR', 'ko', 'zh-Hans', 'zh-Hant'];
const LOCALE = {ja:'ja-JP', en:'en-US', de:'de-DE', fr:'fr-FR', es:'es-ES', 'pt-BR':'pt-BR', ko:'ko-KR', 'zh-Hans':'zh-CN', 'zh-Hant':'zh-TW', xx:'en-US'};
const EAST = {ja:1, ko:1, 'zh-Hans':1, 'zh-Hant':1};
const FONT_JA = '"DotGothic16","Hiragino Kaku Gothic ProN","Yu Gothic",monospace';
let LANG = 'ja', TB = JA, FONT = FONT_JA;
/* 数字のための入れもの（setLang で言語ごとに作りなおす）。NF：3けたごとの区切り・DEC：小数点の字・UNITS：大きい数の単位（大きい順） */
let NF = new Intl.NumberFormat('ja-JP'), DEC = '.', UNITS = [];
const WEST_UNITS = (() => { const u = [[1e3, 'K'], [1e6, 'M'], [1e9, 'B'], [1e12, 'T']];
  for (let e = 15, i = 0; e <= 75; e += 3, i++) u.push([Number('1e' + e), 'a' + String.fromCharCode(97 + i)]);
  return u.reverse(); })();

/* 表を引く。p の {名前} をさしこむ */
function tv(key){ let v = TB[key]; if (v == null && I18N_TABLES.en) v = I18N_TABLES.en[key]; if (v == null) v = JA[key]; return v; }
function t(key, p){
  let s = tv(key); if (s == null) return key;
  if (p) s = s.replace(/\{(\w+)\}/g, (m, k) => p[k] != null ? p[k] : m);
  return s;
}
/* データの名前・説明を表から引く形にする（id はそのまま・ことばを変えるとすぐ変わる） */
function tProps(o, fields){ for (const [f, get] of Object.entries(fields)) Object.defineProperty(o, f, {get, enumerable:true, configurable:true}); return o; }
/* 小数点を、その言語の字に */
const dec = s => DEC === '.' ? s : s.replace('.', DEC);

/* ためしの言語 xx */
const PS_CH = 'ŝĥöpàéîüçñøåëïôûŵŷźđ';
function pseudo(s){
  if (typeof s !== 'string') return s;
  let c = 0;
  const out = s.split(/(\{\w+\}|<[^>]+>|&[a-z]+;|\n)/).map((seg, j) => j % 2 ? seg : seg.replace(/[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/g, () => {
    /* 日本語の字は横に2つぶん。ラテン文字3つ（ときどき空白）で、見た目の幅が約1.5倍になる */
    const r = PS_CH[c % PS_CH.length] + PS_CH[(c*7 + 3) % PS_CH.length] + (c % 2 ? ' ' : PS_CH[(c*5 + 1) % PS_CH.length]); c++;
    return r;
  })).join('');
  return '[' + out + ']';
}
const pseudoTable = () => Object.fromEntries(Object.entries(JA).filter(([k]) => !k.startsWith('lang.') && k !== 'num.units').map(([k, v]) => [k, pseudo(v)]));

/* 端末の言語 → 表のある言語 */
function mapLang(l){
  l = String(l || '').toLowerCase();
  if (l === 'ja' || l.startsWith('ja-')) return 'ja';
  if (/^zh-(hant|tw|hk|mo)/.test(l)) return 'zh-Hant';
  if (l === 'zh' || l.startsWith('zh-')) return 'zh-Hans';
  if (l.startsWith('pt')) return 'pt-BR';
  for (const c of ['en', 'de', 'fr', 'es', 'ko']) if (l === c || l.startsWith(c + '-')) return c;
  return null;
}
function autoLang(){
  for (const l of (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language])){
    const m = mapLang(l); if (m && I18N_TABLES[m]) return m;
  }
  return I18N_TABLES.en ? 'en' : 'ja';
}
/* URL の ?lang=（大文字・小文字はどちらでも） */
const URL_LANG = (() => { try{ const q = new URLSearchParams(location.search).get('lang'); if (!q) return null;
  if (q.toLowerCase() === 'xx') return 'xx';
  return LANG_ORDER.find(c => c.toLowerCase() === q.toLowerCase() && I18N_TABLES[c]) || null; }catch(e){ return null; } })();
/* メニューでえらべる言語（表があるものだけ・ja だけのうちは出さない） */
const langChoices = () => LANG_ORDER.filter(c => I18N_TABLES[c]);

/* shell.html の字を入れる（<!--t:キー--> を文字にかえる・aria-label は data-ta） */
const ST_NODES = [];
function applyStatic(){
  if (!ST_NODES.length){
    const w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_COMMENT), cs = [];
    let n; while ((n = w.nextNode())) if (n.data.startsWith('t:')) cs.push(n);
    for (const c of cs){ const tx = document.createTextNode(''); c.parentNode.replaceChild(tx, c); ST_NODES.push([tx, c.data.slice(2)]); }
  }
  for (const [tx, k] of ST_NODES) tx.data = t(k);
  for (const e of document.querySelectorAll('[data-ta]')) e.setAttribute('aria-label', t(e.dataset.ta));
  document.title = t('title.name');
  fitLogo(); try{ fitDock(); }catch(e){}
}
/* 題のロゴ：日本語より長い題は1行のまま、はばに入るまで字を小さくする（日本語はさわらない） */
function fitLogo(){
  const lg = document.querySelector('.logo'); if (!lg) return;
  lg.style.fontSize = ''; if (LANG === 'ja' || !lg.parentElement.clientWidth) return;
  const max = lg.parentElement.clientWidth - 48; let w = 0;
  for (const e of lg.children) w = Math.max(w, e.getBoundingClientRect().width);
  if (w > max) lg.style.fontSize = Math.floor(parseFloat(getComputedStyle(lg).fontSize)*max/w) + 'px';
}
window.addEventListener('resize', fitLogo); if (document.fonts) document.fonts.ready.then(fitLogo);

function setLang(code){
  if (code === 'xx'){ if (!I18N_TABLES.xx) I18N_TABLES.xx = pseudoTable(); }
  else if (!I18N_TABLES[code]) code = 'ja';
  LANG = code; TB = I18N_TABLES[code];
  const loc = LOCALE[code] || 'en-US';
  NF = new Intl.NumberFormat(loc);
  try{ DEC = new Intl.NumberFormat(loc).formatToParts(1.5).find(p => p.type === 'decimal').value; }catch(e){ DEC = '.'; }
  const u = tv('num.units');
  UNITS = EAST[code] && Array.isArray(u) ? u.map((s, i) => [Number('1e' + 4*(i + 1)), s]).reverse() : WEST_UNITS;
  /* 字：中国語・韓国語は端末の字をいちばん前に（大きい字のファイルは足さない） */
  FONT = (code === 'ko' || code === 'zh-Hans' || code === 'zh-Hant') ? 'system-ui,' + FONT_JA : FONT_JA;
  if (FONT === FONT_JA) document.documentElement.style.removeProperty('--f'); else document.documentElement.style.setProperty('--f', FONT);
  document.documentElement.lang = code === 'xx' ? 'en' : code;
  applyStatic();
}
/* はじめ（セーブを読んだあと）。URL の ?lang= → セーブの S.lang → 端末の言語 */
const pickLang = saved => URL_LANG || (saved && I18N_TABLES[saved] ? saved : autoLang());
setLang(pickLang(null));
