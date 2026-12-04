# Resend pentru Trattoria da Vittoria: pașii de configurare

04.12.2026 · F5, sesiunea 2, partea 2 · D-86, G17-1 … G17-4 · Scris pentru Alin, pas cu pas, cu „cine face ce”.

**Unde suntem:** codul emailurilor e pe producție (`main` `976cf10`, publicat 04.12.2026 15:38 UTC). Fără cheie, fiecare cerere se salvează în panou, dar emailul nu pleacă: la cerere scrie „Eroare la trimitere: RESEND_API_KEY lipsește…”. Jurnalul build-ului de producție o confirmă („No email adapter provided”). Contul Resend are azi 2 domenii verificate din cele 3 ale planului gratuit (`biztech.ro`, `k9friends.ro`, ambele `eu-west-1`); `davittoria.ro` ia ultimul loc. Zona DNS `davittoria.ro` de pe Vercel are 2 ALIAS + 3 CAA și **niciun MX sau TXT**.

## Stare la 04.12.2026, 16:25 UTC (D-87)

| Pas | Stare |
|---|---|
| 0 | **Închis:** Alin: „Nu existau căsuțe”. |
| 1–3 | **Făcute de Claude, cu alt domeniu:** rădăcina `davittoria.ro` e înregistrată în **alt cont Resend** (adăugarea: `403 … has been registered already`; revendicarea: `… not available to claim`). La „A acum și B în paralel”: **`mail.davittoria.ro`** creat în Resend (`eu-west-1`) și **verificat la 16:07 UTC**; 4 înregistrări Resend + DMARC puse în DNS-ul Vercel (lista mai jos). |
| 4–5 | **Făcute de Alin (16:18 UTC):** `RESEND_API_KEY` și `EMAIL_FROM` există în Vercel (Production + Preview, Sensitive). Valorile nu se pot citi din Vercel, deci `EMAIL_FROM` (= `rezervari@mail.davittoria.ro`) se confirmă la pasul 7, pe cerere („Email trimis” sau textul erorii). |
| 6 | **Făcută (16:21 UTC):** la „Variabilele sunt puse, republică”, republicarea `dpl_4KzdNVKFGmx5MeNLCjxunHmGzoeC` (redeploy al `976cf10`, fără cache) e READY pe `www.davittoria.ro` și `davittoria.ro`; migrația: nimic nou; **jurnalul build-ului nu mai arată „No email adapter provided”**, deci adaptorul Resend e activ. |
| 7 | **Așteaptă „go”-ul lui Alin.** Destinatarii din panou sunt adrese reale: 5 destinatari + 2 în copie pe fiecare subiect (3 în copie la cazare), deci proba (o sesizare cu fotografie + o întrebare, marcate „PROBĂ · de șters”) ar ajunge la echipă. Alin fie anunță echipa și scrie „go”, fie pune temporar doar adresa lui la Sesizare și Întrebare în https://www.davittoria.ro/admin → Setări restaurant → Cereri și emailuri, apoi „go”; după probă, Claude șterge cererile de probă și Alin pune destinatarii la loc. |
| 8 | După 7. |
| B | Recuperarea rădăcinii: vezi G17-7 și textul pentru suport, mai jos. |

Înregistrările puse de Claude în https://vercel.com/alinlabau-9308s-projects/~/domains/davittoria.ro (toate TTL 60, verificate și prin Google DNS):

| Tip | Name | Valoare |
|---|---|---|
| TXT | `resend._domainkey.mail` | `p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCr7cCeM1bNC+…` (DKIM, cheia afișată de Resend) |
| MX | `send.mail` | `feedback-smtp.eu-west-1.amazonses.com`, prioritate 10 |
| TXT | `send.mail` | `v=spf1 include:amazonses.com ~all` |
| CNAME | `rsend.mail` | `send.forge.rmta.net` |
| TXT | `_dmarc` | `v=DMARC1; p=none;` (doar monitorizare; pe rădăcină, acoperă și subdomeniile) |

În zonă mai există 3 înregistrări Resend pentru rădăcină, apărute la 16:00:42 UTC, **nepuse de Claude** (TXT `resend._domainkey`, CNAME `send` și `rsend` → `forge.rmta.net`, TTL 3600). Nu se bat cu cele de mai sus; de lămurit cine le-a pus (G17-7).

### Calea B: textul pentru suportul Resend (de trimis de Alin, din contul lui)

Subject: `Domain davittoria.ro held by another account – release request`

> Hello, I own the domain davittoria.ro (DNS hosted on Vercel, nameservers ns1/ns2.vercel-dns.com; I can add any TXT record you need as proof). Adding it to my team fails with "The davittoria.ro domain has been registered already", and the claim flow answers "not available to claim". The previous website agency no longer works on this domain and the DNS zone contains none of their Resend records. Could you release davittoria.ro so I can add and verify it in my team? Thank you.

## Pe scurt

| Pas | Ce | Cine | Unde |
|---|---|---|---|
| 0 | G17-1: căsuțele `@davittoria.ro` | Alin decide | Vercel → DNS |
| 1 | Domeniul `davittoria.ro` în Resend | Alin, sau Claude la „go” | https://resend.com/domains |
| 2 | Cele 3–4 înregistrări DNS | Alin, sau Claude la „go” | https://vercel.com/alinlabau-9308s-projects/~/domains/davittoria.ro |
| 3 | Verificarea domeniului | Alin, sau Claude la „go” | Resend → domeniul → „Verify DNS Records” |
| 4 | Cheia API (doar trimitere, doar acest domeniu) | **doar Alin** | https://resend.com/api-keys |
| 5 | `RESEND_API_KEY` și `EMAIL_FROM` (= `rezervari@mail.davittoria.ro`, D-87) în Vercel | **doar Alin** | https://vercel.com/alinlabau-9308s-projects/anna-restaurante/settings/environment-variables |
| 6 | Republicare | Alin, sau Claude la „go” | Vercel → Deployments → Redeploy |
| 7 | B4/C7: o cerere de probă din fiecare formular, emailul primit | Claude + Alin | https://www.davittoria.ro/contact, https://www.davittoria.ro/formular-de-reclamatie |
| 8 | G17-4: bugetul de emailuri | Alin decide | https://resend.com/settings/usage |

Pașii 1–3 și 6 nu ating niciun secret: Claude le poate face prin conectorii Resend și Vercel. Pașii 4–5 rămân la Alin: cheia nu trebuie să treacă prin chat, repo sau `.env.example`.

## Pas 0 · G17-1: existau căsuțe de email pe `davittoria.ro`?

Din ziua mutării DNS-ului pe Vercel (01.12.2026), zona nu are MX: orice mesaj către `ceva@davittoria.ro` se pierde. Două situații:

- **Nu existau căsuțe** → nimic de făcut. `rezervari@davittoria.ro` va fi doar adresă de expediere; vizitatorul răspunde la adresa lui proprie (antetul „Răspunde”), nu la ea.
- **Existau căsuțe** (vechiul hosting, Google Workspace, Microsoft 365 etc.) → în Vercel → DNS Records se adaugă înregistrările MX ale furnizorului (și SPF-ul lui, TXT pe `@`) **înainte** de Resend. Înregistrările Resend stau pe `send.davittoria.ro` și `resend._domainkey.davittoria.ro`, deci nu se bat cu MX-ul căsuțelor.

## Pas 1 · Domeniul în Resend

https://resend.com/domains → **Add Domain** → Name: `davittoria.ro` (rădăcina, nu `send.davittoria.ro`: adresa de expediere trebuie să fie exact pe domeniul verificat, altfel Resend răspunde 403) → Region: **Ireland (eu-west-1)**, ca celelalte două. Resend afișează înregistrările DNS de adăugat.

## Pas 2 · Înregistrările DNS, în Vercel

https://vercel.com/alinlabau-9308s-projects/~/domains/davittoria.ro → **DNS Records** → Add. Valorile se copiază **exact de pe ecranul Resend**; forma lor obișnuită pentru `eu-west-1` (neverificat azi, Resend e sursa):

| Tip | Name (în Vercel, fără domeniu) | Valoare | Prioritate |
|---|---|---|---|
| MX | `send` | `feedback-smtp.eu-west-1.amazonses.com` | 10 |
| TXT | `send` | `v=spf1 include:amazonses.com ~all` | – |
| TXT | `resend._domainkey` | `p=MIGf…` (cheia DKIM, un singur rând) | – |
| TXT | `_dmarc` | `v=DMARC1; p=none;` (recomandat, opțional) | – |

Atenție: în Vercel, „Name” e doar partea dinaintea domeniului (`send`, nu `send.davittoria.ro`). TTL rămâne 60.

## Pas 3 · Verificarea

Resend → `davittoria.ro` → **Verify DNS Records**. Cu TTL 60 pe Vercel, de obicei durează câteva minute; Resend așteaptă până la 72 de ore. Gata când toate înregistrările sunt „Verified” și domeniul are starea **Verified**.

## Pas 4 · Cheia API (doar Alin)

https://resend.com/api-keys → **Create API Key**: Name `Trattoria da Vittoria – site`, Permission **Sending access**, Domain **davittoria.ro**. Cheia se arată **o singură dată**: se copiază direct în Vercel (pasul 5). Nu se lipește în chat, în repo sau în `.env.example`.

## Pas 5 · Variabilele în Vercel (doar Alin)

https://vercel.com/alinlabau-9308s-projects/anna-restaurante/settings/environment-variables → **Add**:

| Key | Value | Environments | Sensitive |
|---|---|---|---|
| `RESEND_API_KEY` | cheia de la pasul 4 | Production | **da** |
| `EMAIL_FROM` | `rezervari@davittoria.ro` (G17-3; orice altă adresă trebuie să fie tot pe `davittoria.ro`) | Production | nu |

Numele restaurantului se adaugă singur ca expeditor (D-15): destinatarii văd „Trattoria da Vittoria <rezervari@davittoria.ro>”.

## Pas 6 · Republicare

Variabilele intră în vigoare doar la o publicare nouă: Vercel → Deployments → ultima publicare de producție → ⋯ → **Redeploy**. Sau Alin spune „variabilele sunt puse” și Claude republică. Verificare: jurnalul build-ului nu mai arată „No email adapter provided”.

## Pas 7 · B4 și C7: proba cap-coadă

O cerere din fiecare formular pe `www.davittoria.ro`: Contact (Eveniment privat, Curs de pizza, Cazare, Întrebare) și Sesizare cu fotografia bonului. Semnele că merge:

- în panou → Cereri primite, cererea are „Email trimis” bifat (nu „Eroare la trimitere”);
- emailul ajunge la destinatarii din Setări → Cereri și emailuri (D-51: 5 adrese + 2 în copie), cu subiectul „[Subiect] de pe site-ul Trattoria da Vittoria”, „Răspunde” către adresa vizitatorului, iar la sesizare fotografia atașată;
- Resend → Emails arată mesajele „Delivered”.

Proba trimite emailuri reale către echipă: Alin anunță destinatarii sau, pe durata probei, pune în panou doar adresa lui. Cererile de probă se șterg din panou la final (Claude).

## Pas 8 · G17-4: bugetul de emailuri

Fiecare cerere consumă 7 emailuri (5 destinatari + 2 copii). Planul gratuit Resend: 100 pe zi, 3.000 pe lună → ~14 cereri pe zi, ~430 pe lună. Urmărire: https://resend.com/settings/usage. Variante: (a) rămâne așa și urmărim; (b) planul Pro Resend (preț neverificat azi); (c) o singură adresă de grup pe serverul hotelului (de exemplu `site@hotelanna.ro`), 1 email pe cerere.

## După acești pași

GATE 5 continuă cu C3 (`ALLOW_INDEXING=true`, G17-5), C7, C8 (Search Console, Business Profile), B2 (curățenia importului) și playbook-ul proiectului.

---

100% AI Solutions & Agentic Work-Flows for SMEs
Made with ❤️ by BizTech Consulting SRL
Alin Labau - AI Project Manager | +40 772 295 031 | www.biztech.ro
