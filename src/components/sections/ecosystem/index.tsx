import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Marquee } from "@/components/ui/marquee";
import { Stagger, StaggerItem } from "@/components/ui/reveal";

// Ecosystem reads normalized tool groups and tools.
export function Ecosystem({ section, groups, tools, lang }: { section: Tables<"sections">; groups: Tables<"tool_groups">[]; tools: Tables<"tools">[]; lang: Lang }) {
  return <SectionShell id="ecosystem" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}><Stagger className="grid gap-5 md:grid-cols-2">{groups.map((group) => <StaggerItem key={group.id} className="rounded-2xl border border-border bg-card p-5 sm:p-7"><h3 className="eyebrow">{localized(group, "title", lang)}</h3><ul className="mt-4 grid gap-3 sm:mt-6 sm:gap-4">{tools.filter((tool) => tool.group_id === group.id).map((tool) => <li key={tool.id} className="flex items-center justify-between border-b border-border pb-3 text-sm last:border-0"><span>{localized(tool, "title", lang)}</span><span className="size-1.5 rounded-full bg-primary" /></li>)}</ul></StaggerItem>)}</Stagger><div className="mt-10 sm:mt-14"><Marquee items={tools.map((tool) => localized(tool, "title", lang))} /></div></SectionShell>;
}
