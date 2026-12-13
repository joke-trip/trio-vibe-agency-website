export function Marquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-border py-4" aria-label={items.join(", ")}>
      <div className="marquee-track flex gap-6 sm:gap-10">
        {doubled.map((item, index) => (
          <span key={`${item}-${index}`} className="flex shrink-0 items-center gap-6 text-xs uppercase ltr:tracking-[0.15em] sm:gap-10 text-muted-foreground" aria-hidden={index >= items.length}>
            {item}<span className="size-1 rounded-full bg-primary" />
          </span>
        ))}
      </div>
    </div>
  );
}
