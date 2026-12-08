# Ohranjanje filtrov javnega kataloga v URL-ju

## Uporabniška zgodba

Kot obiskovalec želim, da povezava do javnega kataloga ohrani uporabljene filtre, da lahko po osvežitvi nadaljujem iskanje ali delim enako filtriran pogled.

## Namen

Obiskovalec lahko obnovi ali deli iskanje po naslovu, kategoriji in datumu začetka brez ponovnega vnosa filtrov.

## Funkcionalne zahteve

- Ob izbiri gumba »Poišči« URL vsebuje uporabljene neprazne filtre. Urejanje polj pred oddajo obrazca ne spremeni URL-ja ali rezultatov.
- Ob prvem odprtju povezave ali osvežitvi strani se veljavni filtri iz URL-ja prikažejo v obrazcu in samodejno uporabijo za prikaz rezultatov.
- Gumb »Počisti filtre« ponastavi vsa tri polja, odstrani parametre filtrov iz URL-ja in prikaže nefiltriran katalog. Drugi deli povezave se ohranijo.
- Prazne, neveljavne in podvojene parametre posameznega filtra katalog prezre. Druge veljavne filtre uporabi. Neznani parametri ne vplivajo na filtriranje. Vrednost iskalnega niza se obravnava kot besedilo.
- Katalog ohrani obstoječa pravila iskanja in prikaza, vključno s prikazom podrobnosti dogodka ter stanji nalaganja, praznega seznama, iskanja brez zadetkov in napake pri nalaganju.

## Omejitve

- Obseg vključuje tri obstoječe filtre javnega kataloga in uporabo brez prijave.
- Sprememba je omejena na frontend. Uporablja obstoječi API in obstoječe odvisnosti, brez posegov v backend ali podatkovno bazo.

## Sprejemni kriteriji

1. Ko obiskovalec vnese iskalni niz »Čaj & kava«, izbere kategorijo in datum ter klikne »Poišči«, URL vsebuje vse tri vrednosti. Če uporabi samo iskalni niz, URL vsebuje samo njegov parameter filtra.
2. Po osvežitvi strani in ob odprtju kopirane povezave v drugem zavihku brez prijave so v obrazcu izpolnjena ista polja. Pri enakih podatkih kataloga se brez dodatnega klika prikažejo isti rezultati v istem vrstnem redu.
3. Ko obiskovalec klikne »Počisti filtre«, so polja ponastavljena, vsi parametri filtrov so odstranjeni in ob enakih podatkih je prikazan isti seznam kot ob odprtju kataloga brez filtrov.
4. Povezava z veljavnim iskalnim nizom, neveljavnim ID-jem kategorije in datumom `2027-02-30` uporabi samo iskalni niz. Povezava s podvojenim parametrom istega filtra prezre ta filter. V obeh primerih se katalog naloži brez napake zaradi parametrov.
5. Ob veljavnem filtru brez zadetkov se prikaže obstoječe sporočilo »Ni zadetkov«. Ob veljavnem filtru z zadetki je mogoče odpreti podrobnosti prikazanega dogodka.
