// @vitest-environment node
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { Payload } from 'payload'
import { getPayload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { seedStarterContent } from '@/seed/starter'

/**
 * D-85: pe un restaurant nou, conținutul de pornire (`collections`) se aplică înaintea listelor
 * versionate (`lists`), în ordinea în care s-au întâmplat și pe producție. Înainte, lista F5 de
 * redirecționări umplea colecția întâi, iar `applyOnce` sărea `/valori-nutritionale` („colecția nu e
 * goală”) și nota totuși colecția în jurnal. Restaurant de probă și folder de seed temporar, șterse la final.
 */
const slug = 'proba-ordine-seed'
let payload: Payload
let tenantId: number
let dir: string

describe('D-85 · ordinea seed-ului pe un restaurant nou', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const { docs } = await payload.find({ collection: 'tenants', where: { slug: { equals: slug } }, limit: 1 })
    tenantId = (docs[0]?.id ??
      (await payload.create({ collection: 'tenants', data: { name: 'Probă ordine seed', slug } as never })).id) as number
    await payload.delete({ collection: 'redirects', where: { tenant: { equals: tenantId } } })
    await payload.update({ collection: 'tenants', id: tenantId, data: { starterContentLog: {} } as never })

    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-ordine-'))
    const seed = {
      tenantSlug: slug,
      collections: { redirects: [{ from: '/initial', to: '/', permanent: true }] },
      lists: [
        {
          collection: 'redirects',
          version: 'proba-1',
          matchOn: ['from'],
          keepPlaceholders: true,
          items: [{ from: '/din-lista', to: '/', permanent: true }],
        },
      ],
    }
    fs.writeFileSync(path.join(dir, `${slug}.json`), JSON.stringify(seed))
  })

  afterAll(async () => {
    await payload.delete({ collection: 'redirects', where: { tenant: { equals: tenantId } } })
    await payload.delete({ collection: 'tenants', id: tenantId })
    fs.rmSync(dir, { recursive: true, force: true })
  })

  it('o colecție din `collections` se creează și când o listă din `lists` țintește aceeași colecție', async () => {
    const [report] = await seedStarterContent({ payload, dir })
    expect(report.created.redirects, 'elementul din collections').toBe(1)
    expect(report.created['redirects:lista'], 'elementul din lists').toBe(1)

    const { docs } = await payload.find({
      collection: 'redirects',
      where: { tenant: { equals: tenantId } },
      limit: 10,
      depth: 0,
      sort: 'from',
    })
    expect(docs.map((d) => d.from)).toEqual(['/din-lista', '/initial'])
  })

  it('a doua rulare nu dublează nimic', async () => {
    // Fără nimic nou de aplicat, seed-ul nu raportează restaurantul.
    expect(await seedStarterContent({ payload, dir })).toEqual([])
    const { totalDocs } = await payload.count({ collection: 'redirects', where: { tenant: { equals: tenantId } } })
    expect(totalDocs).toBe(2)
  })
})
