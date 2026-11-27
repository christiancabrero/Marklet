<?php
// config.php
declare(strict_types=1);

ini_set('display_errors', '1');
ini_set('display_startup_errors', '1');
error_reporting(E_ALL);

define('BASE_DIR', __DIR__);
define('DATA_DIR', BASE_DIR . '/data');
define('FAVICON_DIR', BASE_DIR . '/favicons');
define('DB_PATH', DATA_DIR . '/marklet.sqlite');

foreach ([DATA_DIR, FAVICON_DIR] as $d) {
    if (!is_dir($d)) {
        if (!@mkdir($d, 0775, true) && !is_dir($d)) {
            http_response_code(500);
            die("No se pudo crear la carpeta: $d");
        }
    }
    if (!is_writable($d)) {
        http_response_code(500);
        die("La carpeta $d no tiene permisos de escritura (chmod 775).");
    }
}

$missing = [];
if (!extension_loaded('pdo_sqlite')) $missing[] = 'pdo_sqlite';
if (!extension_loaded('gd'))         $missing[] = 'gd';
if ($missing) {
    http_response_code(500);
    die("Faltan extensiones PHP: " . implode(', ', $missing));
}

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function json_out($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function require_login(): array {
    if (empty($_SESSION['user_id'])) {
        json_out(['error' => 'No autenticado'], 401);
    }
    return ['id' => (int)$_SESSION['user_id'], 'email' => $_SESSION['email']];
}