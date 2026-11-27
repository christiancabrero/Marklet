<?php
// db.php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    try {
        $pdo = new PDO('sqlite:' . DB_PATH);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $pdo->exec('PRAGMA foreign_keys = ON');
    } catch (PDOException $e) {
        http_response_code(500);
        die('Error abriendo SQLite: ' . $e->getMessage() . ' (ruta: ' . DB_PATH . ')');
    }
    return $pdo;
}

function db_install(): void {
    $pdo = db();
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            pass_hash TEXT NOT NULL,
            display_name TEXT,
            created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS user_settings (
            user_id INTEGER PRIMARY KEY,
            theme TEXT DEFAULT 'dark',
            bg_url TEXT DEFAULT '',
            grid_desktop INTEGER DEFAULT 320,
            grid_tablet INTEGER DEFAULT 320,
            grid_breakpoint INTEGER DEFAULT 780,
            FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS folders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            color TEXT NOT NULL DEFAULT '#6366f1',
            position INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS bookmarks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            folder_id INTEGER NOT NULL,
            url TEXT NOT NULL,
            name TEXT NOT NULL,
            favicon TEXT DEFAULT '',
            position INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY(folder_id) REFERENCES folders(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_folders_user ON folders(user_id, position);
        CREATE INDEX IF NOT EXISTS idx_bookmarks_folder ON bookmarks(folder_id, position);
        CREATE TABLE IF NOT EXISTS favicons (
            domain TEXT PRIMARY KEY,
            file TEXT NOT NULL,
            updated_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS remember_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token_hash TEXT UNIQUE NOT NULL,
            expires_at INTEGER NOT NULL,
            created_at INTEGER NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_remember_token ON remember_tokens(token_hash);
    ");

    // Migraciones folders (compatibilidad con versiones previas; ya no se usan para fondo)
    $fcols = array_column($pdo->query("PRAGMA table_info(folders)")->fetchAll(), 'name');
    if (!in_array('bg_type',  $fcols)) $pdo->exec("ALTER TABLE folders ADD COLUMN bg_type TEXT NOT NULL DEFAULT 'color'");
    if (!in_array('bg_value', $fcols)) $pdo->exec("ALTER TABLE folders ADD COLUMN bg_value TEXT NOT NULL DEFAULT ''");
    if (!in_array('opacity',  $fcols)) $pdo->exec("ALTER TABLE folders ADD COLUMN opacity REAL NOT NULL DEFAULT 1.0");
    if (!in_array('col_index', $fcols)) $pdo->exec("ALTER TABLE folders ADD COLUMN col_index INTEGER NOT NULL DEFAULT 0");
    if (!in_array('pos_index', $fcols)) $pdo->exec("ALTER TABLE folders ADD COLUMN pos_index INTEGER NOT NULL DEFAULT 0");

    // Migraciones users
    $ucols = array_column($pdo->query("PRAGMA table_info(users)")->fetchAll(), 'name');
    if (!in_array('avatar_url', $ucols)) $pdo->exec("ALTER TABLE users ADD COLUMN avatar_url TEXT NOT NULL DEFAULT ''");

    // Migraciones user_settings
    $scols = array_column($pdo->query("PRAGMA table_info(user_settings)")->fetchAll(), 'name');
    $add = function(string $col, string $def) use ($pdo, $scols) {
        if (!in_array($col, $scols)) {
            $pdo->exec("ALTER TABLE user_settings ADD COLUMN $col $def");
        }
    };
    $add('custom_css',        "TEXT NOT NULL DEFAULT ''");
    $add('stacked_folders',   "INTEGER NOT NULL DEFAULT 0"); // legado, se mapea a folder_layout
    $add('no_scroll_folders', "INTEGER NOT NULL DEFAULT 0");
    $add('link_bg',           "TEXT NOT NULL DEFAULT ''");
    $add('link_text',         "TEXT NOT NULL DEFAULT 'auto'");
    $add('folder_bg',         "TEXT NOT NULL DEFAULT ''");
    $add('folder_opacity',    "REAL NOT NULL DEFAULT 1.0");
    $add('folder_layout',     "TEXT NOT NULL DEFAULT 'grid'");
    $add('radius_cards',      "INTEGER NOT NULL DEFAULT 14");
    $add('radius_modals',     "INTEGER NOT NULL DEFAULT 16");
    $add('radius_fields',     "INTEGER NOT NULL DEFAULT 10");
    $add('language',          "TEXT NOT NULL DEFAULT 'es'");
    $add('bg_color',          "TEXT NOT NULL DEFAULT ''");
    $add('grid_laptop',       "INTEGER NOT NULL DEFAULT 300");
    $add('grid_tv',           "INTEGER NOT NULL DEFAULT 320");
    $add('grid_foldable',     "INTEGER NOT NULL DEFAULT 280");
    $add('grid_mobile',       "INTEGER NOT NULL DEFAULT 240");
    $add('grid_breakpoint_laptop',   "INTEGER NOT NULL DEFAULT 1024");
    $add('grid_breakpoint_tv',       "INTEGER NOT NULL DEFAULT 1920");
    $add('grid_breakpoint_foldable', "INTEGER NOT NULL DEFAULT 640");
    $add('grid_breakpoint_mobile',   "INTEGER NOT NULL DEFAULT 420");
}

function check_remember_cookie(): void {
    if (!empty($_SESSION['user_id'])) return;
    if (empty($_COOKIE['marklet_remember'])) return;
    $parts = explode(':', $_COOKIE['marklet_remember'], 2);
    if (count($parts) !== 2) return;
    [$uidStr, $token] = $parts;
    $uid = (int)$uidStr;
    if (!$uid || !$token) return;
    try {
        $pdo = db();
        $hash = hash('sha256', $token);
        $st = $pdo->prepare('SELECT u.id, u.email FROM remember_tokens r JOIN users u ON u.id = r.user_id WHERE r.user_id = ? AND r.token_hash = ? AND r.expires_at > ?');
        $st->execute([$uid, $hash, time()]);
        $row = $st->fetch();
        if ($row) {
            $_SESSION['user_id'] = (int)$row['id'];
            $_SESSION['email'] = $row['email'];
            $newExpires = time() + (86400 * 30);
            $pdo->prepare('UPDATE remember_tokens SET expires_at = ? WHERE token_hash = ?')->execute([$newExpires, $hash]);
            setcookie('marklet_remember', "{$uid}:{$token}", [
                'expires'  => $newExpires,
                'path'     => '/',
                'httponly' => true,
                'samesite' => 'Lax',
            ]);
        }
    } catch (Throwable $e) {}
}

check_remember_cookie();
