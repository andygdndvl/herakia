import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isTiaOffer } from '@/lib/offreTia';
import { ECOLES_NEED } from '@/lib/ecoles';
import { AGENCE_IA_NEED } from '@/lib/agenceIa';
import { formatAdParams, sanitizeAdParams } from '@/lib/adParams';

interface ContactPayload {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  need?: string;
  message?: string;
  /** Langue du site au moment de l'envoi, pour l'accusé de réception. Français par défaut. */
  lang?: string;
  /** Paramètres de provenance (utm_*, et gclid, gbraid, wbraid, fbclid si accord publicitaire). */
  tracking?: unknown;
  /** Le visiteur a accepté les cookies publicitaires : sans cela, les identifiants de clic sont écartés. */
  adConsent?: boolean;
  // Honeypot anti-spam : doit toujours rester vide (rempli uniquement par les bots).
  website?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  // Piège anti-spam : si le champ caché est rempli, on fait comme si tout allait bien.
  if (body.website && body.website.trim() !== '') {
    return NextResponse.json({ ok: true });
  }

  const name = (body.name ?? '').trim();
  const email = (body.email ?? '').trim();
  const phone = (body.phone ?? '').trim();
  const company = (body.company ?? '').trim();
  const need = (body.need ?? '').trim();
  const message = (body.message ?? '').trim();
  const tracking = sanitizeAdParams(body.tracking, body.adConsent === true);

  // Le message est facultatif pour la liste d'attente Tia (lib/offreTia.ts) et pour le formulaire
  // court de la page d'annonces /fr/agence-ia. Le formulaire court de la page /ecoles ne demande
  // pas de téléphone.
  const phoneOptional = need === ECOLES_NEED;
  const messageOptional = isTiaOffer(need) || need === AGENCE_IA_NEED;
  if (!name || !email || (!phone && !phoneOptional) || !need || (!message && !messageOptional)) {
    return NextResponse.json(
      { error: 'Nom, email, téléphone, service et message sont requis.' },
      { status: 400 },
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Email invalide.' }, { status: 400 });
  }
  if (message.length > 5000) {
    return NextResponse.json({ error: 'Message trop long.' }, { status: 400 });
  }

  // La provenance est enregistrée à la suite du message (pas de colonne dédiée en base).
  const trackingText = formatAdParams(tracking);
  const storedMessage = trackingText
    ? `${message}${message ? '\n\n' : ''}— Provenance —\n${trackingText}`
    : message;

  // Deux voies indépendantes : la base (consultable dans l'admin) et l'e-mail. La demande est
  // reçue si l'une des deux aboutit : une base en pause (offre gratuite Supabase) ne doit plus
  // faire perdre de demande, comme entre fin août et le 15 octobre 2026.
  let submissionId: string | null = null;
  try {
    const submission = await prisma.contactSubmission.create({
      data: { name, email, phone, company: company || null, need, message: storedMessage },
    });
    submissionId = submission.id;
  } catch (err) {
    console.error('[contact] Échec écriture DB :', err);
  }

  const emailSent = await sendEmail({ name, email, phone, company, need, message, trackingText });

  // Accusé de réception au prospect, seulement si la demande nous est bien parvenue.
  if (submissionId || emailSent) {
    await sendConfirmation(email, name, body.lang === 'en' ? 'en' : 'fr');
  }

  if (!submissionId && !emailSent) {
    return NextResponse.json(
      { error: 'Une erreur est survenue. Réessayez.' },
      { status: 500 },
    );
  }

  if (submissionId && emailSent) {
    try {
      await prisma.contactSubmission.update({
        where: { id: submissionId },
        data: { emailSent: true },
      });
    } catch (err) {
      console.error('[contact] Échec mise à jour emailSent :', err);
    }
  }

  return NextResponse.json({ ok: true });
}

/** Envoie la demande par e-mail via Resend. Renvoie `true` seulement si Resend l'a acceptée. */
async function sendEmail(c: {
  name: string;
  email: string;
  phone: string;
  company: string;
  need: string;
  message: string;
  trackingText: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL || 'contact@herakia.com';
  // Doit être un expéditeur sur un domaine vérifié chez Resend.
  // Avant vérification du domaine herakia.com, utiliser 'onboarding@resend.dev'.
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Herakia <onboarding@resend.dev>';

  if (!apiKey) {
    console.error('[contact] RESEND_API_KEY manquante — email non envoyé.');
    return false;
  }

  const html = `
    <h2>Nouveau message — formulaire Herakia</h2>
    <p><strong>Nom :</strong> ${escapeHtml(c.name)}</p>
    <p><strong>Email :</strong> ${escapeHtml(c.email)}</p>
    <p><strong>Téléphone :</strong> ${escapeHtml(c.phone)}</p>
    <p><strong>Entreprise :</strong> ${c.company ? escapeHtml(c.company) : '—'}</p>
    <p><strong>Offre souhaitée :</strong> ${escapeHtml(c.need)}</p>
    <p><strong>Message :</strong></p>
    <p style="white-space:pre-wrap">${escapeHtml(c.message || '(pas de message)')}</p>
    ${c.trackingText ? `<p><strong>Provenance :</strong></p><p style="white-space:pre-wrap">${escapeHtml(c.trackingText)}</p>` : ''}
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: c.email,
        subject: `Contact Herakia — ${c.name}${c.company ? ` (${c.company})` : ''}`,
        html,
      }),
    });
    if (res.ok) return true;
    console.error('[contact] Échec Resend :', res.status, await res.text());
  } catch (err) {
    console.error('[contact] Erreur réseau Resend :', err);
  }
  return false;
}

const CONFIRMATION = {
  fr: {
    subject: 'Nous avons bien reçu votre demande — Herakia',
    html: (firstName: string) => `
      <p>Bonjour ${firstName},</p>
      <p>Merci pour votre message : nous l'avons bien reçu.</p>
      <p>Nous revenons vers vous <strong>sous 24 h ouvrées</strong> avec un premier diagnostic et une proposition de créneau pour en parler.</p>
      <p>Si vous voulez ajouter une précision d'ici là, répondez simplement à cet e-mail.</p>
      <p>À très vite,<br>L'équipe Herakia</p>
    `,
  },
  en: {
    subject: 'We received your request — Herakia',
    html: (firstName: string) => `
      <p>Hello ${firstName},</p>
      <p>Thank you for your message: we have received it.</p>
      <p>We will get back to you <strong>within 24 business hours</strong> with an initial assessment and a time slot to discuss it.</p>
      <p>If you would like to add anything in the meantime, simply reply to this email.</p>
      <p>Talk soon,<br>The Herakia team</p>
    `,
  },
} as const;

/**
 * Accusé de réception envoyé au prospect. Il ne part que si `CONTACT_CONFIRM_FROM` est défini :
 * l'expéditeur doit être une adresse @herakia.com, domaine à vérifier chez Resend au préalable.
 * Un échec ici ne remet jamais en cause la demande, déjà reçue.
 */
async function sendConfirmation(to: string, name: string, lang: 'fr' | 'en'): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.CONTACT_CONFIRM_FROM;
  if (!apiKey || !fromEmail) return;

  const t = CONFIRMATION[lang];
  const firstName = escapeHtml(name.split(/\s+/)[0]);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        reply_to: process.env.CONTACT_TO_EMAIL || 'contact@herakia.com',
        subject: t.subject,
        html: t.html(firstName),
      }),
    });
    if (!res.ok) console.error('[contact] Échec accusé de réception :', res.status, await res.text());
  } catch (err) {
    console.error('[contact] Erreur réseau accusé de réception :', err);
  }
}
