/** A row of buttons, of which one is chosen. */
export function Choice({ label, options, value, onPick, className = "" }) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap ${options.length > 3 ? "gap-0" : "gap-1"} ${className}`}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onPick(option.id)}
          className={`min-h-9 cursor-pointer rounded-full border border-transparent ${options.length > 3 ? "px-1.5 text-[13px]" : "px-3 text-sm lg:px-1.5 xl:px-3"} font-medium text-section-muted transition-colors hover:text-section-heading focus-visible:outline-2 focus-visible:outline-section-accent aria-pressed:border-section-accent aria-pressed:bg-section-surface aria-pressed:text-section-heading`}
        >
          {option.name}
        </button>
      ))}
    </div>
  );
}
