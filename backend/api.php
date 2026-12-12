<?php
/**
 * EduGrow REST API (PHP 8+ PDO MySQL/MariaDB) -> Database: `edugrow_db`
 */
declare(strict_types=1);
error_reporting(E_ALL & ~E_DEPRECATED & ~E_NOTICE);
ini_set('display_errors', '0');

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
  http_response_code(204);
  exit;
}

// Fast Human-like Neural TTS Endpoint (Edge Neural Studio Voice + Disk Cache, Zero DB Overhead)
if (($_GET['action'] ?? '') === 'tts') {
  $text = trim((string) ($_GET['text'] ?? ''));
  $lang = ($_GET['lang'] ?? 'id-ID') === 'ar-SA' ? 'ar-SA' : 'id-ID';
  $style = ($_GET['style'] ?? 'ceria') === 'hangat' ? 'hangat' : 'ceria';

  if ($text === '' || mb_strlen($text, 'UTF-8') > 420) {
    http_response_code(400);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Invalid TTS text']);
    exit;
  }

  $voice = $lang === 'ar-SA' ? 'ar-SA-ZariyahNeural' : 'id-ID-GadisNeural';
  $rate = $lang === 'ar-SA' ? '-12%' : ($style === 'ceria' ? '+7%' : '-3%');
  $pitch = $lang === 'ar-SA' ? '+0Hz' : ($style === 'ceria' ? '+5Hz' : '+0Hz');

  $cacheDir = __DIR__ . '/tts_cache';
  if (!is_dir($cacheDir)) {
    @mkdir($cacheDir, 0775, true);
  }
  $hash = sha1("{$voice}|{$rate}|{$pitch}|{$text}");
  $mp3File = "{$cacheDir}/{$hash}.mp3";

  if (!is_file($mp3File) || filesize($mp3File) < 800) {
    $txtFile = "{$cacheDir}/{$hash}.txt";
    file_put_contents($txtFile, $text);
    $worker = __DIR__ . '/tts_worker.py';
    $pyBin = is_file('C:\\Python314\\python.exe') ? 'C:\\Python314\\python.exe' : 'python';
    $proc = @proc_open(
      [$pyBin, $worker, $txtFile, $voice, $rate, $pitch, $mp3File],
      [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']],
      $pipes,
      __DIR__
    );
    if (is_resource($proc)) {
      fclose($pipes[0]);
      stream_get_contents($pipes[1]);
      stream_get_contents($pipes[2]);
      fclose($pipes[1]);
      fclose($pipes[2]);
      proc_close($proc);
    }
    @unlink($txtFile);
  }

  if (is_file($mp3File) && filesize($mp3File) > 800) {
    header('Content-Type: audio/mpeg');
    header('Cache-Control: public, max-age=31536000, immutable');
    header('Content-Length: ' . filesize($mp3File));
    readfile($mp3File);
    exit;
  }

  http_response_code(503);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode(['ok' => false, 'error' => 'TTS unavailable']);
  exit;
}

header('Content-Type: application/json; charset=utf-8');

$dbHost = getenv('DB_HOST') ?: '127.0.0.1';
$dbPort = getenv('DB_PORT') ?: '3306';
$dbName = getenv('DB_NAME') ?: 'edugrow_db';
$dbUser = getenv('DB_USER') ?: 'root';
$dbPass = getenv('DB_PASS') ?: '';

function respond(array $payload, int $code = 200): never {
  http_response_code($code);
  echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

try {
  $pdo = new PDO(
    "mysql:host={$dbHost};port={$dbPort};charset=utf8mb4",
    $dbUser,
    $dbPass,
    [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]
  );

  // Ensure database & schema exist
  $stmt = $pdo->query("SHOW DATABASES LIKE " . $pdo->quote($dbName));
  if (!$stmt->fetch()) {
    $schemaPath = dirname(__DIR__) . '/database/schema.sql';
    if (is_file($schemaPath)) {
      $pdo->exec((string) file_get_contents($schemaPath));
    }
  }
  $pdo->exec("USE `{$dbName}`");
} catch (Throwable $e) {
  respond(['ok' => false, 'error' => 'Koneksi MySQL gagal: ' . $e->getMessage()], 500);
}

$action = $_GET['action'] ?? 'bootstrap';
$rawBody = file_get_contents('php://input');
$body = $rawBody ? (json_decode($rawBody, true) ?? []) : [];

function formatUserRow(array $r): array {
  return [
    'id' => $r['id'],
    'username' => $r['username'],
    'password' => $r['password'],
    'name' => $r['name'],
    'age' => $r['age'],
    'avatar' => $r['avatar'],
    'parentName' => $r['parent_name'] ?? '',
    'iqroLevel' => (int) ($r['iqro_level'] ?? 1),
    'createdAt' => date('c', strtotime($r['created_at'] ?: 'now')),
    'lastActive' => date('c', strtotime($r['last_active'] ?: 'now')),
    'source' => $r['source'] ?? 'database',
  ];
}

function buildBootstrap(PDO $pdo): array {
  $userRows = $pdo->query("SELECT * FROM `users` ORDER BY `last_active` DESC")->fetchAll();
  $users = array_map('formatUserRow', $userRows);

  $adminRows = $pdo->query("SELECT * FROM `admins` ORDER BY `created_at` ASC")->fetchAll();
  $admins = array_map(fn($a) => [
    'id' => $a['id'],
    'email' => $a['email'],
    'password' => $a['password'],
    'name' => $a['name'],
    'roleTitle' => $a['role_title'],
  ], $adminRows);

  $platRows = $pdo->query("SELECT * FROM `platforms` ORDER BY `id` ASC")->fetchAll();
  $platforms = array_map(fn($p) => [
    'id' => $p['id'],
    'name' => $p['name'],
    'url' => $p['url'],
    'note' => $p['note'],
  ], $platRows);

  $modRows = $pdo->query("SELECT * FROM `modules` ORDER BY `updated_at` DESC, `id` ASC")->fetchAll();
  $modules = array_map(fn($m) => [
    'id' => $m['id'],
    'title' => $m['title'],
    'category' => $m['category'],
    'ages' => json_decode($m['ages_json'] ?: '[]', true) ?: ['4-5', '6-7', '8-9'],
    'summary' => $m['summary'],
    'internalPath' => $m['internal_path'] ?: undefined_to_null($m['internal_path']),
    'platformId' => $m['platform_id'] ?: null,
    'materials' => json_decode($m['materials_json'] ?: '[]', true) ?: [],
    'published' => (bool) $m['published'],
    'updatedAt' => date('c', strtotime($m['updated_at'] ?: 'now')),
  ], $modRows);
  // Strip null optional fields cleanly
  foreach ($modules as &$m) {
    if ($m['internalPath'] === null) unset($m['internalPath']);
    if ($m['platformId'] === null) unset($m['platformId']);
  }
  unset($m);

  $rapRows = $pdo->query("SELECT * FROM `raports` ORDER BY `created_at` DESC LIMIT 300")->fetchAll();
  $raports = array_map(function ($r) {
    $item = [
      'id' => $r['id'],
      'profileId' => $r['profile_id'],
      'area' => $r['area'],
      'title' => $r['title'],
      'date' => date('c', strtotime($r['created_at'] ?: 'now')),
      'score' => (int) $r['score'],
      'stars' => (int) $r['stars'],
      'durationSec' => (int) $r['duration_sec'],
      'details' => json_decode($r['details_json'] ?: '[]', true) ?: [],
    ];
    if (!empty($r['badge'])) $item['badge'] = $r['badge'];
    if (!empty($r['snapshots_json'])) {
      $snaps = json_decode($r['snapshots_json'], true);
      if (!empty($snaps)) $item['snapshots'] = $snaps;
    }
    return $item;
  }, $rapRows);

  $setRows = $pdo->query("SELECT `setting_key`, `setting_value` FROM `settings`")->fetchAll();
  $settings = [
    'phone' => '(+62) 856-5890-9808',
    'address' => 'Kota Metro, Lampung',
    'teacher' => 'Anindita Cahyani, S.Pd.',
  ];
  foreach ($setRows as $s) {
    $settings[$s['setting_key']] = $s['setting_value'];
  }

  // Build Peserta summary per student from `users` + `raports`
  $peserta = [];
  foreach ($users as $u) {
    $mine = array_values(array_filter($raports, fn($rp) => $rp['profileId'] === $u['id']));
    $summary = [];
    foreach (['calistung', 'shalat', 'ngaji'] as $area) {
      $areaList = array_filter($mine, fn($rp) => $rp['area'] === $area);
      $cnt = count($areaList);
      $avg = $cnt > 0 ? (int) round(array_sum(array_column($areaList, 'score')) / $cnt) : 0;
      $summary[] = ['area' => $area, 'sessions' => $cnt, 'avg' => $avg];
    }
    $peserta[] = [
      'id' => $u['id'],
      'name' => $u['name'],
      'age' => $u['age'],
      'avatar' => $u['avatar'],
      'createdAt' => $u['createdAt'],
      'lastActive' => $u['lastActive'],
      'source' => $u['source'] === 'impor' ? 'impor' : 'perangkat ini',
      'summary' => $summary,
    ];
  }

  return [
    'ok' => true,
    'db' => 'edugrow_db',
    'adminerUrl' => 'http://localhost:8088/',
    'users' => $users,
    'admins' => $admins,
    'platforms' => $platforms,
    'modules' => $modules,
    'raports' => $raports,
    'settings' => $settings,
    'peserta' => $peserta,
  ];
}

function undefined_to_null($v) {
  return $v ?: null;
}

try {
  switch ($action) {
    case 'health':
      respond([
        'ok' => true,
        'db' => $dbName,
        'adminerUrl' => 'http://localhost:8088/',
      ]);

    case 'bootstrap':
      respond(buildBootstrap($pdo));

    case 'login_user': {
      $ident = strtolower(trim((string) ($body['identifier'] ?? '')));
      $pass = trim((string) ($body['password'] ?? ''));
      $st = $pdo->prepare("SELECT * FROM `users` WHERE LOWER(`username`) = ? OR LOWER(`name`) = ? LIMIT 1");
      $st->execute([$ident, $ident]);
      $row = $st->fetch();
      if (!$row || $row['password'] !== $pass) {
        respond(['ok' => false, 'error' => 'Username atau PIN belum sesuai. Coba periksa kembali ya!'], 401);
      }
      $pdo->prepare("UPDATE `users` SET `last_active` = NOW() WHERE `id` = ?")->execute([$row['id']]);
      $row['last_active'] = date('Y-m-d H:i:s');
      respond(['ok' => true, 'user' => formatUserRow($row)]);
    }

    case 'register_user': {
      $id = trim((string) ($body['id'] ?? ('u-' . bin2hex(random_bytes(5)))));
      $uname = preg_replace('/\s+/', '', strtolower(trim((string) ($body['username'] ?? ''))));
      $pass = trim((string) ($body['password'] ?? ''));
      $name = trim((string) ($body['name'] ?? ''));
      $age = in_array(($body['age'] ?? ''), ['4-5', '6-7', '8-9'], true) ? $body['age'] : '6-7';
      $avatar = trim((string) ($body['avatar'] ?? 'zidan'));
      $parent = trim((string) ($body['parentName'] ?? '')) ?: null;

      if (strlen($uname) < 3) respond(['ok' => false, 'error' => 'Username minimal 3 huruf/angka.'], 400);
      if (strlen($pass) < 4) respond(['ok' => false, 'error' => 'PIN / Kata sandi minimal 4 karakter.'], 400);

      $chk = $pdo->prepare("SELECT `id` FROM `users` WHERE LOWER(`username`) = ? LIMIT 1");
      $chk->execute([$uname]);
      if ($chk->fetch()) {
        respond(['ok' => false, 'error' => 'Username tersebut sudah dipakai di database. Pilih username lain ya!'], 409);
      }

      $ins = $pdo->prepare("
        INSERT INTO `users` (`id`, `username`, `password`, `name`, `age`, `avatar`, `parent_name`, `iqro_level`, `source`, `created_at`, `last_active`)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1, 'database', NOW(), NOW())
      ");
      $ins->execute([$id, $uname, $pass, $name, $age, $avatar, $parent]);
      $st = $pdo->prepare("SELECT * FROM `users` WHERE `id` = ?");
      $st->execute([$id]);
      respond(['ok' => true, 'user' => formatUserRow($st->fetch())]);
    }

    case 'update_user': {
      $id = trim((string) ($body['id'] ?? ''));
      if (!$id) respond(['ok' => false, 'error' => 'ID user kosong'], 400);
      $st = $pdo->prepare("
        UPDATE `users`
        SET `name` = COALESCE(?, `name`),
            `age` = COALESCE(?, `age`),
            `avatar` = COALESCE(?, `avatar`),
            `iqro_level` = GREATEST(`iqro_level`, COALESCE(?, `iqro_level`)),
            `last_active` = NOW()
        WHERE `id` = ?
      ");
      $st->execute([
        $body['name'] ?? null,
        $body['age'] ?? null,
        $body['avatar'] ?? null,
        isset($body['iqroLevel']) ? (int) $body['iqroLevel'] : null,
        $id,
      ]);
      respond(['ok' => true]);
    }

    case 'login_admin': {
      $email = strtolower(trim((string) ($body['email'] ?? '')));
      $pass = trim((string) ($body['password'] ?? ''));
      $st = $pdo->prepare("SELECT * FROM `admins` WHERE LOWER(`email`) = ? OR LOWER(SUBSTRING_INDEX(`email`, '@', 1)) = ? LIMIT 1");
      $st->execute([$email, $email]);
      $row = $st->fetch();
      if (!$row || $row['password'] !== $pass) {
        respond(['ok' => false, 'error' => 'Email atau kata sandi Admin tidak valid.'], 401);
      }
      respond([
        'ok' => true,
        'admin' => [
          'id' => $row['id'],
          'email' => $row['email'],
          'password' => $row['password'],
          'name' => $row['name'],
          'roleTitle' => $row['role_title'],
        ],
      ]);
    }

    case 'update_admin': {
      $id = trim((string) ($body['id'] ?? 'adm-main'));
      $name = trim((string) ($body['name'] ?? ''));
      $email = trim((string) ($body['email'] ?? ''));
      $newPass = trim((string) ($body['newPassword'] ?? ''));
      if ($newPass !== '') {
        $pdo->prepare("UPDATE `admins` SET `name` = ?, `email` = ?, `password` = ? WHERE `id` = ?")
            ->execute([$name, $email, $newPass, $id]);
      } else {
        $pdo->prepare("UPDATE `admins` SET `name` = ?, `email` = ? WHERE `id` = ?")
            ->execute([$name, $email, $id]);
      }
      respond(['ok' => true]);
    }

    case 'add_raport': {
      $id = trim((string) ($body['id'] ?? ('rp-' . bin2hex(random_bytes(5)))));
      $pid = trim((string) ($body['profileId'] ?? 'tamu'));
      $studentName = trim((string) ($body['studentName'] ?? '')) ?: null;
      if (!$studentName && $pid !== 'tamu') {
        $uSt = $pdo->prepare("SELECT `name` FROM `users` WHERE `id` = ?");
        $uSt->execute([$pid]);
        $uRow = $uSt->fetch();
        if ($uRow) $studentName = $uRow['name'];
      }
      $ins = $pdo->prepare("
        INSERT INTO `raports` (`id`, `profile_id`, `student_name`, `area`, `title`, `score`, `stars`, `duration_sec`, `badge`, `details_json`, `snapshots_json`, `created_at`)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        ON DUPLICATE KEY UPDATE `score` = VALUES(`score`), `stars` = VALUES(`stars`)
      ");
      $ins->execute([
        $id,
        $pid,
        $studentName,
        $body['area'] ?? 'calistung',
        $body['title'] ?? 'Latihan',
        (int) ($body['score'] ?? 0),
        (int) ($body['stars'] ?? 1),
        (int) ($body['durationSec'] ?? 0),
        $body['badge'] ?? null,
        json_encode($body['details'] ?? [], JSON_UNESCAPED_UNICODE),
        !empty($body['snapshots']) ? json_encode($body['snapshots'], JSON_UNESCAPED_UNICODE) : null,
      ]);
      $pdo->prepare("UPDATE `users` SET `last_active` = NOW() WHERE `id` = ?")->execute([$pid]);
      respond(['ok' => true, 'id' => $id]);
    }

    case 'save_modules': {
      $list = is_array($body['modules'] ?? null) ? $body['modules'] : [];
      $pdo->beginTransaction();
      $pdo->exec("DELETE FROM `modules`");
      $ins = $pdo->prepare("
        INSERT INTO `modules` (`id`, `title`, `category`, `ages_json`, `summary`, `internal_path`, `platform_id`, `materials_json`, `published`, `updated_at`)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      ");
      foreach ($list as $m) {
        $ins->execute([
          $m['id'],
          $m['title'],
          $m['category'] ?? 'umum',
          json_encode($m['ages'] ?? ['4-5', '6-7', '8-9']),
          $m['summary'] ?? '',
          $m['internalPath'] ?? null,
          $m['platformId'] ?? null,
          json_encode($m['materials'] ?? [], JSON_UNESCAPED_UNICODE),
          !empty($m['published']) ? 1 : 0,
        ]);
      }
      $pdo->commit();
      respond(['ok' => true]);
    }

    case 'save_platforms': {
      $list = is_array($body['platforms'] ?? null) ? $body['platforms'] : [];
      $pdo->beginTransaction();
      $pdo->exec("DELETE FROM `platforms`");
      $ins = $pdo->prepare("INSERT INTO `platforms` (`id`, `name`, `url`, `note`) VALUES (?, ?, ?, ?)");
      foreach ($list as $p) {
        $ins->execute([$p['id'], $p['name'], $p['url'], $p['note'] ?? '']);
      }
      $pdo->commit();
      respond(['ok' => true]);
    }

    case 'save_settings': {
      $s = is_array($body['settings'] ?? null) ? $body['settings'] : [];
      $ins = $pdo->prepare("
        INSERT INTO `settings` (`setting_key`, `setting_value`) VALUES (?, ?)
        ON DUPLICATE KEY UPDATE `setting_value` = VALUES(`setting_value`)
      ");
      foreach (['phone', 'address', 'teacher', 'pinHash'] as $k) {
        if (isset($s[$k])) $ins->execute([$k, (string) $s[$k]]);
      }
      respond(['ok' => true]);
    }

    case 'delete_user': {
      $id = trim((string) ($body['id'] ?? ''));
      if ($id) {
        $pdo->prepare("DELETE FROM `raports` WHERE `profile_id` = ?")->execute([$id]);
        $pdo->prepare("DELETE FROM `users` WHERE `id` = ?")->execute([$id]);
      }
      respond(['ok' => true]);
    }

    default:
      respond(['ok' => false, 'error' => "Unknown action: {$action}"], 404);
  }
} catch (Throwable $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  respond(['ok' => false, 'error' => $e->getMessage()], 500);
}
