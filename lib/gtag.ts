declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, params?: Record<string, unknown>) {
  if (typeof window === 'undefined' || !window.gtag) return;
  window.gtag('event', name, params);
}

/**
 * Demande envoyée avec succès : `generate_lead` pour Analytics (d'où est importée la conversion
 * Google Ads) et `Lead` pour Meta. Les deux fonctions n'existent qu'après accord aux cookies.
 */
export function trackLead(params: { form_id: string } & Record<string, unknown>) {
  trackEvent('generate_lead', params);
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'Lead', { content_name: params.form_id });
  }
}
