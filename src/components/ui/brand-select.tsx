import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export type BrandOption = { value: string; label: string; hint?: string };

// Fully custom brand dropdown — never the native <select> popup, which
// breaks the identity. Keyboard: arrows/enter/esc/home/end, type-ahead by
// first letter, focus returns to the trigger, 44px targets, RTL aware.
// On phones the list opens in flow (max-sm:static) instead of overlaying
// the next field's label — the fields stack vertically there, so an
// absolute list hid the following label while choosing. `inFlow` extends
// that to every width for layouts where the next row must stay visible
// while choosing (the pricing calculator's two-column grid: an absolute
// list covered the Scope/Timeline/Budget label and field below it). The
// default stays an overlay for triggers inside a row (contact country
// code beside the phone input), where in-flow would stretch the row.
export function BrandSelect({
  value,
  onChange,
  options,
  placeholder,
  label,
  labelId,
  name,
  className = "",
  inFlow = false,
}: {
  value: string;
  onChange: (value: string) => void;
  options: BrandOption[];
  placeholder: string;
  label: string;
  labelId?: string;
  name?: string;
  className?: string;
  inFlow?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  // Space/Enter handled in keydown must not also fire the button's native
  // click (space activates on keyup): that second toggle reopened the
  // list right after choosing, or closed it right after opening.
  const suppressClickRef = useRef(false);
  const listId = useId();
  const reduced = useReducedMotion();
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDoc, true);
    return () => document.removeEventListener("pointerdown", onDoc, true);
  }, [open]);

  // No scrollIntoView on open: at 360px it shifted the page under the
  // finger and the tap landed on the wrong row (selection appeared lost).
  const openList = () => {
    setActive(
      Math.max(
        0,
        options.findIndex((o) => o.value === value),
      ),
    );
    setOpen(true);
  };
  const choose = (option: BrandOption) => {
    onChange(option.value);
    setOpen(false);
    ref.current?.querySelector("button")?.focus();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") suppressClickRef.current = true;
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openList();
      return;
    }
    if (!open) return;
    if (e.key === "Tab") {
      setOpen(false);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(options.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (options[active]) choose(options[active]);
    } else if (e.key.length === 1) {
      const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
      if (hit >= 0) setActive(hit);
    }
  };

  return (
    <div
      ref={ref}
      data-brand-select
      data-open={open || undefined}
      className={`relative ${className}`}
    >
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        {...(labelId
          ? { "aria-labelledby": `${labelId} ${listId}-value` }
          : { "aria-label": selected ? `${label}: ${selected.label}` : label })}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => {
          if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
          }
          if (open) setOpen(false);
          else openList();
        }}
        onKeyDown={onKey}
        onKeyUp={(e) => {
          // The native click (if any) fires synchronously after keyup;
          // clear the guard on the next tick so a later mouse click is
          // never swallowed when keydown already prevented activation.
          if (e.key === "Enter" || e.key === " ") {
            window.setTimeout(() => {
              suppressClickRef.current = false;
            }, 0);
          }
        }}
        className={`flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border bg-black/55 px-4 py-3 text-start text-base shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] backdrop-blur-md transition-[border-color,box-shadow] duration-200 hover:shadow-[0_0_24px_-12px_oklch(72.3%_0.181_48.5/0.75)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${open ? "border-primary" : "border-border hover:border-primary/60"}`}
      >
        <span
          id={`${listId}-value`}
          className={`min-w-0 truncate ${selected ? "font-medium" : "text-muted-foreground"}`}
        >
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          aria-hidden
          className={`size-5 shrink-0 text-primary transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.ul
            id={listId}
            role="listbox"
            aria-label={label}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, pointerEvents: "none" as const }}
            transition={{ duration: reduced ? 0.01 : 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`mt-2 max-h-72 overflow-y-auto rounded-xl border border-primary/25 bg-[#171310] p-1.5 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.85)] ${inFlow ? "static w-full" : "absolute inset-x-0 top-full z-30 min-w-[16rem] max-w-[calc(100vw-2rem)] origin-top max-sm:static max-sm:min-w-0 max-sm:max-w-full"}`}
          >
            {options.map((option, i) => (
              <li
                key={option.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={option.value === value}
                onMouseEnter={() => setActive(i)}
                onPointerDown={(e) => {
                  e.preventDefault();
                  choose(option);
                }}
                onClick={() => choose(option)}
                className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-start text-base transition-colors duration-200 ${i === active ? "bg-primary/15 text-foreground" : "text-muted-foreground"} ${option.value === value ? "font-semibold text-primary" : ""}`}
              >
                <span>
                  {option.label}
                  {option.hint ? (
                    <span className="ms-2 text-sm text-muted-foreground">{option.hint}</span>
                  ) : null}
                </span>
                {option.value === value ? (
                  <Check aria-hidden className="size-5 shrink-0 text-primary" />
                ) : null}
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

// Real WhatsApp glyph (brand path), not a generic chat bubble.
export function WhatsAppIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}
