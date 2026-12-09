# Iskanje udeležencev na seznamu prijav

## Uporabniška zgodba

Kot organizator želim v seznamu prijavljenih na dogodek iskati udeležence po imenu, da lahko hitreje označim njihovo prisotnost.

## Namen

Organizator najde pravo prijavo neposredno v odprtem seznamu svojega dogodka, kjer lahko tudi označi prisotnost.

## Funkcionalne zahteve

- Odprti seznam prijav ponuja polje »Išči po imenu ali priimku«. Iskalni niz se lahko ujema s katerim koli delom prikazanega imena ali priimka, ne glede na velikost črk.
- Seznam se posodobi ob vsaki spremembi vnosa. Prazno polje prikaže vse prijave dogodka v obstoječem vrstnem redu.
- Če ima dogodek prijave, a se nobena ne ujema z vnosom, se prikaže »Ni zadetkov.« Za dogodek brez prijav se prikaže »Za ta dogodek še ni prijav.«
- Pri prikazanih potrjenih prijavah je še vedno mogoče označiti in shraniti prisotnost. Čakajoče in odpovedane prijave ostanejo samo za ogled.

## Omejitve

- Sprememba je omejena na frontend. Filtriranje uporablja že naložene prijave in obstoječe odvisnosti, brez sprememb API-ja ali podatkovne baze.

## Sprejemni kriteriji

1. Če seznam vsebuje Ano Novak, Ano Kovač in Miho Kralja, vnos `a` prikaže vse tri, naslednja črka `n` pa zoži seznam na obe Ani. Rezultat se spremeni med tipkanjem brez klika, pritiska tipke Enter ali nove zahteve za prijave.
2. Na istem seznamu vnosa `ova` in `OVA` prikažeta isti seznam dveh prijav, Ano Novak in Ano Kovač.
3. Vnos `xyz` prikaže nič vrstic in sporočilo »Ni zadetkov.« Ko organizator izbriše celoten vnos, se znova prikažejo vse tri prijave v prvotnem vrstnem redu. Pri dogodku brez prijav je prikazano sporočilo »Za ta dogodek še ni prijav.«
4. V filtriranem seznamu organizator pri potrjeni prijavi označi udeleženca kot prisotnega. Po uspešnem shranjevanju je ista prijava označena kot »Prisoten« tudi po izbrisu iskalnega niza in ponovnem odprtju seznama. Pri čakajoči ali odpovedani prijavi izbirnik prisotnosti ni na voljo.
