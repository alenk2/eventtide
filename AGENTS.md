# Navodila za delo na EventTide

EventTide je spletna aplikacija za objavo dogodkov in upravljanje prijav,
čakalnih seznamov ter prisotnosti. Uporabljajo jo udeleženci, organizatorji
in administratorji.

- `frontend/src/` vsebuje vmesnik React (Vite), komponente JSX in sloge CSS.
  Testi komponent so v `frontend/src/tests/`.
- `backend/src/server.js` vsebuje Express REST API. Backend uporablja
  PostgreSQL prek knjižnice `pg`, strežniške seje in bcrypt. Testi API-ja so
  v `backend/tests/`, migracije SQL pa v `backend/db/migrations/`.
- `compose.yaml` zažene lokalni PostgreSQL. Potek v
  `.github/workflows/ci-cd.yml` izvaja lint, gradnjo in teste s pokritostjo
  ob pull requestu v `main` in ob pushu nanjo. Po uspešnih preverjanjih
  ob pushu na `main` namesti frontend na Vercel in backend na Railway.

## Namestitev in lokalni zagon

Uporabi Node.js 24 in npm. Vse spodnje ukaze izvedi iz korena repozitorija.

```sh
npm ci --prefix frontend
npm ci --prefix backend
```

Za lokalni zagon sledi poglavju **Lokalni zagon** v [README.md](README.md)
za pripravo datotek `.env` in `backend/.env` iz vzorcev ter za nastavitev
`SESSION_SECRET`. Po zagonu Docker Desktop pripravi lokalno bazo.

```sh
docker compose up -d --wait database
npm run db:migrate --prefix backend
```

V ločenih terminalih zaženi backend (privzeto `localhost:3001`) in frontend
(privzeto `localhost:5173`).

```sh
npm run dev --prefix backend
npm run dev --prefix frontend
```

Backend lahko zaženeš brez spremljanja sprememb z `npm start --prefix backend`.

## Obvezno preverjanje pred zaključkom implementacije

Izvedi lint in teste za oba dela projekta. Odpravi napake, ki jih povzroči
sprememba. V poročilu navedi neuspešna preverjanja in morebitne ovire pri izvedbi.

```sh
npm run lint --prefix frontend
npm run lint --prefix backend
npm test --prefix frontend
npm test --prefix backend
```

CI uporablja `npm run test:coverage --prefix frontend` in
`npm run test:coverage --prefix backend`. Obstoječi testi v CI tečejo brez
storitve PostgreSQL.

### Testi brez datotek okolja v peskovniku

Če se `npm test` ustavi pred zagonom testov, ker peskovnik zavrne branje zaščitene datoteke okolja (npr. `EPERM` pri `.env.local`), uporabi spodnji postopek za celoten nabor Vitest, če testi teh datotek ne potrebujejo. Vsak sklop izvedi v ločenem procesu PowerShell z navedeno delovno mapo.
```powershell
# Delovna mapa: frontend/
node --input-type=module -e 'import { startVitest } from ''vitest/node''; await startVitest([], { watch: false }, { envDir: false });'
# Delovna mapa: backend/
$env:DOTENV_CONFIG_PATH = "tests/nonexistent-test-env"
node --input-type=module -e 'import { startVitest } from ''vitest/node''; await startVitest([], { watch: false }, { envDir: false });'
```
Pot `tests/nonexistent-test-env` mora ostati neobstoječa, da backendov `dotenv` preskoči branje datoteke okolja. Ne zahtevaj dodatnih dovoljenj za branje zaščitenih datotek. V poročilu navedi blokirani privzeti ukaz in razlog ter ločeno rezultat nadomestnega zagona s številom uspešnih, neuspešnih in preskočenih testov. Merila posamezne naloge upoštevaj, kot so zapisana.

## Preverjanje uporabniškega vmesnika s Playwright MCP

Playwright MCP omogoča Codexu, da v brskalniku pregleda vmesnik in
preizkusi uporabniške tokove. Zaženi aplikacijo po navodilih za lokalni
zagon in v novi seji Codex CLI z ukazom `/mcp` preveri, ali je strežnik
`playwright` povezan. Nato z njegovimi orodji odpri
`http://localhost:5173`, izvedi korake preverjanega toka in preveri
prikaz ter odziv vmesnika.

## Kaj prebrati pred spremembo

- Za prvi pregled in lokalni zagon preberi [README.md](README.md).
  Za naslov API-ja in gradnjo frontenda glej [frontend/README.md](frontend/README.md).
- Pri načrtovanju funkcionalnosti preberi [zasnovo rešitve](docs/01-zasnova-resitve.md),
  [funkcionalnosti in obseg](docs/02-funkcionalnosti-in-obseg.md) ter ustrezne
  [uporabniške zgodbe s sprejemnimi kriteriji](docs/05-uporabniske-zgodbe.md).
  Za pregled že implementiranega MVP glej [pregled projekta](docs/07-pregled-projekta.md).
- Pred posegom v podatke ali poizvedbe preberi [podatkovni model](docs/03-podatkovni-model.md).
  Pred spremembo arhitekture, API-ja ali avtentikacije preberi
  [arhitekturo in tehnološki sklad](docs/04-arhitektura-in-tehnoloski-sklad.md)
  ter ustrezne odločitve v [docs/adr/](docs/adr/).
- Pred spremembo uporabniškega vmesnika preglej [opis wireframov](docs/06-wireframes.md)
  in ustrezne skice v [docs/wireframes/](docs/wireframes/).

## Konvencije v kodi

- Uporabljaj module ES (`import` in `export`). Sledi slogu datoteke,
  ki jo urejaš, in pravilom ESLint v obeh paketih.
- Reactove funkcijske komponente in njihove datoteke `.jsx` poimenuj
  v PascalCase (npr. `MojePrijave.jsx`). Za spremenljivke in funkcije
  uporabi camelCase (npr. `nastaviUporabnika`), za razrede CSS pa
  kebab-case (npr. `event-card`).
- Uporabniška besedila in opise testov piši v slovenščini. Pri domenskih
  imenih sledi obstoječim izrazom, kot so `dogodek`, `uporabnik` in `prijava`.
- Ohrani obstoječa imena poti in polj API-ja. Poti so pod `/api`, npr.
  `/api/moje-prijave`. Imena stolpcev, kot je `rok_prijave`, uporabljajo
  snake_case. Za poizvedbe z uporabniškimi vrednostmi uporabljaj parametre `pg`.
- Sledi obstoječim testom Vitest. Frontend uporablja React Testing Library
  in jsdom, backend pa Supertest.

## Spremembe, ki zahtevajo izrecno potrditev

Brez izrecne potrditve uporabnika ne dodajaj, spreminjaj ali briši migracij,
konfiguracije CI/CD in namestitve ali konfiguracije okolja. To vključuje
`backend/db/migrations/`, `.github/workflows/`, `frontend/vercel.json`,
`compose.yaml`, datoteke `.env*` in nastavitve okolij na Vercelu ter Railwayu.

## Varnost Codex CLI

### Projektna konfiguracija

- Zaženi Codex iz korena repozitorija in uporabi zaupanja vredno projektno
  konfiguracijo `.codex/config.toml`. Profil `eventtide` omeji pisanje
  v peskovniku na delovno območje projekta. Za zahteve za zagon zunaj
  peskovnika je nastavljena uporabniška potrditev (`on-request`).
- Profil z vnosi `deny` omeji branje in pisanje datotek okolja, datotek s
  pogostimi imeni ali končnicami zasebnih ključev ter uporabniške mape
  `~/.ssh`. Na Windows je izbran peskovnik `elevated`. Na Windows in
  Linuxu se ujemanja vzorcev določijo ob zagonu procesa, do nastavljene
  globine. Za novo ustvarjene datoteke zaženi nov proces v peskovniku.
- `.codex/rules/safety.rules` zavrne ujemajoče se predpone ukazov, kot so
  `rm -rf`, `git push --force` in `git reset --hard`. Pravila Codex
  primerjajo argumente po položaju in urejajo zahteve za zagon zunaj
  peskovnika. Pokritost je omejena na navedene oblike ukazov.
- V CLI z `/hooks` preglej in potrdi projektni hook. Po klicu
  `apply_patch`, ki navede datoteko pod `frontend/src/` ali `backend/src/`,
  hook zažene lint prizadetega paketa in sporoči napake. Potrebuje
  nameščene odvisnosti. Spremembe prek terminala zahtevajo ročni lint.

### Navodila agentu

- Ne izvajaj destruktivnih ukazov, vključno z enakovrednimi ukazi v
  PowerShellu ali ukazi z drugačnim vrstnim redom argumentov.
- Ne odpiraj, kopiraj ali izpisuj skrivnosti. Za nastavitve uporabi
  dokumentacijo in vzorčne datoteke okolja. Ne zahtevaj zagona zunaj
  peskovnika za obhod zaščite skrivnosti.
- Pred zaključkom implementacije izvedi lint in teste obeh paketov,
  tudi če je hook že izvedel lint.
