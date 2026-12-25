# 文化空間

正式網站使用 Cloudflare Workers、Astro 和 D1。首頁、活動列表和詳情會在每次請求時讀取 D1，並在回應中直接輸出演出內容。

## 本機開發

使用 `.node-version` 指定的 Node.js 版本。

```sh
npm ci
npm run db:migrate:local
npm run dev
```

本機的 D1 模擬資料存在 `.wrangler/state`。首頁位於 `http://127.0.0.1:8793/`。可搭配本機 `.dev.vars` 的 `PROBE_TOKEN` 執行 `npm run verify`，測試原型的詢價端點。

## 正式部署

GitHub 的 `main` 分支由 Cloudflare Workers Builds 部署。既有的 `npx wrangler deploy` 會透過 Wrangler 的建置設定執行 `npm run build`，再上傳 Astro 編譯後的 Worker 與靜態資產。D1 綁定以 `wrangler.jsonc` 為準。

這次改版要先對正式 D1 套用 [0002_program.sql](migrations/0002_program.sql)，再部署程式。現有資料庫已經手動執行初始 SQL，不必重跑 0001。若用 Dashboard，請在 `ai-native-test-db` 的 D1 Console 依序執行 0002 的 SQL 陳述式一次。它會保留既有活動和詢價，並加入三筆標記為示範的節目。

D1 Console 完成後，用下方查詢核對這三個 slug。

```sql
SELECT slug, title, published, is_demo
FROM events
WHERE slug IN ('piano-trio', 'spring-strings', 'voices')
ORDER BY day;
```

部署後可開啟 `/`、`/program/` 與 `/program/piano-trio/` 確認同一筆活動。舊版 `/events/jazz` 保留作為 D1 綁定驗證。
