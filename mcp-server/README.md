# EventTide MCP

Strežnik `eventtide` omogoča agentu pregled javnih prihajajočih dogodkov in prijavo nanje z namenskim računom udeleženca. Codex zažene lokalni proces Node.js 24 in z njim komunicira prek standardnega vhoda in izhoda (MCP stdio). Strežnik kliče obstoječi Express REST API prek vgrajenega `fetch`. API upravlja seje, preverja pravice in zapisuje prijave v PostgreSQL.

Strežnik je napisan v TypeScriptu (ES moduli). `src/index.ts` z MCP SDK (`@modelcontextprotocol/server`) registrira orodja in vir, `src/api.ts` pa izvaja HTTP zahtevke in upravlja sejni piškotek. Zod preverja argumente orodij in odgovore pri prijavi v račun ter na dogodek.

## Lokalna priprava

1. Z Node.js 24 in npm iz korena repozitorija namesti odvisnosti in prevedi TypeScript v `mcp-server/dist/`.

   ```sh
   npm ci --prefix mcp-server
   npm run build --prefix mcp-server
   ```

2. Pripravi okolje backenda po poglavju **Lokalni zagon** v [glavnem README-ju](../README.md). Zaženi Docker Desktop, nato iz korena repozitorija zaženi bazo, izvedi migracije in zaženi Express.

   ```sh
   npm ci --prefix backend
   docker compose up -d --wait database
   npm run db:migrate --prefix backend
   npm run dev --prefix backend
   ```

3. V drugem terminalu zaženi frontend z `npm ci --prefix frontend` in nato `npm run dev --prefix frontend`. Na `http://localhost:5173` prek registracijskega obrazca ustvari namenski testni račun. Novi računi dobijo vlogo udeleženca. Za preizkus potrebuješ tudi javno objavljen prihodnji dogodek z odprtim rokom za prijavo.
4. Kopiraj `mcp-server/.env.example` v lokalno datoteko `mcp-server/.env` in v njej nastavi naslednje vrednosti.

   | Spremenljivka | Lokalna nastavitev |
   | --- | --- |
   | `EVENTTIDE_API_URL` | `http://localhost:3001` oziroma osnovni naslov backenda |
   | `EVENTTIDE_ORIGIN` | `http://localhost:5173` oziroma izvor, ki se ujema z nastavitvijo `FRONTEND_URL` backenda |
   | `EVENTTIDE_EMAIL` | E-poštni naslov namenskega udeleženca |
   | `EVENTTIDE_PASSWORD` | Geslo namenskega udeleženca |

## Nastavitev Codexa

Projekt uporablja naslednjo nastavitev v [`.codex/config.toml`](../.codex/config.toml). Codex zaženi iz korena repozitorija, da se relativni poti pravilno razrešita. `--env-file` je zastavica Node.js, ki naloži lokalno okolje pred zagonom strežnika. Naslova v tabeli `env` imata prednost pred istoimenskima vrednostma v datoteki `.env`.

```toml
[mcp_servers.eventtide]
command = "node"
args = ["--env-file=mcp-server/.env", "mcp-server/dist/index.js"]
startup_timeout_sec = 30

[mcp_servers.eventtide.env]
EVENTTIDE_API_URL = "http://localhost:3001"
EVENTTIDE_ORIGIN = "http://localhost:5173"

[mcp_servers.eventtide.tools.register_for_event]
approval_mode = "approve"
```

V novi seji Codex CLI z `/mcp` preveri povezavo s strežnikom `eventtide`. Projektna nastavitev zahteva odobritev za klic orodja, ki odda prijavo. [Dokumentacija Codexa za MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

## Orodja in vir

| Orodje | Argumenti in primer | Rezultat |
| --- | --- | --- |
| `list_events` | Vsi filtri so neobvezni. `iskanje` je del naslova (največ 200 znakov), `kategorija_id` je ID kategorije, `datum` pa datum začetka v obliki `LLLL-MM-DD` po času Europe/Ljubljana. Primer `{"iskanje":"123","kategorija_id":1,"datum":"2026-12-29"}`. Brez filtrov uporabi `{}`. | `dogodki` s povzetki javnih prihajajočih dogodkov. |
| `get_event_details` | Obvezni ID dogodka. Primer `{"id":1}`. | `dogodek` z opisom, terminom, rokom prijave in številom prostih mest. |
| `register_for_event` | Obvezni ID dogodka. Primer `{"id":1}`. | `prijava` s polji `id`, `dogodek_id` in `status` ter polje `sporocilo`. Status je `potrjena` ali `cakalna`, če so mesta zasedena. |

Vsi ID-ji morajo biti cela števila od 1 do 2147483647. Uspešen klic vrne strukturirane podatke in besedilni zapis JSON.

Vir `eventtide://data-model` prek branja virov MCP vrne [podatkovni model EventTide](../docs/03-podatkovni-model.md) kot `text/markdown`, vključno z ER-diagramom ter opisom entitet in povezav. Datoteka mora ostati dostopna v mapi `docs/` repozitorija.

## Seje, validacija in napake

Javni branji `GET /api/dogodki` in `GET /api/dogodki/:id` delujeta brez seje. Ko orodje prvič potrebuje sejo, pošlje e-pošto in geslo na `POST /api/auth/login`, iz glave `Set-Cookie` prebere `eventtide.sid` in ga hrani v pomnilniku procesa. Nato ga pošlje v glavi `Cookie` pri `POST /api/dogodki/:id/prijava`. Zahtevki vsebujejo tudi glavo `Origin`. Če oddaja prijave vrne HTTP 401, strežnik zavrže uporabljeni piškotek in lahko ob naslednjem klicu vzpostavi novo sejo.

Zod zavrne neveljavne argumente pred klicem API-ja. Pri odgovorih javnih branj se JSON razčleni brez preverjanja oblike po shemi. Vsak HTTP zahtevek ima omejitev 10 sekund in preusmeritvam ne sledi. Napake pri izvedbi orodja se vrnejo kot `isError: true` z besedilnim pojasnilom brez surovega telesa odziva API-ja. Sporočila razlikujejo med manjkajočimi poverilnicami, manjkajočim piškotkom, neveljavnim odgovorom, omrežno napako in prekoračitvijo časa. HTTP 401 pomeni zavrnjeno avtentikacijo, 403 zavrnjen dostop (preveri vlogo in izvor), 404 nedostopen dogodek, 409 pa obstoječo prijavo ali potek roka.

## Primer zahteve agentu

> Prek strežnika `eventtide` najprej pokliči `list_events` z argumentom `{"iskanje":"123"}`. Če najdeš dogodek ID 1, pokliči `get_event_details` z `{"id":1}`. Če je rok za prijavo še odprt, nato natanko enkrat pokliči `register_for_event` z istim ID-jem. Poročaj o podrobnostih, statusu prijave ali napaki. Če iskanje ne vrne dogodka ID 1, se ustavi.

Pri praktičnem preizkusu prek registriranega strežnika je `get_event_details` za dogodek ID 1 vrnil naslov **123** in 119 prostih mest. En klic `register_for_event` za namenski testni račun je uspešno vrnil status `potrjena` in ID prijave 6. Preizkus je zajel podrobnosti in oddajo prijave.

## Omejitve in poverilnice

Vsak proces uporablja en nastavljen račun. MCP omogoča pregled javnih prihajajočih dogodkov in oddajo prijave. Odpovedi, pregled lastnih prijav in organizatorska opravila so na voljo prek aplikacije. Strežnik oddaje ne ponovi samodejno. Ob časovni ali omrežni napaki najprej preveri **Moje prijave** v aplikaciji, saj je backend prijavo morda že shranil.

`mcp-server/.env` je izključen iz Gita. V repozitorij sodi le vzorec brez dejanskih poverilnic. Geslo v commitu ostane v zgodovini tudi po odstranitvi vrstice in lahko drugemu omogoči prijavo v račun ter oddajo prijav v njegovem imenu.
