import { ArrowLeft, ArrowRight, Pause, Play, Quote } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";
import { Reveal } from "@/components/ui/reveal";

// Twelve client testimonials transferred from the owner's previous agency
// site (ogagencye.com) with permission, Arabic and English as published
// there; the only adaptation is the agency name OG -> Trio Vibe. The old
// homepage pairs each quote with that client's own thumbnail (company mark
// or case card); those exact pairings are kept here. Its About page lists
// the same twelve quotes with no portrait images at all.
export const TESTIMONIALS = [
  {
    quote_en:
      "We came in wanting a logo. We left with market research, an identity, packaging, pricing, an ads plan, photography and advice on the gym’s interior. The difference is that every decision was based on understanding the customer, not on the designer’s taste. Trio Vibe has practically become our marketing department.",
    quote_ar:
      "دخلنا عايزين لوجو. خرجنا ومعانا دراسة سوق، وهوية، وباكدجنج، وتسعير، وخطة إعلانات، وتصوير، ورأي في ديكور الجيم نفسه. الفرق إن كل قرار كان مبني على فهم للعميل، مش على ذوق المصمم. Trio Vibe بقوا عملياً قسم التسويق بتاعنا.",
    name_en: "Mahmoud Osama",
    name_ar: "محمود أسامة",
    role_en: "CEO, Fitness Reps",
    role_ar: "الرئيس التنفيذي، Fitness Reps",
    image: "/client-logos/fitness-reps-fitness-gym-logo.svg",
    image_fit: "contain",
    image_alt_en: "Fitness Reps logo",
    image_alt_ar: "شعار Fitness Reps",
  },
  {
    quote_en:
      "We sell to companies, and a company judges you from your first presentation. Trio Vibe organised our message and our look so we come across at our real size and speak the client’s language. After that, walking into a meeting and closing became much easier.",
    quote_ar:
      "احنا بنبيع لشركات، والشركة بتحكم عليك من أول عرض تقديمي. Trio Vibe رتّبوا رسالتنا وشكلنا بحيث نبان بحجمنا الحقيقي ونتكلم بلغة العميل. بعدها بقى أسهل بكتير إننا ندخل اجتماع ونقفل.",
    name_en: "Mina Louis",
    name_ar: "مينا لويس",
    role_en: "CEO, INNOV HR",
    role_ar: "الرئيس التنفيذي، INNOV HR",
    image: "/client-logos/innov-hr-solutions-logo.svg",
    image_fit: "contain",
    image_alt_en: "INNOV HR logo",
    image_alt_ar: "شعار INNOV HR",
  },
  {
    quote_en:
      "Our work is designing and producing sculptures, and I was worried someone would build our identity without understanding the craft. Trio Vibe got it from the first meeting. They rebuilt the brand, defined our positioning, and wrote the guidelines and the profile. Today, when we present the profile to a new client, it speaks for us before we say a word.",
    quote_ar:
      "شغلنا تصميم وتنفيذ مجسّمات، وكنت متخوّف إن أحد يسوي لنا هوية وهو ما يفهم الصنعة. Trio Vibe فهموها من أول اجتماع. أعادوا بناء البراند، وحددوا تموضعنا، وكتبوا الدليل والبروفايل. اليوم لما نقدّم البروفايل لعميل جديد، الشكل يقول عنّا قبل لا نتكلم.",
    name_en: "Eng. Ahmed Al-Qudaihi",
    name_ar: "م. أحمد القديحي",
    role_en: "Art Creator",
    role_ar: "Art Creator",
    image: "/client-logos/art-creator-decorations-models-saudi-logo.svg",
    image_fit: "contain",
    image_alt_en: "Art Creator logo",
    image_alt_ar: "شعار Art Creator",
  },
  {
    quote_en:
      "In medicine there is no room for trial and error. Trio Vibe listened carefully, understood the patient before the design, and came up with a look that reassures at first sight.",
    quote_ar:
      "في المجال الطبي مفيش مساحة للتجربة. Trio Vibe سمعوا كويس، وفهموا المريض قبل ما يفهموا التصميم، وطلّعوا شكل يطمّن من أول نظرة.",
    name_en: "Dr. Amr Saeed",
    name_ar: "د. عمرو سعيد",
    role_en: "Bin Cure",
    role_ar: "Bin Cure",
    image: "/client-logos/dr-amr-saeed-pain-treatment-logo.svg",
    image_fit: "contain",
    image_alt_en: "Bin Cure logo",
    image_alt_ar: "شعار Bin Cure",
  },
  {
    quote_en:
      "Before launching the product I had one question: what is missing in the market? Trio Vibe answered it with research and a gap analysis, and then came the name, the product design, the pricing and the social media. We entered the market knowing who we are and what makes us different, and that saved us a lot of costly trial and error.",
    quote_ar:
      "قبل ما نطلق المنتج كان عندي سؤال واحد: إيه الناقص في السوق؟ Trio Vibe جاوبوا عليه بالبحث وتحليل الفجوة، وبعدها جه الاسم وتصميم المنتج والتسعير والسوشيال. نزلنا السوق وإحنا عارفين إحنا مين ومختلفين في إيه، وده وفّر علينا تجارب كتير كانت هتكلّفنا.",
    name_en: "Abdullah Saafan",
    name_ar: "عبدالله سعفان",
    role_en: "Kanera",
    role_ar: "Kanera",
    image: "/case-studies/kanera/kanera-card-480.svg",
    image_fit: "cover",
    image_alt_en: "Kanera case card",
    image_alt_ar: "بطاقة حالة Kanera",
  },
  {
    quote_en:
      "Our printed materials are the first thing a customer holds from us, and we don’t accept a single mistake in them. Trio Vibe were precise in every detail, from design to delivery. That’s why we came back to them with more than one company in the group.",
    quote_ar:
      "المطبوعات أول إشي بيمسكه الزبون منّا، وما بنقبل فيها ولا غلطة. Trio Vibe كانوا دقيقين بكل تفصيلة من التصميم لحد التسليم. عشان هيك رجعنالهم بأكثر من شركة بالمجموعة.",
    name_en: "Eng. Khattab Al Hazza",
    name_ar: "م. خطاب الهزاع",
    role_en: "Al Hazza Group & Al Taj Mills",
    role_ar: "مجموعة الهزاع ومطاحن التاج",
    image: "/client-logos/al-hazaa-flour-mills-logo.svg",
    image_fit: "contain",
    image_alt_en: "Al Hazza Group logo",
    image_alt_ar: "شعار Al Hazza Group",
  },
  {
    quote_en:
      "The detergents and personal-care market is crowded, and every product on the shelf looks alike. We wanted a brand you can spot from a distance and that catches the eye. That is what Trio Vibe did with Sayyib, from the name to the bottle.",
    quote_ar:
      "سوق المنظفات والعناية الشخصية زحمة، وكل المنتجات على الرف شبه بعض. كنا نبغي علامة تنشاف من بعيد وتنتبه لها العين. هذا اللي سوّته Trio Vibe مع صيّب، من الاسم للعبوة.",
    name_en: "Hamad Al Rumahi",
    name_ar: "حمد الرماحي",
    role_en: "Al Rimah Al Awali (Sayyib)",
    role_ar: "الرماح العوالي (صيّب)",
    image: "/client-logos/sayyib-cleaning-personal-care-products-logo.svg",
    image_fit: "contain",
    image_alt_en: "Sayyib logo",
    image_alt_ar: "شعار Sayyib",
  },
  {
    quote_en:
      "A partner who thinks with you before executing, and who tells you no when they have a reason. That’s rare among agencies.",
    quote_ar: "شريك بيفكر معاك قبل ما ينفّذ، وبيقولك لأ لما يكون عنده سبب. ده نادر في الوكالات.",
    name_en: "Eng. Yasser El Sheikh",
    name_ar: "م. ياسر الشيخ",
    role_en: "KGY & Shulqi",
    role_ar: "KGY وShulqi",
    image: "/case-studies/kgy/kgy-card-480.svg",
    image_fit: "cover",
    image_alt_en: "KGY case card",
    image_alt_ar: "بطاقة حالة KGY",
  },
  {
    quote_en:
      "We worked with Trio Vibe on two brands, and on both they took care of everything: packaging, pricing, marketing and social media. If I had a third brand, it would be with them too.",
    quote_ar:
      "اشتغلنا مع Trio Vibe في براندين، وفي الاتنين مسكوا كل حاجة: الباكدجنج والتسعير والتسويق والسوشيال. لو عندي براند تالت هيبقى معاهم برضه.",
    name_en: "Eng. Ahmed Awad",
    name_ar: "م. أحمد عوض",
    role_en: "Owner, Mother Made & LivingWell",
    role_ar: "مالك Mother Made وLivingWell",
    image: "/client-logos/mother-made-beauty-care-products-logo.svg",
    image_fit: "contain",
    image_alt_en: "Mother Made logo",
    image_alt_ar: "شعار Mother Made",
  },
  {
    quote_en:
      "When I started Savoury I only had an idea: no name, no identity, no plan. Trio Vibe didn’t draw anything until they understood the market and the customer, then walked with me step by step, from the name to the identity, the website and the social media. When it was time for Pistachio, I didn’t even think of looking for anyone else. That says it all.",
    quote_ar:
      "لما بلّشت بـ Savory كان عندي فكرة بس، لا اسم ولا هوية ولا خطة. Trio Vibe ما رسموا شي قبل ما يفهموا السوق والزبون، وبعدين مشيوا معي خطوة خطوة من الاسم للهوية للموقع وإدارة السوشال. لما إجا وقت Pistachio ما فكّرت أدوّر على حدا تاني، وهاد بيحكي كل شي.",
    name_en: "Hany Nezar",
    name_ar: "هاني نزار",
    role_en: "Founder, Savoury & Pistachio",
    role_ar: "مؤسس Savoury وPistachio",
    image: "/client-logos/savoury-hospitality-development-logo.svg",
    image_fit: "contain-dark",
    image_alt_en: "Savoury logo",
    image_alt_ar: "شعار Savoury",
  },
  {
    quote_en:
      "I’ve worked with Trio Vibe on a restaurant, a gym, a children’s rehabilitation center, and dental and cosmetic clinics. Four businesses with nothing in common, and every time they started from zero to understand that place’s customer. I don’t recommend people easily, but I’ve recommended Trio Vibe to more than one business owner, and every one of them thanked me.",
    quote_ar:
      "اشتغلت مع Trio Vibe في مطعم، وجيم، ومركز تأهيل أطفال، وعيادات أسنان وتجميل. أربع مجالات مالهاش علاقة ببعض، وفي كل مرة كانوا بيبدأوا من الصفر ويفهموا عميل المكان ده تحديداً. أنا مش برشّح حد بسهولة، بس Trio Vibe رشّحتهم لأكتر من صاحب بيزنس، وكلهم شكروني.",
    name_en: "Mamdouh Anani",
    name_ar: "ممدوح عناني",
    role_en: "Owner, Jouri, Fitness Reps, Five Senses & View Clinics",
    role_ar: "مالك جوري وFitness Reps وFive Senses وعيادات View",
    image: "/client-logos/jouri-ward-restaurant-cafe-logo.svg",
    image_fit: "contain",
    image_alt_en: "Ward Jouri logo",
    image_alt_ar: "شعار Ward Jouri",
  },
  {
    quote_en:
      "Branding, packaging, social media, the website and even the exhibition booth were all done with one team. That’s why everything came out with the same spirit, and visitors at the exhibition recognised us from a distance before they came closer. As a CEO, dealing with one partner who understands the whole picture saves you time and nerves.",
    quote_ar:
      "البراندنج، والباكدجنج، والسوشيال، والموقع، وحتى بوث المعرض، كلها اتعملت مع فريق واحد. علشان كده طلعت بنفس الروح، والزوار في المعرض كانوا بيعرفونا من بعيد قبل ما يقرّبوا. لما تبقى مدير تنفيذي، إنك تتعامل مع جهة واحدة فاهمة الصورة كلها بيوفّر عليك وقت وأعصاب.",
    name_en: "Ahmed Saqr",
    name_ar: "أحمد صقر",
    role_en: "CEO, KGY & Shulqi",
    role_ar: "الرئيس التنفيذي، KGY وShulqi",
    image: "/case-studies/kgy/kgy-card-480.svg",
    image_fit: "cover",
    image_alt_en: "KGY case card",
    image_alt_ar: "بطاقة حالة KGY",
  },
] as const;

// Reading time follows the longest visible quote instead of one fixed
// pace: ~380ms per word, floored so short quotes still register and
// capped so a long one never stalls the carousel.
function testimonialDelayMs(quote: string): number {
  const words = quote.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(20000, Math.max(7000, words * 380));
}

export function Testimonials({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const paused = userPaused || interactionPaused || expanded !== null;
  const dragXRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const moved = useRef(false);
  const rootRef = useRef<HTMLElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  // One testimony on mobile (carousel), two from lg, three from xl. The
  // track height follows the tallest *visible* testimony instead of a
  // fixed min-height, so short quotes no longer leave a tall empty card.
  const [perView, setPerView] = useState(1);
  const [trackHeight, setTrackHeight] = useState<number | undefined>(undefined);
  const [quoteOverflow, setQuoteOverflow] = useState<Record<number, boolean>>({});
  const [announcement, setAnnouncement] = useState("");
  const quoteRefs = useRef<(HTMLElement | null)[]>([]);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const maxIndex = Math.max(0, TESTIMONIALS.length - perView);

  useEffect(() => {
    const queries = [
      window.matchMedia("(min-width: 1280px)"),
      window.matchMedia("(min-width: 1024px)"),
    ];
    const update = () => setPerView(queries[0]!.matches ? 3 : queries[1]!.matches ? 2 : 1);
    update();
    queries.forEach((q) => q.addEventListener("change", update));
    return () => queries.forEach((q) => q.removeEventListener("change", update));
  }, []);

  useEffect(() => {
    setIndex((i) => Math.min(i, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    const measure = () => {
      const visible = slideRefs.current.slice(index, index + perView);
      const heights = visible.map((el) => el?.offsetHeight ?? 0).filter(Boolean);
      if (heights.length) setTrackHeight(Math.max(...heights));
    };
    measure();
    const observer = "ResizeObserver" in window ? new ResizeObserver(measure) : undefined;
    slideRefs.current.slice(index, index + perView).forEach((el) => el && observer?.observe(el));
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [index, perView, expanded]);

  const go = useCallback(
    (next: number) => {
      setExpanded(null);
      setIndex(((next % (maxIndex + 1)) + maxIndex + 1) % (maxIndex + 1));
    },
    [maxIndex],
  );
  const goTo = useCallback(
    (next: number) => {
      setExpanded(null);
      setIndex(Math.min(Math.max(next, 0), maxIndex));
    },
    [maxIndex],
  );
  // A quote gets a Read-full button when it is actually clamped at
  // this width/language (measured), with a length fallback for the
  // first paint. The old fixed 260-char rule hid cut Arabic quotes.
  useEffect(() => {
    const measure = () => {
      const next: Record<number, boolean> = {};
      quoteRefs.current.forEach((el, i) => {
        if (el) next[i] = el.scrollHeight > el.clientHeight + 1;
      });
      setQuoteOverflow(next);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [ar, perView, expanded]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(Boolean(entry?.isIntersecting)),
      { rootMargin: "80px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (paused || dragging || !onScreen) return;
    const visible = TESTIMONIALS.slice(index, index + perView);
    const delay = Math.max(
      ...visible.map((item) => testimonialDelayMs(ar ? item.quote_ar : item.quote_en)),
    );
    const timer = window.setInterval(() => {
      if (!document.hidden) go(index + 1);
    }, delay);
    return () => window.clearInterval(timer);
  }, [ar, dragging, go, index, onScreen, paused, perView]);

  const baseTransform = `translateX(${(-index * 100) / perView}%)`;
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    startX.current = event.clientX;
    moved.current = false;
    dragXRef.current = 0;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = event.clientX - startX.current;
    if (Math.abs(dx) > 6) moved.current = true;
    dragXRef.current = dx;
    // Write the transform directly: state here would re-render the whole
    // carousel on every pointermove frame.
    if (trackRef.current) {
      trackRef.current.style.transform = `translateX(calc(${(-index * 100) / perView}% + ${dx}px))`;
    }
  };
  const endDrag = () => {
    if (!dragging) return;
    const dragX = dragXRef.current;
    // In RTL the next testimony sits to the left, so a rightward drag advances.
    const advance = ar ? dragX > 48 : dragX < -48;
    const back = ar ? dragX < -48 : dragX > 48;
    if (advance) go(index + 1);
    else if (back) go(index - 1);
    dragXRef.current = 0;
    if (trackRef.current) trackRef.current.style.transform = baseTransform;
    setDragging(false);
  };

  const controlClass =
    "grid size-[44px] place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";
  const lastVisible = Math.min(index + perView, TESTIMONIALS.length);

  return (
    <section
      ref={rootRef}
      id="testimonials"
      aria-roledescription="carousel"
      aria-label={ar ? "شهادات العملاء" : "Client testimonials"}
      className="container-site py-4 sm:py-7"
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setInteractionPaused(true);
      }}
      onPointerLeave={() => setInteractionPaused(false)}
      onFocus={() => setInteractionPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setInteractionPaused(false);
      }}
      onKeyDown={(event) => {
        if ((event.target as HTMLElement).closest("button, a, input, textarea, select")) return;
        if (event.key === "ArrowRight") go(ar ? index - 1 : index + 1);
        if (event.key === "ArrowLeft") go(ar ? index + 1 : index - 1);
      }}
    >
      <Reveal className="relative">
        <div className="relative flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">
              {ar ? "شهادات من ملف القضية" : "Testimonies from the case file"}
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
              {ar ? "بكلمات عملائنا" : "In our clients’ words"}
            </h2>
          </div>
        </div>

        <div
          className="relative mt-4 min-h-[19rem] select-none overflow-hidden sm:min-h-[18rem] lg:min-h-[20rem]"
          style={{
            touchAction: "pan-y",
            cursor: dragging ? "grabbing" : "grab",
            height: trackHeight,
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(event) => {
            if (moved.current) {
              event.preventDefault();
              event.stopPropagation();
              moved.current = false;
            }
          }}
        >
          <div
            ref={trackRef}
            data-testid="testimonials-track"
            className={`flex w-full items-stretch ${dragging ? "" : "transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"} motion-reduce:transition-none`}
            dir="ltr"
            style={{ transform: baseTransform }}
          >
            {TESTIMONIALS.map((item, i) => {
              const visible = i >= index && i < index + perView;
              return (
                <figure
                  key={item.name_en}
                  ref={(el) => {
                    slideRefs.current[i] = el;
                  }}
                  role="group"
                  dir={ar ? "rtl" : "ltr"}
                  aria-roledescription="slide"
                  aria-label={
                    ar
                      ? `${i + 1} من ${TESTIMONIALS.length}: ${item.name_ar}`
                      : `${i + 1} of ${TESTIMONIALS.length}: ${item.name_en}`
                  }
                  aria-hidden={!visible}
                  {...(!visible ? ({ inert: true } as Record<string, unknown>) : {})}
                  className="w-full shrink-0 pe-2 sm:pe-3 lg:w-1/2 xl:w-1/3"
                >
                  <div className="flex h-full flex-col rounded-2xl border border-border/80 bg-card/80 p-4 shadow-[0_12px_32px_rgba(0,0,0,0.18)] sm:p-5">
                    <figcaption className="flex items-center gap-3">
                      <span
                        className={`grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-[14px] ring-1 ring-white/15 ${
                          item.image_fit === "cover"
                            ? "bg-black"
                            : item.image_fit === "contain-dark"
                              ? "bg-black p-2"
                              : "bg-[#f5efe6] p-2"
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={ar ? item.image_alt_ar : item.image_alt_en}
                          width={80}
                          height={56}
                          loading="lazy"
                          className={
                            item.image_fit === "cover"
                              ? "h-full w-full object-cover"
                              : "max-h-full max-w-full object-contain"
                          }
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block break-words font-display text-base font-bold leading-6 sm:text-lg">
                          {ar ? item.name_ar : item.name_en}
                        </span>
                        <span className="mt-0.5 block break-words text-[13px] leading-5 text-muted-foreground">
                          {ar ? item.role_ar : item.role_en}
                        </span>
                      </span>
                      <Quote
                        aria-hidden
                        className="ms-auto size-5 shrink-0 text-primary rtl:-scale-x-100"
                      />
                    </figcaption>
                    <blockquote
                      ref={(el) => {
                        quoteRefs.current[i] = el;
                      }}
                      className={`mt-3 text-[15px] leading-7 text-foreground/95 sm:text-base sm:leading-7 ${
                        expanded === i ? "" : "line-clamp-4 lg:line-clamp-5"
                      }`}
                    >
                      {ar ? item.quote_ar : item.quote_en}
                    </blockquote>
                    {expanded === i ||
                    quoteOverflow[i] ||
                    (ar ? item.quote_ar : item.quote_en).length > 170 ? (
                      <button
                        type="button"
                        onPointerDown={(event) => event.stopPropagation()}
                        onClick={() => setExpanded(expanded === i ? null : i)}
                        aria-expanded={expanded === i}
                        tabIndex={visible ? 0 : -1}
                        className="mt-1 inline-flex min-h-[44px] items-center self-start px-1 text-sm font-bold text-primary underline-offset-4 hover:underline"
                      >
                        {expanded === i
                          ? ar
                            ? "إخفاء باقي الشهادة"
                            : "Show less"
                          : ar
                            ? "اقرأ الشهادة كاملة"
                            : "Read full testimonial"}
                      </button>
                    ) : null}
                  </div>
                </figure>
              );
            })}
          </div>
        </div>

        <div className="relative mt-2 flex items-center gap-3">
          <div className="hidden min-w-0 flex-1 items-center gap-1 sm:flex">
            {TESTIMONIALS.map((item, i) => {
              const inView = i >= index && i < index + perView;
              return (
                <button
                  key={item.name_en}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={
                    ar ? `اذهب إلى شهادة ${item.name_ar}` : `Go to ${item.name_en}’s testimonial`
                  }
                  aria-current={i === index}
                  className="group grid min-h-[44px] flex-1 place-items-center px-0.5"
                >
                  <span
                    className={`block h-2 w-full rounded-full transition-colors motion-reduce:transition-none ${
                      inView
                        ? "bg-primary shadow-[0_0_14px_oklch(72.3%_0.181_48.5/0.8)]"
                        : "bg-white/15 group-hover:bg-white/35"
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-hidden
              dir="ltr"
              className="me-1 text-sm font-bold tabular-nums text-muted-foreground"
            >
              {perView > 1
                ? `${String(index + 1).padStart(2, "0")}–${String(lastVisible).padStart(2, "0")} / ${TESTIMONIALS.length}`
                : `${String(index + 1).padStart(2, "0")} / ${TESTIMONIALS.length}`}
            </span>
            <button
              type="button"
              onClick={() => setUserPaused((value) => !value)}
              aria-pressed={userPaused}
              aria-label={
                userPaused
                  ? ar
                    ? "تشغيل شهادات العملاء"
                    : "Play testimonials"
                  : ar
                    ? "إيقاف شهادات العملاء"
                    : "Pause testimonials"
              }
              className={controlClass}
            >
              {userPaused ? <Play className="size-5" /> : <Pause className="size-5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                go(index - 1);
                setAnnouncement(
                  ar
                    ? TESTIMONIALS[(index - 1 + TESTIMONIALS.length) % TESTIMONIALS.length]!.name_ar
                    : TESTIMONIALS[(index - 1 + TESTIMONIALS.length) % TESTIMONIALS.length]!
                        .name_en,
                );
              }}
              aria-label={ar ? "الشهادة السابقة" : "Previous testimonial"}
              className={controlClass}
            >
              <ArrowLeft className="size-5 rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => {
                go(index + 1);
                setAnnouncement(
                  ar
                    ? TESTIMONIALS[(index + 1) % TESTIMONIALS.length]!.name_ar
                    : TESTIMONIALS[(index + 1) % TESTIMONIALS.length]!.name_en,
                );
              }}
              aria-label={ar ? "الشهادة التالية" : "Next testimonial"}
              className={controlClass}
            >
              <ArrowRight className="size-5 rtl:-scale-x-100" />
            </button>
          </div>
        </div>
        <nav aria-label={ar ? "فهرس شهادات العملاء" : "Testimonial index"} className="mt-4">
          <ul className="flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {TESTIMONIALS.map((item, i) => (
              <li key={item.name_en} className="shrink-0 snap-start"><button type="button" onClick={() => goTo(i)} aria-current={i === index} className={`chip-link ${i === index ? "border-primary bg-primary/10 text-primary" : "border-border bg-card/60 text-muted-foreground hover:border-primary/60 hover:text-primary"}`}><bdi>{ar ? item.name_ar : item.name_en}</bdi></button></li>
            ))}
          </ul>
        </nav>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          {ar
            ? "الشهادات بكلمات العملاء نفسها، ونطاق الشغل المذكور فيها يعكس وقت تنفيذها."
            : "Quotes are the clients’ own words; the scope they mention reflects the work at the time."}
        </p>
        <span className="sr-only" aria-live="polite">
          {announcement}
        </span>
      </Reveal>
    </section>
  );
}
