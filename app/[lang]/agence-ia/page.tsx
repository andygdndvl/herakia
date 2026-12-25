import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { AgenceIaLanding } from '@/components/agence-ia/AgenceIaLanding';

/**
 * Page d'arrivée des annonces (Google Ads, Meta). Français seulement : /en/agence-ia renvoie vers
 * /fr/agence-ia. Hors référencement (noindex) et absente du sitemap.
 */
export const metadata: Metadata = {
  title: 'Agence IA : des agents sur mesure, branchés sur vos outils',
  description:
    'Relances, réponses clients, ressaisie : on automatise les tâches qui prennent du temps à votre équipe. Diagnostic offert, 30 minutes.',
  alternates: { canonical: '/fr/agence-ia' },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function AgenceIaPage({ params }: { params: { lang: string } }) {
  if (params.lang !== 'fr') permanentRedirect('/fr/agence-ia');
  return <AgenceIaLanding />;
}
