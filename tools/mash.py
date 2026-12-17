"""連打テスト（ぽいっと！いも工場・ver 3.1）
App Store の審査で、ほかのゲームが「チュートリアルで連打したら進めなくなった」（2.1(a)）で戻されたので、同じことが起きないか見る。
タッチのまねで、画面のあちこち・ボタン・芋を すごい速さでタップしつづけ、そのあと ふつうの手順で もとにもどれるか（unstick）を見る。

  python3 tools/mash.py [秒] [回] [画面] [データ]
    秒   ：1回の連打の長さ（ふつう 40）
    回   ：くりかえす回数（seed を変える。ふつう 4）
    画面 ：ipad（たて 631×908＝アプリの iPad Air 11 の拡大のあと）・ipadl（よこ 1180×820）・phone（390×844）・all（3つとも）
    データ：new（データなし＝チュートリアルから）・mid（工場がそだったデータ・留守の窓・とちゅうで ラッシュと おきゃくさん を起こす）
            late（転生できるデータ）・both（new と mid）・all（3つとも）
    言葉 ：ja・en・de・ko… を入れると ?lang= をつけて動かす（ver 3.4・なければ端末の言語＝ここでは ja）

  アプリのまね（ver 3.1）：Game Center にログインした形（APP_GAMECENTER と APP_RANKING などを空の関数で用意）で動かすので、
  ランキング・Game Center の実績のボタンも連打する（アプリでは Apple の画面が開くが、ここでは何も開かない）

  出る行：「OK」か「NG …」（NG はスクショを /tmp/imo_mash に）。最後に まとめ
"""
import json, os, random, sys, tempfile
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEC = float(sys.argv[1]) if len(sys.argv) > 1 else 40
RUNS = int(sys.argv[2]) if len(sys.argv) > 2 else 4
DEV = sys.argv[3] if len(sys.argv) > 3 else 'all'
DATA = sys.argv[4] if len(sys.argv) > 4 else 'both'
LANG = sys.argv[5] if len(sys.argv) > 5 else ''
OUT = '/tmp/imo_mash'; os.makedirs(OUT, exist_ok=True)
SIZES = {'ipad': (631, 908), 'ipadl': (1180, 820), 'phone': (390, 844)}

html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
HOOK = ("window.__imo = {get S(){return S}, get titleOn(){return titleOn}, get openDr(){return openDr}, get tutPot(){return tutPot}, get beltOff(){return beltOff},"
        " get evs(){return evs}, get rushT(){return rushT}, get pots(){return pots}, paused, tutStopY, recalc, evStart, startRush, BLD, A:() => A};\n")
assert html.count('const hot = window.claude') == 1
html = html.replace('const hot = window.claude', HOOK + 'const hot = window.claude')
tmp = tempfile.mkdtemp(); page_file = os.path.join(tmp, 'index.html')
open(page_file, 'w', encoding='utf-8').write(html)

BLD_MID = {'part': 30, 'air': 20, 'hatake': 15, 'robo': 8, 'line2': 5, 'chips': 3, 'truck': 2, 'lab': 1, 'sky': 1, 'space': 1, 'shrine': 1, 'time': 1, 'imo': 1}
SAVES = {'mid': {'tut': 7, 'seenHelp': True, 'coins': 5e7, 'stats': {'earned': 1e8, 'earnedRun': 1e8, 'play': 4000, 'shipped': 3000}, 'bld': BLD_MID},
         'late': {'tut': 7, 'seenHelp': True, 'lastSeen': 0, 'coins': 3e12, 'stats': {'earned': 3e12, 'earnedRun': 3e12, 'play': 9000, 'shipped': 9000}, 'bld': BLD_MID}}
APP = ("window.APP_GAMECENTER = true; for (const f of ['APP_RANKING', 'APP_ACHIEVEMENTS', 'APP_REVIEW', 'APP_SCORE', 'APP_ACHIEVE'])"
       " window[f] = () => {};")
MODALS = ['cardModal', 'helpModal', 'menuModal', 'achModal', 'awayModal', 'presModal']
CLOSE = {'cardModal': '#cardClose', 'helpModal': '#helpClose', 'menuModal': '#menuClose', 'achModal': '#achClose', 'awayModal': '#awayOk', 'presModal': '#presNo'}
STATE = """() => { const m = window.__imo, vis = id => { const e = document.getElementById(id); return !!e && !e.hidden; };
  const t = m.tutPot;
  return {title:m.titleOn, dr:m.openDr, modals:%s.filter(vis), scrim:document.getElementById('scrim').classList.contains('on'),
    tut:m.S.tut, tutY:t ? t.y : null, tutX:t ? t.x : null, stop:m.tutStopY(), belt:m.beltOff, A:m.A(),
    scroll:[window.scrollX, window.scrollY, document.scrollingElement.scrollTop],
    inertOpen:['shopDrawer', 'zukanDrawer'].filter(id => { const d = document.getElementById(id); return d.classList.contains('open') !== (m.openDr === id.replace('Drawer', '')); }),
    nan:['coins'].filter(k => !isFinite(m.S[k])), coins:m.S.coins}; }""" % json.dumps(MODALS)
BTNS = """() => [...document.querySelectorAll('button, .brow, .zcell, #title, #rarePop, #questTab, canvas')].filter(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
  return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && s.display !== 'none' && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; })
  .map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2, e.id || e.className.toString().slice(0, 20)]; })"""

def mash(pg, rnd, sec, w, h, data):
    n = 0; t_end = sec*1000; t = 0; nxt = 3000
    while t < t_end:
        if data == 'mid' and t >= nxt:   # とちゅうで ラッシュ と おきゃくさん
            nxt += 6000; pg.evaluate("(id) => { const m = window.__imo; if (!m.titleOn){ if (m.rushT <= 0 && Math.random() < .5) m.startRush(); m.evStart(id); } }",
                                     rnd.choice(['hatake', 'line2', 'chips', 'truck', 'lab', 'sky', 'space', 'shrine', 'time', 'imo']))
        r = rnd.random()
        if r < .5:     # どこでも
            pts = [(rnd.uniform(0, w), rnd.uniform(0, h))]
        elif r < .8:   # 同じ所を 何回も（連打）
            if rnd.random() < .5:
                st = pg.evaluate(STATE)
                if st['tutY'] is not None: x, y = st['tutX']*st['A'], st['tutY']*st['A']
                else: x, y = rnd.uniform(0, w), rnd.uniform(h*.2, h*.8)
            else:
                b = pg.evaluate(BTNS); x, y = (rnd.choice(b)[:2] if b else (w/2, h/2))
            pts = [(x + rnd.uniform(-6, 6), y + rnd.uniform(-6, 6)) for _ in range(rnd.randint(4, 12))]
        else:          # ボタンを つぎつぎ
            b = pg.evaluate(BTNS); pts = [tuple(rnd.choice(b)[:2]) for _ in range(rnd.randint(2, 6))] if b else [(w/2, h/2)]
        for (x, y) in pts:
            x = min(max(1, x), w - 1); y = min(max(1, y), h - 1)
            if rnd.random() < .85: pg.touchscreen.tap(x, y)
            else: pg.mouse.click(x, y)
            d = rnd.randint(15, 70); pg.wait_for_timeout(d); t += d + 8; n += 1
    return n

def unstick(pg):
    """ふつうの手順で もとにもどす。もどれなかったら そのわけを返す"""
    for _ in range(8):
        st = pg.evaluate(STATE)
        if st['title']: pg.click('#title'); pg.wait_for_timeout(300); continue
        if st['modals']:
            sel = CLOSE[st['modals'][0]]
            if not pg.is_visible(sel): return f"{st['modals'][0]} のとじるボタンが見えない"
            pg.click(sel); pg.wait_for_timeout(350); continue
        if st['dr']:
            sel = '#shopClose' if st['dr'] == 'shop' else '#zukanClose'
            if not pg.is_visible(sel): return f"{st['dr']} のとじるボタンが見えない"
            pg.click(sel); pg.wait_for_timeout(350); continue
        break
    st = pg.evaluate(STATE)
    if st['title'] or st['modals'] or st['dr']: return f"とじられない：{st}"
    if st['scrim']: return 'scrim（暗い幕）がのこっている'
    if st['inertOpen']: return f"引き出しの開き具合がずれている：{st['inertOpen']}"
    if any(st['scroll']): return f"画面がずれている（scroll {st['scroll']}）"
    if pg.evaluate('() => window.__imo.paused()'): return f"止まったまま（paused）：{st}"
    # ベルトが動くか（チュートリアルで止まっているなら、芋をタップして進むか）
    b0 = st['belt']; pg.wait_for_timeout(1500); st = pg.evaluate(STATE)
    if st['tutY'] is not None and st['tutY'] >= st['stop']:
        tut0 = st['tut']; pg.touchscreen.tap(st['tutX']*st['A'], st['tutY']*st['A']); pg.wait_for_timeout(600)
        st2 = pg.evaluate(STATE)
        if st2['tut'] == tut0: return f"チュートリアルの芋をタップしても進まない：{st2}"
        b0 = st2['belt']; pg.wait_for_timeout(1500); st = pg.evaluate(STATE)
    if st['belt'] == b0: return f"ベルトが動かない：{st}"
    return None

results = []
with sync_playwright() as p:
    b = p.chromium.launch()
    devs = list(SIZES) if DEV == 'all' else [DEV]
    datas = ['new', 'mid'] if DATA == 'both' else ['new', 'mid', 'late'] if DATA == 'all' else [DATA]
    for dev in devs:
        w, h = SIZES[dev]
        for data in datas:
            for run in range(RUNS):
                seed = run*7919 + len(dev)*31 + (0 if data == 'new' else 5)
                rnd = random.Random(seed)
                ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True)
                pg = ctx.new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                sv = dict(SAVES[data], lastSeen=0) if data in SAVES else None
                init = ("try{localStorage.setItem('imo-v2', JSON.stringify(Object.assign(%s, {lastSeen:%s})))}catch(e){}" % (json.dumps(sv), 'Date.now() - 3600e3' if data == 'mid' else '0')) if sv else ''
                pg.add_init_script(APP + init)
                pg.goto('file://' + page_file + ('?lang=' + LANG if LANG else '')); pg.wait_for_timeout(700)
                taps = mash(pg, rnd, SEC, w, h, data)
                why = unstick(pg)
                st = pg.evaluate(STATE)
                if errs: why = (why + ' / ' if why else '') + 'エラー：' + errs[0]
                if st['nan']: why = (why + ' / ' if why else '') + 'NaN：' + ','.join(st['nan'])
                tag = f'{dev}・{data}・{run + 1}'
                if why:
                    f = os.path.join(OUT, f'{dev}-{data}-{run + 1}.png'); pg.screenshot(path=f)
                    print(f'NG {tag}：{why}（タップ {taps}回・{f}）', flush=True)
                else:
                    print(f'OK {tag}（タップ {taps}回・チュートリアル {st["tut"]}）', flush=True)
                results.append(bool(why)); ctx.close()
    b.close()
print(f'まとめ：{len(results)}回のうち NG {sum(results)}回')
