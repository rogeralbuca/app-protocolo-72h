/**
 * Configuração centralizada do App Diagnóstico & Checklist | Protocolo 72H.
 *
 * Antes de publicar em produção, substitua os valores marcados com `SUBSTITUIR_*`
 * pelos identificadores reais do seu webhook/automação e pixels.
 */
window.APP_CONFIG = {
  /** URL da Landing Page oficial (oferta de R$ 47,00) */
  landingPageUrl: "https://lp.protocolo72h.blog.br/",

  /** E-mail de destino para receber os diagnósticos preenchidos (configurado no .env do servidor) */
  leadNotificationEmail: "suporte@protocolo72h.blog.br",

  /**
   * Endpoint backend (POST JSON) para envio de leads via SMTP próprio (Hostinger).
   * - Localmente ou em VPS Node.js: atendido por `server.js` em `/api/send-diagnosis.php`.
   * - Em hospedagem/VPS PHP (Nginx + PHP-FPM / Apache): atendido por `api/send-diagnosis.php`.
   * Também aceita URL absoluta de qualquer webhook externo (Make, n8n, API própria).
   */
  leadWebhookUrl: "/api/send-diagnosis.php",

  /** ID opcional do Meta Pixel (substitua `SUBSTITUIR_META_PIXEL_ID` para ativar) */
  metaPixelId: "SUBSTITUIR_META_PIXEL_ID",

  /** ID opcional do Microsoft Clarity (substitua `SUBSTITUIR_CLARITY_ID` para ativar) */
  clarityProjectId: "SUBSTITUIR_CLARITY_ID",

  /** Chave no localStorage usada para salvar o perfil/contato validado do diagnóstico */
  localLeadsStorageKey: "protocolo72h_lead_profile",

  /** Chave no localStorage usada como fila/histórico local enquanto o webhook não está configurado */
  localLeadsQueueKey: "protocolo72h_leads_queue",

  /** Preço exibido no CTA fixo da oferta principal */
  offerPriceLabel: "R$ 47"
};
