<?php
declare(strict_types=1);

/**
 * Endpoint PHP nativo (sem dependências externas) para envio de diagnósticos
 * do Protocolo 72H via SMTP autenticado da Hostinger (porta 465 SSL ou 587 STARTTLS).
 *
 * Configuração: crie o arquivo ".env" na raiz de app-protocolo-72h (mesmo padrão de .env.example).
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Método não permitido. Use POST.'], JSON_UNESCAPED_UNICODE);
    exit;
}

function loadEnvFile(string $path): array {
    $vars = [];
    if (!is_file($path) || !is_readable($path)) {
        return $vars;
    }
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($lines)) {
        return $vars;
    }
    foreach ($lines as $rawLine) {
        $line = trim($rawLine);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }
        $eqPos = strpos($line, '=');
        if ($eqPos === false || $eqPos === 0) {
            continue;
        }
        $key = trim(substr($line, 0, $eqPos));
        $val = trim(substr($line, $eqPos + 1));
        if ((str_starts_with($val, '"') && str_ends_with($val, '"')) || (str_starts_with($val, "'") && str_ends_with($val, "'"))) {
            $val = substr($val, 1, -1);
        }
        $vars[$key] = $val;
    }
    return $vars;
}

function envValue(array $fileEnv, string $key, string $default = ''): string {
    $sys = getenv($key);
    if ($sys !== false && $sys !== '') {
        return trim($sys);
    }
    if (isset($fileEnv[$key]) && $fileEnv[$key] !== '') {
        return trim($fileEnv[$key]);
    }
    return $default;
}

function sanitizeHeader(string $val): string {
    return trim(preg_replace('/[\r\n]+/', ' ', $val) ?? '');
}

function smtpReadResponse($socket): string {
    $response = '';
    while (($line = fgets($socket, 515)) !== false) {
        $response .= $line;
        if (strlen($line) >= 4 && $line[3] === ' ') {
            break;
        }
    }
    return $response;
}

function smtpCommand($socket, string $command, array $expectedCodes): string {
    fwrite($socket, $command . "\r\n");
    $resp = smtpReadResponse($socket);
    $code = (int) substr($resp, 0, 3);
    if (!in_array($code, $expectedCodes, true)) {
        throw new RuntimeException('SMTP erro em "' . strtok($command, ' ') . '": ' . trim($resp));
    }
    return $resp;
}

function sendViaSmtp(array $cfg, string $subject, string $htmlBody, ?string $replyTo): void {
    $host = $cfg['host'];
    $port = (int) $cfg['port'];
    $secure = $cfg['secure'];
    $user = $cfg['user'];
    $pass = $cfg['pass'];
    $fromName = sanitizeHeader($cfg['fromName']);
    $to = $cfg['to'];

    $transport = ($secure && $port === 465) ? 'ssl://' . $host : 'tcp://' . $host;
    $context = stream_context_create([
        'ssl' => [
            'verify_peer' => true,
            'verify_peer_name' => true,
            'allow_self_signed' => false
        ]
    ]);

    $socket = @stream_socket_client($transport . ':' . $port, $errno, $errstr, 12, STREAM_CLIENT_CONNECT, $context);
    if (!$socket) {
        throw new RuntimeException("Falha ao conectar SMTP ({$errno}): {$errstr}");
    }

    stream_set_timeout($socket, 15);
    $greeting = smtpReadResponse($socket);
    if ((int) substr($greeting, 0, 3) !== 220) {
        fclose($socket);
        throw new RuntimeException('Saudação SMTP inesperada: ' . trim($greeting));
    }

    $domain = $_SERVER['SERVER_NAME'] ?? 'protocolo72h.blog.br';
    smtpCommand($socket, 'EHLO ' . sanitizeHeader($domain), [250]);

    if (!$secure || $port === 587) {
        smtpCommand($socket, 'STARTTLS', [220]);
        if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
            fclose($socket);
            throw new RuntimeException('Falha ao negociar STARTTLS.');
        }
        smtpCommand($socket, 'EHLO ' . sanitizeHeader($domain), [250]);
    }

    smtpCommand($socket, 'AUTH LOGIN', [334]);
    smtpCommand($socket, base64_encode($user), [334]);
    smtpCommand($socket, base64_encode($pass), [235]);

    smtpCommand($socket, 'MAIL FROM:<' . $user . '>', [250]);
    smtpCommand($socket, 'RCPT TO:<' . $to . '>', [250, 251]);
    smtpCommand($socket, 'DATA', [354]);

    $encodedSubject = '=?UTF-8?B?' . base64_encode(sanitizeHeader($subject)) . '?=';
    $encodedFromName = '=?UTF-8?B?' . base64_encode($fromName) . '?=';
    $headers = [
        'Date: ' . date('r'),
        'From: ' . $encodedFromName . ' <' . $user . '>',
        'To: <' . $to . '>',
        'Subject: ' . $encodedSubject,
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        'Content-Transfer-Encoding: base64'
    ];
    if ($replyTo !== null && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
        $headers[] = 'Reply-To: ' . sanitizeHeader($replyTo);
    }

    $message = implode("\r\n", $headers) . "\r\n\r\n" . chunk_split(base64_encode($htmlBody)) . "\r\n.";
    smtpCommand($socket, $message, [250]);
    @fwrite($socket, "QUIT\r\n");
    fclose($socket);
}

$rawBody = file_get_contents('php://input');
if ($rawBody === false || strlen($rawBody) > 32768) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Payload inválido ou muito grande.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$data = json_decode($rawBody, true);
if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'JSON inválido.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$name = trim((string) ($data['name'] ?? ''));
$contact = trim((string) ($data['contact'] ?? ''));
if (mb_strlen($name) < 2 || mb_strlen($contact) < 5) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Nome ou contato inválido.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$rootDir = dirname(__DIR__);
$backupRecord = $data;
$backupRecord['receivedAt'] = gmdate('c');
@file_put_contents($rootDir . '/leads.jsonl', json_encode($backupRecord, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);

$fileEnv = loadEnvFile($rootDir . '/.env');
$smtpPass = envValue($fileEnv, 'SMTP_PASS', '');
if ($smtpPass === '' || str_contains($smtpPass, 'COLOQUE_A_SENHA')) {
    http_response_code(503);
    echo json_encode(['ok' => false, 'error' => 'SMTP_PASS não configurado no arquivo .env do servidor.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$smtpPort = (int) envValue($fileEnv, 'SMTP_PORT', '465');
$smtpConfig = [
    'host' => envValue($fileEnv, 'SMTP_HOST', 'smtp.hostinger.com'),
    'port' => $smtpPort,
    'secure' => strtolower(envValue($fileEnv, 'SMTP_SECURE', $smtpPort === 465 ? 'true' : 'false')) === 'true',
    'user' => envValue($fileEnv, 'SMTP_USER', 'suporte@protocolo72h.blog.br'),
    'pass' => $smtpPass,
    'fromName' => envValue($fileEnv, 'SMTP_FROM_NAME', 'Protocolo 72H'),
    'to' => envValue($fileEnv, 'SMTP_TO', 'suporte@protocolo72h.blog.br')
];

$contactType = (string) ($data['contactType'] ?? 'whatsapp');
$contactTypeLabel = $contactType === 'email' ? 'E-mail' : 'WhatsApp';
$actionLabel = (($data['action'] ?? '') === 'download') ? 'Baixar Resumo (.txt)' : 'Imprimir Diagnóstico';
$scorePercent = (int) ($data['scorePercent'] ?? 0);
$completedCount = (int) ($data['completedCount'] ?? 0);
$totalCount = (int) ($data['totalCount'] ?? 0);
$pillars = is_array($data['pillarsBreakdown'] ?? null) ? $data['pillarsBreakdown'] : [];
$utms = is_array($data['utms'] ?? null) ? $data['utms'] : [];
$utmPairs = [];
foreach ($utms as $k => $v) {
    $utmPairs[] = $k . '=' . $v;
}
$utmText = count($utmPairs) > 0 ? implode(', ', $utmPairs) : 'Acesso direto';
$pageUrl = (string) ($data['pageUrl'] ?? '');

date_default_timezone_set('America/Sao_Paulo');
$dateBr = date('d/m/Y H:i:s');

$e = static fn(string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

$pillarRowsHtml = '';
foreach ($pillars as $p) {
    if (!is_array($p)) continue;
    $pTitle = $e((string) ($p['pillar'] ?? ''));
    $pDone = (int) ($p['done'] ?? 0);
    $pTotal = (int) ($p['total'] ?? 0);
    $pPct = (int) ($p['percent'] ?? 0);
    $pillarRowsHtml .= "<tr>"
        . "<td style=\"padding:8px 10px;border-bottom:1px solid #e5e7eb;\">{$pTitle}</td>"
        . "<td style=\"padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:center;\">{$pDone}/{$pTotal}</td>"
        . "<td style=\"padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:600;\">{$pPct}%</td>"
        . "</tr>";
}

$htmlBody = '<div style="font-family:Arial,Helvetica,sans-serif;max-width:620px;margin:0 auto;color:#111827;line-height:1.5;">'
    . '<div style="background:#111827;color:#f9fafb;padding:18px 20px;border-radius:8px 8px 0 0;">'
    . '<h2 style="margin:0;font-size:18px;letter-spacing:0.4px;">PROTOCOLO 72H: Novo Diagnóstico Familiar</h2>'
    . '<p style="margin:6px 0 0;font-size:13px;color:#d1d5db;">Nota de preparo: <strong>' . $scorePercent . '%</strong> (' . $completedCount . ' de ' . $totalCount . ' itens concluídos)</p>'
    . '</div>'
    . '<div style="border:1px solid #e5e7eb;border-top:none;padding:20px;border-radius:0 0 8px 8px;background:#ffffff;">'
    . '<table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:16px;">'
    . '<tr><td style="padding:6px 0;color:#4b5563;width:150px;"><strong>Nome:</strong></td><td style="padding:6px 0;">' . $e($name) . '</td></tr>'
    . '<tr><td style="padding:6px 0;color:#4b5563;"><strong>Contato (' . $contactTypeLabel . '):</strong></td><td style="padding:6px 0;">' . $e($contact) . '</td></tr>'
    . '<tr><td style="padding:6px 0;color:#4b5563;"><strong>Ação:</strong></td><td style="padding:6px 0;">' . $e($actionLabel) . '</td></tr>'
    . '<tr><td style="padding:6px 0;color:#4b5563;"><strong>Data/Hora:</strong></td><td style="padding:6px 0;">' . $e($dateBr) . '</td></tr>'
    . '<tr><td style="padding:6px 0;color:#4b5563;"><strong>Origem / UTMs:</strong></td><td style="padding:6px 0;">' . $e($utmText) . '</td></tr>'
    . '<tr><td style="padding:6px 0;color:#4b5563;"><strong>Página:</strong></td><td style="padding:6px 0;">' . $e($pageUrl) . '</td></tr>'
    . '</table>'
    . '<h3 style="margin:18px 0 8px;font-size:15px;color:#111827;">Detalhamento pelos 5 Pilares</h3>'
    . '<table style="width:100%;border-collapse:collapse;font-size:13px;border:1px solid #e5e7eb;">'
    . '<thead><tr style="background:#f3f4f6;">'
    . '<th style="padding:8px 10px;text-align:left;border-bottom:1px solid #e5e7eb;">Pilar</th>'
    . '<th style="padding:8px 10px;text-align:center;border-bottom:1px solid #e5e7eb;">Itens</th>'
    . '<th style="padding:8px 10px;text-align:right;border-bottom:1px solid #e5e7eb;">Nota</th>'
    . '</tr></thead><tbody>' . $pillarRowsHtml . '</tbody></table></div></div>';

$subject = "Novo Diagnóstico 72H ({$scorePercent}%) - {$name}";
$replyTo = $contactType === 'email' ? $contact : null;

try {
    sendViaSmtp($smtpConfig, $subject, $htmlBody, $replyTo);
    echo json_encode(['ok' => true, 'delivery' => 'smtp'], JSON_UNESCAPED_UNICODE);
} catch (Throwable $err) {
    error_log('[Protocolo72H] Erro SMTP PHP: ' . $err->getMessage());
    http_response_code(502);
    echo json_encode(['ok' => false, 'error' => 'Falha ao enviar e-mail SMTP: ' . $err->getMessage()], JSON_UNESCAPED_UNICODE);
}
