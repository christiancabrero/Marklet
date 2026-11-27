<?php
// favicon.php?domain=ejemplo.com[&force=1]
// Silenciar warnings: la respuesta es binaria y cualquier texto la corrompe
ini_set('display_errors', '0');
error_reporting(E_ALL);
ob_start();

require_once __DIR__ . '/db.php';

function flog(string $msg): void {
    @file_put_contents(DATA_DIR . '/favicon.log', date('c') . " $msg\n", FILE_APPEND);
}
function ext_to_mime(string $ext): string {
    if ($ext === 'ico') return 'image/x-icon';
    if ($ext === 'jpg' || $ext === 'jpeg') return 'image/jpeg';
    if ($ext === 'svg') return 'image/svg+xml';
    return 'image/png';
}
function fallback_png(string $domain): string {
    $letter = strtoupper(substr($domain, 0, 1));
    if (function_exists('imagecreatetruecolor')) {
        try {
            $im = imagecreatetruecolor(64, 64);
            $bg = imagecolorallocate($im, 99, 102, 241);
            $fg = imagecolorallocate($im, 255, 255, 255);
            imagefilledrectangle($im, 0, 0, 64, 64, $bg);
            $font = 5;
            $w = imagefontwidth($font) * strlen($letter);
            $h = imagefontheight($font);
            imagestring($im, $font, (int)((64 - $w) / 2), (int)((64 - $h) / 2), $letter, $fg);
            ob_start();
            imagepng($im);
            imagedestroy($im);
            $png = ob_get_clean();
            if ($png) return $png;
        } catch (Throwable $e) {
            flog('fallback GD: ' . $e->getMessage());
        }
    }
    return base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M8AAAMBAQDJ/pLvAAAAAElFTkSuQmCC');
}

$domain = strtolower(trim($_GET['domain'] ?? ''));
$domain = preg_replace('/^www\./', '', $domain);
if (!$domain || !preg_match('/^[a-z0-9\.\-]+$/', $domain)) {
    while (ob_get_level()) ob_end_clean();
    http_response_code(400); exit;
}
$force = isset($_GET['force']) && $_GET['force'] === '1';

$pdo = db();

/* ---------- Servir desde caché ---------- */
if (!$force) {
    try {
        $row = $pdo->prepare('SELECT file FROM favicons WHERE domain = ?');
        $row->execute([$domain]);
        $file = $row->fetchColumn();
        if ($file && is_file(FAVICON_DIR . '/' . $file)) {
            while (ob_get_level()) ob_end_clean();
            $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
            header('Content-Type: ' . ext_to_mime($ext));
            header('Cache-Control: public, max-age=2592000');
            header('Content-Length: ' . filesize(FAVICON_DIR . '/' . $file));
            readfile(FAVICON_DIR . '/' . $file);
            exit;
        }
    } catch (Throwable $e) {
        flog('cache read: ' . $e->getMessage());
    }
}

/* ---------- Descarga ---------- */
function try_curl(string $url): ?string {
    if (!function_exists('curl_init')) return null;
    try {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS      => 5,
            CURLOPT_TIMEOUT        => 8,
            CURLOPT_CONNECTTIMEOUT => 4,
            CURLOPT_USERAGENT      => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
            CURLOPT_SSL_VERIFYPEER => false,
            CURLOPT_SSL_VERIFYHOST => false,
        ]);
        $raw  = curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err  = curl_error($ch);
        // NO llamar a curl_close(): deprecado en PHP 8+, no hace nada
        flog("curl $url code=$code err=$err bytes=" . ($raw ? strlen($raw) : 0));
        if ($raw && $code >= 200 && $code < 400) return $raw;
    } catch (Throwable $e) {
        flog('curl throw: ' . $e->getMessage());
    }
    return null;
}

function try_fopen(string $url): ?string {
    if (!ini_get('allow_url_fopen')) return null;
    try {
        $ctx = stream_context_create([
            'http' => ['timeout' => 8, 'user_agent' => 'Mozilla/5.0', 'follow_location' => 1],
            'ssl'  => ['verify_peer' => false, 'verify_peer_name' => false],
        ]);
        $raw = @file_get_contents($url, false, $ctx);
        flog("fopen $url bytes=" . ($raw ? strlen($raw) : 0));
        if ($raw) return $raw;
    } catch (Throwable $e) {
        flog('fopen throw: ' . $e->getMessage());
    }
    return null;
}

function try_socket(string $url): ?string {
    if (!function_exists('stream_socket_client')) return null;
    try {
        $parts  = parse_url($url);
        $scheme = $parts['scheme'] ?? 'https';
        $host   = $parts['host'] ?? '';
        $port   = $parts['port'] ?? ($scheme === 'https' ? 443 : 80);
        $path   = ($parts['path'] ?? '/') . (isset($parts['query']) ? '?' . $parts['query'] : '');
        $remote = ($scheme === 'https' ? 'ssl://' : 'tcp://') . $host;

        $ctx = stream_context_create(['ssl' => ['verify_peer' => false, 'verify_peer_name' => false]]);
        $fp = @stream_socket_client("$remote:$port", $errno, $errstr, 5, STREAM_CLIENT_CONNECT, $ctx);
        if (!$fp) { flog("socket $url FAIL $errstr ($errno)"); return null; }

        stream_set_timeout($fp, 5);
        fwrite($fp, "GET $path HTTP/1.0\r\nHost: $host\r\nUser-Agent: Mozilla/5.0\r\nAccept: */*\r\nConnection: close\r\n\r\n");
        $resp = stream_get_contents($fp);
        fclose($fp);
        if (!$resp) return null;
        $sep = strpos($resp, "\r\n\r\n");
        if ($sep === false) return null;
        $body = substr($resp, $sep + 4);
        flog("socket $url bytes=" . strlen($body));
        return $body ?: null;
    } catch (Throwable $e) {
        flog('socket throw: ' . $e->getMessage());
    }
    return null;
}

$candidates = [
    "https://www.google.com/s2/favicons?domain={$domain}&sz=64",
    "https://icons.duckduckgo.com/ip3/{$domain}.ico",
    "https://{$domain}/favicon.ico",
];

$data = null;
foreach ($candidates as $url) {
    $data = try_curl($url) ?: try_fopen($url) ?: try_socket($url);
    if ($data && strlen($data) > 60) break;
    $data = null;
}

/* ---------- Guardar y servir ---------- */
$filename = null;
$mime = 'image/png';

if (!$data) {
    flog("ALL FAILED for $domain → fallback");
    $data = fallback_png($domain);
    $filename = preg_replace('/[^a-z0-9\.\-]/', '_', $domain) . '.png';
    $mime = 'image/png';
} else {
    $sig   = substr($data, 0, 8);
    $isIco = substr($sig, 0, 4) === "\x00\x00\x01\x00";
    $isPng = $sig === "\x89PNG\r\n\x1a\n";
    $isJpg = substr($sig, 0, 3) === "\xff\xd8\xff";
    $isSvg = stripos(substr($data, 0, 300), '<svg') !== false;

    if (function_exists('imagecreatefromstring') && !$isSvg) {
        try {
            $img = @imagecreatefromstring($data);
            if ($img) {
                $filename = preg_replace('/[^a-z0-9\.\-]/', '_', $domain) . '.png';
                ob_start();
                imagepng($img);
                imagedestroy($img);
                $data = ob_get_clean();
                $mime = 'image/png';
            }
        } catch (Throwable $e) {
            flog('GD convert: ' . $e->getMessage());
        }
    }
    if (!$filename) {
        $ext = $isIco ? 'ico' : ($isPng ? 'png' : ($isJpg ? 'jpg' : ($isSvg ? 'svg' : 'png')));
        $filename = preg_replace('/[^a-z0-9\.\-]/', '_', $domain) . '.' . $ext;
        $mime = ext_to_mime($ext);
    }
}

if ($filename && is_writable(FAVICON_DIR)) {
    try {
        @file_put_contents(FAVICON_DIR . '/' . $filename, $data);
        $pdo->prepare('INSERT INTO favicons (domain, file, updated_at) VALUES (?, ?, ?)
            ON CONFLICT(domain) DO UPDATE SET file=excluded.file, updated_at=excluded.updated_at')
            ->execute([$domain, $filename, time()]);
    } catch (Throwable $e) {
        flog('save: ' . $e->getMessage());
    }
} else {
    flog('no write: filename=' . ($filename ?: 'null') . ' writable=' . (is_writable(FAVICON_DIR) ? 'yes' : 'no'));
}

// Limpiar cualquier output buffer (warnings, etc.) ANTES de emitir el binario
while (ob_get_level()) ob_end_clean();

header('Content-Type: ' . $mime);
header('Cache-Control: public, max-age=2592000');
header('Content-Length: ' . strlen($data));
echo $data;