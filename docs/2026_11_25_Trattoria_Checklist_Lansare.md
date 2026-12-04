# Checklist de lansare · Trattoria da Vittoria

25.11.2026 · PLAN F5.6 · Se bifează în ordine. Ce scrie **Alin** e o acțiune a lui; ce scrie **Claude** se face în sesiunea 2 a F5 (D-36, D-67: Resend și domeniul la final).

## A. Conținut (înainte de domeniu)

| # | Ce | Cine | Stare la 25.11.2026 |
|---|---|---|---|
| A1 | **0 elemente provizorii** (contorul din panou). Rămase: categoriile din Bucătărie (fără fotografii), saloanele, camerele, serile-exemplu, paginile legale | Alin | deschis |
| A2 | **Insigna Wine Spectator:** fișierul oficial, cu nivelul și anul corecte (D-20, D-68). Bifa „În datele pentru Google” e pusă (F5) | Alin | deschis (insigna actuală: Grand Award 2027, de confirmat) |
| A3 | **Textul juristului** pentru Termeni, Confidențialitate, Cookies: firma, CUI, operatorul de date, termenul de păstrare (D-59). Cookies și Confidențialitate au varianta pentru Trattoria (D-80), cu parantezele drepte de completat | Alin | deschis |
| A4 | **Termenul de păstrare a cererilor:** 12 luni (G14-1, pus prin seed, D-79); același termen în Confidențialitate (G15-1) | Alin | termen pus; textul, deschis |
| A5 | **Verificarea englezei** (F4-7) | Alin | deschis |
| A6 | **Fotografiile reale** pentru categoriile din Bucătărie, saloane, camere | Alin | deschis |
| A7 | **Clipul cursului de pizza cu sunet** (D-73) și **PDF-ul listei de vinuri** (D-69) | Alin | deschis |
| A8 | **Galeria de Crăciun** de pe Acasă înapoi la cea de dinainte, după sărbători (D-77) | Claude, la cererea lui Alin | programat |

## B. Tehnic (înainte de domeniu)

| # | Ce | Cine | Stare |
|---|---|---|---|
| B1 | **`CRON_SECRET`** în Vercel (Production, Sensitive): pornește ștergerea zilnică a cererilor mai vechi de 12 luni | Alin | **gata** (25.11.2026; verificat: adresa răspunde 401 fără cod, înainte 404) |
| B2 | **Curățenia importului (D-75):** `MEDIA_IMPORT_TOKEN` șters din Vercel (adresa răspunde apoi 404), secretul „Cod import galerie Trattoria” șters din mediul ANNA-Restaurante, folderul Drive pe „Restricted” | Alin | amânat la cererea lui Alin |
| B3 | **Resend:** domeniul de trimitere verificat în DNS, `RESEND_API_KEY`, `EMAIL_FROM`; emailurile pentru toate formularele (ADR-009); fotografia bonului la sesizări ca atașament (G6-3) | Alin (DNS, cheie) + Claude (cod) | **codul gata (D-86, 04.12.2026) și pe producție (PR 4, `976cf10`, 15:38 UTC; migrația rulată)**; pașii: `docs/f5/2026_12_04_Trattoria_Resend_Pasi.md`; **domeniul `mail.davittoria.ro` verificat în Resend (D-87, 16:07 UTC; rădăcina e în alt cont, G17-7)**; **cheia și `EMAIL_FROM` puse de Alin (16:18 UTC), republicat 16:21 UTC (`dpl_4KzdNVKFGmx5MeNLCjxunHmGzoeC`), jurnalul build-ului fără „No email adapter provided” → B3 gata (valoarea `EMAIL_FROM` se confirmă la B4)** |
| B4 | **Un email real primit** la `rezervari@hotelanna.ro` și la fiecare destinatar (D-51); planul gratuit Resend: 100 de emailuri pe zi, fiecare copie se numără (G17-4: ~14 cereri pe zi) | Claude + Alin | **probat 04.12.2026, 16:59 UTC („go echipă”):** sesizare cu fotografie + întrebare de pe `www.davittoria.ro`, ambele „Email trimis” în panou și `delivered` în Resend (< 1 s) la cei 5 destinatari + 2 în copie, de la `rezervari@mail.davittoria.ro`; 14/100 emailuri pe zi consumate |

## C. Ziua lansării (domeniul)

| # | Ce | Cine |
|---|---|---|
| C1 | Domeniul `davittoria.ro` (și `www`) adăugat în proiectul Vercel; DNS mutat de pe vechiul hosting; `davittoria.ro` → 308 → `www.davittoria.ro` (adresa canonică e `www`, G16-1, GO de la Alin pe 04.12.2026). **Gata (04.12.2026, D-86):** DNS-ul e pe serverele Vercel (ns1/ns2.vercel-dns.com), `www.davittoria.ro` răspunde 200 cu site-ul nou, `davittoria.ro` 308 → `www`. **Atenție:** zona DNS nu are MX/SPF: căsuțele `@davittoria.ro`, dacă existau, nu mai primesc mesaje (G17-1) | Alin + Claude |
| C2 | Panou → Restaurante → Trattoria → „Adrese pe care se servește site-ul”: `davittoria.ro`, `www.davittoria.ro`. **Gata (D-83, 04.12.2026)**, plus `*.vercel.app` pentru adresele Vercel ale proiectului | Claude |
| C3 | **`ALLOW_INDEXING=true`** în Vercel (Production), apoi republicare. Verificat: fără `noindex` pe domeniu, `robots.txt` cu `Allow` și `Sitemap`, adresa `*.vercel.app` rămâne neindexată. **04.12.2026:** încă `noindex` pe domeniu (`robots.txt`: `Disallow: /`); momentul îl decide Alin (G17-5) | Alin + Claude |
| C4 | **Redirecționările** de pe adresele vechi, probate pe domeniu (16 adrese, `docs/f5/2026_11_25_Trattoria_Adrese_vechi.md`). **Gata (04.12.2026, D-86):** 13 din 13 adrese redirecționate ajung la destinație pe `www.davittoria.ro` (menu-ul extern într-un salt, celelalte în două: Next scoate „/” de la final, apoi redirecționarea); cele 3 păstrate răspund 200 | Claude |
| C5 | **ialoc pe domeniul final:** fereastra, rezervarea cu data serii; domeniul permis în configurarea widgetului (https://v2.ialoc.ro/widget-setup/4385), dacă ialoc o cere | Claude + Alin |
| C6 | **Lighthouse mobil pe domeniu:** `/`, `/en`, `/zh` (G11-3); ținte ≥ 85 / ≥ 95. **04.12.2026 (D-86), mediane din 5:** Acasă **83** (77–89; sub țintă cu 2; pe adresa Vercel era 86), `/en` **88**, `/zh` **86** (atinsă); accesibilitate 100, CLS 0. Acasă se re-măsoară la lansare | Claude |
| C7 | Toate formularele probate cap-coadă, cu emailul primit | Claude + Alin | **parțial, 04.12.2026:** Sesizare (cu fotografie) și Întrebare probate pe producție cu emailul livrat (B4); Eveniment privat, Curs de pizza și Cazare au aceeași cale de cod (186/186 teste) și se probează la lansare sau la „go” (7 emailuri pe cerere) |
| C8 | **Google:** Rich Results Test pe `/` (Restaurant) și `/petreceri` (Event); Search Console cu domeniul și sitemap-ul `https://www.davittoria.ro/sitemap.xml` (canonic `www`, G16-1); Google Business Profile cu adresa site-ului | Alin + Claude |
| C9 | **Statistici (D-79):** Google Analytics cu banner, eticheta `GT-NCLXCCBJ` a site-ului vechi; pornește singur pe domeniu. De verificat pe domeniu: 0 cereri către Google înainte de „Accept”, apoi pagina vizualizată în Google Analytics (Rapoarte → În timp real) și numele cookie-ului `_ga_<ID>` trecut în politica de cookies | Claude + Alin |
| C10 | Vechiul hosting oprit abia după ce DNS-ul s-a propagat și redirecționările merg | Alin |

## D. După lansare

- Prima săptămână: erorile din Vercel (runtime) verificate zilnic.
- R2 (D-33): efectele sezoniere, sunetul de fundal, 3D, comutatorul de temă.
- Etapa 2 (PLAN): al doilea restaurant în panou.

---

100% AI Solutions & Agentic Work-Flows for SMEs
Made with ❤️ by BizTech Consulting SRL
Alin Labau - AI Project Manager | +40 772 295 031 | www.biztech.ro
