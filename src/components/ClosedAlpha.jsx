/** Who can use it at the moment. Any other prop (data-id, …) goes to the label. */
export function ClosedAlpha({ className = "", ...props }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-section-muted ${className}`}>
      <span
        className="inline-flex rounded-full border border-section-accent bg-section-surface px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-section-heading"
        {...props}
      >
        Closed alpha
      </span>
      Only for invited users at the moment
    </p>
  );
}
