# 作業板（Claude と GPT で共用・始める前に読む・書く）

## いまのリーダー
- Claude（Fable）  ← しょーくんが決める。リーダーが根幹（設計・中心のコード）を持つ。もう片方は持ち場をもらった所だけ作るか、見る係

## 持ち場（さわっている所）
| だれ | 何 | さわるファイル | 枝・PR | いつから |
|---|---|---|---|---|

## 受けわたし（次の人へ）
- 12/31 Claude：ver 3.4 の残り（しょーくん「8言語分のズレがないかも先に確認したほうがいい」）＝ほかの言葉・はば 360・よこ持ち（ノッチ）で、レア芋の小窓が下のボタンに・フィーバーの札と付箋がベルトに・よこ画面のお知らせがレールに重なっていた → はばを測って合わせる形に直した（placeRare・fitRare・fitFever・dodgeFever・fitAch）。日本語の最後のめあて（1無量大数）で、ごほうびが画面の外に出るのも直した。数える道具 `node tools/hud_look.mjs` を足した（9言語 × 8つの大きさ・0）。工房の版 v1.6.1
- 12/31 Claude：App Store のレビュー（UFO が上のボタンに重なる・フィーバーの表示で芋が見えない）への直し＝ver 3.4・v1.6（PR #22）。おきゃくさんは上のボタンと付箋より下を通る（game-scene.js の evTop）・フィーバーは左はしの札とレールの光・お知らせとレア芋の小窓の場所・メニューにあそび工房のロゴ。点検：連打 日本語27回／英語9回 NG 0・i18n_look 0・おきゃくさんの重なり 0（PR のコメント）。次は【ios】に main のコミットを伝える（#shot=fever のスクショは撮りなおし）
- 12/22 Claude：App Store のお店の文の下書きを docs/kobo/store/<言語>/ に足した（en-US・de-DE・fr-FR・es-MX・pt-BR・ko・zh-Hans・zh-Hant × name・subtitle・keywords・description・promotional_text・release_notes）。もとは ios-kobo の apps/imo/store/ja。Codex の見る係（codex-irai #29）の案から52か所直した（冒頭を「全部はじく」でなく「選別」に・宣伝文にコインの使い道・キーワードから農場と無料の言葉を外す）。お店の文は es-MX で banda transportadora（ゲームの表 es.json は cinta＝あとで見直す）。次は【ios】にコミットを伝える
- 12/22 Claude：docs/kobo/gamecenter.json に7言語（de-DE・fr-FR・es-MX・pt-BR・ko・zh-Hans・zh-Hant）を足し、en-US をゲームの中の英語にそろえた（名前は src/i18n の ach.<id>.name と同じ・ID・点・隠し・絵・日本語は同じ）。説明の言い回しは Codex の見る係（codex-irai #28）の案から21か所直した（1兆は数の言葉で・de・fr・es・zh-Hans はゲームの記号をかっこでそえる）。ゲームの表で見つけたずれ（まだ直していない）：ach.mabo.desc の芋の名前が図鑑の名前とちがう（en・es・pt-BR・zh-Hans・zh-Hant。es は別の芋 Papa fantasma）・フィーバーの呼び名が実績の説明とちがう（en gfev・es gfev・pt-BR fev1・zh-Hans sfev）。次は【ios】のお店の文の下書き（docs/kobo/store/<言語>/）
- 12/22 Claude：版 v1.5（多言語・ゲームの中は ver 3.3）を RELEASES.md に足した。連打 `python3 tools/mash.py 30 3 all all` 27回 NG 0・英語（en）9回 NG 0。次は【ios】（配信の国・言語ごとのお店のページとスクショ・Game Center の実績の名前の言語）
- 12/21 Claude：codex-irai #27 の9こを直した（PR #18）。確かめ：tools/ja_same.mjs ちがい0・tools/i18n_look.mjs 見つけた数0（場面 34・Game Center のボタンも見る）・連打 ja/de NG 0。次は版を出す準備（RELEASES.md・【ios】への連絡）
- 12/19 【imo】のチャットで PR #17 を点検して5つ直した（日本語の「いもの奇跡」の行・ことばの切りかえ・×1 のボタン・めあての題・いもの種の数え方）。直したあと：ja_same ちがい 0（場面 20）・i18n_look 0こ・mash ja／fr NG 0。ことばを切りかえたあとは relang が fitHeads(document) ではかりなおす（fitLine は日本語でも字の大きさをもとにもどす）
- 12/17 夜 issue #16：8言語の見た目の直し（codex-irai #26 の18こ）と訳の見直しは PR（claude/night-16）。点検は `node tools/i18n_look.mjs`（0こ）・日本語は `node tools/ja_same.mjs`・用語は docs/i18n-glossary.md

## しょーくんに聞くこと
- 

## 決まったこと（新しい順・5行まで）
- 12/30 ベルトの上（とくに手でポイッする上のほう）に物をかぶせない・ボタンや小窓が芋やおきゃくさんのタップを取らない。フィーバーなどの状態は、字の帯でなく光と小さな札で見せる（しょーくん OK・docs/MAP.md の「お知らせの決まり」）
- 12/21 よこ画面（高さ520pxまで）の芋のカードと実績の窓の直しは、日本語にも入れる（しょーくん OK・たて画面の日本語は変えない）
- 12/17 8言語の表を入れた（codex-irai #18〜#25 の訳を点検して直した）。言語ごとの見た目の決まりは docs/MAP.md の「ことば」
- 12/17 多言語の土台（ver 3.3・PR #13）をマージ。画面の字は src/i18n/ の表から
