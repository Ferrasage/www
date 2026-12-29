import { useId, useState } from "react";
import { CURVES } from "../data/exampleCurves";
import { VIEWS } from "../data/exampleParts";
import { Choice } from "./Choice";
import { Curve } from "./Curve";
import { PartDrawing } from "./PartDrawing";

const LEFT = -250;
const ACROSS = 500;
const MODES = [
  { id: "fields", name: "Model and fields" },
  { id: "curves", name: "Curves" },
];
const CURVE_NAMES = { impedance: "Impedance", current: "Waveform", damping: "Noise" };
const NOTES = {
  impedance: "Calculated in a real run. In your files: curves and .s2p",
  damping: "Calculated in a real run. In your files: curves and .s2p",
  current: "As a real run used it. In your files: time and value, .txt",
};
const KEYS = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, Home: -100, End: 100 };

const Note = ({ children }) => <p className="mt-2 border-l-2 border-section-accent/60 pl-2 text-[11px] leading-4 text-section-muted">{children}</p>;

/** An example part, as a picture or as its curves. The picture shows it in its housing: left of the line as it is sized, right of it as it is simulated. The line starts in the middle and follows the pointer, a finger or the arrow keys. */
export function HousedPart({ part, view, onView, className = "" }) {
  const id = useId().replace(/:/g, "");
  const [mode, setMode] = useState("fields");
  const [second, setSecond] = useState(false); // of its two curves
  const curves = Object.entries(CURVES[part.id]).map(([name, curve]) => ({ id: name, name: CURVE_NAMES[name], ...curve }));
  const curve = curves[second ? 1 : 0];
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
      <Choice label="Show the part as" options={MODES} value={mode} onPick={setMode} className="mx-auto mb-3 w-fit rounded-full border border-section-border p-0.5" />
      {mode === "curves" ? (
        <>
          <Curve key={part.id + curve.id} {...curve} />
          <Note>{NOTES[curve.id]}</Note>
          <Choice label="Curve" options={curves} value={curve.id} onPick={(picked) => setSecond(picked === curves[1].id)} className="mt-2 justify-center" />
        </>
      ) : (
        <>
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
          <Note>Illustration. A real run shows the fields in 2D and 3D.</Note>
          <Choice label="What the simulated side shows" options={VIEWS} value={view} onPick={onView} className="mt-2 justify-center" />
        </>
      )}
    </div>
  );
}
