<img src="icoane/icon-192.png" width="120" alt="Ozana Drive">

# Ozana Drive

Versiunea 0.1.30

Joc 3D de condus, în browser, pe harta reală a orașului Târgu Neamț. Nu are nevoie de instalare.

## Pornire

**[Joacă aici](https://paulchirila2026.github.io/ozana-drive/)**, direct în browser, pe calculator sau pe telefon.

Fără internet: **Code → Download ZIP**, dezarhivare, apoi dublu click pe `index.html`.

## Ce se poate face

- Plimbare prin oraș, cu trafic și pietoni.
- Traseu pe hartă, cu tasta M: se alege destinația și apare drumul pe asfalt; „Adu-mă aici” mută mașina direct în locul ales.
- Școala de șoferi, liber sau ca la examen: instructorul cere în scris viraje, parcare cu fața, cu spatele și laterală, mers înapoi, întoarcere și pornire în rampă.
- Taxi: clienții urcă și coboară, cu timp, confort și bacșiș.
- Garaj cu cinci mașini principale cu uși, capotă și portbagaj care se deschid (Dacia Duster, Golf 8, Taigo, Škoda Octavia 4, BMW Seria 5) și multe altele, experimentale.
- Trei curse cu miză, patru mașini la start: până la Cetate, de la podul peste Ozana la gară și din Humulești la poliție.
- Școala de șoferi: penalizări, explicații la greșeli și repetarea manevrei.
- Poliție pe străzi, pornită din meniu.
- „Ca la noi”: mașini pe trecere și pe trotuar, gropi, lucrări, câini, șoferi grăbiți. Situațiile sunt inventate. Raportul de drum are fila lui în meniu.
- Ambulanță și pompieri cu sirena pornită.
- Accidente cu urmări: se poate discuta cu celălalt șofer, chema poliția sau pleca de la fața locului; vin poliția, ambulanța sau pompierii, după caz, apoi platforma ridică mașina.
- Ambulanța care ajunge la spital scoate targa cu pacientul, îl duce înăuntru, apoi pleacă la stația de salvare.
- Jurnal cu timpii de pornire, blocaje și cadre pe secundă, la Despre; în versiunea publică rămâne doar în browser.
- Combustibil: la MOL vine un angajat, deschide capacul și alimentează; la rezervorul gol, un șofer aduce o canistră. Electricele se încarcă la stațiile din parcări.
- Poliția apare rar, uneori cu radar; polițistul coboară din mașină, vine la geam și scrie procesul-verbal.
- Borduri diferite, după mașină, cu ora și temperatura din Târgu Neamț ([Open-Meteo](https://open-meteo.com), CC BY 4.0), martori, avarii și viteză constantă.
- Ozana mică și limpede, prin care se poate trece cu mașina.
- Combustibil: un plin ține 100–150 km; pană și roată de rezervă, vulcanizare.
- Parcare cu plată pe Mihai Eminescu și Ștefan cel Mare; fără plată, roata se blochează. La fel pe locurile locatarilor, din spatele blocurilor.
- Buget: amenzi, parcare, combustibil și reparații, cu bani din taxi, din cursă și din condus fără abateri. Prețurile sunt de joc.
- Radar la ieșirile din oraș.
- Elevi și microbuz școlar în jurul școlilor, târg lunea dimineața la Obor, căruțe și tractoare pe drumurile mici. Situațiile sunt inventate.
- Cetatea Neamțului, după planul din OpenStreetMap: se poate intra cu mașina pe pod, în incintă și în curte. Înălțimile zidurilor sunt aproximative.
- Locuri recunoscute: gara cu parcarea ei, stadionul și amfiteatrul, parcul Cetatea, Hotelul Davo, bazinul de înot, Humuleștiul cu giratoriul și Muzeul „Ion Creangă”. Formele sunt desenate după fotografii, cu măsuri aproximative.
- Oameni cu treburile lor: stau de vorbă, mătură, cară cutii, plimbă câinele.
- Ora, soarele și vremea ca afară, în Târgu Neamț, după [Open-Meteo](https://open-meteo.com); se pot alege și de mână: zi, seară, noapte, ploaie, iarnă.
- Stil realist sau distractiv.

## Comenzi

| Tastă | Rol |
|---|---|
| W A S D sau săgeți | condus |
| Shift | accelerație la maxim |
| Space | frână de mână, cât e ținută |
| B | frâna de mână trasă; încă o dată o eliberează |
| Q / E | semnalizare stânga / dreapta |
| Z | faza scurtă (seara se aprinde singură) |
| X | faza lungă |
| L | avarii |
| K | claxon |
| H | lista cu taste |
| P | raport: o problemă, cu captură |
| V | viteză constantă; frâna o oprește |
| M | deschide și închide harta cu traseul; la școala de șoferi, repetarea manevrei |
| C | schimbarea camerei |
| F / G / J | acțiunile care apar jos: plată, alimentare, pană, platformă, discuția după accident |
| R | reparare |
| T | mutare la punctul de pornire |
| Esc | meniu |

Pe telefon se conduce cu joystickul din dreapta jos.

## Ce este în folder

| Fișier | Conținut |
|---|---|
| `index.html` | pagina jocului |
| `css/joc.css` | aspectul meniurilor |
| `js/joc.js` | codul jocului |
| `js/three.min.js` | biblioteca de grafică 3D |
| `date/harta.js` | harta orașului |
| `date/masina.js` | modelul mașinii sport |
| `masini/trafic-*.js`, `masini/plin-*.js` | modelele mașinilor, simplificate |
| `masini/nc-*.js` | mașinile cu licență necomercială; se poate șterge și jocul merge fără ele |
| `masini/speciale.js` | autospeciala de pompieri și platforma |
| `masini/uniforme.js`, `masini/uniformem.js` | oamenii în uniformă, pentru calculator și pentru telefon |
| `masini/oamenir.js`, `masini/oamenirm.js` | oamenii, varianta pentru calculator și cea pentru telefon |
| `masini/oameni.js` | oamenii în uniformă și modelul mai vechi |
| `masini/copaci.js` | copacii și pădurea de pe deal |
| `masini/foto-*.webp` | imaginile mașinilor de pe pagina de start |
| `date/auto.js` | texturile Daciei Logan |
| `date/texturi.js` | texturile |

Editorul de hartă (din meniu) pune cu mouse-ul bănci, coșuri, locuri de parcare, parcări cu plată, de locatari, pentru dizabilități, mama și copilul, stații de încărcare, indicatoare, garduri, copaci și altele, și corectează străzi și clădiri. Modificările rămân în browserul în care au fost făcute; cu „Descarcă harta mea” se salvează într-un fișier care se poate încărca în alt browser.

## Autori și licențe

- Joc: Paul Chirilă, împreună cu Claude (Anthropic).
- Harta: © contribuitorii [OpenStreetMap](https://www.openstreetmap.org/copyright), licența ODbL 1.0.
- Altitudini: Copernicus DEM GLO-30, prelucrate. © DLR e.V. 2010–2014 și © Airbus Defence and Space GmbH 2014–2018, puse la dispoziție în cadrul COPERNICUS de Uniunea Europeană și ESA; toate drepturile rezervate.
- Mașini, toate modificate (simplificate, recolorate), sub licența [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  - [Dacia Logan Low Poly](https://sketchfab.com/3d-models/dacia-logan-low-poly-aedc2d2f43fb40639d17b77f3f5c8d47), de Dan ([solidmodelsproject](https://sketchfab.com/solidmodelsproject))
  - [2011 Dacia (Renault) Duster](https://sketchfab.com/3d-models/2011-dacia-renault-duster-30bc2e09de66426bb67be72c95fa2476), de [razor24](https://sketchfab.com/razor24)
  - [dacia sandero stepway 2008](https://sketchfab.com/3d-models/dacia-sandero-stepway-2008-486eb449d3b343a1ad86bdf3bfc9bcad), de [GARAGISTA](https://sketchfab.com/-garagista1753d1)
  - [2010 Audi A5 Sportback](https://sketchfab.com/3d-models/2010-audi-a5-sportback-6cc9ad5e96454be29bcd9bac66aa5320), de [Res1n](https://sketchfab.com/Res1n)
  - [Renault Duster (2010)](https://sketchfab.com/3d-models/renault-duster-a253d913f99d4611860e8dd955c476d7), de ANDREO12: mașina condusă de jucător, cu uși, capotă și portbagaj care se deschid; modificat
  - [2011 Mazda 6 Wagon](https://sketchfab.com/3d-models/2011-mazda-6-wagon-6f697b08d4bc49879ec58ccdce983b01), de [Res1n](https://sketchfab.com/Res1n)
  - [Mercedes-Benz Sprinter](https://sketchfab.com/3d-models/mercedes-benz-sprinter-152f62800be34652af0545487129ca2e), de [Savelliy 07](https://sketchfab.com/savelliy07)
  - [Firetruck](https://sketchfab.com/3d-models/firetruck-cb0c3a0c2dcb4b68a8de4ffb3265157d), de Niclas
  - [2012 Mercedes-Benz Sprinter Tow](https://sketchfab.com/3d-models/2012-mercedes-benz-sprinter-tow-ca8895c45272400d96388278900d388a), de tonielpro520
  - [Mercedes Vito Ambulanță](https://sketchfab.com/3d-models/mercedes-vito-ambulanta-c72f3a8962d847949e607e12fb18600f), de solid3DDD
  - [Toyota Prius 2012](https://sketchfab.com/3d-models/toyota-prius-2012-04eaf6b288cc466785365b7d985e3b29), de Doz3
  - [VW Passat 2004](https://sketchfab.com/3d-models/vw-passat-2004-cff2afcd290a46869897abe568a0856b), de LEON (elenaisakova248)
  - [VW Polo 2004](https://sketchfab.com/3d-models/vw-polo-2004-cdcbcf1fe5b84d559c36bd69a7373b76), de LEON (elenaisakova248)
  - [VW Transporter T5](https://sketchfab.com/3d-models/vw-transporter-t5-a4dd3ce2c56046d98b03b665ad4657a1), de SphereBall20
  - [Toyota Auris Wagon](https://sketchfab.com/3d-models/toyota-auris-wagon-21b2d277397049879e2756b63199ded8), de Lassi Kaukonen
  - [Hyundai ix35/Tucson 2011](https://sketchfab.com/3d-models/hyundai-ix35-tucson-2011-72b04d8695464c159564bf11d152a38a), de Nieve5677
  - [BMW X5](https://sketchfab.com/3d-models/bmw-x5-c2f3fc3c9ffb435b937f09bc16606360), de Nieve5677
  - [indonesian bus Ecoline](https://sketchfab.com/3d-models/fda12812ab1147b79c1a6c7aa3adc5f8), de agungkuncoro13021986: autocarul, modificat
  - [2011 Mercedes E350](https://sketchfab.com/3d-models/8d3d8f116c814eb3b1f59f115bf731d2), de vasilebetivu62: mașina mortuară, alungită, modificat
  - [Box-truck](https://sketchfab.com/3d-models/b0e8788b6b774fe3a18eda1895a2b8fe), de Cristian Rus: camionul frigorific și cel de curierat, modificat
  - [Semi Truck](https://sketchfab.com/3d-models/51797d86753e4192a66eb4dabf23ff40), de vividvision0274: semiremorca tirului, modificat
  - [MAN TGX 2010 V8](https://sketchfab.com/3d-models/34ce748d9a4b4de7b035cfe5cb97f5d1), de DevPoly3D: cabina tirului, a camionului cu lemne și a utilajului de zăpadă, modificat
  - [Garbage Truck](https://sketchfab.com/3d-models/5d505fdbcc594cb3b3f1b30be8240ad7), de Lung_ong (cardboard): gunoiera, modificat
  - [Hyundai Tucson And Toyota Hilux](https://sketchfab.com/3d-models/b16f223aaa974c4d85ae2c89e082082b), de Aerosama CFD: Tucson și Hilux, modificat
  - [Realistic Trees Collection](https://sketchfab.com/3d-models/realistic-trees-collection-fe67c886eebf4bcb988d7c45e69995ad), de Jungle Jim: copacii și pădurea (`masini/copaci.js`)
  - Golf 8 și Taigo conduse (`masini/plin-golf8p.js`, `masini/plin-taigop.js`): modelele BloxBloger de mai jos, cu uși, capotă și portbagaj separate și motor desenat pentru joc
- Câinii și pisica: „dog walk 1” (31844), „dog walk 2” (周芸儀), „dog walk” (HonDaMcd) și „sphynx cat” (Animal Animator), Sketchfab, CC BY 4.0, modificate (mai ușoare, mișcarea păstrată în câteva poziții, blană desenată pentru joc).
- BMW Seria 5: „2011 Alpina B5 BiTurbo (F10)” de tonielpro520, Sketchfab, CC BY 4.0, modificat (piese separate, fără inscripții, motorul desenat pentru joc). https://sketchfab.com/3d-models/2011-alpina-b5-biturbo-f10-1bbc44f148a24da8aeea139ef07f2040
- Škoda Superb: „2020 Skoda Superb TSI 380” de Ddiaz Design, Sketchfab, CC BY-NC-SA 4.0, modificat (piese separate, motorul desenat pentru joc); fișierele `plin-superbp*.js` și `nc-superb.js` rămân sub aceeași licență. https://sketchfab.com/3d-models/2020-skoda-superb-tsi-380-b41979349dc14884906ac8e6c7b51bd9
- Modelul foarte detaliat de Škoda Octavia 4 folosit în versiunea privată are o licență care nu permite fișierul într-un loc public; aici este un model mai simplu, de BloxBloger.
- Oamenii și mișcările lor (mers, stat, vorbit): [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), licența MIT, modificate (simplificate, recolorate, haine adăugate). Textul licenței este în `masini/LICENTA-Rocketbox.txt`.
  - [Chs-2 electric locomotive](https://sketchfab.com/3d-models/chs-2-electric-locomotive-474233385dd0436dbac52eb774d04dac), de Randonavt: locomotiva, modificat (`index.html`)
  - [Bombardier S Train Carriage - London Underground](https://sketchfab.com/3d-models/bombardier-s-train-carriage-london-underground-09c298622ed74c46bd85d6969396943f), de timblewee: boghiurile vagonului de călători, modificat (`index.html`)
  - [Train Freight Compartment](https://sketchfab.com/3d-models/train-freight-compartment-2cd8d1032b53426a92abb64a71743aa6), de Prabhu Ram: vagoanele de marfă, modificat (`index.html`)
  - [BIM - Cosari Romania](https://sketchfab.com/3d-models/bim-cosari-romania-ee5fc21a72a94449bc9cebf8a47c09ff), de AMMServices: forma caselor cu mansardă, refăcută (`index.html`)
  - [Romanian / Russian Soviet Block](https://sketchfab.com/3d-models/romanian-russian-soviet-block-no-roof-551c7699fbf34e5ab0cee83a895168a1), de darky.vip21: compoziția blocurilor de garsoniere, refăcută (`index.html`)
  - „Car Concept”, © Darmstadt Graphics Group și Unity Fan, colecția Khronos glTF Sample Assets
- „Volkswagen Golf MK4”, de Jay Hardy (Jay-Artist), CC0.
- „Audi A8 2011”, de zenox3d, licența [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/); fișierul modificat din acest proiect (`masini/plin-a8.js` și `masini/trafic-a8.js`) are aceeași licență.
- Mașini **doar pentru folosire necomercială**, modificate, de [BloxBloger](https://sketchfab.com/BloxBloger), de pe Sketchfab, licența [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): Volkswagen Golf 8, Jetta, Taigo; Škoda Octavia 2 Combi, Octavia 3, Octavia nouă; Seat Toledo, Exeo, Alhambra; Audi SQ8 e-tron; Toyota Hiace; Tesla Model Y. Stau în `masini/nc-*.js` și în fișierele `plin-` cu numele lor.
  - [2020 Volkswagen Golf GTI](https://sketchfab.com/3d-models/2020-volkswagen-golf-gti-fe01d18b69fc415284e4593dcd2855c6)
  - [2010 Volkswagen Jetta (A5)](https://sketchfab.com/3d-models/2010-volkswagen-jetta-a5-6565458e1e4c4b1a95be9c08d44df7ea)
  - [2022 Volkswagen Taigo R](https://sketchfab.com/3d-models/2022-volkswagen-taigo-r-889c0f12356f4779afac13aa265caf80)
  - [2009 Skoda Octavia Combi](https://sketchfab.com/3d-models/2009-skoda-octavia-combi-45b92af9f9e342d9b07ad436a4e722b1)
  - [2014 Skoda Octavia](https://sketchfab.com/3d-models/2014-skoda-octavia-2569b00bd4424316a9c4b7965056213a)
  - [2025 Skoda Octavia](https://sketchfab.com/3d-models/2025-skoda-octavia-da2c4ee71a5d417c9f3d48d1d4cc1661)
  - [1999-2004 Seat Toledo (Mk2) (1M)](https://sketchfab.com/3d-models/1999-2004-seat-toledo-mk2-1m-9f0698a34c77456a8f7ec25bccc0b23e)
  - [2009 Seat  Exeo  Sedan](https://sketchfab.com/3d-models/2009-seat-exeo-sedan-f0d20a3f0f8e428c8232b62e5c92b607)
  - [2000-2010 Seat Alhambra (7M)](https://sketchfab.com/3d-models/2000-2010-seat-alhambra-7m-84760bbdd8394d00808821bbc3ee98a1)
  - [2023 Audi SQ8 e tron](https://sketchfab.com/3d-models/2023-audi-sq8-e-tron-8428af67eb1a43cca3b576d241ee6a32)
  - [1995 - 1998 Toyota Hiace (H1)](https://sketchfab.com/3d-models/1995-1998-toyota-hiace-h1-7c2e08fd1b364f05aef2928d0f285124)
  - [2025 Tesla Model Y](https://sketchfab.com/3d-models/2025-tesla-model-y-619601e7800d418da5922c4fa7833f74)
- Oamenii: din modelul de bază [MakeHuman](http://www.makehumancommunity.org/), CC0, îmbrăcați și animați pentru joc.
- Autospeciala de pompieri și mașina clasică sunt desenate pentru joc.
- Texturi: asfalt, pavaj și zid de piatră de la [Poly Haven](https://polyhaven.com) (CC0); restul sunt desenate pentru joc.
- Numele și siglele mașinilor aparțin producătorilor lor. Proiectul nu are legătură cu ei.
- Grafica 3D: [three.js](https://threejs.org) r128, licența MIT.
