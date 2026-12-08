---
name: add-api-endpoint
description: Dodaj ali razširi pot REST API v Express backendu projekta EventTide. Uporabi pri spremembah pogodb API-ja, dostopa do poti ali obdelave zahtev.
---

# Dodajanje poti API

1. Preberi `AGENTS.md` in sprejemne kriterije v `docs/05-uporabniske-zgodbe.md`.
   Pri delu s podatki preveri še `docs/03-podatkovni-model.md`. V
   `backend/src/server.js` poišči sorodno pot pod `/api` in preveri njene
   odjemalce. Ohrani imena poti, polj in obliko obstoječih odgovorov.
2. Določi pravila dostopa. Za zaščiteno pot dodaj `zahtevajPrijavo` in
   nato po potrebi `zahtevajVlogo(...)`. Identiteto vzemi iz
   `req.uporabnik.id`, ki jo določi strežniška seja. Pri virih z lastnikom
   omeji poizvedbo tudi po lastniku. Pri zaščitenih zahtevah, ki spreminjajo
   podatke, uporabi obstoječi vzorec preverjanja glave `Origin` proti
   `frontendUrl`.
3. Pred poizvedbo preveri tipe, obvezna in dovoljena polja ter domenske
   omejitve. Za identifikatorje PostgreSQL tipa `integer` sledi obstoječemu
   razponu od 1 do 2147483647. Vrni ustrezen status in pri napaki JSON
   `{ error: "…" }` s slovenskim sporočilom. Obstoječe poti uporabljajo
   na primer 400 za neveljaven vnos, 401 za manjkajočo sejo, 403 za
   zavrnjen dostop in 409 za konflikt stanja.
4. Vrednosti podaj ločeno prek parametrov `$1`, `$2` in naprej v
   `pool.query` ali `povezava.query`. Dinamična imena stolpcev vzemi le
   s seznama dovoljenih polj, kot pri urejanju dogodka. Pri več povezanih
   zapisih uporabi transakcijo z razveljavitvijo ob napaki in sprostitvijo
   povezave. Pri pravilih, odvisnih od sočasnih zapisov, preveri vzorec
   `FOR UPDATE` pri prijavi in odpovedi prijave.
5. V `backend/tests/` dodaj teste Vitest in Supertest z izvozom `app`,
   po zgledu `auth.test.js`. Preveri status in vsebino odgovora za uspeh,
   neveljaven vnos ter po potrebi manjkajočo sejo, napačno vlogo, tuj vir
   ali nedovoljen izvor. Obstoječi testi preverjajo zavrnitve brez baze.
   Za primere, ki potrebujejo prave seje ali SQL, uporabi ločeno testno
   bazo in počisti testne podatke ter zapri povezave.
6. Iz korena zaženi `npm run lint --prefix backend` in
   `npm test --prefix backend` ter ustrezna ukaza za frontend, kot določa
   `AGENTS.md`. Upoštevaj tudi zahteve za potrditev sprememb migracij,
   CI/CD in okolja.
