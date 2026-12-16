// Server-only entry to the fallback catalogue: importing through a
// .server module keeps the 78KB catalogue out of the client bundle
// and the route modulepreload manifest.
export * from "./fallback-content";
