// SVG Icons dictionary for pillars
const ICONS = {
  "shield-halved": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  "droplet": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  "bolt": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  "eye-slash": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`,
  "briefcase": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`,
  "car": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>`,
  "home": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`
};

const CHECK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

const APP_CONFIG = window.APP_CONFIG || {
  landingPageUrl: "https://lp.protocolo72h.blog.br/",
  leadNotificationEmail: "suporte@protocolo72h.blog.br",
  leadWebhookUrl: "/api/send-diagnosis.php",
  metaPixelId: "SUBSTITUIR_META_PIXEL_ID",
  clarityProjectId: "SUBSTITUIR_CLARITY_ID",
  localLeadsStorageKey: "protocolo72h_lead_profile",
  localLeadsQueueKey: "protocolo72h_leads_queue",
  offerPriceLabel: "R$ 47"
};

let metaInitialized = false;
let clarityInitialized = false;

function isConfiguredValue(val) {
  const str = String(val || "").trim();
  return str.length > 0 && !str.includes("SUBSTITUIR_");
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function initOptionalTracking() {
  if (isConfiguredValue(APP_CONFIG.metaPixelId) && !metaInitialized) {
    if (!window.fbq) {
      const fbqShim = function () {
        if (fbqShim.callMethod) {
          fbqShim.callMethod.apply(fbqShim, arguments);
        } else {
          fbqShim.queue.push(arguments);
        }
      };
      fbqShim.push = fbqShim;
      fbqShim.loaded = true;
      fbqShim.version = "2.0";
      fbqShim.queue = [];
      window.fbq = fbqShim;
      if (!window._fbq) window._fbq = fbqShim;

      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
    }
    window.fbq("init", APP_CONFIG.metaPixelId);
    window.fbq("track", "PageView");
    metaInitialized = true;
  }

  if (isConfiguredValue(APP_CONFIG.clarityProjectId) && !clarityInitialized) {
    if (!window.clarity) {
      const clarityShim = function () {
        (clarityShim.q = clarityShim.q || []).push(arguments);
      };
      window.clarity = clarityShim;
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.clarity.ms/tag/${encodeURIComponent(APP_CONFIG.clarityProjectId)}`;
      document.head.appendChild(script);
    }
    clarityInitialized = true;
  }
}

function trackPixelEvent(eventName, params) {
  if (!metaInitialized || typeof window.fbq !== "function") return;
  if (params) {
    window.fbq("track", eventName, params);
  } else {
    window.fbq("track", eventName);
  }
}

function getTrackingParams() {
  const params = new URLSearchParams(window.location.search);
  const keys = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "src",
    "sck",
    "fbclid",
    "gclid"
  ];
  const collected = {};
  keys.forEach((key) => {
    const val = params.get(key);
    if (val) collected[key] = val;
  });
  return collected;
}

function buildLandingPageUrl(defaultMedium = "sticky_cta") {
  try {
    const targetUrl = new URL(APP_CONFIG.landingPageUrl);
    const incoming = new URLSearchParams(window.location.search);

    incoming.forEach((value, key) => {
      if (!value) return;
      const lower = key.toLowerCase();
      if (
        lower.startsWith("utm_") ||
        lower === "src" ||
        lower === "sck" ||
        lower === "fbclid" ||
        lower === "gclid"
      ) {
        if (!targetUrl.searchParams.has(key)) {
          targetUrl.searchParams.set(key, value);
        }
      }
    });

    if (!targetUrl.searchParams.has("utm_source")) {
      targetUrl.searchParams.set("utm_source", "app_checklist");
    }
    if (!targetUrl.searchParams.has("utm_medium")) {
      targetUrl.searchParams.set("utm_medium", defaultMedium);
    }

    return targetUrl.toString();
  } catch (e) {
    return APP_CONFIG.landingPageUrl;
  }
}

// App State Management
class ProtocoloApp {
  constructor() {
    this.data = window.checklistData || [];
    this.storageKey = "protocolo72h_progress";
    this.validIds = new Set(
      this.data.flatMap((pillar) => pillar.items.map((item) => item.id))
    );
    this.checkedItems = new Set(
      this.loadProgress().filter((id) => this.validIds.has(id))
    );

    // UI State
    this.activePillarIndex = 0;
    this.statusFilter = "all"; // all, pending, done
    this.pendingDiagnosisAction = null; // 'print' | 'download' | null
    this.toastTimer = null;

    // DOM Elements
    this.pillarsTabList = document.getElementById("pillars-tab-list");
    this.checklistItemsWrapper = document.getElementById("checklist-items-wrapper");

    this.pillarActiveTitle = document.getElementById("pillar-active-title");
    this.pillarActiveDesc = document.getElementById("pillar-active-desc");
    this.pillarActiveIcon = document.getElementById("pillar-active-icon");

    this.statCompleted = document.getElementById("stat-completed");
    this.statRemaining = document.getElementById("stat-remaining");
    this.statTotal = document.getElementById("stat-total");

    this.progressBar = document.getElementById("progress-bar-glow");
    this.operationCode = document.getElementById("operation-code");

    this.cardCompleted = document.getElementById("card-completed");
    this.cardRemaining = document.getElementById("card-remaining");
    this.cardTotal = document.getElementById("card-total");

    this.btnReset = document.getElementById("btn-reset-checklist");
    this.btnPrevPillar = document.getElementById("btn-prev-pillar");
    this.btnNextPillar = document.getElementById("btn-next-pillar");

    this.urgencyBanner = document.getElementById("urgency-banner");
    this.bannerText = this.urgencyBanner ? this.urgencyBanner.querySelector(".banner-text") : null;

    // Sticky CTA & Lead Modal DOM Elements
    this.stickyLpLink = document.getElementById("sticky-lp-link");
    this.modalLpLink = document.getElementById("modal-lp-link");
    this.leadModal = document.getElementById("lead-capture-modal");
    this.leadForm = document.getElementById("lead-capture-form");
    this.leadNameInput = document.getElementById("lead-name");
    this.leadContactInput = document.getElementById("lead-contact");
    this.leadFormError = document.getElementById("lead-form-error");
    this.leadModalScoreSummary = document.getElementById("lead-modal-score-summary");
    this.btnLeadSubmit = document.getElementById("btn-lead-submit");
    this.btnCloseLeadModal = document.getElementById("btn-close-lead-modal");
    this.toastEl = document.getElementById("app-toast");

    this.init();
  }

  // LocalStorage methods
  loadProgress() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Erro ao ler localStorage:", e);
      return [];
    }
  }

  saveProgress() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(Array.from(this.checkedItems)));
    } catch (e) {
      console.error("Erro ao salvar localStorage:", e);
    }
  }

  loadSavedLead() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.localLeadsStorageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.name && parsed.contact) {
        const validation = this.validateLeadInput(parsed.name, parsed.contact);
        if (validation.valid) {
          return parsed;
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  saveLeadLocally(payload, deliveryMode) {
    const record = Object.assign({}, payload, { deliveryMode });
    try {
      localStorage.setItem(APP_CONFIG.localLeadsStorageKey, JSON.stringify(record));
      const queueRaw = localStorage.getItem(APP_CONFIG.localLeadsQueueKey);
      const queue = queueRaw ? JSON.parse(queueRaw) : [];
      queue.push(record);
      localStorage.setItem(APP_CONFIG.localLeadsQueueKey, JSON.stringify(queue.slice(-20)));
    } catch (e) {
      console.error("Erro ao salvar lead localmente:", e);
    }
    return record;
  }

  // Initialization
  init() {
    initOptionalTracking();
    this.updateLpLinks();
    this.renderTabs();
    this.renderActivePillar();
    this.updateStats();
    this.registerEvents();
    this.updateNavigationButtons();
  }

  updateLpLinks() {
    if (this.stickyLpLink) {
      this.stickyLpLink.href = buildLandingPageUrl("sticky_cta");
    }
    if (this.modalLpLink) {
      this.modalLpLink.href = buildLandingPageUrl("lead_modal");
    }
  }

  // Register all event listeners
  registerEvents() {
    // Quick filters bound to stats cards (mouse + keyboard)
    const bindFilter = (el, filter) => {
      if (!el) return;
      el.addEventListener("click", () => this.setStatusFilter(filter));
      el.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          this.setStatusFilter(filter);
        }
      });
    };

    bindFilter(this.cardCompleted, "done");
    bindFilter(this.cardRemaining, "pending");
    bindFilter(this.cardTotal, "all");

    // Reset button
    if (this.btnReset) {
      this.btnReset.addEventListener("click", () => this.resetChecklist());
    }

    // Navigation buttons
    if (this.btnPrevPillar) {
      this.btnPrevPillar.addEventListener("click", () => this.navigatePillar(-1));
    }
    if (this.btnNextPillar) {
      this.btnNextPillar.addEventListener("click", () => this.navigatePillar(1));
    }

    // Print and export buttons (both gated behind lead capture)
    const btnPrint = document.getElementById("btn-print-checklist");
    if (btnPrint) {
      btnPrint.addEventListener("click", () => this.requestDiagnosisAction("print"));
    }

    const btnExport = document.getElementById("btn-export-diagnosis");
    if (btnExport) {
      btnExport.addEventListener("click", () => this.requestDiagnosisAction("download"));
    }

    // Sticky CTA click tracking
    if (this.stickyLpLink) {
      this.stickyLpLink.addEventListener("click", () => {
        trackPixelEvent("ViewContent", { content_name: "Sticky CTA Protocolo 72H" });
      });
    }

    // Lead Modal Events
    if (this.leadForm) {
      this.leadForm.addEventListener("submit", (event) => this.handleLeadSubmit(event));
    }
    if (this.btnCloseLeadModal) {
      this.btnCloseLeadModal.addEventListener("click", () => this.closeLeadModal());
    }
    if (this.leadModal) {
      this.leadModal.addEventListener("click", (event) => {
        if (event.target === this.leadModal) {
          this.closeLeadModal();
        }
      });
    }
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.leadModal && !this.leadModal.hidden) {
        this.closeLeadModal();
      }
    });
  }

  getStatsSummary() {
    let totalCount = 0;
    let completedCount = 0;
    const pillarsBreakdown = this.data.map((pillar) => {
      const total = pillar.items.length;
      const done = pillar.items.filter((item) => this.checkedItems.has(item.id)).length;
      totalCount += total;
      completedCount += done;
      return {
        pillar: pillar.pillar,
        done,
        total,
        percent: total > 0 ? Math.round((done / total) * 100) : 0
      };
    });
    const remainingCount = totalCount - completedCount;
    const scorePercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    return { totalCount, completedCount, remainingCount, scorePercent, pillarsBreakdown };
  }

  validateLeadInput(name, contact) {
    const cleanName = String(name || "").trim();
    const cleanContact = String(contact || "").trim();

    if (cleanName.length < 2) {
      return { valid: false, contactType: null, error: "Informe seu nome (mínimo 2 letras)." };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (emailRegex.test(cleanContact)) {
      return { valid: true, contactType: "email", error: null };
    }

    const digitsOnly = cleanContact.replace(/\D/g, "");
    if (digitsOnly.length >= 10 && digitsOnly.length <= 13) {
      return { valid: true, contactType: "whatsapp", error: null };
    }

    return {
      valid: false,
      contactType: null,
      error: "Informe um WhatsApp válido com DDD (ex.: 11 99999-9999) ou um e-mail válido."
    };
  }

  async requestDiagnosisAction(action) {
    const savedLead = this.loadSavedLead();
    if (savedLead) {
      const stats = this.getStatsSummary();
      const updatedLead = Object.assign({}, savedLead, {
        scorePercent: stats.scorePercent,
        completedCount: stats.completedCount,
        totalCount: stats.totalCount,
        pillarsBreakdown: stats.pillarsBreakdown,
        action,
        updatedAt: new Date().toISOString()
      });

      if (savedLead.deliveryMode === "local_fallback") {
        const deliveryMode = await this.sendLeadSubmission(updatedLead, action);
        if (deliveryMode !== "local_fallback") {
          this.saveLeadLocally(updatedLead, deliveryMode);
          updatedLead.deliveryMode = deliveryMode;
        }
      }

      this.executeDiagnosisAction(action, updatedLead);
      return;
    }

    this.openLeadModal(action);
  }

  getLeadEndpointUrl() {
    if (isConfiguredValue(APP_CONFIG.leadWebhookUrl)) {
      return APP_CONFIG.leadWebhookUrl.trim();
    }
    return "/api/send-diagnosis.php";
  }

  async sendLeadSubmission(payload, actionToRun) {
    const endpoint = this.getLeadEndpointUrl();
    if (!endpoint) {
      return "local_fallback";
    }

    const requestBody = Object.assign({}, payload, { action: actionToRun });
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 8000) : null;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(requestBody),
        signal: controller ? controller.signal : undefined
      });

      const responseText = await response.text().catch(() => "");
      let result = null;
      try {
        result = responseText ? JSON.parse(responseText) : null;
      } catch (parseErr) {
        result = null;
      }

      if (!response.ok) {
        console.warn("[Protocolo72H] Falha no envio HTTP:", response.status, result || responseText);
        return "local_fallback";
      }

      if (result && result.ok === false) {
        console.warn("[Protocolo72H] Backend recusou o envio:", result);
        return "local_fallback";
      }

      console.info("[Protocolo72H] Diagnóstico enviado com sucesso:", result || response.status);
      return result && result.delivery ? result.delivery : "email";
    } catch (err) {
      console.warn("[Protocolo72H] Envio indisponível ou expirou; usando fallback local:", err);
      return "local_fallback";
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  openLeadModal(action) {
    if (!this.leadModal) return;
    this.pendingDiagnosisAction = action;
    const stats = this.getStatsSummary();

    if (this.leadModalScoreSummary) {
      this.leadModalScoreSummary.textContent = `Sua nota atual: ${stats.scorePercent}% (${stats.completedCount} de ${stats.totalCount} itens)`;
    }
    if (this.btnLeadSubmit) {
      this.btnLeadSubmit.textContent =
        action === "download"
          ? "Salvar Contato e Baixar Resumo (.txt)"
          : "Salvar Contato e Imprimir Diagnóstico";
    }
    if (this.leadFormError) {
      this.leadFormError.hidden = true;
      this.leadFormError.textContent = "";
    }

    this.leadModal.hidden = false;
    if (this.leadNameInput) {
      this.leadNameInput.focus();
    }
  }

  closeLeadModal() {
    if (!this.leadModal) return;
    this.leadModal.hidden = true;
    this.pendingDiagnosisAction = null;
  }

  async handleLeadSubmit(event) {
    event.preventDefault();
    const rawName = this.leadNameInput ? this.leadNameInput.value : "";
    const rawContact = this.leadContactInput ? this.leadContactInput.value : "";
    const validation = this.validateLeadInput(rawName, rawContact);

    if (!validation.valid) {
      if (this.leadFormError) {
        this.leadFormError.textContent = validation.error;
        this.leadFormError.hidden = false;
      }
      return;
    }

    if (this.leadFormError) {
      this.leadFormError.hidden = true;
      this.leadFormError.textContent = "";
    }

    const stats = this.getStatsSummary();
    const payload = {
      name: rawName.trim(),
      contact: rawContact.trim(),
      contactType: validation.contactType,
      scorePercent: stats.scorePercent,
      completedCount: stats.completedCount,
      totalCount: stats.totalCount,
      pillarsBreakdown: stats.pillarsBreakdown,
      utms: getTrackingParams(),
      createdAt: new Date().toISOString(),
      pageUrl: window.location.href
    };

    const actionToRun = this.pendingDiagnosisAction || "print";

    if (this.btnLeadSubmit) {
      this.btnLeadSubmit.disabled = true;
      this.btnLeadSubmit.textContent = "Salvando diagnóstico...";
    }

    const deliveryMode = await this.sendLeadSubmission(payload, actionToRun);

    const savedRecord = this.saveLeadLocally(payload, deliveryMode);
    trackPixelEvent("Lead", {
      content_name: "Diagnostico Protocolo 72H",
      value: stats.scorePercent
    });

    if (this.btnLeadSubmit) {
      this.btnLeadSubmit.disabled = false;
    }

    this.closeLeadModal();
    this.showToast(
      deliveryMode !== "local_fallback"
        ? "Diagnóstico enviado com sucesso! Preparando arquivo..."
        : "Diagnóstico salvo localmente no dispositivo! Preparando arquivo..."
    );

    this.executeDiagnosisAction(actionToRun, savedRecord);
  }

  executeDiagnosisAction(action, leadProfile) {
    if (action === "download") {
      this.downloadDiagnosisTxt(leadProfile);
      return;
    }
    this.printChecklist(leadProfile);
  }

  showToast(message) {
    if (!this.toastEl) return;
    this.toastEl.textContent = message;
    this.toastEl.hidden = false;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.hidden = true;
    }, 4500);
  }

  setStatusFilter(filter) {
    this.statusFilter = filter;

    this.cardCompleted.classList.remove("active");
    this.cardRemaining.classList.remove("active");
    this.cardTotal.classList.remove("active");

    if (filter === "all") this.cardTotal.classList.add("active");
    if (filter === "pending") this.cardRemaining.classList.add("active");
    if (filter === "done") this.cardCompleted.classList.add("active");

    this.renderActivePillar();
  }

  navigatePillar(direction) {
    const newIndex = this.activePillarIndex + direction;
    if (newIndex >= 0 && newIndex < this.data.length) {
      this.switchPillar(newIndex);
    }
  }

  updateNavigationButtons() {
    this.btnPrevPillar.disabled = this.activePillarIndex === 0;
    this.btnNextPillar.disabled = this.activePillarIndex === this.data.length - 1;

    this.btnPrevPillar.style.opacity = this.activePillarIndex === 0 ? "0.4" : "1";
    this.btnPrevPillar.style.cursor = this.activePillarIndex === 0 ? "not-allowed" : "pointer";

    this.btnNextPillar.style.opacity = this.activePillarIndex === this.data.length - 1 ? "0.4" : "1";
    this.btnNextPillar.style.cursor = this.activePillarIndex === this.data.length - 1 ? "not-allowed" : "pointer";
  }

  // Calculate & update header statistics and progress bar
  updateStats() {
    const { totalCount, completedCount, remainingCount, scorePercent } = this.getStatsSummary();

    // Update numbers (two digits formatting)
    this.statCompleted.textContent = String(completedCount).padStart(2, "0");
    this.statRemaining.textContent = String(remainingCount).padStart(2, "0");
    this.statTotal.textContent = String(totalCount).padStart(2, "0");

    // Update progress bar
    this.progressBar.style.width = `${scorePercent}%`;
    if (scorePercent === 100) {
      this.progressBar.classList.add("completed");
    } else {
      this.progressBar.classList.remove("completed");
    }

    // Update Operation status code and banner text/color
    if (scorePercent === 100) {
      this.operationCode.textContent = "PRONTO: 100%";
      this.operationCode.style.color = "var(--color-green-glow)";
      this.operationCode.style.textShadow = "0 0 10px rgba(74, 222, 128, 0.6)";

      if (this.urgencyBanner && this.bannerText) {
        this.urgencyBanner.classList.add("success");
        this.bannerText.innerHTML =
          "<strong>DIAGNÓSTICO 100% CONCLUÍDO:</strong> Parabéns! Sua casa cobriu todos os 5 pilares urbanos do Protocolo 72H.";
      }
    } else {
      this.operationCode.textContent = `PREPARO: ${scorePercent}%`;
      this.operationCode.style.color = "#9ca3af";
      this.operationCode.style.textShadow = "0 0 8px rgba(156, 163, 175, 0.3)";

      if (this.urgencyBanner && this.bannerText) {
        this.urgencyBanner.classList.remove("success");
        this.bannerText.innerHTML =
          "<strong>DIAGNÓSTICO 72H:</strong> Avalie o nível real de preparo da sua casa para 72 horas sem energia, água ou sinal.";
      }
    }

    // Refresh badges on tabs
    this.updateTabBadges();
  }

  // Render sidebar tabs/navigation
  renderTabs() {
    this.pillarsTabList.innerHTML = "";

    this.data.forEach((pillar, index) => {
      const li = document.createElement("li");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pillar-tab ${index === this.activePillarIndex ? "active" : ""}`;
      btn.id = `tab-pillar-${index}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", index === this.activePillarIndex ? "true" : "false");

      const iconSpan = document.createElement("span");
      iconSpan.className = "tab-icon-wrapper";
      iconSpan.innerHTML = ICONS[pillar.icon] || "";

      const labelSpan = document.createElement("span");
      labelSpan.textContent = pillar.pillar.split(":")[0];

      const badge = document.createElement("span");
      badge.className = "tab-badge";
      badge.id = `badge-pillar-${index}`;
      badge.textContent = "0/0";

      btn.appendChild(iconSpan);
      btn.appendChild(labelSpan);
      btn.appendChild(badge);

      btn.addEventListener("click", () => {
        this.switchPillar(index);
      });

      li.appendChild(btn);
      this.pillarsTabList.appendChild(li);
    });
  }

  // Update numbers on each tab badge (e.g. 2/5 completed)
  updateTabBadges() {
    this.data.forEach((pillar, index) => {
      const badge = document.getElementById(`badge-pillar-${index}`);
      const tabBtn = document.getElementById(`tab-pillar-${index}`);
      if (badge) {
        const total = pillar.items.length;
        const done = pillar.items.filter((item) => this.checkedItems.has(item.id)).length;
        badge.textContent = `${done}/${total}`;

        if (tabBtn) {
          if (done === total && total > 0) {
            tabBtn.classList.add("completed");
            tabBtn.classList.remove("in-progress");
          } else if (done > 0 && done < total) {
            tabBtn.classList.add("in-progress");
            tabBtn.classList.remove("completed");
          } else {
            tabBtn.classList.remove("completed");
            tabBtn.classList.remove("in-progress");
          }
        }
      }
    });
  }

  // Switch to another pillar/category
  switchPillar(index) {
    this.activePillarIndex = index;

    const tabs = this.pillarsTabList.querySelectorAll(".pillar-tab");
    tabs.forEach((tab, i) => {
      if (i === index) {
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
      } else {
        tab.classList.remove("active");
        tab.setAttribute("aria-selected", "false");
      }
    });

    this.renderActivePillar();
    this.updateNavigationButtons();
  }

  // Render the checklist items for the currently active pillar
  renderActivePillar() {
    const activePillar = this.data[this.activePillarIndex];
    if (!activePillar) return;

    this.pillarActiveTitle.textContent = activePillar.pillar;
    this.pillarActiveDesc.textContent = activePillar.description;
    this.pillarActiveIcon.innerHTML = ICONS[activePillar.icon] || "";

    this.checklistItemsWrapper.innerHTML = "";

    let itemsToRender = activePillar.items;

    if (this.statusFilter === "pending") {
      itemsToRender = itemsToRender.filter((item) => !this.checkedItems.has(item.id));
    } else if (this.statusFilter === "done") {
      itemsToRender = itemsToRender.filter((item) => this.checkedItems.has(item.id));
    }

    if (itemsToRender.length === 0) {
      const noItems = document.createElement("div");
      noItems.className = "checklist-item no-items-tactical";
      noItems.style.justifyContent = "center";
      noItems.style.color = "var(--text-muted)";
      noItems.style.fontFamily = "var(--font-mono)";
      noItems.textContent = "NENHUM ITEM ENCONTRADO NESTE FILTRO";
      this.checklistItemsWrapper.appendChild(noItems);
      return;
    }

    itemsToRender.forEach((item) => {
      const isChecked = this.checkedItems.has(item.id);

      const itemEl = document.createElement("div");
      itemEl.className = `checklist-item ${isChecked ? "checked" : ""}`;
      itemEl.setAttribute("role", "listitem");
      itemEl.id = `item-row-${item.id}`;

      const checkboxWrapper = document.createElement("div");
      checkboxWrapper.className = "checkbox-custom-wrapper";

      const checkbox = document.createElement("div");
      checkbox.className = "checkbox-custom";
      checkbox.innerHTML = CHECK_ICON;

      checkboxWrapper.appendChild(checkbox);

      const textWrapper = document.createElement("div");
      textWrapper.className = "item-text-wrapper";

      const text = document.createElement("div");
      text.className = "item-text";
      text.textContent = item.text;

      textWrapper.appendChild(text);

      if (item.tip) {
        const tip = document.createElement("div");
        tip.className = "item-tip";
        tip.textContent = item.tip;
        textWrapper.appendChild(tip);
      }

      itemEl.appendChild(checkboxWrapper);
      itemEl.appendChild(textWrapper);

      itemEl.addEventListener("click", () => {
        this.toggleItem(item.id);
      });

      this.checklistItemsWrapper.appendChild(itemEl);
    });
  }

  // Toggle item check status
  toggleItem(id) {
    if (this.checkedItems.has(id)) {
      this.checkedItems.delete(id);
    } else {
      this.checkedItems.add(id);
    }

    this.saveProgress();
    this.updateStats();

    const row = document.getElementById(`item-row-${id}`);
    if (row) {
      row.classList.toggle("checked");
    }
  }

  // Reset checklist progress
  resetChecklist() {
    const confirmReset = confirm(
      "CONFIRMAÇÃO:\nDeseja reiniciar todos os registros do seu diagnóstico? Isso apagará o progresso marcado localmente neste navegador."
    );
    if (confirmReset) {
      this.checkedItems.clear();
      this.saveProgress();
      this.setStatusFilter("all");
      this.updateStats();
    }
  }

  downloadDiagnosisTxt(leadProfile) {
    const stats = this.getStatsSummary();
    const lines = [
      "PROTOCOLO 72H - DIAGNÓSTICO DE PREPARAÇÃO FAMILIAR URBANA",
      "============================================================",
      `Responsável: ${leadProfile.name}`,
      `Contato: ${leadProfile.contact}`,
      `Data: ${new Date().toLocaleString("pt-BR")}`,
      `Nota de Preparo: ${stats.scorePercent}% (${stats.completedCount} de ${stats.totalCount} itens concluídos)`,
      "",
      "RESUMO POR PILAR:",
      ...stats.pillarsBreakdown.map(
        (p) => `- ${p.pillar}: ${p.done}/${p.total} (${p.percent}%)`
      ),
      ""
    ];

    this.data.forEach((pillar) => {
      lines.push("------------------------------------------------------------");
      lines.push(pillar.pillar.toUpperCase());
      pillar.items.forEach((item) => {
        const status = this.checkedItems.has(item.id) ? "[X]" : "[ ]";
        lines.push(`${status} ${item.text}`);
      });
      lines.push("");
    });

    lines.push("============================================================");
    lines.push(`Manual Completo + Guia Ilustrado V3 + Folha Familiar: ${buildLandingPageUrl("txt_export")}`);

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "diagnostico-protocolo-72h.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Generates and prints the complete checklist (all 5 urban pillars and items)
  printChecklist(leadProfile) {
    let printContainer = document.getElementById("print-section");
    if (!printContainer) {
      printContainer = document.createElement("div");
      printContainer.id = "print-section";
      document.body.appendChild(printContainer);
    }

    const stats = this.getStatsSummary();
    const safeName = escapeHtml(leadProfile ? leadProfile.name : "");
    const safeContact = escapeHtml(leadProfile ? leadProfile.contact : "");

    let html = `
      <div class="print-header">
        <h1>PROTOCOLO 72H</h1>
        <h2>Diagnóstico e Checklist Familiar Urbano (5 Pilares)</h2>
        <p>Responsável: <strong>${safeName}</strong> (${safeContact}) • Nota atual: <strong>${stats.scorePercent}%</strong> (${stats.completedCount}/${stats.totalCount} itens) • Gerado em ${new Date().toLocaleDateString("pt-BR")}</p>
      </div>
    `;

    this.data.forEach((pillar) => {
      html += `
        <div class="print-pillar">
          <h3>${escapeHtml(pillar.pillar)}</h3>
          <p class="print-pillar-desc">${escapeHtml(pillar.description)}</p>
          <div class="print-items-list">
      `;

      pillar.items.forEach((item) => {
        const isChecked = this.checkedItems.has(item.id);
        html += `
          <div class="print-item">
            <span class="print-checkbox ${isChecked ? "checked" : ""}"></span>
            <div class="print-item-content">
              <span class="print-item-text">${escapeHtml(item.text)}</span>
              ${item.tip ? `<span class="print-item-tip"><strong>Orientação prática:</strong> ${escapeHtml(item.tip)}</span>` : ""}
            </div>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;
    });

    html += `
      <div class="print-footer-note">
        Acesse o manual completo com tabelas de água, purificação e Plano Familiar em 1 folha: ${escapeHtml(buildLandingPageUrl("print_footer"))}
      </div>
    `;

    printContainer.innerHTML = html;

    setTimeout(() => {
      window.print();
    }, 150);
  }
}

// Instantiate App on Page Load
document.addEventListener("DOMContentLoaded", () => {
  window.app = new ProtocoloApp();
});
