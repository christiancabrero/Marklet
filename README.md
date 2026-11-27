<p align="center">
  <a href="https://github.com/christiancabrero/Marklet">
    <img src="favicon/favicon.svg" alt="Marklet Logo" width="64" height="64" style="vertical-align: middle;">
    <span style="font-size: 32px; font-weight: 800; vertical-align: middle; margin-left: 10px; color: #6366f1;">Marklet</span>
  </a>
</p>

<p align="center">
  <strong>Fast, self-hosted, privacy-first visual bookmark manager and custom browser startpage.</strong><br>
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

## What is Marklet?

Marklet is an open-source, self-hosted visual dashboard for organizing your links and favorite web destinations into cards. It serves as an ultra-fast browser startpage (homepage) and bookmark manager designed to replace proprietary and cloud-dependent services like **Papaly**, **Raindrop.io**, **Startpage / StartHQ**, **Toby**, and browser built-in bookmark bars.

With Marklet, all your links, folders, layouts, avatars, and cached favicons reside 100% on your own server, VPS, NAS, or Raspberry Pi inside a single self-contained SQLite file and local folders.

---

## Key Features

- **Self-Hosted & Single-Copy Portability**: Copy-paste deployment. No Docker required, no npm build steps, no external database servers.
- **Custom Browser Homepage**: Designed specifically to be set as your browser's new tab page or startpage (`http://localhost:PORT`, `http://YOUR_SERVER_IP:PORT`, or your custom domain name `https://bookmarks.yourdomain.com`).
- **Responsive Adaptive Breakpoints**: Real-time layout calculation supporting 6 device profiles:
  - Mobile (< 420px)
  - Foldable (< 640px)
  - Tablet (< 780px)
  - Laptop (< 1024px / 1366px)
  - Desktop (< 1920px)
  - TV / Ultrawide screens (>= 1920px)
- **Fluid Drag & Drop Layout**: Manual deterministic ordering across columns. Cards reorder dynamically according to viewport size without losing position.
- **Native 3-Tier Favicon Engine**: Automatically downloads, converts to PNG via GD, and caches domain favicons without any external packages.
- **Chrome Bookmarks Import**: Direct HTML bookmarks import (`bookmarks.html` standard export from Chrome, Brave, Firefox, Edge, or Safari).
- **Comprehensive Theming & Customization**:
  - Dark and Light modes.
  - Custom border radius for cards, modals, and input fields.
  - Global background wallpapers, CSS gradients, or custom colors.
  - Per-card header colors with contrast-aware label colors.
  - Custom CSS editor for user-specific tweaks.
- **Multilingual Support (10 Languages)**: Spanish, English, Japanese, Chinese, French, German, Portuguese, Russian, Arabic (full RTL), and Hindi.
- **Security & Privacy**:
  - CSRF protection and brute-force verification captcha.
  - Strict input sanitization against XSS and unsafe URLs (`javascript:`, `data:`, `vbscript:`).
  - Parameterized queries with PDO to prevent SQL injection.
  - Passwords hashed with secure modern algorithms.

---

## Visual Showcase

### 1. Dashboard in Dark Mode
Clean grid view with draggable cards, folder management, and high-contrast labels.

![Dashboard Dark Mode](docs/screenshots/01-dashboard-dark.png)

### 2. Dashboard in Light Mode
Soft shadow card styling and automatic font contrast adjustment for bright work environments.

![Dashboard Light Mode](docs/screenshots/02-dashboard-light.png)

### 3. Grid & Multi-Device Breakpoint Controls
Real-time two-way synchronized sliders and numeric inputs to tailor column minimum widths and responsive thresholds for TV, Desktop, Laptop, Tablet, Foldables, and Mobile.

![Grid and Breakpoint Settings](docs/screenshots/03-grid-breakpoints-settings.png)

### 4. Global Theming, Card Colors & Rounded Corners
Customize card header palette, folder background opacity, modal border radiuses, and custom wallpaper images or gradients.

![Theming and Appearance](docs/screenshots/04-appearance-colors.png)

### 5. Native Multilingual System
Instant one-click interface language switching with full RTL alignment support for Arabic.

![Languages Selection](docs/screenshots/05-languages-modal.png)

### 6. Mobile & Foldable Responsive Experience
Optimized header tools toggle, collapsible add-link bar, and single or multi-column stacking for small screens.

![Mobile View](docs/screenshots/06-mobile-responsive.png)

---

## How the Native Favicon Engine Works

Marklet does **not** rely on third-party libraries or Composer packages to fetch website icons. The built-in engine located in `favicon.php` operates as follows:

1. **Resolution Chain**:
   - First candidate: Google S2 Favicon API (`https://www.google.com/s2/favicons?domain={domain}&sz=64`)
   - Second candidate: DuckDuckGo Icons API (`https://icons.duckduckgo.com/ip3/{domain}.ico`)
   - Third candidate: Direct root fetch (`https://{domain}/favicon.ico`)
2. **Multi-Transport Fallback**:
   - Level 1: Native PHP cURL (`try_curl`) with SSL handling.
   - Level 2: Stream context fopen (`try_fopen`) if allowed by server configuration.
   - Level 3: Raw TCP/SSL socket connection via `stream_socket_client` (`try_socket`).
3. **Image Processing & Disk Cache**:
   - Incoming ICO, PNG, or JPG formats are parsed via the PHP GD extension, normalized, converted to standard PNG, and saved to the `/favicons/` folder.
   - Metadata is indexed in the SQLite `favicons` table. Subsequent requests are served directly from disk with long-term HTTP cache headers.
   - If a domain has no favicon or is offline, a generated letter avatar is dynamically rendered.

---

## Requirements

- PHP 8.0 or higher.
- PHP Extensions:
  - `pdo_sqlite` (for database persistence).
  - `gd` (for favicon processing and image creation).
  - `curl` (recommended for fast web downloads).

---

## Understanding `config.php`

The [`config.php`](config.php) file serves as the system bootstrap and environment check:
- **Automatic directory initialization**: It defines and creates the `data/` and `favicons/` directories with `0775` permissions if they don't exist.
- **Dependency validation**: It automatically checks for the required PHP extensions (`pdo_sqlite` and `gd`) and returns an informative message if any are missing.
- **Session security**: Configures session cookie flags (`HttpOnly`, `SameSite=Lax`).
- **No manual editing required**: You generally **do not need to modify `config.php`** for normal operation or server migration, as all paths are dynamically resolved relative to `__DIR__`.

---

## User Profile & Changing Passwords

### Can you change your password and user details after installation?
**Yes, anytime.** Marklet includes a built-in user management panel directly in the interface.

### How to change your password and details:
1. Click on your **User avatar / name badge** in the upper-right corner of the navigation bar (or open the menu and choose **"My profile"** on mobile/tablet).
2. The profile modal opens, allowing you to:
   - Change your **Display Name / Username**.
   - Change your **Email address**.
   - Set a custom **Avatar URL** (or click the restore button to use Gravatar).
   - Change your **Password**: Under *"Change password (optional)"*, enter your current password, type your new password (minimum 4 characters), and re-type it to confirm.
3. Click **"Save changes"**. The changes apply immediately and stay securely hashed in your local SQLite database.

---

## Quick Start & Installation

No database creation or complex wizard needed:

1. **Download the latest release ZIP** or clone this repository:
   - **Download ZIP:** Download the last release from [Releases page](https://github.com/christiancabrero/Marklet/releases/latest) and extract it into your web server directory (e.g. Apache, Nginx, Caddy, or local directory).
   - **Or clone via Git:**
     ```bash
     git clone https://github.com/christiancabrero/Marklet.git
     cd Marklet
     ```

2. Start your web server or use the built-in PHP development server:
   ```bash
   php -S 0.0.0.0:8000  # or your preferred port: 80, 8080, 443...
   ```

3. Open your browser and navigate to:
   ```text
   http://localhost:PORT
   # or
   http://YOUR_SERVER_IP:PORT
   # or
   https://bookmarks.yourdomain.com
   ```

4. Create your account:
   - On the login screen, click "Create account".
   - Enter your email, password, and the verification answer.
   - The database (`data/marklet.sqlite`) and initial tables will initialize automatically.

---

## Browser Startpage Setup

To use Marklet as your default browser startpage or new tab page:
- In Chrome / Brave / Edge: Open Settings > On startup > Select "Open a specific page or set of pages" > Enter your Marklet URL (e.g. `http://localhost:PORT`, `http://YOUR_SERVER_IP:PORT`, or `https://bookmarks.yourdomain.com`).
- For New Tab overriding: You can use lightweight extensions such as "New Tab Redirect" or "Custom New Tab URL" pointing to your Marklet instance.
- In Firefox: Settings > Home > Homepage and new windows > Custom URLs.

---

## Bookmarks Import

You can migrate all existing bookmarks from your browser in seconds:
1. In your browser (Chrome, Brave, Edge, Firefox, Safari), open Bookmark Manager and choose **Export bookmarks to HTML**.
2. In Marklet, click the **Import Chrome** icon (`fa-file-import`) in the top navigation bar.
3. Select your exported `.html` file and click **Import**.
4. Marklet will parse your folder hierarchy and create matching cards and links automatically.

---

## Migration & Server Transfer

Because Marklet uses relative path resolution and SQLite, migrating to another domain, hosting provider, or home server is as simple as copying files:

1. Copy the entire Marklet directory to your new server:
   ```bash
   rsync -avz /var/www/marklet/ user@newserver:/var/www/marklet/
   ```

2. Ensure write permissions for the web server user on the two persistent folders:
   ```bash
   chmod 775 data favicons
   chmod 664 data/marklet.sqlite
   chown -R www-data:www-data data favicons
   ```

3. Open your new URL. All users, cards, settings, and cached favicons will load immediately without any reinstallation.

---

## License

This project is open-source software licensed under the [MIT License](LICENSE).
