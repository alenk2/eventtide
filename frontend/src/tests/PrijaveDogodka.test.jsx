// @vitest-environment jsdom

import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import PrijaveDogodka from "../PrijaveDogodka.jsx";

const potPrijav = "/api/organizator/dogodki/8/prijave";
const prijave = [
  { id: 11, ime: "Ana Novak", status: "potrjena", prisotnost: "neevidentirana" },
  { id: 12, ime: "Ana Kovač", status: "cakalna", prisotnost: "neevidentirana" },
  { id: 13, ime: "Miha Kralj", status: "odpovedana", prisotnost: "neevidentirana" },
];

function odgovor(podatki, ok = true) {
  return { ok, json: async () => podatki };
}

function odpriPrijave() {
  fireEvent.click(screen.getByRole("button", { name: "Prikaži prijave" }));
}

function prikaziPrijave(seznam = prijave) {
  const fetchMock = vi.fn().mockResolvedValue(odgovor({ dogodek: { prijave: seznam } }));
  vi.stubGlobal("fetch", fetchMock);
  render(<PrijaveDogodka dogodekId={8} />);
  odpriPrijave();
  return fetchMock;
}

function prikazanaImena() {
  return screen.queryAllByRole("listitem").map((vrstica) => vrstica.textContent.split(" · ")[0]);
}

function spremeniIskanje(polje, value) {
  fireEvent.change(polje, { target: { value } });
}

function izbirnikPrisotnosti() {
  return screen.getByRole("combobox", { name: "Prisotnost:" });
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("Sproti poišče del imena brez dodatne zahteve za prijave", async () => {
  const fetchMock = prikaziPrijave();
  const polje = await screen.findByRole("searchbox", { name: "Išči po imenu ali priimku" });

  spremeniIskanje(polje, "a");
  expect(prikazanaImena()).toEqual(["Ana Novak", "Ana Kovač", "Miha Kralj"]);
  spremeniIskanje(polje, "an");
  expect(prikazanaImena()).toEqual(["Ana Novak", "Ana Kovač"]);
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining(potPrijav),
    expect.objectContaining({ credentials: "include" }),
  );
});

it("Poišče del priimka ne glede na velikost črk", async () => {
  prikaziPrijave();
  const polje = await screen.findByRole("searchbox");

  spremeniIskanje(polje, "ova");
  expect(prikazanaImena()).toEqual(["Ana Novak", "Ana Kovač"]);
  spremeniIskanje(polje, "OVA");
  expect(prikazanaImena()).toEqual(["Ana Novak", "Ana Kovač"]);
});

it("Prikaže sporočilo brez zadetkov in po čiščenju obnovi vrstni red", async () => {
  prikaziPrijave();
  const polje = await screen.findByRole("searchbox");

  spremeniIskanje(polje, "xyz");
  expect(prikazanaImena()).toEqual([]);
  expect(screen.getByRole("status")).toHaveTextContent("Ni zadetkov.");
  spremeniIskanje(polje, "");
  expect(prikazanaImena()).toEqual(["Ana Novak", "Ana Kovač", "Miha Kralj"]);
  expect(screen.queryByText("Ni zadetkov.")).not.toBeInTheDocument();
});

it("Pri dogodku brez prijav prikaže sporočilo o praznem seznamu", async () => {
  prikaziPrijave([]);

  expect(await screen.findByText("Za ta dogodek še ni prijav.")).toBeInTheDocument();
  expect(screen.queryByText("Ni zadetkov.")).not.toBeInTheDocument();
});

it("Shrani prisotnost iz filtriranega seznama in jo prikaže po ponovnem odprtju", async () => {
  const fetchMock = prikaziPrijave();
  const polje = await screen.findByRole("searchbox");
  spremeniIskanje(polje, "ova");
  expect(prikazanaImena()).toEqual(["Ana Novak", "Ana Kovač"]);

  const { promise, resolve } = Promise.withResolvers();
  fetchMock.mockReturnValueOnce(promise);
  fireEvent.change(izbirnikPrisotnosti(), { target: { value: "prisoten" } });

  expect(izbirnikPrisotnosti()).toBeDisabled();
  expect(fetchMock).toHaveBeenLastCalledWith(
    expect.stringMatching(new RegExp(`${potPrijav}/11/prisotnost$`)),
    expect.objectContaining({
      method: "PATCH",
      body: JSON.stringify({ prisotnost: "prisoten" }),
    }),
  );

  const shranjenaPrijava = { id: 11, status: "potrjena", prisotnost: "prisoten" };
  resolve(odgovor({ prijava: shranjenaPrijava }));
  expect(await screen.findByText("Prisotnost je shranjena.")).toBeInTheDocument();
  expect(prikazanaImena()).toEqual(["Ana Novak", "Ana Kovač"]);
  expect(izbirnikPrisotnosti()).toHaveValue("prisoten");
  expect(izbirnikPrisotnosti()).toBeEnabled();

  spremeniIskanje(polje, "");
  expect(izbirnikPrisotnosti()).toHaveValue("prisoten");
  const [, cakajoca, odpovedana] = screen.getAllByRole("listitem");
  expect(within(cakajoca).queryByRole("combobox")).not.toBeInTheDocument();
  expect(within(odpovedana).queryByRole("combobox")).not.toBeInTheDocument();

  spremeniIskanje(polje, "ova");
  fireEvent.click(screen.getByRole("button", { name: "Skrij prijave" }));
  fetchMock.mockResolvedValueOnce(odgovor({
    dogodek: { prijave: [{ ...prijave[0], ...shranjenaPrijava }, ...prijave.slice(1)] },
  }));
  odpriPrijave();
  expect(await screen.findByRole("searchbox")).toHaveValue("");
  expect(izbirnikPrisotnosti()).toHaveValue("prisoten");
});

it("Po napaki pri shranjevanju ohrani prisotnost in omogoči ponovni poskus", async () => {
  const fetchMock = prikaziPrijave();
  const polje = await screen.findByRole("searchbox");
  spremeniIskanje(polje, "nov");

  fetchMock.mockResolvedValueOnce(odgovor({ error: "Shranjevanje ni uspelo." }, false));
  fireEvent.change(izbirnikPrisotnosti(), { target: { value: "prisoten" } });

  expect(await screen.findByRole("alert")).toHaveTextContent("Shranjevanje ni uspelo.");
  expect(izbirnikPrisotnosti()).toHaveValue("neevidentirana");
  expect(izbirnikPrisotnosti()).toBeEnabled();
});
