'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/components/i18n/LangProvider';
import {
  ADS_ENABLED,
  CHOICE_MAX_AGE_MS,
  CONSENT_STORAGE_KEY as STORAGE_KEY,
  CONSENT_VERSION,
  GA_ID,
  GOOGLE_ADS_ID,
  META_PIXEL_ID,
  readConsentChoice,
  type ConsentChoice as Choice,
} from '@/lib/consent';

const RESET_EVENT = 'herakia:cookie-consent-reset';
// 13 mois : durée de vie maximale recommandée par la CNIL pour un cookie de mesure d'audience.
const COOKIE_MAX_AGE_SECONDS = 34_128_000;

// Posé sur <html> avant le premier affichage quand un choix valide est déjà mémorisé.
const CHOSEN_ATTR = 'data-cookie-choice';

const copy = {
  fr: {
    label: 'Consentement aux cookies',
    text: ADS_ENABLED
      ? 'Avec votre accord, nous utilisons des cookies pour mesurer l’audience du site (Google Analytics) et l’efficacité de nos publicités (Google Ads, Meta). Vous pouvez changer d’avis à tout moment.'
      : 'Nous utilisons Google Analytics pour mesurer l’audience du site. Aucun cookie de mesure n’est déposé sans votre accord.',
    more: 'En savoir plus',
    refuse: 'Refuser',
    accept: 'Accepter',
    manage: 'Modifier mon choix',
    manageFooter: 'Gérer les cookies',
  },
  en: {
    label: 'Cookie consent',
    text: ADS_ENABLED
      ? 'With your consent, we use cookies to measure the site’s audience (Google Analytics) and the effectiveness of our ads (Google Ads, Meta). You can change your mind at any time.'
      : 'We use Google Analytics to measure the site’s audience. No measurement cookie is set without your consent.',
    more: 'Learn more',
    refuse: 'Decline',
    accept: 'Accept',
    manage: 'Change my choice',
    manageFooter: 'Manage cookies',
  },
} as const;

// Même lecture que `readConsentChoice`, mais exécutée avant le premier affichage : le bandeau est dans le
// HTML servi (il s'affiche avec la page, pas après le chargement du JavaScript) et ce script le
// masque aussitôt chez ceux qui ont déjà choisi, sans clignotement.
const HIDE_IF_CHOSEN = `try{var s=JSON.parse(localStorage.getItem('${STORAGE_KEY}')||'null');if(s&&(s.choice==='granted'||s.choice==='denied')&&(s.v||1)===${CONSENT_VERSION}&&typeof s.at==='number'&&Date.now()-s.at<=${CHOICE_MAX_AGE_MS})document.documentElement.setAttribute('${CHOSEN_ATTR}','')}catch(e){}`;

function writeChoice(choice: Choice | null) {
  try {
    if (choice) window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice, at: Date.now(), v: CONSENT_VERSION }));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Stockage indisponible (navigation privée) : le choix vaut pour la page en cours.
  }
}

// Cookies Google Analytics (_ga, _gid), Google Ads (_gcl_*, _gac_*) et Meta (_fbp, _fbc).
const TRACKING_COOKIE = /^(_ga|_gid|_gat|_gcl_|_gac_|_fbp|_fbc)/;

// Coupe la mesure et la publicité, et efface les cookies déjà déposés.
function disableTracking() {
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = true;
  if (GOOGLE_ADS_ID) (window as unknown as Record<string, unknown>)[`ga-disable-${GOOGLE_ADS_ID}`] = true;
  // Balises déjà chargées dans la page (retrait de l'accord) : on les remet en refus.
  window.gtag?.('consent', 'update', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  window.fbq?.('consent', 'revoke');
  const domain = window.location.hostname.replace(/^www\./, '');
  document.cookie.split(';').forEach((entry) => {
    const name = entry.split('=')[0].trim();
    if (!TRACKING_COOKIE.test(name)) return;
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}`;
  });
}

function enableTracking() {
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = false;
  if (GOOGLE_ADS_ID) (window as unknown as Record<string, unknown>)[`ga-disable-${GOOGLE_ADS_ID}`] = false;
  // Nouvel accord après un retrait dans la même page : les balises déjà chargées ne se relancent
  // pas, on leur rend l'accord.
  window.gtag?.('consent', 'update', {
    analytics_storage: 'granted',
    ...(ADS_ENABLED ? { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' } : {}),
  });
  window.fbq?.('consent', 'grant');
}

// Mode consentement de Google : tout est refusé par défaut, puis accordé après « Accepter ». Tant
// que la publicité n'est pas activée, seul `analytics_storage` est accordé.
const GOOGLE_TAG = `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  window.gtag = gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });
  gtag('consent', 'update', {
    analytics_storage: 'granted'${
      ADS_ENABLED
        ? `,
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted'`
        : ''
    }
  });
  gtag('js', new Date());
  gtag('config', '${GA_ID}', { cookie_expires: ${COOKIE_MAX_AGE_SECONDS} });${
    GOOGLE_ADS_ID ? `\n  gtag('config', '${GOOGLE_ADS_ID}');` : ''
  }
`;

// Pixel Meta (code officiel), chargé seulement après accord : PageView à l'arrivée, `Lead` après
// une demande envoyée (lib/gtag.ts).
const META_PIXEL = `
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('consent', 'grant');
  fbq('init', '${META_PIXEL_ID}');
  fbq('track', 'PageView');
`;

/** PageView Meta à chaque changement de page côté client (la première est envoyée au chargement). */
function useMetaPageViews(active: boolean) {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (active) window.fbq?.('track', 'PageView');
  }, [pathname, active]);
}

/**
 * Bandeau de consentement : Google Analytics, et la publicité (Google Ads, Meta) quand leurs
 * identifiants sont renseignés (lib/consent.ts), ne sont chargés qu'après un « Accepter ».
 * Le choix est mémorisé dans le navigateur et se modifie depuis la politique de confidentialité.
 */
export function CookieConsent() {
  const { lang } = useI18n();
  const t = copy[lang];
  const [choice, setChoice] = useState<Choice | null>(null);
  useMetaPageViews(choice === 'granted' && META_PIXEL_ID !== '');

  useEffect(() => {
    setChoice(readConsentChoice());
    const reset = () => {
      writeChoice(null);
      disableTracking();
      document.documentElement.removeAttribute(CHOSEN_ATTR);
      setChoice(null);
    };
    window.addEventListener(RESET_EVENT, reset);
    return () => window.removeEventListener(RESET_EVENT, reset);
  }, []);

  const decide = (next: Choice) => {
    writeChoice(next);
    if (next === 'denied') disableTracking();
    else enableTracking();
    setChoice(next);
  };

  return (
    <>
      {choice === 'granted' && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="google-tag-gtag" strategy="afterInteractive">
            {GOOGLE_TAG}
          </Script>
          {META_PIXEL_ID && (
            <Script id="meta-pixel" strategy="afterInteractive">
              {META_PIXEL}
            </Script>
          )}
        </>
      )}

      <script dangerouslySetInnerHTML={{ __html: HIDE_IF_CHOSEN }} />

      {choice === null && (
        <div
          role="region"
          aria-label={t.label}
          className="[[data-cookie-choice]_&]:hidden fixed inset-x-2 bottom-2 z-50 mx-auto flex max-w-2xl flex-col gap-2.5 rounded-xl border border-border-strong bg-bg-elevated px-3.5 py-3 shadow-2xl sm:inset-x-4 sm:bottom-4 sm:flex-row sm:items-center sm:gap-6 sm:rounded-2xl sm:p-5"
        >
          <p className="font-sans text-sm leading-snug text-text-secondary sm:leading-relaxed">
            {t.text}{' '}
            <Link
              href={`/${lang}/confidentialite`}
              className="text-green-primary underline-offset-4 hover:underline"
            >
              {t.more}
            </Link>
          </p>
          <div className="flex shrink-0 gap-2 sm:gap-3">
            <Button variant="secondary" size="sm" className="flex-1 sm:flex-none" onClick={() => decide('denied')}>
              {t.refuse}
            </Button>
            {/* Même aspect pour les deux boutons : refuser doit être aussi simple qu'accepter. */}
            <Button variant="secondary" size="sm" className="flex-1 sm:flex-none" onClick={() => decide('granted')}>
              {t.accept}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

/** Rouvre le bandeau pour changer d'avis (politique de confidentialité et pied de page). */
export function ManageCookiesButton({ variant = 'inline' }: { variant?: 'inline' | 'footer' }) {
  const { lang } = useI18n();
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(RESET_EVENT))}
      className={
        variant === 'footer'
          ? 'font-sans text-sm text-text-secondary transition-colors hover:text-green-primary'
          : 'text-green-primary underline-offset-4 hover:underline'
      }
    >
      {variant === 'footer' ? copy[lang].manageFooter : copy[lang].manage}
    </button>
  );
}
