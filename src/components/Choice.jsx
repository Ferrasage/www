/** A row of buttons, of which one is chosen. */
export function Choice({ label, options, value, onPick, className = "" }) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap gap-0.5 ${className}`}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onPick(option.id)}
          className={`min-h-7 cursor-pointer pointer-coarse:min-h-9 rounded-full border border-transparent px-2 text-xs font-medium text-section-muted transition-colors hover:text-section-heading focus-visible:outline-2 focus-visible:outline-section-accent aria-pressed:border-section-accent aria-pressed:bg-section-surface aria-pressed:text-section-heading`}
        >
          {option.name}
        </button>
      ))}
    </div>
  );
}
