// BER Work Book: asks Claude to read a set of house drawings. "-background" in the name gives it up to 15 minutes.
// Started by the app with {job}; the answer goes back through drawings.mjs?op=result.
import Anthropic from "@anthropic-ai/sdk";
import { getStore } from "@netlify/blobs";

const env = (k) => ((globalThis.Netlify && Netlify.env.get(k)) || process.env[k] || "").trim();

export default async (req) => {
  if (!env("SYNC_KEY") || req.headers.get("x-sync-key") !== env("SYNC_KEY")) return;
  const { job } = await req.json().catch(() => ({}));
  if (!/^[a-f0-9-]{36}$/.test(job || "")) return;
  const B = (globalThis.__fsGetStore || getStore)({ name: "fs-drawings", consistency: "strong" });
  const j = await B.get("job/" + job, { type: "json" });
  if (!j || j.state !== "waiting") return; // Netlify may call a failed background function again; a reading is only paid for once
  const save = (o) => B.setJSON("job/" + job, o, { metadata: { t: Date.now() } });
  await save({ state: "reading" });
  try {
    const images = [];
    for (const id of j.images) {
      const b = await B.get("img/" + id, { type: "arrayBuffer" });
      if (!b) throw Object.assign(new Error("A page went missing on the way. Try again."), { own: true });
      images.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: Buffer.from(b).toString("base64") } });
    }
    const client = globalThis.__fsClaude || new Anthropic({ apiKey: env("ANTHROPIC_API_KEY") });
    const r = await client.beta.messages.stream({
      model: "claude-opus-5-6",
      max_tokens: 64000,
      thinking: { type: "adaptive" },
      output_config: { effort: "high" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      messages: [{ role: "user", content: [...images, { type: "text", text: j.prompt }] }],
    }).finalMessage();
    if (r.stop_reason === "refusal") throw Object.assign(new Error("Claude declined to read this drawing."), { own: true, stop: true });
    if (r.stop_reason === "max_tokens") throw Object.assign(new Error("The drawing has too much on it to read in one go."), { own: true });
    await save({ state: "done", text: r.content.filter((c) => c.type === "text").map((c) => c.text).join("") });
  } catch (e) {
    console.error("drawings", e && e.status, e && e.message);
    const s = e && e.status;
    await save({
      state: "error",
      stop: !!(e.stop || s === 401 || s === 403 || s === 400),
      error: e.own ? e.message
        : s === 401 || s === 403 ? "The Claude API key was refused. Check ANTHROPIC_API_KEY in Netlify."
        : s === 400 && /credit/i.test(e.message || "") ? "The Claude API account is out of credit. Top it up at platform.claude.com."
        : s === 429 || s === 529 ? "Claude is busy. Try again in a few minutes."
        : "Claude could not read the drawings this time. Try again.",
    });
  } finally {
    for (const id of j.images) await B.delete("img/" + id).catch(() => {});
  }
};
