# Moving the shop to Cloudflare Workers

The Worker reads and writes Lovable Cloud until explicitly switched. Supabase Auth continues to handle sign-in and passwords. The transfer copies shop records and role assignments by user ID. It leaves the original tables and images in place.

## Before enabling maintenance

1. Back up the source data. Confirm owner access over HTTPS in the existing shop. Use an empty D1 database and a private, dedicated R2 bucket for production. Use separate resources for previews.
2. In the production Worker build settings, set `RY_D1_ID` to the database UUID and `RY_BUCKET_NAME` to the bucket name. Run the normal `npm run build` and deploy the same Worker using the generated `.output/server/wrangler.json`. Verify its name matches the production Worker or supply the existing Worker name on deployment. Keep these build settings on subsequent deploys.
3. Verify the Worker has D1 binding `RY_DB`, R2 binding `RY_IMAGES` and static assets binding `ASSETS`. No public bucket or R2 API keys are needed. The Worker serves uploaded catalogue photos at public URLs under `/media/shop/`.
4. Keep the existing project settings `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` at build time. Configure the matching `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` at runtime. Store `SUPABASE_SERVICE_ROLE_KEY` only as a Worker secret. The original checkout and the importer need this secret. Never include it in Git, client variables or chat.
5. Leave the runtime variable `RY_STORE` unset or set it to `lovable`. Open **Admin → Storage** and confirm both bindings and source configuration. Check the secret belongs to this project. The configuration indicator only checks presence.

## Import and switch

1. Schedule a brief maintenance window. Pause all other writers including older deployments, direct database edits and registration flows. Set runtime `RY_STORE=migrate` and deploy the variable change. The shop can read the source during import. Checkout and other shop writes through this Worker pause.
2. In **Admin → Storage**, choose **Start or resume import** in one tab. The Worker creates the schema and copies categories, products including hidden pieces, roles, wishlists, settings and all orders, including guest orders. It checks each page, rereads the source and compares records and R2 bytes, then checks totals and owner access.
3. Existing local product and category photos are imported. Unavailable original assets with a matching illustration retain a labeled preview. External URLs or missing referenced images with no fallback stop the import. Correct these at the source before retrying with a fresh database. Replace sample images with real photos in Admin after switching.
4. Wait for **Verified**. Compare order and product counts with the source and inspect the latest order and owner role. While other writers remain paused, set runtime `RY_STORE=d1` and deploy. Confirm **Admin → Storage** shows Cloudflare D1 and R2. Check storefront photos, category navigation, an authorized order history and an image upload. Reopen only the new store for writes.
5. D1 now controls admin roles. New accounts have no admin access by default. Keep Supabase Auth enabled. Retire the source service role secret from this Worker once the rollback window closes and nothing else uses it. Catalogue uploads support JPEG, PNG and WebP up to 8 MB. The homepage editorial artwork and brand assets remain part of the site build.

## Recovery

If the browser closes while the source stays frozen, resume in Storage. Conflicting rows stop the import. Before any D1 writes, return to `lovable` to restore checkout if necessary. If the source changes after an interruption or rollback, start with a fresh empty D1 database. A verified marker represents a single transfer and does not track later edits.

After D1 accepts new writes, freeze writes and reconcile all changes before switching back. There is no continuous replication. Preserve both copies and the bucket until reconciliation is complete.

## Alternative for a Worker without a service key

Use `RY_STORE=progressive` on an empty dedicated D1 database with the two production bindings. This is a separate migration path. Do not mix it with the full import above.

- Load the storefront several times. Each settings request copies or verifies a bounded page of the public catalogue. Reads continue from the source and writes wait until `ry_import.state` becomes `public-ready`. Confirm the counts and inspect photos. Leave the Worker in progressive mode after activation.
- The shop now stores all new orders and catalogue edits in D1 and uploaded images in R2. Do not edit the legacy source after this point. Keep Supabase Auth and the original tables available for returning users.
- Existing owner access transfers at sign-in. The original database automatically grants an admin role to its first registration. The Worker ignores that grant for accounts created after setup. If there was no existing owner, a trusted database administrator must verify the intended owner's identity and assign their authenticated user ID the admin role in D1. Manage future role changes in D1.
- Opening Admin → Orders copies all historic orders including guest orders. Opening Admin → Products copies hidden products. Individual accounts transfer their own order history and wishlists when accessed. A favourite must still reference an available database row. The original copy is retained.
- Check `SELECT scope,position,done FROM ry_backfill WHERE scope IN ('orders','products')` in the D1 console. Missing rows are pending. A value of 1 in the done column means the authorized query ran to completion. Compare totals with the original dashboard. Original IDs are preserved and retries skip existing records, including updated orders. The public marker alone does not establish a complete private transfer.

## Direct studio access

The separate /admin login requires the D1 role for local:owner, the ry_sessions and ry_attempts tables, and the production Worker secret RY_OWNER_VERIFIER. Only enter the derived verifier in the Worker secret field. The project does not contain the email, password or verifier. Customer login and original account imports remain separate. The direct owner manages D1 records only. This login never creates a Supabase session.

To rotate the password, use the interactive local utility in this directory with Node.js 22 or newer. Copy its output into the encrypted Worker secret, then deploy. The verifier contains a random public salt and the SHA-256 digest of the lowercase hex PBKDF2 result. Protect it like other password hashes. Replacing the verifier invalidates previous studio sessions. Removing the role immediately revokes access. The cookie is Secure, HttpOnly and SameSite Strict with an eight-hour expiry. Use HTTPS.
