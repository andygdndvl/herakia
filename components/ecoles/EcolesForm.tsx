'use client';

import { useState, type FormEvent } from 'react';
import { Check, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { trackLead } from '@/lib/gtag';
import { ECOLES_NEED } from '@/lib/ecoles';

/**
 * Formulaire court de la page /ecoles. Il passe par le même point d'envoi que le formulaire de
 * contact du site (/api/contact : base + e-mail), avec l'offre `ecoles-diagnostic`, pour laquelle
 * le téléphone n'est pas demandé.
 */

type Champ = 'name' | 'school' | 'email' | 'campuses';
type Valeurs = Record<Champ, string>;

const VIDE: Valeurs = { name: '', school: '', email: '', campuses: '' };

const CHAMPS: { id: Champ; label: string; type: string; autoComplete?: string; placeholder: string }[] = [
  { id: 'name', label: 'Nom et prénom', type: 'text', autoComplete: 'name', placeholder: 'Jeanne Dupont' },
  { id: 'school', label: 'École', type: 'text', autoComplete: 'organization', placeholder: 'Nom de l’établissement' },
  { id: 'email', label: 'E-mail professionnel', type: 'email', autoComplete: 'email', placeholder: 'jeanne@ecole.fr' },
  { id: 'campuses', label: 'Nombre de campus', type: 'number', placeholder: '1' },
];

function valider(v: Valeurs): Partial<Record<Champ, string>> {
  const e: Partial<Record<Champ, string>> = {};
  if (!v.name.trim()) e.name = 'Indiquez votre nom.';
  if (!v.school.trim()) e.school = 'Indiquez le nom de votre école.';
  if (!v.email.trim()) e.email = 'Indiquez votre e-mail.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'E-mail invalide.';
  const n = Number(v.campuses);
  if (!v.campuses || !Number.isInteger(n) || n < 1) e.campuses = 'Indiquez un nombre de campus (1 ou plus).';
  return e;
}

/** Premier champ du formulaire, pour y placer le curseur depuis les boutons de la page. */
export const ECOLES_FIRST_FIELD = 'ecoles-name';

export function EcolesForm() {
  const [values, setValues] = useState<Valeurs>(VIDE);
  const [errors, setErrors] = useState<Partial<Record<Champ, string>>>({});
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = valider(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: '',
          company: values.school,
          need: ECOLES_NEED,
          message: `Demande de diagnostic depuis la page Écoles.\nNombre de campus : ${values.campuses}`,
          lang: 'fr',
          website: honeypot,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? 'Une erreur est survenue.');
      }
      setSent(true);
      trackLead({ form_id: 'ecoles', need: ECOLES_NEED });
    } catch (err) {
      setSubmitError(
        `${err instanceof Error ? err.message : 'Une erreur est survenue.'} Réessayez ou écrivez à contact@herakia.com.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div role="status" className="glass-card rounded-3xl p-8 md:p-10">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-subtle">
          <Check className="h-6 w-6 text-green-primary" aria-hidden="true" />
        </span>
        <h3 className="mt-6 font-display text-2xl font-semibold text-text-primary">Demande envoyée.</h3>
        <p className="mt-3 font-sans leading-relaxed text-text-secondary">
          Merci {values.name.split(/\s+/)[0]}, nous revenons vers vous sous 24 h ouvrées pour fixer le diagnostic.
        </p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="glass-card relative space-y-5 rounded-3xl p-8 md:p-10">
      {CHAMPS.map(({ id, label, type, autoComplete, placeholder }) => {
        const err = errors[id];
        return (
          <div key={id}>
            <label
              htmlFor={`ecoles-${id}`}
              className="mb-2 block font-mono text-xs uppercase tracking-widest text-text-secondary"
            >
              {label}
            </label>
            <input
              id={`ecoles-${id}`}
              name={id}
              type={type}
              required
              autoComplete={autoComplete}
              placeholder={placeholder}
              {...(type === 'number' ? { min: 1, step: 1, inputMode: 'numeric' as const } : {})}
              value={values[id]}
              onChange={(e) => setValues((v) => ({ ...v, [id]: e.target.value }))}
              aria-invalid={err ? true : undefined}
              aria-describedby={err ? `ecoles-${id}-err` : undefined}
              className={`w-full rounded-xl border bg-bg-elevated px-4 py-3 font-sans text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 ${
                err
                  ? 'border-red-500/50 focus:border-red-500/80 focus:ring-red-500/20'
                  : 'border-border-subtle focus:border-green-primary/50 focus:ring-green-primary/20'
              }`}
            />
            {err && (
              <p id={`ecoles-${id}-err`} className="mt-2 font-sans text-sm text-red-400">
                {err}
              </p>
            )}
          </div>
        );
      })}

      {/* Piège anti-spam : invisible pour les visiteurs, rempli par les robots. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="ecoles-website">Site web</label>
        <input
          id="ecoles-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {submitError && (
        <p role="alert" className="font-sans text-sm text-red-400">
          {submitError}
        </p>
      )}

      <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
        {submitting ? 'Envoi en cours…' : 'Réserver un diagnostic offert'}
        {!submitting && <Send className="h-5 w-5" aria-hidden="true" />}
      </Button>
      <p className="font-sans text-xs leading-relaxed text-text-muted">
        En envoyant ce formulaire, vous acceptez d’être recontacté par Herakia.{' '}
        <a href="/fr/confidentialite" className="underline underline-offset-2 hover:text-text-secondary">
          Politique de confidentialité
        </a>
      </p>
    </form>
  );
}
