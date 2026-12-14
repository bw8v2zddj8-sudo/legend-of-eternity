# 新Part43-E ｜ 2026-12-13
## 実装
作成と状態照会を AbortController と解除可能なタイマーで制御。AbortSignal.timeout が未対応でも20秒・8秒の上限を維持。タッチ端末・狭い画面の入力文字を16px、ボタンの高さを44px以上に設定し、入力時のスクロール余白と画面下の安全領域を確保。サーバー・セーブ形式・素材・専用設定は変更なし。
## 検証
Playwright の Chromium と WebKit で ENGINES=chromium,webkit python PART43_E_test.py が合格。各ブラウザでPCとタッチ模擬を実行。1366×768、761×600、601×800、320×568、320×275、568×320、844×390、390×844。タッチ模擬では AbortSignal.timeout を無効化。必須欄、強制タイムアウト、入力の保持、横幅、操作対象の高さ、作成、チュートリアルのスキップ、再読込後の名前・種族・職業・髪型を確認。実機やSafariそのものではない。
npm test 9件、PART42_E_verify.py、PART43_A_test.py、PART43_A_live.py、PART43_B_test.py、PART43_C_test.py、PART43_D_test.py 合格。保存応答消失時の復帰はChromiumで検証。
## 引き継ぎ
累積残件は PART43_E_REMAINING.txt。ChatGPT依頼なし。次は新Part44-Aで全15種族の各画面の外見参照と不一致を調査・修正する。
