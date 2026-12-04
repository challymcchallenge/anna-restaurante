'use server'

import { headers } from 'next/headers'
import { getPayload } from 'payload'

import config from '@/payload.config'
import { REQUEST_SUBJECTS } from '@/collections/AdminAreas'
import { parseFromAddress } from '@/lib/email'
import { buildRequestEmail, sendRequestEmail, validateReceipt } from '@/lib/requests/email'
import { validRequest, type FieldErrors, type FormValues } from '@/lib/site/contact'
import { getSite } from '@/lib/site/data'
import { ui, type Dict } from '@/lib/site/i18n'
import { isLocale } from '@/lib/locales'
import { todayIso } from '@/lib/site/format'
import type { Subject } from '@/lib/site/requests'
import { siteOrigin } from '@/lib/site/seo'

export type FormState = {
  status: 'idle' | 'error' | 'ok'
  /** Crește la fiecare trimitere, ca formularul să se refacă din valorile întoarse. */
  attempt: number
  errors?: FieldErrors
  values?: Record<string, string>
  subject?: Subject
  /** Ce a cerut vizitatorul, pentru confirmare (S-06c). */
  summary?: string[]
}

const SUBJECT_KEYS = REQUEST_SUBJECTS.map((s) => s.value) as Subject[]

/** Valorile formularului (cele cu același nume, de exemplu `adulti`, rămân liste). */
function read(form: FormData): FormValues {
  const out: FormValues = {}
  for (const key of new Set(form.keys())) {
    const all = form.getAll(key).filter((v): v is string => typeof v === 'string')
    out[key] = all.length > 1 ? all : (all[0] ?? '')
  }
  return out
}

/** Numele fișierului atașat, fără cale, cu extensia păstrată (G6-3). */
function receiptFilename(name: string): string {
  const base = name.split(/[\\/]/).pop()?.replace(/[^\p{L}\p{N}._-]+/gu, '_').slice(-80) || ''
  return base && base !== '_' ? base : 'bon.jpg'
}

/**
 * Trimiterea formularului de Contact sau de sesizări (F3 pasul 9, ADR-009): validare, salvare în
 * „Cereri primite”, apoi emailul către destinatarii subiectului (F5, sesiunea 2). Cererea rămâne în
 * panou chiar dacă emailul nu pleacă („Eroare la trimitere”); vizitatorul primește confirmarea oricum.
 * La sesizări, fotografia bonului merge doar ca atașament; pe server nu se păstrează (G6-3).
 */
export async function submitRequest(prev: FormState, form: FormData): Promise<FormState> {
  const attempt = (prev?.attempt ?? 0) + 1
  const values = read(form)
  const flat = Object.fromEntries(
    Object.entries(values).map(([k, v]) => [k, Array.isArray(v) ? v.join(',') : v]),
  ) as Record<string, string>

  // Capcană anti-spam: un câmp ascuns pe care oamenii nu-l văd și un timp minim de completare.
  const started = Number(flat.t || 0)
  if (flat.website || !started || Date.now() - started < 2500) {
    return { status: 'ok', attempt, summary: [] }
  }

  // F4: limba paginii vine din câmpul ascuns `limba`; mesajele și rezumatul sunt în limba ei.
  const L = ui(flat.limba)
  const site = await getSite((await headers()).get('host'), isLocale(flat.limba) ? flat.limba : undefined)
  if (!site) return { status: 'error', attempt, errors: { form: L.formErrors.unavailable }, values: flat }

  const payload = await getPayload({ config: await config })
  const requests = (site.settings?.requests ?? {}) as Record<string, { active?: boolean | null }>
  const reasons = await payload.find({
    collection: 'complaint-reasons',
    where: { and: [{ tenant: { equals: site.tenant.id } }, { active: { equals: true } }] },
    limit: 50,
    depth: 0,
  })

  const { errors, data } = validRequest(values, {
    today: todayIso(),
    activeSubjects: SUBJECT_KEYS.filter((k) => requests[k]?.active),
    salonIds: site.salons.map((s) => s.id),
    roomTypeIds: site.roomTypes.map((r) => r.id),
    reasonIds: reasons.docs.map((r) => r.id),
  }, L.formErrors)
  // G6-3: fotografia bonului, doar la sesizări; se verifică tipul și mărimea, nu se salvează nicăieri.
  const receiptEntry = form.get('bon')
  const receiptFile = data?.subject === 'complaint' && receiptEntry instanceof File && receiptEntry.size > 0 ? receiptEntry : null
  const receiptCheck = validateReceipt(receiptFile)
  if (receiptCheck && 'error' in receiptCheck) errors.bon = L.formErrors[receiptCheck.error]
  if (!data || Object.keys(errors).length) return { status: 'error', attempt, errors, values: flat }

  // Camerele din bara de cazare intră în mesaj, ca hotelul să le vadă pe toate.
  const rooms = flat.camereDetaliu?.trim()
  const message = [rooms, data.message].filter(Boolean).join('\n\n') || undefined
  const attachment = receiptFile
    ? { filename: receiptFilename(receiptFile.name), content: Buffer.from(await receiptFile.arrayBuffer()) }
    : null

  let saved: { id: number | string; createdAt?: string; consentAt?: string | null }
  try {
    saved = await payload.create({
      collection: 'submissions',
      overrideAccess: true,
      data: {
        tenant: site.tenant.id,
        subject: data.subject,
        status: 'new',
        name: data.name,
        phone: data.phone,
        email: data.email,
        message,
        details: data.details,
        consent: true,
        consentAt: new Date().toISOString(),
        emailSent: false,
        attachmentName: attachment ? `${attachment.filename} (${(attachment.content.length / 1024 / 1024).toFixed(1).replace('.', ',')} MB)` : undefined,
      } as never,
    })
  } catch (error) {
    payload.logger.error(`[contact] cererea nu s-a salvat: ${(error as Error).message}`)
    return {
      status: 'error',
      attempt,
      errors: { form: L.formErrors.failed },
      values: flat,
    }
  }

  // ADR-009: emailul pleacă după salvare, la destinatarii din panou. Rezultatul se notează pe cerere.
  const subjectSettings = (site.settings?.requests as Record<string, { recipients?: string[] | null; cc?: string[] | null }> | undefined)?.[data.subject]
  const email = buildRequestEmail({
    tenantName: site.tenant.name,
    subject: data.subject,
    subjectLabel: REQUEST_SUBJECTS.find((s) => s.value === data.subject)?.label ?? data.subject,
    recipients: subjectSettings?.recipients ?? [],
    cc: subjectSettings?.cc,
    fromAddress: parseFromAddress(process.env.EMAIL_FROM).address || null,
    origin: siteOrigin((await headers()).get('host')),
    submission: {
      id: saved.id,
      name: data.name,
      phone: data.phone,
      email: data.email,
      message,
      details: data.details,
      consentAt: saved.consentAt,
      createdAt: saved.createdAt,
    },
    names: {
      salons: Object.fromEntries(site.salons.map((s) => [s.id, s.name])),
      roomTypes: Object.fromEntries(site.roomTypes.map((r) => [r.id, r.name])),
      reasons: Object.fromEntries(reasons.docs.map((r) => [r.id, { reason: r.reason, explanation: r.explanation }])),
    },
    attachment,
  })
  await sendRequestEmail(payload, email, saved.id)

  const label = L.subjects[data.subject] ?? ''
  return { status: 'ok', attempt, subject: data.subject, summary: [label, ...summaryLines(data.details, site, L)] }
}

function summaryLines(
  details: Record<string, string | number | null>,
  site: NonNullable<Awaited<ReturnType<typeof getSite>>>,
  L: Dict,
) {
  const day = (iso: unknown) =>
    typeof iso === 'string'
      ? new Intl.DateTimeFormat(L.intl, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso))
      : null
  const lines: string[] = []
  if (details.eventDate) lines.push(day(details.eventDate) as string)
  if (details.guests) lines.push(L.summaryGuests(Number(details.guests)))
  if (details.salon) lines.push(site.salons.find((s) => s.id === details.salon)?.name ?? '')
  if (details.children) lines.push(L.summaryChildren(Number(details.children)))
  if (details.preferredDate) lines.push(day(details.preferredDate) as string)
  if (details.checkIn && details.checkOut) lines.push(`${day(details.checkIn)} – ${day(details.checkOut)}`)
  if (details.adults) lines.push(L.summaryAdults(Number(details.adults), Number(details.kids) || 0))
  if (details.visitDate) lines.push(day(details.visitDate) as string)
  return lines.filter(Boolean)
}
