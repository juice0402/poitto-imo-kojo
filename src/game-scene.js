/* ---------- 施設の景色・わる芋ラッシュ（ver 3.0） ----------
   遊んだ人のフィードバック（12/2）「施設を解禁しても見た目が変わらない」「レア芋に対してわる芋が少なすぎる」に答える
   ・設備 drawPanels：通路の上のほうに、建てた施設がならぶ（入りきらないときは あたらしい施設から）
   ・品物 popProduct：出荷口から、施設の品物がポンッと出る（ポテチ工場ならポテチの袋）
   ・おきゃくさん EVS：施設ごとに、ときどき何かが来る。タップで おまけ（毎秒の EV_SEC 秒ぶん）。建てたばかりの施設は すぐ来る
   ・わる芋ラッシュ rushTick：ときどき、わる芋がどっと流れてくる。手でポイッすると2倍。のがしてもクレームにならない
   ・スタッフの持ち場：G.zoneY から下（drawZone で しるし） */
const SCN_IDS = BLD.map(b => b.id).filter(id => !STN_OF[id]);
const ownedScn = () => SCN_IDS.filter(id => S.bld[id] > 0);

/* 持ち場のしるし：レールの内がわに小さな三角と、うすい点線 */
function drawZone(){
  const y = G.zoneY;
  lc.fillStyle = 'rgba(255,255,255,.16)'; for (let x = G.ix0 + 2; x < G.ix1 - 2; x += 5) lc.fillRect(x, y, 2, 1);
  lc.fillStyle = '#ffd23f';
  for (let i = 0; i < 3; i++){ lc.fillRect(G.ix0 - 3 + i, y - 2 + i, 1, 5 - i*2); lc.fillRect(G.ix1 + 2 - i, y - 2 + i, 1, 5 - i*2); }
}

/* ---------- 設備 ---------- */
function panelSlots(){
  const y1 = G.zoneY - 20, cl = Math.max(1, Math.floor((G.x0 - 1)/17)), cr = Math.max(1, Math.floor((AW - G.x1 - 1)/17));
  const rl = Math.max(0, Math.floor((y1 - POS.topL)/18)), rr = Math.max(0, Math.floor((y1 - POS.topR)/18)), out = [];
  for (let r = 0; r < Math.max(rl, rr); r++){
    for (let c = 0; c < cl; c++) if (r < rl) out.push([G.x0 - 17 - c*17, Math.round(POS.topL) + r*18]);
    for (let c = 0; c < cr; c++) if (r < rr) out.push([G.x1 + 1 + c*17, Math.round(POS.topR) + r*18]);
  }
  return out;
}
function drawPanels(){
  const own = ownedScn(); if (!own.length) return;
  const slots = panelSlots(), show = own.slice(-slots.length);
  show.forEach((id, i) => {
    const [x, y] = slots[i], ph = i*.73, hot = evs.some(e => e.id === id), up = hot ? ((T*8) | 0) % 2 : ((T*1.1 + ph) | 0) % 2;
    lc.fillStyle = 'rgba(0,0,0,.35)'; lc.fillRect(x + 2, y + 15, 12, 2);
    lc.drawImage(ART.iconCv(id), x, y - up); seaPanel(id, x, y - up);
    lc.fillStyle = ((T*1.7 + ph) | 0) % 3 ? '#4fd86a' : '#245a24'; lc.fillRect(x + 13, y + 14, 2, 2);
  });
}

/* ---------- 出荷の品物 ---------- */
let prods = [];
function popProduct(){
  if (prods.length >= 8 || Math.random() > .6) return;
  const own = ownedScn(); if (!own.length) return;
  let tot = 0; for (const id of own) tot += Math.sqrt(S.bld[id]);
  let r = Math.random()*tot, id = own[own.length - 1];
  for (const k of own){ if ((r -= Math.sqrt(S.bld[k])) <= 0){ id = k; break; } }
  prods.push({id, x:G.openX0 + 5 + Math.random()*(G.openW - 10), y:G.gateY + 10, vx:(Math.random() - .5)*34, vy:-72 - Math.random()*26, t:0});
}
function prodTick(dt){
  for (const p of prods){ p.t += dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 190*dt; }
  prods = prods.filter(p => p.t < .25 || p.y < G.gateY + 12);
}
function drawProds(){ for (const p of prods) lc.drawImage(ART.item(p.id), Math.round(p.x - 6), Math.round(p.y - 6)); }

/* ---------- おきゃくさん ---------- */
/* おまけ＝毎秒の EV_SEC 秒ぶん。早送りのロボットで1周目が約2.5時間になるように決めた（20 だと 1周目がとても速くなった） */
const EV_SEC = 6;
/* path：cross 横切る・hop はねる・drift ふわふわ・zig ジグザグ・stay まん中に出る・side ベルトのはしに出る・diag ななめに走る・fall 上から落ちる・rise 下からのぼる・peek はしから顔を出す
   band：出る高さ（0＝ベルトの上のはし・1＝持ち場の線）
   bridge：地面を走るもの（トラクター・フォークリフト・ポテチの袋・トラック便・きつね）は、ベルトの上にかかる橋をわたる。ベルトには入らない（12/2 しょーくん「コンベアに侵入してない？」） */
const EVS = {
  hatake:  {spr:'tractor', path:'cross', sp:24, band:[.15, .45], smoke:1, bridge:1},
  line2:   {spr:'fork',    path:'cross', sp:28, band:[.15, .45], bridge:1},
  chips:   {spr:'bag',     path:'hop',   sp:30, band:[.3, .6], bridge:1},
  truck:   {spr:'truck',   path:'cross', sp:34, band:[.72, .82], honk:1, bridge:1},
  lab:     {spr:'drone',   path:'cross', sp:20, band:[.05, .25], beam:1},
  sky:     {spr:'balloon', path:'drift', sp:12, band:[.2, .45]},
  space:   {spr:'ufo',     path:'zig',   sp:26, band:[.15, .4]},
  shrine:  {spr:'fox',     path:'cross', sp:40, band:[.45, .7], petals:1, bridge:1},
  time:    {spr:'clock',   path:'stay',  dur:4.6, band:[.25, .4], rewind:1},
  planet:  {spr:'planet',  path:'drift', sp:9,  band:[.1, .35]},
  gate:    {spr:'portal',  path:'side',  dur:4.4, band:[.25, .55]},
  bang:    {spr:'star',    path:'diag',  sp:46, band:[0, .08], trail:1},
  fractal: {spr:'tri',     path:'fall',  sp:13, band:[0, 0]},
  formula: {spr:'board',   path:'drift', sp:12, band:[.15, .45]},
  multi:   {spr:'bubble',  path:'rise',  sp:13, band:[1, 1]},
  dream:   {spr:'dream',   path:'drift', sp:11, band:[.15, .4]},
  imo:     {spr:'bigimo',  path:'peek',  dur:4.8, band:[.3, .55]},
};
let evs = [], evT = 30, evQ = [];
function evSize(d){ if (d.spr === 'bigimo'){ const [w, h] = ART.size('niko'); return [w*3, h*3]; } const c = ART.scn(d.spr, 0); return [c.width, c.height]; }
/* 通り道のいちばん上：上の表示（お金・ボタン・めあての付箋）より下（ver 3.4・レビュー「UFO が設定とかのエリアに被ってて押したら違う画面」）。
   前は 24 に決め打ちで、ノッチのある iPhone ではボタンと付箋の下を通り、タップがボタンに取られていた。絵の上はしが、ゆれ（up）をふくめてここより上に行かない */
function evTop(){ return Math.max(24, Math.ceil(Math.max(POS.topL || 0, POS.topR || 0))); }
function evStart(id){
  const d = EVS[id]; if (!d) return;
  const [w, h] = evSize(d), dir = Math.random() < .5 ? 1 : -1, top = evTop() + Math.ceil(h/2), lo = top + ({hop:9, zig:8, drift:3}[d.path] || 0);
  /* ひくい画面（よこ持ちのスマホ）で通り道がせまいときは、持ち場の線より下へ広げる（下のボタンにはかからない高さまで） */
  const hi = Math.max(G.zoneY, Math.min(lo + 36, (POS.dockTop || G.gateY) - 30 - Math.ceil(h/2))), y = Math.round(lo + Math.max(0, hi - lo)*(d.band[0] + Math.random()*(d.band[1] - d.band[0])));
  const e = {id, d, w, h, dir, t:0, x:0, y, y0:y, yMin:top, vx:0, vy:0, dur:d.dur || 6, leave:0, trail:[], fxT:0, honked:false};
  const cross = (AW + w + 8)/d.sp;
  if (['cross', 'hop', 'drift', 'zig'].includes(d.path)){ e.x = dir > 0 ? -w/2 - 3 : AW + w/2 + 3; e.vx = dir*d.sp; e.dur = cross; }
  if (d.path === 'stay'){ e.x = Math.round((G.ix0 + G.ix1)/2 + (Math.random() - .5)*20); }
  if (d.path === 'side'){ e.x = dir > 0 ? G.ix0 + w/2 - 3 : G.ix1 - w/2 + 3; }
  if (d.path === 'diag'){ e.x = dir > 0 ? -6 : AW + 6; e.vx = dir*d.sp; e.dur = (AW + 12)/d.sp; e.vy = Math.min(d.sp*.42, Math.max(0, G.zoneY + 10 - y)/e.dur); }   /* 広い画面では下のボタンまで落ちていたので、持ち場の線のあたりまで（ver 3.4） */
  if (d.path === 'fall'){ e.x = Math.round(G.ix0 + w/2 + 4 + Math.random()*Math.max(1, G.ix1 - G.ix0 - w - 8)); e.y = e.y0 = top; e.vy = d.sp; e.dur = (G.zoneY - top)/d.sp; }
  if (d.path === 'rise'){ e.x = Math.round(G.ix0 + w/2 + 6 + Math.random()*Math.max(1, G.ix1 - G.ix0 - w - 12)); e.y = e.y0 = G.zoneY - 4; e.vy = -d.sp; e.dur = (G.zoneY - top - 8)/d.sp; }
  if (d.path === 'peek'){ e.x = dir > 0 ? -w/2 : AW + w/2; }
  if (!S.evSeen[id]){ S.evSeen[id] = 1; }
  evs.push(e); SFX.visit();
}
function evStep(e, dt){
  const d = e.d; e.t += dt;
  if (e.leave > 0){ e.leave -= dt; if (e.leave <= 0) e.dead = true; return; }
  if (e.t >= e.dur){ e.dead = true; return; }
  e.x += e.vx*dt; e.y += e.vy*dt;
  if (d.path === 'hop') e.y = e.y0 - Math.abs(Math.sin(e.t*5))*9;
  if (d.path === 'drift') e.y = e.y0 + Math.sin(e.t*1.4)*3 - Math.min(e.t*1.2, Math.max(0, e.y0 - e.yMin - 3));   /* 上へ流れても、上の表示には入らない（広い画面では長く飛ぶので、前は画面の外まで上がっていた） */
  if (d.path === 'zig') e.y = e.y0 + Math.sin(e.t*3)*8;
  if (d.path === 'rise') e.x += Math.sin(e.t*2.6)*6*dt;
  if (d.path === 'peek'){ const k = Math.min(1, e.t/.7, (e.dur - e.t)/.7), out = e.w*.62; e.x = e.dir > 0 ? -e.w/2 + out*k : AW + e.w/2 - out*k; }
  e.fxT -= dt;
  if (d.smoke && e.fxT <= 0){ e.fxT = .22; parts.push({x:e.x - e.dir*e.w/2 + e.dir*4, y:e.y - e.h/2 + 1, vx:-e.dir*6, vy:-14, life:0, max:.7, col:'#9aa3af', s:2, spark:true}); }
  if (d.petals && e.fxT <= 0){ e.fxT = .12; parts.push({x:e.x + (Math.random() - .5)*e.w, y:e.y - e.h, vx:(Math.random() - .5)*10, vy:4, life:0, max:1, col:Math.random() < .5 ? '#ffc6d8' : '#ff9ab8', s:1, spark:true}); }
  if (e.id === 'gate'){ if (e.fxT <= 0){ e.fxT = .3; parts.push({x:e.x, y:e.y, vx:(Math.random() - .5)*40, vy:(Math.random() - .5)*40, life:0, max:.5, col:'#e8dcff', s:1, spark:true}); } }
  if (d.honk && !e.honked && e.x > 8 && e.x < AW - 8){ e.honked = true; SFX.honk(); }
  if (d.trail){ e.trail.push([e.x, e.y]); if (e.trail.length > 14) e.trail.shift(); }
  if (d.rewind) beltOff -= G.speed*2.4*dt;
}
function evTick(dt){
  for (const e of evs) evStep(e, dt);
  evs = evs.filter(e => !e.dead);
  if (titleOn || (S.tut & 3) !== 3) return;
  /* 建てたばかりの施設は、画面にもどったらすぐ */
  if (evQ.length){ if (evs.length < 2) evStart(evQ.shift()); evT = Math.max(evT, 12); return; }
  const own = ownedScn(); if (!own.length) return;
  evT -= dt; if (evT > 0 || evs.length) return;
  evT = Math.max(20, 46 - own.length*1.4) + Math.random()*18;
  const fresh = own.filter(id => !S.evSeen[id]), list = fresh.length ? fresh : own;
  evStart(list[Math.floor(Math.random()*list.length)]);
}
function evAlpha(e){
  const d = e.d; let a = 1;
  if (['stay', 'side'].includes(d.path)) a = Math.min(1, e.t/.3, (e.dur - e.t)/.4);
  if (['fall', 'rise'].includes(d.path)) a = Math.min(1, e.t/.4, (e.dur - e.t)/.6);
  if (e.leave > 0) a = Math.min(a, e.leave/.35);
  return Math.max(0, a);
}
/* 橋：レールからレールへ、ベルトの上にかかる。黄色と黒のしま・うしろに手すり・ベルトに影 */
function drawBridge(e){
  const a = Math.max(0, Math.min(1, e.t/.35, (e.dur - e.t)/.35, e.leave > 0 ? e.leave/.35 : 1)); if (!a) return;
  const yd = Math.round(e.y0 + e.h/2) - 1, x0 = G.x0 - 2, x1 = G.x1 + 2, w = x1 - x0;
  lc.globalAlpha = a;
  lc.fillStyle = 'rgba(0,0,0,.3)'; lc.fillRect(G.ix0, yd + 5, G.ix1 - G.ix0, 3);
  lc.fillStyle = '#15171c'; lc.fillRect(x0, yd - 10, w, 1); lc.fillStyle = '#c9cfd8'; lc.fillRect(x0, yd - 9, w, 1);
  for (let x = x0 + 1; x < x1 - 1; x += 9){ lc.fillStyle = '#15171c'; lc.fillRect(x, yd - 9, 2, 9); lc.fillStyle = '#8a93a1'; lc.fillRect(x, yd - 9, 1, 9); }
  lc.fillStyle = '#15171c'; lc.fillRect(x0, yd - 1, w, 6);
  lc.fillStyle = '#a3abb7'; lc.fillRect(x0 + 1, yd, w - 2, 1);
  for (let x = x0 + 1; x < x1 - 1; x++){ lc.fillStyle = ((x + yd) % 8) < 4 ? '#f0c030' : '#2b2b2b'; lc.fillRect(x, yd + 1, 1, 3); }
  lc.globalAlpha = 1;
}
function drawEvents(){
  for (const e of evs){
    const d = e.d, a = evAlpha(e), f = ((T*6 + e.t) | 0) % 2, x0 = Math.round(e.x - e.w/2), y0 = Math.round(e.y - e.h/2);
    if (d.bridge) drawBridge(e);
    lc.globalAlpha = a;
    if (d.trail){ e.trail.forEach(([tx, ty], i) => { lc.globalAlpha = a*i/e.trail.length*.8; lc.fillStyle = i % 2 ? '#ffe066' : '#ffffff'; lc.fillRect(Math.round(tx), Math.round(ty), 2, 2); }); lc.globalAlpha = a; }
    if (d.beam){ lc.globalAlpha = a*(.16 + .06*f); lc.fillStyle = '#4fd86a'; for (let i = 0; i < 34; i++){ const hw = 2 + i*.45; lc.fillRect(Math.round(e.x - hw), y0 + e.h + i, Math.round(hw*2), 1); } lc.globalAlpha = a; }
    if (d.spr === 'bigimo'){
      const c = ART.potato('niko', ((T + 1.3) % 2.4) < .16);
      lc.save(); lc.imageSmoothingEnabled = false; lc.drawImage(c, x0, y0, c.width*3, c.height*3); lc.restore();
    } else {
      const c = ART.scn(d.spr, f);
      if (e.dir < 0 && ['cross', 'hop', 'diag'].includes(d.path)){ lc.save(); lc.translate(x0 + e.w, y0); lc.scale(-1, 1); lc.drawImage(c, 0, 0); lc.restore(); }
      else lc.drawImage(c, x0, y0);
    }
    if (d.rewind){
      const cx = x0 + 9, cy = y0 + 10, a1 = -e.t*7, a2 = -e.t*1.4;
      lc.fillStyle = '#3b2414'; for (let i = 0; i <= 5; i++) lc.fillRect(Math.round(cx + Math.cos(a1)*i*.9), Math.round(cy + Math.sin(a1)*i*.9), 1, 1);
      lc.fillStyle = '#e2553f'; for (let i = 0; i <= 3; i++) lc.fillRect(Math.round(cx + Math.cos(a2)*i), Math.round(cy + Math.sin(a2)*i), 1, 1);
    }
    lc.globalAlpha = 1;
  }
}
/* タップ：芋に当たらなかったときに見る */
function evTap(ax, ay){
  for (const e of evs){
    if (e.leave > 0 || evAlpha(e) < .3) continue;
    const vx = e.d.spr === 'bigimo' ? Math.max(4, Math.min(AW - 4, e.x)) : e.x;
    if (Math.abs(ax - vx) > e.w/2 + 4 || Math.abs(ay - e.y) > e.h/2 + 4) continue;
    const v = Math.max(30, D.rate*F()*EV_SEC); earn(v); S.stats.visits++;
    e.leave = .35; sparkBurst(clamp(e.x, 8, AW - 8), e.y); SFX.get();
    addText(clamp(e.x, 24, AW - 24), e.y - e.h/2 - 2, t('fx.bonus', {m:money(v)}), '#ffe27a', true);
    return true;
  }
  return false;
}

/* ---------- わる芋ラッシュ ---------- */
const RUSH_DUR = 10;
let rushT = 0, rushCD = 90 + Math.random()*40, rushSp = 0, rushHit = 0, rushGot = 0;
function rushTick(dt){
  if (rushT > 0){
    rushT -= dt; rushSp -= dt;
    if (rushSp <= 0 && rushT > 1.6){ rushSp = .24 + Math.random()*.12; spawn(pickW(BAD_W), true); }
    if (rushT <= 0) endRush();
    return;
  }
  if (titleOn || (S.tut & 3) !== 3 || S.stats.earned < 300 || feverT > 0 || tutPot) return;
  rushCD -= dt; if (rushCD <= 0) startRush();
}
function startRush(){
  rushT = RUSH_DUR; rushSp = .5; rushHit = 0; rushGot = 0;
  /* 4回目からは名前だけの1行（「上のほうでポイッ」の説明が、その上のほうをかくしていた・ver 3.4） */
  SFX.rush(); toast(S.stats.rushes < 3 ? t('toast.rush') : t('toast.rush').split('\n')[0], 'gold');
}
function endRush(){
  rushT = 0; rushCD = 150 + Math.random()*90;
  S.stats.rushes++; S.stats.rushHits += rushHit; S.stats.rushBest = Math.max(S.stats.rushBest, rushHit);
  let msg = t('toast.rushEnd', {n:rushHit});
  if (rushHit >= 10){ earn(rushGot); msg += '\n' + t('toast.rushBonus', {m:money(rushGot)}); SFX.goal(); }
  toast(msg, rushHit >= 10 ? 'gold' : undefined); save();
}
/* ラッシュのあいだ：レールが赤く光る。光の高さ＝のこり時間（上からへっていく・ver 3.4） */
function drawRush(){
  if (rushT <= 0) return;
  const on = ((T*5) | 0) % 2, y0 = Math.round(AH*(1 - clamp(rushT/RUSH_DUR, 0, 1)));
  lc.globalAlpha = on ? .5 : .25; lc.fillStyle = '#ff4a3a';
  lc.fillRect(G.x0, y0, 8, AH - y0); lc.fillRect(G.ix1, y0, 8, AH - y0);
  lc.globalAlpha = 1;
}
/* フィーバーのあいだ：左右のレールが光って、きらきらがのぼる（ver 3.4・しょーくん「キラキラのオーラで・視覚でわかるだけでも」）。
   前は字の帯がベルトのまん中に出て、流れてくる芋をかくしていた。光はレールの上だけ（ベルトの中に出すと、レア芋のキラキラとまちがえる）。
   光の高さ＝のこり時間（上からへっていく）。色＝フィーバーのしゅるい（黄・だいだい・金と白・ダイヤの水色） */
const FEV_COL = [['#ffd23f', '#fff3a0'], ['#ffa82e', '#fff3a0'], ['#ffd23f', '#ffffff'], ['#7fe3ff', '#ffffff']];
function drawFever(){
  if (feverT <= 0) return;
  const [c1, c2] = FEV_COL[feverLv], y0 = Math.round(AH*(1 - clamp(feverT/feverMax, 0, 1))), on = ((T*6) | 0) % 2;
  lc.globalAlpha = on ? .62 : .42; lc.fillStyle = c1;
  lc.fillRect(G.x0, y0, 8, AH - y0); lc.fillRect(G.ix1, y0, 8, AH - y0);
  lc.globalAlpha = 1; lc.fillStyle = c2; lc.fillRect(G.x0, y0, 8, 1); lc.fillRect(G.ix1, y0, 8, 1);
  /* きらきら：決まった数を、時間から場所を計算して描く（つぶの入れものは使わない＝重くならない） */
  for (let i = 0, n = 8 + feverLv*4; i < n; i++){
    const ph = (T*(.3 + (i % 3)*.11) + i*.377) % 1, x = (i % 2 ? G.ix1 : G.x0) + 1 + (i*5) % 6, y = Math.round(AH - ph*(AH - y0)), tw = ((T*8 + i*3) | 0) % 4;
    lc.fillStyle = tw < 2 ? c2 : c1;
    if (tw === 0){ lc.fillRect(x - 1, y, 3, 1); lc.fillRect(x, y - 1, 1, 3); } else lc.fillRect(x, y, 1, 1);
  }
}
