'use client';

import {
  ArrowRight,
  BellRing,
  Building2,
  CalendarClock,
  FileSignature,
  FlaskConical,
  GraduationCap,
  Handshake,
  Inbox,
  Rocket,
  Search,
  ServerCog,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import Image from 'next/image';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { EcolesForm, ECOLES_FIRST_FIELD } from '@/components/ecoles/EcolesForm';
import { useReveal } from '@/lib/anim';
import { trackEvent } from '@/lib/gtag';

/**
 * Page /ecoles : écoles privées en alternance (commerce, management) et leurs CFA.
 * Page de prospection, envoyée en lien : elle n'est liée ni du menu ni du footer.
 * Référence : IPSSI, comme sur l'accueil (cas validé avec le client, aucun chiffre ajouté).
 */

const ANCRE_FORMULAIRE = '#diagnostic';


/* ─── 1. Hero (avec le formulaire) ───────────────────────────────────────── */

/** Remonte au formulaire puis place le curseur dans le premier champ, une fois le défilement fait. */
const versFormulaire = (location: string) => () => {
  trackEvent('cta_click', { page: 'ecoles', location });
  window.setTimeout(() => document.getElementById(ECOLES_FIRST_FIELD)?.focus({ preventScroll: true }), 600);
};

function Hero() {
  const ref = useReveal<HTMLDivElement>({ onLoad: true, delay: 100, stagger: 110 });
  return (
    <section className="relative overflow-hidden px-6 pb-20 pt-24 lg:px-8 lg:pb-28 lg:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-120px] h-[720px] w-[1000px] max-w-none -translate-x-1/2"
        style={{
          background:
            'radial-gradient(closest-side, rgb(var(--green-primary) / 0.18), rgb(var(--green-primary) / 0.04) 60%, transparent)',
        }}
      />
      <div
        ref={ref}
        className="relative mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[1fr_minmax(0,30rem)] lg:gap-16"
      >
        <div className="text-center lg:pt-6 lg:text-left">
          <p data-reveal className="eyebrow">
            Écoles privées en alternance · CFA
          </p>
          <h1 data-reveal className="h-display mt-6 text-[clamp(2.25rem,4.6vw,4rem)] lg:text-[clamp(2.75rem,3.7vw,3.5rem)]">
            Rendez <span className="text-green-primary">des <span className="whitespace-nowrap">dizaines d’heures</span></span> à vos équipes admissions et
            pédagogiques.
          </h1>
          <p
            data-reveal
            className="mx-auto mt-8 max-w-2xl font-sans text-lg leading-relaxed text-text-secondary text-balance md:text-xl lg:mx-0"
          >
            Relances de candidats, dossiers incomplets, contrats d’apprentissage, planning : nos agents IA prennent le
            répétitif. Vos équipes, elles, se consacrent aux candidats, aux apprenants et aux entreprises.
          </p>
          {/* Sur mobile, le formulaire est juste en dessous : le bouton y mène dès le premier écran. */}
          <div data-reveal className="mt-8 flex justify-center lg:hidden">
            <Button href={ANCRE_FORMULAIRE} variant="primary" size="lg" onClick={versFormulaire('hero')}>
              Réserver un diagnostic offert
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        </div>
        <div id="diagnostic" data-reveal className="scroll-mt-24" aria-labelledby="diagnostic-titre">
          <h2 id="diagnostic-titre" className="mb-4 font-mono text-sm uppercase tracking-wider text-green-primary">
            Diagnostic offert · 30 minutes
          </h2>
          <EcolesForm />
        </div>
      </div>
    </section>
  );
}

/* ─── 2. Le problème ─────────────────────────────────────────────────────── */

const TACHES = [
  {
    icon: Inbox,
    title: 'Le suivi des candidatures',
    text: 'Dossiers incomplets, pièces manquantes, statuts à mettre à jour à la main dans plusieurs outils.',
  },
  {
    icon: BellRing,
    title: 'Les relances d’admission',
    text: 'Candidats à rappeler après un salon, une JPO ou un entretien, souvent tard, parfois jamais.',
  },
  {
    icon: FileSignature,
    title: 'Les contrats d’apprentissage',
    text: 'Informations à collecter auprès de l’apprenti et de l’entreprise, CERFA à remplir, signatures à suivre.',
  },
  {
    icon: CalendarClock,
    title: 'Le planning',
    text: 'Rythmes d’alternance, disponibilités des intervenants, salles et modifications de dernière minute.',
  },
  {
    icon: Building2,
    title: 'Les relances d’entreprises',
    text: 'Entreprises d’accueil à relancer pour une signature, une pièce ou un candidat encore sans contrat.',
  },
];

function Probleme() {
  const ref = useReveal<HTMLDivElement>({ stagger: 80 });
  return (
    <section className="tier-1 relative px-6 py-28 lg:px-8" aria-labelledby="probleme-titre">
      <div ref={ref} className="mx-auto max-w-6xl">
        <span data-reveal className="eyebrow">
          Le constat
        </span>
        <h2 id="probleme-titre" data-reveal className="h-section mt-4 max-w-4xl">
          Des journées prises par des tâches qui se répètent.
        </h2>
        <p data-reveal className="mt-6 max-w-2xl font-sans text-lg leading-relaxed text-text-secondary">
          En période d’admissions et de signature des contrats, les mêmes gestes reviennent chaque jour, sur chaque
          campus.
        </p>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TACHES.map(({ icon: Icon, title, text }) => (
            <li key={title} data-reveal className="glass-card rounded-3xl p-7">
              <Icon className="h-6 w-6 text-green-primary" aria-hidden="true" />
              <h3 className="mt-5 font-display text-xl font-semibold text-text-primary">{title}</h3>
              <p className="mt-3 font-sans leading-relaxed text-text-secondary">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─── 3. Cas d'usage ─────────────────────────────────────────────────────── */

const CAS = [
  {
    icon: GraduationCap,
    title: 'Relancer chaque candidat au bon moment',
    situation:
      'Les candidats arrivent par le site, les salons et les journées portes ouvertes. Les relances dépendent de la disponibilité de l’équipe, et certains dossiers restent sans suite.',
    agent:
      'L’agent suit chaque candidature, repère les dossiers incomplets ou sans nouvelles, envoie la relance adaptée (e-mail ou SMS) et signale au chargé d’admission les candidats prêts pour un entretien.',
    benefice:
      'Aucun candidat oublié, et une équipe qui passe son temps sur les entretiens plutôt que sur les relances.',
  },
  {
    icon: FileSignature,
    title: 'Préparer les contrats d’apprentissage',
    situation:
      'Pour chaque contrat, il faut réunir les informations de l’apprenti et de l’entreprise d’accueil, remplir le CERFA, vérifier les pièces et suivre les signatures.',
    agent:
      'L’agent collecte les informations manquantes auprès de l’entreprise et de l’apprenti, pré-remplit les documents, vérifie qu’ils sont complets et relance les signataires en retard.',
    benefice:
      'Des dossiers complets plus tôt, moins d’allers-retours, et une vue claire des contrats en attente.',
  },
  {
    icon: Handshake,
    title: 'Suivre les entreprises d’accueil',
    situation:
      'Des candidats admis cherchent encore une entreprise, et les entreprises partenaires attendent des profils ou une réponse. Le suivi tient dans des tableurs et des boîtes mail.',
    agent:
      'L’agent tient la liste des candidats sans contrat, relance les entreprises qui n’ont pas répondu et prépare chaque semaine un point de suivi pour le responsable des relations entreprises.',
    benefice:
      'Un suivi régulier des entreprises sans charge supplémentaire, et des candidats accompagnés jusqu’à la signature.',
  },
];

function CasUsage() {
  const ref = useReveal<HTMLDivElement>({ stagger: 100 });
  return (
    <section className="relative px-6 py-28 lg:px-8" aria-labelledby="cas-titre">
      <div ref={ref} className="mx-auto max-w-6xl">
        <span data-reveal className="eyebrow">
          Cas d’usage
        </span>
        <h2 id="cas-titre" data-reveal className="h-section mt-4 max-w-4xl">
          Ce que l’agent prend en charge.
        </h2>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {CAS.map(({ icon: Icon, title, situation, agent, benefice }) => (
            <article key={title} data-reveal className="glass-card flex flex-col rounded-3xl p-8">
              <Icon className="h-6 w-6 text-green-primary" aria-hidden="true" />
              <h3 className="mt-5 font-display text-2xl font-semibold leading-tight text-text-primary">{title}</h3>
              <dl className="mt-6 space-y-5 font-sans leading-relaxed">
                <div>
                  <dt className="font-mono text-xs uppercase tracking-[0.14em] text-text-muted">Aujourd’hui</dt>
                  <dd className="mt-1.5 text-text-secondary">{situation}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase tracking-[0.14em] text-green-primary">
                    Ce que fait l’agent
                  </dt>
                  <dd className="mt-1.5 text-text-secondary">{agent}</dd>
                </div>
                <div className="border-t border-border-subtle pt-5">
                  <dt className="font-mono text-xs uppercase tracking-[0.14em] text-text-muted">Bénéfice attendu</dt>
                  <dd className="mt-1.5 text-text-primary">{benefice}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── 4. Comment ça se passe ─────────────────────────────────────────────── */

const ETAPES = [
  {
    icon: Search,
    title: 'Diagnostic offert',
    text: (
      <>
        Un échange avec vos équipes admissions et alternance pour repérer les tâches qui prennent le plus de temps et
        choisir celle par laquelle commencer. Il dure 30 minutes et n’engage à rien.
      </>
    ),
  },
  {
    icon: FlaskConical,
    title: 'Pilote sur un campus',
    text: 'L’agent est mis en place sur un seul campus et un seul processus, branché sur vos outils actuels. Vos équipes le testent en conditions réelles et ajustent ses règles avec nous.',
  },
  {
    icon: Rocket,
    title: 'Déploiement',
    text: 'Une fois le pilote validé par l’école, l’agent est étendu aux autres campus et à d’autres processus, au rythme que vous choisissez.',
  },
];

function Deroule() {
  const ref = useReveal<HTMLDivElement>({ stagger: 100 });
  return (
    <section className="tier-1 relative px-6 py-28 lg:px-8" aria-labelledby="deroule-titre">
      <div ref={ref} className="mx-auto max-w-6xl">
        <span data-reveal className="eyebrow">
          Méthode
        </span>
        <h2 id="deroule-titre" data-reveal className="h-section mt-4 max-w-4xl">
          Comment ça se passe.
        </h2>
        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {ETAPES.map(({ icon: Icon, title, text }, i) => (
            <li key={title} data-reveal className="relative border-l-2 border-green-primary/40 pl-6">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-green-primary">
                Étape {i + 1}
              </span>
              <h3 className="mt-3 flex items-center gap-3 font-display text-2xl font-semibold text-text-primary">
                <Icon className="h-5 w-5 shrink-0 text-green-primary" aria-hidden="true" />
                {title}
              </h3>
              <p className="mt-3 font-sans leading-relaxed text-text-secondary">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ─── 5. Rassurer ────────────────────────────────────────────────────────── */

const GARANTIES = [
  {
    icon: ServerCog,
    title: 'Vos données protégées',
    text: (
      <>
        Traitement conforme au RGPD, données hébergées dans l’Union européenne. Un accord de confidentialité est
        signé avant toute mission.
      </>
    ),
  },
  {
    icon: ShieldCheck,
    title: 'L’école garde la maîtrise',
    text: 'Vous décidez de ce que fait l’agent, de ce qu’il envoie et à qui. Rien ne part sans les règles que vous avez validées, et vous pouvez l’arrêter à tout moment.',
  },
  {
    icon: Users,
    title: 'Vos équipes restent au centre',
    text: 'L’agent ne remplace personne : il prend les tâches répétitives. Les entretiens, les décisions d’admission et la relation avec les entreprises restent à vos équipes.',
  },
  {
    icon: UserCheck,
    title: 'Un accompagnement humain',
    text: 'Un interlocuteur Herakia vous accompagne du diagnostic au déploiement, forme vos équipes et reste joignable ensuite.',
  },
];

function Garanties() {
  const ref = useReveal<HTMLDivElement>({ stagger: 80 });
  return (
    <section className="relative px-6 py-28 lg:px-8" aria-labelledby="garanties-titre">
      <div ref={ref} className="mx-auto max-w-6xl">
        <span data-reveal className="eyebrow">
          Vos garanties
        </span>
        <h2 id="garanties-titre" data-reveal className="h-section mt-4 max-w-4xl">
          Un outil au service de vos équipes.
        </h2>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2">
          {GARANTIES.map(({ icon: Icon, title, text }) => (
            <li key={title} data-reveal className="glass-card flex gap-5 rounded-3xl p-7">
              <Icon className="mt-1 h-6 w-6 shrink-0 text-green-primary" aria-hidden="true" />
              <div>
                <h3 className="font-display text-xl font-semibold text-text-primary">{title}</h3>
                <p className="mt-2 font-sans leading-relaxed text-text-secondary">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─── 6. Preuve ──────────────────────────────────────────────────────────── */

function Preuve() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section className="tier-1 relative px-6 py-24 lg:px-8" aria-labelledby="preuve-titre">
      <div ref={ref} className="mx-auto max-w-4xl">
        <div data-reveal className="glass-card rounded-3xl border-l-4 border-l-green-primary p-8 md:p-10">
          <span className="eyebrow">Référence</span>
          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
            <Image
              src="/logos/ipssi.png"
              alt="IPSSI"
              width={592}
              height={158}
              className="h-10 w-auto shrink-0 self-start object-contain opacity-90 brightness-0 invert sm:h-12 sm:self-center"
            />
            <h2 id="preuve-titre" className="font-display text-2xl font-semibold leading-tight text-text-primary md:text-3xl">
              Réalisé avec IPSSI, groupe de formation.
            </h2>
          </div>
          {/*
            Texte complet mis de côté, à remettre seulement si IPSSI le valide :
            « Herakia a conçu et déployé l’outil interne des équipes admissions et alternance d’IPSSI : suivi des
            candidats et des relances, envoi des conventions en signature électronique, préparation des contrats
            d’alternance et planning des intervenants. »
            « Résultat : des dizaines d’heures de saisie supprimées chaque semaine. »
          */}
          <p className="mt-6 font-sans text-lg leading-relaxed text-text-secondary">
            Herakia a conçu et déployé un outil interne pour ses équipes.
          </p>
          <p className="mt-4 font-sans text-sm text-text-secondary">
            Une présentation détaillée est possible lors du diagnostic.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─── 7. Rappel ─────────────────────────────────────────────────────────── */

function CtaFinal() {
  const ref = useReveal<HTMLDivElement>({ stagger: 100 });
  return (
    <section className="tier-2 relative overflow-hidden px-6 py-24 lg:px-8 lg:py-28" aria-labelledby="rappel-titre">
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-green-primary to-transparent"
        aria-hidden="true"
      />
      <div ref={ref} className="relative mx-auto max-w-3xl text-center">
        <span data-reveal className="eyebrow">
          Diagnostic offert
        </span>
        <h2 id="rappel-titre" data-reveal className="h-section mt-4">
          Parlons de vos admissions.
        </h2>
        <p data-reveal className="mt-6 font-sans text-lg leading-relaxed text-text-secondary">
          Laissez-nous vos coordonnées : nous revenons vers vous pour fixer un créneau et préparer le diagnostic avec
          vos équipes.
        </p>
        <div data-reveal className="mt-10 flex justify-center">
          <Button href={ANCRE_FORMULAIRE} variant="primary" size="lg" onClick={versFormulaire('final')}>
            Réserver un diagnostic offert
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
        <p data-reveal className="mt-8 font-sans text-text-secondary">
          Vous préférez écrire ?{' '}
          <a
            href="mailto:contact@herakia.com?subject=Diagnostic%20%C3%A9cole"
            className="text-green-primary underline underline-offset-4 hover:text-text-primary"
          >
            contact@herakia.com
          </a>
        </p>
      </div>
    </section>
  );
}

export function EcolesLanding() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Probleme />
        <CasUsage />
        <Deroule />
        <Garanties />
        <Preuve />
        <CtaFinal />
      </main>
      <Footer />
    </>
  );
}
