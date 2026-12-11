# 公開URLを発行する手順

このプロジェクトはNode.jsアプリとして公開します。公開操作には、利用するホスティングサービスのアカウントと所有者本人による認証が必要です。

1. プロジェクト一式をGitリポジトリに登録する（`.env`、パスワード、`data/db.json` は登録しない）。
2. PostgreSQLデータベースを作成し、接続URL（`DATABASE_URL`）を取得する。
3. Dockerfileに対応したWebサービスを作成し、このリポジトリを接続する。
4. 環境変数 `NODE_ENV=production` と `DATABASE_URL` をホスティング側の秘密情報設定に登録する。ホストが指定する `PORT` はアプリが自動で読み取る。
5. HTTPSを有効にしてデプロイし、発行されたURLをSafariとPCの両方で確認する。
6. 登録・ログイン・キャラクター保存・再ログイン・戦闘・ランキングを確認し、データベースのバックアップを設定する。

## 公開前の注意

- DB接続URLやパスワードをチャット、公開リポジトリ、画面共有に載せない。
- 本番運用前に、ログイン試行制限、CSRF対策、パスワード再設定、監視、バックアップ復元テスト、利用規約・プライバシー案内を追加する。
- 現在のDB保存はJSONBの単一レコードをトランザクションで更新する小規模MVP方式。大規模運用ではユーザー・キャラクター・セッション等を個別テーブルへ分割する。
- 本プロジェクトは公開操作前の段階であり、現時点で公開URLは発行されていない。


## Private HOOK owner setting (v1.1)
Set `HOOK_OWNER_USERNAME` in the hosting provider's environment variables to the exact username of the one game account that should receive the private owner area. The comparison is case-insensitive. Do not set this to a username that has not been registered by you. Only that authenticated account receives the hidden private API and navigation entry. The HOOK record is stored separately on that account and is not included in public rankings. Keep the value private as an operational setting.
