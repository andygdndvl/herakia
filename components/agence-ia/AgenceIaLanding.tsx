'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock, FileSpreadsheet, MessageCircle, Search, FlaskConical, Rocket, ServerCog, Timer, Gift } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { ManageCookiesButton } from '@/components/layout/CookieConsent';
import { AgenceIaForm, AGENCE_IA_FIRST_FIELD } from '@/components/agence-ia/AgenceIaForm';
import { useReveal } from '@/lib/anim';

/**
 * Page /fr/agence-ia : page d'arrivée des annonces Google Ads et Meta. Ni menu ni lien vers le
 * reste du site, hormis les pages légales et la gestion des cookies ; hors référencement.
 * Le haut est serré pour que le début du formulaire tienne sur le premier écran d'un téléphone.
 */

const ANCRE_FORMULAIRE = 'diagnostic';

/* ─── En-tête : le logo seul, sans lien ──────────────────────────────────── */

function EnTete() {
  return (
    <header className="relative px-5 pt-4 sm:px-6 lg:px-8 lg:pt-8">
      <div className="mx-auto max-w-6xl">
        <Logo className="h-6 w-auto lg:h-8" />
      </div>
    </header>
  );
}

/* ─── Bloc 1 : accroche et formulaire ────────────────────────────────────── */

const REASSURANCE = [
  { icon: Gift, text: 'Diagnostic offert, 30 minutes' },
  { icon: Timer, text: 'Réponse sous 24 h ouvrées' },
  { icon: ServerCog, text: 'Hébergement en Europe' },
];

function Accroche() {
  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-5 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14" aria-labelledby="agence-titre">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-160px] h-[640px] w-[900px] max-w-none -translate-x-1/2"
        style={{
          background:
            'radial-gradient(closest-side, rgb(var(--green-primary) / 0.16), rgb(var(--green-primary) / 0.04) 60%, transparent)',
        }}
      />
      <div className="relative mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16">
        <div>
          <h1
            id="agence-titre"
            className="h-display text-[1.75rem] !leading-[1.1] sm:text-4xl lg:text-[3.4rem]"
          >
            Agence IA : des agents sur mesure, <span className="text-green-primary">branchés sur vos outils</span>
          </h1>
          <p className="mt-3 font-sans text-[0.95rem] leading-snug text-text-secondary sm:mt-5 sm:text-lg sm:leading-relaxed lg:text-xl">
            Relances, réponses clients, ressaisie : on automatise les tâches qui prennent du temps à votre équipe. On
            chiffre le gain avant que vous investissiez.
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 sm:mt-6 lg:flex-col lg:gap-3">
            {REASSURANCE.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-1.5 font-sans text-sm text-text-primary/80 lg:text-base">
                <Icon className="h-3.5 w-3.5 shrink-0 text-green-primary lg:h-4 lg:w-4" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div id={ANCRE_FORMULAIRE} className="scroll-mt-4">
          <AgenceIaForm />
        </div>
      </div>
    </section>
  );
}

/* ─── Bloc 2 : trois tâches ──────────────────────────────────────────────── */

const TACHES = [
  {
    icon: Clock,
    title: 'Relancer les devis.',
    text: 'Chaque devis sans réponse reçoit une relance, au bon moment.',
  },
  {
    icon: MessageCircle,
    title: 'Répondre aux clients.',
    text: 'Mails, messages et appels courants sont traités, même le soir.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Ne plus ressaisir.',
    text: 'Une commande reçue par mail arrive seule dans votre tableur et votre facturation.',
  },
];

function Taches() {
  const ref = useReveal<HTMLDivElement>({ stagger: 80 });
  return (
    <section className="tier-1 relative px-5 py-16 sm:px-6 lg:px-8 lg:py-24" aria-labelledby="taches-titre">
      <div ref={ref} className="mx-auto max-w-6xl">
        <span data-reveal className="eyebrow !text-sm">
          Ce qu’on automatise
        </span>
        <h2 id="taches-titre" data-reveal className="h-section mt-4 max-w-3xl">
          Trois tâches que vous n’aurez plus à faire.
        </h2>
        <ul className="mt-10 grid gap-4 md:grid-cols-3 lg:mt-14 lg:gap-5">
          {TACHES.map(({ icon: Icon, title, text }) => (
            <li key={title} data-reveal className="glass-card rounded-3xl p-6 lg:p-7">
              <Icon className="h-6 w-6 text-green-primary" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold text-text-primary">{title}</h3>
              <p className="mt-2 font-sans text-base leading-relaxed text-text-primary/80">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─── Bloc 3 : un chantier réel ──────────────────────────────────────────── */

function Chantier() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section className="relative px-5 py-11 sm:px-6 lg:px-8 lg:py-16" aria-labelledby="chantier-titre">
      <div ref={ref} className="mx-auto max-w-4xl">
        <div data-reveal className="glass-card rounded-3xl border-l-4 border-l-green-primary p-6 sm:p-8 md:p-10">
          <span className="eyebrow !text-sm">Un chantier réel</span>
          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
            <Image
              src="/logos/ipssi.png"
              alt="IPSSI"
              width={592}
              height={158}
              className="h-10 w-auto shrink-0 self-start object-contain opacity-90 brightness-0 invert sm:h-12 sm:self-center"
            />
            <div>
              <h2 id="chantier-titre" className="font-display text-2xl font-semibold leading-tight text-text-primary md:text-3xl">
                IPSSI, groupe de formation.
              </h2>
              <p className="mt-3 font-sans text-lg leading-relaxed text-text-primary/80">
                Données réunies au même endroit, plannings et contrats automatisés.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Bloc 4 : comment ça se passe ───────────────────────────────────────── */

const ETAPES = [
  { icon: Search, title: 'Diagnostic (30 min, offert).', text: 'Vous montrez ce qui vous prend du temps.' },
  { icon: FlaskConical, title: 'Prototype.', text: 'Vous voyez l’agent travailler sur un cas à vous.' },
  { icon: Rocket, title: 'Déploiement et suivi.', text: 'On le branche sur vos outils et on l’ajuste.' },
];

function Deroule() {
  const ref = useReveal<HTMLDivElement>({ stagger: 100 });
  return (
    <section className="tier-1 relative px-5 py-16 sm:px-6 lg:px-8 lg:py-24" aria-labelledby="deroule-titre">
      <div ref={ref} className="mx-auto max-w-6xl">
        <span data-reveal className="eyebrow !text-sm">
          Méthode
        </span>
        <h2 id="deroule-titre" data-reveal className="h-section mt-4 max-w-3xl">
          Comment ça se passe.
        </h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6 lg:mt-14">
          {ETAPES.map(({ icon: Icon, title, text }, i) => (
            <li key={title} data-reveal className="relative border-l-2 border-green-primary/40 pl-6">
              <span className="font-mono text-sm uppercase tracking-[0.12em] text-green-primary">Étape {i + 1}</span>
              <h3 className="mt-3 flex items-center gap-3 font-display text-xl font-semibold text-text-primary lg:text-2xl">
                <Icon className="h-5 w-5 shrink-0 text-green-primary" aria-hidden="true" />
                {title}
              </h3>
              <p className="mt-2 font-sans text-base leading-relaxed text-text-primary/80">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ─── Bloc 5 : rappel ────────────────────────────────────────────────────── */

function Rappel() {
  const ref = useReveal<HTMLDivElement>({ stagger: 100 });
  // Remonte au formulaire puis place le curseur dans le premier champ, une fois le défilement fait.
  const onClick = () => {
    window.setTimeout(() => document.getElementById(AGENCE_IA_FIRST_FIELD)?.focus({ preventScroll: true }), 600);
  };
  return (
    <section className="tier-2 relative overflow-hidden px-5 py-20 sm:px-6 lg:px-8 lg:py-28" aria-labelledby="rappel-titre">
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-green-primary to-transparent"
        aria-hidden="true"
      />
      <div ref={ref} className="relative mx-auto max-w-3xl text-center">
        <h2 id="rappel-titre" data-reveal className="h-section">
          Quelle tâche <span className="whitespace-nowrap">voulez‑vous</span> ne plus faire&nbsp;?
        </h2>
        <div data-reveal className="mt-10 flex justify-center">
          <Button href={`#${ANCRE_FORMULAIRE}`} variant="primary" size="lg" onClick={onClick} className="!px-6 sm:!px-8">
            Réserver mon diagnostic offert
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ─── Pied de page : pages légales et cookies seulement ──────────────────── */

function PiedDePage() {
  const lien = 'font-sans text-sm text-text-primary/80 transition-colors hover:text-green-primary';
  return (
    <footer className="border-t border-border-subtle bg-bg-secondary px-5 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-sm text-text-primary/75">© 2026 Herakia</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <Link href="/fr/mentions-legales" className={lien}>
              Mentions légales
            </Link>
          </li>
          <li>
            <Link href="/fr/confidentialite" className={lien}>
              Confidentialité
            </Link>
          </li>
          <li>
            <ManageCookiesButton variant="footer" />
          </li>
        </ul>
      </div>
    </footer>
  );
}

export function AgenceIaLanding() {
  return (
    <>
      <EnTete />
      <main>
        <Accroche />
        <Taches />
        <Chantier />
        <Deroule />
        <Rappel />
      </main>
      <PiedDePage />
    </>
  );
}
