// @vitest-environment node
import type { Payload } from 'payload'
import { getPayload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { Tenants } from '@/collections/Tenants'
import config from '@/payload.config'
import { getTenantByHost, hostPatterns, hostnameOf, pickTenantForHost } from '@/lib/tenant'

/**
 * D-83: adresele Vercel ale proiectului. Fiecare publicare primește o adresă proprie
 * (`anna-restaurante-<cod>-….vercel.app`), pe care Vercel o folosește și pentru captura din
 * panoul lui; ea nu poate fi trecută dinainte în panou. „Adrese pe care se servește site-ul”
 * acceptă acum și `*.vercel.app`: potrivirea exactă câștigă în fața celei cu `*.`.
 */

type HostField = {
  hooks: { beforeValidate: ((a: { value: unknown }) => unknown)[] }
  validate: (v: unknown) => true | string
}
const hostField = () => {
  const hosts = Tenants.fields.find((f) => 'name' in f && f.name === 'hosts') as { fields: unknown[] }
  return hosts.fields[0] as HostField
}

describe('F5 · D-83: restaurantul după adresă, cu `*.`', () => {
  it('numele de gazdă: fără port, litere mici', () => {
    expect(hostnameOf('WWW.Davittoria.ro:3000')).toBe('www.davittoria.ro')
    expect(hostnameOf(null)).toBeNull()
    expect(hostnameOf('')).toBeNull()
  })

  it('tiparele unei adrese: exactă, apoi `*.` cu fiecare sufix de cel puțin două etichete', () => {
    expect(hostPatterns('anna-restaurante-ogur8dqag-alinlabau-9308s-projects.vercel.app')).toEqual([
      'anna-restaurante-ogur8dqag-alinlabau-9308s-projects.vercel.app',
      '*.vercel.app',
    ])
    expect(hostPatterns('a.www.davittoria.ro')).toEqual(['a.www.davittoria.ro', '*.www.davittoria.ro', '*.davittoria.ro'])
    expect(hostPatterns('localhost')).toEqual(['localhost'])
  })

  it('alegerea: exactă (Domeniu sau Adrese) înaintea `*.`; la `*.`, sufixul cel mai lung', () => {
    const t = (name: string, hosts: string[], domain: string | null = null) => ({
      name,
      domain,
      hosts: hosts.map((host) => ({ host })),
    })
    const generic = t('generic', ['*.vercel.app'])
    const exact = t('exact', ['special.vercel.app'])
    const byDomain = t('domeniu', [], 'www.davittoria.ro')
    const longer = t('mai lung', ['*.davittoria.ro'])
    const shorter = t('mai scurt', ['*.ro'])
    expect(pickTenantForHost([generic, exact], 'special.vercel.app')?.name).toBe('exact')
    expect(pickTenantForHost([exact, generic], 'oricare-abc.vercel.app')?.name).toBe('generic')
    expect(pickTenantForHost([longer, byDomain], 'www.davittoria.ro')?.name).toBe('domeniu')
    expect(pickTenantForHost([shorter, longer], 'x.davittoria.ro')?.name).toBe('mai lung')
    expect(pickTenantForHost([generic, exact], 'nimic.example')).toBeNull()
    // Liniuțele nu sunt etichete: `*.alinlabau-9308s-projects.vercel.app` nu se potrivește.
    expect(pickTenantForHost([t('gresit', ['*.alinlabau-9308s-projects.vercel.app'])], 'anna-x-alinlabau-9308s-projects.vercel.app')).toBeNull()
  })

  it('câmpul din panou: curăță https://, calea, spațiile și majusculele; refuză ce nu e nume de gazdă', () => {
    const field = hostField()
    const norm = (v: unknown) => field.hooks.beforeValidate[0]({ value: v })
    expect(norm(' HTTPS://WWW.Davittoria.ro/meniu ')).toBe('www.davittoria.ro')
    expect(norm('anna-restaurante.vercel.app:443')).toBe('anna-restaurante.vercel.app')
    expect(norm('*.vercel.app')).toBe('*.vercel.app')
    expect(field.validate('*.vercel.app')).toBe(true)
    expect(field.validate('davittoria.ro')).toBe(true)
    expect(field.validate('localhost')).toBe(true)
    expect(field.validate('davittoria ro')).not.toBe(true)
    expect(field.validate('*')).not.toBe(true)
    expect(field.validate('a.*.ro')).not.toBe(true)
  })

  describe('pe bază', () => {
    let payload: Payload
    const ids: number[] = []
    const create = (slug: string, hosts: string[], active = true) =>
      payload
        .create({
          collection: 'tenants',
          data: { name: `Probă ${slug}`, slug, active, hosts: hosts.map((host) => ({ host })) } as any,
        })
        .then((d) => ids.push(d.id as number))

    beforeAll(async () => {
      payload = await getPayload({ config: await config })
      await create('proba-generic', ['*.vercel.app', 'exact.proba.test'])
      await create('proba-exact', ['special.vercel.app'])
      await create('proba-inactiv', ['inactiv.proba.test', '*.proba.test'], false)
    })

    afterAll(async () => {
      for (const id of ids) await payload.delete({ collection: 'tenants', id })
    })

    it('adresa unei publicări Vercel găsește restaurantul cu `*.vercel.app`', async () => {
      const t = await getTenantByHost(payload, 'anna-restaurante-ogur8dqag-alinlabau-9308s-projects.vercel.app:443')
      expect(t?.slug).toBe('proba-generic')
    })

    it('adresa exactă câștigă în fața `*.`', async () => {
      expect((await getTenantByHost(payload, 'special.vercel.app'))?.slug).toBe('proba-exact')
      expect((await getTenantByHost(payload, 'EXACT.proba.test'))?.slug).toBe('proba-generic')
    })

    it('restaurantele inactive și adresele neconfigurate nu dau nimic', async () => {
      expect(await getTenantByHost(payload, 'inactiv.proba.test')).toBeNull()
      expect(await getTenantByHost(payload, 'altceva.proba.test')).toBeNull()
      expect(await getTenantByHost(payload, 'nimic.example')).toBeNull()
      expect(await getTenantByHost(payload, null)).toBeNull()
    })
  })
})
