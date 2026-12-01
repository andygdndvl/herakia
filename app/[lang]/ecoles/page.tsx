import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { EcolesLanding } from '@/components/ecoles/EcolesLanding';

const SITE = 'https://herakia.com';
const TITLE = 'Agents IA pour écoles privées en alternance et CFA';
const DESCRIPTION =
  'Herakia automatise les tâches répétitives des équipes admissions et alternance : suivi des candidatures, relances, contrats d’apprentissage, planning et relances d’entreprises d’accueil. Diagnostic offert.';

/**
 * Page de prospection pour les écoles privées en alternance et leurs CFA.
 * Rédigée en français seulement : la version anglaise renvoie vers /fr/ecoles.
 * Pas d'`openGraph` ici : le redéfinir ferait perdre l'image de partage héritée du layout.
 */
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/fr/ecoles' },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Service',
      '@id': `${SITE}/fr/ecoles#service`,
      name: TITLE,
      description: DESCRIPTION,
      url: `${SITE}/fr/ecoles`,
      serviceType: 'Automatisation et agents IA',
      provider: { '@id': `${SITE}/#organization` },
      areaServed: { '@type': 'Country', name: 'France' },
      audience: { '@type': 'Audience', audienceType: 'Écoles privées en alternance et CFA' },
      inLanguage: 'fr-FR',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE}/fr` },
        { '@type': 'ListItem', position: 2, name: 'Écoles', item: `${SITE}/fr/ecoles` },
      ],
    },
  ],
};

export default function EcolesPage({ params }: { params: { lang: string } }) {
  if (params.lang !== 'fr') permanentRedirect('/fr/ecoles');
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <EcolesLanding />
    </>
  );
}
