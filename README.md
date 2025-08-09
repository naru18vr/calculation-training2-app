# 計算トレーニングアプリ

An interactive web application for students in Japan to practice and improve their math calculation skills.

## 技術構成

*   Vite
*   React
*   TypeScript
*   Tailwind CSS

## ローカル開発

1.  依存関係をインストールします:
    ```bash
    npm install
    ```

2.  開発サーバーを起動します:
    ```bash
    npm run dev
    ```

## ビルド

プロジェクトをビルドするには、次のコマンドを実行します:
```bash
npm run build
```
これにより、`dist` ディレクトリにプロダクション用のファイルが生成されます。
ビルド後、`dist/index.html` 内のスクリプトとリンクのパスが `/calculation-training-app/assets/...` のように、`vite.config.ts` で設定した `base` パスで始まっていることを確認してください。

## GitHub Pages へのデプロイ

1.  リポジトリをGitHubにプッシュします。

2.  以下のコマンドを実行して、`dist` ディレクトリの内容を `gh-pages` ブランチにデプロイします:
    ```bash
    npm run deploy
    ```

3.  GitHubリポジトリの設定ページに移動し、「Pages」セクションでデプロイソースとして `gh-pages` ブランチの `/(root)` ディレクトリを選択します。

4.  公開URLは `https://naru18vr.github.io/calculation-training-app/` になります。

### 注意: ルーティングについて

このアプリケーションは `react-router-dom` を使用しておらず、単一ページ内で表示を切り替えています。そのため、GitHub Pagesでのリロード時の404エラー対策（`404.html`の設置など）は不要です。
