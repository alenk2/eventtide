# Tehnični načrt za ohranjanje filtrov kataloga

## Predvidene spremembe

Katalog trenutno sestavi poizvedbo iz obrazca ob kliku »Poišči« in jo hrani v stanju React. Ob osvežitvi se obrazec in poizvedba ponastavita. Kategorije se naložijo ločeno, `App.jsx` pa uporablja fragmente URL-ja za katalog, račun in registracijo.

| Datoteka | Sprememba |
| --- | --- |
| `frontend/src/JavniDogodki.jsx` | Obnovitev in zapis filtrov, nadzorovana polja obrazca ter sestava zahtevka iz veljavnih uporabljenih filtrov. Validacija in delo z URL-jem ostaneta v tej datoteki. |
| `frontend/src/tests/JavniDogodki.test.jsx` | Novi testi uporabniških potekov z Vitest, jsdom in React Testing Library po vzoru obstoječih testov komponent. |

## Branje, validacija in zapis URL-ja

- Ob inicializaciji preberi `window.location.search` z `URLSearchParams`. Obravnavaj samo `iskanje`, `kategorija_id` in `datum`. Z `getAll` preveri, da ima posamezen filter natanko eno vrednost. Prezri prazne, podvojene in neveljavne vrednosti ter ohrani druge veljavne filtre.
- Pri iskalnem nizu odstrani robne presledke in upoštevaj omejitev 200 znakov iz obstoječega API-ja. Vrednost ostane navadno besedilo. `URLSearchParams` poskrbi za kodiranje presledkov, šumnikov in znakov, kot sta `&` in `+`.
- ID kategorije mora biti decimalno pozitivno celo število brez vodilnih ničel in največ `2147483647`. Ko se seznam kategorij naloži, uporabi samo ID, ki je na seznamu. Datum mora biti dejanski koledarski datum v obliki `LLLL-MM-DD`. Veljavnost preveri s primerjavo zapisa z datumom v UTC, API-ju pa pošlji izvorni datumski niz, da ostane njegovo filtriranje po času Europe/Ljubljana enako.
- Ob »Poišči« in »Počisti filtre« sestavi `URL` iz trenutnega naslova, izbriši vse pojavitve treh parametrov filtrov in dodaj veljavne uporabljene vrednosti. Z `history.replaceState` posodobi obstoječi vnos zgodovine brez nalaganja strani. Ohrani pot, fragment, druge parametre in trenutno vrednost `history.state`. Neveljavne vrednosti iz vhodne povezave prezri že ob branju. URL se prepiše ob naslednji oddaji ali čiščenju.

## Uskladitev obrazca, URL-ja in API-ja

1. Obrazec in uporabljene filtre inicializiraj iz istega branja URL-ja. Hrani vrednosti nadzorovanih polj posebej od uporabljenih filtrov, da tipkanje in izbiranje ne sprožita zahtevkov ali sprememb URL-ja.
2. Kadar povezava vsebuje oblikovno veljaven ID kategorije, počakaj z zahtevkom za dogodke do odgovora `GET /api/kategorije`. Ob uspehu prikaži in uporabi kategorijo, če obstaja. Ob neznanem ID-ju prikaži »Vse kategorije« in uporabi preostale filtre. Ob napaki kategorij ohrani obstoječe opozorilo in naloži dogodke s preostalimi filtri. ID iz povezave obdrži, da ga lahko uspešna ponovitev nalaganja kategorij ponovno preveri.
3. Ob oddaji uporabi validirane vrednosti obrazca, iz njih posodobi uporabljene filtre in URL ter uskladi prikaz polj. Ob čiščenju hkrati ponastavi polja in uporabljene filtre. Poizvedbo za `GET /api/dogodki` sestavi samo iz veljavnih uporabljenih filtrov. Uporabi obstoječi `useJavniApi` in njegovo prekinjanje zastarelih zahtevkov.
4. Ob `popstate` ponovno preberi filtre, če se je poizvedbeni del naslova spremenil, in uskladi obrazec ter zahtevek. Prehodi med fragmenti, denimo `#dogodki` in `#racun`, ohranijo filtre. Uporabi obstoječi pogoj `aktiven` za nalaganje podatkov samo v katalogu.

## Avtomatizirani testi

Nadomesti `fetch` z nadzorovanimi odgovori za kategorije, seznam in podrobnosti. Pred vsakim testom nastavi začetni URL, po testu pa obnovi URL in nadomeščene globale. Parametre primerjaj prek `URLSearchParams`, da testi ne bodo odvisni od vrstnega reda ali zapisa kodiranja.

| Kriterij iz specifikacije | Preverjanje |
| --- | --- |
| 1. Zapis filtrov | Vnesi »Čaj & kava«, kategorijo in datum. Pred oddajo se URL in zahtevek ne spremenita. Po oddaji sta v obeh prisotni isti trojici vrednosti. Pri novi oddaji samo z iskanjem prejšnja parametra izgineta. |
| 2. Obnovitev in deljenje | Začni s povezavo s tremi filtri in zakasni odgovor s kategorijami. Po odgovoru preveri vsa polja, zahtevek in vrstni red rezultatov brez oddaje. Ponovni izris začni iz istega URL-ja. |
| 3. Čiščenje | Začni s filtri, dodatnim parametrom in fragmentom `#dogodki`. Po kliku so polja prazna, zahtevek nima filtrov, prikazan je nefiltriran seznam, dodatni parameter in fragment pa sta ohranjena. |
| 4. Neveljavni parametri | Preveri neveljaven in neobstoječ ID kategorije, datum `2027-02-30`, predolg iskalni niz in podvojeni parameter. Veljavni sosednji filtri ostanejo v zahtevku. Dodaj primer nedosegljivih kategorij, pri katerem se seznam naloži s preostalimi filtri. |
| 5. Obstoječi prikaz | Preveri »Ni zadetkov« pri filtriranem praznem seznamu in odprtje podrobnosti pri zadetku. Če jsdom ne podpira metod pogovornega okna, jih nadomesti samo v testu. |

Po implementaciji iz korena izvedi `npm run lint --prefix frontend`, `npm run lint --prefix backend`, `npm test --prefix frontend` in `npm test --prefix backend`.

## Preverjanje s Playwright MCP

1. Z delujočim lokalnim API-jem in vsaj enim objavljenim prihodnjim dogodkom znanega naslova, kategorije in datuma odpri `http://localhost:5173/#dogodki` brez prijave.
2. Izpolni vse tri filtre. Pred oddajo preveri nespremenjen naslov strani in seznam. Klikni »Poišči«, preveri parametre in rezultate ter odpri podrobnosti zadetka.
3. Osveži stran in odpri kopirano povezavo še v novem zavihku brez prijave. Preveri vrednosti obrazca in rezultate brez ponovne oddaje.
4. Klikni »Počisti filtre« in preveri polja, URL ter nefiltrirani seznam. Odpri še povezavo z neveljavnimi in podvojenimi parametri. V omrežnih zahtevkih preveri, da API prejme samo veljavne filtre, v konzoli pa preveri morebitne napake.
5. Ključni tok ponovi v ozkem in širokem prikazu ter preveri prehod iz kataloga na račun in nazaj.

## Tveganja in robni primeri

- Kategorije se naložijo asinhrono. Pri deljeni povezavi z ID-jem mora izbirnik obnoviti vrednost takoj, ko je možnost na voljo, brez vmesnega nefiltriranega zahtevka. Zamudo in neuspešno nalaganje preveri ločeno.
- Pri hitri zaporedni oddaji ali čiščenju lahko starejši odgovor prispe pozneje. Obstoječa prekinitev zahteve in vezava rezultata na pot preprečita prikaz zastarelih zadetkov.
- Deljena povezava obnovi filtre. Nabor prikazanih dogodkov je odvisen od trenutnih podatkov in časa ogleda, saj katalog prikazuje prihajajoče dogodke.
