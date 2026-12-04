// @vitest-environment node
import type { Payload } from 'payload'
import { getPayload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { Submissions } from '@/collections/AdminAreas'
import { CLIENT_DICTS } from '@/lib/site/i18n/client'
import { DICTS } from '@/lib/site/i18n'
import {
  RECEIPT_MAX_BYTES,
  buildRequestEmail,
  requestEmailSubject,
  sendRequestEmail,
  validateReceipt,
  type RequestEmailInput,
} from '@/lib/requests/email'

/**
 * F5, sesiunea 2 (ADR-009, D-15, D-51, G6-3): fiecare cerere salvată pleacă pe email la destinatarii
 * subiectului, cu copia din panou, cu „Răspunde” către vizitator; la sesizări, fotografia bonului
 * merge ca atașament, fără păstrare pe server. Doar pe baza locală (tests/helpers/env.ts).
 */

let payload: Payload
let tenantId: number
const created: number[] = []

const base: RequestEmailInput = {
  tenantName: 'Trattoria da Vittoria',
  subject: 'privateEvent',
  subjectLabel: 'Eveniment privat',
  recipients: ['rezervari@annaevents.ro', 'manager@exemplu.ro'],
  cc: ['copie@exemplu.ro'],
  fromAddress: 'rezervari@davittoria.ro',
  origin: 'https://www.davittoria.ro',
  submission: {
    id: 42,
    name: 'Ion <Popescu>',
    phone: '+40 700 000 000',
    email: 'ion@exemplu.ro',
    message: 'Tort adus de noi.',
    details: { eventType: 'botez', eventDate: '2026-12-20T12:00:00.000Z', guests: 40, salon: 7 },
    consentAt: '2026-12-04T10:15:00.000Z',
    createdAt: '2026-12-04T10:15:03.000Z',
  },
  names: { salons: { 7: 'Salonul Veneția' }, roomTypes: {}, reasons: {} },
}

describe('F5 · sesiunea 2 · emailurile cererilor', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const { docs } = await payload.find({ collection: 'tenants', where: { slug: { equals: 'trattoria-da-vittoria' } }, limit: 1 })
    tenantId = docs[0].id as number
  })

  afterAll(async () => {
    for (const id of created) await payload.delete({ collection: 'submissions', id, overrideAccess: true })
  })

  it('Subiectul emailului: „[Subiect] de pe site-ul [Nume restaurant]” (D-15)', () => {
    expect(requestEmailSubject('Cazare', 'Trattoria da Vittoria')).toBe('Cazare de pe site-ul Trattoria da Vittoria')
  })

  it('Destinatarii din panou, copia, „Răspunde” către vizitator, expeditorul cu numele restaurantului', () => {
    const email = buildRequestEmail(base)
    expect(email.to).toEqual(['rezervari@annaevents.ro', 'manager@exemplu.ro'])
    expect(email.cc).toEqual(['copie@exemplu.ro'])
    expect(email.replyTo).toBe('ion@exemplu.ro')
    expect(email.from).toEqual({ name: 'Trattoria da Vittoria', address: 'rezervari@davittoria.ro' })
    expect(email.subject).toBe('Eveniment privat de pe site-ul Trattoria da Vittoria')
  })

  it('Corpul: datele vizitatorului, detaliile cu numele din panou, linkul din panou; HTML-ul scapă textul', () => {
    const email = buildRequestEmail(base)
    expect(email.html).toContain('Ion &lt;Popescu&gt;')
    expect(email.html).not.toContain('Ion <Popescu>')
    expect(email.html).toContain('+40 700 000 000')
    expect(email.html).toContain('Salonul Veneția')
    expect(email.html).toContain('40')
    expect(email.html).toContain('duminică, 20 decembrie 2026')
    expect(email.html).toContain('https://www.davittoria.ro/admin/collections/submissions/42')
    expect(email.html).toContain('www.davittoria.ro')
    expect(email.text).toContain('Nume: Ion <Popescu>')
    expect(email.text).toContain('Salon: Salonul Veneția')
    expect(email.text).toContain('Tort adus de noi.')
    expect(email.attachments).toBeUndefined()
  })

  it('Sesizare: motivul cu explicația, ospătarul, fotografia bonului ca atașament în base64', () => {
    const email = buildRequestEmail({
      ...base,
      subject: 'complaint',
      subjectLabel: 'Sesizare',
      submission: {
        ...base.submission,
        message: 'Am așteptat 50 de minute.',
        details: { visitDate: '2026-12-01T12:00:00.000Z', reason: 3, waiter: 'Mihai' },
      },
      names: { salons: {}, roomTypes: {}, reasons: { 3: { reason: 'Timp de așteptare', explanation: 'Comanda a venit târziu' } } },
      attachment: { filename: 'bon.jpg', content: Buffer.from('fotografie') },
    })
    expect(email.html).toContain('Timp de așteptare')
    expect(email.text).toContain('Motiv: Timp de așteptare (Comanda a venit târziu)')
    expect(email.text).toContain('Ospătar: Mihai')
    expect(email.attachments).toEqual([{ filename: 'bon.jpg', content: Buffer.from('fotografie').toString('base64') }])
    expect(email.text).toContain('bon.jpg')
  })

  it('Fotografia bonului: fără fișier = nimic; doar imagini; cel mult 4 MB', () => {
    expect(RECEIPT_MAX_BYTES).toBe(4 * 1024 * 1024)
    expect(validateReceipt(null)).toBeNull()
    expect(validateReceipt({ size: 0, type: '', name: '' })).toBeNull()
    expect(validateReceipt({ size: 1_000_000, type: 'image/jpeg', name: 'IMG_1.jpg' })).toEqual({ ok: true })
    expect(validateReceipt({ size: 1_000_000, type: 'image/heic', name: 'IMG_1.heic' })).toEqual({ ok: true })
    expect(validateReceipt({ size: 1_000, type: 'application/pdf', name: 'bon.pdf' })).toEqual({ error: 'receiptType' })
    expect(validateReceipt({ size: RECEIPT_MAX_BYTES + 1, type: 'image/png', name: 'bon.png' })).toEqual({ error: 'receiptSize' })
  })

  it('Textele: câmpul fotografiei în 7 limbi și mesajele de validare', () => {
    for (const d of Object.values(CLIENT_DICTS)) {
      expect(d.form.receipt.length).toBeGreaterThan(3)
      expect(d.form.receiptHint.length).toBeGreaterThan(3)
    }
    for (const d of Object.values(DICTS)) {
      expect(d.formErrors.receiptType.length).toBeGreaterThan(3)
      expect(d.formErrors.receiptSize.length).toBeGreaterThan(3)
    }
  })

  it('Cererile primite au câmpul „Fotografia bonului” (doar numele; fișierul nu se păstrează, G6-3)', () => {
    const names = JSON.stringify(Submissions.fields)
    expect(names).toContain('"attachmentName"')
  })

  const newSubmission = async () => {
    const doc = await payload.create({
      collection: 'submissions',
      overrideAccess: true,
      data: {
        tenant: tenantId,
        subject: 'question',
        status: 'new',
        phone: '+40 700 000 001',
        email: 'proba@exemplu.ro',
        message: 'Probă email',
        consent: true,
        consentAt: new Date().toISOString(),
        emailSent: false,
      } as never,
    })
    created.push(doc.id as number)
    return doc.id as number
  }

  const withAdapter = async (name: string, send: Payload['sendEmail'], run: () => Promise<void>) => {
    const originalSend = payload.sendEmail
    const originalEmail = payload.email
    payload.sendEmail = send
    payload.email = { ...originalEmail, name }
    try {
      await run()
    } finally {
      payload.sendEmail = originalSend
      payload.email = originalEmail
    }
  }

  it('Trimis: cererea e marcată „Email trimis”; adaptorul primește destinatarii și atașamentul', async () => {
    const id = await newSubmission()
    const got: unknown[] = []
    await withAdapter('resend-rest', (async (m: unknown) => { got.push(m); return { id: 'em_1' } }) as never, async () => {
      const email = buildRequestEmail({ ...base, submission: { ...base.submission, id } })
      const result = await sendRequestEmail(payload, email, id)
      expect(result).toEqual({ sent: true })
    })
    expect(got).toHaveLength(1)
    expect((got[0] as { to: string[] }).to).toEqual(base.recipients)
    const doc = await payload.findByID({ collection: 'submissions', id, overrideAccess: true, depth: 0 })
    expect(doc.emailSent).toBe(true)
    expect(doc.emailError ?? null).toBeNull()
  })

  it('Eroare la trimitere: cererea rămâne, cu eroarea notată; vizitatorul nu e blocat', async () => {
    const id = await newSubmission()
    await withAdapter('resend-rest', (async () => { throw new Error('Error sending email: 403 validation_error - domain is not verified') }) as never, async () => {
      const result = await sendRequestEmail(payload, buildRequestEmail({ ...base, submission: { ...base.submission, id } }), id)
      expect(result).toEqual({ sent: false, error: expect.stringContaining('403') })
    })
    const doc = await payload.findByID({ collection: 'submissions', id, overrideAccess: true, depth: 0 })
    expect(doc.emailSent).toBe(false)
    expect(doc.emailError).toContain('domain is not verified')
  })

  it('Fără RESEND_API_KEY (adaptorul „console”): nu se marchează trimis, eroarea spune ce lipsește', async () => {
    const id = await newSubmission()
    await withAdapter('console', (async () => undefined) as never, async () => {
      const result = await sendRequestEmail(payload, buildRequestEmail({ ...base, submission: { ...base.submission, id } }), id)
      expect(result).toEqual({ sent: false, error: expect.stringContaining('RESEND_API_KEY') })
    })
    const doc = await payload.findByID({ collection: 'submissions', id, overrideAccess: true, depth: 0 })
    expect(doc.emailSent).toBe(false)
  })

  it('Fără destinatari: nu se trimite nimic, eroarea e notată', async () => {
    const id = await newSubmission()
    let calls = 0
    await withAdapter('resend-rest', (async () => { calls++; return { id: 'x' } }) as never, async () => {
      const result = await sendRequestEmail(payload, buildRequestEmail({ ...base, recipients: [], submission: { ...base.submission, id } }), id)
      expect(result).toEqual({ sent: false, error: expect.stringContaining('destinatar') })
    })
    expect(calls).toBe(0)
  })
})
