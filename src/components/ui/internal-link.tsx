import { Link, useRouter } from "@tanstack/react-router";
import type { AnchorHTMLAttributes, ComponentType, ReactNode } from "react";
import { parseInternalHref } from "./internal-href";

// Internal navigation goes through TanStack <Link> (client-side routing +
// intent preload) instead of a plain <a> full reload. Call sites that
// already hold a concrete href string (Cta, contactHref hand-offs,
// language toggle, markdown bodies) parse it back into route + params +
// search + hash here; anything that is not a known public route —
// external URLs, mailto/tel, hash-only jumps, file downloads — stays a
// plain anchor untouched.

export function SmartLink({
  href,
  children,
  ...rest
}: { href: string; children?: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  // Components are also rendered outside a RouterProvider (unit tests,
  // isolated previews); TanStack Link crashes without router context, so
  // fall back to a plain anchor there. In the app a router always exists.
  const router = useRouter({ warn: false });
  const parsed = router ? parseInternalHref(href) : null;
  if (!parsed) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
  const linkProps: Record<string, unknown> = { ...parsed, ...rest, children };
  const AnyLink = Link as ComponentType<Record<string, unknown>>;
  return <AnyLink {...linkProps} />;
}

// Typed-route variant for components: same router-context fallback as
// SmartLink, rebuilding the href from to/params/search/hash when no
// router is present. Route files keep the real typed <Link>.
export function RouteLink({
  to,
  params,
  search,
  hash,
  children,
  ...rest
}: {
  to: string;
  params?: Record<string, string>;
  search?: Record<string, string | number | undefined>;
  hash?: string;
  children?: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const router = useRouter({ warn: false });
  if (!router) {
    let href = to.replace(/\$(\w+)/g, (_, key: string) => params?.[key] ?? key);
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(search ?? {})) {
      if (value !== undefined) query.set(key, String(value));
    }
    if (query.size) href += `?${query}`;
    if (hash) href += `#${hash}`;
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
  const linkProps: Record<string, unknown> = { to, params, search, hash, ...rest, children };
  const AnyLink = Link as ComponentType<Record<string, unknown>>;
  return <AnyLink {...linkProps} />;
}
