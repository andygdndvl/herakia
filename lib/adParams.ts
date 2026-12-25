/**
 * Paramètres de provenance enregistrés avec une demande :
 * - utm_* (nom et source de la campagne) : toujours ;
 * - identifiants de clic publicitaire (gclid, gbraid, wbraid, fbclid) : seulement si le visiteur
 *   a accepté les cookies publicitaires.
 *
 * Rien n'est écrit dans le navigateur (ni cookie, ni localStorage, ni sessionStorage) : les
 * paramètres sont relus dans l'adresse de la page au moment de l'envoi. La page d'annonces n'a
 * pas de lien interne, l'adresse d'arrivée reste donc celle de l'envoi (une ancre ne l'efface pas).
 */

const CLICK_IDS = ['gclid', 'gbraid', 'wbraid', 'fbclid'] as const;
const MAX_PARAMS = 12;
const MAX_KEY = 40;
const MAX_VALUE = 500;

export type AdParams = Record<string, string>;

function isClickId(key: string): boolean {
  return (CLICK_IDS as readonly string[]).includes(key);
}

function isUtm(key: string): boolean {
  return /^utm_[a-z0-9_]{1,30}$/.test(key);
}

/**
 * Ne garde que les clés suivies, en texte court. Sert côté navigateur comme côté serveur ; les
 * identifiants de clic ne passent que si `allowClickIds` est vrai.
 */
export function sanitizeAdParams(input: unknown, allowClickIds: boolean): AdParams {
  const out: AdParams = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return out;
  for (const [rawKey, rawValue] of Object.entries(input as Record<string, unknown>)) {
    if (Object.keys(out).length >= MAX_PARAMS) break;
    const key = rawKey.toLowerCase().slice(0, MAX_KEY);
    if (!(isUtm(key) || (allowClickIds && isClickId(key))) || typeof rawValue !== 'string') continue;
    const value = rawValue.trim().slice(0, MAX_VALUE);
    if (value) out[key] = value;
  }
  return out;
}

/** Paramètres de l'adresse actuelle à joindre à la demande. Lecture seule. */
export function readAdParams(allowClickIds: boolean): AdParams {
  if (typeof window === 'undefined') return {};
  return sanitizeAdParams(Object.fromEntries(new URLSearchParams(window.location.search)), allowClickIds);
}

/** Lignes lisibles pour l'e-mail et le message enregistré, ex. « utm_source : google ». */
export function formatAdParams(params: AdParams): string {
  return Object.entries(params)
    .map(([k, v]) => `${k} : ${v}`)
    .join('\n');
}
