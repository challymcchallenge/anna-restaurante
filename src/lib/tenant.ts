import type { Payload } from 'payload'

import type { Tenant } from '@/payload-types'

/**
 * Găsește restaurantul după adresa cererii (ADR-002: „găsirea tenantului după domeniu o scriem noi”).
 * Caută în „Domeniu” și în „Adrese pe care se servește site-ul”. Nimic specific unui restaurant în cod.
 *
 * D-83: o adresă din panou poate începe cu `*.` (de exemplu `*.vercel.app`): acoperă toate numele de
 * gazdă care se termină cu acel sufix, deci și adresa pe care Vercel o dă fiecărei publicări
 * (`anna-restaurante-<cod>-….vercel.app`) și previzualizările. Potrivirea exactă câștigă în fața
 * celei cu `*.`; între două cu `*.`, sufixul mai lung.
 */

/** Numele de gazdă din antetul `host`: fără port, cu litere mici. */
export function hostnameOf(host: string | null | undefined): string | null {
  const hostname = (host ?? '').split(':')[0].trim().toLowerCase()
  return hostname || null
}

/**
 * Tiparele sub care o adresă poate fi trecută în panou, de la cel mai precis la cel mai larg:
 * adresa exactă, apoi `*.` + fiecare sufix cu cel puțin două etichete.
 * `anna-x.vercel.app` → ['anna-x.vercel.app', '*.vercel.app']; `localhost` → ['localhost'].
 */
export function hostPatterns(hostname: string): string[] {
  const labels = hostname.split('.')
  const patterns = [hostname]
  for (let i = 1; i <= labels.length - 2; i++) patterns.push(`*.${labels.slice(i).join('.')}`)
  return patterns
}

type HostedTenant = Pick<Tenant, 'domain' | 'hosts'>

/** Alege restaurantul potrivit adresei dintre candidați: cel al cărui tipar e cel mai precis. */
export function pickTenantForHost<T extends HostedTenant>(tenants: T[], hostname: string): T | null {
  const patterns = hostPatterns(hostname)
  const entries = (t: T) => [t.domain, ...(t.hosts ?? []).map((h) => h.host)].filter(Boolean) as string[]
  let best: { tenant: T; rank: number } | null = null
  for (const tenant of tenants) {
    const ranks = entries(tenant)
      .map((e) => patterns.indexOf(e.toLowerCase()))
      .filter((r) => r >= 0)
    if (!ranks.length) continue
    const rank = Math.min(...ranks)
    if (!best || rank < best.rank) best = { tenant, rank }
  }
  return best?.tenant ?? null
}

export async function getTenantByHost(
  payload: Payload,
  host: string | null | undefined,
): Promise<Tenant | null> {
  const hostname = hostnameOf(host)
  if (!hostname) return null
  const patterns = hostPatterns(hostname)

  const { docs } = await payload.find({
    collection: 'tenants',
    depth: 0,
    limit: 20,
    where: {
      and: [
        { active: { equals: true } },
        { or: [{ domain: { in: patterns } }, { 'hosts.host': { in: patterns } }] },
      ],
    },
  })

  return pickTenantForHost(docs, hostname)
}
