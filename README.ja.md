<p align="center">
  <a href="https://github.com/christiancabrero/Marklet">
    <img src="favicon/favicon.svg" alt="Marklet Logo" width="64" height="64" style="vertical-align: middle;">
    <span style="font-size: 32px; font-weight: 800; vertical-align: middle; margin-left: 10px; color: #6366f1;">Marklet</span>
  </a>
</p>

<p align="center">
  <strong>高速・セルフホスト可能・プライバシー重視のビジュアルブックマークマネージャー兼ブラウザスタートページ。</strong><br>
  Built with vanilla PHP, SQLite, and vanilla modern JavaScript & CSS. No bloat, no Node.js runtime, zero composer dependencies.
</p>

<p align="center">
  <a href="README.md">🇬🇧 English</a> •
  <a href="README.es.md">🇪🇸 Español</a> •
  <a href="README.fr.md">🇫🇷 Français</a> •
  <a href="README.ja.md">🇯🇵 日本語</a> •
  <a href="README.zh.md">🇨🇳 中文</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/PHP-8.0%2B-777bb4?logo=php&logoColor=white" alt="PHP 8.0+">
  <img src="https://img.shields.io/badge/Database-SQLite3-003B57?logo=sqlite&logoColor=white" alt="SQLite3">
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License MIT">
  <img src="https://img.shields.io/badge/Dependencies-Zero-success" alt="Zero Dependencies">
  <img src="https://img.shields.io/badge/Self--Hosted-Ready-orange" alt="Self-Hosted">
</p>

---

## Markletとは？

Markletは、お気に入りのリンクやWebサイトをカード形式で美しく整理できる、オープンソースかつセルフホスト可能なビジュアルダッシュボードです。ブラウザのスタートページ（新規タブページ）としても機能し、**Papaly**、**Raindrop.io**、**Startpage / StartHQ**、**Toby**などの商用クラウドサービスや従来のブラウザブックマークバーの代替として設計されています。

すべてのリンク、フォルダー構成、カスタマイズ設定、アバター、キャッシュされたファビコンは、外部クラウドに依存することなく、自前のサーバーやRaspberry Pi内の単一のSQLiteファイルおよびローカルフォルダーに100%安全に保持されます。

---

## 主な特徴

- **セルフホスト & 高いポータビリティ**: ファイルをコピーするだけでデプロイ完了。Dockerの強制やnpmビルド作業、重厚な外部データベースサーバーは不要です。
- **ブラウザのカスタムスタートページに最適**: ブラウザの起動時ページや新規タブページとして快適に動作します（`http://localhost:PORT` やプライベートサーバーのアドレス）。
- **6段階のアダプティブ・レスポンシブブレークポイント**: 画面幅に応じた動的な列数再計算：
  - モバイル (< 420px)
  - 折りたたみ端末 (< 640px)
  - タブレット (< 780px)
  - ノートPC (< 1024px / 1366px)
  - デスクトップ (< 1920px)
  - テレビ・ウルトラワイドモニター (>= 1920px)
- **直感的なドラッグ＆ドロップ**: 列ごとの決定論的な手動並べ替えに対応。画面サイズ変更時もカードが欠落せず滑らかに再配置されます。
- **ネイティブ3段階ファビコンエンジン**: 外部ライブラリを使わずにファビコンを自動取得し、GD拡張機能でPNG正規化してローカルにキャッシュします。
- **ブラウザブックマークのインポート**: Chrome、Brave、Firefox、Edge、Safariからエクスポートした標準の `bookmarks.html` ファイルをワンクリックで取り込み可能。
- **細やかなビジュアルカスタマイズ**:
  - ダークモードとライトモードのワンクリック切り替え。
  - カード、モーダル、入力フィールドの角丸（border-radius）をピクセル単位で調整可能。
  - 全体壁紙、CSSグラデーション、単色背景の自由設定。
  - カードごとの個別ヘッダーカラー設定（文字色の自動コントラスト判定）。
  - カスタムCSSエディター内蔵。
- **10言語のネイティブ多言語対応**: 日本語、英語、スペイン語、中国語、フランス語、ドイツ語、ポルトガル語、ロシア語、アラビア語（RTL対応）、ヒンディー語。
- **堅牢なセキュリティとプライバシー**:
  - CSRF対策および総当たり攻撃防止の画像認証（キャプチャ）。
  - XSSおよび危険なプロトコル（`javascript:`, `data:`）に対する厳格なサニタイズ。
  - PDOプリペアドステートメントによるSQLインジェクション対策。
  - 最新アルゴリズムによる安全なパスワードハッシュ化。

---

## 画面スクリーンショット

### 1. ダークモード ダッシュボード
ドラッグ移動可能なカードと整理しやすいフォルダー構成を備えたダークテーマ表示。

![ダークモード](docs/screenshots/01-dashboard-dark.png)

### 2. ライトモード ダッシュボード
柔らかなシャドウと視認性の高いコントラストを両立したクリーンなライトテーマ。

![ライトモード](docs/screenshots/02-dashboard-light.png)

### 3. グリッド & ブレークポイント詳細設定
テレビからスマートフォンまで各デバイスの最小列幅とブレークポイントを双方向スライダーでリアルタイムに調整可能。

![グリッド設定](docs/screenshots/03-grid-breakpoints-settings.png)

### 4. 外観設定・カラーパレット・角丸調整
カードヘッダーの色、背景の透過度、ウィンドウの角丸、オリジナル壁紙の変更パネル。

![外観とカラー](docs/screenshots/04-appearance-colors.png)

### 5. 言語切り替えモーダル
ワンクリックで瞬時にインターフェース言語を切り替え可能。

![言語選択](docs/screenshots/05-languages-modal.png)

### 6. モバイル・折りたたみ端末対応ビュー
小さな画面に最適化された折りたたみ式リンク追加バーとヘッダーメニュー。

![モバイル表示](docs/screenshots/06-mobile-responsive.png)

---

## ファビコンエンジンの仕組み

Markletは**外部パッケージやライブラリを一切使わず**にファビコンを取得します（`favicon.php`）：

1. **取得フォールバック順序:**
   - 第1候補: Google S2 Favicon API (`https://www.google.com/s2/favicons?domain={domain}&sz=64`)
   - 第2候補: DuckDuckGo Icons API (`https://icons.duckduckgo.com/ip3/{domain}.ico`)
   - 第3候補: ドメイン直下の取得 (`https://{domain}/favicon.ico`)
2. **多層ネットワーク通信:**
   - レベル1: PHP組み込みの cURL (`try_curl`)。
   - レベル2: `allow_url_fopen` によるストリームコンテキスト (`try_fopen`)。
   - レベル3: `stream_socket_client` による純粋なTCP/SSLソケット接続 (`try_socket`)。
3. **画像変換とキャッシュ:**
   - 取得したICO、PNG、JPGデータをPHPのGD拡張で標準PNGに変換し、`/favicons/` フォルダに保存。
   - SQLiteに記録され、次回以降はローカルから高速配信されます。
   - アイコンが存在しない場合はドメイン頭文字のアバターが自動生成されます。

---

## 動作要件

- PHP 8.0 以上
- 必須PHP拡張機能:
  - `pdo_sqlite` (データベース管理)
  - `gd` (ファビコン画像の変換・生成)
  - `curl` (高速なWebダウンロード)

---

---

## `config.php` ファイルについて

[`config.php`](config.php) はシステムのブートストラップと環境確認を行います：
- **ディレクトリの自動初期化**: `data/` および `favicons/` フォルダが存在しない場合、`0775` 権限で自動生成します。
- **PHP拡張機能の検証**: 必須拡張機能（`pdo_sqlite`、`gd`）の読み込み状況を自動チェックします。
- **セッションセキュリティ**: クッキー属性（`HttpOnly`、`SameSite=Lax`）を安全に設定します。
- **手動編集は不要**: すべてのパスが `__DIR__` から動的に解決されるため、通常の利用やサーバー移行時に **`config.php` を手動編集する必要はありません**。

---

## ユーザープロフィールとパスワード変更

### インストール後にパスワードやアカウント情報を変更できますか？
**はい、いつでも変更可能です。** Marklet はインターフェース内にプロフィール管理機能を標準搭載しています。

### パスワードの変更手順：
1. ナビゲーションバー右上の **ユーザーアバター / 名前バッジ** をクリック（モバイル・タブレットではメニュー内の **「プロフィール設定」** を選択）。
2. プロフィールモーダルが開き、以下の項目を設定できます：
   - **表示名 / ユーザー名** の変更。
   - **メールアドレス** の変更。
   - **カスタムアバターURL** の設定（Gravatar復元ボタン付き）。
   - **パスワード変更**：「パスワード変更 (任意)」項目に現在のパスワードを入力し、新しいパスワード（4文字以上）を入力して確認。
3. **「変更を保存」** をクリックすると即座に反映され、ローカルのSQLiteに安全にハッシュ化して保存されます。

## クイックスタート & インストール

データベースの事前作成や複雑な初期設定は不要です：

1. **最新リリースのZIPファイルをダウンロード** またはリポジトリをクローン：
   - **ZIPでダウンロード：** [リリースページ](https://github.com/christiancabrero/Marklet/releases/latest) から最新リリースをダウンロード し、Webサーバーの公開ディレクトリに解凍します。
   - **Gitでクローン：**
     ```bash
     git clone https://github.com/christiancabrero/Marklet.git
     cd Marklet
     ```

2. PHP組み込み開発サーバーを起動：
   ```bash
   php -S 0.0.0.0:8000  # or your preferred port: 80, 8080, 443...
   ```

3. ブラウザでアクセス：
   ```text
   http://YOUR_SERVER_IP:PORT
   ```

4. アカウントを作成：
   - ログイン画面の「アカウントを作成」をクリック。
   - メールアドレス、パスワード、認証の答えを入力します。
   - データベース（`data/marklet.sqlite`）が自動作成され初期化されます。

---

## ブラウザのスタートページ設定方法

- Chrome / Brave / Edgeの場合: 設定 > 起動時 > 「特定のページまたはページセットを開く」 > MarkletのURL（例: `http://localhost:PORT`）を追加。
- 新規タブページにする場合: 「New Tab Redirect」などの拡張機能を利用してMarkletのURLを指定できます。
- Firefoxの場合: 設定 > ホーム > ホームページと新ウィンドウ > カスタムURL。

---

## ブックマークのインポート

1. お使いのブラウザ（Chrome、Brave、Firefoxなど）でブックマークマネージャーを開き、**「ブックマークをHTMLとしてエクスポート」**を選択。
2. Marklet上部メニューの **「Chromeインポート」** アイコン（`fa-file-import`）をクリック。
3. 書き出した `.html` ファイルを選択してインポートを実行します。

---

## サーバー移行方法（ファイルコピーのみ）

相対パス設計とSQLiteを採用しているため、別サーバーへの移行はディレクトリをコピーするだけで完了します：

1. Markletディレクトリ全体を新しいサーバーへ転送：
   ```bash
   rsync -avz /var/www/marklet/ user@newserver:/var/www/marklet/
   ```

2. データ書き込みフォルダーの権限を設定：
   ```bash
   chmod 775 data favicons
   chmod 664 data/marklet.sqlite
   chown -R www-data:www-data data favicons
   ```

3. 新しいURLにアクセスするだけで、すべてのユーザー、カード、設定、キャッシュされたファビコンがそのまま動作します。

---

## ライセンス

本プロジェクトは [MIT License](LICENSE) のもとで公開されています。
