# Naloge za iskanje udeležencev

Naloge sledijo [specifikaciji](spec.md) in [potrjenemu tehničnemu načrtu](plan.md).

- [x] **T01 – Uporabi skill `add-frontend-feature`.** Pred posegom preglej navodila projekta, zgodbo US-07, skico seznama prijav ter obstoječi pogled organizatorja in pogodbo API-ja.
  - **Datoteke za pregled** `.agents/skills/add-frontend-feature/SKILL.md`, `AGENTS.md`, `docs/05-uporabniske-zgodbe.md`, `docs/06-wireframes.md`, `frontend/src/PrijaveDogodka.jsx`, `backend/src/server.js`.
  - **Merilo zaključka** Potrjena sta vstop v seznam prijav in uporaba obstoječega polja `ime`, poti API-ja ter odvisnosti.
- [x] **T02 – Dodaj sprotno iskanje.** V `SeznamPrijav` dodaj označeno nadzorovano iskalno polje z lokalnim stanjem. Iz že naloženih prijav izpelji zadetke po delu imena ali priimka brez razlikovanja velikosti črk.
  - **Prizadeta datoteka** `frontend/src/PrijaveDogodka.jsx`.
  - **Merilo zaključka** Tipkanje in brisanje takoj posodobita prikaz brez novih zahtevkov. Prazno polje prikaže vse prijave v prvotnem vrstnem redu. Prikaza »Ni zadetkov.« in »Za ta dogodek še ni prijav.« ustrezata dejanskemu stanju.
- [x] **T03 – Ohrani označevanje prisotnosti.** V filtriranem prikazu uporabi obstoječi izbirnik in shranjevanje po ID-ju prijave. Odgovor `PATCH` združi s pravo prijavo v celotnem seznamu.
  - **Prizadeta datoteka** `frontend/src/PrijaveDogodka.jsx`.
  - **Merilo zaključka** Samo potrjene prijave imajo izbirnik. Med shranjevanjem je onemogočen, uspeh in napaka sta prikazana, shranjena prisotnost pa je vidna po čiščenju filtra in ponovnem odprtju seznama.
- [x] **T04 – Pokrij vse sprejemne kriterije z avtomatiziranimi testi.** Uporabi Vitest, jsdom in React Testing Library. Nadomesti `fetch` z `vi.stubGlobal` in po testu obnovi globale.
  - **Prizadeta datoteka** `frontend/src/tests/PrijaveDogodka.test.jsx`.
  - **Merilo zaključka** Testi preverijo `a` → `an` brez dodatnega `GET`, enake zadetke za `ova` in `OVA`, sporočilo ob `xyz`, obnovitev vrstnega reda po čiščenju in prazen odgovor API-ja. Preverijo tudi `PATCH` za pravi ID z vrednostjo `prisoten`, prikaz shranjene vrednosti po čiščenju in ponovnem odprtju ter odsotnost izbirnika pri čakajočih in odpovedanih prijavah.
- [x] **T05 – Izvedi lint in teste obeh paketov.** Iz korena zaženi `npm run lint --prefix frontend`, `npm run lint --prefix backend`, `npm test --prefix frontend` in `npm test --prefix backend`.
  - **Datoteke za preverjanje** `frontend/package.json`, `backend/package.json` ter spremenjene izvorne in testne datoteke.
  - **Merilo zaključka** Vsi štirje ukazi uspejo. Odpravi napake, ki jih povzroči sprememba, in zabeleži morebitne ovire pri izvedbi.
  - **Standardno preverjanje zunaj peskovnika** Uspeli so vsi štirje ukazi. Lint frontenda je končal z 0 napakami in 2 opozoriloma v `frontend/coverage/`, lint backenda pa brez napak. Frontend testi 24/24, backend testi 8/8.
  - **Predhodno preverjanje v peskovniku** Lint obeh paketov je uspel. Privzeta ukaza za teste sta se ustavila pri nalaganju zaščitenih datotek okolja. Nadomestni zagon Vitest brez nalaganja teh datotek je uspel za oba celotna nabora (frontend 24/24, backend 8/8).
- [x] **T06 – Preveri tok s Playwright MCP.** Po lokalnem zagonu in preverjanju povezave z `/mcp` odpri aplikacijo kot organizator ter preizkusi iskanje in shranjevanje prisotnosti.
  - **Datoteki za pregled** `README.md` in `frontend/src/PrijaveDogodka.jsx`.
  - **Merilo zaključka** V ozkem in širokem prikazu so potrjeni dostop do polja s tipkovnico, sprotni zadetki brez dodatnega `GET`, sporočilo brez zadetkov, obnovitev seznama po čiščenju in prikaz shranjene prisotnosti po ponovnem odprtju.
  - **Rezultat preverjanja** Pri 390 px in 1280 px sta `ar` in `AR` vrnila enak zadetek med prvotnimi prijavami. Po dodani prijavi sta `oma` in `OMA` pri obeh širinah vrnila isti zadetek po delu priimka. Tipkanje ni sprožilo dodatnih zahtevkov API. Preverjeni so bili dostop s tipko Tab, sporočilo »Ni zadetkov.« in prvotni vrstni red po čiščenju. Shranjevanje prisotnosti iz filtriranega seznama je vrnilo `PATCH 200`, vrednost »Prisoten« pa je ostala po čiščenju in ponovnem odprtju. Konzola je pred prijavo zabeležila dva odziva `401` pri preverjanju seje. Po prijavi ni bilo novih napak.
