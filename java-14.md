# RideShare - Java 14

## Cfare ndertova

Ne Java 13 u punua ne ngarkimin me te shpejte te njoftimeve dhe ne vecori te aplikacionit, por provat per pranimin e kerkesave mbeten te paplota. Ne Java 14 shtova testet e integrimit per pranimin e nje kerkese nga shoferi: pranimi i vlefshem, kerkesa pasi mbushet vendi i fundit dhe refuzimi i nje shoferi tjeter. Testet perdorin route-in dhe databazen reale, por zevendesojne sesionin me nje profil prove. U shtuan edhe komanda `npm test` dhe udhezimet per konfigurimin e databazes prove ne `README.md`.

## Prova 1 - Testet dhe ndertimi

- Skedari i testit: `aplikacioni/tests/pranim.test.mjs`.
- Komanda: `npm test`, e cila perdor `TEST_DATABASE_URL` nga `aplikacioni/.env.test.local`. README kerkon nje dege te vecante prove ne Neon dhe Node.js 24.
- Komanda e build-it: `npm run build`, nga dosja `aplikacioni`.
- Versioni i repository-t ne fillim te punes: `bc22267`. Ndryshimet e Java 14 jane ende lokale dhe nuk jane ne kete commit; nuk ka commit te ri te testuar.
- Rezultati i ekzekutimit: testet dhe build-i nuk jane ekzekutuar. Prandaj rezultatet me poshte jane pritshmeri nga kodi i testeve, jo rezultate te nje ekzekutimi real. Testet pastrojne te dhena me ID prove ne databazen e konfiguruar; nuk u ekzekutuan pa konfirmuar databazen e izoluar.

| Rasti                          | Gjendja dhe veprimi                                                  | Pritshmeria                                                                 | Rezultati real pas rileximit                 | Niveli i proves                                                    |
| ------------------------------ | -------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------ |
| 1 - Pranimi i vlefshem         | Shoferi pronar pranon kerkesen K2 per udhetimin me nje vend te lire. | HTTP 200; kerkesa behet `e_pranuar` dhe vendet behen 0.                     | Nuk ka rezultat real; testi nuk u ekzekutua. | Pritshmeri e percaktuar ne `pranim.test.mjs`; jo prove ekzekutimi. |
| 2 - Vendi i fundit eshte zene  | Shoferi pranon K1 dhe me pas provon te pranoje K2.                   | K1 merr HTTP 200; K2 merr HTTP 409, mbetet `ne_pritje` dhe vendet mbeten 0. | Nuk ka rezultat real; testi nuk u ekzekutua. | Pritshmeri e percaktuar ne `pranim.test.mjs`; jo prove ekzekutimi. |
| 3 - Shoferi tjeter nuk ka leje | Nje shofer tjeter provon te pranoje K2.                              | HTTP 403; kerkesa mbetet `ne_pritje` dhe vendet mbeten 1.                   | Nuk ka rezultat real; testi nuk u ekzekutua. | Pritshmeri e percaktuar ne `pranim.test.mjs`; jo prove ekzekutimi. |

Nuk ka raport te regjistruar per nje gabim te perkohshem. Meqenese testet nuk u ekzekutuan, nuk mund te them se cili test kapi gabim ose se ritestimi e zgjidhi ate. Kodi lidh statusin e kerkeses, uljen e vendeve dhe njoftimin ne nje veprim SQL, dhe perdor bllokimin e rreshtit te udhetimit per te parandaluar pranime konkurruese qe kalojne numrin e vendeve.

Kontrollova kodin e testit, implementimin e pranimit dhe udhezimet ne README me lexim manual. Nuk e verifikova rezultatin e `npm run build`, nje publikim, apo ndonje ekzekutim CI. Nuk ka lidhje CI te regjistruar; versioni para publikimit nuk mund te shenohet si i verifikuar.

## Prova 2 - Demonstrimi publik

Nuk u krye demonstrim publik per kete version. Nuk kam adrese publike, commit te publikuar, apo prove te regjistruar nga pajisja dhe shfletuesi.

Rrjedha ne testin e pranimit thirr route-in dhe lexon gjendjen e databazes, por nuk kerkon ose pranon nje vend permes nderfaqes publike. Dy pamjet pas rifreskimit nuk jane marre. Duhet publikuar nje version dhe pastaj te provohet kerkesa me udhetarin dhe pranimi me shoferin pronar; pas rifreskimit duhen kontrolluar kerkesa dhe numri i vendeve ne te dy pamjet.

## Prova 3 - Udhezimet ne README

- Rruga e aplikacionit: `aplikacioni`, brenda root-it te repository-t.
- Instalimi: `cd aplikacioni`, pastaj `npm ci` (projekti perdor `package-lock.json`).
- Nisja lokale: krijo `aplikacioni/.env.local` me emrat e variablave `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `GITHUB_ID` dhe `GITHUB_SECRET`; pastaj ekzekuto `npm run dev` dhe hape `http://localhost:3000`.
- Testet: krijo `aplikacioni/.env.test.local` me variablin `TEST_DATABASE_URL`, qe duhet t'i referohet databazes se vecante te testimit; pastaj ekzekuto `npm test`. Kerkohet Node.js 24.
- Build-i: ekzekuto `npm run build`.

Vlerat e variablave jane private dhe nuk perfshihen ketu.

## Kufizimet dhe hapi i ardhshem

Nuk jane verifikuar ekzekutimi i testeve ne Neon test, build-i, pranimi nga dy llogari reale, konkurrenca e kerkesave, njoftimi pas pranimit, ose sjellja ne pajisje/shfletues. Per testet, fillimisht konfirmo se `TEST_DATABASE_URL` perdor vetem databazen e dedikuar te testimit, pastaj ekzekuto `npm test` dhe ruaj rezultatin. Me pas ekzekuto `npm run build`. Pas push-it, krahaso SHA-ne e commit-it me ekzekutimin e Actions; pa CI, sheno kontrollin lokal. Verifiko qe deployment-i ne Vercel perdor te njejtin commit, provo rrjedhen ne dy llogari ne telefon dhe regjistro pajisjen, shfletuesin e rezultatin pas rifreskimit. Ne fund dorezo repository-n ne formularin e Java 14 dhe lexo pergjigjen e kontrollit.

## Perdorimi i AI

Perdora AI per te permbledhur kete dokument nga kodi, testet e shtuara, `package.json` dhe README. I krahasova pritshmerite e shkruara ketu me skedarin e testit dhe implementimin. Nuk i ekzekutova testet ose build-in, ndaj nuk paraqes rezultate te paverifikuara si prova.
