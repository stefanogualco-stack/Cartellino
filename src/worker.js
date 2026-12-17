import { DurableObject } from "cloudflare:workers";

// Un solo oggetto durevole conserva tutti i dati (con archiviazione SQLite, disponibile anche nel piano gratuito).
export class Store extends DurableObject {
  async get() {
    return {
      rev: (await this.ctx.storage.get("rev")) || 0,
      data: (await this.ctx.storage.get("data")) || "{}",
    };
  }
  // Scrive solo se chi salva parte dall'ultima versione: evita che un dispositivo ne sovrascriva un altro.
  async put(base, body) {
    const rev = (await this.ctx.storage.get("rev")) || 0;
    if (base !== rev) return { ok: false, rev };
    await this.ctx.storage.put({ data: body, rev: rev + 1 });
    return { ok: true, rev: rev + 1 };
  }
}

const JSON_HEADERS = { "content-type": "application/json", "cache-control": "no-store" };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== "/api/data") return env.ASSETS.fetch(req);

    // Nessuna chiave: accetta solo richieste fatte dall'app stessa, non da altri siti aperti nel browser.
    if (req.method !== "GET") {
      const site = req.headers.get("Sec-Fetch-Site");
      if (site && site !== "same-origin") return new Response("Origine non consentita", { status: 403 });
    }
    const stub = env.STORE.get(env.STORE.idFromName("main"));

    if (req.method === "GET") {
      const { rev, data } = await stub.get();
      return new Response(data, { headers: { ...JSON_HEADERS, "X-Rev": String(rev) } });
    }
    if (req.method === "PUT") {
      const body = await req.text();
      if (body.length > 1500000) return new Response("Troppo grande", { status: 413 });
      try { JSON.parse(body); } catch { return new Response("JSON non valido", { status: 400 }); }
      const base = parseInt(req.headers.get("X-Base-Rev") || "0", 10);
      const r = await stub.put(base, body);
      return new Response(r.ok ? "ok" : "conflitto", {
        status: r.ok ? 200 : 409,
        headers: { "X-Rev": String(r.rev) },
      });
    }
    return new Response("Metodo non consentito", { status: 405 });
  },
};
