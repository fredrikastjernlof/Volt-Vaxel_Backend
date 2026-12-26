# 🚆 Volt och Växel — Backend API

## 🧾 Beskrivning

Detta repository innehåller backend-delen för projektet **Volt och Växel**, ett kombinerat verkstads- och lagerhanteringssystem som utvecklats inom kursen Fullstackutveckling med ramverk på Webbutvecklingsprogrammet vid Mittuniversitetet.

Uppgiften går ut på att skapa ett lagerhanteringssystem för ett fiktivt företag. I detta projekt har jag valt att utgå från en elloksverkstad, en arbetsmiljö som jag själv har tidigare erfarenhet av.

Jag ville bygga något mer än ett traditionellt lagerhanteringssystem där personalen endast kan se och justera lagersaldon. Tanken med Volt och Växel är därför att knyta samman lagret med det arbete som faktiskt utförs ute i verkstaden.

Systemet följer arbetsprocessen från att en kund felanmäler ett lok till att en arbetsorder skapas, material plockas ut, arbetet utförs och arbetsprotokollet signeras.

Backend-systemet ansvarar för:

- autentisering och rollbaserade behörigheter
- hantering av användarkonton
- artikel- och lagerhantering
- felanmälningar och arbetsordrar
- digitala arbetsprotokoll och signering
- materialförfrågningar, godkännanden och utlämning av material
- lagerhistorik
- uppladdning och optimering av artikelbilder

---

## 🎯 Syfte

Syftet med projektet är att:

- skapa en REST-baserad webbtjänst med CRUD-funktionalitet
- fördjupa mina kunskaper i Hapi.js
- använda JWT för autentisering och skyddade routes
- arbeta med relationsdata i MongoDB
- skapa ett realistiskt arbetsflöde mellan verkstad och förråd
- bygga en backend som konsumeras av en separat Vue-applikation

---

## 🛠️ Tekniker

Projektet är byggt med:

- Node.js
- Hapi.js
- MongoDB Atlas
- Mongoose
- Joi
- JSON Web Token (JWT)
- bcryptjs
- dotenv
- Inert
- Sharp

Under utvecklingen har Bruno använts för att testa webbtjänstens olika endpoints.

---

## 📦 Projektstruktur

```text
Backend/
├── auth/
├── config/
├── controllers/
├── models/
├── routes/
├── scripts/
│   └── seeds/
├── services/
├── uploads/
│   └── articles/
├── utils/
├── validators/
├── server.js
├── package.json
├── package-lock.json
├── .env.sample
├── .gitignore
└── README.md
```

Eftersom projektet innehåller en hel del verksamhetslogik har jag valt att använda services för de delar där flera modeller behöver samverka, exempelvis när en arbetsorder skapas eller när material plockas ut från lagret.

På så sätt behöver inte all logik ligga direkt i respektive controller.

---

## 📦 Datamodeller

Databasen består av sju collections.

### 👤 Users

Innehåller systemets användare, både kunder och anställda.

Användarkonton skapas av verkstadschefen och tilldelas en roll som styr vilka delar av systemet användaren har tillgång till.

Användare som tas bort finns kvar i databasen genom så kallad soft delete. Detta för att tidigare signeringar, arbetsordrar och lagerhändelser fortfarande ska kunna kopplas till rätt person.

### 🔧 Products

Representerar de artiklar som finns i verkstadens förråd.

Exempel på fält:

- `articleNumber`
- `name`
- `description`
- `imageUrl`
- `category`
- `location`
- `quantity`
- `targetQuantity`
- `withdrawalClass`
- `unitPrice`
- `isActive`

Artikelnummer genereras automatiskt utifrån vilken kategori artikeln tillhör.

Artiklarna delas även in i olika uttagsklasser beroende på om reparatören får plocka materialet själv, om det behöver lämnas ut av förrådspersonalen eller om det först kräver godkännande av beredaren.

### 📋 ProtocolTemplates

Innehåller mallar för olika typer av arbeten som utförs i verkstaden, exempelvis motorbyte, axelbyte och huvudströmbrytarbyte.

Beredaren kan skapa egna protokollmallar och lägga till de arbetsmoment som ska ingå i protokollet.

### ⚠️ FaultReports

Representerar de felanmälningar som kommer in från kunderna.

En felanmälan innehåller bland annat loknummer, en beskrivning av felet och aktuell status. En och samma felanmälan kan resultera i flera arbetsordrar.

### 📝 WorkOrders

Innehåller verkstadens arbetsordrar med information om bland annat:

- tillhörande felanmälan
- loknummer och komponent
- verkstadsspår
- ansvarig reparatör
- tilldelade medarbetare
- arbetsprotokoll
- beräknad arbetstid och timkostnad
- status

När en arbetsorder skapas kopieras arbetsmomenten från den valda protokollmallen till arbetsordern. Det innebär att tidigare arbetsprotokoll inte påverkas om mallen ändras eller tas bort.

Varje arbetsmoment signeras av den person som utfört arbetet.

### 📦 MaterialRequests

Representerar materialförfrågningar som är kopplade till en arbetsorder.

Här hanteras bland annat godkännande av dyrare komponenter, restnoteringar, beräknade leveransdatum och utlämning av material.

### 📊 StockMovements

Innehåller historik över förändringar av lagersaldon.

De olika typerna av lagerhändelser är:

- `withdrawal` – uttag via materialförfrågan
- `directWithdrawal` – direktuttag av material
- `delivery` – inleverans
- `return` – retur av material
- `adjustment` – lagerjustering

Lagerhistoriken sparas för att det ska gå att följa vad som har hänt med en artikel, när det skedde och vem som utförde förändringen.

---

## 🔐 Autentisering och användarroller

Webbtjänsten använder JWT (JSON Web Token) för autentisering och skyddade routes.

Skyddade routes kräver:

```txt
Authorization: Bearer TOKEN
```

Lösenord hashas med bcryptjs innan de sparas i databasen.

I systemet finns fem olika användarroller:

| Roll | Användare |
|---|---|
| `manager` | Verkstadschef |
| `planner` | Beredare |
| `repairer` | Reparatör |
| `warehouse` | Förrådspersonal |
| `customer` | Kund |

De olika rollerna har olika behörigheter beroende på vilka arbetsuppgifter de har i verkstaden.

Exempelvis kan förrådspersonalen administrera artiklar och lagersaldon, medan beredaren ansvarar för att skapa arbetsordrar och godkänna materialförfrågningar.

Reparatörer kan läsa arbetsordrar men endast signera arbetsmoment på de arbetsordrar där de själva är aktivt tilldelade. Kunder kan endast se sina egna felanmälningar.

Registrering av nya användare sker genom verkstadschefen och är därför inte en publik funktion.

---

## 🖼️ Artikelbilder

Det finns möjlighet att ladda upp bilder till artiklarna i lagret.

- JPEG, PNG och WebP stöds
- bilder konverteras automatiskt till WebP med Sharp
- bilder skalas ned till maximalt 800 × 800 pixlar
- tidigare artikelbild ersätts vid ny uppladdning
- uppladdade bilder serveras statiskt via Inert

Bilder laddas upp med `multipart/form-data` och fältnamnet `image`.

Maximal storlek för uppladdningen är 5 MB.

---

## 🔗 API Endpoints

Vid lokal utveckling är webbtjänsten tillgänglig på:

```text
http://localhost:3000
```

I nedanstående tabeller används `{id}` för dokumentets ObjectId i MongoDB.

### 🔐 Auth

| Metod | Endpoint | Beskrivning |
|---|---|---|
| POST | `/auth/login` | Logga in användare |

### 👤 Users

| Metod | Endpoint | Beskrivning |
|---|---|---|
| GET | `/users` | Hämta alla användare |
| GET | `/users/{id}` | Hämta användare via id |
| POST | `/users` | Skapa användare |
| PATCH | `/users/{id}` | Uppdatera användare |
| PATCH | `/users/{id}/status` | Aktivera/inaktivera användare |
| PATCH | `/users/me/password` | Byta eget lösenord |
| DELETE | `/users/{id}` | Ta bort användare (soft delete) |

Användaradministrationen hanteras av verkstadschefen. Alla inloggade användare kan byta sitt eget lösenord.

### 🔧 Products

| Metod | Endpoint | Beskrivning |
|---|---|---|
| GET | `/products` | Hämta alla artiklar |
| GET | `/products/{id}` | Hämta artikel via id |
| POST | `/products` | Skapa artikel |
| PATCH | `/products/{id}` | Uppdatera artikel |
| PATCH | `/products/{id}/status` | Aktivera/inaktivera artikel |
| DELETE | `/products/{id}` | Ta bort artikel |
| POST | `/products/{id}/image` | Ladda upp artikelbild |
| DELETE | `/products/{id}/image` | Ta bort artikelbild |
| GET | `/uploads/articles/{filename}` | Visa artikelbild |

Artiklar administreras av förrådspersonalen. För att en artikel ska kunna tas bort måste lagersaldot vara noll och artikeln får inte förekomma i tidigare lagerhändelser eller materialförfrågningar.

### 📋 Protocol Templates

| Metod | Endpoint | Beskrivning |
|---|---|---|
| GET | `/protocol-templates` | Hämta alla protokollmallar |
| GET | `/protocol-templates/{id}` | Hämta protokollmall via id |
| POST | `/protocol-templates` | Skapa protokollmall |
| PATCH | `/protocol-templates/{id}` | Uppdatera protokollmall |
| PATCH | `/protocol-templates/{id}/status` | Aktivera/inaktivera mall |
| DELETE | `/protocol-templates/{id}` | Ta bort protokollmall |

Protokollmallar administreras av beredaren och verkstadschefen.

### ⚠️ Fault Reports

| Metod | Endpoint | Beskrivning |
|---|---|---|
| GET | `/fault-reports` | Hämta felanmälningar |
| GET | `/fault-reports/{id}` | Hämta felanmälan via id |
| POST | `/fault-reports` | Skapa felanmälan |
| PATCH | `/fault-reports/{id}/status` | Uppdatera status |

Felanmälningar skapas av kunder och hanteras därefter av beredaren eller verkstadschefen.

### 📝 Work Orders

| Metod | Endpoint | Beskrivning |
|---|---|---|
| GET | `/work-orders` | Hämta alla arbetsordrar |
| GET | `/work-orders/{id}` | Hämta arbetsorder via id |
| POST | `/work-orders` | Skapa arbetsorder |
| PATCH | `/work-orders/{id}` | Uppdatera arbetsorder |
| PATCH | `/work-orders/{id}/responsible-worker` | Byta ansvarig reparatör |
| POST | `/work-orders/{id}/workers` | Tilldela/återaktivera medarbetare |
| PATCH | `/work-orders/{id}/workers/me/end` | Avsluta egen tilldelning |
| PATCH | `/work-orders/{id}/protocol-steps/{stepNumber}/sign` | Signera arbetsmoment |
| PATCH | `/work-orders/{id}/status` | Uppdatera status |

En arbetsorder kan ha följande statusar:

- `planned`
- `inProgress`
- `reportedComplete`
- `completed`
- `returned`

Innan en arbetsorder kan avrapporteras som färdig måste samtliga arbetsmoment vara signerade och utestående materialförfrågningar vara hanterade.

### 📦 Material Requests

| Metod | Endpoint | Beskrivning |
|---|---|---|
| GET | `/material-requests` | Hämta materialförfrågningar |
| GET | `/material-requests/{id}` | Hämta materialförfrågan via id |
| POST | `/material-requests` | Skapa materialförfrågan |
| PATCH | `/material-requests/{id}/approval-status` | Godkänna/neka material |
| PATCH | `/material-requests/{id}/delivery-status` | Uppdatera leveransstatus |

Materialförfrågningar skapas av medarbetare som är tilldelade en arbetsorder. Beredaren eller verkstadschefen godkänner material som kräver godkännande och förrådspersonalen hanterar utlämningen.

### 📊 Stock Movements

| Metod | Endpoint | Beskrivning |
|---|---|---|
| GET | `/stock-movements` | Hämta lagerhistorik |
| GET | `/stock-movements/{id}` | Hämta lagerhändelse via id |
| POST | `/stock-movements/direct-withdrawal` | Registrera direktuttag |
| POST | `/stock-movements/delivery` | Registrera inleverans |
| POST | `/stock-movements/return` | Registrera retur |
| POST | `/stock-movements/adjustment` | Justera lagersaldo |

Lagersaldot justeras genom lagerhändelser istället för genom att uppdatera antalet direkt på artikeln.

För att undvika att lagersaldot ändras utan att en tillhörande lagerhändelse sparas används databastransaktioner.

---

## Exempel på request body

### Logga in

POST `/auth/login`

```json
{
  "email": "mikael.lundgren@example.com",
  "password": "your_password"
}
```

### Skapa användare

POST `/users`

```json
{
  "name": "Anna Svensson",
  "email": "anna.svensson@example.com",
  "password": "password123",
  "role": "repairer"
}
```

### Skapa artikel

POST `/products`

```json
{
  "name": "Sexkantsbult M12",
  "description": "Sexkantsbult för mekaniska infästningar.",
  "category": "fasteners",
  "location": "V-01",
  "withdrawalClass": "direct",
  "targetQuantity": 200,
  "unitPrice": 12.50
}
```

Artikelnummer genereras automatiskt och lagersaldot är från början noll.

### Skapa protokollmall

POST `/protocol-templates`

```json
{
  "name": "Kontroll av komponent",
  "component": "Mekanisk komponent",
  "description": "Exempel på en protokollmall.",
  "steps": [
    {
      "description": "Kontrollera komponentens skick."
    },
    {
      "description": "Dokumentera eventuella avvikelser."
    }
  ]
}
```

### Skapa felanmälan

POST `/fault-reports`

```json
{
  "locomotiveNumber": "Rc4 1298",
  "title": "Vibrationer från motor",
  "description": "Onormala vibrationer från motor 2 under körning."
}
```

### Skapa materialförfrågan

POST `/material-requests`

```json
{
  "workOrderId": "<work-order-id>",
  "productId": "<product-id>",
  "quantity": 2
}
```

### Öka lagersaldo

POST `/stock-movements/adjustment`

```json
{
  "productId": "<product-id>",
  "direction": "increase",
  "quantity": 10,
  "note": "Justering efter inventering."
}
```

### Minska lagersaldo

POST `/stock-movements/adjustment`

```json
{
  "productId": "<product-id>",
  "direction": "decrease",
  "quantity": 5,
  "note": "Justering efter inventering."
}
```

Ersätt id-värdena i exemplen med id från befintliga dokument i databasen.

---

## 📁 Installation (lokalt)

### 1. Klona repositoryt

Klona detta repository och öppna projektmappen i terminalen.

### 2. Installera dependencies

```bash
npm install
```

### 3. Skapa `.env`

Utgå från filen `.env.sample` som finns i projektet.

```env
PORT=3000
HOST=localhost

MONGO_URI=din_mongodb_connection_string
DB_NAME=voltOchVaxel

JWT_SECRET=din_hemliga_jwt_nyckel

MANAGER_NAME="Mikael Lundgren"
MANAGER_EMAIL=mikael.lundgren@example.com
MANAGER_PASSWORD=

DEMO_PASSWORD=
```

Fyll i anslutningsuppgifterna till din MongoDB-databas, en egen JWT-nyckel och lösenord för chefskontot och demokontona.

MongoDB-databasen behöver ha stöd för transaktioner. Under utvecklingen har MongoDB Atlas använts.

### 4. Seeda databasen

I projektet finns ett antal seedskript för att göra det enklare att komma igång och testa applikationen utan att först behöva skapa alla användare, artiklar och arbetsordrar manuellt.

Kör följande kommandon i angiven ordning:

```bash
node scripts/seeds/seedManager.js
node scripts/seeds/seedProducts.js
node scripts/seeds/seedProtocolTemplates.js
node scripts/seeds/seedDemoData.js
```

Demodatabasen innehåller bland annat 14 användare, 35 artiklar, sju protokollmallar och ett antal felanmälningar, arbetsordrar och materialförfrågningar i olika statuslägen.

### 5. Starta servern

```bash
npm start
```

---

## 👥 Demokonton

För att kunna testa applikationen ur de olika användarnas perspektiv finns färdiga demokonton.

| Namn | E-postadress | Roll |
|---|---|---|
| Mikael Lundgren | mikael.lundgren@example.com | manager |
| Johan Nilsson | johan.nilsson@example.com | planner |
| Lars Johansson | lars.johansson@example.com | warehouse |
| Pontus Andersson | pontus.andersson@example.com | repairer |
| Erik Andersson | erik.andersson@example.com | repairer |
| Elin Karlsson | elin.karlsson@example.com | repairer |
| Maria Lindberg | maria.lindberg@example.com | customer |

Chefskontot använder lösenordet som anges i `MANAGER_PASSWORD`. Övriga demokonton använder lösenordet som anges i `DEMO_PASSWORD`.

Det finns ytterligare demokonton i `seedDemoData.js`.

### Återställa demodatabasen

Om man vill börja om från början efter att ha testat olika funktioner finns ett separat återställningsskript.

```bash
node scripts/seeds/resetDatabase.js --confirm
```

> **Obs:** Detta raderar all befintlig data i databasen `voltOchVaxel` samt uppladdade artikelbilder. Därefter körs samtliga seedskript på nytt. Skriptet är endast avsett för utveckling och testning. Kontrollera databasanslutningen, säkerhetskopiera eventuell data som ska sparas och stoppa servern innan skriptet körs.

---

## 🔐 Säkerhet

Projektet använder:

- JWT för autentisering
- bcryptjs för hashning av lösenord
- rollbaserade behörigheter
- skyddade routes
- miljövariabler via `.env`
- validering med Joi och Mongoose
- filvalidering vid bilduppladdning
- databastransaktioner vid bland annat lagerförändringar

---

## ✅🙌 Det här tar jag med mig från backendutvecklingen

Det här projektet har varit betydligt mer omfattande än mina tidigare backendprojekt och jag har verkligen fått gnugga geniknölarna under arbetets gång. Det som framför allt har varit intressant är att arbeta med ett system där de olika delarna är så beroende av varandra.

Mycket låter enkelt i början, men när man väl börjar fundera på hur allt ska fungera i praktiken dyker det upp betydligt fler frågor än man först tänkt sig. Jag har en tendens att överanalysera och ibland göra saker mer komplicerade än vad de behöver vara. Samtidigt har jag velat skapa ett så verklighetstroget system som möjligt inom tidsramen för projektet. Att hitta balansen mellan realism och avgränsning har varit en utmaning, men också väldigt bra träning i problemlösning.

Jag har också fått testa endpoints till förbannelse. Med fem olika användarroller räcker det inte att kontrollera att ett anrop fungerar, utan även att rätt person får utföra rätt saker. Det har blivit många timmar i Bruno med olika användarkonton, JWT-tokens och testdata. Även om jag vid det här laget är ganska less på att testa endpoints har jag fått en bättre förståelse för hur viktigt det är att testa även det som inte ska fungera.

Det har också varit lärorikt att arbeta vidare med Hapi.js och utnyttja ramverkets möjligheter till validering, autentisering och behörighetskontroll.


