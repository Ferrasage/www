import { useId, useState } from "react";
import { PARTS, VIEWS } from "../data/exampleParts";
import { PartDrawing } from "./PartDrawing";

const LEFT = -250;
const ACROSS = 500;
const KEYS = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, Home: -100, End: 100 };

function Choice({ label, options, value, onPick }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onPick(option.id)}
          className="min-h-9 cursor-pointer rounded-full border border-transparent px-3 text-sm font-medium text-section-muted transition-colors hover:text-section-heading focus-visible:outline-2 focus-visible:outline-section-accent aria-pressed:border-section-accent aria-pressed:bg-section-surface aria-pressed:text-section-heading"
        >
          {option.name}
        </button>
      ))}
    </div>
  );
}

/** An example part: left of the line as it is sized, right of it as it is simulated. The line starts in the middle and follows the pointer, a finger or the arrow keys. */
export function HousedPart({ part, onPart, className = "" }) {
  const id = useId().replace(/:/g, "");
  const [view, setView] = useState(VIEWS[0].id);
  const [share, setShare] = useState(50); // of the width that is shown as sized, in percent
  const x = LEFT + (share / 100) * ACROSS;
  const put = (percent) => setShare(Math.round(Math.min(97, Math.max(3, percent)) * 10) / 10);
  const follow = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    put(((event.clientX - box.left) / box.width) * 100);
  };
  const press = (event) => {
    const step = KEYS[event.key];
    if (!step) return;
    event.preventDefault();
    put(share + step);
  };

  return (
    <div data-id="projects-app-part" className={className}>
      <svg
        viewBox={`${LEFT} -252 ${ACROSS} 402`}
        role="slider"
        tabIndex={0}
        aria-label={`Illustration of ${part.alt}, in a see-through housing: how much is shown as sized, and how much as simulated`}
        aria-valuemin={3}
        aria-valuemax={97}
        aria-valuenow={Math.round(share)}
        aria-valuetext={`${Math.round(share)}% sized, ${100 - Math.round(share)}% simulated`}
        onPointerDown={follow}
        onPointerMove={follow}
        onKeyDown={press}
        className="h-auto w-full cursor-ew-resize touch-pan-y select-none rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-section-accent"
      >
        <defs>
          <clipPath id={`${id}-left`}><rect x="-400" y="-400" width={400 + x} height="800" /></clipPath>
          <clipPath id={`${id}-right`}><rect x={x} y="-400" width={400 - x} height="800" /></clipPath>
        </defs>
        <PartDrawing id={id} part={part} view={view} />
        <g transform={`translate(${x} 0)`}>
          <path d="M0 -246V146" stroke="var(--section-accent)" strokeWidth="1.5" />
          <circle cy="132" r="13" fill="var(--section-bg)" stroke="var(--section-accent)" strokeWidth="1.5" />
          <path d="m-3 127-5 5 5 5M3 127l5 5-5 5" fill="none" stroke="var(--section-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* A name goes when there is no room left for it. */}
          <g fill="var(--section-text)" fontSize="17" fontWeight="600" className="*:transition-opacity">
            <text x="-14" y="-232" textAnchor="end" opacity={x < LEFT + 70 ? 0 : 1}>Sized</text>
            <text x="14" y="-232" opacity={x > LEFT + ACROSS - 115 ? 0 : 1}>Simulated</text>
          </g>
        </g>
      </svg>
      <div className="mt-1 space-y-1">
        <Choice label="Part" options={PARTS} value={part.id} onPick={onPart} />
        <Choice label="What the simulated side shows" options={VIEWS} value={view} onPick={setView} />
      </div>
    </div>
  );
}
