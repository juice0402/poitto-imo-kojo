# ぽいっと！いも工場（記号 imo）

- 作業の前に docs/WORK.md を読む・書く（GPT との共同の作業場・code-rules の I）
- 直すのは src/。直したら `node tools/build.mjs`（index.html を作る）→ `npm test`（ずれの確かめ）。**index.html は手で直さない**
- 直す前に docs/MAP.md（どのファイルに何があるか）→ 検索 → その範囲だけ読む
- 企画メモ・決めたことは claude.ai のプロジェクト「ネット副業」の claude/imo-game-idea.md
- 試しに遊ぶページ：https://claude.ai/artifact/LzBivAMEzrSNFaWBgChpWY（ver 3.4 の言語ごとの直し〜・12/31。同じチャットの中では同じ URL に出し直す。別のチャットから同じ URL に出すには前のページを全部読む必要があって重いので、新しい URL で出して、この行と企画メモの URL を書きかえてよい）
- セーブ名は imo-v2。古いセーブがそのまま読めるように、S の形を変えるときは merge で補う
- 絵はぜんぶコードで描いたドット絵（ART の表）。絵・音・コインや運のしくみをさわるときは claude/game-art-rule.md
- LICENSE は入れない（著作権はしょーくん）
- ゲーム工房に新しい版を出すときは RELEASES.md のいちばん上に版を足す（マージで Actions がタグと Releases を作る）
- Game Center：src/game-gc.js と docs/kobo/gamecenter.json（実績の ID は変えない）。バッジは python3 tools/badges.py
- App Store に出す前に `python3 tools/mash.py 30 3 all all`（連打テスト・NG 0 を確かめる）
- お知らせ・小窓・ボタン・付箋をさわったら `node tools/hud_look.mjs`（9言語 × 8つの大きさで、かぶさる物の場所を数える・0 にする）と `node tools/i18n_look.mjs`
- ベルトの上（とくに上のほう）に物をかぶせない・ボタンや小窓が芋やおきゃくさんのタップを取らない（docs/MAP.md の「お知らせの決まり」・ver 3.4）
