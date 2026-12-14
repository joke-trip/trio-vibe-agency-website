import { Quote } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { Reveal } from "@/components/ui/reveal";
import { BrandCharacter } from "@/components/ui/brand-character";

// Client testimonial transferred from the owner's previous agency site
// (ogagencye.com) with permission; only the agency name is adapted
// OG -> Trio Vibe, the quote itself is unchanged.
const TESTIMONIAL = {
  quote_en:
    "We came in wanting a logo. We left with market research, an identity, packaging, pricing, an ads plan, photography and advice on the gym’s interior. The difference is that every decision was based on understanding the customer, not on the designer’s taste. Trio Vibe has practically become our marketing department.",
  quote_ar:
    "دخلنا عايزين لوجو. خرجنا ومعانا دراسة سوق، وهوية، وباكدجنج، وتسعير، وخطة إعلانات، وتصوير، ورأي في ديكور الجيم نفسه. الفرق إن كل قرار كان مبني على فهم للعميل، مش على ذوق المصمم. Trio Vibe بقوا عملياً قسم التسويق بتاعنا.",
  name_en: "Mahmoud Osama",
  name_ar: "محمود أسامة",
  role_en: "CEO, Fitness Reps",
  role_ar: "الرئيس التنفيذي، Fitness Reps",
};

export function Testimonials({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  return (
    <section id="testimonials" className="container-site py-3 sm:py-8 lg:py-10">
      <Reveal className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card px-6 py-8 sm:px-10 sm:py-12">
        <div aria-hidden className="hero-glow" />
        {/* Evidence-board dressing: red pin + string across the file card */}
        <span aria-hidden className="absolute start-8 top-6 size-3 rounded-full bg-red-600 shadow-[0_0_0_4px_rgba(220,38,38,0.18)]" />
        <span aria-hidden className="absolute start-9 top-8 h-px w-40 -rotate-6 bg-red-600/60 sm:w-64" />
        <BrandCharacter
          src="/brand/fingerprint-evidence.svg"
          className="absolute -bottom-4 end-2 w-28 opacity-80 sm:end-8 sm:w-40"
        />
        <p className="eyebrow relative">{ar ? "شهادة من ملف القضية" : "Testimony from the case file"}</p>
        <h2 className="relative mt-4 font-display text-[clamp(1.7rem,4.5vw,2.6rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
          {ar ? "بكلمات عملائنا" : "In our clients’ words"}
        </h2>
        <figure className="relative mt-6 max-w-3xl">
          <Quote aria-hidden className="size-8 text-primary rtl:-scale-x-100" />
          <blockquote className="mt-4 text-lg leading-9 text-foreground sm:text-xl sm:leading-10">
            {ar ? TESTIMONIAL.quote_ar : TESTIMONIAL.quote_en}
          </blockquote>
          <figcaption className="mt-6 border-t border-border pt-5">
            <p className="font-display text-lg font-bold">{ar ? TESTIMONIAL.name_ar : TESTIMONIAL.name_en}</p>
            <p className="mt-1 text-sm text-muted-foreground">{ar ? TESTIMONIAL.role_ar : TESTIMONIAL.role_en}</p>
          </figcaption>
        </figure>
      </Reveal>
    </section>
  );
}
