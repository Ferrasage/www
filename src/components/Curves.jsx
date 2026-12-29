import { useEffect, useRef, useState } from "react";
import { CURVES } from "../data/exampleCurves";

const round = (n) => Number(n.toPrecision(3)).toLocaleString("en-US");
const scaled = (n, unit) => (n >= 1e6 ? `${round(n / 1e6)} M${unit}` : n >= 1e3 ? `${round(n / 1e3)} k${unit}` : `${round(n)} ${unit}`);
const hz = (n) => scaled(n, "Hz");

const KINDS = {
  impedance: { title: "Impedance over frequency", file: ".s2p, for your circuit simulator", x: hz, y: (n) => scaled(n, "Ω"), logX: true, logY: true },
  damping: { title: "Noise it blocks", file: ".s2p, for your circuit simulator", x: hz, y: (n) => `${round(n)} dB`, logX: true },
  current: { title: "Current waveform", file: ".txt, time and value", x: (n) => `${round(n)} µs`, y: (n) => `${round(n)} A` },
};
const HIGH = 150;
const EDGE = { left: 52, right: 14, top: 8, bottom: 22 };

/** Ticks at whole decades, or at 3 to 6 round values. */
function ticks([from, to], log) {
  if (log) {
    const all = Array.from({ length: 13 }, (_, i) => 10 ** (i - 3)).filter((v) => v >= from * 0.999 && v <= to * 1.001);
    return all.length > 5 ? all.filter((_, i) => i % 2 === 0) : all;
  }
  const step = [1, 2, 5, 10, 20, 50, 100].find((s) => (to - from) / s <= 5) ?? 100;
  return Array.from({ length: 12 }, (_, i) => (Math.ceil(from / step) + i) * step).filter((v) => v <= to);
}

function Curve({ kind, points }) {
  const { title, file, x, y, logX, logY } = KINDS[kind];
  const box = useRef(null);
  const [wide, setWide] = useState(480);
  const [at, setAt] = useState(null);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWide(Math.max(240, entry.contentRect.width)));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
  const [low, high] = [Math.min(...ys), Math.max(...ys)];
  const xRange = [xs[0], xs.at(-1)];
  const yRange = logY ? [low * 0.8, high * 1.6] : [Math.min(0, low * 1.15), high * 1.15];
  const place = (v, [from, to], log, a, b) => a + ((log ? Math.log(v / from) / Math.log(to / from) : (v - from) / (to - from)) * (b - a));
  const px = (v) => place(v, xRange, logX, EDGE.left, wide - EDGE.right);
  const py = (v) => place(v, yRange, logY, HIGH - EDGE.bottom, EDGE.top);
  const top = ys.indexOf(high);
  const shown = points[at ?? top];

  const follow = (event) => {
    const mouse = event.clientX - event.currentTarget.getBoundingClientRect().left;
    setAt(xs.reduce((best, v, i) => (Math.abs(px(v) - mouse) < Math.abs(px(xs[best]) - mouse) ? i : best), 0));
  };

  return (
    <figure className="min-w-0">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-semibold text-section-heading">{title}</span>
        <span className="text-sm tabular-nums text-section-text">{at === null ? "Highest: " : ""}{y(shown[1])} at {x(shown[0])}</span>
      </figcaption>
      <div ref={box} className="mt-2">
        <svg
          width={wide}
          height={HIGH}
          role="img"
          aria-label={`${title}, from ${x(xRange[0])} to ${x(xRange[1])}. Highest: ${y(high)} at ${x(xs[top])}.`}
          className="block max-w-full touch-pan-y"
          onPointerMove={follow}
          onPointerDown={follow}
          onPointerLeave={() => setAt(null)}
        >
          <g fontSize="12" fill="var(--section-muted)">
            {ticks(yRange, logY).map((v) => (
              <g key={v}>
                <path d={`M${EDGE.left} ${py(v)}H${wide - EDGE.right}`} stroke={v === 0 ? "var(--section-divider)" : "var(--section-border)"} />
                <text x={EDGE.left - 8} y={py(v) + 4} textAnchor="end">{y(v)}</text>
              </g>
            ))}
            {ticks(xRange, logX).map((v) => <text key={v} x={px(v)} y={HIGH - 4} textAnchor="middle">{x(v)}</text>)}
          </g>
          <path d={`M${points.map(([a, b]) => `${px(a).toFixed(1)} ${py(b).toFixed(1)}`).join("L")}`} fill="none" stroke="var(--section-accent)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {at !== null && <path d={`M${px(shown[0])} ${EDGE.top}V${HIGH - EDGE.bottom}`} stroke="var(--section-muted)" strokeOpacity="0.6" />}
          <circle cx={px(shown[0])} cy={py(shown[1])} r="4.5" fill="var(--section-accent)" stroke="var(--section-bg)" strokeWidth="2" />
        </svg>
      </div>
      <p className="mt-1 text-sm text-section-muted">{file}</p>
    </figure>
  );
}

/** The curves among the files of the chosen example: what a circuit simulator takes. */
export function Curves({ part }) {
  return (
    <div data-id="projects-app-curves" className="mt-8 border-t border-section-border pt-6 lg:mt-6">
      <h3 className="text-lg font-bold text-section-heading">Curves in your files</h3>
      <p className="text-sm text-section-muted">{part.ask.join(", ")}. Calculated in a real run. Choose another part under Describe it.</p>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-8 md:grid-cols-2">
        {Object.entries(CURVES[part.id]).map(([kind, points]) => <Curve key={part.id + kind} kind={kind} points={points} />)}
      </div>
    </div>
  );
}
