/**
 * Configuração centralizada do App Diagnóstico & Checklist | Protocolo 72H.
 *
 * Antes de publicar em produção, substitua os valores marcados com `SUBSTITUIR_*`
 * pelos identificadores reais do seu webhook/automação e pixels.
 */
window.APP_CONFIG = {
  /** URL da Landing Page oficial (oferta de R$ 47,00) */
  landingPageUrl: "https://lp.protocolo72h.blog.br/",

  /**
   * Endpoint HTTP (POST JSON) para envio de leads capturados no diagnóstico
   * (ex.: Make, n8n, ManyChat Webhook, Formspree ou API própria).
   * Enquanto mantiver `SUBSTITUIR_WEBHOOK_URL`, o App utiliza fallback local em localStorage.
   */
  leadWebhookUrl: "SUBSTITUIR_WEBHOOK_URL",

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
