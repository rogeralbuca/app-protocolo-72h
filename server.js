const http = require("http");
const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");

const ROOT_DIR = __dirname;
const MAX_BODY_BYTES = 32 * 1024;

// Carrega variáveis do arquivo .env (sem depender de pacotes extras)
function loadEnvFile(envPath, override = false) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (override || !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(ROOT_DIR, ".env"));

const PORT = Number(process.env.PORT || 4173);

function getSmtpConfig() {
  const host = (process.env.SMTP_HOST || "smtp.hostinger.com").trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = String(process.env.SMTP_SECURE || (port === 465 ? "true" : "false")).toLowerCase() === "true";
  const user = (process.env.SMTP_USER || "suporte@protocolo72h.blog.br").trim();
  const pass = (process.env.SMTP_PASS || "").trim();
  const fromName = (process.env.SMTP_FROM_NAME || "Protocolo 72H").trim();
  const to = (process.env.SMTP_TO || "suporte@protocolo72h.blog.br").trim();
  return { host, port, secure, user, pass, fromName, to };
}

const ALLOWED_STATIC_FILES = new Set([
  "index.html",
  "app.js",
  "checklist-data.js",
  "config.js",
  "style.css",
  "favicon.ico",
  "favicon.png"
]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderValue(value) {
  return String(value || "").replace(/[\r\n]+/g, " ").trim();
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("Payload excede o limite permitido."));
        req.destroy();
        return;
      }
      raw += chunk.toString("utf8");
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("JSON inválido."));
      }
    });
    req.on("error", reject);
  });
}

function appendLeadBackup(record) {
  try {
    const filePath = path.join(ROOT_DIR, "leads.jsonl");
    fs.appendFileSync(filePath, JSON.stringify(record) + "\n", "utf8");
  } catch (err) {
    console.warn("[Protocolo72H] Não foi possível gravar backup em leads.jsonl:", err.message);
  }
}

function buildEmailContent(data) {
  const name = sanitizeHeaderValue(data.name);
  const contact = sanitizeHeaderValue(data.contact);
  const contactTypeLabel = data.contactType === "email" ? "E-mail" : "WhatsApp";
  const actionLabel = data.action === "download" ? "Baixar Resumo (.txt)" : "Imprimir Diagnóstico";
  const scorePercent = Number(data.scorePercent || 0);
  const completedCount = Number(data.completedCount || 0);
  const totalCount = Number(data.totalCount || 0);
  const pillars = Array.isArray(data.pillarsBreakdown) ? data.pillarsBreakdown : [];
  const utms = data.utms && typeof data.utms === "object" ? Object.entries(data.utms) : [];
  const utmText = utms.length > 0 ? utms.map(([k, v]) => `${k}=${v}`).join(", ") : "Acesso direto";
  const pageUrl = String(data.pageUrl || "");
  const dateBr = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });

  const subject = `Novo Diagnóstico 72H (${scorePercent}%) - ${name}`;

  const textLines = [
    "NOVO DIAGNÓSTICO RECEBIDO - PROTOCOLO 72H",
    "==========================================",
    `Nome: ${name}`,
    `Contato (${contactTypeLabel}): ${contact}`,
    `Ação: ${actionLabel}`,
    `Nota de Preparo: ${scorePercent}% (${completedCount} de ${totalCount} itens)`,
    `Data/Hora (Brasília): ${dateBr}`,
    `Origem / UTMs: ${utmText}`,
    `Página: ${pageUrl}`,
    "",
    "RESUMO POR PILAR:",
    ...pillars.map((p) => `- ${p.pillar}: ${p.done}/${p.total} (${p.percent}%)`)
  ];

  const pillarRowsHtml = pillars
    .map(
      (p) => `
        <tr>
          <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;">${escapeHtml(p.pillar)}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:center;">${Number(p.done || 0)}/${Number(p.total || 0)}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:600;">${Number(p.percent || 0)}%</td>
        </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:620px;margin:0 auto;color:#111827;line-height:1.5;">
      <div style="background:#111827;color:#f9fafb;padding:18px 20px;border-radius:8px 8px 0 0;">
        <h2 style="margin:0;font-size:18px;letter-spacing:0.4px;">PROTOCOLO 72H: Novo Diagnóstico Familiar</h2>
        <p style="margin:6px 0 0;font-size:13px;color:#d1d5db;">Nota de preparo: <strong>${scorePercent}%</strong> (${completedCount} de ${totalCount} itens concluídos)</p>
      </div>
      <div style="border:1px solid #e5e7eb;border-top:none;padding:20px;border-radius:0 0 8px 8px;background:#ffffff;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:16px;">
          <tr><td style="padding:6px 0;color:#4b5563;width:150px;"><strong>Nome:</strong></td><td style="padding:6px 0;">${escapeHtml(name)}</td></tr>
          <tr><td style="padding:6px 0;color:#4b5563;"><strong>Contato (${contactTypeLabel}):</strong></td><td style="padding:6px 0;">${escapeHtml(contact)}</td></tr>
          <tr><td style="padding:6px 0;color:#4b5563;"><strong>Ação:</strong></td><td style="padding:6px 0;">${escapeHtml(actionLabel)}</td></tr>
          <tr><td style="padding:6px 0;color:#4b5563;"><strong>Data/Hora:</strong></td><td style="padding:6px 0;">${escapeHtml(dateBr)}</td></tr>
          <tr><td style="padding:6px 0;color:#4b5563;"><strong>Origem / UTMs:</strong></td><td style="padding:6px 0;">${escapeHtml(utmText)}</td></tr>
          <tr><td style="padding:6px 0;color:#4b5563;"><strong>Página:</strong></td><td style="padding:6px 0;">${escapeHtml(pageUrl)}</td></tr>
        </table>

        <h3 style="margin:18px 0 8px;font-size:15px;color:#111827;">Detalhamento pelos 5 Pilares</h3>
        <table style="width:100%;border-collapse:collapse;font-size:13px;border:1px solid #e5e7eb;">
          <thead>
            <tr style="background:#f3f4f6;">
              <th style="padding:8px 10px;text-align:left;border-bottom:1px solid #e5e7eb;">Pilar</th>
              <th style="padding:8px 10px;text-align:center;border-bottom:1px solid #e5e7eb;">Itens</th>
              <th style="padding:8px 10px;text-align:right;border-bottom:1px solid #e5e7eb;">Nota</th>
            </tr>
          </thead>
          <tbody>${pillarRowsHtml}</tbody>
        </table>
      </div>
    </div>
  `;

  return {
    subject,
    text: textLines.join("\n"),
    html,
    replyTo: data.contactType === "email" && isValidEmail(contact) ? contact : undefined
  };
}

let transporter = null;
let cachedPass = "";
function getTransporter() {
  let cfg = getSmtpConfig();
  if (!cfg.pass || cfg.pass.includes("COLOQUE_A_SENHA")) {
    loadEnvFile(path.join(ROOT_DIR, ".env"), true);
    cfg = getSmtpConfig();
  }
  if (!cfg.pass || cfg.pass.includes("COLOQUE_A_SENHA")) {
    return null;
  }
  if (!transporter || cachedPass !== cfg.pass) {
    cachedPass = cfg.pass;
    transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: {
        user: cfg.user,
        pass: cfg.pass
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000
    });
  }
  return { mailer: transporter, cfg };
}

async function handleSendDiagnosis(req, res) {
  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err.message });
    return;
  }

  const name = String(payload.name || "").trim();
  const contact = String(payload.contact || "").trim();
  if (name.length < 2 || contact.length < 5) {
    sendJson(res, 400, { ok: false, error: "Nome ou contato inválido." });
    return;
  }

  const backupRecord = Object.assign({}, payload, {
    receivedAt: new Date().toISOString()
  });
  appendLeadBackup(backupRecord);

  const smtp = getTransporter();
  if (!smtp) {
    console.warn("[Protocolo72H] SMTP_PASS não configurado no arquivo .env. Lead salvo apenas em leads.jsonl.");
    sendJson(res, 503, {
      ok: false,
      error: "SMTP não configurado no servidor (.env com SMTP_PASS ausente)."
    });
    return;
  }

  try {
    const email = buildEmailContent(payload);
    const info = await smtp.mailer.sendMail({
      from: `"${smtp.cfg.fromName}" <${smtp.cfg.user}>`,
      to: smtp.cfg.to,
      replyTo: email.replyTo,
      subject: email.subject,
      text: email.text,
      html: email.html
    });

    console.info(`[Protocolo72H] E-mail enviado para ${smtp.cfg.to} (MessageId: ${info.messageId})`);
    sendJson(res, 200, { ok: true, delivery: "smtp", messageId: info.messageId });
  } catch (err) {
    console.error("[Protocolo72H] Erro ao enviar e-mail via SMTP:", err.message);
    sendJson(res, 502, { ok: false, error: "Falha ao enviar e-mail SMTP: " + err.message });
  }
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);

  if (urlPath === "/api/send-diagnosis" || urlPath === "/api/send-diagnosis.php") {
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }
    if (req.method !== "POST") {
      sendJson(res, 405, { ok: false, error: "Método não permitido. Use POST." });
      return;
    }
    handleSendDiagnosis(req, res);
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  const relPath = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  if (!ALLOWED_STATIC_FILES.has(relPath)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const filePath = path.join(ROOT_DIR, relPath);
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    res.end(req.method === "HEAD" ? undefined : data);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  const cfg = getSmtpConfig();
  const smtpStatus = cfg.pass && !cfg.pass.includes("COLOQUE_A_SENHA")
    ? `SMTP ativo (${cfg.host}:${cfg.port} -> ${cfg.to})`
    : "SMTP PENDENTE (preencha SMTP_PASS no arquivo .env)";
  console.log(`App Protocolo 72H rodando em: http://localhost:${PORT} | ${smtpStatus}`);
});
