# 用語の表（ことば・12/17 issue #16）

訳を足す・直すときは、この表の言葉にそろえる（同じ物は同じ言葉）。表にない言葉は ja の意味に近く、子どもが見てもきつく感じない言い方で。

| 日本語 | en | de | fr | es | pt-BR | ko | zh-Hans | zh-Hant |
|---|---|---|---|---|---|---|---|---|
| 芋（文の中） | potato | Knolle（Kartoffel- は名前の頭だけ：Kartoffelfabrik・Kartoffelsamen・Kartoffelfeld・Kartoffelgott） | patate | papa | batata | 감자 | 土豆 | 馬鈴薯（芋の名前は「〜薯」） |
| ふつう芋 | Regular | Normal | Bonnes | Normal | Comum | 보통 | 普通 | 普通 |
| わる芋 | bad potato | miese Knolle（Miesknolle）・タブは Mies | vilaine patate | papa mala | batata ruim | 불량 감자 | 坏土豆 | 壞薯 |
| レア芋 | rare potato | seltene Knolle | patate rare | papa rara | batata rara | 레어 감자 | 稀有土豆 | 稀有薯 |
| ポイッ（かけ声・fx.flick・fx.flick2・tut.bad） | Flick! | Hopp! | Hop ! | ¡Hop! | Opa! | 톡! | 咻！ | 咻！ |
| ポイッする（動き） | flick | wegschnippen | éjecter | tirar（tocar y hop） | tirar | 휙 던지다 | 弹飞 | 彈飛 |
| 出荷 | ship | Versand | envoi | envío | envio | 출하 | 出货 | 出貨 |
| 施設 | facility | Anlage | installation | instalación | instalação | 시설 | 设施 | 設施 |
| 改良 | upgrade | Upgrade | amélioration | mejora | melhoria | 강화 | 升级 | 升級 |
| いもの種 | potato seeds | Kartoffelsamen | graines de patate | semillas de papa | sementes de batata | 감자 씨앗 | 土豆种子 | 馬鈴薯種子 |
| 種の改良 | seed upgrades | Samen-Upgrades | améliorations de graines | mejoras de semillas | melhorias de sementes | 씨앗 강화 | 种子升级 | 種子升級 |
| 種ボーナス（生産の倍率） | seed bonus | Samenbonus | bonus des graines | bono de semillas | bônus de sementes | 씨앗 보너스 | 种子加成 | 種子加成 |
| 転生 | Prestige | Neustart | Prestige | Renacer | Recomeço | 환생 | 转生 | 轉生 |
| 工場をたたむ | close the factory | Fabrik schließen | fermer l’usine | cerrar la fábrica | fechar a fábrica | 공장 접기 | 关闭工厂 | 工廠收攤 |
| 図鑑 | Collection | Sammlung | Collection | Colección | Coleção | 도감 | 图鉴 | 圖鑑 |
| 実績 | Achievements | Erfolge | Succès | Logros | Conquistas | 업적 | 成就 | 成就 |
| めあて | Goal | Ziel | Objectif | Meta | Metas | 목표 | 目标 | 目標 |
| フィーバー | Fever | Knollenfieber（Fieber） | Fièvre patate（fièvre） | Fiebre de papas | Febre | 피버 | 狂欢时间 | 狂熱時間 |
| わる芋ラッシュ | Bad Potato Rush | Miesknollen-Flut | Ruée de vilaines patates | Avalancha de papas malas | Onda de batatas ruins | 불량 감자 러시 | 坏土豆来袭 | 壞薯大軍 |
| おきゃくさん | visitor | Besuch | visiteur | visita | visitante | 손님 | 访客 | 訪客 |
| お金（文の中） | coins | Münzen | pièces | monedas | moedas | 코인 | 金币 | 金幣 |
| 留守ボーナス | Away bonus | Offline-Bonus | Bonus d’absence | Bono por ausencia | Bônus offline | 부재 보너스 | 离线奖励 | 離線獎勵 |
| いもの奇跡 | Potato Miracle | Knollenwunder | Miracle patate | Milagro papero | Milagre da Batata | 감자의 기적 | 土豆奇迹 | 馬鈴薯奇蹟 |
| パートさん | Part-Timer | Aushilfe | Renfort | Ayudante | Ajudante | 알바생 | 兼职工 | 打工夥伴 |
| 工場 | Factory | Fabrik | Usine | Fábrica | Fábrica | 공장 | 工厂 | 工廠 |

## 決まり
- お金の言葉は、コインの絵がすぐとなりにある所（上のお金と毎秒・工場の上のお金・施設と改良の値段・転生のバーの数）では出さない（コードの `cmoney`・CSS の `.yen`・`.yen2`）。文の中（めあての報酬・留守の窓・お知らせ・説明）はそのまま。日本語の「円」は変えない
- 実績の名前「施設 ×数」（tpl.bldN）は、ラテン文字の言葉では数え方（{u}）を入れない（名前とかさなるため。コードで空にする）
- 題・大きく出るかけ声は、子どもが見てもきつく感じない語感に。「出ていけ」「捨てろ」の言い方（Fuera・Xô・Virer・dehors・Weg・丢掉 など）は使わない
- 区切りの点：ラテン文字は「 · 」、ko・zh は「·」（日本語の「・」U+30FB は使わない）
- フランス語の ! ? : ; の前は切れない空白（U+00A0）。施設の数え方（bld.*.unit）はラテン文字では頭に空白
- 長さ：芋の名前は図鑑のマスとカードで1行、施設の名前は16字くらい、ボタン・タブ・見出しは1行（入らないときは画面が字をちぢめる。12px でも入らないときだけ訳を短くする）
