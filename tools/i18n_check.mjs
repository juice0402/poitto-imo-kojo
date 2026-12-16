// ことば（i18n）の確かめ（Node の標準だけ・npm test に入っている）
//   node tools/i18n_check.mjs
//   1. src/game-*.js と src/shell.html の文字列に、ひらがな・カタカナ・漢字が残っていない（コメントは見ない）
//   2. コードで使うキー（t('…')・<!--t:…-->・data-ta="…"）が src/i18n/ja.json にある
//   3. ほかの言語の表があれば、キーが ja.json と同じか（足りない・よけいなキーの一覧）・{n} などの差しこみが ja と同じか
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'src'), I18N = join(SRC, 'i18n');
const JP = /[぀-ゟ゠-ヿ㐀-䶿一-鿿豈-﫿]/;
const errors = [], warns = [];

/* JS からコメントをけずる（文字列・テンプレート・正規表現の中の // や /* はそのまま） */
function stripJs(src){
  let out = '', i = 0, last = '';
  const stack = [];   /* テンプレートの ${ } の深さ */
  const regexOk = () => /^$|[(,=:[!&|?{};+\-*%<>~^]$/.test(last) || /\b(return|typeof|case|in|of|delete|void|new)$/.test(out.trimEnd());
  while (i < src.length){
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/'){ while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*'){ const e = src.indexOf('*/', i + 2); i = e < 0 ? src.length : e + 2; out += ' '; continue; }
    if (c === '"' || c === "'"){ let j = i + 1; while (j < src.length && src[j] !== c){ if (src[j] === '\\') j++; j++; } out += src.slice(i, j + 1); i = j + 1; last = c; continue; }
    if (c === '`' || (c === '}' && stack.length && stack[stack.length - 1] === 0)){
      if (c === '}') stack.pop();
      let j = i + 1, open = false;
      while (j < src.length && src[j] !== '`'){ if (src[j] === '\\'){ j += 2; continue; } if (src[j] === '$' && src[j + 1] === '{'){ open = true; j += 2; break; } j++; }
      if (open) stack.push(0); else j++;   /* ${ で止まったら、つぎは JS として読む */
      out += src.slice(i, j); i = j; last = open ? '{' : '`'; continue;
    }
    if (c === '{' && stack.length) stack[stack.length - 1]++;
    if (c === '}' && stack.length) stack[stack.length - 1]--;
    if (c === '/' && regexOk()){
      let j = i + 1, cls = false;
      while (j < src.length && (cls || src[j] !== '/')){ if (src[j] === '\\') j++; else if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; if (src[j] === '\n') break; j++; }
      out += src.slice(i, j + 1); i = j + 1; last = '/'; continue;
    }
    out += c; if (!/\s/.test(c)) last = c; i++;
  }
  return out;
}
const lineOf = (s, idx) => s.slice(0, idx).split('\n').length;

const ja = JSON.parse(readFileSync(join(I18N, 'ja.json'), 'utf8'));
const used = new Set(), patterns = [];
const files = readdirSync(SRC).filter(f => /^game-.*\.js$/.test(f)).sort();

/* 1. 字が残っていないか ＋ 2. 使うキー */
for (const f of files){
  const code = stripJs(readFileSync(join(SRC, f), 'utf8'));
  code.split('\n').forEach((ln, n) => { if (JP.test(ln)) errors.push(`${f}: 日本語の字が残っている（コメントをのぞいて ${n + 1} 行目あたり）: ${ln.trim().slice(0, 80)}`); });
  for (const m of code.matchAll(/\bt\(\s*'([^']+)'\s*[,)]/g)) used.add(m[1]);
  /* t('a.' + x + '.b')・t(`a.${x}.b`)・t(c ? 'a' : 'b') は形で見る */
  for (const m of code.matchAll(/\bt\(\s*`([^`]+)`/g)) patterns.push([f, m[1].replace(/\$\{[^}]*\}/g, '\u0000')]);
  for (const m of code.matchAll(/\bt\(\s*'([^']*)'\s*\+[^,)]*?(?:\+\s*'([^']*)')?\s*[,)]/g)) patterns.push([f, m[1] + '\u0000' + (m[2] || '')]);
  for (const m of code.matchAll(/\bt\([^()]*?\?\s*'([^']+)'\s*:\s*'([^']+)'\s*[,)]/g)){ used.add(m[1]); used.add(m[2]); }
}
const shell = readFileSync(join(SRC, 'shell.html'), 'utf8');
const shellNoCom = shell.replace(/<!--[\s\S]*?-->/g, '');
/* shell.html：script と style の中は JS・CSS として、そのほかは HTML として見る */
shellNoCom.split('\n').forEach((ln, n) => { if (JP.test(ln)) errors.push(`shell.html: 日本語の字が残っている（${n + 1} 行目あたり）: ${ln.trim().slice(0, 80)}`); });
for (const m of shell.matchAll(/<!--t:([^>]+?)-->/g)) used.add(m[1]);
for (const m of shell.matchAll(/data-ta="([^"]+)"/g)) used.add(m[1]);
for (const k of used) if (!(k in ja)) errors.push(`ja.json にないキー: ${k}`);
for (const [f, p] of patterns){
  const rx = new RegExp('^' + p.split('\u0000').map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[^]+') + '$');
  if (!Object.keys(ja).some(k => rx.test(k))) errors.push(`${f}: ja.json に形の合うキーがない: ${p.replace(/\u0000/g, '…')}`);
}

/* 3. ほかの言語の表 */
const holes = v => typeof v === 'string' ? [...v.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',') : (Array.isArray(v) ? 'array:' + v.length : typeof v);
for (const f of readdirSync(I18N).filter(f => f.endsWith('.json') && f !== 'ja.json').sort()){
  let tb; try{ tb = JSON.parse(readFileSync(join(I18N, f), 'utf8')); }catch(e){ errors.push(`${f}: JSON として読めない（${e.message}）`); continue; }
  const miss = Object.keys(ja).filter(k => !(k in tb)), extra = Object.keys(tb).filter(k => !(k in ja));
  if (miss.length) warns.push(`${f}: 足りないキー ${miss.length}こ（en → ja の順で出る）:\n  ` + miss.join('\n  '));
  if (extra.length) errors.push(`${f}: ja.json にないキー ${extra.length}こ:\n  ` + extra.join('\n  '));
  for (const k of Object.keys(tb)) if (k in ja && holes(tb[k]) !== holes(ja[k])) errors.push(`${f}: ${k} の差しこみが ja とちがう（ja: ${holes(ja[k])} / ${f}: ${holes(tb[k])}）`);
}

for (const w of warns) console.log('注意：' + w);
if (errors.length){ for (const e of errors) console.error('NG：' + e); process.exit(1); }
console.log(`OK：ことばの表（ja.json ${Object.keys(ja).length}キー・使うキー ${used.size}・形で見るキー ${patterns.length}）`);
