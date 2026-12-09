# Tehnični načrt iskanja udeležencev

## Obstoječi potek in prizadete datoteke

Organizator na strani računa pri svojem dogodku klikne »Prikaži prijave«. `PrijaveDogodka` takrat namesti `SeznamPrijav`, ki naloži `dogodek.prijave` in vse vrstice izriše z `map`. API vrne prikazano ime v polju `ime`. Prisotnost se shrani z zahtevkom `PATCH`, odgovor pa se združi z obstoječo prijavo po njenem ID-ju.

| Datoteka | Predvidena sprememba |
| --- | --- |
| `frontend/src/PrijaveDogodka.jsx` | V `SeznamPrijav` dodaj iskalno polje, izračun prikazanih prijav in sporočilo ob iskanju brez zadetkov. |
| `frontend/src/tests/PrijaveDogodka.test.jsx` | Dodaj teste iskanja in shranjevanja prisotnosti skozi obstoječi pogled. |

## Iskalno polje in lokalno filtriranje

- V `SeznamPrijav` uvedi `useState` za `iskanje` z začetno vrednostjo `""`. Nad seznamom s prijavami uporabi nadzorovan `input` tipa `search` z vidno oznako »Išči po imenu ali priimku«. `onChange` shrani trenutno vrednost, zato se prikaz posodobi ob vsakem vnosu ali brisanju.
- Pri vsakem izrisu izračunaj iskalni niz z `iskanje.trim().toLowerCase()`. Pri nepraznem nizu uporabi `filter` in preveri `prijava.ime.toLowerCase().includes(niz)`. Tako se ujemajo tudi deli priimka v prikazanem polnem imenu. Pri praznem nizu uporabi celoten naloženi seznam. `filter` ohrani vrstni red in ne spremeni izvornih podatkov.
- Prikazane prijave izpelji neposredno iz `prijave` in `iskanje`. Nalaganje ostane vezano na pot dogodka. Zapiranje seznama odstrani `SeznamPrijav`, zato ima ob ponovnem odprtju iskalno polje prazno vrednost. Vsak odprti seznam ima svoje stanje.
- Ohranjen prikaz nalaganja in napak naj se ravna po obstoječih pogojih. Če se uspešno naloži prazno polje prijav, prikaži »Za ta dogodek še ni prijav.« Če ima naloženi seznam prijave in neprazen iskalni niz izloči vse vrstice, prikaži »Ni zadetkov.« Uporabi obstoječe sloge za `input` in `label`.

## Označevanje prisotnosti

Uporabi obstoječi izris vrstic s ključem `prijava.id` in obstoječi `shrani(prijava.id, prisotnost)`. `PATCH /api/organizator/dogodki/:id/prijave/:prijavaId/prisotnost` pošlje izbrano vrednost kot doslej. Funkcijska posodobitev `nastaviPrijave` združi odgovor s pravo prijavo v celotnem seznamu, zato je nova prisotnost vidna tudi po spremembi filtra. Ohrani izbirnik samo pri potrjenih prijavah, njegovo onemogočanje med shranjevanjem ter prikaz uspeha in napake. Sprememba uporablja obstoječe odvisnosti, API in podatkovni model.

## Avtomatizirani testi

Uporabi Vitest, jsdom in React Testing Library po vzoru `components.test.jsx`. Izriši `PrijaveDogodka`, odpri seznam prek gumba in počakaj na naložene prijave z `findBy*`. Z `vi.stubGlobal` nadomesti `fetch`, po testu obnovi globale in vnose sproži s `fireEvent`. Vrstice in izbirnike preveri po vlogah in oznakah.

| Sprejemni kriterij | Preverjanje |
| --- | --- |
| 1. Sprotno filtriranje po delu imena | Pri prijavah Ana Novak, Ana Kovač in Miha Kralj preveri tri vrstice ob vnosu `a` in samo obe Ani po spremembi v `an`. Po obeh vnosih preveri, da je bil za seznam opravljen samo začetni `GET`. |
| 2. Del priimka in velikost črk | Za `ova` in `OVA` preveri isti dve vrstici v istem vrstnem redu, Ano Novak in Ano Kovač. |
| 3. Prazno polje in brez zadetkov | Po vnosu `xyz` preveri nič vrstic in »Ni zadetkov.« Po izbrisu vnosa preveri vse tri vrstice v prvotnem vrstnem redu. Z ločenim praznim odgovorom `GET` preveri »Za ta dogodek še ni prijav.« |
| 4. Prisotnost pri filtriranju | Pripravi potrjeno, čakajočo in odpovedano prijavo. V filtriranem seznamu označi potrjeno prijavo kot »Prisoten«. Preveri `PATCH` za pravi ID in telo z vrednostjo `prisoten`. Uporabi odgovor `PATCH` brez polja `ime`, kot ga vrne API. Preveri novo vrednost med filtriranjem, po čiščenju in po ponovnem odprtju, ko naslednji `GET` vrne shranjeno prisotnost. Pri čakajoči in odpovedani prijavi preveri odsotnost izbirnika. |

Po implementaciji iz korena izvedi `npm run lint --prefix frontend`, `npm run lint --prefix backend`, `npm test --prefix frontend` in `npm test --prefix backend`.

## Preverjanje s Playwright MCP

1. Zaženi lokalno aplikacijo po navodilih v `README.md`. Pripravi organizatorjev dogodek z znanimi imeni in najmanj eno potrjeno prijavo. V novi seji Codex CLI z `/mcp` preveri povezavo s strežnikom `playwright`.
2. S Playwright MCP odpri `http://localhost:5173`, prijavi se kot organizator in na strani računa odpri prijave tega dogodka. Vnesi del imena znak za znakom, ponovi z različnimi velikostmi črk in preveri še del priimka. V omrežnih zahtevkih preveri, da tipkanje ne sproži novega nalaganja prijav.
3. Vnesi niz brez ujemanja in preveri sporočilo. Po izbrisu vnosa preveri vse prijave in njihov vrstni red. Na zadetku s potrjeno prijavo označi prisotnost, preveri sporočilo o uspehu ter po čiščenju in ponovnem odprtju seznama preveri shranjeno vrednost.
4. V ozkem in širokem prikazu preveri vidno oznako iskalnega polja, dostop s tipkovnico in uporabo izbirnika prisotnosti.

## Tveganja in robni primeri

- API vrne eno prikazano ime. Iskanje naj uporablja ta zapis in zajame celoten niz, tudi pri večdelnih imenih. Zunanji presledki v vnosu se prezrejo, notranji presledki in šumniki se ujemajo dobesedno, razen razlik v velikosti črk.
- Enaka imena lahko vrnejo več zadetkov. Med shranjevanjem lahko uporabnik spremeni filter in skrije vrstico. Posodobitev po ID-ju v celotnem seznamu v obeh primerih cilja pravo prijavo.
- Zamuda ali napaka pri nalaganju se lahko zamenja za iskanje brez zadetkov, če se preveri samo število prikazanih vrstic. Sporočilo »Ni zadetkov.« pogojuj z uspešno naloženim nepraznim seznamom in neprazno poizvedbo.
