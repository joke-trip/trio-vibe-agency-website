// Reading the Phase B content tables, with the built-in copy as the fallback.
//
// The fallback rule from AGENTS.md applies here: the table wins when it has
// visible rows, and the constants only fill in when it is empty or the query
// fails. toTestimonials and toClientLogos are exported so a test can prove the
// table path renders exactly what the constants render.
import type { Testimonial } from "./testimonials";
import { TESTIMONIALS } from "./testimonials";
import type { ClientLogo } from "./og-client-logos";
import { ogClientLogos } from "./og-client-logos";

// The generated Database type does not know these tables yet, so the client is
// narrowed to just the query shape used here.
type Queryable = {
  from: (table: string) => {
    select: (columns: string) => {
      eq: (column: string, value: unknown) => {
        order: (column: string) => Promise<{ data: unknown[] | null; error: unknown }>;
      };
    };
  };
};

async function visibleRows(client: unknown, table: string, columns: string): Promise<Record<string, unknown>[]> {
  try {
    const { data, error } = await (client as Queryable).from(table).select(columns).eq("visible", true).order("sort_order");
    if (error || !Array.isArray(data)) return [];
    return data as Record<string, unknown>[];
  } catch {
    return [];
  }
}

const text = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback);

export function toTestimonials(rows: Record<string, unknown>[]): Testimonial[] {
  return rows.map((row) => ({
    quote_en: text(row["quote_en"]),
    quote_ar: text(row["quote_ar"]),
    name_en: text(row["name_en"]),
    name_ar: text(row["name_ar"]),
    role_en: text(row["role_en"]),
    role_ar: text(row["role_ar"]),
  }));
}

export function toClientLogos(rows: Record<string, unknown>[]): ClientLogo[] {
  return rows.map((row) => ({
    src: text(row["src"]),
    name_en: text(row["name_en"]),
    alt_en: text(row["alt_en"]),
    alt_ar: text(row["alt_ar"]),
    w: typeof row["w"] === "number" ? row["w"] : 0,
    h: typeof row["h"] === "number" ? row["h"] : 0,
  }));
}

export async function loadTestimonials(client: unknown): Promise<Testimonial[]> {
  const rows = await visibleRows(client, "testimonials", "quote_en,quote_ar,name_en,name_ar,role_en,role_ar");
  const mapped = toTestimonials(rows);
  return mapped.length ? mapped : TESTIMONIALS;
}

export async function loadClientLogos(client: unknown): Promise<ClientLogo[]> {
  const rows = await visibleRows(client, "client_logos", "src,name_en,alt_en,alt_ar,w,h");
  const mapped = toClientLogos(rows);
  return mapped.length ? mapped : ogClientLogos;
}
