export type FieldKind = "text" | "textarea" | "markdown" | "number" | "boolean" | "select" | "json" | "uuid";
export type AdminField = { key: string; label: string; kind: FieldKind; required?: boolean; options?: string[] };
const text = (key: string, label = key, required = false): AdminField => ({ key, label, kind: "text", ...(required ? { required: true } : {}) });
const area = (key: string, label = key): AdminField => ({ key, label, kind: "textarea" });
const num = (key = "sort_order"): AdminField => ({ key, label: key, kind: "number" });
const bool = (key = "visible"): AdminField => ({ key, label: key, kind: "boolean" });
const uuid = (key: string): AdminField => ({ key, label: key, kind: "uuid" });
const pair = (key: string, kind: "text" | "textarea" | "markdown" = "text"): AdminField[] => [{ key: `${key}_en`, label: `${key} (English)`, kind }, { key: `${key}_ar`, label: `${key} (Arabic)`, kind }];
const status: AdminField = { key: "status", label: "Publishing status", kind: "select", options: ["draft", "published"] };

export const registry = {
  site_settings: { label: "Brand, contact & SEO settings", adminOnly: true, sort: false, fields: [text("key", "Setting key", true), { key: "value", label: "JSON value", kind: "json", required: true }] },
  sections: { label: "Home sections", sort: true, fields: [text("key", "Section key", true), num(), ...pair("eyebrow"), ...pair("headline"), ...pair("sub", "textarea"), ...pair("body", "textarea"), uuid("media_id"), bool()] },
  stats: { label: "Performance stats", sort: true, fields: [{ key: "value", label: "Value", kind: "number", required: true }, text("prefix"), text("suffix"), ...pair("label"), ...pair("note", "textarea"), num()] },
  cases: { label: "Performance cases", sort: true, fields: [...pair("title"), uuid("sector_id"), uuid("media_id"), ...pair("description", "textarea"), ...pair("result"), ...pair("note"), num(), bool("featured")] },
  portfolio_items: { label: "Selected work", sort: true, fields: [...pair("title"), { key: "category", label: "Category", kind: "select", options: ["Branding", "Social Media", "Video"] }, ...pair("description", "textarea"), ...pair("tags"), uuid("media_id"), uuid("sector_id"), num(), bool("featured")] },
  sectors: { label: "Work sectors", sort: true, fields: [text("slug", "URL slug", true), ...pair("name"), ...pair("intro", "textarea"), ...pair("seo_title"), ...pair("seo_description", "textarea"), num(), bool()] },
  capabilities: { label: "Capabilities", sort: true, fields: [{ key: "discipline", label: "Discipline", kind: "select", options: ["Brand", "Content", "Performance"] }, ...pair("title"), ...pair("description", "textarea"), num(), bool()] },
  channels: { label: "Distribution channels", sort: true, fields: [...pair("name"), ...pair("description", "textarea"), num()] },
  pillars: { label: "Positioning pillars", sort: true, fields: [...pair("title"), ...pair("description", "textarea"), num()] },
  process_steps: { label: "Process steps", sort: true, fields: [...pair("title"), ...pair("description", "textarea"), num()] },
  founders: { label: "The Trio", sort: true, fields: [...pair("name"), ...pair("role"), ...pair("bio", "textarea"), uuid("photo_media_id"), text("linkedin_url"), num()] },
  tool_groups: { label: "Tool groups", sort: true, fields: [...pair("title"), num()] },
  tools: { label: "Tools", sort: true, fields: [uuid("group_id"), text("name", "Tool name", true), num()] },
  documents: { label: "Content-plan PDFs", sort: true, fields: [{ key: "language", label: "Language", kind: "select", options: ["en", "ar"] }, ...pair("title"), ...pair("description", "textarea"), text("storage_path", "Storage path", true), text("file_size"), num(), bool()] },
  services: { label: "Services", sort: true, fields: [text("slug", "URL slug", true), { key: "discipline", label: "Discipline", kind: "select", options: ["Brand", "Content", "Performance"] }, ...pair("title"), ...pair("intro", "textarea"), ...pair("body", "markdown"), ...pair("seo_title"), ...pair("seo_description", "textarea"), status, num(), bool()] },
  article_categories: { label: "Insight categories", sort: true, fields: [text("slug", "URL slug", true), ...pair("title"), num(), bool()] },
  articles: { label: "Insights", sort: false, fields: [text("slug_en", "English slug", true), text("slug_ar", "Arabic slug", true), ...pair("title"), ...pair("excerpt", "textarea"), ...pair("body", "markdown"), ...pair("seo_title"), ...pair("seo_description", "textarea"), uuid("category_id"), uuid("author_id"), uuid("cover_media_id"), text("source_name"), text("source_url"), text("news_date"), status, bool()] },
  faqs: { label: "Service FAQs", sort: true, fields: [uuid("service_id"), ...pair("question"), ...pair("answer", "textarea"), num(), bool()] },
  redirects: { label: "Redirects", adminOnly: true, sort: false, fields: [text("old_path", "Old path", true), text("new_path", "New path", true), { key: "status_code", label: "Status", kind: "select", options: ["301", "308"] }, bool("active")] },
  admin_users: { label: "Admin allowlist", adminOnly: true, sort: false, fields: [text("email", "Email", true), uuid("user_id"), { key: "role", label: "Role", kind: "select", options: ["admin", "editor"] }, bool("active")] },
  contact_submissions: { label: "Contact briefs", adminOnly: true, sort: false, fields: [{ key: "status", label: "Inbox status", kind: "select", options: ["new", "read", "archived"] }] },
} as const;

export const tableNames = Object.keys(registry) as (keyof typeof registry)[];
export type AdminTable = keyof typeof registry;
export type AdminRow = Record<string, unknown> & { id: string };
export function isAdminTable(value: string): value is AdminTable { return tableNames.includes(value as AdminTable); }
