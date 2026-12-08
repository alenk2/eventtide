# Naloge za ohranjanje filtrov kataloga

Naloge sledijo [specifikaciji](spec.md) in [potrjenemu naÄrtu](plan.md).

- [x] **T01 â€“ Pripravi izvedbo s skillom `add-frontend-feature`.**
  **Datoteke** â€” brez sprememb.
  **Merilo zakljuÄka** â€” pregledani so `AGENTS.md`, navodila skilla, vstop v katalog in obstojeÄi vzorci testov.

- [x] **T02 â€“ Preberi in validiraj filtre iz URL-ja.**
  **Datoteka** â€” `frontend/src/JavniDogodki.jsx`.
  **Merilo zakljuÄka** â€” veljavni iskalni niz, ID kategorije in datum se preberejo. Prazne, neveljavne in podvojene vrednosti se prezrejo brez izgube drugih veljavnih filtrov.

- [x] **T03 â€“ Obnovi obrazec in sestavi zahtevek.**
  **Datoteka** â€” `frontend/src/JavniDogodki.jsx`.
  **Merilo zakljuÄka** â€” povezava izpolni polja in naloÅ¾i rezultate brez oddaje. Katalog preveri ID kategorije po nalaganju moÅ¾nosti. Ob neznani kategoriji ali napaki pri nalaganju kategorij uporabi preostale filtre. Sprememba poizvedbe ob `popstate` obnovi obrazec in rezultate.

- [x] **T04 â€“ ZapiÅ¡i filtre ob oddaji in jih odstrani ob ÄiÅ¡Äenju.**
  **Datoteka** â€” `frontend/src/JavniDogodki.jsx`.
  **Merilo zakljuÄka** â€” urejanje polj pred oddajo ne spremeni URL-ja ali rezultatov. Â»PoiÅ¡ÄiÂ« zapiÅ¡e uporabljene filtre in posodobi seznam, Â»PoÄisti filtreÂ« pa ponastavi polja in naloÅ¾i nefiltriran seznam. Obe dejanji ohranita pot, fragment in druge parametre.

- [x] **T05 â€“ Dodaj teste za zapis, obnovitev in ÄiÅ¡Äenje.**
  **Datoteka** â€” `frontend/src/tests/JavniDogodki.test.jsx`.
  **Merilo zakljuÄka** â€” testi z Vitest in React Testing Library pokrijejo kriterije 1â€“3, vkljuÄno z zapisom Â»ÄŒaj & kavaÂ«, obnovitvijo ob zakasnjenem odgovoru kategorij in ohranitvijo drugih delov povezave pri ÄiÅ¡Äenju.

- [x] **T06 â€“ Dodaj teste za neveljavne filtre in obstojeÄi prikaz.**
  **Datoteka** â€” `frontend/src/tests/JavniDogodki.test.jsx`.
  **Merilo zakljuÄka** â€” testi pokrijejo kriterija 4 in 5. Preverijo zavrnitev neveljavnih in podvojenih vrednosti, nadaljevanje ob nedosegljivih kategorijah, prikaz Â»Ni zadetkovÂ« in odpiranje podrobnosti.

- [x] **T07 â€“ Izvedi obvezni lint in teste obeh paketov.**
  **Datoteke** â€” brez naÄrtovanih sprememb.
  **Merilo zakljuÄka** â€” iz korena uspeÅ¡no teÄejo `npm run lint --prefix frontend`, `npm run lint --prefix backend`, `npm test --prefix frontend` in `npm test --prefix backend`.

- [x] **T08 â€“ Preveri katalog s Playwright MCP.**
  **Datoteke** â€” brez naÄrtovanih sprememb.
  **Merilo zakljuÄka** â€” na lokalni aplikaciji brez prijave so preverjeni oddaja, osveÅ¾itev, odprtje deljene povezave v novem zavihku, ÄiÅ¡Äenje, neveljavni parametri in podrobnosti zadetka. Pregledani so zahtevki in konzola, kljuÄni tok pa je preverjen v ozkem in Å¡irokem prikazu ter ob prehodu na raÄun in nazaj.
