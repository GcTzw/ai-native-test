import { Hono } from "hono";
import { html } from "hono/html";
import { handle } from "hono/cloudflare-pages";

const app = new Hono<{ Bindings: { DB?: D1Database; PROBE_TOKEN?: string } }>();
app.get("/api/health", (c) => c.json({ ok: true }));
app.get("/events/:slug", async (c) => {
  if (!c.env.DB) return c.text("驗證用的 D1 資料庫尚未綁定。", 503);
  const event = await c.env.DB.prepare(
    "SELECT title FROM events WHERE slug = ? AND published = 1"
  ).bind(c.req.param("slug")).first<{ title: string }>();
  if (!event) return c.notFound();
  return c.html(html`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">
    <title>${event.title}</title><meta property="og:title" content="${event.title}">
    </head><body><main><h1>${event.title}</h1></main></body></html>`);
});
app.post("/api/inquiries", async (c) => {
  // Keep synthetic writes disabled until the operator configures a probe token.
  const authorized = c.env.PROBE_TOKEN
    && c.req.header("Authorization") === `Bearer ${c.env.PROBE_TOKEN}`;
  if (!authorized) return c.notFound();
  if (!c.env.DB) return c.json({ error: "database_unavailable" }, 503);
  if (!(c.req.header("Content-Type") ?? "").toLowerCase().startsWith("application/json")) {
    return c.json({ error: "json_required" }, 415);
  }
  const input = await c.req.json().catch(() => null);
  if (typeof input?.requestKey !== "string" || !/^[a-zA-Z0-9-]{16,64}$/.test(input.requestKey)
      || typeof input.message !== "string" || !input.message.trim() || input.message.length > 1000) {
    return c.json({ error: "invalid_input" }, 422);
  }
  const [insert, lookup] = await c.env.DB.batch([
    c.env.DB.prepare("INSERT INTO inquiries VALUES (?, ?, ?) ON CONFLICT(request_key) DO NOTHING")
      .bind(crypto.randomUUID(), input.requestKey, input.message),
    c.env.DB.prepare("SELECT id FROM inquiries WHERE request_key = ?").bind(input.requestKey),
  ]);
  return c.json({ id: lookup.results[0].id }, insert.meta.changes ? 201 : 200);
});

export const onRequest = handle(app);
