# RideShare — Java 12 · Validimi dhe siguria mobile

## Çfarë ndërtova
Pranimi ekzistues nga Java 10 dhe 11 (`pranoKerkesen` te `lib/kerkesat.ts`, thirrur nga `POST /api/kerkesat/[id]/pranim`) ishte tashme i mbrojtur ne server: validon ID-ne, merr perdoruesin nga sesioni, lejon vetem shoferin pronar dhe ruan statusin, uljen e vendeve dhe njoftimin ne nje komande SQL te vetme me `FOR UPDATE`. Ne Java 12 e verifikova kete me prova reale dhe shtova nje mbrojtje shtese ne databaze: `CHECK (vende >= 0)` (skedari `aplikacioni/schema-java12.sql`). Kodin e serverit nuk e ndryshova, sepse provat treguan se funksionon si duhet.
Fshehja e butonit "Prano" nuk mjafton, sepse cdo kush mund ta thirre rrugen me `fetch` direkt nga shfletuesi, pa e shfrytezuar fare ekranin. Prandaj kontrollet bejne vetem ne server.

## Përgatitja
Databaza eshte Neon (PostgreSQL), aplikacioni Next.js. Per prova perdora te dhena fiktive:
- Udhetimi 121: 2 vende, kerkesa 6 ne pritje (rasti 1).
- Udhetimi 120: 1 vend, kerkesat 4 dhe 5 ne pritje, nga profilet fiktive DEMO-UDHETAR-2 dhe DEMO-UDHETAR-3 (rasti 3).
- Shoferi pronar i te dy udhetimeve eshte llogaria ime e hyrjes me GitHub.
- Sesionet i ndava me dy dritare: dritarja normale ishte shoferi pronar, dritarja private ishte udhetari (llogari testuese) ose pa hyrje fare.
Nuk publikoj kredenciale, cookies, token-e ose DATABASE_URL.

## Provat që bëra
### Rasti 1 · Pranimi i vlefshëm
- ID e udhëtimit dhe kërkesës, vendet para/pas: udhetimi 121, kerkesa 6, vendet 2 para dhe 1 pas.
- Veprimi, përgjigjja reale dhe gjendja e ruajtur: `POST /api/kerkesat/6/pranim` nga konsola si shofer pronar ktheu `200 {"kod":"pranuar"}`. Ne Neon: kerkesa 6 `e_pranuar`, udhetimi 121 `vende = 1`.
- Çfarë pa udhëtari pas rileximit: nuk e provova ne ekran si udhetar. E verifikova gjendjen e ruajtur direkt ne Neon.
- Përsëritja me të njëjtën ID dhe numri i vendeve: e njejta thirrje e dyta ktheu `200 {"kod":"ekziston"}` dhe vendet mbeten 1 (nuk ranë prapë).

### Rasti 2 · Serveri refuzon veprimin e palejuar
- Si e thirre veprimin nga sesioni i udhëtarit në projektin tënd: ne dritaren private hyra si udhetar (llogari testuese) dhe nga Console thirra `fetch("/api/kerkesat/5/pranim", {method: "POST"})`.
- Kodi/mesazhi real, statusi dhe vendet e pandryshuara: `403 {"kod":"ndaluar"}`. Kerkesat 4 dhe 5 mbeten `ne_pritje` dhe udhetimi 120 mbetet me 1 vend.
- Prova pa sesion dhe me ID të pavlefshme; çfarë ndryshove: pa hyrje fare kthen `401 {"kod":"hyr"}`; ID `abc` kthen `400 {"kod":"fushe"}`; ID `999999` kthen `404 {"kod":"mungon"}`. Asnje nga keto nuk e ndryshoi databazen. Nuk ndryshova kod, sepse serveri i refuzonte tashme.

### Rasti 3 · Vendi i fundit, vetëm një fitues
- Udhëtim i ri me 1 vend dhe dy ID kërkesash në pritje: udhetimi 120 me 1 vend, kerkesat 4 dhe 5 (udhetare te ndryshem) ne pritje.
- Si nise dy thirrje pa pritur përfundimin e së parës dhe ku verifikove mbivendosjen: nga Console si shofer pronar me `Promise.all([pranim(4), pranim(5)])`, qe i nis te dyja kerkesat pa pritur pergjigjen e se pares.
- Dy përgjigjet reale, kërkesat e pranuara dhe vendet e ruajtura: kerkesa 4 ktheu `200 {"kod":"pranuar"}`, kerkesa 5 ktheu `409 {"kod":"plot"}`. Ne Neon: kerkesa 4 `e_pranuar`, kerkesa 5 `ne_pritje`, udhetimi 120 `vende = 0`.
- Çfarë panë të dy udhëtarët pas rileximit; prova me rend të kundërt: pamjen e udhetareve nuk e provova ne ekran; verifikova gjendjen ne Neon. Per rendin e kundert e rivendosa udhetimin (kerkesat ne pritje, 1 vend) dhe nisa `Promise.all([pranim(5), pranim(4)])`: kerkesa 5 ktheu `409 plot`, kerkesa 4 ktheu `200 pranuar`. Gjendja finale e njejte: nje e pranuar, nje ne pritje, vende 0. Numri i pranimeve nuk ndryshoi.

## Ku gjendet puna
- Rruga e serverit: `aplikacioni/src/app/api/kerkesat/[id]/pranim/route.ts` (kthen kodin HTTP sipas rezultatit).
- Logjika: `aplikacioni/src/lib/kerkesat.ts`, funksioni `pranoKerkesen`.
- Sesioni dhe roli: `aplikacioni/src/lib/lejet.ts`, funksioni `profiliIm`, qe lexon sesionin me `getServerSession` dhe rolin nga databaza, jo nga telefoni.
- Kontrolli i pronarit: ne SQL te `pranoKerkesen`, kushti `shofer_id = ${p.id}` ne udhetim.
- Skema: `schema-java10.sql`, `schema-java11.sql` dhe `schema-java12.sql` (CHECK `vende >= 0`).
- Si lidhen statusi dhe vendet: nje komande SQL e vetme me CTE. Fillimisht `SELECT ... FOR UPDATE` e bllokon udhetimin, pastaj ne te njejten komande ndryshon statusi i kerkeses (vetem nese ishte `ne_pritje`), ulet vendi dhe krijohet njoftimi. Nese nje kusht deshton, asnje pjese nuk ruhet. Pranimi i dyte pret bllokimin, e rilexon `vende > 0`, e gjen 0 dhe nuk ndryshon asgje.
- Testi: provat u bene manualisht nga Console dhe Neon SQL Editor, jo si test automatik ne kod.
- Linku i aplikacionit: https://aplikacioni-five.vercel.app

## Prova me kolegun
Nuk e kam bere ende kete prove me koleg. Do ta shtoj ketu kur ta bej (ID/rendi i zgjedhur nga kolegu, parashikimi im dhe rezultati).

## Kufizimi dhe përmirësimi
- Nuk shkrova test automatik; provat ishin manuale.
- Garen e provova nga nje klient me `Promise.all`; nuk e mata kohen e sakte te mbivendosjes ne server.
- Ne te dyja renditjet fitoi kerkesa 4; numri i pranimeve mbeti 1, por nuk e kam prove qe fituesi ndryshon.
- Nuk e provova rastin kur ruajtja ne databaze deshton (503).
- Pamjen e udhetareve pas rileximit nuk e provova ne ekran.
- Pamja e demonstrimit nuk eshte prove e serverit tim; provat e mesiperme jane ne projektin tim.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)
Perdora Claude per te lexuar kodin ekzistues, per te planifikuar provat dhe per te shkruar skriptet e Console dhe SQL-ne e te dhenave fiktive. I verifikova vete duke ekzekutuar thirrjet ne aplikacion dhe duke kontrolluar gjendjen ne Neon pas cdo prove.

## Pas dorëzimit të parë
Ky seksion mund të mbetet kështu fillimisht. Më pas shto linkun e Issue-t, commit-in e kontrolluar dhe çfarë përmirësove. Përgjigjja 2/2 kontrollon strukturën e raportit dhe package.json; nuk teston automatikisht sigurinë, databazën apo garën mes shkrimeve dhe nuk është notë.
