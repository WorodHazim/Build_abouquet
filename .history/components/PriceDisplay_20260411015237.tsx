type PriceDisplayProps = {
  amount: number;
  className?: string;
  layout?: "vertical" | "horizontal";
};

export function PriceDisplay({
  amount,
  className = "",
  layout = "vertical",
}: PriceDisplayProps) {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits:  ,
  }).format(amount);

  const flex =
    layout === "horizontal"
      ? "flex-row items-center justify-between gap-3"
      : "flex-col items-end gap-0.5";

  return (
    <div className={`flex w-full ${flex} ${className}`} aria-live="polite">
      <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--color-muted)]">
        Total
      </span>
      <span className="font-serif text-2xl font-medium tracking-tight text-[var(--color-ink)] tabular-nums sm:text-3xl">
        {formatted}
      </span>
    </div>
  );
}
