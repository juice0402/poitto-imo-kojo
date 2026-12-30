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
- ゲーム本体（2つ目の script。`(() => {` は game-i18n.js の1行目、`})();` は game-screens.js の最後）
  - game-i18n.js：ことば（ver 3.3・下の「ことば（i18n）」）。t・tv・tProps・setLang・pickLang・applyStatic・pseudo（?lang=xx）・数字の入れもの NF・DEC・UNITS・FONT
  - game-data.js：（名前・説明は表から引く。tProps で getter）いも KINDS（168。ver 3.2 で足した53しゅるいは最後・RARE_ADD でレアの重さの合計を変えない）・FARMS・GOOD_W/RARE_W/BAD_W・BAD_BASE/BAD_K（わる芋の出やすさ）・RARE_SEC／施設 BLD（20）・TIERS・UPG・FARM_DEALS・CATS・GOALS（めあて）／スタッフ STN・stLv（10・25・50・100 の段）／転生 PRES_MIN・PERKS・applyPerk
  - game-ach.js：実績 ACH（ver 3.3 で game-data.js から分けた）・fmtH・数字の入る文のひな形 TPL（実績とめあて）
  - game-core.js：状態 DEF・merge（古いセーブの補い）・load・save（セーブ名 imo-v2）／計算 recalc（D.cps・D.interval・D.lineRate）・earn／数字 fmt・fmtR・money・fmtTime（言語ごと）／画面の大きさ resize・layout・buildStatic／pix・img（ドット絵を部品に）／音 SFX・BGM
  - game-belt.js：ベルトの上 warm（はじめのゆっくり）・spawn・tapAt・ship・startFever・beltTick・fxTick・econTick／スタッフ stZone・stYs（持ち場は G.zoneY から下・ぎっしり）／描く drawBelt・drawPot・drawStations・draw
  - game-scene.js：施設の景色とラッシュ（ver 3.0）。drawZone（持ち場のしるし）・drawPanels（通路の設備）・popProduct（出荷の品物）・EVS/evTick/evTap（おきゃくさん・タップでおまけ）・rushTick（わる芋ラッシュ）
  - game-season.js：季節のかざり（ver 3.2・見た目だけ・芋のうしろ）。seaOf（日づけ→季節・南半球は天気の季節を6か月ずらす）・seaPick（#season=xmas などでえらべる。#shot= は #season がなければ なし）・seaBack（drawScene から。通路のかざりは G.zoneY−9・つぶは30こまで）・seaWorker（サンタぼうし）・seaPanel（設備の上の雪）・seaMenu（メニューの「季節のかざり」・S.seasonOff）
  - game-ui.js：toast・alignRows・fitText・hudTick（お知らせの順番・calmT）・fitCoins/fitRate（上のお金・毎秒をボタンにかからない大きさに）・setQuest・checkGoal・holdAchPop／実績 checkAch・renderAch／留守 calcAway・showAway／工場 renderShop・bldRow・buyBld・buyUpg／転生 renderSeed・doPrestige
  - game-gc.js：Game Center（ver 2.9）。アプリが APP_SCORE・APP_ACHIEVE を用意したときだけ送る。GC_ACH（実績15こ・ID は 'imo_' + ACH の id）・gcAch（checkAch から）・gcScore（出荷数・5秒ごとの save と画面を閉じたとき・60秒に1回まで）・gcSync（開いたときと app-gamecenter）。ver 3.1：gcBtns（アプリで Game Center にログインしたときだけ、上のランキングのボタン #rankBtn と 実績の窓の「Game Center の実績」#gcAchBtn を出す）・gcOpen（APP_RANKING・APP_ACHIEVEMENTS）・gcReview（はじめて工場をたたんだあとに1回だけ APP_REVIEW・S.revAsked）
  - game-shot.js：スクショの場面（App Store 用・ver 2.8）。URL の #shot=belt・fever・zukan・card:<芋>・shop・icon・badge:<実績の id>（fx はベルトの上の字の点検用・ver 3.4）で、きまった場面を出す（セーブしない）。shotState（見本の工場）・shotBelt（ベルトを動かしたあとの形）・shotIcon（アイコン 1024）
  - game-screens.js：図鑑 renderZukan／引き出し openDrawer・closeDrawers／カード・メニュー openCard・openMenu（ことばの行 renderLangRow・ことばを変えたあと relang）／タイトル startGame／はじまり frame（1コマでエラーが出ても次のコマは動かす）・start
- brand/asobi-kobo-logo-pixel.svg：あそび工房のロゴ（ドット絵版・連絡板 B8）。メニューのいちばん下（とじるの下・.kobo-logo・押せない）。shell.html の「@@include」でそのまま入る。形と色は変えない（もとは asobi-talk の public/img/brand/）
- 1つの .js は500行くらいまで。大きくなったら、節（`/* ---------- 〇〇 ---------- */`）の切れ目で分けて、shell.html に「@@include」を足す

## ことば（i18n・ver 3.3）
- 画面に出る字は **ことばの表 src/i18n/<言語>.json** から `t('節.名前', {n:…})` で引く。コードに字を直書きしない（コメントは日本語でよい）。新しい文を足したら ja.json にも足す
- 表は1つの JSON（キーは「節.名前」）。12/17 から9つ（ja と、codex-irai の【翻訳】で作って点検した8言語）。言語は ja＋en・de・fr・es・pt-BR・ko・zh-Hans・zh-Hant（LANG_ORDER。足すときは表を置くだけ・LOCALE と mapLang も見る）
- おもな節：`title.*`（ゲームの名前）・`ui.*`（shell.html と画面の部品）・`num.*`（`num.units` 万〜無量大数・`num.money` "{n}円"・`num.yen` 上の「円」）・`time.*`・`toast.*`・`fx.*`（ベルトの上の字）・`kind.<id>.name/desc`・`farm.<番号>`・`bld.<id>.name/unit/tag/desc`・`upg.<id>.name/desc`（1〜4段目は `upg.<施設><段>.name`、5段目から `upg.tier.<段>`）・`perk.<id>.*`・`stn.<施設>.speak`・`goal.<番号>`・`ach.<id>.name/desc`・`tpl.*`（数字の入る文のひな形）
- データの id はそのままキー（id は変えない）。数字の入る文は差しこみ（`{n}`・`{m}`＝money で作ったお金）。複数形のしくみはない
- 表にない言葉は en → ja の順でさがす
- えらび方：URL の `?lang=<言語>`（セーブしない）→ セーブの `S.lang`（メニューの「ことば」・null＝自動。表が2つ以上あるときだけメニューに出る）→ 端末の言語（navigator.languages。pt-*→pt-BR、zh-Hant・TW・HK・MO→zh-Hant、ほかの zh→zh-Hans、表がなければ en、en もなければ ja）。`<html lang>` もえらんだ言語に
- `?lang=xx`：確かめ用（メニューに出さない）。ja の文をアクセントつきのラテン文字にした表を開いたときに作る（日本語の1字→3字で、見た目の幅が約1.5倍・{n} とタグは残す）。`#shot=` といっしょに使える（`?lang=xx#shot=shop`）
- shell.html の字：`<!--t:キー-->`（そこに文字が入る）・`data-ta="キー"`（aria-label）。`<title>` は title.name
- 大きい数：ja・ko・zh は4けたごと（単位は表の num.units）、en・de・fr・es・pt-BR と xx は K・M・B・T → aa・ab…（1e15＝aa）。どれも 1e76 から ×10^。3けたの区切りと小数点は Intl.NumberFormat（de・fr・es・pt-BR は 1,5M）
- 字：ko・zh-Hans・zh-Hant は system-ui をいちばん前に（キャンバスの FONT と CSS の --f）。ほかは DotGothic16 のまま
- 長い言葉：今の fitText（16→14→12px）・clamp2 をそのまま使う。日本語でははみ出さない所で折り返したいときは `html:not([lang=ja])` の CSS で（日本語の見た目を変えない）
- 言語ごとの見た目の決まり（style.css の `html:not([lang=ja])…`・日本語の見た目は変えない）：題のロゴは1行（game-i18n.js の fitLogo がはばに合わせて字をちぢめる）・メニューのオン/オフは折り返さない・ラテン文字の言葉（ja・ko・zh のほか）は 図鑑のタブを「名前／数」の2行に・説明（.clamp2 は 12px）と実績の説明（14px）は行の数で切らず、そのリストでいちばん長いものの高さにそろえる（fitText が min-height を入れる）。フランス語の ! ? : の前は切れない空白（U+00A0）。施設の数え方（bld.*.unit）はラテン文字では頭に空白
- 訳を足す・直すとき：長さのめやす＝施設の名前 16字・図鑑ボーナスの見出しは数字とあわせて1行・実績の名前（tpl.bldFirst など）は短く
- 字の大きさは実測で（ver 3.4・issue #16・日本語はさわらない）：fitLine（1行に入るまで字をちぢめる）・fitHeads（窓と引き出しの見出し・大きな数・タブ・ボタン・メニューの行・h3。窓が開いたら MutationObserver から）・fitDock（下の図鑑・工場のボタンを2つ同じはばに）・fitQuest（付箋の題は2行まで・進み具合とごほうびの段も実測）。ベルトの上の字は game-belt.js の olText（実測 → 12px までちぢめる → 空白で2行 → 画面の中に寄せる。出荷口の看板は看板のはばで）
- お金の言葉：コインの絵のとなり（上のお金と毎秒・工場の上のお金・施設と改良の値段・転生のバー）は数字だけ（`cmoney`・`.yen`・`.yen2`）。文の中は num.money。日本語の「円」はそのまま
- よこ画面（高さ520px まで）：芋のカードは絵と文を左右に分け、説明だけスクロール・ボタンはいつも見える。実績の窓は2列（見出しと数・下のボタン2つを横に）で一覧を高く
- 用語の表：docs/i18n-glossary.md（訳を足す・直すときは表の言葉にそろえる）
- 見た目の点検：`node tools/i18n_look.mjs`（8言語 × 5つの大きさ × 字2つ〔dot＝DotGothic16 を差しこむ・off＝外の字を止める〕× 場面33〔#shot= と、アプリのまね（Game Center）と、セーブの試験値：全施設100・全図鑑・9.999e67・1.23e100・種12345と奇跡Lv.12・お知らせのかさなり・留守・転生の確かめ〕）。はみ出し・「…」・行の数で切れる・1行のはずが2行・枠の外・となりとのかさなり・お知らせのかさなり・10px より小さい字・ベルトの上の字が画面の外・横画面で一覧が1件より低い・窓のボタンが画面の外 を数え、ja にもある形はのぞく。**0こ**のこと。`--langs de --sizes 360x640 --fonts off --states belt,shop --shots <フォルダ>` でしぼれる。DotGothic16 は `npm i @fontsource/dotgothic16`（どこかのフォルダで）して `IMO_FONTS=<そのフォルダ>/node_modules/@fontsource/dotgothic16`。Playwright は require('playwright') か /opt/npm-tools。全部で 2,790 回ひらくので、2コアでおよそ1時間
- 日本語が前と同じか：`git show main:index.html > /tmp/old.html` → `node tools/ja_same.mjs /tmp/old.html`（5つの大きさ × 16場面の字・場所・字の大きさ。数字は 0 に・しまった付箋は見ない）
- 確かめ：`node tools/i18n_check.mjs`（npm test に入っている）。src/game-*.js と shell.html の文字列に日本語が残っていない・使うキーが ja.json にある・ほかの言語の表のキーと差しこみが ja と同じか（足りないキーは一覧を出すだけ・よけいなキーと差しこみのちがいは止める）

## ビルドと確かめ
- docs/kobo/gamecenter.json：Game Center のランキング（imo_best＝出荷数）と実績15こ（ja・en-US・点・隠すか）。ios-kobo がビルドのときに読む。ID は一度出したら変えない
- docs/kobo/achievements/<id>.png：実績のバッジ（1024・RGB）。python3 tools/badges.py で #shot=badge を撮って作る（--sheet <ファイル> で並べた見本）
- store/app-icon.png：アプリのアイコン（1024・#shot=icon を 1024×1024 の画面で撮ったもの。にこにこいもを変えたら撮りなおす）
- `node tools/build.mjs`：index.html を作る（Node の標準だけ。ことばの表 src/i18n/*.json は game-i18n.js の `/*@@i18n*/{}` に埋めこむ）
- `npm test`：`node tools/build.mjs --check`（index.html が src と同じか）＋ `node tools/i18n_check.mjs`（ことば）
- `tools/release/tag_releases.py`：RELEASES.md の版でタグのないものにタグと Releases（main へのマージで .github/workflows/release.yml が動かす）
- `python3 tools/loadtest.py`：負荷テスト（Playwright。転生をくり返し・施設を大量にして、1コマの時間とエラーを見る。早送りのロボットで1回目の転生の時間も）
- 季節のかざりの確かめ：URL に #season=xmas・newyear・winter・spring・summer・halloween・autumn・none（&south で南半球のクリスマス）。スクショの場面は #shot=belt&season=xmas のように
- `python3 tools/mash.py [秒] [回] [ipad|ipadl|phone|all] [new|mid|late|both|all] [言葉]`（言葉は ?lang=・ver 3.4）：連打テスト（タッチのまねで画面・ボタン・芋を連打 → ふつうの手順でもとにもどれるか）。**App Store に出す前にかならず**。ver 3.1 から アプリのまね（Game Center にログインした形）で動かす（ほかのゲームが「チュートリアルで連打して進めない」で審査に戻された・12/2）

## 枠の決まり（ver 2.4〜）
- 同じしゅるいの枠は、中身にかかわらず同じ大きさ。1行の名前は class="fit"（はみ出したら 16→14→12px）、説明は class="clamp2"（14px・高さ38px・2行まで）
- 描きなおしたら fitText(その入れもの) をよぶ（renderShop・renderSeed・renderUpgDetail・renderZukan・renderAch）
- 引き出しの背景はダンボール色（.drawer の --bg）。中のボタンは白っぽい色
- 縦のライン（ver 2.5）：施設・種の改良のリスト（.blist の .brow）は、アイコンの列と値段の列の幅を、そのリストでいちばん広いものにそろえる（alignRows が --iw・--cw に入れる。fitText の中でよばれる）。値段の列はコイン・種が左、数字が右。値段の列は行の4割まで、はみ出した数字は .fit でちぢむ

## お知らせの決まり
- **ベルトの上（とくに上のほう＝手でポイッする場所）に、物をかぶせない・タップを取らない**（ver 3.4・レビュー 12/29「UFO が設定のエリアに被ってて押したら違う画面」「フィーバーの表示が邪魔で芋が見えない」）。置き場所：
  - 上：お金とボタンの行・右はしに めあての付箋（せまい画面は細く＝.tight・fitQuest）・左はしに フィーバーの札（×倍／のこり秒・.fever）。まん中には何も出さない
  - 出口のすぐ上（下のまん中）：お知らせ（.toast）と実績（.achpop）。同時には出さない（toast が出たら holdAchPop）
  - 出口のわくの中（図鑑と工場のボタンのあいだ）：レア芋の小窓（.rpop・押すと芋のカード）。芋が流れていない所なので、芋のタップを取らない。左右は2つのボタンを測って決める（placeRare＝ほかの言葉はボタンが広い）・高さは決まり（出口のわくに入る高さ）・中身は fitRare（★がならばなければ「★7」・名前は 1行でちぢめて、だめなら 2行）
  - ベルトの左が広い画面（html.wide＝左のあきが 260px から・resize）：お知らせと実績は左のあいた所（図鑑のボタンの上）。はばは左のよけ幅（ノッチ）のぶんも引く・実績の名前は折り返す（fitAch）
  - **はばは決め打ちにしないで、測って合わせる**（言葉・字・画面で変わる）：フィーバーの札は fitFever（ベルトの中にかかるなら字を 14〜10px）・しまった付箋は fitQuest の .tight → .tight2 → .tight3・ひらいた付箋が札に重なるあいだは札をかくす（dodgeFever）。字が読みこまれたあと・画面の大きさ・言葉が変わったときに測りなおす
- フィーバーとラッシュは「レールの光」で見せる（game-scene.js の drawFever・drawRush）：光の高さ＝のこり時間・色＝しゅるい。光ときらきらはレールの上だけ（ベルトの中に出すとレア芋のキラキラとまちがえる）。字のお知らせは、はじめの3回だけ説明つき・あとは名前の1行（おわりの字は出さない）
- 「〇〇が出荷されちゃった…」の窓は、まだ図鑑にない芋のときだけ（いつもは出口の「のがした…」の字だけ）
- おきゃくさん（game-scene.js の evStart）の通り道は、上の表示（お金・ボタン・付箋）より下（evTop＝POS.topL・topR）。絵の上はしが、ゆれをふくめてそこより上に行かない。下のボタンにもかからない
- 新しい表示・新しく動く物を足したら、重なりを数える（画面の大きさ：はば 360・iPhone SE・ノッチのある iPhone〔上の safe area 47〜62px・よこ持ちは左右 62px〕・iPad たてよこ・スマホのよこ持ち。ボタンと付箋の下を通らないか・ベルトの上のほうをかくさないか）
- **かぶさる物の点検：`node tools/hud_look.mjs`**（9言語〔日本語も〕× 8つの大きさ・いちばん長い字で、札・お知らせ・小窓・付箋・メニューのロゴの「場所」を数える。見つけた数 0 にする・約10分）。i18n_look.mjs は字のはみ出しを見る道具で、場所の重なりは見ていない＝ver 3.4 のはじめの直し（PR #22）は i18n_look が 0 でも、ほかの言葉とせまい画面で重なりが残っていた。お知らせ・小窓・ボタンをさわったら両方回す
- 引き出しやカードを開いているあいだに起きた「めあて達成」と「実績」は、画面にもどって0.5秒たってから1つずつ出す
- 引き出しの中で出た大事なお知らせ（new・gold）は、閉じたら画面でもう一度ちゃんと出す
