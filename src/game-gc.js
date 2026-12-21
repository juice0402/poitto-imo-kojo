/* ---------- Game Center（App Store のアプリだけ・ver 2.9） ----------
   アプリが window.APP_SCORE・APP_ACHIEVE を用意したときだけ送る（Web の工房では何もしない）
   実績は ゲームの実績（ACH）のうち GC_ACH の15こ。Game Center の ID は 'imo_' + ACH の id（docs/kobo/gamecenter.json と同じ）
   ランキング imo_best ＝ これまでに出荷した芋の合計（S.stats.shipped・転生してもへらない） */
const GC_ACH = ['ship1', 'rare1', 'fev1', 'flick2', 'all10', 'earn4', 'sfev', 'pres1', 'zt50', 'play3', 'gfev', 'mabo', 'dfev', 'all20', 'zkr'];
let gcSent = -1, gcT = 0;
function gcAch(id){
  if (SHOT || !window.APP_ACHIEVE || !GC_ACH.includes(id)) return;
  try{ window.APP_ACHIEVE('imo_' + id); }catch(e){}
}
/* 記録は ふえたときだけ・60秒に1回まで（now のときはすぐ） */
function gcScore(now){
  if (SHOT || !window.APP_SCORE || !S) return;
  const n = Math.floor(S.stats.shipped) || 0, t = Date.now();
  if (n <= gcSent || (!now && t - gcT < 60000)) return;
  try{ window.APP_SCORE(n); gcSent = n; gcT = t; }catch(e){}
}
/* 開いたときと、あとから Game Center にサインインしたとき：取ってある実績と記録を全部送りなおす */
function gcSync(){
  if (SHOT || !S) return;
  for (const id of GC_ACH) if (S.ach[id]) gcAch(id);
  gcSent = -1; gcScore(true);
}
window.addEventListener('app-gamecenter', gcSync);

/* ---------- ランキング・実績のボタンと、評価のお願い（ver 3.1・アプリのときだけ） ----------
   App Store のはじめてのレビュー「ランキング機能つけて欲しいです！」から。ランキングは Game Center にあるのに、開くボタンがなかった
   アプリは Game Center にログインできたら window.APP_GAMECENTER = true にして、'app-gamecenter' を送る（Web の工房では出さない） */
const gcOn = fn => !SHOT && window.APP_GAMECENTER === true && typeof window[fn] === 'function';
function gcBtns(){
  const r = gcOn('APP_RANKING'), a = gcOn('APP_ACHIEVEMENTS');
  if ($('rankBtn').hidden === !r && $('gcAchBtn').hidden === !a) return;
  $('rankBtn').hidden = !r; $('gcAchBtn').hidden = !a;
  /* 上のボタンがふえたので、お金と毎秒の字の大きさを測りなおす */
  coinShape = rateShape = ''; fitCoins(shownS); fitRate(shownR);
  /* 実績の窓を開いたあとでログインしたときも、ボタンの字をはかる（#27-1） */
  if (!$('achModal').hidden) fitHeads($('achModal'));
}
function gcOpen(fn){
  ensureAudio(); SFX.sel(); save(); gcScore(true);
  try{ if (gcOn(fn)) window[fn](); }catch(e){}
}
$('rankBtn').addEventListener('click', () => gcOpen('APP_RANKING'));
$('gcAchBtn').addEventListener('click', () => gcOpen('APP_ACHIEVEMENTS'));
window.addEventListener('app-gamecenter', gcBtns);
/* はじめて工場をたたんだあとに1回だけ、Apple の評価の画面をたのむ（ごほうびはつけない・ゲームで自分のお願い画面は作らない） */
function gcReview(){
  if (SHOT || S.revAsked || S.prestiges < 1 || typeof window.APP_REVIEW !== 'function') return;
  S.revAsked = true; save();
  setTimeout(() => { try{ window.APP_REVIEW(); }catch(e){} }, 2500);
}
