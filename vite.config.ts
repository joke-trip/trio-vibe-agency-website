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

export default defineConfig({
  vite: {
    // Build identity for the deployment-versioned edge cache
    // (src/lib/edge-cache.ts): Cloudflare Workers Builds exposes the
    // commit being built, so every release namespaces its cache
    // automatically and no manual purge is ever needed. Local builds
    // fall back to "dev" (unversioned key, same as before).
    define: {
      __TV_BUILD_ID__: JSON.stringify(
        process.env["WORKERS_CI_COMMIT_SHA"] || process.env["WORKERS_CI_BUILD_UUID"] || "dev",
      ),
    },
    // Dev only: when node_modules is a symlink to a sibling checkout,
    // Vite's fs allow-list 403s the Fontsource woff2 files and the
    // page silently falls back to system fonts. Allow the parent
    // folder so symlinked dependencies serve in dev; production
    // builds bundle fonts and are unaffected.
    server: { fs: { allow: [".."] } },
    build: {
      // Every browser that can run this bundle supports
      // <link rel="modulepreload"> natively. The polyfill is not in
      // today's build (modern target); pinning it off keeps a future
      // target change from silently adding it to the entry chunk.
      // Route chunks stay lazy — TanStack Start still emits the
      // preload links themselves.
      modulePreload: { polyfill: false },
      // Gzip size reporting only slows the build; chunk weights are
      // measured from .output when needed.
      reportCompressedSize: false,
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
