interface SpinnerProps {
  tone?: "public" | "admin";
  size?: "sm" | "md";
  className?: string;
  label?: string;
}

export function Spinner({
  tone = "public",
  size = "md",
  className,
  label,
}: SpinnerProps) {
  const sizeClass = size === "sm" ? "size-4 border" : "size-7 border";
  const toneClass =
    tone === "admin" ? "gallery-spinner-admin" : "gallery-spinner";

  return (
    <span
      className={`inline-flex items-center justify-center ${className ?? ""}`}
      role={label ? "status" : undefined}
      aria-live={label ? "polite" : undefined}
    >
      <span
        aria-hidden="true"
        className={`${toneClass} ${sizeClass} animate-spin rounded-full motion-reduce:animate-none`}
      />
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}
