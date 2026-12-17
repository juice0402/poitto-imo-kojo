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
    add(`b_${b.id}_${n}`, () => n === 1 ? t('tpl.bldFirst', {b:b.name}) : t('tpl.bldN', {b:b.name, n, u:/^(ja|ko|zh)/.test(LANG) ? b.unit : ''}), () => t('tpl.bldTo', {b:b.name, n, u:b.unit}), () => S.bld[b.id], n); }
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

