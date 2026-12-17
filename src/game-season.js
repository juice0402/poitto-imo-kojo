/* ---------- 季節のかざり ----------
   スマホの日づけで、季節のかざりを出す。見た目だけ（お金・ごほうび・芋の出かたは かわらない）
   ・クリスマス 12/1〜12/25：雪・通路のツリー（ライトがちかちか）・レールのはしのライト・パートさんのサンタぼうし
   ・新年 1/1〜1/7：ときどき小さな花火・金の紙ふぶき
   ・冬 12/26〜12/31・1/8〜2月末：雪だけ（施設の設備の上に すこし つもる）
   ・春 3/20〜4/20：花びら／夏 7/20〜8/31：ひまわりの鉢・ときどき ちょうちょ
   ・ハロウィン 10/15〜10/31：いものランタン・ときどき こうもり／秋 9/20〜10/14・11/1〜11/30：落ち葉
   ・南半球（スマホの時間帯で見る）は、天気の季節（雪・花びら・ひまわり・落ち葉）を6か月ずらす。クリスマスは雪なし
   ・メニューの「季節のかざり」でオン・オフ（S.seasonOff）
   ・たしかめ用：URL の #season=xmas（newyear・winter・spring・summer・halloween・autumn・none）。&south で南半球のクリスマス
     #shot= のスクショは、#season がないときは かざりなし
   ・芋のうしろ（設備・スタッフよりも うしろ）に描く。タップはとらない。つぶは30こまで。絵は1回だけ作って とっておく */
const SEA_KS = ['xmas', 'newyear', 'winter', 'spring', 'summer', 'halloween', 'autumn', 'none'];
const SEA_SOUTH = /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Chatham)$|^America\/(Argentina\/|(Sao_Paulo|Santiago|Montevideo|Asuncion|La_Paz|Lima)$)|^Africa\/(Johannesburg|Maputo|Harare)$|^Indian\/Mauritius$/;
const SEA_INK = '#3b2414', SEA_MAX = 30;
let SEA = {k:'none'};
function seaSouth(){ try { return SEA_SOUTH.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e){ return false; } }
/* 日づけから季節。snow：雪をふらせるか */
function seaOf(d, south){
  const md = (d.getMonth() + 1)*100 + d.getDate();
  if (md >= 1201 && md <= 1225) return {k:'xmas', snow:!south};
  if (md <= 107) return {k:'newyear'};
  if (md >= 1015 && md <= 1031) return {k:'halloween'};
  /* 天気の季節：南半球は6か月ずらす（8/31 は 2/31・5/31 は 11/31 になるので、その日も入れる）
     北半球の 12/1〜1/7・10/15〜10/31 は、上のクリスマス・新年・ハロウィンになる */
  const s = south ? ((d.getMonth() + 6) % 12 + 1)*100 + d.getDate() : md;
  if (s >= 1201 || s <= 231) return {k:'winter', snow:true};
  if (s >= 320 && s <= 420) return {k:'spring'};
  if (s >= 720 && s <= 831) return {k:'summer'};
  if (s >= 920 && s <= 1131) return {k:'autumn'};
  return {k:'none'};
}
function seaPick(){
  const u = location.search + location.hash, m = /[#?&]season=([a-z]+)/.exec(u), old = SEA.k + SEA.snow;
  if (m && SEA_KS.includes(m[1])) SEA = {k:m[1], snow:m[1] === 'winter' || (m[1] === 'xmas' && !/[#?&]south/.test(u))};
  else if (/^#shot=/.test(location.hash)) SEA = {k:'none'};
  else SEA = seaOf(new Date(), seaSouth());
  if (SEA.k + SEA.snow !== old) seaReset();
}
const seaOn = () => !S.seasonOff && SEA.k !== 'none';

/* ---------- 絵（コードで描いたドット絵・1回だけ作る） ---------- */
const seaCache = {};
const seaCv = (k, mk) => seaCache[k] || (seaCache[k] = mk().canvas(1));
/* ふちどり：mat が 'h' の点のまわりだけ（もとの絵のふちは そのまま） */
function seaRim(p, mat){
  const add = [];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++){
    if (p.get(x, y)) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => p.mat(x + dx, y + dy) === mat)) add.push([x, y]);
  }
  for (const [x, y] of add) p.set(x, y, SEA_INK, 'ol');
  return p;
}
function seaFlip(p){ const q = new ART.PB(p.w, p.h); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.get(x, y)) q.set(p.w - 1 - x, y, p.get(x, y), p.mat(x, y)); return q; }
/* パートさんのサンタぼうし：頭の上（0〜4行）をかきなおす。さきっぽは右にたれて、白いぽんぽん */
function seaHat(p){
  for (let y = 0; y <= 4; y++) for (let x = 3; x <= 16; x++) p.del(x, y);
  p.fill((x, y) => (x - 9)**2 + (y - 5.7)**2 <= 4.7*4.7 && y < 4.6, '#e2553f', 'h');
  p.set(7, 2, '#ff8a75', 'h'); p.set(8, 1, '#ff8a75', 'h'); p.set(11, 3, '#b8362a', 'h'); p.set(12, 3, '#b8362a', 'h');
  p.rect(11, 1, 3, 1, '#e2553f', 'h'); p.set(13, 1, '#b8362a', 'h');
  p.rect(14, 1, 2, 2, '#ffffff', 'h'); p.set(15, 2, '#dfe5ee', 'h');
  p.rect(4, 4, 11, 1, '#ffffff', 'h'); p.rect(12, 4, 3, 1, '#dfe5ee', 'h');
  return seaRim(p, 'h');
}
function seaWorker(f, lv, ld){
  if (SEA.k !== 'xmas' || S.seasonOff) return ART.worker(f, lv, ld);
  return seaCv('w' + f + lv + ld, () => seaHat(ART.workerPB(f, lv, ld)));
}
/* クリスマスツリー（f でライトがいれかわる） */
const SEA_BULB = ['#ff5a4a', '#ffe066', '#6fd0ff', '#ff9ad0'];
function seaTree(f){
  const p = new ART.PB(13, 14), G1 = '#3f9a4a', GL = '#6fcf62', GD = '#2a6a36';
  p.rect(5, 11, 3, 2, '#8a5228'); p.rect(7, 11, 1, 2, '#5b3a1e');
  p.poly([[6.5, 6], [12.2, 11.2], [.8, 11.2]], G1); p.rect(2, 10, 9, 1, GD);
  p.poly([[6.5, 3.6], [11, 8.2], [2, 8.2]], G1); p.rect(3, 7, 7, 1, GD);
  p.poly([[6.5, 1.4], [9.6, 5.4], [3.4, 5.4]], G1); p.rect(4, 4, 5, 1, GD);
  p.set(5, 3, GL); p.set(4, 6, GL); p.set(3, 9, GL);
  p.set(6, 1, '#fff3a0'); p.set(6, 2, '#ffd23f');
  [[7, 3], [5, 5], [8, 6], [4, 8], [7, 8], [9, 9], [3, 10], [6, 10]].forEach(([x, y], i) => {
    const c = SEA_BULB[i % 4]; p.set(x, y, (i + f) % 2 ? ART.mix(c, G1, .55) : c);
  });
  return p.outline(SEA_INK);
}
/* ひまわりの鉢（花2つ） */
function seaSun(){
  const p = new ART.PB(15, 14), ST = '#4f9a3a', LF = '#6fcf62';
  p.rect(4, 6, 1, 4, ST); p.rect(10, 5, 1, 5, ST); p.set(5, 8, LF); p.set(6, 7, LF); p.set(9, 7, LF); p.set(8, 8, LF);
  for (const [cx, cy] of [[4.5, 4.5], [10.5, 3.5]]){
    p.fill((x, y) => (x - cx)**2 + (y - cy)**2 <= 7.3, (x, y) => (x + y) % 2 ? '#f2a81e' : '#ffd23f');
    p.rect(cx - 1.5, cy - 1.5, 3, 3, '#7a4a1e'); p.set(cx - 1.5, cy - 1.5, '#a8743a');
  }
  p.rect(1, 9, 13, 1, '#d6995e'); p.rect(2, 10, 11, 3, '#b5763e'); p.rect(2, 12, 11, 1, '#8a5228'); p.rect(4, 10, 1, 2, '#c9915a'); p.rect(9, 10, 1, 2, '#c9915a');
  return p.outline(SEA_INK);
}
/* いものランタン（大きいのと小さいの）。くりぬいた顔の中が光る。g で光がゆれる */
function seaJack(g){
  const p = new ART.PB(16, 13), B = '#d9772e', L = '#ef9a48', D = '#a8541f', GW = g ? '#ffd23f' : '#fff3a0', GD = g ? '#f2a81e' : '#ffd23f';
  p.ell(6, 7.4, 5, 4.2, B); p.fill((x, y) => x + y < 10.5 && ((x - 6)/5)**2 + ((y - 7.4)/4.2)**2 <= 1, L); p.fill((x, y) => x + y > 16.5 && ((x - 6)/5)**2 + ((y - 7.4)/4.2)**2 <= 1, D);
  p.set(6, 2, '#5fae5a'); p.set(7, 1, '#86cc7c');
  p.rect(3, 6, 2, 2, GW); p.rect(7, 6, 2, 2, GW); p.set(4, 7, GD); p.set(8, 7, GD);
  p.set(3, 9, GW); p.rect(4, 10, 4, 1, GW); p.set(8, 9, GW); p.set(5, 10, GD);
  p.ell(12.5, 9.3, 2.6, 2.4, B); p.set(11, 8, L); p.set(14, 10, D);
  p.set(12, 6, '#5fae5a');
  p.set(11, 9, GW); p.set(13, 9, GW); p.set(12, 10, GD);
  return p.outline(SEA_INK);
}
/* ちょうちょ（f：はねを ひらく・とじる） */
const SEA_FLY = [['.WW...WW.', 'WWWW.WWWW', 'WSWWBWWSW', '.WWWBWWW.', '..WSBSW..', '..WW.WW..'],
                 ['.........', '..WW.WW..', '..WWBWW..', '..WSBSW..', '...WBW...', '...W.W...']];
function seaFly(f){
  const p = new ART.PB(11, 8), C = {W:'#bfe4ff', S:'#4f8fe0', B:'#3b2414'};
  SEA_FLY[f].forEach((r, y) => [...r].forEach((ch, x) => { if (C[ch]) p.set(x + 1, y + 1, C[ch], ch === 'B' ? 'fx' : 'x'); }));
  p.outline(SEA_INK); p.set(4, 0, SEA_INK, 'fx'); p.set(6, 0, SEA_INK, 'fx');
  return p;
}
/* こうもり（こわくない・まるい）。f：はねが上・下 */
function seaBat(f){
  const p = new ART.PB(13, 9), W = '#5a4878', B = '#73609a';
  if (f === 0){ p.poly([[5, 4], [1, 1.2], [1.6, 4.4], [3, 3.8], [4, 5.6]], W); p.poly([[8, 4], [12, 1.2], [11.4, 4.4], [10, 3.8], [9, 5.6]], W); }
  else { p.poly([[5, 3.4], [.8, 6.6], [2.6, 6], [3.6, 7.2], [5, 5.4]], W); p.poly([[8, 3.4], [12.2, 6.6], [10.4, 6], [9.4, 7.2], [8, 5.4]], W); }
  p.disc(6.5, 4.6, 2.2, B); p.set(5, 2, B); p.set(8, 2, B);
  p.set(5, 4, '#fff3a0'); p.set(8, 4, '#fff3a0'); p.set(6, 6, '#ff9ab8');
  return p.outline('#1a1020');
}
/* 花びら・落ち葉（ふちなしの小さな絵） */
const SEA_PETAL = [['AA..', 'AAAB', '.ABB'], ['.AA.', 'AAAB', '.BB.'], ['..AB', 'AAB.']];
function seaPetal(f){
  const p = new ART.PB(4, 3);
  SEA_PETAL[f].forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') p.set(x, y, ch === 'A' ? '#ffd0e0' : '#ff9ab8'); }));
  return p;
}
const SEA_LEAF = [['#e2553f', '#a8342a'], ['#f2c230', '#c8920f'], ['#c07a3e', '#8a5228']];
function seaLeaf(c, f){
  const p = new ART.PB(4, 3), [A, B] = SEA_LEAF[c];
  (f ? ['.AB.', 'AB..'] : ['.AA.', 'ABBA', '.A..']).forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') p.set(x, y, ch === 'A' ? A : B); }));
  return p;
}
/* 設備の上の雪：いちばん上の点が たいらにならんでいる所だけ、白くする（まん中は1つ上にも） */
function seaCap(id){
  return seaCv('cap:' + id, () => {
    const src = ART.iconCv(id), w = src.width, h = src.height, d = src.getContext('2d').getImageData(0, 0, w, h).data, top = [];
    for (let x = 0; x < w; x++){ let t = -1; for (let y = 0; y < h; y++) if (d[(y*w + x)*4 + 3]){ t = y; break; } top.push(t); }
    const p = new ART.PB(w, h), ok = x => top[x] >= 0 && top[x] < h*.6;
    let x = 0;
    while (x < w){
      if (!ok(x)){ x++; continue; }
      let e = x; while (e + 1 < w && ok(e + 1) && Math.abs(top[e + 1] - top[e]) <= 1) e++;
      if (e - x >= 2) for (let i = x; i <= e; i++){ p.set(i, top[i], '#f4f8ff'); if (i > x && i < e && top[i] > 0) p.set(i, top[i] - 1, '#ffffff'); }
      x = e + 1;
    }
    return p;
  });
}
/* メニューのアイコン：三角の旗のかざり（オフは赤いばつ） */
function seaIcon(on){
  const p = new ART.PB(16, 16), sag = x => 3 + Math.round(Math.sin((x - 1)/13*Math.PI)*1.6);
  for (let x = 1; x <= 14; x++) p.set(x, sag(x), '#8a5228', 'fx');
  [[3.5, '#e2553f'], [7.5, '#f2c230'], [11.5, '#5fae5a']].forEach(([cx, col]) => { const y0 = sag(Math.round(cx)) + 1; p.poly([[cx - 2.3, y0], [cx + 2.3, y0], [cx, y0 + 5.4]], col); });
  p.outline(SEA_INK);
  if (!on) for (let i = 0; i < 4; i++){ p.set(11 + i, 9 + i, '#e2553f', 'fx'); p.set(14 - i, 9 + i, '#e2553f', 'fx'); }
  return p;
}

/* ---------- うごき ---------- */
let seaP = [], seaFx = [], seaBug = null, seaLast = -1, seaChk = 60, seaFill = true, seaFwT = 2, seaCfT = 4, seaBugT = 7, seaStripK = '', seaStrip = [];
function seaReset(){ seaP = []; seaFx = []; seaBug = null; seaFill = true; seaFwT = 2; seaCfT = 4; seaBugT = 6 + Math.random()*4; }
const seaKind = () => SEA.snow ? 'snow' : SEA.k === 'spring' ? 'petal' : SEA.k === 'autumn' ? 'leaf' : null;
/* つぶの数：画面の幅で少しふやす（30こまで） */
const seaN = kind => kind === 'snow' ? clamp(Math.round(AW/6), 18, 26) : kind === 'petal' ? clamp(Math.round(AW/9), 12, 18) : clamp(Math.round(AW/10), 10, 16);
function seaAdd(kind, y, x){
  const p = {kind, x:x == null ? Math.random()*AW : x, y:y == null ? -3 : y, ph:Math.random()*6.3, w:.7 + Math.random()*1.1, c:(Math.random()*3) | 0, vx:0, a:.8};
  if (kind === 'snow'){ p.vy = 5 + Math.random()*6; p.sw = 2 + Math.random()*3; p.s = Math.random() < .35 ? 2 : 1; p.a = .5 + Math.random()*.35; }
  if (kind === 'petal'){ p.vy = 7 + Math.random()*5; p.vx = 2 + Math.random()*4; p.sw = 4 + Math.random()*4; p.a = .85; }
  if (kind === 'leaf'){ p.vy = 8 + Math.random()*5; p.vx = 1 + Math.random()*2; p.sw = 6 + Math.random()*6; p.a = .8; }
  if (kind === 'conf'){ p.vy = 14 + Math.random()*7; p.vx = (Math.random() - .5)*6; p.sw = 5; p.a = .9; p.c = (Math.random()*3) | 0; p.life = 4 + Math.random()*1.5; }
  seaP.push(p);
}
/* 花火：下から小さな玉がのぼって、ぱっと開く */
const SEA_FW = ['#ffd23f', '#ff7aa8', '#7cf2ff', '#9cff7a'], SEA_CONF = ['#ff7aa8', '#7cc8ff', '#9cff7a']; /* 紙ふぶきは金色にしない（レア芋のキラキラ・コインとまちがえないように） */
function seaFire(){
  if (seaP.length + seaFx.length + 13 > SEA_MAX) return;
  const x = 10 + Math.random()*(AW - 20), y = Math.round(G.zoneY*(.32 + Math.random()*.42));
  seaFx.push({r:1, x, y:y + 26, ty:y, vy:-46, col:SEA_FW[(Math.random()*4) | 0]});
}
function seaBurst(f){
  for (let i = 0; i < 12; i++){ const a = i/12*Math.PI*2 + Math.random()*.2, sp = 16 + Math.random()*6; seaFx.push({x:f.x, y:f.ty, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, t:0, max:.8 + Math.random()*.3, col:i % 3 ? f.col : '#ffffff'}); }
}
function seaTick(dt){
  const k = SEA.k, kind = seaKind(), fev = feverT > 0;
  if (seaFill && kind){ for (let i = 0, n = seaN(kind); i < n; i++) seaAdd(kind, Math.random()*G.gateY); }
  seaFill = false;
  for (const p of seaP){
    p.y += p.vy*dt; p.x += (p.vx + Math.sin(T*p.w + p.ph)*p.sw)*dt;
    if (p.x < -4) p.x += AW + 8; else if (p.x > AW + 4) p.x -= AW + 8;
    if (p.y > G.gateY || (p.life && (p.life -= dt) <= 0)) p.dead = true;
  }
  let n = 0; seaP = seaP.filter(p => { if (p.dead) return false; if (p.kind === kind) n++; return true; });
  if (kind){ const max = seaN(kind); while (n++ < max && seaP.length + seaFx.length < SEA_MAX) seaAdd(kind); }
  /* 新年：花火と 金の紙ふぶき（フィーバーのあいだは ひかえる） */
  for (const f of seaFx){
    if (f.r){ f.y += f.vy*dt; if (f.y <= f.ty){ f.dead = true; seaBurst(f); } continue; }
    f.t += dt; f.x += f.vx*dt; f.y += f.vy*dt; f.vx *= 1 - 1.8*dt; f.vy = f.vy*(1 - 1.8*dt) + 12*dt; if (f.t >= f.max) f.dead = true;
  }
  seaFx = seaFx.filter(f => !f.dead);
  if (k === 'newyear' && !fev){
    if ((seaFwT -= dt) <= 0){ seaFwT = 3.5 + Math.random()*4; seaFire(); }
    if ((seaCfT -= dt) <= 0){ seaCfT = 7 + Math.random()*6; const cx = 12 + Math.random()*(AW - 24); for (let i = 0; i < 8 && seaP.length + seaFx.length < SEA_MAX; i++) seaAdd('conf', -2 - Math.random()*12, cx + (Math.random() - .5)*34); }
  }
  /* 夏のちょうちょ・ハロウィンのこうもり：1ぴきずつ、ときどき横切る */
  if (seaBug){
    const b = seaBug; b.t += dt; b.x += b.dir*b.sp*dt; b.y = b.y0 + Math.sin(b.t*b.wv)*b.amp;
    if (b.x < -12 || b.x > AW + 12) seaBug = null;
  } else if ((k === 'summer' || k === 'halloween') && !fev && (seaBugT -= dt) <= 0){
    const bat = k === 'halloween', dir = Math.random() < .5 ? 1 : -1;
    seaBugT = bat ? 14 + Math.random()*12 : 18 + Math.random()*14;
    seaBug = {bat, dir, x:dir > 0 ? -8 : AW + 8, y0:30 + Math.random()*Math.max(10, G.zoneY - 64), t:0, sp:bat ? 26 : 15, wv:bat ? 5 : 2.2, amp:bat ? 5 : 4};
  }
}

/* ---------- 描く ---------- */
function seaPut(c, cx, by){ lc.drawImage(c, Math.round(cx - c.width/2), by - c.height); }
/* レールの外がわに、小さなライトのひも（2コマを1回だけ作る） */
function seaLights(f){
  const key = AH + ':' + G.gateY;
  if (seaStripK !== key){
    seaStripK = key;
    seaStrip = [0, 1].map(ph => { const [c, g] = mk(2, AH);
      for (let i = 0, y = 28; y < G.gateY - 4; i++, y += 11){ const col = SEA_BULB[i % 4], on = (i + ph) % 2 === 0;
        g.fillStyle = '#1f4a2a'; g.fillRect(0, y - 1, 2, 1);
        g.fillStyle = on ? col : ART.mix(col, '#15171c', .6); g.fillRect(0, y, 2, 2);
        if (on){ g.fillStyle = ART.mix(col, '#ffffff', .55); g.fillRect(0, y, 1, 1); } }
      return c; });
  }
  lc.drawImage(seaStrip[f], G.x0 - 1, 0); lc.drawImage(seaStrip[f], G.x1 - 1, 0);
}
/* drawScene から（設備より前・芋より うしろ） */
function seaBack(){
  const dt = seaLast < 0 ? 0 : Math.min(.05, Math.max(0, T - seaLast)); seaLast = T;
  if ((seaChk -= dt) <= 0){ seaChk = 60; seaPick(); }
  if (!seaOn()) return;
  seaTick(dt);
  const k = SEA.k, f = ((T*1.6) | 0) % 2, by = G.zoneY - 9, L = G.x0 - 9, R = G.x1 + 9, a0 = feverT > 0 ? .45 : 1;
  if (k === 'xmas'){ seaLights(f); seaPut(seaCv('tree' + f, () => seaTree(f)), L, by); }
  if (k === 'summer'){ seaPut(seaCv('sun', seaSun), L, by); seaPut(seaCv('sunR', () => seaFlip(seaSun())), R, by); }
  if (k === 'halloween'){ const g = ((T*2.7) | 0) % 3 ? 0 : 1; seaPut(seaCv('jack' + g, () => seaJack(g)), L, by); seaPut(seaCv('jackR' + g, () => seaFlip(seaJack(g))), R, by); }
  for (const p of seaP){
    lc.globalAlpha = p.a*a0*(p.life ? Math.min(1, p.life) : 1); const x = Math.round(p.x), y = Math.round(p.y);
    if (p.kind === 'snow'){ lc.fillStyle = '#ffffff'; lc.fillRect(x, y, p.s, p.s); }
    else if (p.kind === 'petal'){ const fr = ((T*3 + p.ph) | 0) % 3; lc.drawImage(seaCv('pt' + fr, () => seaPetal(fr)), x, y); }
    else if (p.kind === 'leaf'){ const fr = ((T*2.4 + p.ph) | 0) % 2; lc.drawImage(seaCv('lf' + p.c + fr, () => seaLeaf(p.c, fr)), x, y); }
    else { lc.fillStyle = SEA_CONF[p.c]; if (Math.sin(T*9 + p.ph) > 0) lc.fillRect(x, y, 2, 1); else lc.fillRect(x, y, 1, 2); }
  }
  for (const q of seaFx){
    if (q.r){ lc.globalAlpha = .8*a0; lc.fillStyle = '#fff3d0'; lc.fillRect(Math.round(q.x), Math.round(q.y), 1, 2); continue; }
    lc.globalAlpha = (1 - q.t/q.max)*.9*a0; lc.fillStyle = q.col; lc.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
  }
  if (seaBug){
    const b = seaBug, fr = ((T*(b.bat ? 8 : 6)) | 0) % 2, c = b.bat ? seaCv('bat' + fr, () => seaBat(fr)) : seaCv('fly' + fr, () => seaFly(fr));
    lc.globalAlpha = .9; lc.drawImage(c, Math.round(b.x - c.width/2), Math.round(b.y - c.height/2));
  }
  lc.globalAlpha = 1;
}
/* drawPanels から：雪の日は、設備の上に雪 */
const SEA_NOCAP = ['sky', 'bang', 'imo', 'gate', 'dream', 'multi'];
function seaPanel(id, x, y){ if (SEA.snow && seaOn() && !SEA_NOCAP.includes(id)) lc.drawImage(seaCap(id), x, y); }

/* ---------- メニュー ---------- */
function seaMenu(){
  const on = !S.seasonOff;
  $('seaToggle').setAttribute('aria-pressed', String(on)); $('seaState').textContent = t(on ? 'ui.on' : 'ui.off');
  setImg($('seaIco'), 'i:sea' + (on ? 'On' : 'Off'), () => seaIcon(on), A);
}
$('seaToggle').addEventListener('click', () => { S.seasonOff = !S.seasonOff; ensureAudio(); seaReset(); seaMenu(); save(); SFX.sel(); });
window.addEventListener('hashchange', seaPick);
seaPick();
