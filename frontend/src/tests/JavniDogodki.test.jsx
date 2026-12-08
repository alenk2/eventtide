// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import JavniDogodki from "../JavniDogodki.jsx";

const kategorije = [{ id: 2, naziv: "Izobraževanje" }];
const prviDogodek = {
  id: 1,
  naslov: "Čaj & kava",
  kategorija: "Izobraževanje",
  lokacija: "Ljubljana",
  zacetek: "2027-01-15T10:00:00Z",
  konec: "2027-01-15T12:00:00Z",
  rok_prijave: "2027-01-14T10:00:00Z",
  prosta_mesta: 3,
};
const drugiDogodek = { ...prviDogodek, id: 2, naslov: "Jutranji čaj" };
const vsiFiltri = {
  iskanje: "Čaj & kava",
  kategorija_id: "2",
  datum: "2027-01-15",
};

let prvotniUrl;
let prvotnoStanje;
let zahteve;

function odgovor(podatki, ok = true) {
  return { ok, json: async () => podatki };
}

function pripraviApi({
  odgovorKategorij = () => odgovor({ kategorije }),
  dogodki = () => [prviDogodek, drugiDogodek],
} = {}) {
  vi.stubGlobal("fetch", vi.fn(async (pot) => {
    const url = new URL(pot);
    if (url.pathname === "/api/kategorije") return odgovorKategorij();
    if (url.pathname === "/api/dogodki/1") {
      return odgovor({ dogodek: { ...prviDogodek, opis: "Delavnica priprave napitkov." } });
    }

    const filtri = Object.fromEntries(url.searchParams);
    zahteve.push(filtri);
    return odgovor({ dogodki: dogodki(filtri) });
  }));
}

function prikaziKatalog() {
  return render(<JavniDogodki aktiven uporabnik={null} />);
}

function polja() {
  return {
    iskanje: screen.getByRole("searchbox", { name: "Iskanje" }),
    kategorija_id: screen.getByRole("combobox", { name: "Kategorija" }),
    datum: screen.getByLabelText("Datum začetka"),
  };
}

beforeEach(() => {
  prvotniUrl = window.location.href;
  prvotnoStanje = window.history.state;
  window.history.replaceState(null, "", "/");
  zahteve = [];
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(prvotnoStanje, "", prvotniUrl);
});

describe("Filtri javnega kataloga v URL-ju", () => {
  it("Zapiše samo uporabljene filtre in ohrani druge dele URL-ja", async () => {
    window.history.replaceState({ primer: true }, "", "/?vir=domov#dogodki");
    pripraviApi();
    prikaziKatalog();
    await screen.findByRole("option", { name: "Izobraževanje" });

    const poljaObrazca = polja();
    for (const [ime, value] of Object.entries(vsiFiltri)) {
      fireEvent.change(poljaObrazca[ime], { target: { value } });
    }
    expect(window.location.search).toBe("?vir=domov");
    expect(zahteve).toEqual([{}]);

    const gumb = screen.getByRole("button", { name: "Poišči" });
    fireEvent.click(gumb);
    await waitFor(() => expect(zahteve.at(-1)).toEqual(vsiFiltri));
    expect(Object.fromEntries(new URLSearchParams(window.location.search))).toEqual({
      vir: "domov",
      ...vsiFiltri,
    });
    expect(window.location.hash).toBe("#dogodki");
    expect(window.history.state).toEqual({ primer: true });

    fireEvent.change(poljaObrazca.kategorija_id, { target: { value: "" } });
    fireEvent.change(poljaObrazca.datum, { target: { value: "" } });
    fireEvent.click(gumb);
    await waitFor(() => expect(zahteve.at(-1)).toEqual({ iskanje: vsiFiltri.iskanje }));
    expect(Object.fromEntries(new URLSearchParams(window.location.search))).toEqual({
      vir: "domov",
      iskanje: vsiFiltri.iskanje,
    });
    await screen.findByRole("heading", { name: prviDogodek.naslov });
  });

  it("Obnovi deljeno povezavo po nalaganju kategorij in ob ponovnem odprtju", async () => {
    const povezava = `/?${new URLSearchParams(vsiFiltri)}#dogodki`;
    window.history.replaceState(null, "", povezava);
    let vrniKategorije;
    const zakasnjeneKategorije = new Promise((resolve) => { vrniKategorije = resolve; });
    pripraviApi({ odgovorKategorij: () => zakasnjeneKategorije });

    const katalog = prikaziKatalog();
    expect(screen.getByText("Nalaganje dogodkov …")).toBeInTheDocument();
    expect(zahteve).toEqual([]);
    await act(async () => vrniKategorije(odgovor({ kategorije })));

    for (const [ime, vrednost] of Object.entries(vsiFiltri)) {
      expect(polja()[ime]).toHaveValue(vrednost);
    }
    await screen.findByRole("heading", { name: drugiDogodek.naslov });
    const naslovi = [prviDogodek.naslov, drugiDogodek.naslov];
    expect(screen.getAllByRole("heading", { level: 3 }).map((naslov) => naslov.textContent))
      .toEqual(naslovi);
    expect(zahteve).toEqual([vsiFiltri]);

    katalog.unmount();
    prikaziKatalog();
    await screen.findByRole("heading", { name: drugiDogodek.naslov });
    expect(screen.getAllByRole("heading", { level: 3 }).map((naslov) => naslov.textContent))
      .toEqual(naslovi);
    expect(zahteve).toEqual([vsiFiltri, vsiFiltri]);
    for (const [ime, vrednost] of Object.entries(vsiFiltri)) {
      expect(polja()[ime]).toHaveValue(vrednost);
    }
  });

  it("Počisti filtre in prikaže nefiltriran seznam", async () => {
    window.history.replaceState(null, "", `/?vir=domov&${new URLSearchParams(vsiFiltri)}#dogodki`);
    pripraviApi({ dogodki: (filtri) => filtri.iskanje ? [prviDogodek] : [prviDogodek, drugiDogodek] });
    prikaziKatalog();
    await screen.findByRole("heading", { name: prviDogodek.naslov });
    expect(screen.queryByRole("heading", { name: drugiDogodek.naslov })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Počisti filtre" }));
    expect(window.location.search).toBe("?vir=domov");
    expect(window.location.hash).toBe("#dogodki");
    for (const polje of Object.values(polja())) expect(polje).toHaveValue("");
    expect(await screen.findByRole("heading", { name: drugiDogodek.naslov })).toBeInTheDocument();
    expect(zahteve).toEqual([vsiFiltri, {}]);
  });

  it.each([
    ["neveljavno kategorijo in datum", "iskanje=Čaj&kategorija_id=-2&datum=2027-02-30", { iskanje: "Čaj" }],
    ["neobstoječo kategorijo", "iskanje=Čaj&kategorija_id=999", { iskanje: "Čaj" }],
    ["predolg iskalni niz", `iskanje=${"a".repeat(201)}&datum=2027-01-15`, { datum: "2027-01-15" }],
    ["podvojeni filter", "iskanje=Čaj&datum=2027-01-15&datum=2027-01-16", { iskanje: "Čaj" }],
  ])("Prezre %s in uporabi veljavne filtre", async (_opis, poizvedba, veljavni) => {
    window.history.replaceState(null, "", `/?${poizvedba}&vir=domov`);
    pripraviApi();
    prikaziKatalog();
    await screen.findByRole("heading", { name: prviDogodek.naslov });

    expect(zahteve).toEqual([veljavni]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    for (const [ime, polje] of Object.entries(polja())) {
      expect(polje).toHaveValue(veljavni[ime] ?? "");
    }
  });

  it("Ob napaki pri nalaganju kategorij uporabi preostale filtre", async () => {
    window.history.replaceState(null, "", `/?${new URLSearchParams(vsiFiltri)}`);
    pripraviApi({ odgovorKategorij: () => odgovor({ error: "Kategorij trenutno ni mogoče prikazati." }, false) });
    prikaziKatalog();

    expect(await screen.findByRole("alert")).toHaveTextContent("Kategorij trenutno ni mogoče prikazati.");
    await screen.findByRole("heading", { name: prviDogodek.naslov });
    expect(zahteve).toEqual([{ iskanje: vsiFiltri.iskanje, datum: vsiFiltri.datum }]);
    expect(polja().kategorija_id).toBeDisabled();
    expect(new URLSearchParams(window.location.search).get("kategorija_id")).toBe("2");
  });

  it("Ob spremembi poizvedbe v zgodovini obnovi polja in zahtevek", async () => {
    pripraviApi();
    prikaziKatalog();
    await screen.findByRole("heading", { name: prviDogodek.naslov });
    fireEvent.change(polja().iskanje, { target: { value: "Osnutek" } });

    act(() => {
      window.history.replaceState(null, "", "/#dogodki");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(polja().iskanje).toHaveValue("Osnutek");
    expect(zahteve).toEqual([{}]);

    act(() => {
      window.history.replaceState(null, "", "/?iskanje=Čaj#dogodki");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(polja().iskanje).toHaveValue("Čaj");
    await waitFor(() => expect(zahteve).toEqual([{}, { iskanje: "Čaj" }]));
    await screen.findByRole("heading", { name: prviDogodek.naslov });
  });

  it("Ohrani prikaz brez zadetkov in odpiranje podrobnosti", async () => {
    window.history.replaceState(null, "", "/?iskanje=Neznano");
    pripraviApi({ dogodki: (filtri) => filtri.iskanje === "Neznano" ? [] : [prviDogodek] });
    prikaziKatalog();
    expect(await screen.findByRole("heading", { name: "Ni zadetkov" })).toBeInTheDocument();

    fireEvent.change(polja().iskanje, { target: { value: "Čaj" } });
    fireEvent.click(screen.getByRole("button", { name: "Poišči" }));
    await screen.findByRole("heading", { name: prviDogodek.naslov });
    const dialog = screen.getByLabelText("Podrobnosti dogodka", { selector: "dialog" });
    if (!dialog.showModal) {
      dialog.showModal = () => dialog.setAttribute("open", "");
    }
    fireEvent.click(screen.getByRole("button", { name: "Podrobnosti" }));
    expect(await screen.findByRole("dialog", { name: "Podrobnosti dogodka" }))
      .toHaveTextContent("Lokacija: Ljubljana");
  });
});
