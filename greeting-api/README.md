# Greeting Studio · Deployment

Shared API for the GitHub Pages greeting-card templates. No production credentials or customer data belong in GitHub.

## Deploy to Cloudflare
1. In the owner's Cloudflare account, deploy this Worker with the official Wrangler CLI (root directory `greeting-api`) or import the repository via Workers Builds. Use a new dedicated Worker, KV namespace and private R2 bucket; do not reuse a music or other production bucket.
2. `cd greeting-api && npx wrangler@latest deploy` (Wrangler prompts to authenticate when necessary). The config declares `CARDS` KV and `MEDIA` R2 bindings for automatic provisioning. If automatic provisioning is unavailable, create them in the dashboard and add their namespace ID / bucket name to the config. Keep the bucket private; media is served by the Worker.
3. Set the `CREATOR_KEY` secret in Workers Settings → Variables and Secrets, or `npx wrangler secret put CREATOR_KEY`. Choose a strong merchant-only code; do not expose it publicly or embed it in frontend code. The secret is not committed.
4. Verify actual production `GET /health` returns `{"ok":true,"service":"greeting-api","version":1}`. Test production create, reload, edit, upload and revoke with synthetic data, not customer content.
5. Set `window.GREETING_API_BASE` in `greeting-studio/settings.js` to the exact HTTPS Worker URL, then update the settings.js cache-busting version references in all five HTML entry points and redeploy GitHub Pages. Verify live cards on separate browser sessions. Until this step the shared studio is intentionally disabled; existing local/legacy links remain functional.

## Shared design
- `POST /cards`: multipart `data` JSON with template/config + optional photo/voice/music; bearer merchant creation code.
- `GET /cards/:id`: shareable, random non-enumerable 96-bit ID; no edit token or edit hash returned.
- `PUT /cards/:id`: same ID, random 192-bit edit token required. Edit link puts token in the URL fragment, **not** query. Keep it private; receiver must get only the share URL.
- `DELETE /cards/:id`: edit-token authenticated revocation and associated R2 media removal.
- R2 is authoritative for card JSON and uploaded media, enabling immediate reads after creation or editing. KV stores lightweight identifier/template/time index; KV eventual consistency must not break immediate opens.
- Uploads: allowed JPEG/PNG/WebP and supported audio MIME types, header signature checks, 4 MB per photo / 8 MB per audio / 24 MB per request; no SVG/HTML uploads. External user-controlled HTTPS media URLs are optional, never fetched by the server.
- Access: create is merchant-key gated; reads are bearer-by-link, not encrypted/identity-authenticated. Anyone holding the share URL can read its content; do not use for sensitive material. The edit token is hashed at rest. Do not distribute the creation key publicly; rotate on leakage.
- Templates: secret-parcel supports signature, photo/depth links and audio; winter-snowglobe supports up to six photos, audio and winter extras; starry-christmas supports recipient/sender/wish, no audio or photo.
- No automatic subscription or custom domain. Account owner must review Cloudflare usage and billing before enabling traffic.

## Tests
`node test.mjs` exercises the real Worker handler against in-memory R2/KV adapters. A Chromium mobile integration test additionally exercised form, manual ink, image upload, QR rendering, fixed-ID edit, template loading, and legacy query links. It is not a substitute for a live Cloudflare smoke test once authenticated.

## Future commercial scale
Use one-time order codes / dedicated seller authentication, rate limits, storage quota and lifecycle policy based on the store's customer support and retention terms. Do not publish real customer data while the service remains a staging deployment.

## V5 免码测试模式
测试阶段默认不要求创建凭证（CREATOR_CODE_REQUIRED=false）。仅新建贺卡开放，已有贺卡的编辑和删除仍需要原有私密编辑令牌。公网开放创建可能产生存储及请求费用；正式销售前由所有者明确决定是否重新开启验证。
