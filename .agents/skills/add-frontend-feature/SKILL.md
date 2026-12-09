---
name: add-frontend-feature
description: Dodaj ali razširi uporabniško funkcionalnost v React frontendu projekta EventTide. Uporabi pri spremembah pogledov, obrazcev, uporabniških potekov ali prikaza podatkov iz API-ja.
---

# Dodajanje funkcionalnosti frontenda

1. Preberi `AGENTS.md`, ustrezno uporabniško zgodbo v
   `docs/05-uporabniske-zgodbe.md` in skice iz `docs/06-wireframes.md`.
   V `frontend/src/App.jsx` poišči vstop v javni katalog ali račun.
   Za pogled po vlogi preveri `Prijava.jsx` in ustrezno obstoječo komponento.
2. Razširi sorodno funkcijsko komponento ali dodaj datoteko `.jsx` v
   PascalCase. Sledi obstoječim vzorcem s props, `useState` in
   `useEffect`. Uporabi slovenska besedila, pomenske elemente HTML in
   oznake obrazcev. V `App.css` in `index.css` preveri obstoječe razrede
   in spremenljivke CSS. Nove razrede poimenuj v kebab-case.
3. Preveri pogodbo poti v `backend/src/server.js`. Pri klicu `fetch`
   uporabi `import.meta.env.VITE_API_URL ?? "http://localhost:3001"` in
   obstoječo pot pod `/api`. Pri klicih, ki uporabljajo sejo, dodaj
   `credentials: "include"`. Preveri `odgovor.ok` in ob napaki uporabi
   sporočilo `error` iz API-ja, kadar je na voljo. Pri nalaganju v efektu
   sledi vzorcu `AbortController` iz `JavniDogodki.jsx`.
4. Prikaži stanja, pomembna za potek uporabnika, denimo nalaganje,
   prazen seznam, napako in uspeh. Med oddajo onemogoči ponovitev istega
   dejanja in po uspešnem zapisu posodobi prizadeti prikaz. Prikaz po vlogi
   uskladi z obstoječim pogledom računa. Dovoljenja uveljavlja backend.
5. V `frontend/src/tests/` dodaj test `.test.jsx` z Vitest, jsdom in React
   Testing Library. Po zgledu `components.test.jsx` nadomesti `fetch`
   z `vi.stubGlobal` in po testu obnovi globale. Uporabi poizvedbe po
   vlogah in oznakah, za asinhroni prikaz pa `findBy*`. Preveri glavni
   uporabniški potek in relevantno prazno stanje ali napako.
6. Iz korena zaženi `npm run lint --prefix frontend` in
   `npm test --prefix frontend` ter ustrezna ukaza za backend, kot
   določa `AGENTS.md`. Pri spremembi prikaza preveri še potek v brskalniku
   pri ozkem in širokem prikazu ter v ustrezni uporabniški vlogi.
Če peskovnik prepreči branje datotek okolja pri izvajanju testov, uporabi nadomestni postopek iz AGENTS.md in ločeno poročaj o rezultatih privzetega in nadomestnega zagona.