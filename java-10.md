# RideShare — Java 10

## Çfarë ndërtova
Shtova tabelën `kerkesat` në Neon dhe një rrjedhë të re në aplikacion për krijimin dhe leximin e kërkesave të vendit. Dërgimi kryhet nga një API POST, ndërsa gjendja lexohet nga databaza në çdo rifreskim të faqes. Vetëm udhëtarët mund të krijojnë kërkesa, ndërsa shoferët pengohen të përdorin faqen për kërkesë.

Ndryshimi kryesor ndaj javës 9 është ruajtja e gjendjes së kërkesës në databazë dhe përdorimi i sesionit të GitHub-it për të identifikuar udhëtarin. Telefoni ose formulari nuk e dërgon ID-në e përdoruesit, por serveri e merr atë nga profili i identifikuar.

## Përgatitja e provës
Përdora udhëtimin fiktiv me ID `1`, nisja Prishtinë dhe AAB, me 2 vende fillestare. U ndava një sesion normal si udhëtar dhe një dritare incognito si shofer. ID-të reale të GitHub-it ose sekretet nuk përfshihen në këtë dokument.

## Provat që bëra
### Prova 1: Rasti 1 · Kërkesa mbërrin te shoferi
- Hapat: Ekzekutova skemën Java 10 në Neon, hyra me GitHub si udhëtar dhe hapa `http://localhost:3000/udhetimi/1/kerkesa`. Pastaj shtypa butonin “Dergo kerkesen”.
- Çfarë prisja: Pas krijimit të një rekordi të ri në tabela `kerkesat`, faqja e udhëtarit duhet të tregojë `Kerkesa jote: Ne pritje`.
- Çfarë pa realisht shoferi dhe udhëtari, pa Refresh: Si udhëtar, pas rifreskimit faqja shfaqi `Kerkesa jote: Ne pritje`. Shoferi në dritaren incognito shfaqi faqen “Shoferi nuk mund të kërkojë vend.” Nuk u realizua prova e përditësimit automatik pa Refresh përmes dy dritareve.
- Ku e verifikova ruajtjen: Në Neon SQL Editor ekzekutova `SELECT * FROM kerkesat WHERE udhetim_id = '1';`. Rekordi kishte `udhetar_id` të ID-së së profilit tim dhe `statusi = ne_pritje`.

### Prova 2: Rasti 2 · Pranimi përditëson të dy ekranet
- Hapat dhe vendet para/pas: Nuk u krye funksionalisht prova e pranimit, sepse në implementim aktual nuk ka veprim për të ndryshuar `statusi` nga `ne_pritje` në `e_pranuar` dhe për të zvogëluar numrin e vendeve.
- Përsëritja e pranimit dhe prova me 0 vende: Nuk u krye. Nuk u testua përsëritja e pranimit dhe kufiri i vendeve zero në këtë fazë.
- Çfarë pashë realisht te të dy përdoruesit: Pa implementimin e veprimit të pranimit nuk mund të provohet përditësimi i `e_pranuar` te të dy përdoruesit.

### Prova 3: Rasti 3 · Ndërprerja dhe rilidhja
- ID-ja e udhëtimit të ri të provës, cila dritare ishte offline dhe si e provova: Nuk u krye. Aplikacioni ka vetëm kopje offline për listën e udhëtimeve; nuk u bë sinjalizim i një dritareje gjatë një kërkese të pa ruajtur.
- Pamja e fundit gjatë ndërprerjes: Nuk u bë prova e qëllimshme e offline-it gjatë dërgimit të kërkesës.
- Çfarë ndryshoi pas rilidhjes: Nuk u testua për këtë provë; ndryshimi i vlerave pas rilidhjes do të kërkonte mekanizëm sinkronizimi ose operacion që tashmë ekziston.

## Ku gjendet puna
Skedari i skemës është `aplikacioni/schema-java10.sql`. Rruga e leximit dhe ruajtjes është `aplikacioni/src/lib/kerkesat.ts`, ndërsa API-ja është `aplikacioni/src/app/api/udhetimet/[id]/kerkesa/route.ts`. Faqja e kërkesës është `aplikacioni/src/app/udhetimi/[id]/kerkesa/page.tsx`, dhe butoni është `aplikacioni/src/components/KerkesaButton.tsx`.

Leximi i gjendjes përdor profilin nga sesioni, kontrollon udhëtimin dhe zgjedh ose kërkesat e udhëtarit, ose të gjitha kërkesat nëse sesioni është shoferi pronar i udhëtimit. Migrimi krijon tabelën `kerkesat` me lidhje ndaj `udhetimet` dhe `profilet`, status të vlefshëm dhe një kufizim unik për çiftin `udhetim_id + udhetar_id`.

## Prova me kolegun
Koleg me një hyrje tjetër nuk u testua ende. Parashikimi ishte që roli i shoferit të pengonte krijimin e kërkesës dhe profili i udhëtarit të shfaqte vetëm kërkesën e vet. Vëzhgimi i udhëtarit dhe shoferit me dy sesione konfirmoi rregullat e rolit, por për këtë dokument ende mungon testimi me hyrje tjetër të kolegut.

## Çfarë mbetet për përmirësim
Kërkesa pranohet dhe shfaqet si status, por nuk është implementuar akoma veprimi i shoferit për të ndryshuar `ne_pritje` në `e_pranuar`, për të ulur `vende` dhe për të përditësuar automatikisht të dy ekranet pa Refresh. Duhet shtuar gjithashtu prova reale offline dhe rilidhje, si dhe testimi me kolegun. Pa këto veçori, Java 10 është kryer pjesërisht dhe Jo 2/2 nuk mund të provohet si funksionalitet i plotë.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)
Përdorova AI për të gjetur gabimin e tabelës së panumëruar në Neon, për të përgatitur skemën dhe për të kuptuar rrjedhën e API-së. Sigurova vetë funksionimin me build, hapjen e faqes dhe `SELECT * FROM kerkesat` në Neon. Gjithashtu u kontrollua se tabela ekziston dhe kërkesa ruhet me status `ne_pritje`.

## Pas dorëzimit të parë — përditëso më vonë
Ky seksion mund të mbetet kështu në dorëzimin e parë. Pasi të marrësh përgjigjen, shto linkun e Issue-t, commit-in e kontrolluar dhe çfarë kaloi ose duhet korrigjuar. 2/2 teknikisht nuk provon funksionimin e aplikacionit.
