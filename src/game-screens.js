/* 図鑑（左） */
let zkTab = 'rare';
function renderZukan(){
  const fc = foundCount();
  $('zkCount').textContent = `${fc}/${ORDER.length}`; $('zkBonus').textContent = Math.round(fc*D.zkp*100); $('zkFill').style.width = (fc/ORDER.length*100) + '%';
  document.querySelectorAll('#zkTabs button').forEach(b => {
    const ks = ORDER.filter(k => KINDS[k].cat === b.dataset.c), n = ks.filter(k => S.found[k] > 0).length;
    b.innerHTML = `<span>${t('cat.' + b.dataset.c)}</span> <span>${n}/${ks.length}</span>${b.dataset.c !== zkTab && ks.some(k => S.znew.includes(k)) ? '<span class="tdot"></span>' : ''}`; b.setAttribute('aria-pressed', String(b.dataset.c === zkTab));
  });
  const lv = farmLv();
  $('zkGrid').innerHTML = ORDER.filter(k => KINDS[k].cat === zkTab).sort((a, b) => KINDS[a].farm - KINDS[b].farm || (KINDS[a].star || 0) - (KINDS[b].star || 0)).map(k => {
    const kk = KINDS[k], f = S.found[k] > 0;
    const sub = f ? t('zk.found', {n:S.found[k]}) : kk.farm > lv ? t('zk.farm', {farm:FARMS[kk.farm]}) : t('zk.notyet');
    return `<button type="button" class="zcell pix fine${f ? '' : ' unk'}" data-k="${k}" data-r="${kk.star || 0}"${f ? '' : ' aria-disabled="true"'}>${S.znew.includes(k) ? '<span class="znw">NEW</span>' : ''}
      <span class="zimg">${(sc => f ? img('p:' + k + sc, () => ART.potatoPB(k), sc) : img('s:' + k + sc, () => ART.silPB(k), sc))(Math.max(...ART.size(k)) > 19 ? 3 : 4)}</span>
      <span class="zn fit">${f ? kk.name : t('ui.unknown')}</span><span class="zs">${kk.star ? '★'.repeat(kk.star) : ''}</span><span class="zc fit">${sub}</span></button>`;
  }).join('');
  fitText($('zkGrid')); if (openDr === 'zukan') fitHeads($('zukanDrawer'));
  if (S.znew.length){ S.znew = S.znew.filter(k => KINDS[k].cat !== zkTab); renderDock(); }
}
$('zkTabs').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (!b) return; zkTab = b.dataset.c; SFX.sel(); renderZukan(); });
$('zkGrid').addEventListener('click', e => { const c = e.target.closest('.zcell'); if (c && S.found[c.dataset.k] > 0){ ensureAudio(); openCard(c.dataset.k, false); } });

/* 横から出る画面 */
let openDr = null;
const DR = {shop:[$('shopDrawer'), $('shopBtn')], zukan:[$('zukanDrawer'), $('zukanBtn')]};
function openDrawer(name){
  closeDrawers(true);
  $('toast').classList.remove('show'); holdAchPop(); $('achPop').classList.remove('show'); hideRarePop();
  const [dr, btn] = DR[name];
  openDr = name;
  if (name === 'shop') setShopTab(shopTab); else { if (S.znew.length && !S.znew.some(k => KINDS[k].cat === zkTab)) zkTab = KINDS[S.znew[0]].cat; renderZukan(); }
  dr.inert = false; dr.setAttribute('aria-hidden', 'false'); dr.classList.add('open');
  fitHeads(dr);
  $('scrim').classList.add('on'); btn.setAttribute('aria-expanded', 'true'); SFX.open();
  setTimeout(() => { dr.focus({preventScroll:true}); }, 60);
}
function closeDrawers(silent){
  const was = openDr;
  for (const n in DR){ const [dr, btn] = DR[n]; dr.classList.remove('open'); dr.inert = true; dr.setAttribute('aria-hidden', 'true'); btn.setAttribute('aria-expanded', 'false'); }
  $('scrim').classList.remove('on'); openDr = null;
  if (was && !silent) DR[was][1].focus({preventScroll:true});
  /* 引き出しの中で出ていたお知らせは、閉じたらいったん消す。大事なもの（new・gold）は画面でもう一度ちゃんと出す */
  if (was && !silent && toastOn()){
    $('toast').classList.remove('show'); clearTimeout(toastTimer);
    const lt = lastToast; if (lt && (lt.kind === 'new' || lt.kind === 'gold')) toastTimer = setTimeout(() => { if (!openDr) toast(lt.msg, lt.kind); }, 350);
  }
}
$('shopBtn').addEventListener('click', () => { ensureAudio(); openDrawer('shop'); });
$('zukanBtn').addEventListener('click', () => { ensureAudio(); openDrawer('zukan'); });
$('shopClose').addEventListener('click', () => closeDrawers());
$('zukanClose').addEventListener('click', () => closeDrawers());
$('scrim').addEventListener('click', () => closeDrawers());
for (const [dr, dir] of [[$('shopDrawer'), 1], [$('zukanDrawer'), -1]]){
  let sx = 0, sy = 0, on = false;
  dr.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; on = true; });
  dr.addEventListener('pointerup', e => { if (!on) return; on = false; const dx = (e.clientX - sx)*dir, dy = Math.abs(e.clientY - sy); if (dx > 70 && dx > dy*1.5) closeDrawers(); });
  dr.addEventListener('pointercancel', () => { on = false; });
}

/* カード・あそびかた・メニュー */
const BAND = {good:'#9fdc7a', bad:'#d9a68a', 2:'#8fd0f5', 3:'#c3adf5', 4:'#ffd23f', 5:'linear-gradient(90deg,#ff9aa8,#ffe887,#8fd2f4,#b9a2f4)', 6:'linear-gradient(90deg,#fff2a0,#ffcd3c,#d8901a,#ffcd3c)', 7:'linear-gradient(90deg,#e6f8ff,#9fd8f5,#ffffff,#9fd8f5,#e6f8ff)'};
function openCard(kind, isNew){
  const k = KINDS[kind], [w, h] = ART.size(kind);
  $('cardBand').style.background = BAND[k.star || k.cat];
  $('cardBadge').hidden = !isNew; $('cardImg').parentElement.classList.toggle('solo', !isNew);
  setImg($('cardImg'), 'p:' + kind, () => ART.potatoPB(kind), clamp(Math.floor(150/Math.max(w, h)), 4, 9));
  $('cardName').textContent = k.name;
  $('cardStars').textContent = k.star ? '★'.repeat(k.star) : '';
  $('cardCat').textContent = t('cat.' + k.cat + '.label');
  $('cardDesc').textContent = k.desc;
  $('cardMeta').textContent = t('card.meta', {farm:FARMS[k.farm], n:S.found[kind] || 0});
  $('cardClose').textContent = t(openDr ? 'ui.close' : 'ui.card.cont');
  $('cardModal').hidden = false; $('cardModal').querySelector('.mpanel').focus({preventScroll:true});
}
/* ほかの言葉（ver 3.4）：窓が開いたら、見出し・大きな数・ボタンの字をはばに合わせる。下のボタン（図鑑・工場）は2つを同じはばに */
const headObs = new MutationObserver(ms => { for (const m of ms) if (!m.target.hidden) fitHeads(m.target); });
document.querySelectorAll('.modal').forEach(e => headObs.observe(e, {attributes:true, attributeFilter:['hidden']}));
function fitDock(){
  const bs = [$('zukanBtn'), $('shopBtn')], ls = bs.map(b => b.querySelector('.dl'));
  bs.forEach(b => { b.style.width = ''; }); ls.forEach(l => { l.style.fontSize = ''; });
  if (LANG === 'ja') return;
  const base = bs[0].offsetWidth, max = Math.floor(window.innerWidth/2) - 24;
  const need = Math.max(...ls.map(l => l.scrollWidth)) + 16, w = Math.min(max, Math.max(base, need));
  bs.forEach(b => { b.style.width = w + 'px'; });
  for (const fs of [14, 12]) if (ls.some(l => l.scrollWidth > w - 12)) ls.forEach(l => { l.style.fontSize = fs + 'px'; });
}
window.addEventListener('resize', () => { fitDock(); if (openDr) fitHeads(DR[openDr][0]); document.querySelectorAll('.modal:not([hidden])').forEach(fitHeads); });
if (document.fonts) document.fonts.ready.then(() => { fitDock(); if (openDr) fitHeads(DR[openDr][0]); document.querySelectorAll('.modal:not([hidden])').forEach(fitHeads); });
function closeCard(){ $('cardModal').hidden = true; if (openDr === 'zukan') renderZukan(); }
$('cardClose').addEventListener('click', closeCard);
$('cardModal').addEventListener('click', e => { if (e.target.id === 'cardModal') closeCard(); });
function openHelp(){
  document.querySelectorAll('#helpModal img[data-pot]').forEach(el => setImg(el, 'p:' + el.dataset.pot, () => ART.potatoPB(el.dataset.pot), A));
  $('helpModal').hidden = false; $('helpModal').querySelector('.mpanel').focus({preventScroll:true});
}
function closeHelp(){ $('helpModal').hidden = true; S.seenHelp = true; save(); }
$('helpClose').addEventListener('click', () => { ensureAudio(); closeHelp(); });
function renderSound(){
  const b = $('sndToggle'); b.setAttribute('aria-pressed', String(S.sound));
  $('sndState').textContent = t(S.sound ? 'ui.on' : 'ui.off');
  setImg($('sndIco'), 'i:' + (S.sound ? 'sndOn' : 'sndOff'), icoPB(S.sound ? 'sndOn' : 'sndOff'), A);
  $('bgmToggle').setAttribute('aria-pressed', String(S.bgm)); $('bgmState').textContent = t(S.bgm ? 'ui.on' : 'ui.off');
  setImg($('bgmIco'), 'i:' + (S.bgm ? 'note' : 'noteOff'), icoPB(S.bgm ? 'note' : 'noteOff'), A);
  seaMenu(); renderLangRow();
}
function openMenu(){
  const st = S.stats;
  const c = n => t('ui.count', {n:fmt(n)}), x = n => t('ui.times', {n});
  $('mStats').innerHTML = [[t('st.play'), fmtTime(st.play)], [t('st.earned'), money(st.earned)], [t('st.ship'), c(st.shipped)], [t('st.flickHand'), c(st.flicked)], [t('st.auto'), c(st.auto)], [t('st.rare'), c(st.rares)], [t('st.fever'), x(fmt(st.fevers))], [t('st.claim'), x(fmt(st.complaints))], [t('st.bld'), fmt(Object.values(S.bld).reduce((a, b) => a + b, 0))], [t('st.upg'), fmt(Object.keys(S.upg).length) + '/' + UPG.length], [t('st.ach'), achCount() + '/' + ACH.length], [t('st.away'), money(st.awayEarned)], [t('st.pres'), x(S.prestiges)], [t('seed.name'), c(S.seeds)], [t('kiseki.name'), 'Lv.' + S.kiseki]]
    .map(([a, b]) => `<span>${a}</span><b>${b}</b>`).join('');
  $('resetRow').innerHTML = `<button type="button" class="mrow pix fine danger-t" id="resetBtn">${t('menu.reset')}</button>`;
  renderSound(); $('menuModal').hidden = false; $('menuModal').querySelector('.mpanel').focus({preventScroll:true});
}
/* ことば（ver 3.3）：表がある言語が2つ以上のときだけメニューに出す。押すたびに 自動 → 日本語 → English … */
function renderLangRow(){
  const ch = langChoices(), b = $('langToggle'); b.hidden = ch.length < 2; if (b.hidden) return;
  $('langState').textContent = S.lang ? t('lang.name') : t('ui.lang.auto');
}
$('langToggle').addEventListener('click', () => {
  const ch = [null, ...langChoices()], i = ch.indexOf(S.lang); S.lang = ch[(i + 1) % ch.length]; save();
  if (!URL_LANG) setLang(pickLang(S.lang));
  relang(); SFX.sel();
});
/* ことばを変えたあと、出ている字をぜんぶ作りなおす */
function relang(){
  shownR = ''; rateT = 1; coinShape = rateShape = '';
  shownC = -1; shownS = '';   /* 上のお金と工場のお金も、新しい言葉の形で作りなおす（「123M円」がのこっていた・#27-3） */
  renderSound(); renderDock(); renderAchBadge(); checkGoal(); updateAfford();
  if (!$('menuModal').hidden) openMenu();
  if (openDr === 'shop') renderShop(); else if (openDr === 'zukan') renderZukan();
  /* 前の言葉でちぢめた字（見出し・タブ・メニューの行）をはかりなおす。開いたままのメニューも */
  fitHeads(document); fitQuest(); fitFever();
}
$('menuBtn').addEventListener('click', () => { ensureAudio(); openMenu(); });
$('menuClose').addEventListener('click', () => { $('menuModal').hidden = true; });
$('menuModal').addEventListener('click', e => { if (e.target.id === 'menuModal') $('menuModal').hidden = true; });
$('bgmToggle').addEventListener('click', () => { S.bgm = !S.bgm; ensureAudio(); BGM.set(S.bgm); renderSound(); save(); SFX.sel(); });
$('sndToggle').addEventListener('click', () => { S.sound = !S.sound; ensureAudio(); renderSound(); save(); if (S.sound) SFX.sel(); });
$('helpOpen').addEventListener('click', () => { $('menuModal').hidden = true; openHelp(); });
$('resetRow').addEventListener('click', e => {
  if (e.target.closest('#resetBtn')){ $('resetRow').innerHTML = `<p class="warn">${t('menu.resetWarn')}</p><div class="two"><button type="button" class="pix fine danger" id="resetYes">${t('menu.resetYes')}</button><button type="button" class="pix fine" id="resetNo">${t('ui.no')}</button></div>`; return; }
  if (e.target.closest('#resetNo')){ openMenu(); return; }
  if (e.target.closest('#resetYes')){
    const snd = S.sound, bgm = S.bgm, sea = S.seasonOff, lang = S.lang; S = DEF(); S.sound = snd; S.bgm = bgm; S.seasonOff = sea; S.lang = lang; S.seenHelp = true; feverM = 5; BGM.fever(false);
    pots = []; flies = []; parts = []; coinsFly = []; texts = []; feverT = 0; tutPot = null; tutSpawnN = 0; $('fever').hidden = true; disp = 0; selUpg = null; lastBadge = -1;
    /* 前のデータのお知らせ（めあて達成・実績・レア芋）がのこらないように（ver 2.7） */
    holdAchPop(); hideRarePop(); qDoneQ.length = 0; qHold = 0; qKey = ''; $('achPop').classList.remove('show');
    awayPend = null; achQ.length = 0; feverLv = 0; upgOpen = false; for (const k in ST) ST[k].t = 0; recalc(); save(); renderDock(); renderAchBadge(); checkGoal(); $('menuModal').hidden = true; toast(t('toast.reset'));
  }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('presModal').hidden) $('presModal').hidden = true;
  else if (!$('awayModal').hidden) takeAway();
  else if (!$('achModal').hidden) $('achModal').hidden = true;
  else if (!$('cardModal').hidden) closeCard();
  else if (!$('helpModal').hidden) closeHelp();
  else if (!$('menuModal').hidden) $('menuModal').hidden = true;
  else if (openDr) closeDrawers();
});
/* 1コマに何回もよぶので、窓の部品は先にさがしておく（ver 2.7） */
const PAUSE_EL = ['cardModal', 'helpModal', 'menuModal', 'achModal', 'awayModal', 'presModal'].map($);
const paused = () => titleOn || !!openDr || PAUSE_EL.some(e => !e.hidden);
cv.addEventListener('pointerdown', e => { ensureAudio(); if (paused()) return; tapAt(e.clientX/A, e.clientY/A); });
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden){ hiddenAt = Date.now(); if (!titleOn){ save(); gcScore(true); } if (AC && AC.state === 'running') AC.suspend().catch(() => {}); return; }
  if (AC && AC.state === 'suspended') AC.resume().then(() => BGM.resync()).catch(() => {});
  if (hiddenAt && !titleOn && !awayPend){ awayPend = calcAway(hiddenAt); if (awayPend) showAway(); }
  hiddenAt = 0; last = 0;
});
window.addEventListener('pagehide', () => { if (!titleOn) save(); });

/* タイトル */
function renderTitlePots(){ $('tpots').innerHTML = ['futsu', 'heart', 'me'].map((k, i) => `<span class="tp" style="animation-delay:${i*.18}s">${img('p:' + k, () => ART.potatoPB(k), A*1.34)}</span>`).join(''); }
function startGame(){
  if (!titleOn) return;
  ensureAudio(); titleOn = false; $('title').hidden = true;
  pots = []; spawnT = .4;
  if (awayPend) showAway(); else if (S.stats.play > 30) toast(t('toast.welcome'), 'new');
  checkAch();
  SFX.sel(); cachePos();
}
$('title').addEventListener('click', startGame);
$('title').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); startGame(); } });

/* ---------- はじまり ---------- */
let last = 0;
/* 1コマの中でエラーが出ても、次のコマはかならず動かす（とちゅうで止まって進めなくならないように・ver 3.0） */
let frameErr = 0;
function frame(now){
  try {
    const dt = Math.min(.05, (now - (last || now))/1000); last = now;
    T += dt;
    econTick(dt);
    if (!paused()) beltTick(dt);
    fxTick(dt);
    draw(); hudTick(dt);
  } catch (e){ if (frameErr++ < 5) console.error(e); }
  requestAnimationFrame(frame);
}
function start(data){
  S = (data && data.S) ? merge(data.S) : (load() || DEF());
  if (S.lang && !URL_LANG) setLang(pickLang(S.lang));
  recalc(); disp = S.coins;
  if (!(data && data.S)) awayPend = calcAway(S.lastSeen);
  resize(); inited = true; refreshImages(); renderAchBadge();
  renderDock(); checkGoal(); updateAfford();
  if (data && data.playing){ titleOn = false; $('title').hidden = true; }
  window.addEventListener('resize', resize);
  if (document.fonts && document.fonts.load) document.fonts.load(`16px ${FONT}`).then(() => cachePos()).catch(() => {});
  $('title').focus({preventScroll:true});
  requestAnimationFrame(frame);
  shotGo(); gcSync(); gcBtns();
}
const hot = window.claude && window.claude.hot;
if (hot && typeof hot.snapshot === 'function') hot.snapshot(() => ({S, playing:!titleOn}));
if (hot && typeof hot.ready === 'function') hot.ready(start); else start((hot && hot.data) || {});
})();
