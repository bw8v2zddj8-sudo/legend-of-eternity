# 新Part43-A ｜ 復元・調査・画面設計

2026-12-13。新42-Eの5分割ZIPから1,784ファイルを統合。元ファイルは変更なし。次は43-B。公開、push、デプロイは保留。

## 復元と再現
[公開旧版](https://github.com/bw8v2zddj8-sudo/legend-of-eternity/tree/81ff17ec71f7167788320693f9722a439e0cb0dd) のREADMEの作品名、server/world.js の共通処理、種族15・職業22、専用処理の対応を照合。42-Eと同一版とは断定しない。ルート直下の旧game.jsは5種族のみのため採用せず、以下を無改変で追加。

- server/ の online, quests, evolution, genesis, store, game, equipment, summon42, daily と world から参照する aptitude（各 .js）
- 推移依存 state-sections, monster-art, supply-art, variant-art（各 .js）
- package.json、tests/game.test.js、.gitignore

Node 24.22.3。DATABASE_URL 未設定で npm start はローカルJSON保存を使用。テストでは実データを使わず、PART43_A_live.py が一時ディレクトリにサーバーを複製してポートを自動選択し、終了時に停止する。PostgreSQL用pgは未導入・未検証。

## 入力から保存まで
- public/index.html:4 の #characterForm に名前2〜12文字、#race、#job、#lookCreate、才能説明と確定ボタン。public/js/eternity40.js:155–158 の refresh で未作成時に表示。作成成功時はチュートリアルへ進む。
- 同JS:90–99 の raceFields → lookFields → setupLook。人型は hair/style/eye、スライムは shape/bodyColor/core。change・ランダム・初期設定で readLook → portrait → sdArt（55–85行）。通常675通りは PART41_E_paths.json と一致。専用表示は characterPortrait で本人かつ appearancePrivilege が真のときのみ。作成時は一般表示を維持。
- 種族・職業変更時は現在の3項目を読み直してDOM全体を再構築。人型→スライム→人型で最初の外見が失われる。初期設定は先頭項目を選ぶため種族別初期値と一致しない場合がある。作成の連打防止なし。
- POST /api/character は name, race, job, appearance を送る。server/index.js:41 で G.makeCharacter、Slime41.apply、本人のみ G.awaken、W.migrate を経て store.update で users[].character に保存。重複は409。GET /api/state で復元。POST /api/appearance は外見項目を直送し、専用アカウントは拒否。人型は外見全体を再生成するため旧非表示項目の保持を別途確認。

## 43-B以降の設計
現行CSS public/css/eternity40.css:157 の600px境界とプレビュー左配置を活かす。変更は #createScreen 内に限定し #lookEdit と既存APIは維持。

|画面|配置と操作|
|---|---|
|601px以上|左に追従する全身像と種族・職業の要約。右に名前、種族、職業、外見、ランダム・初期設定、才能説明と確定を順に配置|
|600px以下の縦画面|名前の下に縮小プレビュー、種族・職業と外見を縦に配置。固定フッターで入力欄を隠さない|
|横長で高さ500px以下|左の全身像を画面高に合わせて縮小し、右の入力欄と確定ボタンまでスクロール可能にする|

1. 43-B　既存selectとラベルを保ち配置を統合。種族別の編集中データをメモリに保持し、職業変更で外見入力を再生成しない。初期設定は種族別の初期表示へ戻す。再ログイン時に下書きを破棄。
2. 43-C　最新の選択だけを描画。画像失敗時は再試行を表示し、選択値は維持。全675通り、連打、回転、キーボード操作を検証。
3. 43-D　送信中の再送防止、失敗時の入力保持、旧セーブの非表示項目と能力値、本人判定を検証。
4. 43-E　320×568、844×390、1366×768と実機で操作・表示確認。残件を更新しPart44へ。

## 検証結果
- node PART43_A_audit.cjs で相対requireの解決失敗0件。npm test は7件合格。
- python PART42_E_verify.py 合格。676画像の読込、透明画素、ハッシュ重複なし、認証単体、代替表示、JS構文を確認。絵の品質は別途目視が必要。
- python PART43_A_test.py 合格。Chromiumで通常675通りの参照と画像デコード、3画面幅の横溢れ、模擬409応答と送信内容を検証。
- python PART43_A_live.py 合格。実NodeサーバーとChromiumで3アカウントを作成。再起動後にAPIで再ログインし外見、専用権限、専用外見の編集拒否を確認。実運営アカウントは未使用。
- PythonテストにはPillow、Playwright、/usr/bin/chromiumを使用。旧記録は PART43_A_HISTORY.md、継続事項は PART43_A_REMAINING.txt を参照。

## 2026-12-13 正規旧版ZIPとの再照合（最新）
codex_original_server_restore.zip 全22件。前回追加の14モジュールとpackage.jsonは同一。index.js、world.jsは42-E優先。server/ に backup.js、cleanup42.js、launch.js、weapon-art.js、models/hook.vrm を追加。元の5分割ZIP全1,784ファイルのバイト一致を確認。アカウント削除を伴う旧管理処理は起動に組み込まず、実行していない。
pg 8.23.1を導入しpackage-lock.jsonを生成。npm ls --all、pg.Poolの読み込み、相対依存監査が合格。npm test 9件合格（旧形式を想定した生成データで進捗・外見・才能・セクション往復・再移行、VRM構造の2件を追加）。PART42_E_verify.py、PART43_A_test.py、PART43_A_live.py再合格。モデルの通常静的URL2件はHTTP 404。実データや運営設定の書換えなし。43-Aの設計・次工程は維持。
