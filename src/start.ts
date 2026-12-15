import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { captureRequestEnv } from "./lib/request-env.server";

const envMiddleware = createMiddleware().server(async (ctx) => {
  const c = ctx as unknown as Record<string, any>;
  captureRequestEnv(c);
  return ctx.next();
});

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Attach the Supabase bearer token only when this browser actually
// holds a session; anonymous visitors skip the Supabase JS download.
const attachSupabaseAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  let hasToken = false;
  try { hasToken = typeof window !== "undefined" && Object.keys(window.localStorage).some((k) => k.includes("auth-token")); } catch { /* private mode */ }
  if (!hasToken) return next({ headers: {} });
  const { supabase } = await import("@/integrations/supabase/client");
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  requestMiddleware: [envMiddleware, errorMiddleware, csrfMiddleware],
  functionMiddleware: [attachSupabaseAuth],
}));
