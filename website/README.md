# Toakiryu website

Astroで静的ページを生成し、Cloudflare Workersで配信するWebサイトです。日本語（`/ja/`）と英語（`/en/`）に対応し、翻訳にはParaglideを使用しています。

![screenshot v202610251](/website/public/static/uploads/202610251.png)

## 開発

Node.js 22.23.4以上とpnpmが必要です。`website`ディレクトリで実行してください。

```sh
pnpm install
pnpm dev
```

開発URLは通常`http://localhost:4321/`です。コマンド一覧と説明は[package.json](./package.json)の`scripts`を参照してください。

開発中はページ内のVite DevToolsからX18nの翻訳用DevToolsを利用できます。認証にはサーバーログに表示される6桁のコードを使います。DevToolsは`integrations/devtools/`で管理し、本番には含めません。

## 主な設定

| ファイル                                     | 用途                                     |
| -------------------------------------------- | ---------------------------------------- |
| `i18n.config.ts`                             | 対応言語・既定言語                       |
| `redirect.config.ts`                         | 言語リダイレクト・静的ファイルなどの除外 |
| `messages/`                                  | 言語別の翻訳メッセージ                   |
| `x18n.config.ts`                             | X18nのリソース・キー参照の検出           |
| `astro.config.mjs`                           | Astro・Vite・Vite DevTools               |
| `astro.dev.config.mjs` / `wrangler.dev.toml` | 開発用Worker                             |
| `wrangler.toml`                              | 本番Worker・静的配信・ドメイン           |
| `oxlint.config.ts` / `.oxfmtrc.json`         | コードの検査・整形                       |

言語設定は開発・ビルド前にinlangへ同期されます。言語を追加する場合は`messages/`にも翻訳ファイルを追加し、設定変更後は開発サーバーを再起動してください。`src/paraglide/`は自動生成されます。

静的ファイルは`public/`に配置します。URLに`public`や言語プレフィックスは付けません。リダイレクトの除外条件は`redirect.config.ts`のコメントを参照してください。

## 配信

開発時はAstroとWorkerを`workerd`上で動かし、変更をその都度反映します。本番は`dist/`の静的ファイルを優先して配信し、Workerが言語リダイレクトと言語別404を処理します。

デプロイ先は`wrangler.toml`で管理します。既定・`production`は`ktoa.me`、`staging`は`staging.ktoa.me`です。デプロイにはCloudflareの認証と対象ゾーンへの権限が必要です。

### PRのプレビューとステージング

`main`向けのPRを作成・更新すると、プレビューのワークフローが承認待ちになります。承認後、その時点のPRの先頭コミットをビルドし、PR専用のCloudflare Workers Previewへデプロイします。URLはActionsの実行ログで確認できます。不要な場合は、PR作成前に本文の「PRプレビューをスキップする」にチェックを入れてください。承認待ちの実行はActionsからキャンセルできます。PR更新時は新たな実行が作成され、再び承認が必要です。

利用前にGitHubのSettings → Environmentsで`pr-preview`環境を作成し、Required reviewersに承認を担当する管理者・モデレーターのユーザーまたはチームを登録してください。必要なレビュアーが未設定の場合は実行を中止します。管理者による保護ルールのバイパスも無効にしてください。レビュアーはロール名ではなく個別に登録します。

ステージングは、リポジトリの`admin`または`maintain`権限を持つ人がPRに`/staging`とコメントすると、共有の`https://staging.ktoa.me`へデプロイします。後の実行で上書きされます。

デプロイジョブはGitHub Environmentsの`production`、`staging`、`pr-preview`にそれぞれ紐づきます。各環境に保護ルールを設定できます。`pr-preview`に必須レビュアーを設定した場合、ビルド前とデプロイ前の2回の承認が必要です。`CLOUDFLARE_API_TOKEN`と`CLOUDFLARE_ACCOUNT_ID`はリポジトリのSecrets、または各環境のSecretsに設定してください。

ワークフローはデフォルトブランチに存在する必要があります。プレビューURLを有効にする設定は、次回の本番デプロイ時に反映されます。Cloudflare側で`workers.dev`のサブドメインが必要です。プレビューは既定で公開されます。閲覧を制限する場合はCloudflare Accessを設定してください。

## パフォーマンス検査

Chrome または Chromium を用意して `website` で `pnpm test:performance` を実行すると、本番ビルドを作成し、Lighthouse CI が `dist/` の各言語の固定ページと、記事・プロジェクトの詳細および各タグのページをそれぞれ代表1ルートずつ選び、モバイル条件で3回計測します。代表ルートはパスの昇順で選び、同じルートの各言語を測定します。計測後、言語パスを除いた各ルートについて、言語ごとの代表回のパフォーマンススコアの平均（100点満点、小数第1位に丸める）をコンソールに一覧表示します。詳細な結果は `.lighthouseci/reports/` に HTML と JSON で保存されます。必要に応じて `CHROME_PATH` 環境変数でブラウザーの実行ファイルを指定してください。

特定のページだけを更新する場合は、対話可能なターミナルで `pnpm test:performance:select` を実行します。最新のビルドからルートを一覧表示するので、スペースキーで複数選択し、Enter で確定してください。選んだルートの存在する各言語版を3回ずつ計測し、他のルートのレポートと集計結果は保持します。キャンセルする場合は Ctrl+C を押します。

選択計測のレポート名には言語を含むルートと計測時刻（UTC）が入り、重複を防ぐ識別子が付加されます。完了時に各言語の代表レポートの保存先を表示します。

計測値は実行環境や外部リソースの影響で変動するため、現時点ではスコアに合否のしきい値を設けていません。静的配信の計測であり、Cloudflare Worker のリダイレクトや実際のネットワーク環境、利用者の Core Web Vitals は対象外です。Lighthouse の設定は `lighthouserc.cjs` で変更できます。

代表ルートを選ぶ対象は `performance-pages.cjs` で管理します。言語プレフィックスを除いたパスに一致する正規表現を追加すると、そのグループから1ルートを選びます。どのパターンにも一致しないルートはすべて計測します。複数のパターンが一致する場合は、先に記載されたパターンを使います。
