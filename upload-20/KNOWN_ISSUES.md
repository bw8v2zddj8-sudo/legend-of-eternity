# Ver.4.4 累積残件
PART43_A_HISTORY.md、PART*_REMAINING.txt、PHASE*.md を継承。旧課題を削除せず、解消した範囲と未検証範囲を分ける。

|追跡先|状態・課題|確認方法|
|---|---|---|
|Phase 1|起動阻害はローカルJSONで解消。43・44の通常外見連携は環境内検証済み|PART43_A.md、PHASE1.md。別途44-B版の原本は未照合|
|Phase 2|一般素材65枚未納。固有装飾・翼・尾・紋章は受入検査・選択・失敗時処理を実装。実素材の重なり未検証。共通演出と固有絵の組合せ未検証|PHASE2_REQUEST.md・CSVで一括依頼。透過、顔の隠れ、翼と尾の重複、装備との前後、端末負荷を検査|
|Phase 2|試練の勝利数・レベル、職業2種の対応は暫定。種族固有試練内容、他16職業の追加称号は未確定|既存経路を保持。全15種族のA1〜4連続戦闘と再ログインは隔離JSONで合格。通常育成の難易度、実旧データと実機は未検証|
|Phase 2|専用3形態は統合済み。頭頂・足元は近似、顔・衣装・体格は厳密一致せず、通常の解像度と真形態の発光を要再確認|PHASE2.md。実機目視、専用装備との重なり、旧通常画像の公開範囲を確認|
|Phase 3〜4|迷宮・戦闘・報酬・ランキング全体の統合は未検証|旧50〜60を追跡。フィールド戦闘開始の合格と区別|
|Phase 5〜6|全14枠の本体合成、装備側の才能名判定、専用モデルの実描画は未完|本人判定、全種族と各部位の表示を比較|
|Phase 7〜9|一般才能の5段階要件と復元版6段階の差、幻獣・神装・魔法・UI、古い版表示|既存値を保持し仕様の整合と移行を検証|
|Phase 8〜9|Firefoxはページ作成時停止。実機の回転・IME、実旧セーブ、実運営環境、PostgreSQL未検証|実機、許可されたデータ複製、専用テスト環境で再確認|
|Phase 9〜10|34-F差分、全素材の品質、旧残件の網羅照合|輪郭・配色・隣接断片・透過・瞳を目視。未検証のまま公開しない|

## 42-E当時の記録（履歴。状態は上記を優先）
PART42_E_REMAINING.txt と過去の全残件ファイルを正本として参照する。以下は主要項目の要約であり置き換えではない。
- 起動阻害: server/index.js の直接参照 daily, equipment, evolution, game, genesis, online, quests, store, summon42 が欠落との記録。package.json も欠落。正規版から復元する。
- Part34-F 未復元差分。全種族の輪郭、背景残留、隣接断片、色・髪型・瞳の一致、種族特徴の品質。
- スライムの透明感・形状・核。HOOKの解像度・輪郭・装飾・瞳、覚醒2種、装備連携。
- 専用アカウント実認証、旧能力データ、画像アクセス制御、保存・移行・ブラウザ実動作。
- 覚醒・進化・装備・全画面の連携、過去の全残件。

## Phase 3 追加残件（前段の残件は継続）
- Part50〜52 地形背景4枚・部屋5枚の受領、統合、縮小表示確認。罠解除・謎解きの暫定判定、過去階履歴をPhase 4でも追跡。
- Part53〜55 通常敵の地形別対応を全件確認。ボス6種の既存絵は暫定。専用12枚の透過・位置検査、形態切替、通常育成での難度・報酬検証が必要。
- Phase 2の一般素材65点は未受領。Firefox、実機、実旧セーブ複製、PostgreSQLの検証をPhase 8〜9まで追跡。

## R02-E・F 隔離検証版
R01-sha256.txtは旧基準専用。現版はEF-sha256.txtを照合。R02-EF.mdとEF-issues.csvを優先し、過去の残件も保持。正式統合・R03は次の指示待ち。

## R02-H 隔離版
R02-H.md、EF-issues.csvの49件、H-G4.csvの6件とH-review.csv、H-adoption.csv参照。過去の照合リストは履歴。現在はH-sha256.txtを使用。外部管理設定必須。P0未解決につき正式統合・公開・R03保留。

## R03 隔離版
R03.md、R03-mapping.csv、R03-review.csvを参照。素材65枚は候補として照合済み。既存の素材待ち記載は履歴として保持。運営者承認、R02-Hの残件、実機検証は継続。

## R03 運営者レビュー後の更新（過去の合成・表示手順に優先）
FULLBODY.md を参照。人物の単純な切り貼り、翼・尾・固有装飾の旧合成案は不採用。全身原画、姿勢専用素材、実ゲームでの運営者承認が必要。ChatGPTが原画制作、Codexが統合と検証を担当。過去の原画、EF-issues.csv、H-G4.csv、H-review.csv、R03-review.csv と既存残件を保持。新工程の追加なし。未登録の全身画・動作、装備加工とPvPの本実装、実機検証、外部照合復元は未完了。無許可の正式採用・本番接続・公開は禁止。

## R03 全身モーション更新
MOTION.md の動作・審査手順を優先。専用走行、接続・遮蔽記録と不足検出を隔離実装。画像登録0件、正式採用なし。翼尾の本数指定（妖狐進化以外）、実画の関節・接地・衣装変形・陰影・装備の画素遮蔽、長時間負荷、実端末、運営者承認は未完了。装備加工・PvPの隔離試作で残る費用・資格・発行台帳・認証・競合・復元審査も継承。新規工程は追加しない。

## R03 装備加工候補
読み取り専用比較を追加。発行台帳・段階・費用・取引ロック・HTTP/UI・実加工は未完了。正式採用なし。

## Online integration review
58/58 local tests passed. Party capacity, duplicate membership, leadership transfer, guild donation and market transfer tested through online.act and section serialization. HTTP, actual DB, PvP and concurrent requests remain unverified. No production code changes.

## R03 HTTP integration
Isolated local HTTP registration, duplicate registration, concurrent character creation, town action, logout, restart and login passed with JSON persistence. PostgreSQL, real browser interaction, production H control and owner authentication remain unverified. No production code changes.

## R03 motion follow-up
Run now rejects any reuse of walking frame hashes. 60/60 tests passed. No artwork registered; visual approval and browser verification remain pending. Renderer hash changed; existing approval evidence must be revalidated.

## R03 統合後の残件
- 装備の費用・融合条件と経済バランス、旧装備の原値証明、既存品の安全な台帳登録、神装の固有効果・セットの未承認部分。由来不明品の加工は保留。発行時の経路と現在の所有者だけでは過去の由来を証明できない。
- 競技資格・対戦式・装備補正・切断期限・放置・談合対策・同時参加制限・対戦履歴の保持量と報酬は未確定。試合は手動更新。未応答の招待は取消、競技中は降参。専用アカウントは新規テスト機能の対象外。
- local44 は試験領域。履歴容量、世代別精算、障害復旧、本番規模の同時負荷、独立した長期保全は未検証。迷宮の旧クライアントは送信元の部屋情報なしでも互換受付。長期間の自然進行、全実セーブは未確認。
- 参考画像150点は成果物に保持し未採用。前回の保留6点は未登録。完成全身画と専用モーションの実画、実機品質、陰影・遮蔽、運営者承認は未完了。旧画像を代用品にしない。幻獣の戦闘中の切替規則など未定義項目は保留。
- EF-issues.csv、H-G4.csv、H-review.csv、R03-review.csv、過去の残件を継承。試験合格と正式統合は区別する。今回の合格範囲はR03-MERGED.mdと報告ZIP参照。
R03 継続修正の結果と未解決事項は R03-PLAY.md を参照。既存残件を継承。
R03 継続。比較画像150枚の上・左右端の判定、複数地図・深層での育成、実機は未完。以前の全残件を継承。
R03 画質と参照調査の未解決事項は HANDOFF.md 末尾。既存全件を継承。
R03 画質・復旧試験の継続項目は HANDOFF.md 末尾。既存残件を継承。緑色の縁14点は要審査。
R03 既存7大工程。取得中断・画面回転・受入事前検査を改善。初期職業差の扱いは審査保留。HANDOFF末尾を参照。旧残件は継承。
R03 部分統合。905枚と1030参照は未取得、guard-03/04は断片要確認。全身画承認なし。旧残件は維持。
