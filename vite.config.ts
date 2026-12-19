// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Optional build settings. RY_STORE remains a runtime variable so switching
// databases does not require deploying another version of the app.
const databaseId = process.env["RY_D1_ID"];
const bucketName = process.env["RY_BUCKET_NAME"];
if (Boolean(databaseId) !== Boolean(bucketName))
  throw new Error("Set both RY_D1_ID and RY_BUCKET_NAME.");
const cloudflare = {
  nodeCompat: true,
  wrangler: {
    keep_vars: true,
    ...(databaseId && bucketName
      ? {
          d1_databases: [{ binding: "RY_DB", database_id: databaseId }],
          r2_buckets: [{ binding: "RY_IMAGES", bucket_name: bucketName }],
        }
      : {}),
  },
};

export default defineConfig({
  nitro: { cloudflare },
  // Compile responsive queries and modern colours for older Safari as well.
  vite: {
    css: {
      lightningcss: {
        targets: { safari: 15 << 16, ios_saf: 15 << 16, chrome: 90 << 16, firefox: 90 << 16 },
      },
    },
    build: { cssTarget: ["safari15", "ios15", "chrome90", "firefox90"] },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
