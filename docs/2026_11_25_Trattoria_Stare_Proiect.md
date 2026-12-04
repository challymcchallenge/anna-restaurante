# Starea proiectului și predarea către sesiunea următoare

Trattoria da Vittoria · 25.11.2026 (actualizat la sfârșitul F5, sesiunea 1, D-78; completat pe 04.12.2026 cu D-83, D-84, D-85 și D-86) · scris la cererea lui Alin, ca sesiunea nouă să pornească din fișiere, nu din memoria conversației.

## Concluzia

- **04.12.2026, 16:59 UTC (D-87, B4/C7 probate): emailurile cererilor merg cap-coadă pe producție.** **Proba B4/C7 (04.12.2026, 16:59 UTC, la „go echipă”): 2 cereri de pe `www.davittoria.ro`, 2 emailuri livrate.** Sesizare cu fotografia bonului (JPEG 3,90 MB → 0,7 MB în browser; cererea 2) și Întrebare (cererea 3): pe amândouă „Email trimis”, fără eroare; Resend: `delivered` în < 1 s, de la `Trattoria da Vittoria <rezervari@mail.davittoria.ro>` (deci `EMAIL_FROM` e corect), către cei 5 destinatari + 2 în copie din panou, „Răspunde” către vizitator, atașamentul `bon-proba.jpg` menționat în corp și atașat, linkul către cerere în panou. Consum Resend: 14/100 pe zi (2 cereri × 7 adrese). **G17-7 lămurită (Alin: „Nu am pus eu înregistrările Resend”):** cele 3 înregistrări pentru rădăcină au fost create la 16:00:42 UTC, în aceeași secundă cu apelul `create-domain davittoria.ro` al lui Claude (16:00:43 UTC, cel refuzat cu 403), deci le-a scris integrarea Resend ↔ Vercel din contul lui Alin în timpul acelui apel, nu o persoană. Nu servesc la nimic (domeniul n-a fost creat în contul lui Alin) și publică o cheie DKIM de origine neclară → **propunere: ștergerea lor** (Claude, la „go”). Rămân: ștergerea celor 2 cereri de probă din panou, decizia G17-4 (planul Resend), calea B pentru rădăcină (opțional), PR 5 (docs) la „go”.
- **04.12.2026, 16:21 UTC (D-87, continuare): variabilele Resend sunt în Vercel, producția e republicată; B4/C7 așteaptă „go”.** La „Variabilele sunt puse, republică”: `RESEND_API_KEY` și `EMAIL_FROM` există în Vercel (Production + Preview, Sensitive, 16:18 UTC; valorile nu se citesc). Republicarea `dpl_4KzdNVKFGmx5MeNLCjxunHmGzoeC` (redeploy al `976cf10`, fără cache) e READY la 16:21 UTC pe `www.davittoria.ro`; migrația: nimic nou; **jurnalul build-ului nu mai arată „No email adapter provided”**, deci adaptorul Resend e activ. Proba B4/C7 n-a fost trimisă: destinatarii din panou sunt 5 adrese ale echipei + 2 în copie pe fiecare subiect (3 la cazare), așa că Claude așteaptă „go”-ul lui Alin (anunță echipa sau pune temporar doar adresa lui). G17-3 închisă.
- **04.12.2026, 16:07 UTC (D-87): Resend trimite de pe `mail.davittoria.ro`.** G17-1 închisă („nu existau căsuțe”). Rădăcina `davittoria.ro` e înregistrată în alt cont Resend (adăugarea și revendicarea, refuzate cu 403), așa că la „A acum și B în paralel” Claude a creat `mail.davittoria.ro` în Resend (`eu-west-1`) și a pus 4 înregistrări + DMARC în DNS-ul Vercel; **domeniul e „Verified”**. **Rămân la Alin:** cheia API (Sending access, `mail.davittoria.ro`) și `EMAIL_FROM` = `rezervari@mail.davittoria.ro` în Vercel (Production), apoi republicarea (Claude, la mesajul lui), apoi B4/C7. În paralel, calea B (rădăcina) prin suportul Resend: G17-7; de lămurit și cele 3 înregistrări Resend pentru rădăcină apărute în DNS la 16:00:42 UTC, nepuse de Claude. PR 5 (docs) deschis.
- **04.12.2026, 15:38 UTC (D-86, partea 2 începută): PR 4 îmbinat pe `main`** (squash, `976cf10`) la „go”-ul lui Alin. Publicarea pe producție a rulat migrația `20261204_135451_f5_s2_bon` (143 ms; coloana `attachment_name` e în baza de producție), seed-ul n-a schimbat nimic; `www.davittoria.ro/formular-de-reclamatie` arată câmpul „Fotografia bonului”, `/admin` răspunde pe domeniu. Jurnalul build-ului: „No email adapter provided” → `RESEND_API_KEY` lipsește încă (G17-3). **Pașii pentru Resend, pas cu pas, cu „cine face ce”: `docs/f5/2026_12_04_Trattoria_Resend_Pasi.md`.**
- **04.12.2026 (D-86): F5, sesiunea 2, partea 1.** Emailurile cererilor sunt în cod (ADR-009): fiecare cerere salvată pleacă prin adaptorul Resend la destinatarii din panou, cu copie, „Răspunde” către vizitator, numele restaurantului ca expeditor; rezultatul se vede pe cerere („Email trimis” / „Eroare la trimitere”). Fotografia bonului la sesizări (G6-3): câmp nou, micșorare în browser, atașament în email, pe server doar numele (migrația `20261204_135451_f5_s2_bon`). **Domeniul e live:** DNS-ul `davittoria.ro` e pe Vercel, `www.davittoria.ro` servește site-ul nou (încă `noindex`); C4 (13/13 adrese vechi), C5 (ialoc se deschide pe domeniu), C9 (Google Analytics pornește după „Accept”, cookie `_ga_1VRRZDQYG8`) probate pe domeniu; **Lighthouse mobil pe domeniu (C6, mediane din 5):** Acasă 83 (77–89, cu 2 sub țintă; pe adresa Vercel era 86), `/en` 88, `/zh` 86 (atinsă; G11-3 nu mai e nevoie); accesibilitate 100, CLS 0. **Teste: 186/186** (39 de fișiere), tsc 0, lint 0 erori, build OK. **Rămân la Alin (G17):** căsuțele `@davittoria.ro` (zona DNS n-are MX!), domeniul în Resend + DNS, `RESEND_API_KEY` și `EMAIL_FROM` în Vercel, `ALLOW_INDEXING`. Raportul: `docs/f5/2026_12_04_Trattoria_F5_Sesiunea2.md`.
- **04.12.2026 (D-84, D-85): PR 2 și PR 3 îmbinate pe `main`** (squash, la cererea lui Alin). D-84: `pnpm lint` 0 erori. D-85: seed-ul aplică `collections` înaintea `lists`, deci o bază creată de la zero primește și `/valori-nutritionale` (testul `f3-pasul-10` trecea doar pe baze evoluate). **Teste: 175/175** (38 de fișiere), tsc 0 erori, lint 0 erori. Toate cele trei decizii din 04.12.2026 (D-83, D-84, D-85) sunt pe `main`; ramurile `biztech/vigilant-darwin-4gdj1b` și `biztech/determined-fermat-8c6czs` pot fi șterse.
- **04.12.2026 (D-83):** captura din panoul Vercel arăta „Niciun restaurant configurat”: restaurantul se găsea doar prin potrivire exactă a adresei. Acum „Adrese pe care se servește site-ul” acceptă `*.vercel.app`; pe producție Trattoria are `www.davittoria.ro`, `davittoria.ro`, `*.vercel.app`. **Codul: ramura `biztech/determined-planck-noqy8w` (PR 1), împins pe `main` cu „go” de la Alin.** Alin a pus domeniile în Vercel; `davittoria.ro` → 308 → `www.davittoria.ro`, canonic `www` (G16-1, „go”); DNS-ul nu e mutat. Mediul local al acestei sesiuni: bază nouă, seed aplicat; pe ea `f3-pasul-10` pică și fără D-83 (de cercetat).
- **F5, sesiunea 1 e gata și pe producție (D-78).** Rămâne **sesiunea 2**: emailurile prin Resend, domeniul, lansarea (GATE 5). Raportul: `docs/f5/2026_11_25_Trattoria_F5_Sesiunea1.md`.
- Sesiunea 1: date structurate (Restaurant cu premiul, WebSite, serile ca Event), sitemap pe limbi (77 de adrese), Open Graph propriu pe fiecare pagină, redirecționările de pe davittoria.ro (16 adrese citite), ștergerea automată a cererilor (12 luni, pornită: `CRON_SECRET` pus de Alin, verificat 401), auditul de finisare 16 → 18/20, ghidul editorului, checklist-ul de lansare. **Proba de navigare prin linkuri pe producție: 2.288 de clicuri în 7 limbi, 0 greșite.**
- **Lighthouse mobil după F5 (producție, 5 rulări, mașina liberă):** Acasă 89, `/en` 89, `/zh` 80 (G11-3, se re-măsoară pe domeniu); accesibilitate 100, CLS 0. **Teste: 155/155** (33 de fișiere).
- **G14 rezolvate (D-79):** cererile se păstrează 12 luni; **Google Analytics cu banner de cookies**, cu eticheta `GT-NCLXCCBJ` a site-ului vechi, doar după „Accept” și doar pe domeniul propriu (pe adresa temporară bannerul apare, statisticile nu se încarcă).
- **G15-1 rezolvat (D-80):** paginile Cookies și Confidențialitate au varianta pentru Trattoria, „Provizoriu” până completează juristul ce e între paranteze drepte.
- **F0–F4 sunt gata, pe producție. GO pentru F5 primit (D-67)**, cu o schimbare de ordine: **Resend și domeniul se conectează la final**, după tot restul.
- **După GATE 4 au venit 12 cereri și reparații (D-66 … D-77)**, toate publicate și verificate pe producție (tabelul de mai jos).
- **D-72 a reparat un bug serios:** din F4 până la D-72, pe Vercel, linkurile interne către paginile în română schimbau adresa, dar afișau Acasă până la reîncărcare. Acum merg.
- **Cifre (producție, Lighthouse mobil):** Acasă mediana 86 (5 rulări după D-71), `/catalog-vinuri` 91, `/en` 89, `/zh` 82 (acceptat, G11-3, se re-măsoară în F5); accesibilitate 100, CLS 0. **Teste: 138/138** (29 de fișiere). tsc și lint: 0 erori.
- **G12 rezolvate (D-76):** coperta e din nou pe slideshow; cadrele se derulează și cu „Reducere mișcare” (instant, cu pauză).

## Unde e totul

| Ce | Unde |
|---|---|
| Site (producție) | https://www.davittoria.ro (din 04.12.2026; adresa Vercel https://anna-restaurante-alinlabau-9308s-projects.vercel.app rămâne) |
| Panou | https://www.davittoria.ro/admin (și https://anna-restaurante-alinlabau-9308s-projects.vercel.app/admin) |
| Cod | GitHub `challymcchallenge/anna-restaurante`, ramura `main` (D-08); sesiunile D-83 și D-86: `biztech/determined-planck-noqy8w` (PR #1, pe `main`; PR #4, îmbinat pe `main` pe 04.12.2026 15:37 UTC, squash `976cf10`); sesiunea D-84 (lint): `biztech/vigilant-darwin-4gdj1b` (PR #2, îmbinat pe `main` la 03:51 UTC); sesiunea D-85 (seed): `biztech/determined-fermat-8c6czs` (PR #3, îmbinat pe `main` pe 04.12.2026); sesiunile anterioare: `biztech/dazzling-rubin-m26pdx` |
| Deciziile | `docs/DECISIONS.md` (ultima: D-87) |
| Întrebări deschise | `docs/OPEN-QUESTIONS.md` (**G17-1 … G17-6 noi, 04.12.2026:** căsuțele de email, Resend, `EMAIL_FROM`, planul, indexarea, confirmarea către vizitator; rămân și cele vechi) |
| Ce lipsește de la Alin | `docs/materiale-necesare.md`, secțiunea „Ce așteaptă de la Alin” de mai jos |
| Ultima migrație | `20261204_135451_f5_s2_bon` (coloana „Fotografia bonului” la Cereri primite) |
| F5 | Planul `docs/2026_11_25_Trattoria_F5_Plan.md`, raportul sesiunii 1 `docs/f5/2026_11_25_Trattoria_F5_Sesiunea1.md`, **raportul sesiunii 2 (partea 1) `docs/f5/2026_12_04_Trattoria_F5_Sesiunea2.md`**, auditul `docs/f5/2026_11_25_Trattoria_Audit_F5.md`, adresele vechi `docs/f5/2026_11_25_Trattoria_Adrese_vechi.md` |
| Ghidul editorului, checklist-ul | `docs/2026_11_25_Trattoria_Ghid_Editor.md`, `docs/2026_11_25_Trattoria_Checklist_Lansare.md` |
| Raportul F4 | `docs/2026_11_25_Trattoria_F4.md` |
| Raportul F5, sesiunea 1 (HTML, privat) | https://claude.ai/artifact/WPqR2GLALuLnmtKHexFkhZ |
| Raportul F5, sesiunea 2, partea 1 (HTML, privat; 04.12.2026) | https://claude.ai/artifact/Draa3g9VooTc6NUHxM8Lp6 (în repo: `docs/f5/2026_12_04_Trattoria_F5_Sesiunea2.html`) |
| Ghidul editorului (HTML, privat) | https://claude.ai/artifact/45BL6VdJMtaUea1bxX3Ujp |
| Manualul de utilizare (26.11.2026, D-82) | `docs/manual/2026_11_26_Trattoria_Manual_Utilizare.html` și `.pdf` (57 de pagini); generatorul în `scripts/manual/` |
| Playbook-ul proiectului (26.11.2026) | `docs/playbooks/2026_11_26_Trattoria_Playbook_Proiect.md` (+ `.html`); pagina: https://claude.ai/artifact/UtWSXDK2rGUhp9sV5nsndU |
| Raportul GATE 4 | `docs/2026_11_25_Trattoria_GATE4.md` și pagina HTML privată https://claude.ai/artifact/YTzaimKk6noRhFqDrDRgmM |
| Raportul GATE 3 (pagină HTML, privată) | https://claude.ai/artifact/Jz61TqNb2Mzskz1B34ZXUP |

Vercel: proiectul `prj_fUZFnSKhbgQ253uFVnheAfPFswnR`, echipa `team_lDyFQlTkuMOZxQFCMMH1ZZnX`, regiunea dub1. La fiecare publicare, build-ul rulează `payload migrate`, seed-ul (`scripts/seed-starter.ts`) și completarea traducerilor (`scripts/translate-repair.ts`). Supabase: proiectul `fmkqpdwqvpwspsxmmkxh`, bucket-ul `media` public, fără restricții de tip sau mărime (verificat 25.11.2026).

## Ce s-a schimbat după GATE 4

| # | Pe scurt |
|---|---|
| D-66 | Fotografiile demo Wikimedia și nota „Fotografii provizorii” din footer, scoase; galeria fără elemente nu apare |
| D-67 | G11 (cookies rescris pentru Trattoria, „Provizoriu”; numele categoriilor se traduc; `/zh` 82 acceptat); insigna premiului acceptă orice imagine; clipurile își păstrează sunetul; clipul cursului în locul fotografiei pe pagina cursului (9:16); pictograma de filă = logo-ul original; sliderul Bucătăriei până la 20 de categorii |
| D-68 | Insigna Wine Spectator Grand Award 2027, pusă prin seed, cu transparență; unealta de încărcare păstrează ca PNG fotografiile cu pixeli transparenți |
| D-69 | Insigna oficială de 2 ori mai mare (hero 144/192, Vinuri 240, footer 112 px); tipul „Document PDF” în Biblioteca media; câmpul „Lista de vinuri în PDF” (Pagina Acasă → Vinuri) și butonul „Descarcă PDF” pe `/catalog-vinuri`, în 7 limbi |
| D-70 | Pe telefon, umbra de jos a copertei mai ușoară (72/58/20 %, contrast măsurat: titlu ≥ 3,25:1, subtitlu ≥ 5,06:1); bara fixă de jos doar cu „Rezervă o masă” și „Meniu” |
| D-71 | Slideshow-ul la 3 s, editabil (Pagina Acasă → Hero → „Durata unui cadru”); clipul cursului de pizza și pe Acasă, în colaj lângă fotografie: nu se descarcă până la ecran, pornește fără sunet, butoane de pauză și sunet; comutator „Arată clipul și pe Acasă” |
| D-72 | **Bug reparat:** pe Vercel, cererile routerului au sufix (`/galerie.rsc`, `/galerie.segments/_tree.segment.rsc`, Acasă `/index.rsc`); rescrierea românei le rata și cădeau pe `/[lang]` cu „lang = galerie”. Regula din `next.config.ts` le trimite acum la `/ro/…`. Test `f4-d72` |
| D-73 | **Clipul fără sunet:** conversia copiază acum sunetul ca atare, verifică pistele aruncate și spune în panou („Codec și sunet”) dacă clipul are sunet. Clipul de pe site n-are pistă audio deloc; trebuie reîncărcat, cu fila panoului redeschisă |
| D-74 | **Eroare în panou** la „Text complet (pagina cursului)” (Lexical #17): textul din seed (D-54) avea un subtitlu, editorul n-avea titluri. Câmpul are acum H2 și H3; test care oprește repetarea |

## Ce așteaptă de la Alin

**04.12.2026, D-86 (F5, sesiunea 2), în ordine:**

1. **G17-1, acum:** `davittoria.ro` avea căsuțe de email? Zona DNS de pe Vercel are doar înregistrările Vercel; fără MX, mesajele către `@davittoria.ro` se pierd. Dacă da: înregistrările MX/SPF ale furnizorului de email, în Vercel → Domains → davittoria.ro → DNS Records (https://vercel.com/alinlabau-9308s-projects/~/domains/davittoria.ro).
2. ~~G17-1, G17-2~~ **rezolvate (D-87):** `mail.davittoria.ro` verificat în Resend; rădăcina e în alt cont (G17-7, calea B: suportul Resend, textul în `docs/f5/2026_12_04_Trattoria_Resend_Pasi.md`). Vechiul text: **G17-2:** domeniul `davittoria.ro` în Resend (https://resend.com/domains, regiunea `eu-west-1`) și cele 3–4 înregistrări DNS cerute, în Vercel; sau „go” și le adaug eu (Resend + DNS Vercel, fără secrete).
3. ~~G17-3~~ **făcut (16:18 UTC):** `RESEND_API_KEY` și `EMAIL_FROM` în Vercel; republicat 16:21 UTC. ~~B4/C7~~ **probate la 16:59 UTC („go echipă”): 2 cereri, 2 emailuri livrate la 5 + 2 adrese, cu fotografia bonului atașată.** De șters cele 2 cereri de probă din https://www.davittoria.ro/admin/collections/submissions (sau „go” și le șterg eu). **G17-7:** „go” pentru ștergerea celor 3 înregistrări Resend orfane de pe rădăcină (`resend._domainkey`, `send`, `rsend`), scrise de integrarea Resend ↔ Vercel la 16:00:42 UTC.
4. **G17-4:** planul Resend față de cei 7 destinatari pe cerere (~14 cereri pe zi pe planul gratuit).
5. **G17-5:** `ALLOW_INDEXING=true` când decizi lansarea (apoi republicare; C3).

**04.12.2026, D-83:** PR 1 împins pe `main` cu „go” și publicat (03:25 UTC). **Verificat pe producție:** `anna-restaurante.vercel.app`, aliasul echipei, aliasul `git-main` și adresa publicării (`anna-restaurante-fq6rogdz6-…`, cea folosită de captura din panoul Vercel) arată site-ul: titlul „Trattoria da Vittoria · The Best Restaurant in Town”, 0 apariții ale paginii „Niciun restaurant configurat”. G16-1 răspuns („go”): `www` canonic. **PR 2 (lint, D-84) și PR 3 (seed, D-85) aduse la zi de Claude**, cu numerele noi și conflictele rezolvate; PR 3 conține și PR 2. **Îmbinate pe `main` pe 04.12.2026:** PR 2 (squash, 03:51 UTC), apoi PR 3 (squash, la cererea lui Alin, după ce `main` a fost îmbinat în ramură de două ori și suita a trecut 175/175). Publicarea pe producție rulează seed-ul, care nu schimbă nimic acolo (toate cheile sunt în jurnal).

0. **Din F5 (noi):** parantezele drepte din Cookies și Confidențialitate, la jurist (D-80); opțional „Nivel de preț (pentru Google)” în Setări → Integrări. Lista completă, în ordine: `docs/2026_11_25_Trattoria_Checklist_Lansare.md`.
1. **PDF-ul listei de vinuri:** Biblioteca media → Creează → „Ce încarci?” → „Document PDF” → „Alege și convertește” → Salvează; apoi Pagina Acasă → Vinuri → „Lista de vinuri în PDF” → Salvează (D-69).
2. **Clipul cursului de pizza (D-73):** cel de pe site n-are pistă audio. Închide și redeschide fila panoului (codul nou), reîncarcă originalul din Biblioteca media, verifică „Codec și sunet” = „cu sunet”, apoi alege clipul la Pagina Acasă → Cursuri de pizza → „Clip principal” (sau scoate-l pe cel vechi din galerie). Spune din ce browser încarci.
3. **Verificarea englezei** (F4-7), **textul juristului** pentru paginile legale (cookies e „Provizoriu”) și **fotografiile reale** pentru categoriile din Bucătărie, saloane și camere (galeria e gata, D-75; le poți alege din Biblioteca media).
4. La lansare: **fișierul oficial Wine Spectator**, cu nivelul și anul corecte (D-20, D-68).

**De ținut minte:** pe Acasă, galeria arată fotografiile de Crăciun până după sărbători (D-77). Revenirea: la cererea lui Alin, din `docs/f4/2026_11_25_Trattoria_Acasa_inainte_de_sarbatori.json`.

## Ce urmează, pe faze

- **F4:** gata, cu cererile D-66 … D-72. Efectele, sunetul, 3D și tema sunt mutate după lansare (D-33).
- **F5, sesiunea 1:** gata (D-78).
- **F5, sesiunea 2, partea 1 (04.12.2026, D-86): gata în cod** — emailurile prin Resend (ADR-009), fotografia bonului (G6-3); pe domeniu probate C4, C5, C9 și Lighthouse (C6: Acasă 83, `/en` 88, `/zh` 86). **Partea 2 (după răspunsurile G17):** domeniul `davittoria.ro` în Resend, cheia și `EMAIL_FROM` în Vercel, B4 (emailuri reale primite), `ALLOW_INDEXING=true` (C3), C7, C8 (Search Console, Business Profile), curățenia importului (B2, D-75), GATE 5.
- **La final:** playbook-ul proiectului în vault-ul Obsidian, după standardul de denumire.

## Importul în masă al fotografiilor (D-75, gata)

**Gata (25.11.2026):** 122 de elemente în galerie pe producție (106 fotografii noi, 5 clipuri cu sunet, 11 refolosite), 8 pe Acasă; Lighthouse Acasă mediana 90. **Importul rămâne deschis** (Alin poate adăuga fotografii): `MEDIA_IMPORT_TOKEN` în Vercel, secretul în mediul ANNA-Restaurante și folderul Drive public rămân până la lansare; ștergerea lor intră în checklist-ul de lansare (F5). Pentru fotografii noi: le pune în același folder Drive, iar Claude rulează din nou pașii din `scripts/import/README.md` (doar ce e nou). Istoric: Alin a dat GO (H11 Il Ritmo, H11 Kinder și B10 intră; din grupul sanitar rămân C4 și C10; varianta A). Adresa `/api/media-import` e publicată; `MEDIA_IMPORT_TOKEN` e pus de Alin în Vercel (Production, Sensitive), iar același cod e salvat ca secret de rețea al mediului ANNA-Restaurante (antet `x-import-token`). Urmează: republicarea, încărcarea cu `scripts/import/upload.mjs` (111 fișiere, 122 de elemente de galerie) și curățenia (variabila din Vercel, secretul din mediu, folderul Drive pe „Restricted”). Înainte de GO: fotografiile erau descărcate, convertite și analizate. Raportul pentru „GO” e aici: https://claude.ai/artifact/HqvuobpDTZ7g17h5BRzVk6. Se așteaptă răspunsul lui Alin la propuneri și la G13-5 (cum se încarcă). Fișierele convertite erau doar în containerul sesiunii; se refac după `scripts/import/README.md`.

### Propunerea inițială

Alin are multe fotografii într-un dosar local și încărcarea una câte una durează prea mult. Propunerea (de aprobat, întrebările G13 din `docs/OPEN-QUESTIONS.md`):

1. **Transferul** (G13-1): dosar Google Drive citit prin conector, sau dosarul local prin Remote Control, sau .zip.
2. **Duplicatele:** identice (SHA-256) și aproape identice (amprentă perceptuală, de exemplu dHash), inclusiv față de fotografiile deja în Biblioteca media de pe producție. Se păstrează varianta cu rezoluția cea mai mare.
3. **Calitatea:** rezoluția față de formatul locului (HERO, CARD-L 1800 × 1200, GAL 1600 px pe latura lungă), fotografii neclare sau întunecate, semnalate.
4. **Clasificarea:** Claude se uită la fiecare fotografie (planșe cu miniaturi) și propune locul: cadre de copertă, galerie (pe categoriile din panou), categoriile din Bucătărie, saloane, camere, cursul de pizza, seri; plus textul alternativ în română (de verificat) și semnalarea copiilor din imagine (G13-4).
5. **Raportul pentru aprobare:** o pagină HTML cu miniaturile grupate pe locul propus, duplicatele și semnalările. Nimic nu se încarcă înainte de „GO”.
6. **Conversia:** cu același cod ca butonul „Alege și convertește” (`convert.ts`, rulat în Chromium; HEIC prin heic-to, clipurile cu sunet, D-73), deci rezultatul e identic cu încărcarea din panou.
7. **Încărcarea** (G13-5): prin punctul de import temporar cu token, apoi legarea în câmpuri (galerie, categorii …); traducerea textelor alternative merge la build. Tokenul se șterge după import.

## Note tehnice pentru sesiunea nouă

- **Local:** Postgres 16 în container. Dacă serverul nu pornește cu `ECONNREFUSED 5432`: `pg_ctlcluster 16 main start`. Apoi `pnpm dev` (port 3000). Valorile din `.env.local` nu se citesc și nu se afișează; pentru date se folosesc scripturi temporare `pnpm payload run scripts/tmp-x.ts`, șterse după. Local, fișierele media stau pe disc (`media/`), nu în Supabase.
- **Verificări:** `pnpm exec tsc --noEmit`, `pnpm lint` (0 erori; avertismentele sunt vechi; scripturile `.cjs` din `scripts/` sunt scutite de `no-require-imports` prin `eslint.config.mjs`, D-84), `pnpm vitest run --config ./vitest.config.mts` (186/186, 39 de fișiere, 04.12.2026, după D-86), `pnpm build`.
- **Seed-ul pe o bază nouă (D-85, 04.12.2026):** `collections` se aplică înaintea `lists`. Până la D-85 era invers, iar pe o bază creată de la zero lista F5 de redirecționări umplea colecția și `applyOnce` sărea `/valori-nutritionale` (testul `f3-pasul-10` pica). Dacă un test de seed pică doar pe o bază nouă, compară raportul `[seed]` cu cel de pe producție: o cheie de colecție care lipsește din raport, dar apare în `starterContentLog`, înseamnă colecție notată fără să fie creată.
- **Build de producție local:** `pnpm build && npx next start -p 3100`. Atenție: **rutarea Vercel diferă de `next start`** (sufixele `.rsc` / `.segments`, D-72). Ordinea exactă a rutelor primită de Vercel se vede cu un adaptor de diagnostic: un modul cu `onBuildComplete(ctx)` care scrie `ctx.routing` într-un fișier, rulat cu `NEXT_ADAPTER_PATH=<modul> pnpm build`.
- **Next 16 în dev:** dacă paginile arată date vechi, oprește serverul și șterge `.next/dev/cache/fetch-cache`. Scripturile `payload run` nu pot goli cache-ul Next (`revalidateTag` merge doar într-o cerere Next).
- **Contrast:** `node scripts/f2/contrast-measure.mjs <url> <etichetă> <out.json>`; medalionul din antet dă rezultate false la derulare, se repetă cu `.site-header` ascuns (D-62). Pentru textul de pe copertă (D-70): fundalul fotografiat cu textul ascuns, pe fiecare cadru, percentila 95 a luminozității din spatele textului.
- **Lighthouse:** `CHROME_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx -y lighthouse@13.6.0 <url> --quiet --chrome-flags="--headless=new --no-sandbox" --only-categories=performance,accessibility --output=json --output-path=<fișier>`. Rezultatele variază mult din TBT (200–500 ms): minim 5 rulări, se raportează mediana. SEO 66 pe adresa temporară e intenționat (`noindex`, ADR-012).
- **Playwright:** scripturile din afara proiectului au nevoie de `NODE_PATH="$(npm root -g):$PWD/node_modules"` ca să găsească `playwright` și `sharp`.
- **Seed-ul** nu e tranzacțional: la o eroare rămâne aplicat pe jumătate și se reia la rularea următoare. Schimbările de conținut pe producție merg prin „swaps” cu versiune; `mediaFill` acceptă `replace` (D-68); codul: `src/seed/starter.ts`.
- **Desenele decorative** se regenerează cu `python3 scripts/f3/generate-decor.py` (ieșire în `public/decor`).

## Note tehnice F5

- **Emailurile cererilor (D-86):** `src/lib/requests/email.ts` (`buildRequestEmail`, `validateReceipt`, `sendRequestEmail`), legate în `src/app/(frontend)/[lang]/contact/actions.ts` după `payload.create`. Adaptorul `@payloadcms/email-resend` trimite JSON la `api.resend.com/emails`: atașamentele merg în base64, nu ca Buffer. Fără `RESEND_API_KEY`, Payload folosește adaptorul „console” (`payload.email.name === 'console'`): emailul apare în jurnal, iar cererea primește „Eroare la trimitere: RESEND_API_KEY lipsește”. Probă locală cap-coadă: build + `next start -p 3100`, Playwright trimite sesizarea cu o fotografie de 3000 × 4000 px, care se micșorează în browser (`createImageBitmap` + canvas, 1600 px JPEG) înainte de a pleca; cererea de probă se șterge după. Corpul acțiunilor de server: `experimental.serverActions.bodySizeLimit = '5mb'` în `next.config.ts` (Vercel oprește oricum peste 4,5 MB).
- **SEO:** `src/lib/site/seo.ts` (`pageMetadata`, `restaurantLd`, `websiteLd`, `eventsLd`, `sitemapEntries`), `src/components/site/JsonLd.tsx`, `src/app/sitemap.ts`. Funcțiile pure de limbă stau în `src/lib/site/alternates.ts` (fără `next/root-params`, ca să poată fi testate); `locale.ts` le re-exportă.
- **Redirecționări:** `src/app/(frontend)/[lang]/[slug]/[...rest]/page.tsx` (adrese cu mai multe segmente), `getRedirect()` în `data.ts`, `normalizeOldPath()` în `src/lib/redirect-path.ts`. Seed: `lists` acceptă `keepPlaceholders` (colecții fără „Provizoriu”).
- **Cereri vechi:** `src/lib/requests/cleanup.ts`, `GET /api/cleanup-requests`, `vercel.json` → `crons` (02:23 UTC). `CRON_SECRET` pus de Alin pe 25.11.2026 (Production, Sensitive): fără cod sau cu cod greșit, 401. Raportul fiecărei rulări apare în jurnalul Vercel („[cereri] ștergerea automată”).
- **Statistici (D-79):** `src/components/site/CookieConsent.tsx` (bannerul, `useSyncExternalStore` peste `localStorage`, gtag.js doar după „Accept”), `src/lib/site/consent.ts` (funcțiile pure: alegerea 12 luni, ID-ul, domeniile permise, ștergerea `_ga`), „Setări cookie-uri” în `SiteFooter.tsx` (`[data-cookie-settings]`). Proba locală: domeniul simulat `davittoria.test` (Chromium cu `--host-resolver-rules`, restaurantul local servit și pe această gazdă), cererile către Google interceptate cu `context.route`. Atenție: `pkill -f "next start"` nu oprește `next-server`; oprește-l separat, altfel portul rămâne la build-ul vechi.
- **Miniaturile din panou (D-81):** în `src/app/(payload)/custom.scss`, variabilele `--media-thumb-*`. Pentru o probă locală în panou: Postgres local pornit (`pg_ctlcluster 16 main start`; după o repornire a containerului se oprește), un administrator de probă creat cu un script `payload run`, fotografii puse în `media/` și în bază cu `payload.db.create` (ocolește conversia), toate șterse după.
- **Salturile la secțiuni:** `HeaderController.tsx` → `goToSection()` + `.cv-all` în `styles.css` (secțiunile au `content-visibility: auto`).
- **Probele de pe producție** (scripturi în scratchpad, de refăcut la nevoie): navigarea prin linkuri (clic JS pe fiecare `a[href]` intern, compară titlul și h1 cu încărcarea directă), salturile din meniul de pe telefon (iPhone 13, atingeri), contrastul copertei cadru cu cadru (slideshow oprit din butonul de pauză, text ascuns, percentila 95), lățimile 360–1920 cu depășiri, ținte, `alt`, focus și cookies.
- **Mediul local nou:** containerul nu avea `.env.local` și nici bază: rol și bază Postgres `anna` create local, `.env.local` cu valori locale (fără nimic de pe producție), apoi `pnpm payload migrate` și `pnpm payload run scripts/local-tenant.ts`. Refăcut de la zero pe 04.12.2026 (D-85): 18 migrații, seed-ul raportează `redirects: 1` și `redirects:lista: 12`, suita 175/175 (după D-83, D-84 și D-85 la un loc).

## Note tehnice F4

- **Rute:** paginile stau sub `src/app/(frontend)/[lang]/`. `next.config.ts` rescrie `/x` în `/ro/x` (afterFiles; plus sufixele `.rsc` / `.segments` și `/index.rsc` → `/ro.rsc`, D-72) și redirecționează `/ro/x` → `/x`. Limba vine din `next/root-params` (`pageLocale()`); componentele de pe server folosesc `UI` din `src/lib/site/i18n/server.ts`, iar linkurile `lp('/…')`. Componentele din browser primesc `locale` și folosesc `clientUI(locale)` (doar fișierele `*.client.ts`).
- **Traduceri:** `src/lib/translate/` (segmente, motor, serviciu, câmpuri și reguli pe colecție, `/api/translate`). Probă locală fără cheie: `translateDocument(..., { translate: fake })`. Completarea rulează la fiecare build; ce rămâne în română apare în jurnalul build-ului cu motivul (`long`, `terms`, `same`, `missing`).
- **Componente noi după GATE 4:** `ClipCard.tsx` (clipul de pe Acasă, D-71), `useMotionAllowed` exportat din `HeroMotion.tsx`, `downloadUrl()` în `src/lib/site/media.ts` (`?download=` pe Supabase, D-69), `prepareDocument()` în `src/components/admin/media/convert.ts` (verificarea PDF ca pe server, D-69).

## Cum pornești sesiunea nouă

Textul de lipit la începutul sesiunii:

> Continuăm proiectul Trattoria da Vittoria. Citește întâi `CLAUDE.md`, apoi `docs/2026_11_25_Trattoria_Stare_Proiect.md`, `docs/DECISIONS.md` (până la D-86), `docs/OPEN-QUESTIONS.md` (G17), `docs/PLAN.md` (Faza 5), `docs/f5/2026_12_04_Trattoria_F5_Sesiunea2.md` și `docs/2026_11_25_Trattoria_Checklist_Lansare.md`. [Răspunsurile la G17 / Continuă F5, sesiunea 2, partea 2 (Resend pe producție, lansarea) / altă cerere]

---

100% AI Solutions & Agentic Work-Flows for SMEs
Made with ❤️ by BizTech Consulting SRL
Alin Labau - AI Project Manager | +40 772 295 031 | www.biztech.ro
