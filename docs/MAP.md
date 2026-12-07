# 地図

- 直すのは src/ のファイル。直したら `node tools/build.mjs` で index.html を作りなおす（`npm test` で src と index.html がずれていないか確かめる）
- **index.html は自動で作るファイル。手で直さない**（遊ぶ人が開く出口なので、コミットはする。場所・名前・1ファイルで動くことは変えない）
- 絵はコードで描いたドット絵（base64 の埋めこみはない）。探すときは `grep -n '関数名' src/*.js | cut -c1-200` → 前後だけ読む

## ファイルの役目（つなぐ順＝ src/shell.html の「@@include」の順）
- shell.html：HTML のわく（head・画面の部品の HTML・script のかこみ）。「@@include ファイル名」の行が、そのファイルの中身になる
- style.css：見た目（.hud 上の表示・.hud::before 上の黒い帯・.qnote めあての付箋・.toast/.achpop/.rpop お知らせ・.drawer 引き出し・.brow 施設の行・.zgrid 図鑑）
- 絵の表 ART（1つ目の script。`const ART = (() => {` は art-imo.js、`})();` は art-icons.js の最後）
  - art-imo.js：色の計算・PB（ドット絵の板）・いも39しゅるい（PAL・POT・shapeOf）
  - art-imo70.js：畑5〜11の70しゅるい（COL・XA・XB）・顔 face・potatoPB（わる芋のかざり holes・mold・wrinkle・cinder・burnt・rust は ver 3.0）
  - art-imo-plus.js：ver 3.2 で足した53しゅるいの絵（PAL・POT・XA・XB に Object.assign で足す。face:'none' の芋は XB で顔を描く・fpos で顔の位置）
  - art-scene.js：施設の景色の絵（ver 3.0）。item（出荷口から出る品物・施設ごと）・scn（おきゃくさんの絵・2コマ）
  - art-icons.js：アイコン IC（rank はランキングの表彰台・ver 3.1）・パートさんなど worker/airBox/roboBase（人数の段 lv で見た目が変わる・ver 3.0）・書き出し（ART の中身の一覧）
- ゲーム本体（2つ目の script。`(() => {` は game-data.js の1行目、`})();` は game-screens.js の最後）
  - game-data.js：いも KINDS（168。ver 3.2 で足した53しゅるいは最後・RARE_ADD でレアの重さの合計を変えない）・FARMS・GOOD_W/RARE_W/BAD_W・BAD_BASE/BAD_K（わる芋の出やすさ）・RARE_SEC／施設 BLD（20）・TIERS・UPG・FARM_DEALS・CATS・GOALS（めあて）／スタッフ STN・stLv（10・25・50・100 の段）／転生 PRES_MIN・PERKS・applyPerk／実績 ACH
  - game-core.js：状態 DEF・merge（古いセーブの補い）・load・save（セーブ名 imo-v2）／計算 recalc（D.cps・D.interval・D.lineRate）・earn／数字 fmt・fmtR・fmtTime／画面の大きさ resize・layout・buildStatic／pix・img（ドット絵を部品に）／音 SFX・BGM
  - game-belt.js：ベルトの上 warm（はじめのゆっくり）・spawn・tapAt・ship・startFever・beltTick・fxTick・econTick／スタッフ stZone・stYs（持ち場は G.zoneY から下・ぎっしり）／描く drawBelt・drawPot・drawStations・draw
  - game-scene.js：施設の景色とラッシュ（ver 3.0）。drawZone（持ち場のしるし）・drawPanels（通路の設備）・popProduct（出荷の品物）・EVS/evTick/evTap（おきゃくさん・タップでおまけ）・rushTick（わる芋ラッシュ）
  - game-season.js：季節のかざり（ver 3.2・見た目だけ・芋のうしろ）。seaOf（日づけ→季節・南半球は天気の季節を6か月ずらす）・seaPick（#season=xmas などでえらべる。#shot= は #season がなければ なし）・seaBack（drawScene から。通路のかざりは G.zoneY−9・つぶは30こまで）・seaWorker（サンタぼうし）・seaPanel（設備の上の雪）・seaMenu（メニューの「季節のかざり」・S.seasonOff）
  - game-ui.js：toast・alignRows・fitText・hudTick（お知らせの順番・calmT）・fitCoins/fitRate（上のお金・毎秒をボタンにかからない大きさに）・setQuest・checkGoal・holdAchPop／実績 checkAch・renderAch／留守 calcAway・showAway／工場 renderShop・bldRow・buyBld・buyUpg／転生 renderSeed・doPrestige
  - game-gc.js：Game Center（ver 2.9）。アプリが APP_SCORE・APP_ACHIEVE を用意したときだけ送る。GC_ACH（実績15こ・ID は 'imo_' + ACH の id）・gcAch（checkAch から）・gcScore（出荷数・5秒ごとの save と画面を閉じたとき・60秒に1回まで）・gcSync（開いたときと app-gamecenter）。ver 3.1：gcBtns（アプリで Game Center にログインしたときだけ、上のランキングのボタン #rankBtn と 実績の窓の「Game Center の実績」#gcAchBtn を出す）・gcOpen（APP_RANKING・APP_ACHIEVEMENTS）・gcReview（はじめて工場をたたんだあとに1回だけ APP_REVIEW・S.revAsked）
  - game-shot.js：スクショの場面（App Store 用・ver 2.8）。URL の #shot=belt・fever・zukan・card:<芋>・shop・icon・badge:<実績の id> で、きまった場面を出す（セーブしない）。shotState（見本の工場）・shotBelt（ベルトを動かしたあとの形）・shotIcon（アイコン 1024）
  - game-screens.js：図鑑 renderZukan／引き出し openDrawer・closeDrawers／カード・メニュー openCard・openMenu／タイトル startGame／はじまり frame（1コマでエラーが出ても次のコマは動かす）・start
- 1つの .js は500行くらいまで。大きくなったら、節（`/* ---------- 〇〇 ---------- */`）の切れ目で分けて、shell.html に「@@include」を足す

## ビルドと確かめ
- docs/kobo/gamecenter.json：Game Center のランキング（imo_best＝出荷数）と実績15こ（ja・en-US・点・隠すか）。ios-kobo がビルドのときに読む。ID は一度出したら変えない
- docs/kobo/achievements/<id>.png：実績のバッジ（1024・RGB）。python3 tools/badges.py で #shot=badge を撮って作る（--sheet <ファイル> で並べた見本）
- store/app-icon.png：アプリのアイコン（1024・#shot=icon を 1024×1024 の画面で撮ったもの。にこにこいもを変えたら撮りなおす）
- `node tools/build.mjs`：index.html を作る（Node の標準だけ）
- `node tools/build.mjs --check`（＝ `npm test`）：index.html が src と同じか
- `tools/release/tag_releases.py`：RELEASES.md の版でタグのないものにタグと Releases（main へのマージで .github/workflows/release.yml が動かす）
- `python3 tools/loadtest.py`：負荷テスト（Playwright。転生をくり返し・施設を大量にして、1コマの時間とエラーを見る。早送りのロボットで1回目の転生の時間も）
- 季節のかざりの確かめ：URL に #season=xmas・newyear・winter・spring・summer・halloween・autumn・none（&south で南半球のクリスマス）。スクショの場面は #shot=belt&season=xmas のように
- `python3 tools/mash.py [秒] [回] [ipad|ipadl|phone|all] [new|mid|late|both|all]`：連打テスト（タッチのまねで画面・ボタン・芋を連打 → ふつうの手順でもとにもどれるか）。**App Store に出す前にかならず**。ver 3.1 から アプリのまね（Game Center にログインした形）で動かす（ほかのゲームが「チュートリアルで連打して進めない」で審査に戻された・12/2）

## 枠の決まり（ver 2.4〜）
- 同じしゅるいの枠は、中身にかかわらず同じ大きさ。1行の名前は class="fit"（はみ出したら 16→14→12px）、説明は class="clamp2"（14px・高さ38px・2行まで）
- 描きなおしたら fitText(その入れもの) をよぶ（renderShop・renderSeed・renderUpgDetail・renderZukan・renderAch）
- 引き出しの背景はダンボール色（.drawer の --bg）。中のボタンは白っぽい色
- 縦のライン（ver 2.5）：施設・種の改良のリスト（.blist の .brow）は、アイコンの列と値段の列の幅を、そのリストでいちばん広いものにそろえる（alignRows が --iw・--cw に入れる。fitText の中でよばれる）。値段の列はコイン・種が左、数字が右。値段の列は行の4割まで、はみ出した数字は .fit でちぢむ

## お知らせの決まり
- 引き出しやカードを開いているあいだに起きた「めあて達成」と「実績」は、画面にもどって0.5秒たってから1つずつ出す
- 引き出しの中で出た大事なお知らせ（new・gold）は、閉じたら画面でもう一度ちゃんと出す
