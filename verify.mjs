import assert from "node:assert/strict";

const base = process.env.PROBE_BASE_URL || "http://127.0.0.1:8793";
const token = process.env.PROBE_TOKEN;
const page = await fetch(base);
assert.equal(page.status, 200);
assert.match(await page.text(), /<h1>藝文空間<\/h1>/);
console.log("PASS Astro 首頁");

const health = await fetch(base + "/api/health");
assert.equal(health.status, 200);
assert.deepEqual(await health.json(), { ok: true });
console.log("PASS Pages Functions 與 Hono 路由");

const published = await fetch(base + "/events/jazz");
assert.equal(published.status, 200);
assert.match(await published.text(), /<meta property="og:title" content="爵士三重奏">/);
const draft = await fetch(base + "/events/draft");
assert.equal(draft.status, 404);
assert.doesNotMatch(await draft.text(), /未發布節目/);
console.log("PASS D1 公開活動 HTML 與草稿隔離");

const post = (input) => fetch(base + "/api/inquiries", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    authorization: `Bearer ${token}`,
  },
  body: JSON.stringify(input),
});
const anonymous = await fetch(base + "/api/inquiries", { method: "POST" });
assert.equal(anonymous.status, 404);
console.log("PASS 未授權請求無法寫入詢價");
assert.ok(token, "請使用環境變數提供驗證用 PROBE_TOKEN");

const invalid = await post({ requestKey: "invalid-test-key-001", message: "" });
assert.equal(invalid.status, 422);
console.log("PASS 無效詢價回傳 422");

const input = { requestKey: crypto.randomUUID(), message: "技術驗證用的場租需求" };
const responses = await Promise.all([post(input), post(input)]);
assert.deepEqual(responses.map((r) => r.status).sort(), [200, 201]);
const [first, second] = await Promise.all(responses.map((r) => r.json()));
assert.match(first.id, /^[a-f0-9-]{36}$/);
assert.equal(first.id, second.id);
console.log(`PASS 同時重送回傳相同案件編號 ${first.id}`);
