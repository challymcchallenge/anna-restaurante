import type { CollectionConfig } from 'payload'

import { adminOnly, authenticated, hiddenForEditors } from '../access/roles'

/** `*.` opțional, apoi etichete de litere mici, cifre și cratime, despărțite prin puncte. */
const HOST_PATTERN = /^(\*\.)?[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+(-[a-z0-9]+)*)*$/

/** Curăță ce se lipește din bara browserului: https://, calea, portul, spațiile, majusculele. */
const normalizeHost = (value: unknown): unknown => {
  if (typeof value !== 'string') return value
  return value
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .split('/')[0]
    .split(':')[0]
}

/**
 * Restaurante (content-model G1, ADR-002). Fiecare restaurant este un tenant.
 * Identitatea, contactul și integrările (R1–R4) stau în colecția „Setări restaurant”.
 */
export const Tenants: CollectionConfig = {
  slug: 'tenants',
  labels: { singular: 'Restaurant', plural: 'Restaurante' },
  // Ordinea din comutatorul de restaurant: se schimbă prin tragere în listă.
  // Implicit, ordinea creării (primul restaurant = cel ales după autentificare, nu primul alfabetic).
  orderable: true,
  admin: {
    group: 'Administrare',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'domain', 'active'],
    hidden: hiddenForEditors,
  },
  access: {
    // Pluginul multi-tenant restrânge citirea la restaurantele atribuite (Editor).
    read: authenticated,
    create: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'name',
      label: 'Nume',
      type: 'text',
      required: true,
      maxLength: 60,
    },
    {
      name: 'slug',
      label: 'Identificator scurt',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      maxLength: 30,
      admin: { description: 'Litere mici și cratime; nu se schimbă după creare.' },
      validate: (value: string | null | undefined) =>
        !value || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) || 'Doar litere mici, cifre și cratime.',
    },
    {
      name: 'domain',
      label: 'Domeniu',
      type: 'text',
      admin: {
        description:
          'Gol până la legarea domeniului (D-20). Exemplu: davittoria.ro, fără https://.',
      },
    },
    {
      // Lista de adrese pe care se servește site-ul restaurantului: domeniul (și www) și adresele
      // Vercel. D-83: `*.vercel.app` acoperă adresa fiecărei publicări și previzualizările
      // (`src/lib/tenant.ts`); o adresă exactă a altui restaurant câștigă în fața celei cu `*.`.
      name: 'hosts',
      label: 'Adrese pe care se servește site-ul',
      type: 'array',
      admin: {
        description:
          'Numele de gazdă, fără https:// și fără cale: davittoria.ro, www.davittoria.ro. ' +
          '„*.vercel.app” acoperă toate adresele Vercel ale proiectului (adresa fiecărei publicări, previzualizările, anna-restaurante.vercel.app).',
      },
      fields: [
        {
          name: 'host',
          label: 'Adresă',
          type: 'text',
          required: true,
          hooks: { beforeValidate: [({ value }) => normalizeHost(value)] },
          validate: (value: string | null | undefined) =>
            !value || HOST_PATTERN.test(value) || 'Nume de gazdă: litere mici, cifre, cratime și puncte; opțional „*.” la început.',
        },
      ],
    },
    {
      name: 'allowIndexing',
      label: 'Indexare de către Google',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Oprită până la legarea domeniului (ADR-012).' },
    },
    {
      name: 'active',
      label: 'Activ',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      // Ce colecții din seed/<identificator>.json s-au aplicat deja: { colecție: dată }.
      // O colecție aplicată nu se mai completează, chiar dacă între timp a fost golită din panou.
      name: 'starterContentLog',
      label: 'Jurnal conținut de pornire',
      type: 'json',
      admin: { readOnly: true, hidden: true },
    },
    {
      name: 'starterContentAt',
      label: 'Conținut de pornire aplicat ultima dată la',
      type: 'date',
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Completat automat din seed/<identificator>.json. Fiecare colecție se aplică o singură dată. Gol = nu s-a aplicat.',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
  ],
}
