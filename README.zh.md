<p align="center">
  <a href="https://github.com/christiancabrero/Marklet">
    <img src="favicon/favicon.svg" alt="Marklet Logo" width="64" height="64" style="vertical-align: middle;">
    <span style="font-size: 32px; font-weight: 800; vertical-align: middle; margin-left: 10px; color: #6366f1;">Marklet</span>
  </a>
</p>

<p align="center">
  <strong>极速、自托管、注重隐私的可视化书签管理面板与浏览器起始页。</strong><br>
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

## 什么是 Marklet？

Marklet 是一款开源、支持独立自托管（Self-Hosted）的可视化网址导航与书签管理工具。它既可以用作高效的日常书签分类看板，也可以直接设置为浏览器的默认主页或新标签页。旨在完美替代 **Papaly**、**Raindrop.io**、**Startpage / StartHQ**、**Toby** 等依赖云端或闭源的商业服务。

在 Marklet 中，您的所有收藏夹、网址、布局排版、个人头像及本地缓存图标 100% 存储在您自己的私有服务器、家庭 NAS 或树莓派上，依托轻量独立的单个 SQLite 数据库与本地目录运作。

---

## 核心特性

- **自托管与极简便携**：直接复制文件即可部署，无需强制运行 Docker，无需 npm 构建，无需搭建庞大的 MySQL 或外部数据库。
- **专为浏览器起始页打造**：适合设置为浏览器的打开主页或新建标签页（如 `http://localhost:PORT` 或内网自建域名）。
- **6 档自适应响应式断点**：根据屏幕分辨率实时重排网格列数：
  - 手机端 (< 420px)
  - 折叠屏设备 (< 640px)
  - 平板电脑 (< 780px)
  - 笔记本电脑 (< 1024px / 1366px)
  - 桌面大屏 (< 1920px)
  - 电视 / 超宽曲面屏 (>= 1920px)
- **流畅的拖拽排序（Drag & Drop）**：支持各列内固定的确定性手动排序，调整窗口大小时卡片平滑流转且不会错位丢失。
- **原生三级网站图标抓取引擎**：无需安装任何第三方扩展库，自动抓取、转换为 PNG 并本地持久化缓存。
- **一键导入浏览器书签**：支持导入来自 Chrome、Brave、Firefox、Edge、Safari 等导出的标准 `bookmarks.html` 文件。
- **深度视觉个性化**：
  - 一键切换深色（Dark）与浅色（Light）模式。
  - 卡片、弹窗与输入框的圆角（Border-Radius）像素级滑动调节。
  - 支持自定义壁纸 URL、CSS 渐变色或纯色背景。
  - 卡片顶部支持自定义色彩搭配，字体颜色依据背景对比度自动优化。
  - 内置专属自定义 CSS 编辑器。
- **原生多语言支持（10 种语言）**：中文、英语、西班牙语、日语、法语、德语、葡萄牙语、俄语、阿拉伯语（完整 RTL 布局）及印地语。
- **严苛的安全性与数据隐私**：
  - CSRF 防御机制及防暴力破解图形验证码。
  - 严格过滤 XSS 及危险协议链接（`javascript:`, `data:`, `vbscript:`）。
  - 基于 PDO 预处理语句彻底杜绝 SQL 注入。
  - 用户密码均采用现代安全散列算法加密存储。

---

## 界面预览

### 1. 深色模式主界面
可自由拖拽的卡片式分类网格，清晰直观的文件夹管理。

![深色模式](docs/screenshots/01-dashboard-dark.png)

### 2. 浅色模式主界面
柔和的阴影搭配高辨识度文字对比，适合明亮工作环境。

![浅色模式](docs/screenshots/02-dashboard-light.png)

### 3. 多设备网格与断点高级选项
通过双向滑块与数值输入框，精准定制从电视大屏到手机端的最小列宽与断点阈值。

![网格设置](docs/screenshots/03-grid-breakpoints-settings.png)

### 4. 全局外观、卡片色彩与圆角调节
自由挑选卡片色调、文件夹背景透明度、窗口圆角弧度与自定义壁纸。

![外观色彩](docs/screenshots/04-appearance-colors.png)

### 5. 语言切换弹窗
无需刷新即可即时切换系统界面语言。

![多语言选择](docs/screenshots/05-languages-modal.png)

### 6. 移动端与折叠屏自适应体验
专为触控优化的折叠工具栏、极简添加链接入口。

![移动端展示](docs/screenshots/06-mobile-responsive.png)

---

## 原生 Favicon 图标引擎机制

Marklet 的图标获取机制内置在 `favicon.php` 中，**不依赖任何外部软件包**：

1. **梯级候选源获取：**
   - 优先渠道：Google S2 Favicon API (`https://www.google.com/s2/favicons?domain={domain}&sz=64`)
   - 备用渠道：DuckDuckGo Icons API (`https://icons.duckduckgo.com/ip3/{domain}.ico`)
   - 直连渠道：网站根目录直取 (`https://{domain}/favicon.ico`)
2. **多层网络传输保障：**
   - 第一层：原生 PHP cURL（`try_curl`，支持现代 SSL 握手）。
   - 第二层：基于 `allow_url_fopen` 的流上下文（`try_fopen`）。
   - 第三层：纯底层 TCP/SSL 套接字连接（`stream_socket_client`）。
3. **图像标准化与本地缓存：**
   - 获取到的 ICO、PNG 或 JPG 数据经 PHP GD 扩展处理，统一规整为标准 PNG 图片存入本地 `/favicons/` 目录。
   - 数据写入 SQLite 数据库索引，后续访问通过 HTTP 长效缓存直接读取。
   - 若某域名无图标或无法解析，系统将自动生成带有该域名字母的抽象图标。

---

## 环境要求

- PHP 8.0 或更高版本。
- 必备 PHP 扩展：
  - `pdo_sqlite`（SQLite 数据库持久化）
  - `gd`（图标格式转换与动态生成）
  - `curl`（网络数据高效拉取）

---

---

## 关于 `config.php` 配置文件

[`config.php`](config.php) 是系统引导与环境运行检查的核心：
- **目录自动初始化**：若不存在，自动以 `0775` 权限创建 `data/` 与 `favicons/` 目录。
- **运行环境依赖校验**：自动检测必须的 PHP 扩展（`pdo_sqlite` 与 `gd`），若缺失将友好提示。
- **会话安全策略**：严格配置 Session Cookie（`HttpOnly`, `SameSite=Lax`）。
- **完全无需手动修改**：所有系统路径均由 `__DIR__` 动态计算，无论是日常运行还是服务器迁移，**均无需手动修改 `config.php`**。

---

## 用户资料与密码修改

### 安装后是否可以修改密码和个人信息？
**支持，且随时可以修改。** Marklet 在界面内原生集成了完整的个人信息与安全设置。

### 如何修改密码与个人信息：
1. 点击导航栏右上角的 **用户头像 / 昵称**（移动端/平板端点击菜单选择 **“个人资料”**）。
2. 在弹出的个人设置窗口中，您可以：
   - 修改 **昵称 / 用户名**。
   - 修改 **注册邮箱**。
   - 设定自定义 **头像图片链接**（也可一键恢复 Gravatar）。
   - 修改 **登录密码**：在“修改密码（可选）”区域中，输入当前密码，填入新密码（至少4个字符）并重复确认。
3. 点击 **“保存更改”**，修改立即生效并安全加密存储于本地 SQLite 数据库中。

## 快速上手与运行

无需复杂的数据库导入配置：

1. **下载最新 Release 的 .ZIP 压缩包** 或克隆本仓库：
   - **直接下载 .ZIP：** 从 [Releases 页面](https://github.com/christiancabrero/Marklet/releases/latest) 下载最新发布的 Release，解压至您的 Web 服务器目录（如 Apache、Nginx、Caddy 或虚拟主机根目录）。
   - **或通过 Git 克隆：**
     ```bash
     git clone https://github.com/christiancabrero/Marklet.git
     cd Marklet
     ```

2. 启动 PHP 内置开发服务器：
   ```bash
   php -S 0.0.0.0:8000  # or your preferred port: 80, 8080, 443...
   ```

3. 在浏览器中打开：
   ```text
   http://YOUR_SERVER_IP:PORT
   ```

4. 注册并初始化账号：
   - 登录页点击“创建账号”。
   - 填写邮箱、密码及防刷验证码答案。
   - 数据库文件（`data/marklet.sqlite`）将自动创建并初始化结构。

---

## 浏览器起始页设置指引

- Chrome / Brave / Edge：进入设置 > 启动时 > 选择“打开特定网页或一组网页” > 添加 Marklet 地址（如 `http://localhost:PORT`）。
- 新建标签页替代：可搭配如“New Tab Redirect”等轻量浏览器扩展直接指向自建实例。
- Firefox：设置 > 主页 > 主页和新窗口 > 自定义网址。

---

## 书签导入说明

1. 在主流浏览器中打开书签管理器，选择**导出书签为 HTML 文件**。
2. 在 Marklet 顶部工具栏点击**导入 Chrome** 图标（`fa-file-import`）。
3. 选取导出的 `.html` 文件并确认，系统将自动解析层级并生成对应的卡片与链接。

---

## 迁移与换机转移（纯文件复制）

由于 Marklet 彻底采用相对路径与 SQLite 单文件设计：

1. 完整复制项目文件夹至新服务器或目录：
   ```bash
   rsync -avz /var/www/marklet/ user@newserver:/var/www/marklet/
   ```

2. 确保 Web 服务进程对以下两个目录具备写入权限：
   ```bash
   chmod 775 data favicons
   chmod 664 data/marklet.sqlite
   chown -R www-data:www-data data favicons
   ```

3. 直接访问新地址即可正常使用，历史数据、个性化配色及已下载的图标完全保留，无需重新安装。

---

## 开源协议

本项目基于 [MIT License](LICENSE) 协议开源。
