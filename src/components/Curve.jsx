import { Fragment, useEffect, useRef, useState } from "react";

const round = (n) => Number(n.toPrecision(3)).toLocaleString("en-US");
const scaled = (n, unit) => (n >= 1e6 ? `${round(n / 1e6)} M${unit}` : n >= 1e3 ? `${round(n / 1e3)} k${unit}` : `${round(n)} ${unit}`);
const hz = (n) => scaled(n, "Hz");

const KINDS = {
  impedance: { title: "Impedance over frequency", x: hz, y: (n) => scaled(n, "Ω"), logX: true, logY: true },
  damping: { title: "Noise it blocks", x: hz, y: (n) => `${round(n)} dB`, logX: true, start: 1e6 },
  current: { title: "Current waveform", x: (n) => `${round(n)} µs`, y: (n) => `${round(n)} A` },
};
const LINES = [{ stroke: "var(--section-accent)" }, { stroke: "var(--section-text)", strokeDasharray: "5 4" }];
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

/** One curve, in the same space as the picture of the part. */
export function Curve({ id, names, points }) {
  const { title, x, y, logX, logY, start } = KINDS[id];
  const box = useRef(null);
  const [[wide, tall], setSize] = useState([440, 270]);
  const [at, setAt] = useState(null);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setSize([entry.contentRect.width, entry.contentRect.height]));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  const xs = points.map((p) => p[0]);
  const all = points.flatMap((p) => p.slice(1));
  const [low, high] = [Math.min(...all), Math.max(...all)];
  const xRange = [xs[0], xs.at(-1)];
  const room = (high - low) * 0.12;
  const yRange = logY ? [low * 0.8, high * 1.6] : [low >= 0 && low < high / 2 ? 0 : low - room, high + room];
  const place = (v, [from, to], log, a, b) => a + ((log ? Math.log(v / from) / Math.log(to / from) : (v - from) / (to - from)) * (b - a));
  const px = (v) => place(v, xRange, logX, EDGE.left, wide - EDGE.right);
  const py = (v) => place(v, yRange, logY, tall - EDGE.bottom, EDGE.top);
  const near = (v) => xs.reduce((best, one, n) => (Math.abs(px(one) - px(v)) < Math.abs(px(xs[best]) - px(v)) ? n : best), 0);
  // What it reads before anyone points at it: the highest point, but for noise a usual frequency, because its peak is a narrow resonance.
  const top = start ? near(start) : points.reduce((best, p, n) => (p[1] > points[best][1] ? n : best), 0);
  const shown = points[at ?? top];

  const follow = (event) => {
    const mouse = event.clientX - event.currentTarget.getBoundingClientRect().left;
    setAt(xs.reduce((best, v, i) => (Math.abs(px(v) - mouse) < Math.abs(px(xs[best]) - mouse) ? i : best), 0));
  };

  return (
    <figure data-id="projects-app-curve" className="flex aspect-[500/402] w-full min-w-0 flex-col">
      <figcaption>
        <span className="flex items-baseline justify-between gap-x-3">
          <span className="text-sm font-semibold text-section-heading">{title}</span>
          <span className="whitespace-nowrap text-xs tabular-nums text-section-muted">at {x(shown[0])}</span>
        </span>
        {/* A row each, and always room for two: the chart below must not move when the values change. */}
        <span className="mt-0.5 grid h-8 auto-rows-[1rem] grid-cols-[max-content_1fr] gap-x-2 text-xs leading-4 tabular-nums text-section-text">
          {names.map((name, n) => (
            <Fragment key={name}>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <svg width="16" height="4" aria-hidden="true"><path d="M0 2H16" {...LINES[n]} strokeWidth="2" /></svg>
              {name}
              </span>
              <span className="whitespace-nowrap font-semibold">{y(shown[n + 1])}</span>
            </Fragment>
          ))}
        </span>
      </figcaption>
      <div ref={box} className="relative mt-2 min-h-0 flex-1">
        <svg
          width={wide}
          height={tall}
          role="img"
          aria-label={`${title}, from ${x(xRange[0])} to ${x(xRange[1])}. At ${x(xs[top])}: ${names.map((name, n) => `${name} ${y(points[top][n + 1])}`).join(", ")}.`}
          className="absolute inset-0 touch-pan-y"
          onPointerMove={follow}
          onPointerDown={follow}
          onPointerLeave={() => setAt(null)}
        >
          <g fontSize="11" fill="var(--section-muted)">
            {ticks(yRange, logY).map((v) => (
              <g key={v}>
                <path d={`M${EDGE.left} ${py(v)}H${wide - EDGE.right}`} stroke={v === 0 ? "var(--section-divider)" : "var(--section-border)"} />
                <text x={EDGE.left - 8} y={py(v) + 4} textAnchor="end">{y(v)}</text>
              </g>
            ))}
            {ticks(xRange, logX).map((v) => <text key={v} x={px(v)} y={tall - 4} textAnchor="middle">{x(v)}</text>)}
          </g>
          {names.map((name, n) => (
            <path key={name} d={`M${points.map((p) => `${px(p[0]).toFixed(1)} ${py(p[n + 1]).toFixed(1)}`).join("L")}`} fill="none" {...LINES[n]} strokeWidth="2" strokeLinejoin="round" />
          )).reverse()}
          {at !== null && <path d={`M${px(shown[0])} ${EDGE.top}V${tall - EDGE.bottom}`} stroke="var(--section-muted)" strokeOpacity="0.6" />}
          {names.map((name, n) => <circle key={name} cx={px(shown[0])} cy={py(shown[n + 1])} r="4.5" fill={LINES[n].stroke} stroke="var(--section-bg)" strokeWidth="2" />)}
        </svg>
      </div>
    </figure>
  );
}
