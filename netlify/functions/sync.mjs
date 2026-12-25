// Fabric Survey sync: stores assessments and photos in Netlify Blobs.
// Protected by a shared key: set SYNC_KEY in Netlify (Site configuration > Environment variables).
import { getStore } from "@netlify/blobs";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type,x-sync-key",
  "access-control-allow-methods": "GET,PUT,POST,DELETE,OPTIONS",
};
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "content-type": "application/json" } });
const okId = (s) => /^[a-zA-Z0-9_-]{1,64}$/.test(s || "");
const okHash = (s) => /^[a-f0-9]{64}$/.test(s || "");

export default async (req) => {
  if (req.method === "OPTIONS") return new Response("", { headers: CORS });
  // a space or line break pasted in with the key is ignored (the app trims what is typed too)
  const key = ((globalThis.Netlify && Netlify.env.get("SYNC_KEY")) || process.env.SYNC_KEY || "").trim();
  if (!key) return json({ error: "SYNC_KEY is not set on the Netlify site" }, 500);
  if (req.headers.get("x-sync-key") !== key) return json({ error: "Wrong sync key" }, 401);
  const u = new URL(req.url), op = u.searchParams.get("op"), id = u.searchParams.get("id"), h = u.searchParams.get("h");
  const gs = globalThis.__fsGetStore || getStore;
  const A = gs({ name: "fs-assessments", consistency: "strong" });
  const P = gs({ name: "fs-photos", consistency: "strong" });
  const index = async () => (await A.get("_index", { type: "json" })) || {};
  try {
    if (op === "ping") return json({ ok: true });
    if (op === "list") return json(await index());
    if (op === "get") {
      if (!okId(id)) return json({ error: "bad id" }, 400);
      const body = await A.get("a:" + id);
      if (body == null) return json({ error: "not found" }, 404);
      return json({ meta: (await index())[id] || null, body });
    }
    if (op === "put" && req.method === "PUT") {
      if (!okId(id)) return json({ error: "bad id" }, 400);
      const { meta, body } = await req.json();
      if (typeof body !== "string") return json({ error: "no body" }, 400);
      await A.set("a:" + id, body);
      const ix = await index();
      ix[id] = { ...(meta || {}), id, t: +(meta && meta.t) || Date.now() };
      await A.setJSON("_index", ix);
      return json({ ok: true, meta: ix[id] });
    }
    if (op === "del" && req.method === "DELETE") {
      if (!okId(id)) return json({ error: "bad id" }, 400);
      await A.delete("a:" + id);
      const ix = await index();
      ix[id] = { id, del: true, t: +u.searchParams.get("t") || Date.now() };
      await A.setJSON("_index", ix);
      return json({ ok: true });
    }
    if (op === "has" && req.method === "POST") {
      const hs = (await req.json()).filter(okHash), missing = [];
      for (const x of hs) if (!(await P.getMetadata(x))) missing.push(x);
      return json({ missing });
    }
    if (op === "pimg" && req.method === "PUT") {
      if (!okHash(h)) return json({ error: "bad hash" }, 400);
      await P.set(h, await req.text(), { metadata: { t: Date.now() } });
      return json({ ok: true });
    }
    if (op === "gimg") {
      if (!okHash(h)) return json({ error: "bad hash" }, 400);
      const s = await P.get(h);
      if (s == null) return json({ error: "not found" }, 404);
      return new Response(s, { headers: { ...CORS, "content-type": "text/plain" } });
    }
    // boilers typed in on any device: the newest entry for each boiler wins, and the merged list goes back
    if (op === "boilers" && req.method === "POST") {
      const sent = await req.json(), have = (await A.get("_boilers", { type: "json" })) || {};
      if (!sent || typeof sent !== "object" || Array.isArray(sent)) return json({ error: "bad boiler list" }, 400);
      let changed = false;
      for (const [k, x] of Object.entries(sent)) {
        if (k.length > 300 || !x || typeof x !== "object" || !(+x.t > 0) || JSON.stringify(x).length > 2000) continue;
        if (!have[k] || +x.t > have[k].t) { have[k] = x; changed = true; }
      }
      if (changed) await A.setJSON("_boilers", have);
      return json(have);
    }
    return json({ error: "unknown request" }, 400);
  } catch (e) {
    return json({ error: String((e && e.message) || e) }, 500);
  }
};
