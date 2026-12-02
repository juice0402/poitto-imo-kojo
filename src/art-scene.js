/* ---------- 施設の景色の絵（ver 3.0） ----------
   item(id)：出荷口から出てくる品物（施設ごと・12×12）
   scn(name, f)：施設のイベントの絵（f はコマ。0 と 1） */
function item(id){
  const p = new PB(12, 12);
  switch (id){
    case 'hatake':  /* いもの袋 */
      p.ell(6, 7.4, 4.3, 3.7, '#c9a26a'); p.rect(4, 2, 4, 3, '#c9a26a'); p.rect(4, 4, 4, 1, '#7a5a2a');
      p.disc(6, 1.8, 1.5, '#dea45b'); p.set(4, 6, '#e8cf9c'); p.set(3, 7, '#e8cf9c'); p.rect(5, 8, 3, 1, '#a8854e'); break;
    case 'line2':   /* ダンボール */
      p.rect(1, 3, 10, 7, '#d39a55'); p.rect(1, 3, 10, 1, '#e8b878'); p.rect(5, 3, 2, 7, '#eadab0'); p.rect(10, 4, 1, 6, '#a87038'); break;
    case 'chips':   /* ポテチの袋 */
      p.poly([[2, 1.5], [10, 1.5], [10.6, 10.5], [1.4, 10.5]], '#e2553f'); p.rect(2, 1, 8, 1, '#b8362a'); p.rect(2, 10, 8, 1, '#b8362a');
      p.disc(6, 6, 2.4, '#ffd36a'); p.set(5, 5, '#fff0b0'); p.set(7, 7, '#d9a530'); p.rect(3, 2, 1, 6, '#ff8a75'); break;
    case 'truck':   /* 木箱 */
      p.rect(1, 3, 10, 7, '#b5763e'); p.rect(1, 3, 10, 1, '#d6995e'); p.rect(1, 6, 10, 1, '#8a5228'); p.line(2, 4, 9, 9, '#8a5228'); break;
    case 'lab':     /* 試験管 */
      p.rect(4, 1, 5, 1, '#b9cde8'); p.rect(5, 2, 3, 7, '#e6f2fb'); p.rect(5, 5, 3, 4, '#4fd86a'); p.disc(6.5, 9.2, 1.6, '#4fd86a'); p.set(6, 6, '#c9ffd6'); p.set(5, 2, '#ffffff'); break;
    case 'sky':     /* 雲 */
      p.disc(4, 7, 2.6, '#ffffff'); p.disc(7.4, 5.6, 3.2, '#ffffff'); p.disc(9.2, 7.8, 2.2, '#ffffff'); p.rect(2, 7, 8, 3, '#ffffff'); p.rect(2, 9, 8, 1, '#d6e4f2');
      p.set(5, 7, EYE); p.set(8, 7, EYE); p.set(4, 8, PINK); p.set(9, 8, PINK); break;
    case 'space':   /* 宇宙食のパック */
      p.rect(3, 2, 6, 8, '#c9d0d8'); p.rect(3, 1, 6, 1, '#8d96a3'); p.rect(4, 5, 4, 3, '#4f8fe0'); p.set(6, 6, '#ffe27a'); p.rect(4, 2, 1, 2, '#ffffff'); p.rect(8, 3, 1, 7, '#a3abb7'); break;
    case 'shrine':  /* お守り */
      p.rect(3, 3, 6, 7, '#e2553f'); p.rect(5, 1, 2, 2, '#ffd23f'); p.rect(4, 5, 4, 3, '#fff3d0'); p.rect(5, 6, 2, 1, '#c43a2a'); p.rect(8, 4, 1, 6, '#b8362a'); break;
    case 'time':    /* 砂時計 */
      p.rect(2, 1, 8, 1, '#8a5228'); p.rect(2, 10, 8, 1, '#8a5228');
      p.poly([[3, 2], [9, 2], [6, 6]], '#dff6ff'); p.poly([[6, 5.5], [2.8, 10], [9.2, 10]], '#dff6ff');
      p.poly([[4, 2.6], [8, 2.6], [6, 4.8]], '#f2c230'); p.rect(4, 8, 4, 2, '#f2c230'); p.set(6, 6, '#f2c230'); p.set(6, 7, '#f2c230'); break;
    case 'planet':  /* 小さな惑星 */
      p.disc(6, 6, 3.6, '#e07a5f'); p.rect(3, 5, 6, 1, '#f2a37a'); p.set(4, 4, '#ffd0b8');
      p.rect(0, 8, 3, 1, '#ffe27a'); p.rect(3, 7, 6, 1, '#ffe27a'); p.rect(9, 6, 3, 1, '#ffe27a'); break;
    case 'gate':    /* 光る玉 */
      p.disc(6, 6, 4, '#7a5ad6'); p.disc(6, 6, 2.7, '#b49cf0'); p.disc(6, 6, 1.3, '#ffffff'); p.set(1, 1, '#ffe27a'); p.set(10, 10, '#ffe27a'); break;
    case 'bang': {  /* 星 */
      const pts = []; for (let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? 2.2 : 5; pts.push([6 + Math.cos(a)*r, 6.4 + Math.sin(a)*r]); }
      p.poly(pts, '#ffe066'); p.disc(6, 6.4, 1.4, '#fff7c8'); break; }
    case 'fractal': /* 三角の結晶 */
      p.poly([[6, .8], [11.4, 10.6], [.6, 10.6]], '#5cc4ea'); p.poly([[3.4, 5.8], [8.6, 5.8], [6, 10.4]], '#2a6f99'); p.set(6, 3, '#d8f5ff'); break;
    case 'formula': /* ノート */
      p.rect(2, 1, 8, 10, '#fbf1dc'); p.rect(2, 1, 1, 10, '#e2553f'); for (const y of [3, 5, 7]) p.rect(4, y, 5, 1, '#9ab6d8'); p.rect(4, 9, 3, 1, '#9ab6d8'); break;
    case 'multi':   /* シャボン玉 */
      p.disc(6, 6, 4.6, '#a9dcef'); p.disc(6, 6, 3.6, '#e4f6ff'); p.disc(6, 6.6, 1.9, '#dea45b'); p.set(3, 3, '#ffffff'); p.set(4, 3, '#ffffff'); break;
    case 'dream':   /* 月 */
      p.fill((x, y) => (x-6)**2 + (y-6)**2 <= 4.4*4.4 && (x-8.4)**2 + (y-4.4)**2 > 3.6*3.6, '#ffe27a'); p.set(9, 9, '#bfe3ff'); p.set(10, 9, '#bfe3ff'); p.set(10, 8, '#bfe3ff'); break;
    case 'imo':     /* 金のいも */
      p.ell(6, 6.6, 4.8, 3.8, '#f2ba1e'); p.set(3, 5, '#fffce8'); p.set(4, 4, '#fffce8'); p.rect(4, 9, 5, 1, '#cb8a10'); p.set(5, 6, EYE); p.set(8, 6, EYE); break;
  }
  return p.outline(INK);
}

function scn(name, f){
  let p;
  switch (name){
    case 'tractor':   /* いも畑：トラクター（右むき） */
      p = new PB(22, 15);
      p.rect(5, 4, 9, 6, '#e2553f'); p.rect(14, 6, 5, 4, '#e2553f'); p.rect(14, 6, 5, 1, '#ff8a75'); p.rect(7, 0, 6, 1, '#b8362a');
      p.rect(8, 1, 4, 4, '#bfe9ff'); p.set(8, 1, '#ffffff'); p.disc(10, 2.6, 1.3, '#dea45b');
      p.rect(16, 2, 1, 4, '#5b6370');
      p.disc(8, 11, 3.4, '#2b2b2b'); p.disc(8, 11, 1.4, '#f2c230'); p.disc(17, 12, 2.2, '#2b2b2b'); p.set(17, 12, '#f2c230');
      p.set(f ? 6 : 10, f ? 9 : 13, '#5b5b5b'); break;
    case 'fork':      /* 2号ライン：フォークリフト（右むき） */
      p = new PB(24, 15);
      p.rect(4, 6, 10, 5, '#f2c230'); p.rect(4, 6, 10, 1, '#ffe27a'); p.rect(5, 1, 1, 5, '#2b2b2b'); p.rect(11, 1, 1, 5, '#2b2b2b'); p.rect(5, 1, 7, 1, '#2b2b2b');
      p.disc(8.5, 4, 1.6, '#ffd3a8'); p.rect(7, 2, 3, 1, '#ffffff');
      p.rect(15, 0, 1, 12, '#5b6370'); p.rect(16, 10 - f, 6, 1, '#5b6370');
      p.rect(16, 4 - f, 6, 6, '#d39a55'); p.rect(18, 4 - f, 2, 6, '#eadab0');
      p.disc(7, 12, 2, '#2b2b2b'); p.disc(13, 12, 2, '#2b2b2b'); break;
    case 'bag':       /* ポテチ工場：大きなポテチの袋 */
      p = new PB(17, 20);
      p.poly([[2, 2], [15, 2], [16, 17.5], [1, 17.5]], '#e2553f'); p.rect(2, 1, 13, 2, '#b8362a'); p.rect(1, 17, 15, 2, '#b8362a');
      for (let x = 2; x < 15; x += 2) p.set(x, 1, '#ffd23f');
      p.disc(8.5, 10.5, 4, '#ffd36a'); p.set(7, 9, '#fff0b0'); p.set(10, 12, '#d9a530'); p.rect(3, 4, 1, 10, '#ff8a75');
      p.set(7, 10, EYE); p.set(10, 10, EYE); p.rect(8, 12, 2, 1, MOUTH); p.set(6, 11, PINK); p.set(11, 11, PINK); break;
    case 'truck':     /* いもトラック便（右むき） */
      p = new PB(27, 16);
      p.rect(1, 1, 16, 10, '#efe3c3'); p.rect(1, 1, 16, 1, '#ffffff'); p.rect(1, 10, 16, 1, '#cdbb92');
      p.ell(8, 6, 3.4, 2.6, '#dea45b'); p.set(7, 6, EYE); p.set(9, 6, EYE); p.set(6, 7, PINK); p.set(10, 7, PINK);
      p.rect(17, 4, 8, 7, '#4f8fe0'); p.rect(17, 4, 8, 1, '#8fc0f5'); p.rect(19, 5, 4, 3, '#bfe9ff'); p.set(19, 5, '#ffffff');
      p.rect(24, 9, 2, 2, f ? '#ffe27a' : '#f2c230');
      p.disc(6, 12.5, 2.4, '#2b2b2b'); p.set(6, 12, '#c9cfd8'); p.disc(20, 12.5, 2.4, '#2b2b2b'); p.set(20, 12, '#c9cfd8'); break;
    case 'drone':     /* いも研究所：スキャナー */
      p = new PB(16, 9);
      p.rect(4, 3, 8, 4, '#9aa3af'); p.rect(4, 3, 8, 1, '#c9d0d8'); p.rect(7, 7, 2, 1, '#4fd86a'); p.set(6, 4, '#4fd86a');
      p.rect(f ? 0 : 1, 1, f ? 6 : 4, 1, '#5b6370'); p.rect(f ? 10 : 11, 1, f ? 6 : 4, 1, '#5b6370'); p.rect(3, 2, 1, 2, '#5b6370'); p.rect(12, 2, 1, 2, '#5b6370'); break;
    case 'balloon':   /* 天空いも農園：気球 */
      p = new PB(16, 24);
      p.disc(8, 7.5, 6.6, '#e2553f'); p.fill((x, y) => (x-8)**2 + (y-7.5)**2 <= 6.6*6.6 && Math.abs(x - 8) < 1.6, '#ffd23f');
      p.fill((x, y) => (x-8)**2 + (y-7.5)**2 <= 6.6*6.6 && Math.abs(Math.abs(x - 8) - 4.4) < .9, '#ffd23f');
      p.set(5, 3, '#ffb3a6'); p.set(4, 4, '#ffb3a6');
      p.line(3, 12, 5, 18, '#5b4a3a'); p.line(13, 12, 11, 18, '#5b4a3a');
      p.disc(8, 16.5, 1.8, '#dea45b'); p.set(7, 16, EYE); p.set(9, 16, EYE);
      p.rect(5, 18, 7, 4, '#b5763e'); p.rect(5, 18, 7, 1, '#d6995e'); break;
    case 'ufo':       /* 宇宙いもステーション：UFO */
      p = new PB(20, 11);
      p.ell(10, 4, 4.4, 3.4, '#bfe9ff'); p.disc(10, 4.4, 1.9, '#9ad65a'); p.set(9, 4, EYE); p.set(11, 4, EYE); p.set(8, 2, '#ffffff');
      p.ell(10, 7, 9, 2.6, '#9aa3af'); p.rect(2, 6, 16, 1, '#c9d0d8');
      for (const [x, i] of [[4, 0], [8, 1], [12, 0], [16, 1]]) p.set(x, 8, (i ^ f) ? '#ffe27a' : '#ff8a75'); break;
    case 'fox':       /* いもの神社：きつね（右むき・走る） */
      p = new PB(18, 13);
      p.ell(4, 5, 3.4, 2, '#f2a34a'); p.set(1, 4, '#fff3d0'); p.set(1, 5, '#fff3d0'); p.set(2, 4, '#fff3d0');
      p.ell(9, 7, 5, 2.8, '#f2a34a'); p.rect(6, 8, 6, 1, '#fff3d0');
      p.disc(14, 5, 2.9, '#f2a34a'); p.poly([[12, 3.4], [13, 0], [14.4, 3]], '#f2a34a'); p.poly([[14.6, 3], [16, 0], [16.6, 3.6]], '#f2a34a');
      p.rect(15, 6, 3, 2, '#fff3d0'); p.set(17, 6, EYE); p.set(15, 5, EYE); p.set(14, 7, PINK);
      if (f){ p.rect(6, 9, 1, 3, '#c97a2a'); p.rect(12, 9, 1, 3, '#c97a2a'); } else { p.rect(8, 9, 1, 3, '#c97a2a'); p.rect(10, 9, 1, 3, '#c97a2a'); } break;
    case 'clock':     /* タイムマシン農場：時計（針はゲームの中で描く） */
      p = new PB(18, 19);
      p.disc(3.5, 3, 2.4, '#f2c230'); p.disc(14.5, 3, 2.4, '#f2c230');
      p.disc(9, 10, 7.6, '#c9a26a'); p.disc(9, 10, 6.4, '#fbf1dc');
      for (const [x, y] of [[9, 4.6], [14.4, 10], [9, 15.4], [3.6, 10]]) p.set(Math.floor(x), Math.floor(y), '#8a5228');
      p.rect(4, 17, 2, 2, '#8a5228'); p.rect(12, 17, 2, 2, '#8a5228'); break;
    case 'planet':    /* いもの惑星 */
      p = new PB(22, 15);
      p.disc(11, 7.5, 5.6, '#5fae5a'); p.disc(9, 6, 1.8, '#3f8040'); p.disc(13.5, 9.5, 1.4, '#3f8040'); p.set(8, 4, '#c8f0b8'); p.set(7, 5, '#c8f0b8');
      p.set(10, 8, EYE); p.set(13, 7, EYE);
      p.rect(0, 10, 5, 1, '#ffe27a'); p.rect(4, 9, 14, 1, '#ffe27a'); p.rect(17, 8, 5, 1, '#ffe27a'); p.rect(5, 10, 12, 1, '#e0b020'); break;
    case 'portal':    /* いも次元ゲート：ポータル */
      p = new PB(16, 22);
      p.ell(8, 11, 7, 10, '#3c2f80'); p.ell(8, 11, 5.4, 8.2, '#7a5ad6'); p.ell(8, 11, 3.4, 5.6, '#b49cf0'); p.ell(8, 11, 1.6, 2.8, '#ffffff');
      for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2 + (f ? .5 : 0); p.set(Math.round(8 + Math.cos(a)*4.4), Math.round(11 + Math.sin(a)*7), '#e8dcff'); } break;
    case 'star': {    /* いもビッグバン：ながれぼし */
      p = new PB(11, 11); const pts = [];
      for (let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5 + (f ? .3 : 0), r = i % 2 ? 2.3 : 5; pts.push([5.5 + Math.cos(a)*r, 5.5 + Math.sin(a)*r]); }
      p.poly(pts, '#ffe066'); p.disc(5.5, 5.5, 1.6, '#ffffff'); break; }
    case 'tri': {     /* いもフラクタル：三角の結晶 */
      p = new PB(19, 17);
      const T = (x, y, s, d) => { if (d === 0){ p.poly([[x, y], [x + s/2, y - s*.86], [x + s, y]], d % 2 ? '#5cc4ea' : (f ? '#8fe0f8' : '#5cc4ea')); return; } T(x, y, s/2, d - 1); T(x + s/2, y, s/2, d - 1); T(x + s/4, y - s*.43, s/2, d - 1); };
      T(.5, 16, 18, 2); break; }
    case 'board':     /* いもの方程式：黒板 */
      p = new PB(22, 16);
      p.rect(0, 0, 22, 13, '#8a5228'); p.rect(1, 1, 20, 11, '#2f6b3f');
      p.ell(5, 6.5, 2.6, 2, '#e8f0e8'); p.set(4, 6, '#2f6b3f'); p.set(6, 6, '#2f6b3f'); p.rect(8, 2, 1, 2, '#e8f0e8'); p.rect(7, 2, 2, 1, '#e8f0e8');
      p.rect(10, 5, 3, 1, '#e8f0e8'); p.rect(10, 7, 3, 1, '#e8f0e8');
      p.rect(15, 3, 3, 1, '#ffe27a'); p.rect(17, 4, 1, 2, '#ffe27a'); p.rect(16, 6, 1, 1, '#ffe27a'); p.rect(16, 8, 1, 1, '#ffe27a');
      p.set(10, 14, f ? '#ffe27a' : '#ffffff'); p.set(13, 15, f ? '#ffffff' : '#ffe27a'); break;
    case 'bubble':    /* いも多元宇宙：シャボン玉 */
      p = new PB(18, 18);
      p.fill((x, y) => { const d = Math.hypot(x - 9, y - 9); return d <= 8 && d > 6.8; }, f ? '#bfe3ff' : '#ffc6f0');
      p.fill((x, y) => Math.hypot(x - 9, y - 9) <= 6.8, 'rgba(220,245,255,.28)');
      p.ell(9, 10, 3.6, 2.8, '#dea45b'); p.set(8, 10, EYE); p.set(10, 10, EYE); p.set(7, 11, PINK); p.set(11, 11, PINK);
      p.set(5, 4, '#ffffff'); p.set(4, 5, '#ffffff'); p.set(6, 4, '#ffffff'); break;
    case 'dream':     /* いもの夢：ゆめの雲 */
      p = new PB(26, 16);
      for (const [x, y, r] of [[6, 9, 4.6], [12, 6, 5.6], [18, 7.6, 4.8], [21.4, 10.4, 3.4], [10, 11, 4]]) p.disc(x, y, r, '#e9e4ff');
      p.rect(3, 10, 20, 4, '#e9e4ff'); p.rect(3, 13, 20, 1, '#c8c0f0');
      p.ell(12, 10, 3.4, 2.6, '#dea45b'); p.rect(10, 10, 2, 1, EYE); p.rect(13, 10, 2, 1, EYE);
      if (f){ p.rect(20, 1, 3, 1, '#7a6ad0'); p.set(21, 2, '#7a6ad0'); p.rect(20, 3, 3, 1, '#7a6ad0'); } else { p.rect(22, 0, 2, 1, '#7a6ad0'); p.set(22, 1, '#7a6ad0'); p.rect(22, 2, 2, 1, '#7a6ad0'); } break;
    default: p = new PB(4, 4); p.rect(0, 0, 4, 4, '#ff00ff');
  }
  return p.outline(INK);
}
