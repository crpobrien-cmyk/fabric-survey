// BER Work Book: takes the pages of a set of house drawings and hands back what Claude read on them.
// The reading itself runs in drawings-background.mjs, because it can take minutes. Same key as Sync.
// Netlify environment variables: ANTHROPIC_API_KEY (from platform.claude.com) and SYNC_KEY.
import { getStore } from "@netlify/blobs";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type,x-sync-key",
  "access-control-allow-methods": "POST,OPTIONS",
  "cache-control": "no-store",
};
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "content-type": "application/json" } });
const env = (k) => ((globalThis.Netlify && Netlify.env.get(k)) || process.env[k] || "").trim();
const ID = /^[a-f0-9-]{36}$/;
const OLD = 24 * 3600e3;

export default async (req) => {
  if (req.method === "OPTIONS") return new Response("", { headers: CORS });
  const key = env("SYNC_KEY");
  if (!key) return json({ error: "SYNC_KEY is not set on the Netlify site" }, 500);
  if (req.headers.get("x-sync-key") !== key) return json({ error: "Wrong sync key" }, 401);
  if (req.method !== "POST") return json({ error: "unknown request" }, 400);
  if (!env("ANTHROPIC_API_KEY")) return json({ error: "Reading drawings needs ANTHROPIC_API_KEY, which is not set on the Netlify site yet." }, 500);
  const q = new URL(req.url).searchParams, op = q.get("op");
  const B = (globalThis.__fsGetStore || getStore)({ name: "fs-drawings", consistency: "strong" });
  try {
    if (op === "image") {
      const b = await req.arrayBuffer(), u = new Uint8Array(b);
      if (b.byteLength > 5.5e6 || u[0] !== 0xff || u[1] !== 0xd8) return json({ error: "That page could not be sent." }, 400);
      const id = crypto.randomUUID();
      await B.set("img/" + id, b, { metadata: { t: Date.now() } });
      return json({ id });
    }
    if (op === "start") {
      const { prompt, images } = await req.json();
      if (typeof prompt !== "string" || !prompt || prompt.length > 80000 || !Array.isArray(images) || images.length > 10 || !images.every((i) => ID.test(i))) return json({ error: "bad request" }, 400);
      // leftovers of readings that were stopped half way
      for (const prefix of ["img/", "job/"]) for (const x of (await B.list({ prefix })).blobs.slice(0, 60)) { const m = await B.getMetadata(x.key); if (m && Date.now() - (+m.metadata.t || 0) > OLD) await B.delete(x.key); }
      const job = crypto.randomUUID();
      await B.setJSON("job/" + job, { state: "waiting", prompt, images }, { metadata: { t: Date.now() } });
      return json({ job });
    }
    if (op === "result") {
      const job = q.get("job") || "";
      if (!ID.test(job)) return json({ error: "bad id" }, 400);
      const j = await B.get("job/" + job, { type: "json" });
      if (!j) return json({ state: "error", error: "That reading is no longer here. Start it again." });
      if (j.state === "done" || j.state === "error") await B.delete("job/" + job);
      return json({ state: j.state, text: j.text, error: j.error, stop: j.stop });
    }
    return json({ error: "unknown request" }, 400);
  } catch (e) {
    console.error("drawings", e);
    return json({ error: "The drawings could not be handled. Try again." }, 502);
  }
};
