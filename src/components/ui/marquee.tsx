export function Marquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-border py-5" aria-label={items.join(", ")}>
      <div className="marquee-track flex gap-10">
        {doubled.map((item, index) => (
          <span key={`${item}-${index}`} className="flex shrink-0 items-center gap-10 text-xs uppercase tracking-[0.15em] text-muted-foreground" aria-hidden={index >= items.length}>
            {item}<span className="size-1 rounded-full bg-primary" />
          </span>
        ))}
      </div>
    </div>
  );
}
