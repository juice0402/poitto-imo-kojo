/* ---------- ver 3.2 の新しい芋（53しゅるい・2026-12-07 ぽぽち）。PAL・POT・XA・XB に足す ----------
   XA はりんかくの前（りんかくがつく）、XB はりんかくのあと（つかない）。face:'none' の芋は XB で顔を描く */
const fpos = (sp, S) => { const W = sp.w, s = sp.s ?? (W % 2 === 0 ? 2.5 : 2), eL = Math.round(W/2 - .5 - s), OX = sp.fxo || 0, even = W % 2 === 0;
  return {eL: eL + OX, er: W - 1 - eL + OX, ey: Math.floor(S.cy + (sp.fy || 0)) - 1, c0: (even ? W/2 : (W - 1)/2) + OX, even}; };
const dot = (pb, pts, c, mat = 'face') => { for (const [x, y] of pts) pb.set(x, y, c, mat); };
/* まわりのかざりを、からだの外にだけ描く（からだの上は描かない） */
const outside = (pb, ins, fn, col, mat) => pb.fill((x, y) => fn(x, y) && !ins(Math.floor(x), Math.floor(y)), col, mat);

Object.assign(PAL, {
  glass2:{o:'#5f9ec4', d:'#b8e4f8b0', b:'#e8f8ff66', l:'#ffffff90', h:'#ffffffe8'},
  shade: {o:'#5c5c78', d:'#17171f', b:'#22222e', l:'#2e2e3e', h:'#45455a'},
  kelp:  {o:'#12321e', d:'#2a6a3a', b:'#3e8a4c', l:'#5aaa62', h:'#9ad49a'},
  dust:  {o:'#45455a', d:'#8e8e80', b:'#b6b6a2', l:'#d6d6c2', h:'#f2f2e2'},
});

Object.assign(POT, {
  /* はじまりの畑 */
  kaigi:   {w:18,h:19, cy:9.5, rx:7.4, ry:7.2, wob:.04, ph:.8, pal:'tan', face:'serious', fy:-1.5, extra:'tie'},
  getsuyou:{w:18,h:16, shape:'egg', k:.12, rx:7.6, ry:6.4, pal:'pale', face:'none', extra:'getsu'},
  satori:  {w:22,h:20, cy:11.5, rx:7, ry:6.4, wob:.03, ph:1.5, pal:'pale', face:'none', extra:'satori'},
  gunte:   {w:18,h:20, shape:'combo', S:[9,12.5,5,4.5], b:[[4.5,7,1.5,3.6],[7.5,5.2,1.5,4],[10.5,5.6,1.5,3.8],[13.5,7.6,1.5,3.2]],
            ps:[[[3.4,7.6],[14.6,7.6],[14.8,13],[14,17.6],[4,17.6],[3.2,13]], [[13.6,10.4],[16.4,7.6],[17.4,8.6],[15,13.6]]], pal:'snow', face:'worry', extra:'gunte'},
  /* やまの畑 */
  yamabiko:{w:22,h:15, cx:8.6, rx:6.8, ry:6, wob:.04, ph:1, pal:'tan', face:'oh', fxo:-2, extra:'echo'},
  tozan:   {w:21,h:17, cx:9, cy:9, rx:7, ry:6.6, wob:.04, ph:.5, pal:'tan', face:'happy', fxo:-1, extra:'pack'},
  onsen:   {w:18,h:20, cy:12.4, rx:7.4, ry:6.2, wob:.03, ph:2.2, pal:'pale', face:'sleep', extra:'towel'},
  matsubokkuri:{w:14,h:19, shape:'egg', k:-.22, cy:9.4, rx:5.8, ry:8, pal:'wood', face:'small', fy:-1, extra:'cone'},
  /* ふしぎな畑 */
  sakasa:  {w:18,h:19, cy:11.8, rx:7.4, ry:6, wob:.05, ph:3.6, pal:'tan', face:'none', extra:'sakasa'},
  dejavu:  {w:24,h:15, cx:15.6, rx:7, ry:6, wob:.05, ph:2.2, pal:'lilac', face:'poker', fxo:4, extra:'dejavu'},
  toumei:  {w:16,h:15, rx:6.8, ry:6, wob:.04, ph:1.4, pal:'glass2', face:'smile', spk:[[2,2,1],[-3,-3,1]]},
  kage:    {w:19,h:13, rx:8, ry:5, wob:.05, ph:.6, pal:'shade', face:'peek'},
  /* うみべの畑 */
  umore:   {w:22,h:16, cx:11, cy:7.4, rx:6.4, ry:5.8, wob:.04, ph:1.7, pal:'tan', face:'happy', fy:-1, extra:'sand'},
  ukiwa:   {w:22,h:18, cx:11, cy:8, rx:6.4, ry:6.2, pal:'tan', face:'happy', fy:-1, extra:'ukiwa'},
  fune:    {w:18,h:23, cy:16.6, rx:7.4, ry:5.4, wob:.03, ph:.9, pal:'tan', face:'proud', extra:'sail'},
  wakame:  {w:20,h:18, shape:'bump', cy:10, rx:7, ry:5.6, n:10, k:.16, pal:'kelp', face:'small', extra:'kelp'},
  /* 星ふる畑 */
  negai:   {w:20,h:18, cx:9, cy:11, rx:7, ry:6, wob:.04, ph:2.6, pal:'pale', face:'kira', fxo:-1, extra:'wish'},
  seiza:   {w:18,h:16, rx:7.6, ry:6.4, wob:.04, ph:1.9, pal:'night', face:'smile', eye:'#f0f4ff', mouth:'#f0f4ff', extra:'seiza'},
  uranai:  {w:20,h:23, cy:10.6, rx:7, ry:6.2, wob:.03, ph:.4, pal:'tan', face:'kira', extra:'urana'},
  hoshikuzu:{w:16,h:15, shape:'poly', sharp:1, pts:[[2,7],[6,2.2],[9,4.6],[13.6,1.6],[12.4,7],[14.6,11.8],[9,12.6],[5.4,13.6],[3.4,10.6]], pal:'dust', face:'tiny', extra:'kuzu'},
  /* 黄金の畑 */
  chokin:  {w:18,h:19, cy:11.4, rx:7.6, ry:6.4, wob:.04, ph:1.1, pal:'pale', face:'happy', extra:'chokin'},
  okanemochi:{w:18,h:19, cy:8.2, rx:7.4, ry:6, wob:.04, ph:2, pal:'tan', face:'proud', extra:'kutsu'},
  kinzou:  {w:24,h:22, shape:'combo', b:[[6.4,16.4,4.4,3.8]], pal:'tan', face:'proud', s:1.5, fxo:-5, extra:'zou'},
  nisekin: {w:18,h:16, rx:7.6, ry:6, wob:.06, ph:2.4, pal:'gold', face:'sweat', extra:'nise'},
  tsutsumi:{w:24,h:13, shape:'poly', pts:[[5,3],[9,1.6],[14,2.6],[19,1.8],[19.6,6],[19,10.6],[14,11.4],[9,10.4],[5,11],[4.4,6.6]], pal:'gold', face:'worry', s:1.5, extra:'tsutsumi'},
});

Object.assign(XA, {
  satori(pb, S, sp, P, ins){ /* うしろの光（上のほうだけ） */
    outside(pb, ins, (x, y) => { const d = Math.hypot(x - S.cx, y - S.cy), a = Math.atan2(y - S.cy, x - S.cx); return y < S.cy + 2 && ((d > 8.3 && d < 9.3) || (d > 9.8 && d < 11 && Math.floor((a + Math.PI)*12/Math.PI) % 2 === 0)); },
      (x, y) => Math.hypot(x + .5 - S.cx, y + .5 - S.cy) < 9.5 ? '#ffe9a0' : '#fff6cc', 'fx'); },
  echo(){},
  pack(pb, S, sp, P, ins){ outside(pb, ins, (x, y) => x > 13.6 && x < 19.6 && y > 3.6 && y < 14.2 && !((x < 14.6 || x > 18.6) && (y < 4.6 || y > 13.2)), (x, y) => y < 6 ? '#b02e1e' : x > 18 ? '#a82a1a' : '#d8462e', 'red');
    pb.rect(15, 9, 3, 3, '#b02e1e', 'red'); pb.set(16, 9, '#f0c040', 'red'); },
  towel(pb, S){ const t = Math.round(S.cy - S.hy); for (let y = t - 2; y <= t; y++) for (let x = 5; x <= 12; x++){ if (y === t - 2 && (x === 5 || x === 12)) continue; pb.set(x, y, y === t - 1 ? '#8ac4ec' : '#ffffff', 'wrap'); } },
  sakasa(pb, S, sp, P, ins){ sprouts(pb, ins, S); },
  sand(pb, S, sp, P, ins, W, H){ pb.fill((x, y) => ((x - S.cx)/10.4)**2 + ((y - 14.8)/4.8)**2 <= 1 && y < H - 1, (x, y) => hsh(x, y) % 7 === 0 ? '#c8a462' : y < 11 ? '#fff0c0' : y > 12 ? '#e4c47e' : '#f2dc9c', 'cream'); },
  ukiwa(pb, S){ const cx = S.cx, cy = 11.8;
    pb.fill((x, y) => { const o = ((x - cx)/10.2)**2 + ((y - cy)/3.8)**2 <= 1, i = ((x - cx)/6.6)**2 + ((y - cy)/1.6)**2 <= 1; return o && !i && (y >= cy || !pb.get(Math.floor(x), Math.floor(y))); },
      (x, y) => { const a = Math.atan2((y + .5 - cy)/3.8, (x + .5 - cx)/10.2), red = Math.floor((a + Math.PI)/(Math.PI/4)) % 2 === 0, lo = y + .5 > cy + 2; return red ? (lo ? '#b8302a' : '#e8443a') : (lo ? '#d8d0c8' : '#fff8f0'); }, 'red'); },
  sail(pb){ pb.rect(8, 2, 1, 10, '#7a4520', 'wood'); pb.poly([[9.2, 2.4], [9.2, 10.8], [16, 10.8]], (x, y) => x < 11 ? '#dfe6ee' : '#fffaf0', 'wrap'); pb.rect(5, 2, 3, 2, '#e8443a', 'red'); },
  kelp(pb, S, sp, P, ins){ for (const [x0, y0, dir, len] of [[5, 6, -1, 5], [10, 5, -1, 5], [14.5, 6, -1, 4], [4, 13, 1, 3], [15, 13, 1, 3]])
    for (let i = 0; i < len; i++){ const y = y0 + dir*i, x = Math.round(x0 + Math.sin(i*1.4 + x0)*1.1); for (const dx of [0, 1]) if (!ins(x + dx, y)) pb.set(x + dx, y, dx ? '#2a6a3a' : '#4e9a58', 'sprout'); } },
  urana(pb, S){ /* 頭の布と、水晶玉 */
    pb.fill((x, y) => ((x - S.cx)/(S.hx + 1.2))**2 + ((y - S.cy + 1.2)/(S.hy + 1))**2 <= 1 && y < S.cy - 3, (x, y) => y < S.cy - 7 ? '#b07ad8' : y > S.cy - 4.5 ? '#5a2a8a' : '#7a3ab0', 'hat');
    pb.disc(15.2, 18.4, 3.4, (x, y) => { const L = -((x + .5 - 15.2)*.6 + (y + .5 - 18.4)*.8)/3.4; return L > .55 ? '#f0f8ff' : L > .1 ? '#b4e0f8' : L > -.45 ? '#8ac0e8' : '#5a8ac0'; }, 'glass');
    pb.rect(12, 21, 7, 1, '#8a4a2a', 'wood'); pb.rect(13, 20, 5, 1, '#a8642e', 'wood'); },
  kutsu(pb, S, sp, P){ for (const x of [6, 10]) pb.rect(x, 14, 2, 2, P.b, 'body');
    for (const cx of [5.6, 11.4]) pb.ell(cx, 16.4, 2.6, 1.3, (x, y) => gsh(x, y, cx, 16, 2.6), 'gold'); },
  zou(pb){ pb.rect(11, 15, 11, 6, '#9aa0aa', 'plate'); pb.rect(11, 15, 11, 1, '#c8ccd4', 'plate'); pb.rect(11, 18, 11, 1, '#7a808a', 'plate');
    pb.disc(16.5, 8.8, 5.6, (x, y) => gsh(x, y, 16.5, 8.8, 5.6), 'gold'); },
  tsutsumi(pb, S){ for (const s of [-1, 1]){ const x0 = s < 0 ? 5 : 19.2; pb.fill(BF(pb, (x, y) => { const d = (x - x0)*s; return d > 0 && d < 4.6 && Math.abs(y - 6.5) < 1 + d*.9; }), (x, y) => (x + y) % 3 ? '#ffd84a' : '#e8a818', 'gold'); } },
  chokin(pb){ pb.disc(9, 3.4, 2.6, (x, y) => gsh(x, y, 9, 3.4, 2.6), 'gold'); },
});

Object.assign(XB, {
  tie(pb, S, sp){ const c = sp.w/2;
    dot(pb, [[c - 3, 12], [c - 2, 12], [c - 2, 13], [c + 2, 12], [c + 1, 12], [c + 1, 13]], '#ffffff', 'body');
    dot(pb, [[c - 1, 12], [c, 12], [c - 1, 14], [c, 14], [c - 1, 16], [c, 16]], '#c8323a', 'body');
    dot(pb, [[c - 1, 13], [c, 13], [c - 2, 15], [c - 1, 15], [c, 15], [c + 1, 15]], '#9a1e28', 'body'); dot(pb, [[c, 15]], '#f0c040', 'body'); },
  getsu(pb, S, sp, P, ins){ const f = fpos(sp, S), bag = mix(P.d, '#6a4a9a', .55);
    for (let x = 2; x < pb.w - 2; x++) if (x % 3 === 1) for (let y = 0; y < f.ey - 1; y++) if (ins(x, y) && y > S.cy - S.hy + 1) pb.set(x, y, mix(pb.get(x, y), '#5a4a8a', .45), 'body');
    for (const [a, b] of [[f.eL - 1, f.eL], [f.er + 1, f.er]]){ dot(pb, [[a, f.ey], [b, f.ey], [b, f.ey + 1]], EYE); dot(pb, [[a, f.ey + 2], [b, f.ey + 2]], bag); }
    dot(pb, [[f.c0 - 2, f.ey + 4], [f.c0 - 1, f.ey + 4], [f.c0, f.ey + 4], [f.c0 + 1, f.ey + 4]], MOUTH); },
  satori(pb, S, sp){ const f = fpos(sp, S);
    for (const x of [f.eL, f.er]) dot(pb, [[x - 1, f.ey], [x, f.ey + 1], [x + 1, f.ey]], EYE);
    dot(pb, [[f.eL - 2, f.ey + 2], [f.er + 2, f.ey + 2]], PINK);
    dot(pb, [[f.c0 - 2, f.ey + 3], [f.c0 - 1, f.ey + 4], [f.c0, f.ey + 4], [f.c0 + 1, f.ey + 3]], MOUTH); },
  gunte(pb, S, sp, P, ins){ for (let x = 3; x <= 15; x++) for (let y = 15; y <= 17; y++) if (ins(x, y)) pb.set(x, y, y === 15 ? '#e0a028' : x % 2 ? '#ffffff' : '#d4dae4', 'body');
    for (const [x, y0] of [[6, 3], [9, 2], [12, 4]]) for (let y = y0; y <= 9; y++) if (ins(x, y)) pb.set(x, y, y < 8 ? P.o : P.d, 'body');
    for (const [x, y] of [[14, 11], [14, 12], [15, 13]]) if (ins(x, y)) pb.set(x, y, P.d, 'body'); },
  echo(pb){ for (const [r, c] of [[4.2, '#ffffff'], [6.6, '#ffffffa0'], [9, '#ffffff58']]) for (let a = -.9; a <= .9; a += .12) pb.set(Math.round(12.4 + Math.cos(a)*r), Math.round(7.4 + Math.sin(a)*r*1.1), c, 'fx'); },
  pack(pb){ for (let y = 4; y <= 11; y++) pb.set(13, y, '#8a2418', 'body'); },
  towel(pb){ for (const x0 of [2, 15]) for (let i = 0; i < 5; i++) pb.set(x0 + (i % 2), 9 - i, i > 2 ? '#ffffff70' : '#ffffffb0', 'fx'); },
  cone(pb, S, sp, P, ins){ for (let y = 0; y < pb.h; y++) for (let x = 0; x < pb.w; x++){ if (!ins(x, y)) continue;
    if ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0) pb.set(x, y, P.d, 'body'); else if ((x + y) % 4 === 2 && (x - y + 400) % 4 === 2 && y < S.cy) pb.set(x, y, P.l, 'body'); } },
  sakasa(pb, S, sp, P){ const f = fpos(sp, S);
    for (const x of [f.eL, f.er]) dot(pb, [[x, f.ey], [x, f.ey + 1]], EYE);
    dot(pb, [[f.eL - 2, f.ey + 2], [f.eL - 1, f.ey + 2], [f.er + 1, f.ey + 2], [f.er + 2, f.ey + 2]], PINK);
    dot(pb, [[f.c0 - 1, f.ey + 2], [f.c0, f.ey + 2]], MOUTH);
    const W = pb.w, H = pb.h; for (let y = 0; y < H/2 - .5; y++) for (let x = 0; x < W; x++){ const i = y*W + x, j = (H - 1 - y)*W + x; [pb.c[i], pb.c[j]] = [pb.c[j], pb.c[i]]; [pb.m[i], pb.m[j]] = [pb.m[j], pb.m[i]]; } },
  dejavu(pb, S){ for (const [dx, c] of [[4.5, '#dcb0ec90'], [9, '#dcb0ec48']]) pb.fill(BF(pb, (x, y) => S.f(x + dx, y)), c, 'fx'); },
  sand(){},
  wish(pb){ dot(pb, [[14, 3], [15, 2], [16, 1], [17, 0]], '#fff4c8', 'fx'); dot(pb, [[15, 3], [16, 2], [17, 1]], '#ffffff90', 'fx');
    dot(pb, [[12, 3], [13, 4], [12, 5], [11, 4]], '#ffd23a', 'fx'); dot(pb, [[12, 4]], '#fff6c0', 'fx'); dot(pb, [[12, 2], [10, 4], [14, 4], [12, 6]], '#ffe27a', 'fx'); },
  seiza(pb, S){ const P2 = [[-5, -2.5], [-2.5, -4.5], [1.5, -4], [4.5, -1.5], [5.5, 2.5], [3, 4.5]].map(([a, b]) => [Math.floor(S.cx + a), Math.floor(S.cy + b)]);
    for (let i = 0; i < P2.length - 1; i++) pb.line(...P2[i], ...P2[i + 1], '#5a72c8', 'body');
    P2.forEach(([x, y], i) => pb.set(x, y, i === 2 ? '#ffe27a' : '#ffffff', 'body')); },
  urana(pb, S){ pb.set(Math.round(S.cx) - 1, Math.round(S.cy - S.hy) + 1, '#ffd84a', 'hat'); pb.set(13, 17, '#ffffff', 'fx'); pb.set(16, 19, '#c8a0ff', 'fx'); },
  kuzu(pb){ dot(pb, [[1, 2], [14, 0], [15, 6], [0, 13], [12, 14]], '#d6d6c2', 'fx'); },
  chokin(pb){ for (let x = 6; x <= 11; x++){ pb.set(x, 6, '#3a2010', 'body'); pb.set(x, 7, '#c58b4b', 'body'); } },
  kutsu(pb){ dot(pb, [[4, 16], [10, 16]], '#fffce8', 'fx'); },
  zou(pb){ const D = '#9a6208'; for (const x of [14, 19]) dot(pb, [[x - 1, 8], [x, 7], [x + 1, 8]], D, 'fx'); dot(pb, [[15, 10], [16, 11], [17, 11], [18, 10]], D, 'fx'); spk(pb, 21, 3, 1); spk(pb, 12, 2, 1); },
  nise(pb, S, sp, P, ins, W, H, at){ for (const [dx, dy, w, h] of [[-5, -1, 2, 2], [3, 3, 2, 1], [-1, 4, 3, 1], [4.5, -3, 1, 2], [-3, -4, 2, 1]]){ at(dx, dy, PAL.tan.b, w, h); at(dx, dy + h - 1, PAL.tan.d); }
    dot(pb, [[Math.floor(S.cx) - 3, Math.floor(S.cy + S.hy) + 1], [Math.floor(S.cx) + 2, Math.floor(S.cy + S.hy) + 1], [Math.floor(S.cx) + 2, Math.floor(S.cy + S.hy) + 2]], '#f2ba1e', 'fx'); },
  tsutsumi(pb, S, sp, P, ins){ for (let y = 0; y < pb.h; y++) for (let x = 0; x < pb.w; x++) if (ins(x, y)){ const h = hsh(x, y) % 9; if (h === 0) pb.set(x, y, '#cb8a10', 'body'); else if (h === 1) pb.set(x, y, '#fff0a0', 'body'); } },
});

/* ---------- 後半：宝石の畑〜伝説の畑 ---------- */
Object.assign(PAL, {
  velvet:{o:'#1a0e2a', d:'#3a1e52', b:'#5a2e7a', l:'#7a4aa0', h:'#b48ad0'},
  cloudy:{o:'#2a2c30', d:'#5e6168', b:'#777a82', l:'#8a8d95', h:'#9a9da5'},
  senbei:{o:'#4a2a10', d:'#a8682c', b:'#d0944a', l:'#e8b870', h:'#fff0c8'},
  melt:  {o:'#7a3a5a', d:'#f0a0c0', b:'#ffc4d8', l:'#ffe0ec', h:'#ffffff'},
  sloth: {o:'#3a2e22', d:'#7a6650', b:'#a08a6e', l:'#c0aa8a', h:'#e0d0b4'},
  fluff: {o:'#5a4e46', d:'#a0948a', b:'#c8beb4', l:'#e2dad2', h:'#f4f0ea'},
  bone:  {o:'#5a4a3a', d:'#cfc2a8', b:'#ece2cc', l:'#f8f2e2', h:'#ffffff'},
  plastic:{o:'#0a0a10', d:'#1e2028', b:'#2e3038', l:'#464a56', h:'#6a6e7a'},
  rustm: {o:'#3a1a0a', d:'#7a4a2a', b:'#a06a42', l:'#c08a5a', h:'#e0b080'},
});

Object.assign(POT, {
  /* 宝石の畑 */
  biidama: {w:15,h:15, rx:6.4, ry:6.4, pal:'crystal', col:'clear', face:'small', extra:'biidama'},
  kantei:  {w:18,h:16, rx:7.6, ry:6.4, wob:.04, ph:2.8, pal:'tan', face:'serious', extra:'loupe'},
  mirrorball:{w:17,h:21, cy:13, rx:6.8, ry:6.8, pal:'silver', face:'happy', extra:'mball'},
  karabako:{w:18,h:18, shape:'combo', S:[9,13.4,6.5,3.5], ps:[[[2.5,9.4],[15.5,9.4],[15.5,16.6],[2.5,16.6]], [[3.4,2.4],[14.6,2.4],[15.6,9],[2.4,9]]], pal:'velvet', face:'small', eye:'#fff0f0', mouth:'#fff0f0', extra:'hako'},
  kumori:  {w:18,h:15, shape:'poly', pts:[[5,2],[13,2],[16.4,7],[13,13.4],[5,13.4],[1.6,7]], pal:'cloudy', face:'proud', extra:'kumori'},
  /* おかしの畑 */
  senbei:  {w:22,h:13, rx:9.6, ry:4.8, pal:'senbei', face:'happy', extra:'senbei'},
  ajimi:   {w:18,h:16, rx:7.6, ry:6.4, wob:.05, ph:.9, pal:'pale', face:'grin', extra:'ajimi'},
  okashinoie:{w:20,h:21, shape:'poly', sharp:1, pts:[[2.5,9.4],[10,1.6],[17.5,9.4],[17.5,19.6],[2.5,19.6]], pal:'caramel', face:'tiny', s:1.5, fy:3.5, extra:'ie'},
  tokeaisu:{w:22,h:18, shape:'combo', b:[[11,13,9.4,3.4],[5,12.2,3.4,2.6],[16.6,12.4,3.6,2.4]], pal:'melt', face:'sweat', extra:'bou'},
  /* どうぶつの畑 */
  hoobukuro:{w:20,h:16, shape:'combo', S:[10,8,6.6,6.2], b:[[10,7.8,6.4,6],[4.4,10,3.2,3],[15.6,10,3.2,3]], pal:'pale', face:'smile', extra:'hoho'},
  namakemono:{w:20,h:22, cy:14.2, rx:7, ry:6, wob:.04, ph:1.1, pal:'sloth', face:'sleep', extra:'sloth'},
  kujaku:  {w:24,h:22, cx:12, cy:15.4, rx:6, ry:5.4, wob:.03, ph:.5, pal:'tan', face:'proud', extra:'kujaku'},
  kedama:  {w:18,h:16, shape:'bump', rx:7.4, ry:6.2, n:16, k:.14, pal:'fluff', face:'sleep', extra:'kedama'},
  hone:    {w:22,h:13, shape:'combo', S:[11,6.5,6,2.6], b:[[3.6,4.2,2.4,2.4],[3.6,8.8,2.4,2.4],[18.4,4.2,2.4,2.4],[18.4,8.8,2.4,2.4]], ps:[[[3.6,4],[18.4,4],[18.4,9.2],[3.6,9.2]]], pal:'bone', face:'sweat', s:1.5},
  /* 宇宙の畑 */
  mujuryoku:{w:16,h:22, cy:7.6, rx:6.6, ry:6, wob:.04, ph:1.3, pal:'pale', face:'oh', extra:'himo'},
  hikoushi:{w:20,h:20, cy:9.6, rx:6, ry:5.6, pal:'tan', face:'small', extra:'helmet'},
  tenmon:  {w:20,h:22, cy:15, rx:7.4, ry:5.8, wob:.03, ph:2.2, pal:'tan', face:'kira', extra:'dome'},
  karabukuro:{w:16,h:20, shape:'poly', pts:[[3,2.6],[13,2.6],[13.6,17],[12.6,18.4],[3.4,18.4],[2.4,17]], pal:'silver', face:'worry', extra:'pouch'},
  crater:  {w:18,h:15, shape:'bump', rx:7.6, ry:6, n:7, k:.06, pal:'stone', face:'proud', extra:'crater'},
  /* からくりの畑 */
  bikkuri: {w:18,h:24, cy:6.6, rx:6.2, ry:5.2, wob:.03, ph:.2, pal:'tan', face:'oh', extra:'bikkuri'},
  tokei:   {w:20,h:21, cy:12, rx:7.6, ry:7, wob:.03, ph:.7, pal:'tan', face:'smile', fy:-3.5, extra:'tokei'},
  gattai:  {w:24,h:23, shape:'combo', S:[12,12.6,5,4.2], b:[[12,12.6,5.2,4.4],[12,5,3.8,3.2],[4.8,9.6,2.8,2.4],[19.4,8,2.8,2.4],[12,19.4,4.6,2.8]], pal:'tan', face:'serious', s:1.5, fy:-7.6, extra:'gattai'},
  remocon: {w:12,h:22, shape:'poly', pts:[[2.4,1.6],[9.6,1.6],[10.4,3],[10.4,20],[9.4,20.6],[2.6,20.6],[1.6,20],[1.6,3]], pal:'plastic', face:'small', s:1.5, fy:-6, eye:'#e8ecf4', mouth:'#e8ecf4', extra:'remocon'},
  /* 伝説の畑 */
  yuusha:  {w:24,h:20, cx:12, cy:11.4, rx:6.6, ry:6.2, wob:.04, ph:1.2, pal:'tan', face:'serious', extra:'yuusha'},
  kataribe:{w:22,h:20, cx:11, cy:10, rx:7, ry:6.4, wob:.04, ph:.3, pal:'pale', face:'stache', extra:'kataribe'},
  sennin:  {w:22,h:24, cx:11, cy:10.6, rx:6.4, ry:5.8, wob:.03, ph:2.6, pal:'pale', face:'none', extra:'sennin'},
  nisedensetsu:{w:18,h:19, cy:11.4, rx:7.6, ry:6.4, wob:.05, ph:1.6, pal:'tan', face:'proud', extra:'nisedensetsu'},
  sabiken: {w:12,h:24, shape:'poly', sharp:1, pts:[[6,0.8],[9,3.4],[9,15.6],[11.4,15.6],[11.4,17.6],[7.4,17.6],[7.4,21],[8,21],[8,23],[4,23],[4,21],[4.6,21],[4.6,17.6],[0.6,17.6],[0.6,15.6],[3,15.6],[3,3.4]], pal:'rustm', face:'worry', s:1.5, fy:-5, extra:'sabiken'},
});

Object.assign(XA, {
  mball(pb){ for (let y = 0; y <= 6; y++) pb.set(8, y, '#8a8a96', 'metal'); },
  senbei(){},
  bou(pb){ pb.rect(6, 2, 2, 10, '#e0b878', 'wood'); pb.rect(7, 2, 1, 10, '#b88a50', 'wood'); pb.set(6, 1, '#e0b878', 'wood'); },
  hoho(pb){ for (const x of [5, 15]){ pb.disc(x, 2.8, 1.8, '#e9b972', 'ear'); pb.set(x - (x < 10 ? 0 : 1), 2, '#f48c8c', 'ear'); } },
  sloth(pb, S, sp, P){ pb.rect(0, 2, 20, 2, '#a8642e', 'wood'); pb.rect(0, 3, 20, 1, '#7a4520', 'wood'); for (const x of [2, 9, 16]) pb.rect(x, 1, 2, 1, '#6aaa3a', 'sprout');
    for (const s of [-1, 1]){ const x0 = S.cx + s*5.6, x1 = S.cx + s*4.4; for (let y = 4; y <= 10; y++){ const x = Math.round(x0 + (x1 - x0)*(10 - y)/6) - (s > 0 ? 1 : 0); pb.set(x, y, P.b, 'body'); pb.set(x + 1, y, P.d, 'body'); } } },
  kujaku(pb, S){ pb.fill(BF(pb, (x, y) => { const d = Math.hypot(x - S.cx, y - S.cy); return d < 11.2 && y < S.cy + 2.5; }), (x, y) => {
      const dx = x + .5 - S.cx, dy = y + .5 - S.cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), k = Math.round(a/.42), ea = k*.42, ex = S.cx + Math.cos(ea)*8.8, ey = S.cy + Math.sin(ea)*8.8, e = Math.hypot(x + .5 - ex, y + .5 - ey);
      if (d > 7 && e < 1.1) return '#2a4ad0'; if (d > 7 && e < 2) return '#f0c040'; return Math.floor((a + 4)*7.5) % 2 ? '#2a9a8a' : '#46b8a4'; }, 'wingf');
    pb.line(S.cx - .5, S.cy - S.hy, S.cx - .5, S.cy - S.hy - 3, '#2a6a8a', 'wingf'); pb.set(Math.round(S.cx) - 1, Math.round(S.cy - S.hy) - 4, '#2a4ad0', 'wingf'); },
  dome(pb, S){ const c = S.cx, b = S.cy - S.hy + 1.2;
    pb.line(c + 1, b - 3, c + 6, b - 8, '#3a4a6a', 'metal'); pb.line(c + 2, b - 3, c + 7, b - 8, '#56688a', 'metal'); pb.rect(Math.round(c + 6), Math.round(b - 10), 2, 2, '#9ad0f0', 'glass');
    pb.fill((x, y) => (x - c)**2 + (y - b)**2 <= 25 && y < b, (x, y) => Math.abs(x + .5 - c) < 1 ? '#2a3448' : x < c - 1 ? '#d5dbe2' : '#a8b0bb', 'metal'); },
  bikkuri(pb){ for (let y = 12; y <= 15; y++) pb.rect(y % 2 ? 7 : 9, y, 2, 1, '#9aa4b0', 'metal');
    pb.rect(2, 15, 14, 8, '#d8443a', 'red'); pb.rect(2, 15, 14, 1, '#f0c040', 'red'); pb.rect(2, 22, 14, 1, '#a8302a', 'red'); pb.rect(14, 16, 2, 6, '#b8382e', 'red'); pb.rect(0, 9, 2, 6, '#e8584a', 'red'); },
  tokei(pb){ for (const x of [4.6, 15.4]) pb.fill((xx, yy) => (xx - x)**2 + (yy - 5.4)**2 <= 7 && yy < 5.6, (xx, yy) => gsh(xx, yy, x, 5, 2.6), 'gold');
    pb.rect(9, 2, 2, 2, '#9a6208', 'gold'); for (const x of [5, 13]) pb.rect(x, 18, 2, 2, '#5a3a1a', 'wood'); },
  yuusha(pb){ pb.rect(19, 1, 2, 9, '#c8945a', 'wood'); pb.rect(20, 1, 1, 9, '#a8743a', 'wood'); pb.rect(17, 10, 6, 1, '#7a4520', 'wood'); pb.rect(19, 11, 2, 3, '#5a3010', 'wood');
    pb.disc(5, 13.6, 4.2, (x, y) => { const d = Math.hypot(x + .5 - 5, y + .5 - 13.6); return d > 3.2 ? '#8a8e96' : d < 1.2 ? '#d0d4dc' : (x + y) % 3 ? '#a3622c' : '#c07a3c'; }, 'wood'); },
  kataribe(pb){ pb.rect(15, 13, 6, 5, '#f8f0d8', 'cream'); pb.rect(14, 12, 8, 1, '#8a4a2a', 'wood'); pb.rect(14, 18, 8, 1, '#8a4a2a', 'wood'); },
  sennin(pb){ for (const [x, y, r] of [[5.4, 20.2, 3], [11, 20.8, 3.4], [16.6, 20.2, 3]]) pb.disc(x, y, r, (xx, yy) => yy < y - 1 ? '#f4f8fc' : '#d4dfee', 'cream');
    pb.rect(19, 4, 1, 17, '#8a5a2a', 'wood'); pb.rect(20, 4, 1, 17, '#6a4018', 'wood'); pb.rect(18, 2, 3, 2, '#a8742e', 'wood'); pb.set(18, 4, '#a8742e', 'wood'); },
  nisedensetsu(pb){ pb.poly([[4.4, 6], [5.2, 1.6], [7.4, 3.8], [9.4, 0.8], [11.4, 3.4], [13.6, 1], [13.8, 5.6]], (x, y) => y > 4 ? '#f2c84a' : '#ffe680', 'crown'); },
});

Object.assign(XB, {
  biidama(pb, S, sp, P, ins){ for (let y = 0; y < pb.h; y++) for (let x = 0; x < pb.w; x++){ if (!ins(x, y)) continue; const t = x + .5 - S.cx, w = S.cy + 2.6 + Math.sin(t*.9)*1.6;
    if (Math.abs(y + .5 - w) < .8 && Math.abs(t) < 5) pb.set(x, y, t < -1.6 ? '#ff5a6a' : t < 1.6 ? '#ffd23a' : '#3a8aff', 'body'); } },
  loupe(pb, S, sp){ const f = fpos(sp, S), cx = f.er + .5, cy = f.ey + 1;
    pb.fill((x, y) => { const d = Math.hypot(x - cx, y - cy); return d > 1.7 && d < 2.8; }, '#2a2a30', 'body'); pb.fill((x, y) => Math.hypot(x - cx, y - cy) <= 1.7, '#cfeeff', 'body');
    dot(pb, [[f.er + 2, f.ey + 4], [f.er + 3, f.ey + 5], [f.er + 3, f.ey + 6]], '#f2ba1e', 'body'); },
  mball(pb, S, sp, P, ins){ for (let y = 0; y < pb.h; y++) for (let x = 0; x < pb.w; x++){ if (!ins(x, y)) continue; const c = pb.get(x, y);
    if (x % 2 === 0 || y % 2 === 0) pb.set(x, y, mix(c, P.d, .45), 'body'); else if (hsh(x, y) % 5 === 0) pb.set(x, y, WHITE, 'body'); }
    dot(pb, [[1, 9], [15, 7], [0, 16], [16, 15]], '#ff9ad8', 'fx'); dot(pb, [[2, 13], [14, 18], [16, 11]], '#9ae8ff', 'fx'); },
  hako(pb, S, sp, P, ins){ for (let y = 0; y < 9; y++) for (let x = 0; x < pb.w; x++) if (ins(x, y) && ins(x - 1, y) && ins(x + 1, y) && ins(x, y - 1) && y < 8) pb.set(x, y, y < 3 ? '#fff6e6' : '#efe2cc', 'body');
    for (let x = 3; x <= 14; x++) pb.set(x, 9, '#e8dcc8', 'body'); dot(pb, [[8, 9], [9, 9]], '#2a1a3a', 'body'); dot(pb, [[8, 10], [9, 10]], '#7a4aa0', 'body'); },
  kumori(pb, S, sp, P, ins){ for (const [a, b, c, d] of [[5, 3, 3, 7], [12, 3, 14, 7], [3, 8, 6, 12], [14, 8, 12, 12]]) pb.line(a, b, c, d, P.d, 'body');
    for (const [x, y] of [[7, 4], [11, 11], [4, 9]]) if (ins(x, y)) pb.set(x, y, '#686b72', 'body'); },
  senbei(pb, S, sp, P, ins){ for (const [dx, dy] of [[-7, -1], [-5, 2], [5, -2], [7, 1], [3, 3], [-2, -3], [1, -3]]){ const x = Math.floor(S.cx + dx), y = Math.floor(S.cy + dy); if (ins(x, y)) pb.set(x, y, '#8a4a1a', 'body'); } },
  ajimi(pb, S, sp, P, ins, W, H, at){ at(-6, -2, '#ff9cc0', 2, 2); at(-6, -1, '#e87aa0'); at(4, -4, '#7a4a2a', 2, 2); at(5, -3, '#5a3418'); at(-4, 3, '#9ad46a', 2, 1); at(4, 2.5, '#ffd84a', 2, 1);
    const f = fpos(sp, S); for (let x = f.c0 - 3; x <= f.c0 + 2; x++) for (const y of [f.ey + 2, f.ey + 4]) if (ins(x, y)) pb.set(x, y, '#fffaf0', 'body'); },
  ie(pb, S, sp, P, ins){ for (let y = 0; y < 10; y++) for (let x = 0; x < pb.w; x++) if (ins(x, y)) pb.set(x, y, y < 3 ? '#8a5228' : (x + y) % 4 ? '#6a3a1a' : '#5a2e12', 'body');
    for (let x = 2; x <= 17; x++) if (ins(x, 9)) pb.set(x, 9 + (x % 2), '#ffffff', 'body');
    dot(pb, [[7, 6], [12, 5], [10, 3]], '#ff6a8a', 'body'); dot(pb, [[9, 7], [5, 8]], '#6ac8ff', 'body');
    pb.rect(6, 11, 8, 7, '#e8443a', 'body'); pb.rect(7, 12, 6, 5, PAL.tan.b, 'body'); pb.rect(7, 12, 6, 1, PAL.tan.l, 'body'); },
  bou(pb){ dot(pb, [[4, 0], [9, 1]], '#ffffffa0', 'fx'); },
  hoho(pb, S, sp, P, ins){ for (let y = 0; y < pb.h; y++) for (let x = 0; x < pb.w; x++) if (ins(x, y) && y > 7 && (x < 6 || x > 13)) pb.set(x, y, mix(pb.get(x, y), PINK, .22), 'body'); },
  sloth(pb, S, sp){ const f = fpos(sp, S); pb.fill((x, y) => ((x - S.cx)/5.4)**2 + ((y - f.ey - 1.4)/2.6)**2 <= 1, '#e0d0b4', 'body');
    dot(pb, [[f.eL - 2, f.ey + 1], [f.eL - 2, f.ey + 2], [f.er + 2, f.ey + 1], [f.er + 2, f.ey + 2]], '#5a4636', 'body'); },
  kedama(pb){ dot(pb, [[1, 3], [2, 2], [16, 3], [15, 2], [0, 10], [17, 11], [8, 0], [9, 15]], '#a0948a', 'fx'); },
  himo(pb, S, sp, P, ins){ const yb = Math.round(S.cy + 1.5); for (let x = 0; x < pb.w; x++) if (ins(x, yb)){ pb.set(x, yb, '#c8a070', 'body'); pb.set(x, yb + 1, '#a07a48', 'body'); }
    for (let y = Math.round(S.cy + S.hy) + 1; y <= 19; y++) pb.set(7 + (Math.floor(y/2) % 2), y, '#c8a070', 'fx'); dot(pb, [[7, 20], [8, 20], [9, 20], [8, 21]], '#a07a48', 'fx'); },
  helmet(pb, S){ pb.fill(BF(pb, (x, y) => Math.hypot(x - S.cx, y - S.cy) < 8.2 && y < 16), '#d8ecff44', 'fx');
    pb.fill((x, y) => { const d = Math.hypot(x - S.cx, y - S.cy); return d >= 8.2 && d < 9.2 && y < 16.4; }, '#8a9aac', 'fx');
    pb.rect(3, 16, 14, 3, '#c8d0da', 'fx'); pb.rect(3, 18, 14, 1, '#6a7a8a', 'fx');
    dot(pb, [[6, 4], [7, 4], [12, 3], [13, 4], [14, 13], [13, 14], [5, 13]], '#ffffffb0', 'fx'); dot(pb, [[4, 5], [5, 3]], WHITE, 'fx'); },
  pouch(pb, S, sp, P, ins){ for (let x = 3; x <= 12; x++){ pb.set(x, 3, x % 2 ? P.d : P.l, 'body'); pb.set(x, 4, x % 2 ? P.l : P.d, 'body'); }
    pb.line(5, 7, 7, 12, P.d, 'body'); pb.line(11, 8, 10, 15, P.d, 'body'); pb.set(12, 6, P.o, 'body'); pb.set(13, 6, P.o, 'body'); },
  crater(pb, S, sp, P, ins, W, H, at){ for (const [dx, dy, r] of [[-5, -2, 1.6], [4.5, -3, 1.4], [5, 2.5, 1.2], [-3.5, 3.5, 1.2]])
    pb.fill((x, y) => { const d = Math.hypot(x - S.cx - dx, y - S.cy - dy); return d <= r + .5 && ins(Math.floor(x), Math.floor(y)); }, (x, y) => Math.hypot(x + .5 - S.cx - dx + .6, y + .5 - S.cy - dy + .6) > r ? P.l : P.d, 'body'); },
  tokei(pb){ pb.disc(10, 14.6, 3.6, '#fffaf0', 'body'); pb.fill((x, y) => { const d = Math.hypot(x - 10, y - 14.6); return d > 3.2 && d <= 4.2; }, '#c8b090', 'body');
    dot(pb, [[9, 11], [10, 11], [13, 14], [9, 17], [10, 17], [6, 14]], '#5a4030', 'body'); dot(pb, [[9, 13], [9, 12], [10, 14], [11, 14]], '#3a2414', 'body'); pb.set(9, 14, '#e8443a', 'body'); },
  gattai(pb, S, sp, P, ins){ const parts = sp.b.slice(1), inP = (b, x, y) => ((x + .5 - b[0])/b[2])**2 + ((y + .5 - b[1])/b[3])**2 <= 1;
    for (let y = 0; y < pb.h; y++) for (let x = 0; x < pb.w; x++){ if (!ins(x, y)) continue; for (const b of parts) if (inP(b, x, y) && N4.some(([a, c]) => ins(x + a, y + c) && !inP(b, x + a, y + c))){ pb.set(x, y, P.d, 'body'); break; } }
    spk(pb, 22, 2, 1); spk(pb, 2, 3, 1); spk(pb, 21, 16, 1); },
  remocon(pb){ for (const y of [11, 13, 15, 17]) for (const x of [3, 7]) pb.rect(x, y, 2, 1, (x === 7 && y === 13) || (x === 3 && y === 17) ? '#050508' : '#8a8e9a', 'body');
    pb.set(8, 2, '#e8443a', 'body'); pb.line(4, 19, 8, 15, '#6a6e7a', 'body'); },
  yuusha(pb, S, sp, P, ins){ const y = Math.round(S.cy - S.hy) + 2; for (let x = 0; x < pb.w; x++) if (ins(x, y)) pb.set(x, y, '#e8443a', 'body'); dot(pb, [[5, y], [4, y + 1], [3, y + 1], [3, y + 2]], '#e8443a', 'fx'); },
  kataribe(pb, S, sp){ const f = fpos(sp, S); dot(pb, [[f.eL - 2, f.ey - 1], [f.eL - 1, f.ey - 1], [f.eL, f.ey - 2], [f.er, f.ey - 2], [f.er + 1, f.ey - 1], [f.er + 2, f.ey - 1]], '#ffffff', 'face');
    for (const y of [14, 16]) pb.rect(16, y, 4, 1, '#c8b890', 'body'); },
  sennin(pb, S, sp, P){ const f = fpos(sp, S);
    pb.poly([[S.cx - 3.6, f.ey + 3], [S.cx + 3.6, f.ey + 3], [S.cx + 1.2, f.ey + 10], [S.cx, f.ey + 11.5], [S.cx - 1.2, f.ey + 10]], (x, y) => (x + y) % 3 ? '#ffffff' : '#dce4ee', 'fx');
    for (const x of [f.eL, f.er]) dot(pb, [[x - 1, f.ey + 1], [x, f.ey + 1], [x + 1, f.ey + 1]], EYE);
    dot(pb, [[f.eL - 1, f.ey - 1], [f.eL, f.ey - 1], [f.eL - 2, f.ey], [f.eL - 3, f.ey + 1], [f.er, f.ey - 1], [f.er + 1, f.ey - 1], [f.er + 2, f.ey], [f.er + 3, f.ey + 1]], '#ffffff', 'face');
    dot(pb, [[f.eL - 2, f.ey + 2], [f.er + 2, f.ey + 2]], PINK); },
  nisedensetsu(pb){ pb.rect(10, 12, 6, 4, '#e8443a', 'body'); pb.rect(11, 13, 4, 2, '#ffffff', 'body'); dot(pb, [[11, 13], [12, 14], [13, 13], [14, 14]], '#e8443a', 'body'); },
  sabiken(pb, S, sp, P, ins){ for (const [x, y, c] of [[4, 12, '#d8742a'], [7, 10, '#d8742a'], [5, 14, '#5a2a10'], [7, 4, '#d8742a'], [3, 9, '#5a2a10'], [8, 13, '#e08a3a']]) if (ins(x, y)) pb.set(x, y, c, 'body');
    for (let x = 1; x <= 10; x++) for (const y of [16, 17]) if (ins(x, y)) pb.set(x, y, y === 16 ? '#8a6a3a' : '#6a4a22', 'body'); },
});
