import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Stagger, StaggerItem } from "@/components/ui/reveal";

// Distribution reads the six channel cards from channels.
export function Distribution({ section, channels, lang }: { section: Tables<"sections">; channels: Tables<"channels">[]; lang: Lang }) {
  return <SectionShell id="distribution" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}><Stagger className="grid border-t border-border sm:grid-cols-2 lg:grid-cols-3">{channels.map((channel, index) => <StaggerItem key={channel.id} className="group border-b border-border p-5 sm:border-e sm:p-7 md:p-9"><div className="flex items-start justify-between"><span className="text-xs text-primary">0{index + 1}</span><ArrowUpRight className="size-5 text-muted-foreground transition-[transform,color] duration-300 motion-reduce:transition-none group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary rtl:-scale-x-100" /></div><h3 className="mt-6 font-display text-3xl sm:mt-10 sm:text-4xl">{localized(channel, "title", lang)}</h3><p className="eyebrow mt-3">{localized(channel, "kind", lang)}</p><p className="mt-3 text-base leading-8 text-muted-foreground sm:mt-5">{localized(channel, "description", lang)}</p></StaggerItem>)}</Stagger></SectionShell>;
}
