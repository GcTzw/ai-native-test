# 藝文空間網站部署驗證

這個原型用來驗證從 GitHub 建置 Cloudflare Pages，以及 Pages Functions 讀寫 D1。活動和詢價均使用合成資料。正式規格見 [SDD](SDD.md)。

## 本機驗證

使用 Node.js 22.24.0（依 .node-version）。在專案根目錄執行下列指令。

```sh
npm ci
npm run build
npm run db:migrate:local
npm run dev
```

在啟動開發伺服器前，於忽略追蹤的 `.dev.vars` 設定 `PROBE_TOKEN`。同一值透過測試終端的環境變數提供給 `npm run verify`，才能執行寫入驗證。測試確認首頁、API、活動詳情、草稿隔離、未授權拒絕、輸入檢查及重送結果。

## 已連接的 Cloudflare Workers 專案

現有 Git 整合會執行 `npx wrangler deploy`。根目錄的 `wrangler.jsonc` 會先建置 Astro 靜態頁，再以 `src/worker.ts` 部署共用 Hono 路由。首次部署後，可從 Workers 專案顯示的網址確認首頁與 `/api/health`。

要驗證資料庫時，在帳號內建立測試 D1 並套用 [初始 SQL](migrations/0001_prototype.sql)，再把該庫的名稱、ID 及 `DB` 綁定寫入 Workers 的 `wrangler.jsonc` 後重新部署。請使用該帳號的實際資料庫 ID。測試用 `PROBE_TOKEN` 由 Dashboard Secrets 設定，環境驗證方式同下方 Pages 的第 4 步。

## Cloudflare Pages Free

1. 在 Pages 選擇 Git 整合，連接 `GcTzw/ai-native-test`。正式分支選 `main`，專案根目錄保留預設，建置命令使用 `npm run build`，輸出目錄填 `dist`。
2. 確認 Deployments 顯示成功，並使用該部署提供的 `pages.dev` 網址開啟首頁和 `/api/health`。健康檢查只驗證 Functions，資料庫須另行驗證。
3. 建立專用測試 D1。在 D1 Console 依序執行 [初始 SQL](migrations/0001_prototype.sql) 中的四個指令一次。在 Pages **Settings → Bindings** 新增 D1 綁定，變數名稱為 `DB`。部署使用 Dashboard 的綁定設定。`wrangler.local.jsonc` 只供本機使用。
4. 若要驗證寫入，在 Pages **Settings → Variables and Secrets** 加入秘密 `PROBE_TOKEN` 後重新部署。用環境變數 `PROBE_BASE_URL` 設成正式部署網址，並透過可信的秘密來源注入相同的 `PROBE_TOKEN`，執行 `npm run verify`。測試會印出案件 UUID，可在 D1 Console 依該 UUID 查到一筆。驗證完成後移除秘密並重新部署，詢價寫入即關閉。
