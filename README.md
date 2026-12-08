# EventTide

EventTide je spletna aplikacija za organizacijo dogodkov in upravljanje prijav udeležencev. Omogoča objavo dogodkov, prijave z omejenim številom mest, čakalni seznam in evidentiranje prisotnosti.

Javni katalog je dostopen brez prijave. Po prijavi so v pogledu **Moj račun** na voljo orodja za uporabnikovo vlogo.

## Uporabniške vloge

- **Udeleženec:** pregleduje dogodke, se prijavlja in upravlja svoje prijave.
- **Organizator:** ustvarja in objavlja dogodke, spremlja prijave in evidentira prisotnost.
- **Administrator:** upravlja uporabniške račune, dodeljuje vlogo organizatorja in umika neprimerne dogodke iz javne objave.

## Funkcionalnosti MVP

- Objava in ogled podrobnosti javnih dogodkov ter iskanje po naslovu in filtriranje po kategoriji ali datumu.
- Prijave z upoštevanjem kapacitete.
- Čakalni seznam s samodejnim zapolnjevanjem sproščenih mest.
- Pregled in odpoved lastnih prijav.
- Pregled prijavljenih in evidentiranje prisotnosti.
- Administratorsko upravljanje uporabnikov in moderiranje dogodkov.
- Registracija, prijava in preverjanje uporabniških pravic.

Zasebni dogodki s kodo povabila ali QR-povezavo so predvideni za poznejšo nadgradnjo.

## Tehnologije

- **Frontend:** React, CSS in Vite.
- **Backend:** Node.js in Express.
- **Podatkovna baza:** PostgreSQL.
- **Dostop do baze:** knjižnica `pg`.
- **Avtentikacija:** strežniške seje v PostgreSQL in zgoščevanje gesel z bcrypt.
- **Lokalno okolje:** Docker Compose za podatkovno bazo.
- **Preverjanje kode:** ESLint.
- **Upravljanje različic:** Git in GitHub.
- **Spremljanje razvoja:** GitHub Projects in Issues.

## Dokumentacija

1. [Zasnova rešitve](docs/01-zasnova-resitve.md)
2. [Funkcionalnosti in obseg](docs/02-funkcionalnosti-in-obseg.md)
3. [Podatkovni model](docs/03-podatkovni-model.md)
4. [Arhitektura in tehnološki sklad](docs/04-arhitektura-in-tehnoloski-sklad.md)
5. [Uporabniške zgodbe](docs/05-uporabniske-zgodbe.md)
6. [Wireframe-i](docs/06-wireframes.md)
7. [Arhitekturne odločitve – ADR](docs/adr/)

## Struktura repozitorija

- `frontend/` – React uporabniški vmesnik.
- `backend/` – Express REST API in povezava z bazo.
- `compose.yaml` – konfiguracija lokalne podatkovne baze.
- `.env.example` – primer nastavitev podatkovne baze.
- `backend/.env.example` – primer nastavitev backenda.
- `docs/` – projektna dokumentacija.
- `docs/wireframes/` – slike skic uporabniškega vmesnika.
- `docs/adr/` – zapisi arhitekturnih odločitev.

## Lokalni zagon

### Zahteve

- Node.js 24 in npm.
- Docker Desktop z Docker Compose.
- Git.

Pred zagonom baze odpri Docker Desktop.

### 1. Kloniranje repozitorija

```bash
git clone https://github.com/delimanchev/eventtide.git
cd eventtide
```

### 2. Nastavitev okolja

Ob prvi pripravi iz glavne mape projekta kopiramo vzorčni konfiguraciji:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

V glavni datoteki `.env` nastavimo `POSTGRES_DB`, `POSTGRES_USER` in `POSTGRES_PASSWORD`. V `backend/.env` nastavimo enake vrednosti v `DB_NAME`, `DB_USER` in `DB_PASSWORD`.

Za podpisovanje sejnih piškotkov ustvarimo naključno skrivnost:

```bash
node -e 'console.log(require("node:crypto").randomBytes(32).toString("hex"))'
```

Izpisano vrednost vpišemo v `backend/.env` za `SESSION_SECRET=`. Če vrstica že obstaja, zamenjamo njeno vrednost.

Če želimo ustvariti začetnega administratorja, v `backend/.env` nastavimo še veljaven `ADMIN_EMAIL` in svoje `ADMIN_PASSWORD`. Geslo mora imeti najmanj 12 znakov in največ 72 bajtov UTF-8.

Obe datoteki `.env` sta izključeni iz Gita. V repozitorij dodajamo samo vzorčni datoteki `.env.example` brez dejanskih gesel in skrivnosti.

### 3. Namestitev odvisnosti

Iz glavne mape projekta:

```bash
npm ci --prefix backend
npm ci --prefix frontend
```

### 4. Zagon podatkovne baze

```bash
docker compose up -d --wait database
```

PostgreSQL je na računalniku dosegljiv na naslovu `127.0.0.1:5433`. Znotraj vsebnika uporablja vrata `5432`. Podatki se shranjujejo v imenovanem Docker volumnu `postgres_data`. Docker Compose imenu volumna običajno doda predpono projekta.

Stanje preverimo z:

```bash
docker compose ps
```

### 5. Migracije in začetni administrator

Ko PostgreSQL deluje, iz glavne mape projekta zaženemo:

```bash
npm run db:migrate --prefix backend
```

Ukaz ustvari podatkovne tabele in tabelo za uporabniške seje ter doda začetne kategorije: Izobraževanje, Šport in Umetnost. Ponovni zagon preskoči že izvedene migracije.

Če smo nastavili `ADMIN_EMAIL` in `ADMIN_PASSWORD`, po migracijah ustvarimo začetnega administratorja:

```bash
npm run admin:create --prefix backend
```

Administrator se prijavi prek istega obrazca kot drugi uporabniki. Nove račune, ki jih ustvarimo prek registracijskega obrazca, aplikacija privzeto registrira kot udeležence.

### 6. Zagon backenda

V ločenem terminalu iz glavne mape projekta:

```bash
npm run dev --prefix backend
```

Backend je privzeto dosegljiv na [http://localhost:3001](http://localhost:3001).

### 7. Zagon frontenda

V drugem terminalu iz glavne mape projekta:

```bash
npm run dev --prefix frontend
```

Frontend je privzeto dosegljiv na [http://localhost:5173](http://localhost:5173).

Uporabimo naslov, ki ga izpiše Vite. Če se razlikuje od privzetega, nastavimo `FRONTEND_URL` v `backend/.env` na točen izvor (protokol, gostitelj in vrata, brez zaključne poševnice) in ponovno zaženemo backend. Na sveži bazi je javni seznam prazen, dokler organizator ne objavi prvega prihodnjega javnega dogodka.

Za nastavitev naslova API-ja glej [README frontenda](frontend/README.md).

## Preverjanje delovanja

### Povezava z bazo

```bash
curl -i http://localhost:3001/api/health
```

Pri dosegljivi bazi pričakujemo HTTP 200:

```json
{"status":"ok","database":"connected"}
```

Za preverjanje nedosegljive baze iz glavne mape izvedemo:

```bash
docker compose stop database
curl -i http://localhost:3001/api/health
```

Pričakujemo HTTP 503:

```json
{"status":"error","database":"unavailable"}
```

Bazo nato ponovno zaženemo:

```bash
docker compose up -d --wait database
curl -i http://localhost:3001/api/health
```

Odgovor mora ponovno vrniti HTTP 200.

### Preverjanje frontenda

```bash
npm run lint --prefix frontend
npm run build --prefix frontend
```

Prvi ukaz preveri kodo z ESLint, drugi pa pripravi produkcijsko različico frontenda.

### Funkcionalni preizkus MVP

1. Organizator objavi prihodnji javni dogodek s kapaciteto enega mesta. Obiskovalec ga brez prijave najde prek iskanja in odpre podrobnosti.
2. Prvi udeleženec dobi potrjeno prijavo, drugi pa se uvrsti na čakalni seznam.
3. Prvi udeleženec odpove prijavo. Drugi v razdelku **Moje prijave** po osvežitvi vidi status **Potrjena**.
4. Organizator označi drugega udeleženca kot prisotnega in preveri, da je oznaka po osvežitvi še vedno shranjena.
5. Administrator umakne dogodek iz objave. Po osvežitvi ga ni več na javnem seznamu, javne podrobnosti pa niso več dostopne.

Po objavi ali umiku dogodka osvežimo stran, da vidimo najnovejši javni seznam.

## Ustavitev aplikacije

Frontend in backend ustavimo s `Ctrl+C` v njunih terminalih.

Podatkovno bazo ustavimo iz glavne mape:

```bash
docker compose stop
```

Ponovno jo zaženemo z:

```bash
docker compose up -d --wait database
```

Podatki se pri ustavitvi ohranijo v volumnu. Ukaz `docker compose down -v` odstrani tudi volumen in podatke.

## Razvojni proces

Uporabljamo GitHub Flow:

1. Posodobimo lokalno vejo `main`.
2. Za nalogo ustvarimo razvojno vejo.
3. Spremembe shranjujemo s smiselnimi commiti.
4. Razvojno vejo pošljemo na GitHub.
5. Odpremo pull request v `main`.
6. V PR opišemo spremembe, preverjanje in povezane naloge.
7. Po preverjanju spremembe združimo in lokalno posodobimo `main`.

Primer povezave v opisu PR:

```text
Closes #2
```

Vejo `main` ščiti obvezen pull request brez zahtevanih odobritev. Force push in brisanje sta prepovedana, pravila pa veljajo tudi za administratorja.

Razvoj spremljamo na tabli **EventTide – MVP** s stolpci **To Do**, **Doing** in **Done**. Implementirane funkcionalnosti preverjamo glede na sprejemne kriterije v dokumentaciji.

## Agentno programiranje

Za delo na projektu uporabljamo Codex CLI 0.174.0. Z nameščenima Node.js 24 in npm v terminalu iz korena repozitorija izvedi:

```bash
npm install -g @openai/codex@0.174.0
codex --version
codex
```

Ob prvem zagonu se prijavi po navodilih CLI. Po pregledu projektne konfiguracije označi repozitorij kot zaupanja vreden. [Codex CLI 0.174.0 na npm](https://www.npmjs.com/package/@openai/codex/v/0.174.0)

[AGENTS.md](AGENTS.md) določa strukturo projekta, konvencije, obvezni lint in teste obeh paketov ter spremembe, ki zahtevajo izrecno potrditev. Projekt ima dva skilla:

- [`add-frontend-feature`](.agents/skills/add-frontend-feature/SKILL.md) vodi spremembe Reactovih pogledov, uporabo API-ja ter preverjanje komponent in uporabniških tokov.
- [`add-api-endpoint`](.agents/skills/add-api-endpoint/SKILL.md) vodi spremembe poti Express, preverjanje dostopa in vhodnih podatkov, parametrizirane poizvedbe ter teste API-ja.

[Projektna konfiguracija](.codex/config.toml) uporablja profil `eventtide`, ki omeji pisanje na delovno območje projekta. Zagon zunaj peskovnika zahteva uporabniško odobritev prek politike `on-request`. Za Windows je nastavljen peskovnik `elevated`. Profil omejuje dostop do začasnih map, `~/.ssh`, datotek okolja in pogostih oblik zasebnih ključev, vzorčni datoteki okolja pa sta namenjeni branju. Ujemanje globov na Windows in Linuxu se določi ob zagonu procesa do globine 4. Za nove datoteke je zato potreben nov proces v peskovniku. [Pravila ukazov](.codex/rules/safety.rules) zavrnejo določene predpone za rekurzivni prisilni izbris, `git reset --hard` in prisilni push pri presoji zagona zunaj peskovnika. Pokritost je omejena na zapisane oblike in vrstni red argumentov.

V CLI odpri `/hooks`, preglej projektni hook in potrdi zaupanje. [`PostToolUse`](.codex/hooks.json) se ujema s klici `apply_patch` in zažene [skripto](.codex/lint-after-edit.mjs), ki iz popravka prepozna poti pod `frontend/src/` in `backend/src/` ter izvede lint prizadetih paketov. Za spremembe prek terminala lint zaženi ročno. Obvezna preverjanja obeh paketov so navedena v [AGENTS.md](AGENTS.md). [Navodila za hooke v Codex CLI](https://learn.chatgpt.com/docs/hooks)

Playwright MCP je nastavljen v [`.codex/config.toml`](.codex/config.toml). Na Windows se prek `cmd.exe` zažene `npx -y @playwright/mcp@0.0.86 --headless --browser chromium --isolated`. Za odpiranje naslovov, upravljanje zavihkov in izvajanje kode prek `browser_run_code_unsafe` je nastavljena odobritev. V novi seji z `/mcp` preveri povezavo s strežnikom `playwright`. Če Chromium manjka, uporabi njegovo orodje `browser_install` in ponovi odpiranje strani. Aplikacijo zaženi po navodilih za lokalni zagon in v brskalniku MCP odpri `http://localhost:5173`.

Ohranjanje filtrov javnega kataloga v URL-ju opisujejo [specifikacija](docs/specs/001-filtri-kataloga/spec.md), [načrt](docs/specs/001-filtri-kataloga/plan.md) in [naloge](docs/specs/001-filtri-kataloga/tasks.md). V nalogah so kot opravljeni zabeleženi lint in testi obeh paketov ter preizkus filtrov s Playwright MCP, vključno z osvežitvijo, odpiranjem deljene povezave in čiščenjem filtrov. Samodejni zagon hooka je bil neposredno potrjen z dodajanjem in odstranitvijo začasnega komentarja v `frontend/src/JavniDogodki.jsx` prek `apply_patch`. Lint frontenda je uspel ob obeh klicih, kontrolna vsota datoteke pa je bila po odstranitvi komentarja enaka začetni.

## Trenutno stanje

Funkcionalnosti MVP so implementirane. Preverjen je bil celoten potek od objave dogodka do prijave, čakalnega seznama, odpovedi, evidentiranja prisotnosti in umika iz objave. Preverjena sta bila tudi lokalni zagon iz svežega klona z ločeno bazo in prijava novega administratorja.

## Avtor

Andrej Delimanchev  
GitHub: [delimanchev](https://github.com/delimanchev)

## CI/CD

![CI/CD](https://github.com/alenk2/eventtide/actions/workflows/ci-cd.yml/badge.svg?branch=main)

### Produkcijska namestitev

- Frontend: [EventTide](https://eventtide-frontend.vercel.app/)
- Backend: https://eventtide-backend-production.up.railway.app
- Podatkovna baza: PostgreSQL (Railway)

### Faze cevovoda

- **Lint:** preverjanje kakovosti kode frontenda in backenda z ESLint.
- **Build:** gradnja aplikacije, predpomnjenje npm odvisnosti in shranjevanje artefaktov.
- **Test:** izvajanje 16 avtomatiziranih testov z Vitest in shranjevanje poročil o pokritosti kode.
- **Deploy:** samodejna namestitev pripravljenih artefaktov na Vercel in Railway.

Cevovod se sproži ob pull requestu v vejo main in ob pushu na vejo main. Namestitev se izvede samo ob pushu na main, če so vse predhodne faze uspešne.

Veja main je zaščitena z obveznimi preverjanji lint, build in test.