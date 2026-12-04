# F5 · sesiunea 2, partea 1: emailurile cererilor, fotografia bonului, domeniul

Trattoria da Vittoria · 04.12.2026 · Decizia: D-86 · Planul: `docs/2026_11_25_Trattoria_F5_Plan.md` (sesiunea 2) · Stare: **codul e gata și verificat local; pe producție pleacă la „go”; emailurile reale pornesc după pașii lui Alin (G17)** · Pagina HTML (privată): https://claude.ai/artifact/Draa3g9VooTc6NUHxM8Lp6

## Concluzia

- **Emailurile cererilor sunt în cod (ADR-009, D-15, D-51).** Fiecare cerere salvată în „Cereri primite” pleacă la destinatarii subiectului din Setări → Cereri și emailuri, cu copia de acolo; „Răspunde” duce la vizitator; expeditorul poartă numele restaurantului. Rezultatul se vede pe fiecare cerere: „Email trimis” sau „Eroare la trimitere”, cu mesajul serviciului.
- **Fotografia bonului la sesizări (G6-3) e gata:** câmp nou, micșorare în browser (o fotografie de 10,3 MB a plecat ca 0,6 MB), atașament în email; pe server rămâne doar numele și mărimea.
- **Domeniul e live.** Alin a mutat DNS-ul pe Vercel între 25.11 și 04.12: `www.davittoria.ro` servește site-ul nou, `davittoria.ro` → 308 → `www`. Încă `noindex` (C3, la decizia lui Alin, G17-5). Probate pe domeniu: **C4** (13/13 adrese vechi), **C5** (ialoc se deschide), **C9** (Google Analytics pornește doar după „Accept”; cookie `_ga_1VRRZDQYG8`), **C6** Lighthouse: mediane Acasă 83, `/en` 88, `/zh` 86 (accesibilitate 100, CLS 0; Acasă cu 2 puncte sub țintă, tabelul de mai jos).
- **Teste: 186/186** (39 de fișiere; 11 noi în `f5-email`). `tsc` 0 erori, lint 0 erori, build de producție OK.
- **Rămân la Alin, înainte ca emailurile să plece real (G17):** căsuțele `@davittoria.ro` (zona DNS n-are MX), domeniul `davittoria.ro` în Resend + înregistrările DNS, `RESEND_API_KEY` și `EMAIL_FROM` în Vercel, decizia pentru planul Resend și pentru indexare.

## Ce s-a făcut

| # | Ce | Cum se vede |
|---|---|---|
| 1 | **Emailul cererii** (`src/lib/requests/email.ts`, legat în acțiunea formularului) | Subiect „[Subiect] de pe site-ul [Nume restaurant]” (D-15). Corp în română, pentru personal: subiect, nume, telefon (apelabil), email, detaliile cu numele din panou (salon, tip de cameră, motiv cu explicația), mesajul, momentul acordului, linkul cererii din panou, adresa site-ului. Versiune text și HTML |
| 2 | **Starea pe cerere** | „Email trimis” bifat la succes; la eroare, „Eroare la trimitere” cu mesajul Resend (de exemplu „403 … domain is not verified”). Așteptare cel mult 15 s; vizitatorul primește confirmarea oricum („Te sunăm noi”, D-50) |
| 3 | **Fără cheie** (local, previzualizări) | Emailul se scrie în jurnal, cererea rămâne cu „RESEND_API_KEY lipsește”. Nimic nu se marchează trimis pe nedrept |
| 4 | **Fotografia bonului** (G6-3) | Câmp „Fotografia bonului (opțional)” pe `/formular-de-reclamatie`, în 7 limbi. Imagini până la 4 MB (Vercel oprește corpurile peste 4,5 MB). În browser, peste 1,5 MB, fotografia se micșorează la 1600 px JPEG. Pleacă doar ca atașament; în panou, câmpul „Fotografia bonului” arată numele și mărimea (migrația `20261204_135451_f5_s2_bon`) |
| 5 | **Proba cap-coadă** (build local, Playwright) | Sesizare cu fotografie 3000 × 4000 px (10,3 MB) → micșorată în browser la 634 KB → cerere salvată cu data vizitei, motivul, ospătarul și „bon.jpg (0,6 MB)” în câmpul „Fotografia bonului” → email încercat către cei 5 destinatari ai sesizării, cu subiectul corect → confirmarea afișată. Cererea de probă ștearsă |
| 6 | **Domeniul** | Vercel: `davittoria.ro` și `www` verificate, DNS pe `ns1/ns2.vercel-dns.com`, „misconfigured: false”. `www.davittoria.ro` → 200, titlul site-ului nou, 0 pagini de eroare; `davittoria.ro` → 308 → `www` |
| 7 | **C4, adresele vechi pe domeniu** | 13 din 13 redirecționate ajung la destinație (`/meniu` într-un salt; cele cu „/” la final în două: Next scoate bara, apoi redirecționarea noastră). Cele 3 păstrate răspund 200. `/sitemap.xml` 200; `robots.txt` încă `Disallow: /` (C3) |
| 8 | **C5, ialoc pe domeniu** | 0 cereri către ialoc înainte de clic; la „Rezervă o masă”: 11 cereri, fereastra ialoc deschisă (1 cadru) |
| 9 | **C9, statistici pe domeniu** | 0 cereri către Google înainte de „Accept”; după „Accept”: `gtag.js?id=GT-NCLXCCBJ`, o cerere `collect`, cookie-urile `_ga` și **`_ga_1VRRZDQYG8`** (numele de trecut în politica de cookies, D-80) |

## Lighthouse mobil pe domeniu (C6, 5 rulări pe pagină, mașina liberă)

| Pagina | Rulări (performanță) | Mediana | Accesibilitate | CLS | TBT (ms) | LCP (s) | Ținta 85 |
|---|---|---|---|---|---|---|---|
| `/` (română) | 81, 89, 77, 88, 83 | **83** | 100 | 0 | 155–324 | 3,6–4,2 | **sub țintă cu 2 puncte** (pe adresa Vercel, cu banner: 86, D-79; 2 rulări din 5 ≥ 88). Nicio schimbare din această sesiune nu atinge Acasă; se re-măsoară la lansare |
| `/en` | 88, 91, 87, 88, 91 | **88** | 100 | 0 | 104–216 | 3,3–3,8 | atinsă |
| `/zh` | 87, 86, 86, 84, 75 | **86** | 100 | 0 | 231–621 | 3,3–3,5 | **atinsă** (G11-3: 80 pe adresa Vercel la 25.11; abaterea acceptată atunci nu mai e nevoie) |

**De știut:** scorurile variază mult de la o rulare la alta (Acasă 77–89) din TBT (155–324 ms) și din LCP-ul copertei (3,6–4,2 s); accesibilitatea e 100 și CLS 0 peste tot. Măsurat cu bannerul de cookies afișat (Lighthouse nu apasă „Accept”, deci fără Google Analytics).

## Ce am găsit și trebuie decis (G17, în `docs/OPEN-QUESTIONS.md`)

| # | Pe scurt | Propunerea |
|---|---|---|
| G17-1 | **Zona DNS de pe Vercel n-are MX/SPF.** Dacă `@davittoria.ro` avea căsuțe (`rezervari@davittoria.ro` apare în datele vechi), nu mai primesc mesaje din ziua mutării | Alin confirmă dacă existau căsuțe; dacă da, înregistrările MX/SPF ale furnizorului intră în Vercel → Domains → davittoria.ro → DNS Records |
| G17-2 | Domeniul de trimitere nu e în Resend (contul are `biztech.ro`, `k9friends.ro`; 2 din 3 locuri) | `davittoria.ro`, regiunea `eu-west-1`; înregistrările DNS le pun eu în Vercel cu „go”, sau Alin |
| G17-3 | `EMAIL_FROM` | `rezervari@davittoria.ro` (G14-5), fără căsuță: răspunsurile ajung la vizitator prin „Răspunde” |
| G17-4 | Planul gratuit Resend: 100/zi, 3.000/lună; 7 destinatari pe cerere (D-51) = 7 emailuri numărate | ~14 cereri pe zi încap. Variante: urmărim; planul Pro (preț neverificat azi); o adresă de grup pe serverul hotelului, 1 email pe cerere |
| G17-5 | Site-ul e pe domeniu, dar `noindex` | `ALLOW_INDEXING=true` în Vercel când decide Alin, apoi republicare (C3) |
| G17-6 | Fără email de confirmare către vizitator (D-50) | Rămâne așa; dacă îl vrei, intră în bugetul G17-4 |

## Pașii lui Alin, în ordine

1. **G17-1 (acum):** căsuțele `@davittoria.ro`. Vercel → Domains: https://vercel.com/alinlabau-9308s-projects/~/domains/davittoria.ro
2. **G17-2:** domeniul în Resend: https://resend.com/domains → Add domain → `davittoria.ro`, regiunea Ireland (eu-west-1). Resend arată 3 înregistrări (MX și TXT pe `send.davittoria.ro`, TXT `resend._domainkey`); se adaugă în Vercel DNS, apoi „Verify”. Sau „go” și le fac eu.
3. **G17-3:** cheie API doar de trimitere, restrânsă la domeniu: https://resend.com/api-keys. În Vercel → Project → Settings → Environment Variables (Production, Sensitive): `RESEND_API_KEY` = cheia, `EMAIL_FROM` = `rezervari@davittoria.ro`. Apoi republicare (Redeploy).
4. **B4:** o cerere de probă din fiecare formular (Contact: 4 subiecte; Sesizări: cu fotografie); emailul primit la fiecare destinatar; în panou, „Email trimis” bifat.
5. **G17-5 / C3:** `ALLOW_INDEXING=true` când lansezi; apoi republicare și verific `robots.txt`, `noindex`, Search Console (C8).

## Ce nu e în această parte

Curățenia importului (B2, amânată de Alin), Google Search Console și Business Profile (C8, după indexare), GATE 5. Efectele și tema rămân după lansare (D-33).

## Fișiere

| Ce | Unde |
|---|---|
| Biblioteca de email | `src/lib/requests/email.ts` |
| Acțiunea formularului | `src/app/(frontend)/[lang]/contact/actions.ts` |
| Câmpul fotografiei, micșorarea | `src/components/site/ContactForm.tsx`, `src/app/(frontend)/[lang]/styles.css` |
| Cereri primite: „Fotografia bonului” | `src/collections/AdminAreas.ts`, `src/migrations/20261204_135451_f5_s2_bon.ts` |
| Texte în 7 limbi | `src/lib/site/i18n/*.ts`, `*.client.ts` |
| Limita corpului acțiunilor | `next.config.ts` (`serverActions.bodySizeLimit`) |
| Teste | `tests/int/f5-email.int.spec.ts` (11 verificări) |
| Decizia, întrebările, checklist-ul | `docs/DECISIONS.md` (D-86), `docs/OPEN-QUESTIONS.md` (G17), `docs/2026_11_25_Trattoria_Checklist_Lansare.md` (B3, B4, C1, C3, C4) |

---

100% AI Solutions & Agentic Work-Flows for SMEs
Made with ❤️ by BizTech Consulting SRL
Alin Labau - AI Project Manager | +40 772 295 031 | www.biztech.ro
