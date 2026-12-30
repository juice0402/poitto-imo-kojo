/* ---------- 画面の部品 ---------- */
const coinsEl = $('coins'), rateEl = $('rate'), shopCoinsEl = $('shopCoins'), shopRateEl = $('shopRate');
const upgGrid = $('upgGrid'), upgDetail = $('upgDetail'), bldList = $('bldList');
let toastTimer = 0, lastToast = null;
/* calmT：画面にもどってから、お知らせを出しはじめるまでの間（秒）。引き出し・カードなどを開いているあいだは0.5にもどる */
let calmT = 0;
const toastOn = () => $('toast').classList.contains('show');
function toast(msg, kind){
  const el = $('toast'); el.textContent = msg; lastToast = {msg, kind}; el.className = 'toast pix' + (kind === 'gold' ? ' gold' : kind === 'new' ? ' leaf' : '') + (openDr ? ' dr' : '') + ' show';
  /* 場所は出口のすぐ上（実績のお知らせと同じ所・CSS）。前は上のまん中＝手でポイッする場所に出て、流れてくる芋をかくしていた（ver 3.4・レビュー 12/29）。
     実績のお知らせとは同時に出さない（出ていたら引っこめて、あとでもう一度）。雇用の案内もよける */
  if (!openDr){ holdAchPop(); $('shopTip').hidden = true; }
  const dur = clamp(1600 + [...msg].length*60, 2000, 3500);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), dur);
}
function restart(el, cls){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
/* 1行の名前：はみ出したら 16→14→12px（それでもだめなら …）。枠の高さは変えない */
/* ver 2.5：リストの縦のラインをそろえる。アイコンの列と値段の列を、そのリストでいちばん広いものにそろえる（値段の列は行の4割まで。はみ出した数字は .fit でちぢむ） */
function alignRows(root){
  const rows = root.querySelectorAll(':scope > .brow'); if (!rows.length) return;
  root.style.removeProperty('--iw'); root.style.removeProperty('--cw');
  const w = rows[0].clientWidth; if (!w) return;
  let iw = 0, cw = 0;
  rows.forEach(r => { const i = r.querySelector('.bico'), c = r.querySelector('.bcost'); if (i) iw = Math.max(iw, i.offsetWidth); if (c) cw = Math.max(cw, c.offsetWidth + 1); });
  root.style.setProperty('--iw', iw + 'px'); root.style.setProperty('--cw', Math.min(cw, Math.round(w*.4)) + 'px');
}
function fitText(root){ if (!root) return;
  const fits = root.querySelectorAll('.fit');
  fits.forEach(e => { e.style.fontSize = e.style.lineHeight = ''; });
  alignRows(root);
  /* ほかの言葉は、1px より小さい差でも「…」になる（Papa sonriente が 135px・欄が 134px）ので、字のはばを小数まで測ってくらべる（#27-2）。日本語は今までどおり */
  const over = LANG === 'ja' ? e => e.scrollWidth > e.clientWidth + 1 : fitOver;
  fits.forEach(e => { if (!e.clientWidth || !over(e)) return; e.style.lineHeight = getComputedStyle(e).lineHeight; for (const fs of [14, 12]){ e.style.fontSize = fs + 'px'; if (!over(e)) break; } });
  /* 説明（2行ぶんの高さ）：はみ出したら 14→12px */
  if (LANG === 'ja'){ root.querySelectorAll('.clamp2').forEach(e => { e.style.fontSize = ''; if (e.clientHeight && e.scrollHeight > e.clientHeight + 1) e.style.fontSize = '12px'; }); return; }
  /* ほかの言葉（ver 3.4）：説明は行の数で切らず、そのリストでいちばん長いものの高さにそろえる（行ごとに高さがばらばらにならない） */
  for (const sel of ['.clamp2', '.arow span.fit', '.zc', '#perkList .bname']){
    const es = [...root.querySelectorAll(sel)]; if (!es.length) continue;
    es.forEach(e => { e.style.minHeight = ''; });
    const h = Math.max(...es.map(e => e.offsetHeight)); es.forEach(e => { e.style.minHeight = h + 'px'; });
  }
}
/* 字が欄から出ているか：scrollWidth は整数にまるまるので、字のはば（小数）と欄の中のはばもくらべる */
const fitRg = document.createRange();
function fitOver(e){
  if (e.scrollWidth > e.clientWidth) return true;
  fitRg.selectNodeContents(e); const w = fitRg.getBoundingClientRect().width, cs = getComputedStyle(e);
  return w > e.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth) + .05;
}
/* 1行に入るまで字をちぢめる（ver 3.4）。日本語はさわらない（force＝よこ画面の芋カードの名前だけは日本語も）。sizes の順にためし、入ったらそこでやめる */
function fitLine(e, sizes, force){
  if (!e) return; e.style.fontSize = '';   /* ことばを日本語にもどしたときも、ちぢめた字をもとにもどす */
  if ((LANG === 'ja' && !force) || !e.clientWidth) return;
  for (const fs of sizes){ if (e.scrollWidth <= e.clientWidth) return; e.style.fontSize = fs + 'px'; }
}
/* 窓・引き出しの見出しと大きな数・ボタン・タブ・メニューの行（ver 3.4・#10 #12 #13） */
function fitHeads(root){
  if (!root) return;
  root.querySelectorAll('.mpanel h2, .dh h2').forEach(e => fitLine(e, [28, 24, 20, 16]));
  root.querySelectorAll('.awayamt span, .pres b').forEach(e => fitLine(e, [28, 24, 20, 16]));
  /* 芋カードの名前：よこ画面（高さ520pxまで）は欄がせまいので、日本語も1行に入るまでちぢめる（最後の1字だけ次の行に落ちていた・#27-7） */
  const low = window.matchMedia('(max-height:520px)').matches;
  root.querySelectorAll('#cardName').forEach(e => fitLine(e, [28, 24, 20, 16, 14], low));
  root.querySelectorAll('.tabs:not(#zkTabs) button, .mrow, .sec h3, .two button, button.big, .morebtn').forEach(e => fitLine(e, [14, 12]));
}
const fitAll = () => ['bldList', 'perkList', 'upgDetail', 'zkGrid', 'achList'].forEach(id => fitText($(id)));
window.addEventListener('resize', fitAll); if (document.fonts) document.fonts.ready.then(fitAll);

let disp = 0, shownC = -1, shownS = '', shownR = '', rateT = 1, affT = 0;
/* 上のお金と毎秒：右のボタンにかからないように字をちぢめる（お金 32→24→20→16→14→12px〔12・14 はアプリでランキングのボタンがふえたとき・ver 3.1〕・毎秒 16→14→12px）。数字の形（けた・単位）が変わったときだけ測る（ver 2.7）。
   工場の中のお金は広いので、いままでどおり長さで決める */
const wnumEl = coinsEl.closest('.wnum'), yenEl = wnumEl.querySelector('.yen'); /* 円は数字より大きくしない（ver 3.1） */
let coinShape = '', rateShape = '';
const hudFits = () => wnumEl.scrollWidth <= wnumEl.clientWidth + 1;
function fitCoins(s){
  const shape = s.replace(/\d/g, '0'); if (shape === coinShape) return; coinShape = shape;
  const sfs = s.length > 9 ? '20px' : s.length > 7 ? '24px' : ''; if (shopCoinsEl.style.fontSize !== sfs) shopCoinsEl.style.fontSize = sfs;
  coinsEl.style.fontSize = ''; yenEl.style.fontSize = '';
  for (const fs of ['24px', '20px', '16px', '14px', '12px']){ if (hudFits()) break; coinsEl.style.fontSize = fs; if (parseInt(fs) < 16) yenEl.style.fontSize = fs; }
}
function fitRate(r){
  const shape = r.replace(/\d/g, '0'); if (shape === rateShape) return; rateShape = shape;
  rateEl.style.fontSize = ''; for (const fs of LANG === 'ja' ? ['14px', '12px'] : ['14px', '12px', '11px', '10px']){ if (hudFits()) break; rateEl.style.fontSize = fs; }
}
window.addEventListener('resize', () => { coinShape = rateShape = ''; fitCoins(shownS); fitRate(shownR); });
function hudTick(dt){
  const diff = S.coins - disp; disp = Math.abs(diff) < .5 ? S.coins : disp + diff*Math.min(1, dt*10);
  /* 文字が変わったときだけ書きかえる（「1.23兆」のままなら画面はさわらない・ver 2.7） */
  const c = Math.floor(disp); if (c !== shownC){ shownC = c; const s = fmt(c); if (s !== shownS){ shownS = s; coinsEl.textContent = s; shopCoinsEl.textContent = s; fitCoins(s); } }
  rateT += dt;
  if (paused()) calmT = .5; else if (calmT > 0) calmT -= dt;
  if (qDoneQ.length && noticeOk()) checkGoal();
  if (achQ.length) showAchPop();
  if (rpTimer && openDr) hideRarePop();
  if (rateT > .25){ rateT = 0; const r = t('ui.rate', {n:fmtR(D.rate*F())}); if (r !== shownR){ shownR = r; rateEl.textContent = r; shopRateEl.textContent = r; fitRate(r); } if (feverT > 0) $('feverT').textContent = Math.ceil(feverT); }
  if (questT > 0 && !paused()){ questT -= dt; if (questT <= 0) questHide(); }
  affT += dt; if (affT > .2){ affT = 0; updateAfford();
    if (!(S.tut & 4) && S.bld.part > 0){ S.tut |= 4; save(); }
    /* 実績・レアの小窓が出ているあいだは、雇用の案内をよける（#8・ver 3.4） */
    const tip = !(S.tut & 4) && !paused() && S.coins >= BLD[0].cost && !achPopT && !rpTimer && !toastOn();
    if ($('shopTip').hidden === tip) $('shopTip').hidden = !tip;
  }
}
const qNote = $('questTab');
let questT = 0, qKey = '';
function setQuest(t, prog, rew, pct){
  $('qFill').style.width = $('qTabFill').style.width = pct + '%';
  const k = t + '|' + prog + '|' + rew; if (k === qKey) return; qKey = k;
  $('qText').textContent = t; $('qProg').textContent = prog; $('qRew').textContent = rew; fitQuest();
}
/* 付箋：文字がはみ出すときは14px→12pxに（12pxは320pxの画面の長いめあてだけ）。しまっている時は、のびる部分（qbody）の幅だけ右へずらす */
function fitQuest(){
  const t = $('qText'); t.style.fontSize = ''; for (const fs of ['14px', '12px']) if (t.scrollWidth > t.clientWidth + 1) t.style.fontSize = fs;
  /* ほかの言葉（ver 3.4）：進み具合とごほうびの段も実測してちぢめる */
  /* 2行ぴったりのときは高さの端数で 2px はみ出して見えるので、3px までは入っていると見る（入るのに 12px にしない） */
  if (LANG !== 'ja') for (const fs of ['14px', '12px']) if (t.scrollHeight > t.clientHeight + 3) t.style.fontSize = fs;
  { const q = $('qProg').parentElement; q.style.fontSize = ''; const split = () => $('qRew').offsetTop > $('qProg').offsetTop + 2;   /* 進み具合とごほうびが上下に分かれた（#27-5） */
    /* 日本語は、横にはみ出すときだけ（最後のめあて「1無量大数」で、ごほうびが画面の右の外に出ていた・ver 3.4） */
    for (const fs of ['14px', '12px', '11px', '10px']) if (q.scrollWidth > q.clientWidth + 1 || (LANG !== 'ja' && split())) q.style.fontSize = fs; }
  /* しまっている付箋が、ベルトの右はしにかぶるほど広いときは細くする（.tight・ver 3.4）。ふつうの形ではばを測ってから決める */
  /* それでも入らないとき（はば 360 の日本語・フランス語の「Objectif」など）は、字を 12px → 10px と余白をつめる（.tight2・.tight3） */
  { const head = qNote.querySelector('.qhead'); qNote.classList.remove('tight', 'tight2', 'tight3');
    if (head && G.ix1) for (const c of ['tight', 'tight2', 'tight3']){ if (head.offsetWidth - 2*A <= window.innerWidth - G.ix1*A) break; qNote.classList.add(c); } }
  dodgeFever();
  const w = $('quest').offsetWidth; if (!w) return; const bw = w + 'px'; if (qNote.style.getPropertyValue('--bw') === bw && qNote.classList.contains('qready')) return;
  const shut = !qNote.classList.contains('open'); if (shut) qNote.style.transition = 'none';
  qNote.style.setProperty('--bw', bw); void qNote.offsetWidth;
  if (shut) qNote.style.transition = ''; qNote.classList.add('qready');
}
/* めあて達成：ごほうびはすぐ。付箋の「達成！」は、引き出しなどを開いているあいだ・上のお知らせが出ているあいだは qDoneQ で待って、1つずつ */
let qHold = 0;
const qDoneQ = [];
const noticeOk = () => !paused() && calmT <= 0 && !toastOn();
function qDone(gt, r){ SFX.goal(); setQuest(gt, t('quest.done'), '+' + money(r), 100); restart(qNote, 'done'); questShow(4); qHold = performance.now() + 1800; }
function checkGoal(){
  if (performance.now() < qHold) return;
  if (qDoneQ.length && noticeOk()){ const [q, r] = qDoneQ.shift(); qDone(q.t, r); return; }
  const g = GOALS[S.goal];
  if (!g){ if (!qDoneQ.length) setQuest(t('quest.all'), '', '', 100); return; }
  const v = Math.min(g.n, g.v());
  if (v >= g.n){ earn(g.r); S.goal++; save(); if (!qDoneQ.length && noticeOk()) qDone(g.t, g.r); else qDoneQ.push([g, g.r]); return; }
  setQuest(g.t, `${fmt(v)}/${fmt(g.n)}`, '+' + money(g.r), v/g.n*100);
}
function questShow(sec){ qNote.classList.add('open'); qNote.setAttribute('aria-expanded', 'true'); questT = Math.max(questT, sec); dodgeFever(); }
function questHide(){ questT = 0; qNote.classList.remove('open', 'done'); qNote.setAttribute('aria-expanded', 'false'); dodgeFever(); }
/* ひらいた付箋が、左はしのフィーバーの札に重なるあいだは、札をかくす（フィーバーはレールの光でわかる。長いめあて・ほかの言葉・ver 3.4）。
   ひらいた付箋の左はし＝画面の右はし＋2ドット−付箋のはば（動いているとちゅうでも同じ答えになるように、はばから出す） */
function dodgeFever(){
  const f = $('fever'); if (f.hidden){ f.classList.remove('under'); return; }
  f.classList.toggle('under', qNote.classList.contains('open') && window.innerWidth + 2*A - qNote.offsetWidth < f.getBoundingClientRect().right + 4);
}
qNote.addEventListener('click', () => { ensureAudio(); SFX.sel(); if (qNote.classList.contains('open')) questHide(); else questShow(6); });
window.addEventListener('resize', fitQuest);
if (document.fonts) document.fonts.ready.then(() => { fitQuest(); fitFever(); });   /* 字が読みこまれる前に測った はばを、測りなおす */
function renderDock(){ $('zukanNew').hidden = !S.znew.length; }
function zukanNew(k){ if (!S.znew.includes(k)) S.znew.push(k); renderDock(); restart($('zukanNew'), 'hop'); }

/* 実績 */
const achQ = []; let achPopT = 0, achCur = null;
function showAchPop(){
  /* めあての「達成！」・上のお知らせが出ているあいだは待って、1つずつ */
  if (achPopT || rpTimer || !achQ.length || !noticeOk() || qDoneQ.length || performance.now() < qHold) return;
  /* 待ち行列には「字を作る関数」を入れる（ことばを変えたあとに、前の言葉で出ないように・#27-4） */
  achCur = achQ.shift(); $('achPopName').textContent = achCur();
  $('shopTip').hidden = true;   /* 雇用の案内は、お知らせの出はじめから よける（#27-8） */
  const el = $('achPop'); el.classList.add('show'); fitAch(); SFX.goal();
  achPopT = setTimeout(() => { el.classList.remove('show'); achCur = null; setTimeout(() => { achPopT = 0; showAchPop(); }, 260); }, 3000);
}
/* 実績の名前：よこ画面（ベルトの左のあいた所に出す・ver 3.4）は はばがせまいので、2行に折り返す（CSS）。1つの言葉が入りきらないときだけ字をちぢめる（日本語も） */
function fitAch(){ fitLine($('achPopName'), [14, 12, 11, 10], root.classList.contains('wide')); }
/* レア芋の小窓。出ているあいだ、実績のお知らせは待つ（出ていたら引っこめて、あとでもう一度） */
let rpKind = null, rpFirst = false, rpTimer = 0;
function showRarePop(kind, first){
  const k = KINDS[kind], [w, h] = ART.size(kind);
  /* 出口の上の はばがせまい画面（スマホのたて）は、絵を小さめに（名前の場所をあける・ver 3.4） */
  const lane = $('shopBtn').getBoundingClientRect().left - $('zukanBtn').getBoundingClientRect().right;
  setImg($('rpImg'), 'p:' + kind, () => ART.potatoPB(kind), lane < 210 ? 2 : clamp(Math.floor(48/Math.max(w, h)), 2, 3));
  $('rpName').textContent = k.name;
  $('rpNew').hidden = !first; $('rpN').textContent = first ? '' : '×' + fmt(S.found[kind] || 0);
  rpKind = kind; rpFirst = first;
  holdAchPop();
  $('shopTip').hidden = true;   /* 雇用の案内は、小窓の出はじめから よける（#27-8） */
  $('rarePop').classList.add('show'); fitRare();
  clearTimeout(rpTimer); rpTimer = setTimeout(hideRarePop, first ? 3500 : 2200);
}
/* 小窓の左右は、図鑑と工場のボタンを測って決める（ほかの言葉はボタンが広くなるので、決め打ちだとボタンに重なっていた・ver 3.4） */
function placeRare(){
  const el = $('rarePop'), z = $('zukanBtn').getBoundingClientRect(), s = $('shopBtn').getBoundingClientRect(); if (!z.width || !s.width) return;
  el.style.left = Math.ceil(z.right) + 4 + 'px'; el.style.right = Math.ceil(window.innerWidth - s.left) + 4 + 'px'; el.style.maxWidth = Math.max(60, Math.floor(s.left - z.right) - 8) + 'px';
}
/* 小窓の中身を、はばに合わせる：★がならびきらないときは「★7」の形・名前は 1行でちぢめて、それでも入らないときは 2行（.wrap2） */
function fitRare(){
  const el = $('rarePop'), nm = $('rpName'), st = $('rpStar'), k = KINDS[rpKind]; if (!k) return;
  placeRare(); el.classList.remove('wrap2');
  st.textContent = k.star ? '★'.repeat(k.star) : ''; const row = st.parentElement;
  if (k.star && row.scrollWidth > row.clientWidth + 1) st.textContent = '★' + k.star;
  fitLine(nm, [14, 12, 11, 10], true); if (nm.scrollWidth <= nm.clientWidth) return;
  el.classList.add('wrap2');
  for (const fs of [12, 11, 10]){ nm.style.fontSize = fs + 'px'; if (nm.scrollWidth <= nm.clientWidth && nm.scrollHeight <= nm.clientHeight + 1) break; }
}
window.addEventListener('resize', () => { if ($('rarePop').classList.contains('show')) fitRare(); });
function hideRarePop(){ clearTimeout(rpTimer); rpTimer = 0; $('rarePop').classList.remove('show'); }
/* 出ている実績のお知らせを引っこめて、あとでもう一度出す（レア芋の小窓・引き出しを開いたとき。ver 2.7：引き出しのときは名前が消えたままだった） */
function holdAchPop(){ if (!achPopT) return; clearTimeout(achPopT); achPopT = 0; $('achPop').classList.remove('show'); if (achCur){ achQ.unshift(achCur); achCur = null; } }
$('rarePop').addEventListener('click', () => { if (!rpKind) return; ensureAudio(); SFX.sel(); const k = rpKind, f = rpFirst; hideRarePop(); openCard(k, f); });
function renderAchBadge(){ const b = $('achBadge'); b.textContent = S.achNew > 99 ? '99+' : S.achNew; b.hidden = !S.achNew; }
function checkAch(){
  if (titleOn) return;
  const got = ACH.filter(a => !S.ach[a.id] && a.v() >= a.n);
  if (!got.length) return;
  for (const a of got){ S.ach[a.id] = 1; gcAch(a.id); }
  S.achNew += got.length; recalc(); renderAchBadge(); restart($('achBadge'), 'pop');
  if (got.length > 2){ const n = got.length; achQ.push(() => t('ach.many', {n})); } else for (const a of got) achQ.push(() => a.name);
  showAchPop(); save();
  if (!$('achModal').hidden) renderAch();
}
let achTab = 'todo';
function renderAch(){
  const n = achCount();
  $('achCount').textContent = `${n}/${ACH.length}`; $('achBonus').textContent = fmt(Math.round(n*D.achp*100));
  $('achCat').textContent = D.catMul > 1 ? t('ach.cat', {x:D.catMul < 100 ? dec(D.catMul.toFixed(1)) : fmt(D.catMul)}) : '';
  document.querySelectorAll('#achTabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === achTab)));
  const ti = img('i:trophy', icoPB('trophy'), A), ts = img('is:trophy', () => ART.iconSilPB('trophy'), A);
  const list = ACH.filter(a => achTab === 'all' || (achTab === 'got') === !!S.ach[a.id]);
  $('achList').innerHTML = (list.length ? '' : `<p class="empty">${t(achTab === 'got' ? 'ach.none' : 'ach.allGot')}</p>`) + list.map(a => {
    const g = !!S.ach[a.id], f = a.f || fmt, v = Math.min(a.n, a.v());
    return `<div class="arow pix fine flat${g ? ' got' : ''}">${g ? ti : ts}<div><b class="fit">${g ? a.name : t('ui.unknown')}</b><span class="fit">${a.d}</span><span class="ap">${g ? t('ach.bonus1', {p:Math.round(D.achp*100)}) : `${f(v)} / ${f(a.n)}`}</span></div></div>`;
  }).join('');
  fitText($('achList'));
}
function openAch(){
  renderAch(); S.achNew = 0; renderAchBadge(); save();
  $('achModal').hidden = false; fitText($('achList')); $('achModal').querySelector('.mpanel').focus({preventScroll:true}); SFX.open();
}
$('achBtn').addEventListener('click', () => { ensureAudio(); openAch(); });
$('achTabs').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b) return; achTab = b.dataset.a; SFX.sel(); renderAch(); $('achList').scrollTop = 0; });
$('achClose').addEventListener('click', () => { $('achModal').hidden = true; });
$('achModal').addEventListener('click', e => { if (e.target.id === 'achModal') $('achModal').hidden = true; });

/* 留守ボーナス */
let awayPend = null;
function calcAway(fromMs){
  const sec = Math.min(S.perk.toki ? 24*3600 : S.perk.rusuban ? 12*3600 : AWAY_MAX, Math.max(0, (Date.now() - fromMs)/1000));
  if (!fromMs || sec < 60 || D.cps <= 0) return null;
  return {sec, amt:D.cps*(S.perk.toki ? .5 : S.perk.rusuban ? .25 : AWAY_RATE)*sec};
}
function showAway(){
  if (!awayPend) return;
  $('awayAmt').textContent = '+' + money(awayPend.amt);
  $('awayModal').hidden = false; $('awayModal').querySelector('.mpanel').focus({preventScroll:true}); SFX.upg();
}
function takeAway(){
  /* うけとる物がなくても、窓はかならず閉じる（窓だけ残ってベルトが止まったままにならないように・ver 3.0） */
  if (!awayPend){ $('awayModal').hidden = true; return; }
  earn(awayPend.amt); S.stats.away++; S.stats.awayEarned += awayPend.amt; awayPend = null;
  $('awayModal').hidden = true; SFX.get(); restart($('wallet'), 'bump'); checkAch(); save();
}
$('awayOk').addEventListener('click', () => { ensureAudio(); takeAway(); });

/* 工場（右） */
let selUpg = null, shopSig = '', lastBadge = -1, upgOpen = false;
const availUpgs = () => UPG.filter(u => !S.upg[u.id] && u.unlock()).sort((a, b) => a.cost - b.cost);
function visibleBlds(){
  const out = []; let mys = false;
  for (const b of BLD){
    if (S.bld[b.id] > 0 || S.stats.earnedRun >= b.cost*.3 || b.id === 'part') out.push({b, mys:false});
    else if (!mys){ out.push({b, mys:true}); mys = true; }
  }
  return out;
}
/* 施設の行：左に名前と「いま何人（何台）」（まだ0なら何をするかの一言）、右に値段だけ（ver 1.9。毎秒いくらは上の所持金に出ているので書かない。×10などは上のボタンでわかる） */
function bldRow(b){
  const n = S.buy, cost = bldCost(b, n);
  return `<button type="button" class="brow pix fine" id="b-${b.id}" data-b="${b.id}">
    ${img('i:' + b.id, icoPB(b.id), A, 'bico')}
    <span class="bmain"><span class="bname fit">${b.name}</span>${!S.bld[b.id] && b.tag ? `<em class="btag fit">${b.tag}</em>` : `<span class="bnum fit">${fmt(S.bld[b.id])}${b.unit}</span>`}</span>
    <span class="bcost">${coinImg()}<span class="fit">${cmoney(cost)}</span></span></button>`;
}
function mysRow(b){
  return `<div class="brow pix fine mys" aria-disabled="true">${img('is:' + b.id, () => ART.iconSilPB(b.id), A, 'bico')}
    <span class="bmain"><span class="bname fit">${t('ui.unknown')}</span></span><span class="bcost">${coinImg()}<span class="fit">${cmoney(b.cost)}</span></span></div>`;
}
function renderUpgDetail(){
  const u = selUpg && UI[selUpg];
  if (!u){ upgDetail.hidden = true; return; }
  upgDetail.hidden = false;
  upgDetail.innerHTML = `<span class="ud-ico">${img('i:' + u.icon, icoPB(u.icon), A)}</span>
    <span class="ud-main"><b class="fit">${u.name}</b><span class="clamp2">${u.desc}</span></span>
    <button type="button" class="pix gold ud-buy" id="udBuy" data-u="${u.id}">${coinImg()}<span>${cmoney(u.cost)}</span></button>`;
  fitText(upgDetail);
}
function renderShop(){
  const list = availUpgs();
  $('upgCount').textContent = list.length ? t('ui.count', {n:list.length}) : '';
  if (selUpg && !list.find(u => u.id === selUpg)) selUpg = null;
  if (!selUpg && list.length) selUpg = list[0].id;
  const shown = upgOpen ? list : list.slice(0, 10);
  if (selUpg && !shown.find(u => u.id === selUpg)) selUpg = shown.length ? shown[0].id : null;
  $('upgMore').hidden = list.length <= 10; $('upgMore').textContent = upgOpen ? t('ui.close') : t('upg.more', {n:list.length - 10});
  upgGrid.innerHTML = list.length ? shown.map(u => `<button type="button" class="ucell pix fine${selUpg === u.id ? ' sel' : ''}" data-u="${u.id}" aria-label="${u.name}">${img('i:' + u.icon, icoPB(u.icon), A)}<span class="tier">${'<i></i>'.repeat(Math.min(6, u.tier))}</span></button>`).join('')
    : `<p class="empty">${t('upg.none')}</p>`;
  renderUpgDetail();
  const vis = visibleBlds();
  bldList.innerHTML = vis.map(({b, mys}) => mys ? mysRow(b) : bldRow(b)).join('');
  document.querySelectorAll('#buySeg button').forEach(bt => bt.setAttribute('aria-pressed', String(+bt.dataset.n === S.buy)));
  const st = S.stats;
  $('stats').innerHTML = [[t('st.ship'), t('ui.count', {n:fmt(st.shipped)})], [t('st.flick'), t('ui.count', {n:fmt(st.flicked)})], [t('st.auto'), t('ui.count', {n:fmt(st.auto)})], [t('st.rare'), t('ui.count', {n:fmt(st.rares)})], [t('st.claim'), t('ui.times', {n:fmt(st.complaints)})], [t('st.earned'), money(st.earned)]]
    .map(([a, b]) => `<span>${a}</span><b>${b}</b>`).join('');
  shopSig = list.map(u => u.id).join(',') + '|' + vis.length + '|' + vis.filter(v => v.mys).map(v => v.b.id).join('');
  fitText(bldList); updateAfford(true);
}
function updateAfford(){
  let n = 0;
  const vis = visibleBlds();
  for (const {b, mys} of vis){
    if (mys) continue;
    if (S.coins >= bldCost(b, 1)) n++;
    const el = openDr === 'shop' && document.getElementById('b-' + b.id); if (el) el.classList.toggle('ng', S.coins < bldCost(b, S.buy));
  }
  const list = availUpgs();
  for (const u of list){ if (S.coins >= u.cost) n++; if (openDr === 'shop'){ const el = upgGrid.querySelector(`[data-u="${u.id}"]`); if (el) el.classList.toggle('ng', S.coins < u.cost); } }
  const ub = $('udBuy'); if (ub && UI[ub.dataset.u]) setAttr(ub, 'aria-disabled', String(S.coins < UI[ub.dataset.u].cost));
  if (openDr === 'shop' && shopTab === 'f'){ const sig = list.map(u => u.id).join(',') + '|' + vis.length + '|' + vis.filter(v => v.mys).map(v => v.b.id).join(''); if (sig !== shopSig) renderShop(); }
  const sr = seedReady(); if (sr) n++; $('seedDot').hidden = !sr; seedTick();
  if (n !== lastBadge){
    const b = $('shopBadge');
    if (n > lastBadge && lastBadge >= 0) restart(b, 'hop');
    lastBadge = n; b.textContent = n; b.hidden = n === 0;
  }
  { const b = $('shopBadge'), pr = canPres(); b.classList.toggle('pr', pr); if (pr){ if (b.textContent !== t('ui.shop.tabS')) b.textContent = t('ui.shop.tabS'); b.hidden = false; } else if (b.textContent === t('ui.shop.tabS')){ b.textContent = lastBadge; b.hidden = lastBadge === 0; }
    $('shopBtn').classList.toggle('ready', n > 0);
    setAttr($('shopBtn'), 'aria-label', n ? t('ui.shop.canBuy', {n}) : t('ui.shop'));
  }
}
/* 0.2秒ごとの見直しで、同じ中身を書きなおさない（ver 2.7） */
function setAttr(el, k, v){ if (el.getAttribute(k) !== v) el.setAttribute(k, v); }
function buyBld(id){
  const b = BI[id], cost = bldCost(b, S.buy);
  if (S.coins < cost){ toast(t('toast.short', {m:money(cost - S.coins)})); SFX.no(); return; }
  const first = S.bld[id] === 0;
  S.coins -= cost; disp = S.coins; S.bld[id] += S.buy; S.stats.blds += S.buy;
  if (STN_OF[id]) ST[id].t = 99;
  if (first && !STN_OF[id] && EVS[id]) evQ.push(id);
  recalc(); SFX.build();
  if (first) toast(['part', 'air', 'hatake', 'robo'].includes(id) ? t('toast.first.' + id) : t('toast.first', {b:b.name}), 'new');
  renderShop(); const r = document.getElementById('b-' + id); if (r){ restart(r, 'bought'); r.focus({preventScroll:true}); }
  checkGoal(); save();
}
function buyUpg(id){
  const u = UI[id]; if (!u || S.upg[id]) return;
  if (S.coins < u.cost){ toast(t('toast.short', {m:money(u.cost - S.coins)})); SFX.no(); return; }
  S.coins -= u.cost; disp = S.coins; S.upg[id] = true; S.stats.upgs++;
  recalc(); SFX.upg(); toast(id.startsWith('farm') ? t('toast.farm', {u:u.name, farm:FARMS[farmLv()]}) : t('toast.upg', {u:u.name, d:u.desc}), 'gold');
  selUpg = null; renderShop(); checkGoal(); save();
}
bldList.addEventListener('click', e => { const r = e.target.closest('.brow[data-b]'); if (r){ ensureAudio(); buyBld(r.dataset.b); } });
$('upgMore').addEventListener('click', () => { upgOpen = !upgOpen; SFX.sel(); renderShop(); });
upgGrid.addEventListener('click', e => {
  const c = e.target.closest('.ucell'); if (!c) return;
  ensureAudio(); selUpg = c.dataset.u;
  upgGrid.querySelectorAll('.ucell').forEach(x => x.classList.toggle('sel', x === c));
  renderUpgDetail(); updateAfford(); SFX.sel();
  if (!upgDetail.hidden) upgDetail.scrollIntoView({block:'nearest', behavior:'smooth'});
});
upgDetail.addEventListener('click', e => { const b = e.target.closest('#udBuy'); if (b){ ensureAudio(); buyUpg(b.dataset.u); } });
$('buySeg').addEventListener('click', e => { const b = e.target.closest('button[data-n]'); if (!b) return; S.buy = +b.dataset.n; SFX.sel(); renderShop(); save(); });

/* 転生（工場の2ページ目） */
let shopTab = 'f', seedSig = '';
const seedImg = () => img('i:seed', icoPB('seed'), Math.max(1.5, A*.67), 'ci');
function setShopTab(t){
  shopTab = t;
  document.querySelectorAll('#shopTabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t)));
  $('shopBody').hidden = t !== 'f'; $('seedBody').hidden = t !== 's';
  if (t === 's') renderSeed(); else renderShop();
  if (openDr === 'shop') fitHeads($('shopDrawer'));
}
let perkOpen = false;
function renderSeed(){
  const av = seedsAv(), ok = canPres(), g = presGain();
  $('seedCard').innerHTML = `<div class="flow"><div>${img('i:coin', icoPB('coin'), A)}<span>${t('seed.flow1', {m:money(PRES_MIN)})}</span></div><i>▶</i><div>${img('i:factory', icoPB('factory'), A)}<span>${t('seed.flow2')}</span></div><i>▶</i><div>${img('i:seed', icoPB('seed'), A)}<span>${t('seed.flow3')}</span></div></div>`
    + `<div class="sline">${seedImg()}<span>${t('seed.name')}</span><b>${fmt(S.seeds)}</b><span>${t('seed.unit')}</span><em>${t('seed.mul', {x:fmtX(D.seedMul)})}</em></div>`;
  $('presBox').innerHTML = ok
    ? `<p>${t('seed.now')}</p><b>${t('seed.gain', {n:`<span id="presGainNow">${fmt(g)}</span>`})}</b><p class="pmul">${t('seed.mul', {x:fmtX(D.seedMul)})} → <em id="presPctNow">×${fmtX(seedMulOf(S.seeds + g))}</em></p><button type="button" class="pix gold big" id="presBtn">${t('ui.seed.pres')}</button><p class="pnote">${t('seed.note')}</p>`
    : `<span class="qbar"><i id="presFill" style="width:${Math.min(100, S.stats.earnedRun/PRES_MIN*100)}%"></i></span><p id="presNum">${fmt(S.stats.earnedRun)} / ${cmoney(PRES_MIN)}</p><p class="pnote">${t('seed.note')}</p>`;
  $('perkCount').textContent = t('seed.av', {n:fmt(av)}); $('perkNote').hidden = !S.seeds;
  /* 種の改良は「いま買えるもの＋その次の2つ（最低3つ）」だけ見せる。持っているものは下にたたむ（ver 1.8） */
  const kc = kisekiCost();
  const pRow = pk => { const got = !!S.perk[pk.id];
    return `<button type="button" class="brow pix fine${got ? ' got' : av < pk.cost ? ' ng' : ''}" data-p="${pk.id}"${got ? ' aria-disabled="true"' : ''}>${img('i:' + pk.icon, icoPB(pk.icon), A, 'bico')}<span class="bmain"><span class="bname fit">${pk.name}</span><span class="binfo clamp2">${pk.desc}</span></span><span class="bcost">${got ? `<span>${t('ui.owned')}</span>` : `${seedImg()}<span class="fit">${fmt(pk.cost)}</span>`}</span></button>`; };
  const kRow = () => `<button type="button" class="brow pix fine${av < kc ? ' ng' : ''}" data-k="1">${img('i:imo', icoPB('imo'), A, 'bico')}<span class="bmain"><span class="bname fit">${LANG === 'ja' ? t('kiseki.name') : `<span class="kn fit">${t('kiseki.name')}</span>`}<em>Lv.${S.kiseki}</em></span><span class="binfo clamp2">${t('kiseki.desc')}</span></span><span class="bcost">${seedImg()}<span class="fit">${fmt(kc)}</span></span></button>`;
  const todo = PERKS.filter(pk => !S.perk[pk.id]).map(pk => ({pk, cost:pk.cost})).concat([{k:1, cost:kc}]).sort((a, b) => a.cost - b.cost);
  const nOk = todo.filter(x => x.cost <= av).length, show = todo.slice(0, Math.max(3, nOk + 2));
  if (S.kiseki > 0 && !show.some(x => x.k)) show.push({k:1});
  const got = PERKS.filter(pk => S.perk[pk.id]).sort((a, b) => a.cost - b.cost);
  $('perkList').innerHTML = show.map(x => x.k ? kRow() : pRow(x.pk)).join('')
    + (got.length ? `<button type="button" class="pix fine flat morebtn" id="perkMore" aria-expanded="${perkOpen}">${t('seed.owned', {n:got.length})} ${perkOpen ? '▲' : '▼'}</button>` + (perkOpen ? got.map(pRow).join('') : '') : '');
  seedSig = `${ok}|${av}|${Object.keys(S.perk).length}|${S.seeds}|${S.kiseki}`;
  fitText($('perkList')); if (openDr === 'shop') fitHeads($('seedBody'));
}
function seedTick(){
  if (openDr !== 'shop' || shopTab !== 's') return;
  const ok = canPres(), g = presGain(), sig = `${ok}|${seedsAv()}|${Object.keys(S.perk).length}|${S.seeds}|${S.kiseki}`;
  if (sig !== seedSig) return renderSeed();
  if (ok){ const a = $('presGainNow'), b = $('presPctNow'); if (a) a.textContent = fmt(g); if (b) b.textContent = '×' + fmtX(seedMulOf(S.seeds + g)); }
  if (!ok){ const f = $('presFill'), n = $('presNum'); if (f) f.style.width = Math.min(100, S.stats.earnedRun/PRES_MIN*100) + '%'; if (n) n.textContent = `${fmt(S.stats.earnedRun)} / ${cmoney(PRES_MIN)}`; }
}
function seedReady(){ return canPres() || seedsAv() >= kisekiCost() || PERKS.some(pk => !S.perk[pk.id] && seedsAv() >= pk.cost); }
function buyKiseki(){
  const c = kisekiCost();
  if (seedsAv() < c){ toast(t('toast.seedShort', {n:fmt(c - seedsAv())})); SFX.no(); return; }
  S.seedsUsed += c; S.kiseki++; recalc(); SFX.seed(); toast(t('toast.kiseki', {n:S.kiseki}), 'gold');
  renderSeed(); checkAch(); save();
}
function buyPerk(id){
  const pk = PI_[id]; if (!pk || S.perk[id]) return;
  if (seedsAv() < pk.cost){ toast(t('toast.seedShort', {n:fmt(pk.cost - seedsAv())})); SFX.no(); return; }
  S.perk[id] = 1; S.seedsUsed += pk.cost; applyPerk(id); disp = S.coins;
  recalc(); SFX.seed(); toast(t('toast.upg', {u:pk.name, d:pk.desc}), 'gold');
  renderSeed(); checkGoal(); checkAch(); save();
}
function openPres(){
  if (!canPres()) return;
  const g = presGain();
  $('presAmt').textContent = t('seed.gain', {n:fmt(g)});
  $('presMeta').textContent = t('pres.meta', {a:fmtX(D.seedMul), b:fmtX(seedMulOf(S.seeds + g))});
  $('presModal').hidden = false; $('presModal').querySelector('.mpanel').focus({preventScroll:true}); SFX.open();
}
function doPrestige(){
  if (!canPres()) return;
  const g = presGain();
  S.seeds += g; S.prestiges++;
  S.coins = 0; for (const k in S.bld) S.bld[k] = 0; S.upg = {}; S.stats.earnedRun = 0; S.presNotified = false;
  for (const id in S.perk) applyPerk(id, true);
  feverT = 0; feverM = 5; feverLv = 0; $('fever').hidden = true; BGM.fever(false);
  pots = []; flies = []; coinsFly = []; texts = []; spawnT = .8; disp = S.coins; selUpg = null; lastBadge = -1;
  for (const k in ST) ST[k].t = 0;
  recalc(); $('presModal').hidden = true; closeDrawers(true);
  restart($('flash'), 'go'); SFX.prestige();
  toast(t('toast.pres', {n:fmt(g)}), 'gold');
  checkGoal(); checkAch(); save(); gcReview();
}
$('shopTabs').addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (!b) return; ensureAudio(); SFX.sel(); setShopTab(b.dataset.t); });
$('seedBody').addEventListener('click', e => {
  if (e.target.closest('#presBtn')){ ensureAudio(); openPres(); return; }
  if (e.target.closest('#perkMore')){ ensureAudio(); SFX.sel(); perkOpen = !perkOpen; renderSeed(); return; }
  if (e.target.closest('.brow[data-k]')){ ensureAudio(); buyKiseki(); return; }
  const r = e.target.closest('.brow[data-p]'); if (r){ ensureAudio(); buyPerk(r.dataset.p); }
});
$('presYes').addEventListener('click', () => { ensureAudio(); doPrestige(); });
$('presNo').addEventListener('click', () => { $('presModal').hidden = true; });
$('presModal').addEventListener('click', e => { if (e.target.id === 'presModal') $('presModal').hidden = true; });

