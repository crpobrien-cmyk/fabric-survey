// BER Work Book: read-only link to magicplan. The magicplan key stays on the server.
// Netlify environment variables: MAGICPLAN_KEY, MAGICPLAN_CUSTOMER, and SYNC_KEY (the app's own key).
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type,x-sync-key",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "cache-control": "no-store",
};
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "content-type": "application/json" } });
const env = (k) => ((globalThis.Netlify && Netlify.env.get(k)) || process.env[k] || "").trim();
const API = "https://cloud.magicplan.app/api/v2";

async function mp(path) {
  const r = await fetch(API + path, {
    headers: { key: env("MAGICPLAN_KEY"), customer: env("MAGICPLAN_CUSTOMER"), accept: "application/json" },
    signal: AbortSignal.timeout(20000),
  });
  if (r.ok) return r.json();
  const why = r.status === 401 || r.status === 403 ? "magicplan refused the API key or Customer ID. Check MAGICPLAN_KEY and MAGICPLAN_CUSTOMER in Netlify."
    : r.status === 404 ? "magicplan could not find that project."
    : r.status === 429 ? "magicplan is busy (too many requests). Try again in a few minutes."
    : "magicplan answered with error " + r.status + ".";
  throw Object.assign(new Error(why), { mp: true });
}

export default async (req) => {
  if (req.method === "OPTIONS") return new Response("", { headers: CORS });
  const key = env("SYNC_KEY");
  if (!key) return json({ error: "SYNC_KEY is not set on the Netlify site" }, 500);
  if (req.headers.get("x-sync-key") !== key) return json({ error: "Wrong sync key" }, 401);
  const miss = ["MAGICPLAN_KEY", "MAGICPLAN_CUSTOMER"].filter((k) => !env(k));
  if (miss.length) return json({ error: miss.join(" and ") + (miss.length > 1 ? " are" : " is") + " not set on the Netlify site yet." }, 500);
  const q = new URL(req.url).searchParams, op = q.get("op");
  try {
    if (op === "list") {
      const p = new URLSearchParams({ sort: "Plans.update_date", direction: "desc", page: String(Math.max(1, parseInt(q.get("page")) || 1)) });
      const name = (q.get("name") || "").trim().slice(0, 100);
      if (name) p.set("name", name);
      const j = await mp("/workgroups/plans?" + p), d = j.data || j;
      return json({
        plans: (d.plans || []).map((x) => ({ id: String(x.id), name: x.name || "", address: x.address || null, updated: x.update_date || "" })),
        next: !!(d.paging && d.paging.next_page),
      });
    }
    if (op === "get") {
      const id = q.get("id") || "";
      if (!/^[a-zA-Z0-9_.-]{1,64}$/.test(id) || /^\.+$/.test(id)) return json({ error: "bad id" }, 400);
      const j = await mp("/plans/get/" + id + "?floor_svg_dimensions=none&room_svg_dimensions=none"), d = j.data || j;
      const xml = d.plan_detail && d.plan_detail.magicplan_format_xml;
      if (typeof xml !== "string" || !xml) return json({ error: "magicplan sent no drawing for that project." }, 502);
      return json({ xml, name: (d.plan && d.plan.name) || "" });
    }
    return json({ error: "unknown request" }, 400);
  } catch (e) {
    if (e && e.name === "TimeoutError") return json({ error: "magicplan took too long to answer. Try again." }, 504);
    return json({ error: e && e.mp ? e.message : "Could not reach magicplan. Try again." }, 502);
  }
};
