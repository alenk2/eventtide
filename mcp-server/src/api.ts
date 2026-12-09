import { z } from "zod";

type Dogodek = {
  id: number;
  naslov: string;
  lokacija: string;
  zacetek: string;
  kategorija: string;
  prosta_mesta: number;
};

type PovzetekDogodka = Dogodek & { kategorija_id: number };
type FiltriDogodkov = {
  iskanje?: string;
  kategorija_id?: number;
  datum?: string;
};

type PodrobnostiDogodka = Dogodek & {
  opis: string;
  konec: string;
  rok_prijave: string;
};

type Uporabnik = {
  id: number;
  ime: string;
  email: string;
  vloga: string;
};

type Prijava = {
  id: number;
  dogodek_id: number;
  status: "potrjena" | "cakalna";
};

const faze = {
  branje: "Branje podatkov iz EventTide",
  prijavaVRacun: "Prijava v račun EventTide",
  prijavaNaDogodek: "Oddaja prijave na dogodek",
} as const;

const razlogi = {
  okolje: "manjka nastavitev EVENTTIDE_EMAIL ali EVENTTIDE_PASSWORD.",
  piskotek: "API ni vrnil sejnega piškotka.",
  odgovor: "API je vrnil neveljaven odgovor.",
  cas: "zahtevek je presegel časovno omejitev 10 sekund.",
  omrezje: "pri zahtevku je prišlo do omrežne napake.",
} as const;

type Faza = keyof typeof faze;

export class EventTideApiError extends Error {
  constructor(faza: Faza, razlog: keyof typeof razlogi) {
    super(`${faze[faza]}: ${razlogi[razlog]}`);
    this.name = "EventTideApiError";
  }
}

export class EventTideHttpError extends Error {
  readonly faza: string;

  constructor(readonly status: number, faza: Faza) {
    super(`EventTide API je vrnil HTTP ${status}.`);
    this.name = "EventTideHttpError";
    this.faza = faze[faza];
  }
}

const odgovorPrijaveVRacun = z.object({
  uporabnik: z.object({ id: z.number(), ime: z.string(), email: z.string(), vloga: z.string() }),
});

const odgovorPrijaveNaDogodek = z.object({
  prijava: z.object({
    id: z.number(),
    dogodek_id: z.number(),
    status: z.enum(["potrjena", "cakalna"]),
  }),
});

function preberiUrl(ime: "EVENTTIDE_API_URL" | "EVENTTIDE_ORIGIN"): URL {
  try {
    const url = new URL(process.env[ime] ?? "");
    if (
      (url.protocol === "http:" || url.protocol === "https:") &&
      !url.username && !url.password
    ) {
      return url;
    }
  } catch {
    // Napaka razčlenjevanja lahko vsebuje izvirno vrednost.
  }
  throw new Error(`Nastavi ${ime} na veljaven naslov HTTP ali HTTPS.`);
}

function potDogodka(id: number): string {
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw new Error("Neveljaven ID dogodka.");
  }
  return `/api/dogodki/${id}`;
}

const imePiskotka = "eventtide.sid";
const omejitevMs = 10_000;

export class EventTideApi {
  readonly #apiUrl = preberiUrl("EVENTTIDE_API_URL");
  readonly #origin = preberiUrl("EVENTTIDE_ORIGIN").origin;
  readonly #email = process.env.EVENTTIDE_EMAIL;
  readonly #geslo = process.env.EVENTTIDE_PASSWORD;
  #piskotek?: string;
  #prijavaVRacunu?: Promise<Uporabnik>;

  async pridobiDogodke(filtri: FiltriDogodkov = {}): Promise<PovzetekDogodka[]> {
    const poizvedba = new URLSearchParams();
    if (filtri.iskanje !== undefined) poizvedba.set("iskanje", filtri.iskanje);
    if (filtri.kategorija_id !== undefined) {
      poizvedba.set("kategorija_id", String(filtri.kategorija_id));
    }
    if (filtri.datum !== undefined) poizvedba.set("datum", filtri.datum);

    const niz = poizvedba.toString();
    const pot = niz ? `/api/dogodki?${niz}` : "/api/dogodki";
    const { podatki } = await this.#zahteva<{ dogodki: PovzetekDogodka[] }>(pot);
    return podatki.dogodki;
  }

  async pridobiDogodek(id: number): Promise<PodrobnostiDogodka> {
    const { podatki } = await this.#zahteva<{ dogodek: PodrobnostiDogodka }>(potDogodka(id));
    return podatki.dogodek;
  }

  prijaviSe(): Promise<Uporabnik> {
    this.#prijavaVRacunu ??= this.#prijaviSe().finally(() => {
      this.#prijavaVRacunu = undefined;
    });
    return this.#prijavaVRacunu;
  }

  async #prijaviSe(): Promise<Uporabnik> {
    if (!this.#email || !this.#geslo) {
      throw new EventTideApiError("prijavaVRacun", "okolje");
    }

    const { podatki, odziv } = await this.#zahteva<unknown>(
      "/api/auth/login",
      "POST",
      undefined,
      JSON.stringify({ email: this.#email, geslo: this.#geslo }),
    );
    const rezultat = odgovorPrijaveVRacun.safeParse(podatki);
    if (!rezultat.success) {
      throw new EventTideApiError("prijavaVRacun", "odgovor");
    }
    const piskotek = odziv.headers.getSetCookie()
      .map((glava) => glava.split(";", 1)[0].trim())
      .find((par) => par.startsWith(`${imePiskotka}=`) && par.length > imePiskotka.length + 1);
    if (!piskotek) {
      throw new EventTideApiError("prijavaVRacun", "piskotek");
    }

    this.#piskotek = piskotek;
    return rezultat.data.uporabnik;
  }

  async prijaviNaDogodek(id: number): Promise<Prijava> {
    const pot = `${potDogodka(id)}/prijava`;
    if (this.#prijavaVRacunu || !this.#piskotek) {
      await this.prijaviSe();
    }
    const piskotek = this.#piskotek;

    try {
      return await this.#oddajPrijavo(pot, piskotek);
    } catch (napaka) {
      if (napaka instanceof EventTideHttpError && napaka.status === 401 &&
          this.#piskotek === piskotek) {
        this.#piskotek = undefined;
      }
      throw napaka;
    }
  }

  async #oddajPrijavo(pot: string, piskotek?: string): Promise<Prijava> {
    const { podatki } = await this.#zahteva<unknown>(pot, "POST", piskotek);
    const rezultat = odgovorPrijaveNaDogodek.safeParse(podatki);
    if (!rezultat.success) {
      throw new EventTideApiError("prijavaNaDogodek", "odgovor");
    }
    return rezultat.data.prijava;
  }

  async #zahteva<T>(
    pot: string,
    method: "GET" | "POST" = "GET",
    piskotek?: string,
    body?: string,
  ): Promise<{ podatki: T; odziv: Response }> {
    const faza = method === "GET" ? "branje"
      : pot === "/api/auth/login" ? "prijavaVRacun" : "prijavaNaDogodek";
    const headers = new Headers({ Accept: "application/json", Origin: this.#origin });
    if (piskotek) headers.set("Cookie", piskotek);
    if (body !== undefined) headers.set("Content-Type", "application/json");

    const signal = AbortSignal.timeout(omejitevMs);
    try {
      const odziv = await fetch(new URL(pot, this.#apiUrl), {
        method,
        headers,
        body,
        signal,
        redirect: "manual",
      });
      if (!odziv.ok) {
        await odziv.body?.cancel().catch(() => undefined);
        throw new EventTideHttpError(odziv.status, faza);
      }
      const podatki = (await odziv.json()) as T;
      return { podatki, odziv };
    } catch (napaka) {
      if (napaka instanceof EventTideHttpError) throw napaka;
      if (signal.aborted) {
        throw new EventTideApiError(faza, "cas");
      }
      if (napaka instanceof SyntaxError) {
        throw new EventTideApiError(faza, "odgovor");
      }
      throw new EventTideApiError(faza, "omrezje");
    }
  }
}