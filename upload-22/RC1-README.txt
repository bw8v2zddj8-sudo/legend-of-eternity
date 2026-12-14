神創の覇道 Ver.4.4 R03-RC1 — 隔離テスト用（公開承認なし）
Node.js 20以上、Linux/WSL、flock。素材比較には Python3/Pillow が必要。
展開後 npm ci、npm test。最終実行148/148合格（rc1-validation/tests.log）。
隔離試験：node review-r03.cjs --human-frames または --inspect-races
表示された localhost URL をブラウザーで開く。試験DBは一時領域に生成される。本番DBへ接続しない。
追加候補は別添素材ZIPを --work-zip=絶対パス --candidate-zip=絶対パス --legacy-zip=絶対パス で指定（--inspect-races と併用）。候補分岐の指定は任意の --candidate-trial を参照。正式素材としては未承認。
本番への上書き、公開、既存DB移行は禁止。既存のゲーム本体・DBのバックアップを保つ。
未完：正式全身画・覚醒・進化素材、専用モーション、装備描画、PvP/加工の正式解放、ブラウザー目視、実旧DB・本番環境、外部Codex最新版照合。
既存の履歴文書とハッシュは旧版の記録。最新梱包のハッシュは RC1-SHA256.txt。
