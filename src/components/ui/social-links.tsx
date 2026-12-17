import { Facebook, Instagram } from "lucide-react";
import type { ContactSettings, Lang } from "@/lib/content.types";
import { trackEvent } from "@/lib/analytics";
import { FACEBOOK_PAGE_URL } from "@/lib/social";

const iconClass =
  "inline-flex size-11 items-center justify-center rounded-full border border-primary/35 bg-white/[0.04] text-muted-foreground transition-colors duration-200 hover:border-primary/85 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function SocialLinks({
  contact,
  lang,
  location,
}: {
  contact: ContactSettings;
  lang: Lang;
  location: string;
}) {
  const ar = lang === "ar";
  return (
    <nav aria-label={ar ? "تابعنا على السوشيال ميديا" : "Follow us on social media"}>
      <ul className="flex items-center gap-2.5">
        {contact.instagram_url ? (
          <li>
            <a
              className={iconClass}
              href={contact.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={
                ar
                  ? `إنستجرام Trio Vibe ${contact.instagram_handle}`
                  : `Trio Vibe on Instagram ${contact.instagram_handle}`
              }
              onClick={() => trackEvent("social_click", { network: "instagram", location })}
            >
              <Instagram aria-hidden className="size-5" />
            </a>
          </li>
        ) : null}
        <li>
          <a
            className={iconClass}
            href={FACEBOOK_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={ar ? "صفحة Trio Vibe على فيسبوك" : "Trio Vibe on Facebook"}
            onClick={() => trackEvent("social_click", { network: "facebook", location })}
          >
            <Facebook aria-hidden className="size-5" />
          </a>
        </li>
      </ul>
    </nav>
  );
}
