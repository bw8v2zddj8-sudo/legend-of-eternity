# R03 integrated working candidate
Current working tree includes the accumulated ChatGPT changes through processing-validation. npm test: 78 passed, 0 failed (fresh run). Not a release.
Equipment processing remains isolated: production API only exposes diagnostic preview. Costs, issuance ledger and evolution stage policy require reconciliation with Codex. No production activation or data migration.
Art and motion acceptance, PvP integration and end-to-end browser review remain open. Existing issue files retained. No deployment.

Clean reference: 150 candidate images available only via node review-r03.cjs --clean-reference. Original assets unchanged; not approved. 78 tests passed; HTTP sample matched if recorded in log.

Clean reference HTTP fix: explicit PNG links and comparison page /clean-review.html; all 150 original/candidate pairs (300 responses) verified MIME and exact bytes. Styled character assets remain unchanged; not in-game adoption. Fresh npm test 78/78.

First-floor traversal integration test added: movement, real combat operations, all room events, duplicate reward rejection, JSON restoration and next floor. Test uses boosted attack fixture; no gameplay balance changes. Browser not tested.

Maze boss UI: persistent phase and next-turn warning in battle panel; phase/serialization and existing art path tests for floors 10/50/100. npm test 80/80; browser not tested. No balance changes.

## 最終集中開発29（累積統合検証）
- 保存済み差分ZIP 21件の破損検査合格。最新差分47パスが現作業ツリーとSHA-256一致。再適用不要。
- npm test 144/144（新規実行）。
- 正式全身画・進化素材・専用モーション・装備加工・PvP・ブラウザー実機・本番DB・外部Codex最新版照合は残件。公開不可。
- 候補素材ZIPは別管理。次工程でゲーム本体と引き継ぎを梱包する。
