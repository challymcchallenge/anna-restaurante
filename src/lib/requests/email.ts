import type { Payload } from 'payload'

import type { Subject } from '@/lib/site/requests'

/**
 * Emailul unei cereri primite (F5, sesiunea 2; ADR-009, D-15, D-51, G6-3).
 *
 * Fiecare cerere se salvează întâi în „Cereri primite”, apoi pleacă pe email la destinatarii
 * subiectului din Setări → Cereri și emailuri, cu copia de acolo. „Răspunde” duce la vizitator.
 * Expeditorul e adresa din `EMAIL_FROM`, cu numele restaurantului (pe tenant, ADR-002).
 * La sesizări, fotografia bonului merge ca atașament; pe server nu se păstrează (G6-3).
 * Textul e în română: îl citește personalul, nu vizitatorul.
 */

export type RequestEmailInput = {
  tenantName: string
  subject: Subject
  /** Numele subiectului, în română (eticheta din panou). */
  subjectLabel: string
  recipients: string[]
  cc?: string[] | null
  /** Adresa din `EMAIL_FROM`; fără ea, adaptorul folosește implicitul lui. */
  fromAddress?: string | null
  /** Adresa site-ului (de exemplu `https://www.davittoria.ro`), pentru linkul din panou. */
  origin?: string | null
  submission: {
    id: number | string
    name?: string | null
    phone: string
    email: string
    message?: string | null
    details?: Record<string, string | number | null | undefined> | null
    consentAt?: string | null
    createdAt?: string | null
  }
  /** Numele din panou pentru legături (salon, tip de cameră, motiv). */
  names: {
    salons: Record<number, string>
    roomTypes: Record<number, string>
    reasons: Record<number, { reason: string; explanation?: string | null }>
  }
  attachment?: { filename: string; content: Buffer } | null
}

export type RequestEmail = {
  to: string[]
  cc?: string[]
  replyTo: string
  from?: { name: string; address: string }
  subject: string
  html: string
  text: string
  /** Conținutul în base64: adaptorul Resend trimite JSON, nu Buffer. */
  attachments?: { filename: string; content: string }[]
}

/** Fotografia bonului: cel mult 4 MB (corpul cererii pe Vercel are limita de 4,5 MB). */
export const RECEIPT_MAX_BYTES = 4 * 1024 * 1024
const RECEIPT_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif|gif|avif)$/i

/** „[Subiect] de pe site-ul [Nume restaurant]” (D-15). */
export function requestEmailSubject(subjectLabel: string, tenantName: string): string {
  return `${subjectLabel} de pe site-ul ${tenantName}`
}

/**
 * Fișierul ales la sesizare: `null` = nu s-a trimis nimic; `{ ok: true }` = imagine sub limită;
 * altfel cheia mesajului de validare (`formErrors`).
 */
export function validateReceipt(
  file: { size: number; type: string; name: string } | null | undefined,
): { ok: true } | { error: 'receiptType' | 'receiptSize' } | null {
  if (!file || !file.size) return null
  const image = file.type ? file.type.toLowerCase().startsWith('image/') : RECEIPT_EXTENSIONS.test(file.name)
  if (!image) return { error: 'receiptType' }
  if (file.size > RECEIPT_MAX_BYTES) return { error: 'receiptSize' }
  return { ok: true }
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const dayRo = (iso: string) =>
  new Intl.DateTimeFormat('ro-RO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso))

const momentRo = (iso: string) =>
  new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Bucharest' }).format(new Date(iso))

const isIsoDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)

type Row = [label: string, value: string]

/** Rândurile cu detaliile subiectului, în ordinea câmpurilor din formular. */
function detailRows(input: RequestEmailInput): Row[] {
  const d = input.submission.details ?? {}
  const n = input.names
  const rows: Row[] = []
  const put = (label: string, value: unknown) => {
    if (value === null || value === undefined || value === '') return
    rows.push([label, isIsoDate(value) ? dayRo(value) : String(value)])
  }
  switch (input.subject) {
    case 'privateEvent':
      put('Tip de eveniment', d.eventType)
      put('Data evenimentului', d.eventDate)
      put('Invitați', d.guests)
      put('Salon', typeof d.salon === 'number' ? n.salons[d.salon] ?? `#${d.salon}` : d.salon)
      break
    case 'pizzaCourse':
      put('Copii', d.children)
      put('Vârste', d.ages)
      put('Data dorită', d.preferredDate)
      break
    case 'accommodation':
      put('Sosire', d.checkIn)
      put('Plecare', d.checkOut)
      put('Adulți', d.adults)
      put('Copii', d.kids)
      put('Tip de cameră', typeof d.roomType === 'number' ? n.roomTypes[d.roomType] ?? `#${d.roomType}` : d.roomType)
      break
    case 'complaint': {
      put('Data vizitei', d.visitDate)
      const reason = typeof d.reason === 'number' ? n.reasons[d.reason] : undefined
      put('Motiv', reason ? `${reason.reason}${reason.explanation ? ` (${reason.explanation})` : ''}` : d.reason)
      put('Ospătar', d.waiter)
      break
    }
    default:
      break
  }
  return rows
}

export function buildRequestEmail(input: RequestEmailInput): RequestEmail {
  const s = input.submission
  const host = input.origin ? input.origin.replace(/^https?:\/\//, '') : null
  const panelUrl = input.origin ? `${input.origin}/admin/collections/submissions/${s.id}` : null
  const subject = requestEmailSubject(input.subjectLabel, input.tenantName)

  const rows: Row[] = [
    ['Subiect', input.subjectLabel],
    ['Nume', s.name?.trim() || '—'],
    ['Telefon', s.phone],
    ['Email', s.email],
    ...detailRows(input),
  ]
  if (s.createdAt) rows.push(['Primită', momentRo(s.createdAt)])
  if (s.consentAt) rows.push(['Acord pentru prelucrarea datelor', `da, ${momentRo(s.consentAt)}`])
  const message = s.message?.trim() || ''
  const messageLabel = input.subject === 'complaint' ? 'Ce s-a întâmplat' : input.subject === 'question' ? 'Întrebarea' : 'Mesaj'
  const attachment = input.attachment ? `Fotografia bonului: ${input.attachment.filename} (atașată acestui email; nu se păstrează pe site)` : ''

  const text = [
    `Cerere nouă de pe site-ul ${input.tenantName}${host ? ` (${host})` : ''}`,
    '',
    ...rows.map(([l, v]) => `${l}: ${v}`),
    ...(message ? ['', `${messageLabel}:`, message] : []),
    ...(attachment ? ['', attachment] : []),
    '',
    `Răspunde la acest email: răspunsul ajunge la ${s.email}.`,
    ...(panelUrl ? [`Cererea în panou: ${panelUrl}`] : []),
  ].join('\n')

  const td = 'padding:6px 10px;border-bottom:1px solid #e8e2d6;vertical-align:top;font:14px/1.45 Arial,Helvetica,sans-serif'
  const html = [
    '<!DOCTYPE html><html lang="ro"><body style="margin:0;padding:24px;background:#f6f2ea;color:#2a2420">',
    '<div style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #e8e2d6;border-radius:8px;padding:24px">',
    `<p style="margin:0 0 4px;font:12px/1.4 Arial,Helvetica,sans-serif;color:#7a6c5d;text-transform:uppercase;letter-spacing:.08em">${esc(input.tenantName)}${host ? ` · ${esc(host)}` : ''}</p>`,
    `<h1 style="margin:0 0 16px;font:22px/1.3 Georgia,'Times New Roman',serif">Cerere nouă: ${esc(input.subjectLabel)}</h1>`,
    '<table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse">',
    ...rows.map(([l, v]) => {
      const value =
        l === 'Telefon'
          ? `<a href="tel:${esc(v.replace(/[^+\d]/g, ''))}" style="color:#2a2420">${esc(v)}</a>`
          : l === 'Email'
            ? `<a href="mailto:${esc(v)}" style="color:#2a2420">${esc(v)}</a>`
            : esc(v)
      return `<tr><th scope="row" align="left" style="${td};color:#7a6c5d;font-weight:600;white-space:nowrap">${esc(l)}</th><td style="${td}">${value}</td></tr>`
    }),
    '</table>',
    ...(message
      ? [
          `<p style="margin:16px 0 4px;font:600 14px/1.4 Arial,Helvetica,sans-serif;color:#7a6c5d">${esc(messageLabel)}</p>`,
          `<p style="margin:0;white-space:pre-wrap;font:15px/1.5 Arial,Helvetica,sans-serif">${esc(message)}</p>`,
        ]
      : []),
    ...(attachment ? [`<p style="margin:16px 0 0;font:14px/1.45 Arial,Helvetica,sans-serif">📎 ${esc(attachment)}</p>`] : []),
    `<p style="margin:24px 0 0;font:13px/1.5 Arial,Helvetica,sans-serif;color:#7a6c5d">Răspunde la acest email: răspunsul ajunge la ${esc(s.email)}.${
      panelUrl ? ` Cererea în panou: <a href="${esc(panelUrl)}" style="color:#7a6c5d">${esc(panelUrl)}</a>` : ''
    }</p>`,
    '</div></body></html>',
  ].join('\n')

  const cc = (input.cc ?? []).filter(Boolean)
  return {
    to: input.recipients.filter(Boolean),
    ...(cc.length ? { cc } : {}),
    replyTo: s.email,
    ...(input.fromAddress ? { from: { name: input.tenantName, address: input.fromAddress } } : {}),
    subject,
    html,
    text,
    ...(input.attachment
      ? { attachments: [{ filename: input.attachment.filename, content: input.attachment.content.toString('base64') }] }
      : {}),
  }
}

const SEND_TIMEOUT_MS = 15_000

/**
 * Trimite emailul și notează rezultatul pe cerere („Email trimis” sau „Eroare la trimitere”).
 * Nu aruncă: cererea e deja salvată, iar vizitatorul primește confirmarea oricum.
 */
export async function sendRequestEmail(
  payload: Payload,
  email: RequestEmail,
  submissionId: number | string,
): Promise<{ sent: true } | { sent: false; error: string }> {
  const mark = async (data: { emailSent: boolean; emailError: string | null }) => {
    try {
      await payload.update({ collection: 'submissions', id: submissionId, data, overrideAccess: true, depth: 0 })
    } catch (error) {
      payload.logger.error(`[cereri] starea emailului nu s-a salvat (#${submissionId}): ${(error as Error).message}`)
    }
  }
  const fail = async (error: string) => {
    payload.logger.error(`[cereri] emailul nu a plecat (#${submissionId}): ${error}`)
    await mark({ emailSent: false, emailError: error.slice(0, 300) })
    return { sent: false as const, error }
  }

  if (!email.to.length) return fail('Fără destinatari pentru acest subiect (Setări → Cereri și emailuri).')

  const consoleOnly = payload.email?.name === 'console'
  try {
    let timer: ReturnType<typeof setTimeout> | undefined
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`Fără răspuns de la serviciul de email în ${SEND_TIMEOUT_MS / 1000} s.`)), SEND_TIMEOUT_MS)
    })
    try {
      await Promise.race([payload.sendEmail(email), timeout])
    } finally {
      clearTimeout(timer)
    }
  } catch (error) {
    return fail((error as Error).message || String(error))
  }
  if (consoleOnly) return fail('RESEND_API_KEY lipsește: emailul s-a scris doar în jurnal, nu a fost trimis.')

  await mark({ emailSent: true, emailError: null })
  return { sent: true }
}
