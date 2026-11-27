<?php
// api.php
declare(strict_types=1);
require_once __DIR__ . '/db.php';

$action = $_GET['action'] ?? $_POST['action'] ?? '';

/* ---------- Funciones de Sanitización y Seguridad ---------- */
function sanitize_text(?string $str, int $maxLen = 255): string {
    if ($str === null) return '';
    $str = trim(strip_tags($str));
    $str = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $str);
    return mb_substr($str, 0, $maxLen, 'UTF-8');
}

function sanitize_url(?string $url): string {
    if ($url === null) return '';
    $url = trim($url);
    if ($url === '') return '';
    if (preg_match('/^\s*(javascript|data|vbscript|file):/i', $url)) {
        return '';
    }
    if (!preg_match('#^[a-zA-Z][a-zA-Z0-9+.-]*://#', $url)) {
        $url = 'https://' . $url;
    }
    if (!filter_var($url, FILTER_VALIDATE_URL)) {
        return '';
    }
    return $url;
}

function sanitize_color(?string $color, string $default = '#6366f1'): string {
    if ($color === null) return $default;
    $color = trim($color);
    if ($color === '' || strtolower($color) === 'transparent') return 'transparent';
    if (preg_match('/^#([0-9a-fA-F]{3,8})$/', $color)) return $color;
    if (preg_match('/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\)$/i', $color)) return $color;
    if (preg_match('/^linear-gradient\([^<>"\'`\r\n]+\)$/i', $color)) return $color;
    return $default;
}

/* ---------- Captcha ---------- */
if ($action === 'captcha') {
    $a = random_int(2, 9);
    $b = random_int(2, 9);
    $op = random_int(0, 1) ? '+' : '×';
    $_SESSION['captcha_answer'] = ($op === '+') ? ($a + $b) : ($a * $b);
    $_SESSION['captcha_time']   = time();
    json_out([
        'ok' => true,
        'question' => "¿Cuánto es {$a} {$op} {$b}?",
    ]);
}

/* ---------- LOGIN / REGISTRO ---------- */
if ($action === 'login' || $action === 'register') {
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $email = strtolower(trim($input['email'] ?? ''));
    $pass  = $input['pass'] ?? '';

    // Captcha solo en registro
    if ($action === 'register') {
        $ans    = $input['captcha'] ?? '';
        $expect = $_SESSION['captcha_answer'] ?? null;
        $when   = $_SESSION['captcha_time'] ?? 0;
        // Caducidad: 10 minutos
        if ($expect === null || (time() - $when) > 600) {
            json_out(['error' => 'Captcha caducado. Vuelve a intentarlo.'], 400);
        }
        if ((int)$ans !== (int)$expect) {
            unset($_SESSION['captcha_answer']);
            json_out(['error' => 'Captcha incorrecto.'], 400);
        }
        unset($_SESSION['captcha_answer']); // un solo uso
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($pass) < 4) {
        json_out(['error' => 'Datos no válidos'], 400);
    }
    $pdo = db();
    if ($action === 'register') {
        $st = $pdo->prepare('SELECT id FROM users WHERE email = ?');
        $st->execute([$email]);
        if ($st->fetch()) json_out(['error' => 'Ese email ya está registrado'], 409);
        $hash = password_hash($pass, PASSWORD_DEFAULT);
        $name = explode('@', $email)[0];
        $pdo->prepare('INSERT INTO users (email, pass_hash, display_name, created_at) VALUES (?, ?, ?, ?)')
            ->execute([$email, $hash, $name, time()]);
        $uid = (int)$pdo->lastInsertId();
        $pdo->prepare('INSERT INTO user_settings (user_id) VALUES (?)')->execute([$uid]);
        $pdo->prepare('INSERT INTO folders (user_id, name, color, position) VALUES (?, ?, ?, 0)')
            ->execute([$uid, 'General', '#6366f1']);
    } else {
        $st = $pdo->prepare('SELECT * FROM users WHERE email = ?');
        $st->execute([$email]);
        $user = $st->fetch();
        if (!$user || !password_verify($pass, $user['pass_hash'])) {
            json_out(['error' => 'Credenciales incorrectas'], 401);
        }
        $uid = (int)$user['id'];
    }
    $_SESSION['user_id'] = $uid;
    $_SESSION['email']   = $email;

    $rememberToken = null;
    $remember = !empty($input['remember']);
    if ($remember) {
        $token = bin2hex(random_bytes(32));
        $hash = hash('sha256', $token);
        $expires = time() + (86400 * 30);
        $pdo->prepare('INSERT INTO remember_tokens (user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?)')
            ->execute([$uid, $hash, $expires, time()]);
        $rememberToken = "{$uid}:{$token}";
        setcookie('marklet_remember', $rememberToken, [
            'expires'  => $expires,
            'path'     => '/',
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    }

    json_out(['ok' => true, 'email' => $email, 'remember_token' => $rememberToken]);
}

if ($action === 'auto_login') {
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
    $rawToken = $in['token'] ?? ($_COOKIE['marklet_remember'] ?? '');
    $parts = explode(':', (string)$rawToken, 2);
    if (count($parts) === 2) {
        [$uidStr, $token] = $parts;
        $uid = (int)$uidStr;
        if ($uid && $token) {
            $hash = hash('sha256', $token);
            $st = db()->prepare('SELECT u.id, u.email FROM remember_tokens r JOIN users u ON u.id = r.user_id WHERE r.user_id = ? AND r.token_hash = ? AND r.expires_at > ?');
            $st->execute([$uid, $hash, time()]);
            $row = $st->fetch();
            if ($row) {
                $_SESSION['user_id'] = (int)$row['id'];
                $_SESSION['email']   = $row['email'];
                $newExpires = time() + (86400 * 30);
                db()->prepare('UPDATE remember_tokens SET expires_at = ? WHERE token_hash = ?')->execute([$newExpires, $hash]);
                setcookie('marklet_remember', "{$uid}:{$token}", [
                    'expires'  => $newExpires,
                    'path'     => '/',
                    'httponly' => true,
                    'samesite' => 'Lax',
                ]);
                json_out(['ok' => true, 'email' => $row['email'], 'remember_token' => "{$uid}:{$token}"]);
            }
        }
    }
    json_out(['error' => 'Sesión no válida o expirada'], 401);
}

if ($action === 'logout') {
    if (!empty($_COOKIE['marklet_remember'])) {
        $parts = explode(':', $_COOKIE['marklet_remember'], 2);
        if (count($parts) === 2) {
            $hash = hash('sha256', $parts[1]);
            try {
                db()->prepare('DELETE FROM remember_tokens WHERE token_hash = ?')->execute([$hash]);
            } catch (Throwable $e) {}
        }
    }
    setcookie('marklet_remember', '', [
        'expires'  => time() - 3600,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_destroy();
    json_out(['ok' => true]);
}

/* ---------- Sesión obligatoria ---------- */
$user = require_login();
$uid  = $user['id'];
$pdo  = db();

/* ---------- Estado ---------- */
if ($action === 'state') {
    $settings = $pdo->prepare('SELECT * FROM user_settings WHERE user_id = ?');
    $settings->execute([$uid]);
    $s = $settings->fetch() ?: [];

    $uStmt = $pdo->prepare('SELECT id, email, display_name, avatar_url FROM users WHERE id = ?');
    $uStmt->execute([$uid]);
    $uData = $uStmt->fetch() ?: ['id' => $uid, 'email' => $user['email'], 'display_name' => '', 'avatar_url' => ''];

    $folders = $pdo->prepare('SELECT id, name, color, position, col_index, pos_index FROM folders WHERE user_id = ? ORDER BY col_index, pos_index, position, id');
    $folders->execute([$uid]);
    $folders = $folders->fetchAll();

    // Auto-distribuir si todas las carpetas tienen col_index=0 y pos_index=0
    if (count($folders) > 1) {
        $allZero = true;
        foreach ($folders as $f) {
            if ((int)$f['col_index'] !== 0 || (int)$f['pos_index'] !== 0) {
                $allZero = false;
                break;
            }
        }
        if ($allZero) {
            $pdo->beginTransaction();
            foreach ($folders as $idx => &$f) {
                $c = $idx % 4;
                $p = (int)floor($idx / 4);
                $f['col_index'] = $c;
                $f['pos_index'] = $p;
                $pdo->prepare('UPDATE folders SET col_index = ?, pos_index = ? WHERE id = ? AND user_id = ?')
                    ->execute([$c, $p, (int)$f['id'], $uid]);
            }
            unset($f);
            $pdo->commit();
        }
    }

    $bm = $pdo->prepare('SELECT id, folder_id, url, name, position FROM bookmarks WHERE user_id = ? ORDER BY position, id');
    $bm->execute([$uid]);
    $byFolder = [];
    foreach ($bm->fetchAll() as $b) { $byFolder[$b['folder_id']][] = $b; }

    foreach ($folders as &$f) {
        $f['id'] = (int)$f['id'];
        $f['col_index'] = (int)($f['col_index'] ?? 0);
        $f['pos_index'] = (int)($f['pos_index'] ?? 0);
        $f['links'] = $byFolder[$f['id']] ?? [];
    }
    unset($f);

    // Mapa domain → archivo de favicon (solo los que existan físicamente)
    $fav = [];
    try {
        $rows = $pdo->query('SELECT domain, file FROM favicons')->fetchAll();
        foreach ($rows as $r) {
            if (is_file(FAVICON_DIR . '/' . $r['file'])) {
                $fav[$r['domain']] = $r['file'];
            }
        }
    } catch (Throwable $e) {}

    json_out([
        'ok' => true,
        'user' => [
            'email' => $uData['email'],
            'id' => $uid,
            'display_name' => $uData['display_name'] ?? '',
            'avatar_url' => $uData['avatar_url'] ?? '',
        ],
        'settings' => $s,
        'folders' => $folders,
        'favicons' => $fav,
    ]);
}

/* ---------- Carpetas ---------- */
if ($action === 'folder_create') {
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
    $name  = sanitize_text($in['name'] ?? '', 100);
    $color = sanitize_color($in['color'] ?? '#6366f1');
    if ($name === '') json_out(['error' => 'Nombre de carpeta vacío o no válido'], 400);

    $stMax = $pdo->prepare('SELECT COALESCE(MAX(position),-1)+1 FROM folders WHERE user_id = ?');
    $stMax->execute([$uid]);
    $max = (int)$stMax->fetchColumn();
    
    // Asignar a la columna con menos tarjetas
    $stCol = $pdo->prepare('SELECT col_index, COUNT(*) as cnt FROM folders WHERE user_id = ? GROUP BY col_index ORDER BY cnt ASC, col_index ASC');
    $stCol->execute([$uid]);
    $colCounts = $stCol->fetchAll();
    $targetCol = 0;
    if (!empty($colCounts)) {
        $targetCol = (int)$colCounts[0]['col_index'];
    }
    $posSt = $pdo->prepare('SELECT COALESCE(MAX(pos_index), -1) + 1 FROM folders WHERE user_id = ? AND col_index = ?');
    $posSt->execute([$uid, $targetCol]);
    $nextPos = (int)$posSt->fetchColumn();

    $pdo->prepare('INSERT INTO folders (user_id, name, color, position, col_index, pos_index) VALUES (?, ?, ?, ?, ?, ?)')
        ->execute([$uid, $name, $color, $max, $targetCol, $nextPos]);
    json_out(['ok' => true, 'id' => (int)$pdo->lastInsertId(), 'col_index' => $targetCol, 'pos_index' => $nextPos]);
}

if ($action === 'folder_update') {
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
    $id = (int)($in['id'] ?? 0);
    if (!$id) json_out(['error' => 'Falta id'], 400);
    $sets = []; $vals = [];
    if (isset($in['name'])) {
        $cleanName = sanitize_text($in['name'], 100);
        if ($cleanName !== '') { $sets[] = 'name = ?'; $vals[] = $cleanName; }
    }
    if (isset($in['color'])) {
        $sets[] = 'color = ?'; $vals[] = sanitize_color($in['color']);
    }
    if (!$sets) json_out(['ok' => true]);
    $vals[] = $id; $vals[] = $uid;
    $pdo->prepare('UPDATE folders SET ' . implode(',', $sets) . ' WHERE id = ? AND user_id = ?')->execute($vals);
    json_out(['ok' => true]);
}

if ($action === 'folder_delete') {
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
    $id = (int)($in['id'] ?? 0);
    $pdo->prepare('DELETE FROM folders WHERE id = ? AND user_id = ?')->execute([$id, $uid]);
    json_out(['ok' => true]);
}

if ($action === 'folders_reorder') {
    $in    = json_decode(file_get_contents('php://input'), true) ?: [];
    $items = $in['items'] ?? [];
    $ids   = $in['ids'] ?? [];

    $pdo->beginTransaction();
    if (!empty($items) && is_array($items)) {
        foreach ($items as $it) {
            $fid = (int)($it['id'] ?? 0);
            $col = max(0, (int)($it['col_index'] ?? 0));
            $pos = max(0, (int)($it['pos_index'] ?? 0));
            $globalPos = isset($it['position']) ? (int)$it['position'] : ($col * 1000 + $pos);
            $pdo->prepare('UPDATE folders SET col_index = ?, pos_index = ?, position = ? WHERE id = ? AND user_id = ?')
                ->execute([$col, $pos, $globalPos, $fid, $uid]);
        }
    } else if (!empty($ids) && is_array($ids)) {
        foreach ($ids as $pos => $fid) {
            $pdo->prepare('UPDATE folders SET position = ?, pos_index = ? WHERE id = ? AND user_id = ?')
                ->execute([(int)$pos, (int)$pos, (int)$fid, $uid]);
        }
    }
    $pdo->commit();
    json_out(['ok' => true]);
}

/* ---------- Perfil de usuario ---------- */
if ($action === 'user_update') {
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
    $name      = sanitize_text($in['display_name'] ?? '', 60);
    $newEmail  = strtolower(trim($in['email'] ?? ''));
    $rawAvatar = trim($in['avatar_url'] ?? '');
    $avatarUrl = $rawAvatar !== '' ? sanitize_url($rawAvatar) : '';
    $currPass  = $in['current_pass'] ?? '';
    $newPass   = $in['new_pass'] ?? '';

    if (!filter_var($newEmail, FILTER_VALIDATE_EMAIL)) {
        json_out(['error' => 'Email no válido'], 400);
    }
    if ($rawAvatar !== '' && $avatarUrl === '') {
        json_out(['error' => 'URL de avatar no válida o insegura'], 400);
    }

    $st = $pdo->prepare('SELECT id, email, pass_hash FROM users WHERE id = ?');
    $st->execute([$uid]);
    $currUser = $st->fetch();
    if (!$currUser) json_out(['error' => 'Usuario no encontrado'], 404);

    if ($newEmail !== strtolower($currUser['email'])) {
        $chk = $pdo->prepare('SELECT id FROM users WHERE email = ? AND id != ?');
        $chk->execute([$newEmail, $uid]);
        if ($chk->fetch()) json_out(['error' => 'Ese email ya está registrado por otro usuario'], 409);
    }

    if ($newPass !== '') {
        if (strlen($newPass) < 4) {
            json_out(['error' => 'La nueva contraseña debe tener al menos 4 caracteres'], 400);
        }
        if (!$currPass || !password_verify($currPass, $currUser['pass_hash'])) {
            json_out(['error' => 'La contraseña actual no es correcta'], 400);
        }
        $newHash = password_hash($newPass, PASSWORD_DEFAULT);
        $pdo->prepare('UPDATE users SET pass_hash = ? WHERE id = ?')->execute([$newHash, $uid]);
    }

    $pdo->prepare('UPDATE users SET display_name = ?, email = ?, avatar_url = ? WHERE id = ?')
        ->execute([$name, $newEmail, $avatarUrl, $uid]);
    $_SESSION['email'] = $newEmail;

    json_out([
        'ok' => true,
        'user' => [
            'id' => $uid,
            'email' => $newEmail,
            'display_name' => $name,
            'avatar_url' => $avatarUrl
        ]
    ]);
}

/* ---------- Bookmarks ---------- */
if ($action === 'bookmark_create') {
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
    $url      = sanitize_url($in['url'] ?? '');
    $name     = sanitize_text($in['name'] ?? '', 150);
    $folderId = (int)($in['folder_id'] ?? 0);
    if ($url === '') json_out(['error' => 'URL vacía o no válida'], 400);

    $chk = $pdo->prepare('SELECT id FROM folders WHERE id = ? AND user_id = ?');
    $chk->execute([$folderId, $uid]);
    if (!$chk->fetch()) json_out(['error' => 'Carpeta no válida'], 400);

    if ($name === '') {
        $host = parse_url($url, PHP_URL_HOST) ?: $url;
        $name = preg_replace('/^www\./i', '', (string)$host);
    }
    $max = $pdo->prepare('SELECT COALESCE(MAX(position),-1)+1 FROM bookmarks WHERE folder_id = ?');
    $max->execute([$folderId]);
    $pos = (int)$max->fetchColumn();

    $pdo->prepare('INSERT INTO bookmarks (user_id, folder_id, url, name, favicon, position) VALUES (?,?,?,?,?,?)')
        ->execute([$uid, $folderId, $url, $name, '', $pos]);
    $newId = (int)$pdo->lastInsertId();
    $domain = parse_url($url, PHP_URL_HOST) ?: '';
    json_out([
        'ok' => true,
        'id' => $newId,
        'name' => $name,
        'favicon_url' => 'favicon.php?domain=' . urlencode($domain) . '&force=1',
    ]);
}

if ($action === 'bookmark_update') {
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
    $id     = (int)($in['id'] ?? 0);
    $url    = sanitize_url($in['url'] ?? '');
    $name   = sanitize_text($in['name'] ?? '', 150);
    $folder = (int)($in['folder_id'] ?? 0);
    if ($url === '') json_out(['error' => 'URL vacía o no válida'], 400);

    $st = $pdo->prepare('SELECT id FROM bookmarks WHERE id = ? AND user_id = ?');
    $st->execute([$id, $uid]);
    if (!$st->fetch()) json_out(['error' => 'No existe'], 404);
    $chk = $pdo->prepare('SELECT id FROM folders WHERE id = ? AND user_id = ?');
    $chk->execute([$folder, $uid]);
    if (!$chk->fetch()) json_out(['error' => 'Carpeta no válida'], 400);

    if ($name === '') {
        $host = parse_url($url, PHP_URL_HOST) ?: $url;
        $name = preg_replace('/^www\./i', '', (string)$host);
    }
    $pdo->prepare('UPDATE bookmarks SET url=?, name=?, folder_id=?, favicon=? WHERE id=? AND user_id=?')
        ->execute([$url, $name, $folder, '', $id, $uid]);
    $domain = parse_url($url, PHP_URL_HOST) ?: '';
    json_out([
        'ok' => true,
        'name' => $name,
        'favicon_url' => 'favicon.php?domain=' . urlencode($domain) . '&force=1',
    ]);
}

if ($action === 'bookmark_delete') {
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
    $id = (int)($in['id'] ?? 0);
    $pdo->prepare('DELETE FROM bookmarks WHERE id = ? AND user_id = ?')->execute([$id, $uid]);
    json_out(['ok' => true]);
}

if ($action === 'bookmarks_reorder') {
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
    $groups = $in['groups'] ?? [];
    $pdo->beginTransaction();
    foreach ($groups as $g) {
        $fid = (int)($g['folder_id'] ?? 0);
        $chk = $pdo->prepare('SELECT id FROM folders WHERE id = ? AND user_id = ?');
        $chk->execute([$fid, $uid]);
        if (!$chk->fetch()) continue;
        foreach (($g['ids'] ?? []) as $pos => $bid) {
            $pdo->prepare('UPDATE bookmarks SET folder_id = ?, position = ? WHERE id = ? AND user_id = ?')
                ->execute([$fid, $pos, (int)$bid, $uid]);
        }
    }
    $pdo->commit();
    json_out(['ok' => true]);
}

/* ---------- Ajustes globales ---------- */
if ($action === 'settings_update') {
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
    $sets = []; $vals = [];
    
    if (isset($in['theme'])) {
        $t = in_array($in['theme'], ['dark', 'light'], true) ? $in['theme'] : 'dark';
        $sets[] = 'theme = ?'; $vals[] = $t;
    }
    if (isset($in['language'])) {
        $langs = ['es', 'en', 'ja', 'zh', 'fr', 'de', 'pt', 'ru', 'ar', 'hi'];
        $l = in_array($in['language'], $langs, true) ? $in['language'] : 'es';
        $sets[] = 'language = ?'; $vals[] = $l;
    }
    if (isset($in['folder_layout'])) {
        $fl = in_array($in['folder_layout'], ['grid', 'stacked'], true) ? $in['folder_layout'] : 'grid';
        $sets[] = 'folder_layout = ?'; $vals[] = $fl;
    }
    if (isset($in['bg_url'])) {
        $sets[] = 'bg_url = ?'; $vals[] = sanitize_url($in['bg_url']);
    }
    if (isset($in['bg_color'])) {
        $sets[] = 'bg_color = ?'; $vals[] = sanitize_color($in['bg_color'], '');
    }
    if (isset($in['link_bg'])) {
        $sets[] = 'link_bg = ?'; $vals[] = sanitize_color($in['link_bg'], '');
    }
    if (isset($in['link_text'])) {
        $lt = in_array($in['link_text'], ['auto', 'light', 'dark'], true) ? $in['link_text'] : 'auto';
        $sets[] = 'link_text = ?'; $vals[] = $lt;
    }
    if (isset($in['folder_bg'])) {
        $sets[] = 'folder_bg = ?'; $vals[] = sanitize_color($in['folder_bg'], '');
    }
    if (isset($in['grid_desktop'])) {
        $sets[] = 'grid_desktop = ?'; $vals[] = max(50, min(2500, (int)$in['grid_desktop']));
    }
    if (isset($in['grid_laptop'])) {
        $sets[] = 'grid_laptop = ?'; $vals[] = max(50, min(2500, (int)$in['grid_laptop']));
    }
    if (isset($in['grid_tv'])) {
        $sets[] = 'grid_tv = ?'; $vals[] = max(50, min(2500, (int)$in['grid_tv']));
    }
    if (isset($in['grid_tablet'])) {
        $sets[] = 'grid_tablet = ?'; $vals[] = max(50, min(2500, (int)$in['grid_tablet']));
    }
    if (isset($in['grid_breakpoint'])) {
        $sets[] = 'grid_breakpoint = ?'; $vals[] = max(200, min(3500, (int)$in['grid_breakpoint']));
    }
    if (isset($in['grid_foldable'])) {
        $sets[] = 'grid_foldable = ?'; $vals[] = max(50, min(2500, (int)$in['grid_foldable']));
    }
    if (isset($in['grid_mobile'])) {
        $sets[] = 'grid_mobile = ?'; $vals[] = max(50, min(2500, (int)$in['grid_mobile']));
    }
    if (isset($in['grid_breakpoint_laptop'])) {
        $sets[] = 'grid_breakpoint_laptop = ?'; $vals[] = max(400, min(3500, (int)$in['grid_breakpoint_laptop']));
    }
    if (isset($in['grid_breakpoint_tv'])) {
        $sets[] = 'grid_breakpoint_tv = ?'; $vals[] = max(800, min(5000, (int)$in['grid_breakpoint_tv']));
    }
    if (isset($in['grid_breakpoint_foldable'])) {
        $sets[] = 'grid_breakpoint_foldable = ?'; $vals[] = max(300, min(2000, (int)$in['grid_breakpoint_foldable']));
    }
    if (isset($in['grid_breakpoint_mobile'])) {
        $sets[] = 'grid_breakpoint_mobile = ?'; $vals[] = max(200, min(1500, (int)$in['grid_breakpoint_mobile']));
    }
    if (isset($in['radius_cards'])) {
        $sets[] = 'radius_cards = ?'; $vals[] = max(0, min(100, (int)$in['radius_cards']));
    }
    if (isset($in['radius_modals'])) {
        $sets[] = 'radius_modals = ?'; $vals[] = max(0, min(100, (int)$in['radius_modals']));
    }
    if (isset($in['radius_fields'])) {
        $sets[] = 'radius_fields = ?'; $vals[] = max(0, min(100, (int)$in['radius_fields']));
    }
    if (isset($in['stacked_folders'])) {
        $sets[] = 'stacked_folders = ?'; $vals[] = !empty($in['stacked_folders']) ? 1 : 0;
    }
    if (isset($in['no_scroll_folders'])) {
        $sets[] = 'no_scroll_folders = ?'; $vals[] = !empty($in['no_scroll_folders']) ? 1 : 0;
    }
    if (isset($in['folder_opacity'])) {
        $sets[] = 'folder_opacity = ?'; $vals[] = max(0.0, min(1.0, (float)$in['folder_opacity']));
    }
    if (isset($in['custom_css'])) {
        $css = preg_replace('/<\/?(script|style)[^>]*>/i', '', (string)$in['custom_css']);
        $sets[] = 'custom_css = ?'; $vals[] = $css;
    }

    if (!$sets) json_out(['ok' => true]);
    $vals[] = $uid;
    $pdo->prepare('UPDATE user_settings SET ' . implode(',', $sets) . ' WHERE user_id = ?')->execute($vals);
    json_out(['ok' => true]);
}

/* ---------- Favicons ---------- */
if ($action === 'favicons_refresh') {
    // Borra la caché: tabla + ficheros
    try { $pdo->exec('DELETE FROM favicons'); } catch (Throwable $e) {}
    foreach (glob(FAVICON_DIR . '/*') as $f) {
        if (is_file($f)) @unlink($f);
    }
    // Nuevo stamp global para forzar URLs nuevas en el cliente
    $_SESSION['favicon_stamp'] = time();
    // Guardar también en la sesión del usuario para que sobreviva a recargas
    $pdo->prepare('UPDATE user_settings SET custom_css = custom_css WHERE user_id = ?')->execute([$uid]);

    // Devolver los dominios a descargar, deduplicados
    $domains = [];
    $st = $pdo->prepare('SELECT url FROM bookmarks WHERE user_id = ?');
    $st->execute([$uid]);
    foreach ($st->fetchAll() as $r) {
        $host = parse_url($r['url'], PHP_URL_HOST);
        if ($host) $domains[] = preg_replace('/^www\./', '', strtolower($host));
    }
    $domains = array_values(array_unique(array_filter($domains)));

    json_out([
        'ok' => true,
        'stamp' => $_SESSION['favicon_stamp'],
        'domains' => $domains,
    ]);
}

/* ---------- Devolver stamp actual sin forzar nada ---------- */
if ($action === 'favicon_stamp') {
    if (empty($_SESSION['favicon_stamp'])) {
        $_SESSION['favicon_stamp'] = time();
    }
    json_out(['ok' => true, 'stamp' => $_SESSION['favicon_stamp']]);
}

/* ---------- Importar Chrome ---------- */
if ($action === 'import_chrome') {
    $in = json_decode(file_get_contents('php://input'), true) ?: [];
    $folders = $in['folders'] ?? [];
    if (!is_array($folders)) json_out(['error' => 'Formato inválido'], 400);
    $created = 0;
    $pdo->beginTransaction();
    foreach ($folders as $f) {
        $name = trim($f['name'] ?? 'Importados');
        if ($name === '') $name = 'Importados';
        $st = $pdo->prepare('SELECT id FROM folders WHERE user_id = ? AND name = ?');
        $st->execute([$uid, $name]);
        $fid = $st->fetchColumn();
        if (!$fid) {
            $mx = $pdo->prepare('SELECT COALESCE(MAX(position),-1)+1 FROM folders WHERE user_id = ?');
            $mx->execute([$uid]);
            $pos = (int)$mx->fetchColumn();
            $pdo->prepare('INSERT INTO folders (user_id, name, color, position) VALUES (?,?,?,?)')
                ->execute([$uid, $name, '#6366f1', $pos]);
            $fid = (int)$pdo->lastInsertId();
        }
        $fid = (int)$fid;
        $pos = 0;
        foreach (($f['links'] ?? []) as $l) {
            $url   = trim($l['url'] ?? '');
            $lname = trim($l['name'] ?? '');
            if (!$url) continue;
            if (!preg_match('#^https?://#i', $url)) $url = 'https://' . $url;
            $domain = parse_url($url, PHP_URL_HOST) ?: '';
            if ($lname === '') $lname = preg_replace('/^www\./i', '', (string)$domain);
            $pdo->prepare('INSERT INTO bookmarks (user_id, folder_id, url, name, favicon, position) VALUES (?,?,?,?,?,?)')
                ->execute([$uid, $fid, $url, $lname, '', $pos++]);
            $created++;
        }
    }
    $pdo->commit();
    json_out(['ok' => true, 'created' => $created]);
}

json_out(['error' => 'Acción desconocida: ' . $action], 400);