declare module "cloudflare:workers" {
  export const env: Record<string, unknown>;
}

// Injected at build time by vite.config.ts (Workers Builds commit
// SHA); "dev" for local builds. Namespaces the edge cache per
// deployment in src/server.ts.
declare const __TV_BUILD_ID__: string;
