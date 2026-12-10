# RideShare · Java 13

## Pika e nisjes

- Faqja dhe skenari fiktiv: Lista e udhëtimeve (`/`), e matur pa filtër.
- Pajisja ose emulimi, gjerësia, shfletuesi dhe versioni: Chrome DevTools Lighthouse, profil Mobile. Modeli i pajisjes, gjerësia dhe versioni i Chrome nuk u shënuan.
- Mënyra e nisjes, profili i rrjetit dhe gjendja e cache-it: `npm run start`; Simulated throttling (default); Clear storage ishte aktivizuar. Komanda e build-it nuk u regjistrua.
- Problemi që pashë dhe çfarë parashikova: TBT ndryshoi shumë mes matjeve dhe raporti gjeti long tasks dhe rreth 29 KiB JavaScript të papërdorur. Parashikova që ngarkimi i modulit të njoftimeve pas punëve urgjente të ulte TBT.

## Matjet

Të gjitha matjet Lighthouse shfaqën paralajmërimin se faqja u ngarkua shumë ngadalë dhe rezultatet mund të jenë të paplota. Këtë pasiguri duhet ta marrim parasysh gjatë krahasimit.

| Versioni | Commit | Metrika / njësia | Matja 1 | Matja 2 | Matja 3 | Mediana |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Para | Pa commit | TBT / ms | 750 | 130 | 200 | 200 |
| Pas | Pa commit | TBT / ms | 160 | 140 | 240 | 160 |

Matjet pas janë bërë pas vonimit të modulit të njoftimeve, por para shtimit përfundimtar të filtrit, veprimeve në kartë dhe hartës. Mat rezultatet përsëri në versionin përfundimtar para dorëzimit.

## Ndryshimi

- Çfarë ndryshova dhe në cilin skedar: Njoftimet ngarkohen pas punëve urgjente të shfletuesit përmes importimit dinamik në [NjoftimetDiferuara.tsx](./aplikacioni/src/components/NjoftimetDiferuara.tsx); [layout.tsx](./aplikacioni/src/app/layout.tsx) përdor komponentin e ri. U shtuan gjithashtu filtri i qytetit te [page.tsx](./aplikacioni/src/app/page.tsx), query i filtruar te [udhetimet.ts](./aplikacioni/src/lib/udhetimet.ts), dhe një hartë me hapësirë të rezervuar te [page.tsx](./aplikacioni/src/app/udhetimi/[id]/page.tsx).
- Çfarë tregojnë matjet dhe çfarë mund të ketë ndikuar në to: Mediana e TBT ra nga 200 ms në 160 ms (40 ms, rreth 20%). LCP mbeti 0.6 s dhe CLS 0 në matjet e dërguara. Rezultatet ndryshuan mes auditimeve dhe të gjitha kishin paralajmërimin për raport jo të plotë; matjet pas nuk përfshijnë ende ndryshimet e fundit të listës dhe hartës.
- Lidhja e provës ose e pamjes pa të dhëna personale: Pamjet janë dërguar në bisedë; ende nuk janë ruajtur si skedarë në repository.

## Rasti 1 · Lista mbërrin më shpejt

- Filtri dhe lidhja te detajet janë implementuar. Databaza e paraqitur në pamje nuk kishte Gjilan ose udhëtimin 103. Rreshti fiktiv për udhëtimin 103 është shtuar te [schema.sql](./aplikacioni/schema.sql), por duhet ekzekutuar në Neon dhe rrjedha duhet provuar pas rindërtimit të aplikacionit.
- Filtri i pritur: Gjilan → 1 udhëtim. Detajet e udhëtimit 103: në pritje të provës.

## Rasti 2 · Pamja mbetet e qëndrueshme

- Harta e itinerarit përdor një kontejner me raport fiks të pamjes për të rezervuar hapësirën para ngarkimit. Prova në telefon dhe kontrolli që butoni nuk lëviz: në pritje.

## Rasti 3 · Optimizimi ruan saktësinë

- Kodi ekzistues te [kerkesat.ts](./aplikacioni/src/lib/kerkesat.ts) e lidh pranimin me shoferin pronar, e ul numrin e vendeve atomikisht dhe nuk e ul përsëri kur i njëjti pranim riprovohet.
- Kërkesa fiktive, vendet para/pas, njoftimi dhe prova me llogari tjetër: në pritje të testimit me një udhëtim me një vend dhe dy llogari.
- Çfarë dështoi ose mbeti pa provuar: Rrjedha reale me dy llogari ende nuk është provuar.

## Dorëzimi

- Lidhja e Issue-t, pasi ta hapësh: në pritje.
- Çfarë korrigjova, nëse kërkoi korrigjim kontrolli: në pritje të kontrollit automatik.
