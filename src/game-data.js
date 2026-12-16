const $ = id => document.getElementById(id);
const root = document.documentElement;
const cv = $('cv'), ctx = cv.getContext('2d');
const low = document.createElement('canvas'), lc = low.getContext('2d');
const KEY = 'imo-v2', OLD = 'imo-proto1-v1';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- いも ---------- */
const KINDS = {
  futsu:  {cat:'good', farm:0},
  maru:   {cat:'good', farm:0},
  noppo:  {cat:'good', farm:0},
  aka:    {cat:'good', farm:1},
  chibi:  {cat:'good', farm:1},
  me:     {cat:'bad',  farm:0},
  kusari: {cat:'bad',  farm:0},
  ishi:   {cat:'bad',  farm:0},
  tsuchi: {cat:'bad',  farm:1},
  mushi:  {cat:'bad',  farm:1},
  kabi:   {cat:'bad',  farm:2},
  shiwa:  {cat:'bad',  farm:3},
  moekasu:{cat:'bad',  farm:4},
  koge:   {cat:'bad',  farm:7},
  garakuta:{cat:'bad',  farm:10},
  heart:  {cat:'rare', star:2, farm:0},
  futago: {cat:'rare', star:2, farm:0},
  niko:   {cat:'rare', star:2, farm:0},
  kin:    {cat:'rare', star:4, farm:0},
  nemuri: {cat:'rare', star:2, farm:1},
  shikaku:{cat:'rare', star:3, farm:1},
  deka:   {cat:'rare', star:3, farm:1},
  hoshi:  {cat:'rare', star:3, farm:2},
  donut:  {cat:'rare', star:3, farm:2},
  niji:   {cat:'rare', star:4, farm:2},
  yaki:   {cat:'rare', star:2, farm:0},
  mitsugo:{cat:'rare', star:2, farm:0},
  hige:   {cat:'rare', star:3, farm:0},
  murasaki:{cat:'rare', star:2, farm:1},
  yuki:   {cat:'rare', star:3, farm:1},
  kinoko: {cat:'rare', star:2, farm:1},
  onigiri:{cat:'rare', star:3, farm:1},
  tsuki:  {cat:'rare', star:3, farm:2},
  obake:  {cat:'rare', star:3, farm:2},
  kagami: {cat:'rare', star:2, farm:2},
  ouji:   {cat:'rare', star:4, farm:2},
  umi:    {cat:'rare', star:2, farm:3},
  kai:    {cat:'rare', star:3, farm:3},
  shizuku:{cat:'rare', star:2, farm:3},
  tako:   {cat:'rare', star:3, farm:3},
  shinju: {cat:'rare', star:4, farm:3},
  hoshizora:{cat:'rare', star:3, farm:4},
  sakura: {cat:'rare', star:3, farm:4},
  tenshi: {cat:'rare', star:4, farm:4},
  maboroshi:{cat:'rare', star:5, farm:4},
  mugi:   {cat:'rare', star:2, farm:5},
  kinpaku:{cat:'rare', star:2, farm:5},
  koban:  {cat:'rare', star:2, farm:5},
  kinkai: {cat:'rare', star:3, farm:5},
  nobebou:{cat:'rare', star:3, farm:5},
  medal:  {cat:'rare', star:3, farm:5},
  takara: {cat:'rare', star:4, farm:5},
  kinran: {cat:'rare', star:4, farm:5},
  kozuchi:{cat:'rare', star:5, farm:5},
  ougon:  {cat:'rare', star:6, farm:5},
  kohaku: {cat:'rare', star:2, farm:6},
  turquoise:{cat:'rare', star:2, farm:6},
  ruby:   {cat:'rare', star:3, farm:6},
  sapphire:{cat:'rare', star:3, farm:6},
  emerald:{cat:'rare', star:3, farm:6},
  amethyst:{cat:'rare', star:4, farm:6},
  opal:   {cat:'rare', star:4, farm:6},
  yubiwa: {cat:'rare', star:5, farm:6},
  prism:  {cat:'rare', star:6, farm:6},
  diamond:{cat:'rare', star:7, farm:6},
  dango:  {cat:'rare', star:2, farm:7},
  ame:    {cat:'rare', star:2, farm:7},
  purin:  {cat:'rare', star:2, farm:7},
  macaron:{cat:'rare', star:3, farm:7},
  aisu:   {cat:'rare', star:3, farm:7},
  chocogake:{cat:'rare', star:3, farm:7},
  hotcake:{cat:'rare', star:4, farm:7},
  wataame:{cat:'rare', star:4, farm:7},
  parfait:{cat:'rare', star:5, farm:7},
  oiwai:  {cat:'rare', star:6, farm:7},
  neko:   {cat:'rare', star:2, farm:8},
  inu:    {cat:'rare', star:2, farm:8},
  hiyoko: {cat:'rare', star:2, farm:8},
  usagi:  {cat:'rare', star:3, farm:8},
  kuma:   {cat:'rare', star:3, farm:8},
  kaeru:  {cat:'rare', star:3, farm:8},
  panda:  {cat:'rare', star:4, farm:8},
  penguin:{cat:'rare', star:4, farm:8},
  kitsune:{cat:'rare', star:5, farm:8},
  lion:   {cat:'rare', star:6, farm:8},
  kasei:  {cat:'rare', star:2, farm:9},
  inseki: {cat:'rare', star:2, farm:9},
  dosei:  {cat:'rare', star:3, farm:9},
  suisei: {cat:'rare', star:3, farm:9},
  uchujin:{cat:'rare', star:3, farm:9},
  ufo:    {cat:'rare', star:4, farm:9},
  eisei:  {cat:'rare', star:4, farm:9},
  taiyou: {cat:'rare', star:5, farm:9},
  ginga:  {cat:'rare', star:5, farm:9},
  blackhole:{cat:'rare', star:6, farm:9},
  zenmai: {cat:'rare', star:2, farm:10},
  denchi: {cat:'rare', star:2, farm:10},
  haguruma:{cat:'rare', star:3, farm:10},
  jishaku:{cat:'rare', star:3, farm:10},
  denkyu: {cat:'rare', star:3, farm:10},
  robot:  {cat:'rare', star:4, farm:10},
  kikansha:{cat:'rare', star:4, farm:10},
  rocket: {cat:'rare', star:5, farm:10},
  orgel:  {cat:'rare', star:5, farm:10},
  tokitome:{cat:'rare', star:6, farm:10},
  yousei: {cat:'rare', star:3, farm:11},
  oni:    {cat:'rare', star:3, farm:11},
  seirei: {cat:'rare', star:4, farm:11},
  unicorn:{cat:'rare', star:4, farm:11},
  seiken: {cat:'rare', star:5, farm:11},
  mahou:  {cat:'rare', star:5, farm:11},
  dragon: {cat:'rare', star:6, farm:11},
  fushichou:{cat:'rare', star:6, farm:11},
  imoou:  {cat:'rare', star:7, farm:11},
  densetsu:{cat:'rare', star:7, farm:11},
  /* ver 3.2：シュールな芋を53しゅるい（12/7・しょーくん「なめこに負けないくらい」）。絵は art-imo-plus.js */
  kaigi:  {cat:'rare', star:2, farm:0},
  getsuyou:{cat:'rare', star:2, farm:0},
  satori: {cat:'rare', star:3, farm:0},
  gunte:  {cat:'bad',  farm:0},
  yamabiko:{cat:'rare', star:2, farm:1},
  tozan:  {cat:'rare', star:3, farm:1},
  onsen:  {cat:'rare', star:3, farm:1},
  matsubokkuri:{cat:'bad',  farm:1},
  sakasa: {cat:'rare', star:2, farm:2},
  dejavu: {cat:'rare', star:3, farm:2},
  toumei: {cat:'rare', star:4, farm:2},
  kage:   {cat:'bad',  farm:2},
  umore:  {cat:'rare', star:2, farm:3},
  ukiwa:  {cat:'rare', star:3, farm:3},
  fune:   {cat:'rare', star:4, farm:3},
  wakame: {cat:'bad',  farm:3},
  negai:  {cat:'rare', star:3, farm:4},
  seiza:  {cat:'rare', star:3, farm:4},
  uranai: {cat:'rare', star:4, farm:4},
  hoshikuzu:{cat:'bad',  farm:4},
  chokin: {cat:'rare', star:2, farm:5},
  okanemochi:{cat:'rare', star:3, farm:5},
  kinzou: {cat:'rare', star:4, farm:5},
  nisekin:{cat:'bad',  farm:5},
  tsutsumi:{cat:'bad', farm:5},
  biidama:{cat:'rare', star:2, farm:6},
  kantei: {cat:'rare', star:3, farm:6},
  mirrorball:{cat:'rare', star:4, farm:6},
  karabako:{cat:'bad',  farm:6},
  kumori: {cat:'bad',  farm:6},
  senbei: {cat:'rare', star:2, farm:7},
  ajimi:  {cat:'rare', star:3, farm:7},
  okashinoie:{cat:'rare', star:4, farm:7},
  tokeaisu:{cat:'bad',  farm:7},
  hoobukuro:{cat:'rare', star:2, farm:8},
  namakemono:{cat:'rare', star:3, farm:8},
  kujaku: {cat:'rare', star:4, farm:8},
  kedama: {cat:'bad',  farm:8},
  hone:   {cat:'bad',  farm:8},
  mujuryoku:{cat:'rare', star:2, farm:9},
  hikoushi:{cat:'rare', star:3, farm:9},
  tenmon: {cat:'rare', star:4, farm:9},
  karabukuro:{cat:'bad', farm:9},
  crater: {cat:'bad',  farm:9},
  bikkuri:{cat:'rare', star:2, farm:10},
  tokei:  {cat:'rare', star:3, farm:10},
  gattai: {cat:'rare', star:4, farm:10},
  remocon:{cat:'bad',  farm:10},
  yuusha: {cat:'rare', star:3, farm:11},
  kataribe:{cat:'rare', star:3, farm:11},
  sennin: {cat:'rare', star:4, farm:11},
  nisedensetsu:{cat:'bad', farm:11},
  sabiken:{cat:'bad',  farm:11},
};
for (const id in KINDS) tProps(KINDS[id], {name:() => t(`kind.${id}.name`), desc:() => t(`kind.${id}.desc`)});
const ORDER = Object.keys(KINDS);
const FARMS = []; for (let i = 0; i < 12; i++) Object.defineProperty(FARMS, i, {get:() => t('farm.' + i), enumerable:true});
const FARM_IDS = ['farm1','farm2','farm3','farm4','farm5','farm6','farm7','farm8','farm9','farm10','farm11'];
const GOOD_W = {futsu:5, maru:3, noppo:2, aka:2.5, chibi:2};
/* わる芋：畑がふえると、わる芋もふえる（ver 3.0） */
const BAD_W  = {me:3, kusari:3, ishi:1.5, tsuchi:2.5, mushi:2.5, kabi:2.5, shiwa:2.5, moekasu:2, koge:2.5, garakuta:2,
  gunte:2.5, matsubokkuri:2.5, kage:2.5, wakame:2.5, hoshikuzu:2.5, nisekin:2.5, tsutsumi:2.5, karabako:2.5, kumori:2.5, tokeaisu:2.5,
  kedama:2.5, hone:2.5, karabukuro:2.5, crater:2.5, remocon:2.5, nisedensetsu:2.5, sabiken:2.5};
const RARE_W = {heart:10, futago:10, niko:10, kin:1.5, nemuri:10, shikaku:3.5, deka:3.5, hoshi:3.5, donut:3.5, niji:.8,
  yaki:10, mitsugo:10, hige:3.5, murasaki:10, yuki:3.5, kinoko:10, onigiri:3.5, tsuki:3.5, obake:3.5, kagami:10, ouji:1.2,
  umi:10, kai:3.5, shizuku:10, tako:3.5, shinju:1.2, hoshizora:3.5, sakura:3.5, tenshi:1.2, maboroshi:.25,
  mugi:10, kinpaku:10, koban:10, kinkai:3.5, nobebou:3.5, medal:3.5, takara:1.2, kinran:1.2, kozuchi:.25, ougon:.12,
  kohaku:10, turquoise:10, ruby:3.5, sapphire:3.5, emerald:3.5, amethyst:1.2, opal:1.2, yubiwa:.25, prism:.12, diamond:.04,
  dango:10, ame:10, purin:10, macaron:3.5, aisu:3.5, chocogake:3.5, hotcake:1.2, wataame:1.2, parfait:.25, oiwai:.12,
  neko:10, inu:10, hiyoko:10, usagi:3.5, kuma:3.5, kaeru:3.5, panda:1.2, penguin:1.2, kitsune:.25, lion:.12,
  kasei:10, inseki:10, dosei:3.5, suisei:3.5, uchujin:3.5, ufo:1.2, eisei:1.2, taiyou:.25, ginga:.25, blackhole:.12,
  zenmai:10, denchi:10, haguruma:3.5, jishaku:3.5, denkyu:3.5, robot:1.2, kikansha:1.2, rocket:.25, orgel:.25, tokitome:.12,
  yousei:3.5, oni:3.5, seirei:1.2, unicorn:1.2, seiken:.25, mahou:.25, dragon:.12, fushichou:.12, imoou:.04, densetsu:.04};
/* ver 3.2：足したレア芋は、同じ畑・同じ★のグループに入る。グループの重さの合計は足す前と同じ（＝★ごとの出やすさ・フィーバーの来やすさは変えない。1こ1こは少し出にくくなる） */
const RARE_ADD = ['kaigi','getsuyou','satori','yamabiko','tozan','onsen','sakasa','dejavu','toumei','umore','ukiwa','fune','negai','seiza','uranai',
  'chokin','okanemochi','kinzou','biidama','kantei','mirrorball','senbei','ajimi','okashinoie','hoobukuro','namakemono','kujaku',
  'mujuryoku','hikoushi','tenmon','bikkuri','tokei','gattai','yuusha','kataribe','sennin'];
{
  const grp = {};
  for (const k of [...Object.keys(RARE_W), ...RARE_ADD]){ const g = KINDS[k].farm + ':' + KINDS[k].star; (grp[g] = grp[g] || []).includes(k) || grp[g].push(k); }
  for (const ks of Object.values(grp)){
    const old = ks.filter(k => !RARE_ADD.includes(k)); if (old.length === ks.length) continue;
    const T = old.reduce((s, k) => s + RARE_W[k], 0);
    for (const k of ks) if (RARE_ADD.includes(k)) RARE_W[k] = T/old.length;
    const all = ks.reduce((s, k) => s + RARE_W[k], 0);
    for (const k of ks) RARE_W[k] *= T/all;
  }
}
const BAD_BASE = .26, BAD_K = 1.2;
const RARE_SEC = {2:10, 3:30, 4:60, 5:180, 6:900, 7:3600}, RARE_MIN = {2:20, 3:60, 4:200, 5:1000, 6:1e6, 7:1e8};
const GROW = 1.17, AWAY_RATE = .1, AWAY_MAX = 8*3600;

/* ---------- 施設・改良（仮の数字） ---------- */
const BLD = [
  {id:'part',  cost:15,     cps:.08,     tg:1},
  {id:'air',   cost:100,    cps:.8,      tg:1},
  {id:'hatake',cost:1100,   cps:6,      tg:1},
  {id:'robo',  cost:12000,  cps:35,     tg:1},
  {id:'line2', cost:1.3e5,  cps:200,    tg:0},
  {id:'chips', cost:1.4e6,  cps:1050,   tg:0},
  {id:'truck', cost:2e7,    cps:5900,   tg:0},
  {id:'lab',   cost:3.3e8,  cps:33000,  tg:1},
  {id:'sky',   cost:5.1e9,  cps:1.95e5,  tg:0},
  {id:'space', cost:7.5e10, cps:1.2e6,  tg:0},
  {id:'shrine',cost:1e12,   cps:7.5e6,    tg:0},
  {id:'time',  cost:1.4e13, cps:4.9e7,  tg:0},
  {id:'planet',cost:1.7e14, cps:3.2e8,  tg:0},
  {id:'gate',  cost:2.1e15, cps:2.2e9,  tg:0},
  {id:'bang',  cost:2.6e16, cps:1.6e10, tg:0},
  {id:'fractal',cost:3.1e17, cps:1.1e11, tg:0},
  {id:'formula',cost:7.1e19, cps:8.3e11, tg:0},
  {id:'multi', cost:1.2e22, cps:6.2e12, tg:0},
  {id:'dream', cost:1.9e24, cps:4.8e13, tg:0},
  {id:'imo',   cost:5.4e26, cps:3.2e14, tg:0},
];
for (const b of BLD) tProps(b, {name:() => t(`bld.${b.id}.name`), unit:() => t(`bld.${b.id}.unit`), tag:() => b.tg ? t(`bld.${b.id}.tag`) : '', desc:() => t(`bld.${b.id}.desc`)});
const BI = Object.fromEntries(BLD.map(b => [b.id, b]));
const TIER_NEED = [1, 5, 25, 50, 100, 150, 200, 250, 300, 350, 400, 450], TIER_COST = [10, 50, 500, 5000, 5e5, 5e7, 5e9, 5e11, 5e13, 5e15, 5e17, 5e19];
/* スタッフ（ver 3.0）：持ち場はベルトの下のほう（G.zoneY から下）。sp＝ふつうのあいだ・min＝ぎっしりのときのあいだ（入りきらない分は ×数） */
const STN = [
  {b:'part', side:-1, base:7.0, reach:10, sp:12, min:5},
  {b:'air',  side: 1, base:4.5, reach:10, sp:14, min:6},
  {b:'robo', side:-1, base:2.4, reach:11, sp:16, min:7},
];
/* 人数・台数の段：10・25・50・100 で見た目が変わる */
const stLv = n => n >= 100 ? 4 : n >= 50 ? 3 : n >= 25 ? 2 : n >= 10 ? 1 : 0;
for (const s of STN) tProps(s, {speak:() => t(`stn.${s.b}.speak`)});
const STN_OF = Object.fromEntries(STN.map(s => [s.b, s]));
const UPG = [];
/* 施設の改良：1〜4段目は名前の表（upg.<施設><段>.name）、5段目からは「金の〇〇」などのひな形（upg.tier.<段>） */
for (const b of BLD) TIER_NEED.forEach((need, i) => UPG.push(tProps({id:b.id + (i+1), icon:b.id, tier:i+1, cost:b.cost*TIER_COST[i], unlock:() => S.bld[b.id] >= need},
  {name:() => i < 4 ? t(`upg.${b.id}${i+1}.name`) : t(`upg.tier.${i+1}`, {b:b.name}), desc:() => t(STN_OF[b.id] ? 'upg.bldx2st' : 'upg.bldx2', {b:b.name})})));
UPG.push(
  {id:'box1',  icon:'box',    tier:1, cost:60,  tx:1,               unlock:() => S.stats.shipped >= 20},
  {id:'tap1',  icon:'glove',  tier:1, cost:100, tx:1,             unlock:() => S.stats.flicked >= 10},
  {id:'rare1', icon:'lens',   tier:1, cost:400, tx:1,                 unlock:() => S.stats.rares >= 1},
  {id:'farm1', icon:'map',    tier:1, cost:2000, tx:2, unlock:() => S.bld.hatake >= 1},
  {id:'tap2',  icon:'glove',  tier:2, cost:2000, tx:1,       unlock:() => S.stats.flicked >= 40},
  {id:'box2',  icon:'box',    tier:2, cost:3000, tx:1,        unlock:() => S.stats.shipped >= 150},
  {id:'rare2', icon:'lens',   tier:2, cost:4e4, tx:1,           unlock:() => S.stats.rares >= 5},
  {id:'tap3',  icon:'gglove', tier:1, cost:5e4, tx:1,   unlock:() => S.stats.flicked >= 100},
  {id:'box3',  icon:'box',    tier:3, cost:3e5, tx:1,               unlock:() => S.stats.shipped >= 800},
  {id:'farm2', icon:'map',    tier:2, cost:5e5, tx:1, unlock:() => S.upg.farm1 && S.stats.earnedRun >= 1e5},
  {id:'rare3', icon:'scroll', tier:1, cost:4e7, tx:1,                 unlock:() => S.stats.rares >= 15},
  {id:'tap4',  icon:'gglove', tier:2, cost:5e6, tx:1,   unlock:() => S.stats.flicked >= 250},
  {id:'fever1',icon:'star',   tier:1, cost:1e7, tx:1,                unlock:() => S.stats.fevers >= 1},
  {id:'tap5',  icon:'gglove', tier:3, cost:5e8, tx:1,   unlock:() => S.stats.flicked >= 600},
  {id:'zk1',   icon:'book',   tier:1, cost:1e9,  tx:1,     unlock:() => foundCount() >= 20},
  {id:'rare4', icon:'clover', tier:3, cost:2e9,  tx:1,           unlock:() => S.stats.rares >= 40},
  {id:'farm3', icon:'map',    tier:3, cost:2e9,  tx:1, unlock:() => S.upg.farm2 && S.stats.earnedRun >= 5e8},
  {id:'box4',  icon:'box',    tier:4, cost:5e9,  tx:1,         unlock:() => S.stats.shipped >= 4000},
  {id:'fever2',icon:'star',   tier:2, cost:1e10, tx:1,                 unlock:() => S.stats.fevers >= 5},
  {id:'rare5', icon:'scroll', tier:2, cost:2e11, tx:1,           unlock:() => S.stats.rares >= 100},
  {id:'farm4', icon:'map',    tier:4, cost:5e11, tx:1,   unlock:() => S.upg.farm3 && S.perk.hoshi},
  {id:'tap6',  icon:'gglove', tier:4, cost:5e11, tx:1,   unlock:() => S.stats.flicked >= 1500},
  {id:'boss',  icon:'trophy', tier:1, cost:1e12, tx:1,           unlock:() => achCount() >= 30},
  {id:'zk2',   icon:'book',   tier:2, cost:1e13, tx:1,     unlock:() => S.upg.zk1 && foundCount() >= 30},
);
/* tx:1 は名前と説明が表のとおり。tx:2（やまの畑）は説明にしゅるいの数をさしこむ */
const farmDesc = f => t('upg.farmDesc', {farm:FARMS[f], n:ORDER.filter(k => KINDS[k].farm === f).length});
for (const u of UPG) if (u.tx) tProps(u, {name:() => t(`upg.${u.id}.name`), desc:u.tx === 2 ? () => farmDesc(1) : () => t(`upg.${u.id}.desc`)});
const FARM_DEALS = [[5, 1e15, 'ougon'], [6, 1e18, 'houseki'], [7, 1e21, 'okashi'], [8, 1e25, 'doubutsu'], [9, 1e30, 'uchu'], [10, 1e36, 'karakuri'], [11, 1e43, 'densetsu']];
for (const [f, cost, pk] of FARM_DEALS) UPG.push(tProps({id:'farm' + f, icon:'map', tier:Math.min(6, f - 2), cost, unlock:() => S.upg['farm' + (f - 1)] && S.perk[pk]}, {name:() => t('upg.farmName', {farm:FARMS[f]}), desc:() => farmDesc(f)}));
const CATS = [['neko1',15,9e6,.1], ['neko2',35,9e9,.125], ['neko3',60,9e12,.15], ['neko4',90,9e16,.175], ['neko5',130,9e21,.2], ['neko6',170,9e27,.2], ['neko7',210,9e34,.2]];
CATS.forEach(([id, need, cost, f], i) => UPG.push(tProps({id, icon:'cat', tier:Math.min(6, i + 1), cost, unlock:() => achCount() >= need},
  {name:() => t(`upg.${id}.name`), desc:() => t('upg.cat.desc', {p:dec((f*4).toFixed(1))})})));
const UI = Object.fromEntries(UPG.map(u => [u.id, u]));

const GOALS = [
  {n:10,  v:() => S.stats.shipped, r:10},
  /* パートさんたちが自動ではじいたぶん（stats.auto）も数える（v1.1：先にパートさんをやとうと、わる芋をとられて進まなくなった） */
  {n:5,   v:() => S.stats.flicked + S.stats.auto, r:10},
  {n:1,   v:() => S.bld.part, r:15},
  {n:1,   v:() => S.stats.rares, r:20},
  {n:1,   v:() => S.stats.upgs, r:30},
  {n:1,   v:() => S.bld.air, r:50},
  {n:5,   v:() => S.bld.part, r:60},
  {gt:'rate', n:10,  v:() => Math.floor(D.rate), r:80},
  {n:8,   v:() => foundCount(), r:100},
  {n:1,   v:() => S.bld.hatake, r:150},
  {n:1,   v:() => S.upg.farm1 ? 1 : 0, r:300},
  {n:1,   v:() => S.bld.robo, r:1000},
  {gt:'rate', n:500, v:() => Math.floor(D.rate), r:3000},
  {n:14,  v:() => foundCount(), r:8000},
  {n:1,   v:() => S.bld.line2, r:2e4},
  {n:1,   v:() => S.upg.farm2 ? 1 : 0, r:5e4},
  {n:1,   v:() => S.bld.chips, r:3e5},
  {n:19,  v:() => foundCount(), r:8e5},
  {gt:'rate', n:1e4, v:() => Math.floor(D.rate), r:1.5e6},
  {n:1,   v:() => S.bld.truck, r:4e6},
  {n:1,   v:() => S.bld.lab, r:6e7},
  {n:1,   v:() => S.upg.farm3 ? 1 : 0, r:3e8},
  {n:1,   v:() => S.bld.sky, r:1e9},
  {n:1, v:() => S.bld.space, r:1.5e10},
  {n:1,   v:() => S.prestiges, r:100},
  {n:1,   v:() => Object.keys(S.perk).length, r:500},
  {n:1,   v:() => S.upg.farm4 ? 1 : 0, r:1e11},
  {n:1,   v:() => S.bld.shrine, r:2e11},
  {n:1,   v:() => S.bld.time, r:2.5e12},
  {n:1,   v:() => S.bld.planet, r:3e13},
  {n:1,   v:() => S.bld.gate, r:4e14},
  {n:1,   v:() => S.bld.bang, r:5e15},
  {n:1,   v:() => S.upg.farm5 ? 1 : 0, r:5e14},
  {n:1,   v:() => S.bld.fractal, r:6e16},
  {n:1,   v:() => S.upg.farm6 ? 1 : 0, r:5e17},
  {n:1,   v:() => S.bld.formula, r:1.5e19},
  {n:1,   v:() => S.upg.farm7 ? 1 : 0, r:5e20},
  {n:1,   v:() => S.bld.multi, r:2.5e21},
  {n:1,   v:() => S.bld.dream, r:4e23},
  {n:1,   v:() => S.upg.farm8 ? 1 : 0, r:5e24},
  {n:1,   v:() => S.bld.imo, r:1e26},
  {n:1,   v:() => S.upg.farm9 ? 1 : 0, r:5e29},
  {n:1,   v:() => S.upg.farm10 ? 1 : 0, r:5e35},
  {n:1,   v:() => S.upg.farm11 ? 1 : 0, r:5e42},
  {n:ORDER.length, v:() => foundCount(), r:1e45},
  {gt:'earned', n:1e68, v:() => S.stats.earned, r:1e66},
];
/* めあての文は表の goal.<番号>（数字の入るものは tpl.<ひな形>） */
GOALS.forEach((g, i) => tProps(g, {t:() => g.gt ? TPL[g.gt](g.n) : t('goal.' + i)}));

/* ---------- 転生（いもの種）・種の改良 ---------- */
const PRES_MIN = 1e12;
const presGain = () => Math.floor(Math.cbrt(S.stats.earnedRun/(PRES_MIN/1000))*(S.perk.hatsuga ? 1.2 : 1)*(S.perk.hatsuga2 ? 1.5 : 1));
const canPres = () => S.stats.earnedRun >= PRES_MIN;
const seedsAv = () => Math.max(0, S.seeds - S.seedsUsed);
const seedMulOf = n => 1 + .3*Math.sqrt(n);
const fmtX = x => x < 10 ? dec(x.toFixed(2)) : x < 100 ? dec(x.toFixed(1)) : fmt(x);
const KISEKI0 = 1e8, KISEKI_R = 4;
const kisekiCost = () => KISEKI0*Math.pow(KISEKI_R, S.kiseki);
const PERKS = [
  {id:'tanemaki',icon:'part',   cost:3},
  {id:'shikin',  icon:'coin',   cost:5},
  {id:'gunte',   icon:'glove',  cost:6},
  {id:'kioku1',  icon:'map',    cost:8},
  {id:'jouro',   icon:'clover', cost:10},
  {id:'rusuban', icon:'robo',   cost:10},
  {id:'matsuri', icon:'star',   cost:12},
  {id:'jidou',   icon:'air',    cost:15},
  {id:'kago1',   icon:'seed',   cost:20},
  {id:'hoshi',   icon:'sky',    cost:25},
  {id:'hatsuga', icon:'hatake', cost:30},
  {id:'kioku2',  icon:'scroll', cost:40},
  {id:'kago2',   icon:'seed',   cost:60},
  {id:'kago3',   icon:'shrine', cost:200},
  {id:'manako',  icon:'lens',   cost:300},
  {id:'ougon',   icon:'map',    cost:1e3},
  {id:'kioku3',  icon:'map',    cost:3000},
  {id:'houseki', icon:'map',    cost:1e4},
  {id:'toki',    icon:'time',   cost:1e4},
  {id:'okashi',  icon:'map',    cost:1e5},
  {id:'nekote',  icon:'cat',    cost:1e5},
  {id:'matsuri2',icon:'star',   cost:3e5},
  {id:'doubutsu',icon:'map',    cost:1e6},
  {id:'kago4',   icon:'planet', cost:1e6},
  {id:'uchu',    icon:'map',    cost:1e7},
  {id:'hatsuga2',icon:'hatake', cost:3e7},
  {id:'karakuri',icon:'map',    cost:1e9},
  {id:'kago5',   icon:'gate',   cost:1e9},
  {id:'densetsu',icon:'map',    cost:1e11},
  {id:'kago6',   icon:'bang',   cost:1e11},
  {id:'kago7',   icon:'imo',    cost:1e14},
];
for (const p of PERKS) tProps(p, {name:() => t(`perk.${p.id}.name`), desc:() => t(`perk.${p.id}.desc`)});
const PI_ = Object.fromEntries(PERKS.map(x => [x.id, x]));
function applyPerk(id, start){
  if (id === 'tanemaki') S.bld.part = Math.max(S.bld.part, 10);
  if (id === 'shikin' && start) S.coins += 1e4;
  if (id === 'gunte') for (const u of ['tap1', 'tap2', 'box1', 'box2']) S.upg[u] = true;
  if (id === 'kioku1') S.upg.farm1 = S.upg.farm2 = true;
  if (id === 'kioku2') for (const b of BLD) S.upg[b.id + '1'] = true;
  if (id === 'kioku3') S.upg.farm1 = S.upg.farm2 = S.upg.farm3 = S.upg.farm4 = true;
}

/* ---------- 実績（1つにつき生産 +1%） ---------- */
const fmtH = s => s >= 3600 ? t('time.h', {h:dec(String(Math.floor(s/360)/10))}) : t('time.m', {m:Math.floor(s/60)});
/* 数字の入る文のひな形（実績・めあて）。日本語は前と同じ字になる */
const TPL = {earned:n => t('tpl.earned', {m:money(n)}), rate:n => t('tpl.rate', {m:money(n)}), ship:n => t('tpl.ship', {n:fmt(n)}), flick:n => t('tpl.flick', {n:fmt(n)}),
  auto:n => t('tpl.auto', {n:fmt(n)}), rare:n => t('tpl.rare', {n:fmt(n)}), seed:n => t('tpl.seed', {n:fmt(n)}), play:n => t('tpl.play', {t:fmtH(n)})};
const catFound = c => ORDER.filter(k => KINDS[k].cat === c && S.found[k] > 0).length;
const catAll = c => ORDER.filter(k => KINDS[k].cat === c).length;
const bldTotal = () => Object.values(S.bld).reduce((a, b) => a + b, 0);
const ACH = [
  {id:'ship1', dt:'ship', v:() => S.stats.shipped, n:100},
  {id:'ship2', dt:'ship', v:() => S.stats.shipped, n:1000},
  {id:'ship3', dt:'ship', v:() => S.stats.shipped, n:1e4},
  {id:'ship4', dt:'ship', v:() => S.stats.shipped, n:1e5},
  {id:'flick1', dt:'flick',v:() => S.stats.flicked, n:50},
  {id:'flick2', dt:'flick',v:() => S.stats.flicked, n:500},
  {id:'flick3', dt:'flick',v:() => S.stats.flicked, n:3000},
  {id:'auto1', dt:'auto', v:() => S.stats.auto, n:100},
  {id:'auto2', dt:'auto', v:() => S.stats.auto, n:1e4},
  {id:'auto3', dt:'auto', v:() => S.stats.auto, n:1e5},
  {id:'rare1', dt:'rare', v:() => S.stats.rares, n:10},
  {id:'rare2', dt:'rare', v:() => S.stats.rares, n:100},
  {id:'rare3', dt:'rare', v:() => S.stats.rares, n:500},
  {id:'kin',   v:() => S.found.kin || 0, n:3},
  {id:'niji',  v:() => S.found.niji || 0, n:3},
  {id:'nemuri',v:() => S.found.nemuri || 0, n:10},
  {id:'fev1',  v:() => S.stats.fevers, n:1},
  {id:'fev2',  v:() => S.stats.fevers, n:10},
  {id:'fev3',  v:() => S.stats.fevers, n:50},
  {id:'zkg',   v:() => catFound('good'), n:catAll('good')},
  {id:'zkb',   v:() => catFound('bad'), n:catAll('bad')},
  {id:'zkr',   v:() => catFound('rare'), n:catAll('rare')},
  {id:'earn1', dt:'earned', v:() => S.stats.earned, n:1e4},
  {id:'earn2', dt:'earned', v:() => S.stats.earned, n:1e6},
  {id:'earn3', dt:'earned', v:() => S.stats.earned, n:1e8},
  {id:'earn4', dt:'earned', v:() => S.stats.earned, n:1e12},
  {id:'earn5', dt:'earned', v:() => S.stats.earned, n:1e14},
  {id:'rate1', dt:'rate', v:() => Math.floor(D.rate), n:100},
  {id:'rate2', dt:'rate', v:() => Math.floor(D.rate), n:1e4},
  {id:'rate3', dt:'rate', v:() => Math.floor(D.rate), n:1e6},
  {id:'bld1',  v:bldTotal, n:10},
  {id:'bld2',  v:bldTotal, n:100},
  {id:'bld3',  v:bldTotal, n:300},
  {id:'part50',v:() => S.bld.part, n:50},
  {id:'all10', v:() => BLD.filter(b => S.bld[b.id] > 0).length, n:10},
  {id:'all15', v:() => BLD.filter(b => S.bld[b.id] > 0).length, n:15},
  {id:'all20', v:() => BLD.filter(b => S.bld[b.id] > 0).length, n:BLD.length},
  {id:'upg1',  v:() => Object.keys(S.upg).length, n:10},
  {id:'upg2',  v:() => Object.keys(S.upg).length, n:30},
  {id:'upg3',  v:() => Object.keys(S.upg).length, n:UPG.length},
  {id:'play1', dt:'play', v:() => S.stats.play, n:1800, f:fmtH},
  {id:'play2', dt:'play', v:() => S.stats.play, n:3*3600, f:fmtH},
  {id:'play3', dt:'play', v:() => S.stats.play, n:10*3600, f:fmtH},
  {id:'rate4', dt:'rate', v:() => Math.floor(D.rate), n:1e8},
  {id:'earn6', dt:'earned', v:() => S.stats.earned, n:1e16},
  {id:'mabo',  v:() => S.found.maboroshi || 0, n:1},
  {id:'sfev',  v:() => S.stats.superFevers || 0, n:1},
  {id:'pres1', v:() => S.prestiges, n:1},
  {id:'pres2', v:() => S.prestiges, n:5},
  {id:'pres3', v:() => S.prestiges, n:20},
  {id:'seed1', dt:'seed', v:() => S.seeds, n:100},
  {id:'seed2', dt:'seed', v:() => S.seeds, n:1000},
  {id:'perkAll',v:() => Object.keys(S.perk).length, n:PERKS.length},
  {id:'away',  v:() => S.stats.away, n:1},
  {id:'goals', v:() => S.goal, n:GOALS.length},
  {id:'cmp',   v:() => S.stats.complaints, n:10},
  {id:'miss',  v:() => S.stats.misses, n:10},
  /* ver 3.0：わる芋ラッシュ・おきゃくさん */
  {id:'rush1', v:() => S.stats.rushes, n:1},
  {id:'rush2', v:() => S.stats.rushes, n:10},
  {id:'rush3', v:() => S.stats.rushes, n:50},
  {id:'rushb1', v:() => S.stats.rushBest, n:15},
  {id:'rushb2', v:() => S.stats.rushBest, n:30},
  {id:'visit1', v:() => S.stats.visits, n:1},
  {id:'visit2', v:() => S.stats.visits, n:30},
  {id:'visit3', v:() => S.stats.visits, n:200},
  {id:'evall', v:() => Object.keys(S.evSeen).length, n:BLD.filter(b => !STN_OF[b.id]).length},
];
{
  /* name・d は関数（ことばを変えるとすぐ変わる）。名前だけのものは ach.<id>.name */
  const add = (id, name, d, v, n, f) => ACH.push(tProps({id, v, n, f}, {name, d}));
  const nm = id => () => t(`ach.${id}.name`);
  [[20],[24],[28],[32],[36],[40],[44],[48],[52],[56],[60],[64],[68]]
    .forEach(([e]) => add('eu' + e, nm('eu' + e), () => TPL.earned(Math.pow(10, e)), () => S.stats.earned, Math.pow(10, e)));
  [[12],[16],[20],[24],[32],[40],[52],[64]]
    .forEach(([e]) => add('ru' + e, nm('ru' + e), () => TPL.rate(Math.pow(10, e)), () => Math.floor(D.rate), Math.pow(10, e)));
  for (const b of BLD) for (const n of [1, 50, 100, 150, 200, 300]){ if (b.id === 'part' && n === 50) continue;
    add(`b_${b.id}_${n}`, () => n === 1 ? t('tpl.bldFirst', {b:b.name}) : t('tpl.bldN', {b:b.name, n, u:b.unit}), () => t('tpl.bldTo', {b:b.name, n, u:b.unit}), () => S.bld[b.id], n); }
  FARMS.forEach((fm, f) => { const ks = ORDER.filter(k => KINDS[k].farm === f); if (ks.length) add('zf' + f, () => t('tpl.farmAll', {farm:FARMS[f]}), () => t('tpl.farmZk', {farm:FARMS[f]}), () => ks.filter(k => S.found[k] > 0).length, ks.length); });
  /* いも図鑑の神さまの id は zt115 のまま（芋がふえても id は変えない・ver 3.2）。うめる数は ぜんぶ */
  [[50],[75],[100],[115, ORDER.length]].forEach(([n, need = n]) => add('zt' + n, nm('zt' + n), () => t('tpl.zk', {n:need}), () => foundCount(), need));
  [[1000],[5000],[20000]].forEach(([n]) => add('rc' + n, nm('rc' + n), () => TPL.rare(n), () => S.stats.rares, n));
  add('gfev', nm('gfev'), () => t('ach.gfev.desc'), () => S.stats.goldFevers, 1);
  add('dfev', nm('dfev'), () => t('ach.dfev.desc'), () => S.stats.diaFevers, 1);
  add('fev100', nm('fev100'), () => t('ach.fev100.desc'), () => S.stats.fevers, 100);
  add('pres50', nm('pres50'), () => t('ach.pres50.desc'), () => S.prestiges, 50);
  add('pres100', nm('pres100'), () => t('ach.pres100.desc'), () => S.prestiges, 100);
  [[1e4],[1e6],[1e9],[1e12]].forEach(([n]) => add('sd' + Math.log10(n), nm('sd' + Math.log10(n)), () => TPL.seed(n), () => S.seeds, n));
  add('flick4', nm('flick4'), () => TPL.flick(1e4), () => S.stats.flicked, 1e4);
  add('flick5', nm('flick5'), () => TPL.flick(1e5), () => S.stats.flicked, 1e5);
  add('ship5', nm('ship5'), () => TPL.ship(1e6), () => S.stats.shipped, 1e6);
  add('play4', nm('play4'), () => TPL.play(50*3600), () => S.stats.play, 50*3600, fmtH);
  add('play5', nm('play5'), () => TPL.play(100*3600), () => S.stats.play, 100*3600, fmtH);
  [[1],[10],[20]].forEach(([n]) => add('ks' + n, nm('ks' + n), () => t('tpl.kiseki', {n}), () => S.kiseki, n));
}
/* 実績の名前・説明は表の ach.<id>.name・ach.<id>.desc（数字の入るものは dt のひな形） */
for (const a of ACH) if (!Object.getOwnPropertyDescriptor(a, 'name')) tProps(a, {name:() => t(`ach.${a.id}.name`), d:() => a.dt ? TPL[a.dt](a.n) : t(`ach.${a.id}.desc`)});
const achCount = () => ACH.filter(a => S.ach[a.id]).length;

