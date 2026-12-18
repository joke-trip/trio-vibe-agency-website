import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SiteHeader } from "@/components/layout/site-header";

// The header only needs Link (rendered as a plain anchor with the params
// substituted into the path) and the current pathname from the router.
vi.mock("@tanstack/react-router", () => ({
  Link: forwardRef<
    HTMLAnchorElement,
    {
      to: string;
      params?: Record<string, string>;
      children?: ReactNode;
    } & AnchorHTMLAttributes<HTMLAnchorElement>
  >(function MockLink({ to, params, children, ...rest }, ref) {
    const href = to.replace(/\$(\w+)/g, (_, key: string) => params?.[key] ?? key);
    return (
      <a ref={ref} href={href} {...rest}>
        {children}
      </a>
    );
  }),
  useRouterState: () => "/ar",
  useRouter: () => ({}),
}));

const shell = {
  lang: "ar",
  siteUrl: "",
  logoUrl: "",
  ogUrl: "",
  brand: { name_ar: "Trio Vibe", name_en: "Trio Vibe" },
  contact: { whatsapp: "201000000000", phone: "201000000000", email: "hi@example.com" },
  seo: {},
  analytics: {},
  sectors: [{ slug: "clinics", name_ar: "عيادات", name_en: "Clinics" }],
} as never;

// Controllable matchMedia: jsdom has none, and the resize test needs to
// flip the >=1024px query and fire its change listeners.
function installMatchMedia() {
  const listeners = new Map<string, Set<() => void>>();
  const state = new Map<string, boolean>();
  window.matchMedia = ((query: string) => ({
    get matches() {
      return state.get(query) ?? false;
    },
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: (_: string, cb: () => void) => {
      if (!listeners.has(query)) listeners.set(query, new Set());
      listeners.get(query)!.add(cb);
    },
    removeEventListener: (_: string, cb: () => void) => listeners.get(query)?.delete(cb),
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  return {
    setMatches(query: string, matches: boolean) {
      state.set(query, matches);
      act(() => listeners.get(query)?.forEach((cb) => cb()));
    },
  };
}

afterEach(() => {
  document.body.style.overflow = "";
  vi.restoreAllMocks();
});

describe("mobile menu", () => {
  it("ships a CSS-only pre-hydration fallback in SSR markup, removed after hydration", () => {
    installMatchMedia();
    const html = renderToString(<SiteHeader shell={shell} />);
    // Checkbox + label + static links: a tap before hydration opens the
    // panel with no JS, and the dead burger is out of the tab order.
    expect(html).toContain('id="prehydration-menu-toggle"');
    expect(html).toContain("prehydration-menu-label");
    expect(html).toContain('href="/ar/services"');
    expect(html).toContain('tabindex="-1"');

    render(<SiteHeader shell={shell} />);
    expect(document.getElementById("prehydration-menu-toggle")).toBeNull();
    expect(screen.getByRole("button", { name: "فتح القائمة" })).not.toHaveAttribute(
      "tabindex",
      "-1",
    );
  });

  it("closes when the current page's drawer link is tapped", () => {
    installMatchMedia();
    render(
      <>
        <SiteHeader shell={shell} />
        <main>content</main>
      </>,
    );
    const burger = screen.getByRole("button", { name: "فتح القائمة" });
    fireEvent.click(burger);
    expect(burger).toHaveAttribute("aria-expanded", "true");
    expect(document.body.style.overflow).toBe("hidden");
    // Background is inert while the modal drawer is open.
    expect(document.querySelector("main")).toHaveAttribute("inert");

    const drawer = document.getElementById("mobile-menu")!;
    // "الرئيسية" points at /ar — the page we are already on, so no
    // pathname change fires; the link itself must close the menu.
    fireEvent.click(within(drawer).getByRole("link", { name: /الرئيسية/ }));

    expect(burger).toHaveAttribute("aria-expanded", "false");
    expect(document.body.style.overflow).toBe("");
    expect(document.querySelector("main")).not.toHaveAttribute("inert");
    // The exiting drawer must not keep swallowing taps.
    expect(drawer.closest("header")!.className).not.toContain("is-open");
  });

  it("closes and unlocks scroll when the viewport grows to desktop", () => {
    const media = installMatchMedia();
    render(<SiteHeader shell={shell} />);
    const burger = screen.getByRole("button", { name: "فتح القائمة" });
    fireEvent.click(burger);
    expect(burger).toHaveAttribute("aria-expanded", "true");
    expect(document.body.style.overflow).toBe("hidden");

    media.setMatches("(min-width: 1024px)", true);

    expect(burger).toHaveAttribute("aria-expanded", "false");
    expect(document.body.style.overflow).toBe("");
  });

  it("has no detective remnants or sector chips, and closes from a contact action", () => {
    installMatchMedia();
    render(<SiteHeader shell={shell} />);
    const burger = screen.getByRole("button", { name: "فتح القائمة" });
    fireEvent.click(burger);
    const drawer = document.getElementById("mobile-menu")!;
    expect(drawer.textContent).not.toContain("ملفات القضايا");
    expect(drawer.textContent).not.toContain("أدلة");
    expect(within(drawer).queryByRole("link", { name: /عيادات/ })).toBeNull();
    expect(within(drawer).getByText("أهلًا بيك في العصابة")).toBeTruthy();
    fireEvent.click(within(drawer).getByRole("link", { name: /واتساب/ }));
    expect(burger).toHaveAttribute("aria-expanded", "false");
    expect(document.body.style.overflow).toBe("");
  });
});
