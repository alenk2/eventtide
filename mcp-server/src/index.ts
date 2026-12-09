import { readFile } from "node:fs/promises";
import { McpServer, type CallToolResult } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";
import { EventTideApi, EventTideApiError, EventTideHttpError } from "./api.js";

const pozitivniId = z.number().int().min(1).max(2147483647);
const vhodDogodka = z.object({
  id: pozitivniId.describe("ID dogodka"),
});
const vhodSeznama = z.object({
  iskanje: z.string().max(200).optional().describe("Del naslova dogodka"),
  kategorija_id: pozitivniId.optional().describe("ID kategorije"),
  datum: z.iso.date().regex(/^[1-9]\d{3}-\d{2}-\d{2}$/).optional()
    .describe("Datum začetka v časovnem pasu Europe/Ljubljana v obliki LLLL-MM-DD"),
});

const sporocilaHttp: Readonly<Partial<Record<number, string>>> = {
  400: "EventTide je zavrnil neveljaven zahtevek.",
  401: "EventTide je zavrnil avtentikacijo.",
  403: "EventTide je zavrnil dostop. Preveri dovoljenja računa in nastavitev EVENTTIDE_ORIGIN.",
  404: "Dogodek ni najden.",
  409: "Prijava že obstaja ali pa je rok za prijavo potekel.",
};

async function izvediOrodje(
  dejanje: () => Promise<Record<string, unknown>>,
  privzetaNapaka: string,
): Promise<CallToolResult> {
  try {
    const rezultat = await dejanje();
    return {
      content: [{ type: "text", text: JSON.stringify(rezultat) }],
      structuredContent: rezultat,
    };
  } catch (napaka) {
    let sporocilo = privzetaNapaka;
    if (napaka instanceof EventTideApiError) {
      sporocilo = napaka.message;
    } else if (napaka instanceof EventTideHttpError) {
      const podrobnost = sporocilaHttp[napaka.status] ?? napaka.message;
      sporocilo = `${napaka.faza}: ${podrobnost}`;
    }
    return { isError: true, content: [{ type: "text", text: sporocilo }] };
  }
}

async function zazeni(): Promise<void> {
  const api = new EventTideApi();
  const server = new McpServer({ name: "eventtide", version: "0.1.0" });
  server.server.onerror = () => {
    console.error("Napaka pri komunikaciji MCP strežnika EventTide.");
  };

  server.registerTool(
    "list_events",
    {
      description: "Prikaže javne prihajajoče dogodke. Seznam lahko filtriraš po naslovu, kategoriji in datumu začetka.",
      inputSchema: vhodSeznama,
      annotations: { readOnlyHint: true },
    },
    (filtri) => izvediOrodje(async () => ({
      dogodki: await api.pridobiDogodke(filtri),
    }), "Seznama dogodkov trenutno ni mogoče pridobiti."),
  );

  server.registerTool(
    "get_event_details",
    {
      description: "Po ID-ju prikaže podrobnosti javnega prihajajočega dogodka, vključno z rokom za prijavo in številom prostih mest.",
      inputSchema: vhodDogodka,
      annotations: { readOnlyHint: true },
    },
    ({ id }) => izvediOrodje(async () => ({
      dogodek: await api.pridobiDogodek(id),
    }), "Podrobnosti dogodka trenutno ni mogoče pridobiti."),
  );

  server.registerTool(
    "register_for_event",
    {
      description: "Ustvari prijavo na dogodek za nastavljeni račun EventTide. Če so mesta zasedena, doda uporabnika na čakalni seznam.",
      inputSchema: vhodDogodka,
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    ({ id }) => izvediOrodje(async () => {
      const prijava = await api.prijaviNaDogodek(id);
      return {
        prijava,
        sporocilo: prijava.status === "potrjena"
          ? "Prijava je potrjena."
          : "Prijava je uvrščena na čakalni seznam.",
      };
    }, "Izida prijave ni bilo mogoče potrditi."),
  );

  const potModela = new URL("../../docs/03-podatkovni-model.md", import.meta.url);
  const mimeType = "text/markdown";
  server.registerResource(
    "data-model",
    "eventtide://data-model",
    {
      description: "Podatkovni model EventTide z ER-diagramom ter opisom entitet in njihovih povezav.",
      mimeType,
    },
    async (uri) => ({
      contents: [{
        uri: uri.href,
        mimeType,
        text: await readFile(potModela, "utf8"),
      }],
    }),
  );

  await server.connect(new StdioServerTransport());
}

try {
  await zazeni();
} catch {
  console.error("Zagon MCP strežnika EventTide ni uspel. Preveri EVENTTIDE_API_URL in EVENTTIDE_ORIGIN.");
  process.exitCode = 1;
}
