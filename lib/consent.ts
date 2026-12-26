/**
 * Suivi publicitaire (Google Ads, Meta). Les identifiants viennent des variables d'environnement
 * publiques ; tant qu'aucun n'est renseigné, aucune balise publicitaire n'est chargée et les textes
 * du bandeau et de la politique de confidentialité restent ceux de la mesure d'audience seule.
 */

export const GA_ID = 'G-B1VYENR8Q6';

/** Ex. « AW-123456789 ». La conversion Google Ads est importée depuis Analytics : aucune conversion ici. */
export const GOOGLE_ADS_ID = (process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? '').trim();

/** Identifiant du pixel Meta (suite de chiffres). */
export const META_PIXEL_ID = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '').trim();

export const ADS_ENABLED = GOOGLE_ADS_ID !== '' || META_PIXEL_ID !== '';

/**
 * Version du consentement, enregistrée avec le choix. Les choix déjà mémorisés portaient sur
 * Google Analytics seul (version 1, sans numéro) : dès que la publicité est activée, la version
 * passe à 2 et le bandeau est reproposé à tous.
 */
export const CONSENT_VERSION = ADS_ENABLED ? 2 : 1;

/** Date de la politique de confidentialité, publicité désactivée (dernière mise à jour du texte). */
export const POLICY_DATE = { fr: '25 décembre 2026', en: '25 December 2026' } as const;

/** Date de la politique une fois la publicité activée : à mettre au jour de l'ajout des identifiants. */
export const ADS_POLICY_DATE = { fr: '26 décembre 2026', en: '26 December 2026' } as const;

/** Clé du choix mémorisé dans le navigateur, et durée de validité de ce choix (6 mois, CNIL). */
export const CONSENT_STORAGE_KEY = 'herakia-cookie-consent';
export const CHOICE_MAX_AGE_MS = 182 * 24 * 60 * 60 * 1000;

export type ConsentChoice = 'granted' | 'denied';

/** Choix valide mémorisé (bonne version, moins de 6 mois), sinon `null`. Lecture seule. */
export function readConsentChoice(): ConsentChoice | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = JSON.parse(window.localStorage.getItem(CONSENT_STORAGE_KEY) ?? 'null');
    if (stored?.choice !== 'granted' && stored?.choice !== 'denied') return null;
    // Choix donné pour une autre version du consentement (avant l'arrivée de la publicité) : on redemande.
    if ((stored.v ?? 1) !== CONSENT_VERSION) return null;
    if (typeof stored.at !== 'number' || Date.now() - stored.at > CHOICE_MAX_AGE_MS) return null;
    return stored.choice;
  } catch {
    return null;
  }
}

/** Le visiteur a accepté les cookies publicitaires : publicité activée et accord donné. */
export function hasAdConsent(): boolean {
  return ADS_ENABLED && readConsentChoice() === 'granted';
}
