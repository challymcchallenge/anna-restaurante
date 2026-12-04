// @vitest-environment node
import type { Payload } from 'payload'
import { getPayload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { seedStarterContent } from '@/seed/starter'

/**
 * 04.12.2026: Alin vrea și `rezervari@hotelanna.ro` printre destinatarii fiecărui subiect, al 6-lea.
 * Limita „cel mult 5 destinatari” din Setări → Cereri și emailuri urcă la 8; copia rămâne la 5.
 * Doar pe baza locală (tests/helpers/env.ts refuză producția).
 */

let payload: Payload
let tenantId: number

const settingsOf = async () =>
  (await payload.find({ collection: 'settings', where: { tenant: { equals: tenantId } }, limit: 1, depth: 0 })).docs[0]
const adrese = (n: number) => Array.from({ length: n }, (_, i) => `destinatar${i + 1}@exemplu.ro`)

describe('Destinatarii cererilor: până la 8 pe subiect', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const { docs } = await payload.find({ collection: 'tenants', where: { slug: { equals: 'trattoria-da-vittoria' } }, limit: 1 })
    tenantId = (docs[0]?.id ??
      (await payload.create({ collection: 'tenants', data: { name: 'Trattoria da Vittoria', slug: 'trattoria-da-vittoria' } as never })).id) as number
    await seedStarterContent({ payload })
  })

  it('6 destinatari la Întrebare se salvează (al 6-lea: recepția hotelului)', async () => {
    const before = await settingsOf()
    const original = before.requests
    const requests = {
      ...(before.requests as object),
      question: { active: true, recipients: [...adrese(5), 'rezervari@hotelanna.ro'], cc: ['copie@exemplu.ro'] },
    }
    await payload.update({ collection: 'settings', id: before.id, data: { requests } as never })
    const after = (await settingsOf()).requests as Record<string, { recipients?: string[] }>
    expect(after.question.recipients).toHaveLength(6)
    expect(after.question.recipients?.[5]).toBe('rezervari@hotelanna.ro')
    await payload.update({ collection: 'settings', id: before.id, data: { requests: original } as never })
  })

  it('9 destinatari sunt refuzați cu „Cel mult 8 adrese.”; copia rămâne la cel mult 5', async () => {
    const before = await settingsOf()
    const mesaj = async (requests: object) =>
      payload.update({ collection: 'settings', id: before.id, data: { requests } as never }).then(
        () => 'salvat',
        (e: { data?: unknown; message?: string }) => JSON.stringify(e.data ?? e.message),
      )
    expect(await mesaj({ ...(before.requests as object), question: { active: true, recipients: adrese(9), cc: [] } })).toMatch(/Cel mult 8 adrese/)
    expect(await mesaj({ ...(before.requests as object), question: { active: true, recipients: adrese(2), cc: adrese(6) } })).toMatch(/Cel mult 5 adrese/)
    expect(((await settingsOf()).requests as Record<string, { recipients?: string[] }>).question.recipients).toEqual(
      (before.requests as Record<string, { recipients?: string[] }>).question.recipients,
    )
  })
})
