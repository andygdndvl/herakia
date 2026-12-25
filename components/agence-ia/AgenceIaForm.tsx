'use client';

import { useState, type FormEvent } from 'react';
import { Check, Send } from 'lucide-react';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { Button } from '@/components/ui/Button';
import { PhoneFormField } from '@/components/home/PhoneFormField';
import { trackLead } from '@/lib/gtag';
import { AGENCE_IA_NEED } from '@/lib/agenceIa';
import { readAdParams } from '@/lib/adParams';
import { hasAdConsent } from '@/lib/consent';

/**
 * Formulaire court de la page d'annonces /fr/agence-ia. Même point d'envoi que le formulaire de
 * contact (/api/contact : base + e-mail), avec l'offre `agence-ia-diagnostic`, pour laquelle ni
 * l'entreprise ni le message ne sont exigés. La provenance (utm_*, et identifiants de clic après
 * accord aux cookies publicitaires) part avec.
 */

export const AGENCE_IA_FIRST_FIELD = 'agence-name';

type Champ = 'name' | 'email' | 'phone' | 'task';
type Valeurs = Record<Champ, string>;
type Erreurs = Partial<Record<Champ, string>>;

const VIDE: Valeurs = { name: '', email: '', phone: '', task: '' };

function valider(v: Valeurs): Erreurs {
  const e: Erreurs = {};
  if (!v.name.trim()) e.name = 'Indiquez votre nom.';
  if (!v.email.trim()) e.email = 'Indiquez votre e-mail.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'E-mail invalide.';
  if (!v.phone) e.phone = 'Indiquez votre téléphone.';
  else if (!isValidPhoneNumber(v.phone)) e.phone = 'Numéro de téléphone invalide.';
  return e;
}

const inputClass = (err?: string) =>
  `w-full rounded-xl border bg-bg-elevated px-4 py-3 font-sans text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 ${
    err
      ? 'border-red-500/50 focus:border-red-500/80 focus:ring-red-500/20'
      : 'border-border-subtle focus:border-green-primary/50 focus:ring-green-primary/20'
  }`;

// Libellés et aides en 14 px, éclaircis (contraste mesuré ≥ 4,5:1 sur la carte).
const labelClass = 'mb-2 block font-mono text-sm uppercase tracking-wider text-text-primary/85';
const hintClass = 'font-sans text-sm normal-case tracking-normal text-text-primary/75';

function ChampTexte({
  id,
  label,
  type = 'text',
  autoComplete,
  placeholder,
  optional,
  value,
  error,
  onChange,
}: {
  id: Champ;
  label: string;
  type?: string;
  autoComplete?: string;
  placeholder: string;
  optional?: boolean;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const htmlId = `agence-${id}`;
  return (
    <div>
      <label htmlFor={htmlId} className={labelClass}>
        {label}
        {optional && <span className={hintClass}> · facultatif</span>}
      </label>
      <input
        id={htmlId}
        name={id}
        type={type}
        required={!optional}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${htmlId}-err` : undefined}
        className={inputClass(error)}
      />
      {error && (
        <p id={`${htmlId}-err`} className="mt-2 font-sans text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export function AgenceIaForm() {
  const [values, setValues] = useState<Valeurs>(VIDE);
  const [errors, setErrors] = useState<Erreurs>({});
  const [tried, setTried] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const set = (champ: Champ) => (value: string) => {
    const next = { ...values, [champ]: value };
    setValues(next);
    if (tried) setErrors(valider(next));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    const errs = valider(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const premier = (['name', 'email', 'phone'] as const).find((c) => errs[c]);
      if (premier) document.getElementById(`agence-${premier}`)?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone,
          company: '',
          need: AGENCE_IA_NEED,
          message: values.task.trim() ? `Tâche qui prend le plus de temps : ${values.task.trim()}` : '',
          lang: 'fr',
          // Identifiants de clic publicitaire seulement après accord aux cookies publicitaires.
          tracking: readAdParams(hasAdConsent()),
          adConsent: hasAdConsent(),
          website: honeypot,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? 'Une erreur est survenue.');
      }
      setSent(true);
      trackLead({ form_id: 'agence-ia' });
    } catch (err) {
      setSubmitError(
        `${err instanceof Error ? err.message : 'Une erreur est survenue.'} Si le problème persiste, écrivez à contact@herakia.com.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div role="status" className="glass-card rounded-3xl p-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-subtle">
          <Check className="h-6 w-6 text-green-primary" aria-hidden="true" />
        </span>
        <p className="mt-5 font-display text-2xl font-semibold text-text-primary">Merci, c’est bien reçu.</p>
        <p className="mt-3 font-sans leading-relaxed text-text-secondary">
          Nous vous appelons sous 24 h ouvrées pour fixer le créneau.
        </p>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-label="Réserver mon diagnostic offert"
      className="glass-card relative space-y-4 rounded-3xl p-5 sm:p-8"
    >
      <ChampTexte
        id="name"
        label="Votre nom"
        autoComplete="name"
        placeholder="Jeanne Dupont"
        value={values.name}
        error={errors.name}
        onChange={set('name')}
      />
      <ChampTexte
        id="email"
        label="E-mail professionnel"
        type="email"
        autoComplete="email"
        placeholder="jeanne@entreprise.com"
        value={values.email}
        error={errors.email}
        onChange={set('email')}
      />
      <PhoneFormField
        id="agence-phone"
        label="Téléphone"
        hint="Pour fixer le créneau"
        labelClassName={labelClass.replace('block', 'flex flex-wrap items-baseline gap-x-2')}
        hintClassName={hintClass}
        value={values.phone}
        error={errors.phone}
        touched={tried}
        icon={null}
        placeholder="06 12 34 56 78"
        onChange={(v) => set('phone')(v ?? '')}
        onBlur={() => undefined}
      />
      <ChampTexte
        id="task"
        label="Quelle tâche vous prend le plus de temps ?"
        optional
        placeholder="Ex. : relancer les devis, saisir les commandes"
        value={values.task}
        onChange={set('task')}
      />

      {/* Piège anti-spam : invisible pour les visiteurs, rempli par les robots. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="agence-website">Site web</label>
        <input
          id="agence-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {submitError && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 font-sans text-sm text-red-400">
          {submitError}
        </p>
      )}

      <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full !px-5 !text-base sm:!text-lg">
        {submitting ? 'Envoi en cours…' : 'Réserver mon diagnostic offert'}
        {!submitting && <Send className="h-5 w-5 shrink-0" aria-hidden="true" />}
      </Button>
      <p className="font-sans text-sm leading-relaxed text-text-primary/75">
        Vos informations servent à traiter votre demande et à vous recontacter.{' '}
        <a href="/fr/confidentialite" className="underline underline-offset-2 hover:text-text-primary">
          Politique de confidentialité
        </a>
        .
      </p>
    </form>
  );
}
