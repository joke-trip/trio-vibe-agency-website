import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

const envMiddleware = createMiddleware().server(async (ctx) => {
  const c = ctx as unknown as Record<string, unknown>;
  const g = globalThis as unknown as Record<string, unknown>;
  g["__TV_CTX"] = c;
  const context = c["context"] as { cloudflare?: { env?: unknown } } | undefined;
  if (context?.cloudflare?.env) g["__TV_ENV"] = context.cloudflare.env;
  const request = c["request"] as { context?: { cloudflare?: { env?: unknown } } } | undefined;
  if (request?.context?.cloudflare?.env) g["__TV_ENV"] = request.context.cloudflare.env;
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

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  requestMiddleware: [envMiddleware, errorMiddleware, csrfMiddleware],
  functionMiddleware: [attachSupabaseAuth],
}));
