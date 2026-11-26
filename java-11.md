# RideShare — Java 11: Njoftimet dhe angazhimi

Plotëso fushat e modelit me vëzhgimet e tua. Përdor vetëm të dhëna fiktive në raport.

## Çfarë shtova ndaj javës 10
Ne java 10 kerkesa e udhetarit ruhej ne Neon (tabela `kerkesat`), por pranimi nga shoferi nuk ekzistonte ende ne kod. Ne java 11 shtova pranimin dhe njoftimin personal per udhetarin.

Ripërdora: tabelat `udhetimet`, `kerkesat` dhe `profilet`, hyrjen me GitHub (NextAuth), funksionin `profiliIm()`, lidhjen me Neon dhe idene e leximit periodik cdo 5 sekonda nga java 10.

E re: tabela `njoftimet`, funksioni `pranoKerkesen` (statusi, vendet dhe njoftimi ruhen bashke ne nje statement SQL), rruga e leximit te njoftimeve, rruga e shenimit si i lexuar, komponenti `Njoftimet` (zilja, lista, toast), faqja `/kerkesa/[id]` dhe butoni Prano.

## Përgatitja
Udhetimi 2 (Fushe Kosove → AAB, 08:15) me 2 vende te lira. Kerkesa e provës ishte K-3. Dy sesionet i ndava me dy llogari GitHub te ndryshme: nje dritare normale per shoferin pronar dhe nje dritare Guest per udhetarin. Rolet dhe pronarin e udhetimit i vendosa ne Neon me UPDATE (`profilet.roli` dhe `udhetimet.shofer_id`).

### Prova 1: Rasti 1 · Përgjigjja bëhet njoftim
- Hapat dhe përgjigjja e shoferit: udhetari dergoi kerkese ne udhetimin 2 (K-3, statusi ne pritje, vende 2). Shoferi pronar e hapi K-3 nga lista e kerkesave te faqja e udhetimit dhe e pranoi.
- Çfarë prisja te udhëtari: brenda 5 sekondave nje toast dhe zilja me numrin 1, pa Refresh manual.
- ID-ja e njoftimit, numri i palexuar dhe çfarë pashë realisht: ne dritaren e udhetarit, pa e rifreskuar, u shfaq toast-i "Shoferi e pranoi kerkesen" dhe zilja ndryshoi ne 1. Ne Neon u krijua njoftimi me `id = 2` per `kerkesa_id = 3`, me `lexuar` bosh.
- Cila kërkesë u hap dhe çfarë mbeti pas Refresh: TODO-PROVA: hap njoftimin K-3 nga zilja dhe shkruaj cfare pashe pas Refresh.

### Prova 2: Rasti 2 · Hapja dhe shënimi si i lexuar
- ID-ja e njoftimit dhe cila kërkesë u hap realisht: TODO-PROVA: shkruaj njoftimin dhe kerkesen qe hape nga zilja (pritet njoftimi 2, kerkesa K-3, faqja `/kerkesa/3`). Ne nje prove me te hershme, njoftimi 1 (kerkesa K-2) u shenua si i lexuar nga Console me POST ne `/api/njoftimet/1/lexuar`.
- Numri i palexuar para/pas konfirmimit nga serveri: ne provën me njoftimin 1 numri ra nga 1 ne 0 pasi serveri ktheu `lexuar`. TODO-PROVA: konfirmo te njejten gje per njoftimin 2 nga UI.
- Çfarë mbeti në histori pas kthimit te lista dhe Refresh: ne provën me njoftimin 1 lista mbeti me 1 njoftim (`Array(1)`) pas leximit, dhe zilja tregonte 0. TODO-PROVA: konfirmo pas hapjes se K-3 ne UI.
- Nëse provova dështimin e shënimit: Nuk e provova këtë skenar shtesë.

### Prova 3: Rasti 3 · Rilidhja pa njoftime të dyfishta
- ID-ja e kërkesës tjetër, dritarja offline dhe hapat: TODO-PROVA: shkruaj ID-ne e kerkeses se re, dhe hapat (Network, Offline vetem te udhetari, shoferi pranon, rikthim ne No throttling).
- Çfarë prisja pas rilidhjes dhe pas dy leximeve të tjera: TODO-PROVA: pritet 1 njoftim i ri, 1 toast, dhe numri te mbetet 1 pas dy leximeve te tjera.
- Numri i rekordeve, ID-ja e njoftimit dhe alarmet që pashë realisht: TODO-PROVA: shkruaj sa rekorde pashe ne Neon per ate kerkese dhe nese doli toast i dyte.

## Prova me një hyrje tjetër
TODO-PROVA: kolegu zgjedh nje kerkese prove tjeter dhe te dhena fiktive te tjera. Shkruaj parashikimin tim, vezhgimin dhe skedarin qe e kontrollon (p.sh. `src/lib/kerkesat.ts`, funksioni `pranoKerkesen`). Nje prove tjeter qe e bera vete: shoferi nuk e sheh njoftimin e udhetarit (`/api/njoftimet` ktheu `Array(0)` dhe POST i leximit ktheu `mungon`), kontrolluar nga `src/lib/njoftimet.ts`.

## Ku gjendet kodi dhe çfarë mbetet
Skedaret:
- `aplikacioni/schema-java11.sql` (tabela `njoftimet`, `UNIQUE (kerkesa_id, lloji)`)
- `aplikacioni/src/lib/kerkesat.ts` (`pranoKerkesen`, `lexoKerkesen`)
- `aplikacioni/src/lib/njoftimet.ts` (lista dhe shenimi si i lexuar)
- `aplikacioni/src/app/api/kerkesat/[id]/pranim/route.ts`
- `aplikacioni/src/app/api/njoftimet/route.ts` (leximi periodik)
- `aplikacioni/src/app/api/njoftimet/[id]/lexuar/route.ts` (shenimi si i lexuar)
- `aplikacioni/src/components/Njoftimet.tsx`, `PranoButton.tsx`
- `aplikacioni/src/app/kerkesa/[id]/page.tsx`, `aplikacioni/src/app/udhetimi/[id]/page.tsx`, `layout.tsx`, `globals.css`

Pranimi i perseritur nuk e ul numrin e vendeve dhe nuk krijon njoftim te dyte: provova dy thirrje te njepasnjeshme (`pranuar`, pastaj `ekziston`) dhe ne Neon mbeti 1 rekord.

Kufizime reale: `ID_RREGULL` ne `kerkesat.ts` pranon vetem numra, ndaj per udhetimin me ID `p7-768` dergimi i kerkeses kthen "fushe". Leximi eshte polling cdo 5 sekonda, jo njoftim i çastit. Faqja `/panel` ka ende tekstin e vjeter "Kerkesa per vend mbetet simulim kete jave."

## Zgjerime opsionale
Për bazën nuk kërkohet Web Push ose refuzim i kërkesës. Nëse i realizove, shëno çfarë provove; përndryshe ky seksion mund të mbetet kështu.

## Ndihma nga AI (Artificial Intelligence — inteligjencë artificiale)
Perdora Claude per te shkruar kodin e serverit (pranimin, njoftimet, rruget API) dhe komponentin `Njoftimet`. Rezultatet i provova vete: ekzekutova SQL ne Neon, thirra rruget me `fetch` ne Console, dhe kontrollova dy dritaret (shofer dhe udhetar) dhe rekordet ne tabelen `njoftimet`.

## Pas dorëzimit të parë — përditëso më vonë
Ky seksion mund të mbetet kështu në dorëzimin e parë. Pas përgjigjes, shto linkun e Issue-t, commit-in e kontrolluar dhe çfarë duhet korrigjuar. GREEN teknik nuk provon funksionimin. Java 11 është për feedback dhe progres, pa pikë shtesë laboratori.