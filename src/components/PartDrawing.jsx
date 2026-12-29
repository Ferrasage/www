import { memo } from "react";

// The example parts in a see-through housing, drawn from their geometry. Illustrations, not designs.
// x: right, y: away from the viewer, z: up. The camera only tilts; the part and its housing turn by TURN.
const TILT = 37;
const TURN = -28;
const FLOOR = -16;

const rad = (deg) => (deg * Math.PI) / 180;
const [SIN, COS] = [Math.sin(rad(TILT)), Math.cos(rad(TILT))];
const [CT, ST] = [Math.cos(rad(TURN)), Math.sin(rad(TURN))];
const at = (x, y, z) => [x, -(y * SIN + z * COS)];
const spin = (x, y) => [x * CT - y * ST, x * ST + y * CT];
const on = (x, y, z) => at(...spin(x, y), z); // from the housing's own axes
const path = (points, open) => `M${points.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}${open ? "" : "Z"}`;
const line = (points, z) => points.map((p) => on(p.x, p.y, z));
const sheet = (points, top, bottom) => path([...line(points, top), ...line(points, bottom).reverse()]);
const disc = (x, y, z, r) => {
  const [cx, cy] = on(x, y, z);
  return { cx, cy, rx: r, ry: r * SIN };
};

/** A rectangle with round corners, from above: all of it, and the runs that face the viewer and face away. */
function outline(l, w, r) {
  const all = [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([sx, sy, from]) =>
    Array.from({ length: 13 }, (_, i) => {
      const a = rad(from + i * 7.5);
      return { x: sx * (l - r) + r * Math.cos(a), y: sy * (w - r) + r * Math.sin(a), front: spin(Math.cos(a), Math.sin(a))[1] < 0 };
    }),
  );
  const start = all.findIndex((p, i) => p.front && !all[(i + all.length - 1) % all.length].front);
  const round = [...all.slice(start), ...all.slice(0, start)];
  const [front, back] = [round.filter((p) => p.front), round.filter((p) => !p.front)];
  // Each run goes on to the first point of the other, so that no gap is left between them.
  return { all, front: [...front, back[0]], back: [...back, front[0]] };
}

const COPPER = { top: "#d18a55", side: "#a9683b", edge: "#5f3418", shine: "#f3c79c" };
const IRON = { stops: ["#59657a", "#59657a"], inside: "#3a4558", outside: "#3a4558", line: "#7f8ca3", insert: "#2b3444" };
const FIELD = ["#e8553d", "#f0b541", "#7fc97a", "#3f8fc4", "#2f4f9e"];

function look(view, part) {
  if (view === "field") return { ...COPPER, stops: FIELD, inside: "#b5402e", outside: "#2b4684", insert: "#c9a13f", flux: true };
  if (view === "current") return { ...IRON, top: "#f0b541", side: "#e0563a", edge: "#6b2416", shine: "#ffe9b0" };
  if (view === "losses") {
    // Bright where the most power is lost: in the core of the filter, in the copper of the others.
    const inCore = part.id === "filter";
    const core = inCore ? ["#ffd27a", "#f0743e", "#b03a72"] : ["#a8437f", "#6d3a83", "#43306e"];
    const copper = inCore ? ["#9a3f80", "#6d3a83"] : ["#ffd27a", "#f0743e"];
    return { stops: core, inside: core[0], outside: core[2], insert: "#43306e", top: copper[0], side: copper[1], edge: "#2c1f4d", shine: inCore ? "#c46a9c" : "#fff0c9" };
  }
  if (view === "heat") {
    const { core, copper } = part.heat;
    return { stops: core, inside: core[0], outside: core.at(-1), insert: "#3f8fc4", top: copper[0], side: copper[1], edge: "#6b2416", shine: "#ffd0a0" };
  }
  const [paper, ink] = ["var(--section-bg)", "var(--section-eyebrow)"];
  return { core: "var(--section-surface)", inside: "var(--section-surface)", outside: "var(--section-surface)", insert: "var(--section-surface)", line: ink, top: paper, side: paper, edge: ink };
}

/** The colour at `t` (0 to 1) between the stops. */
function mix(stops, t) {
  const place = Math.min(0.9999, Math.max(0, t)) * (stops.length - 1);
  const [a, b] = [stops[Math.floor(place)], stops[Math.floor(place) + 1]].map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * (place % 1))).join(" ")})`;
}
const FLUX = { fill: "none", stroke: "#fff", strokeOpacity: 0.5, strokeWidth: 1.2, strokeDasharray: "12 8", className: "animate-flux" };
const skin = (c) => ({ stroke: c.edge, strokeWidth: 1.5, strokeLinejoin: "round" });

// ── Common-mode choke: a ring with two windings of ten turns ──
const [INNER, OUTER, HIGH] = [74, 136, 58];
const TURNS = [0, 180].flatMap((side) => Array.from({ length: 10 }, (_, i) => side + (i - 4.5) * 13));
// An inductor: one winding of 16 turns, open at the front.
const ONE_WINDING = Array.from({ length: 16 }, (_, i) => 90 + (i - 7.5) * 20);

function Ring({ c, id, turns = TURNS, thick = 5, inside = 0.8 }) {
  const arc = (r, z, from, to) => Array.from({ length: 49 }, (_, i) => {
    const a = rad(from + ((to - from) * i) / 48);
    return at(r * Math.cos(a), r * Math.sin(a), z);
  });
  const half = (from, to) => path([...arc(OUTER, HIGH, from, to), ...arc(INNER, HIGH, to, from)]);
  const core = c.core ?? `url(#${id}-ring)`;
  const depth = (deg) => Math.sin(rad(deg + TURN)); // above 0: on the far side
  const order = [...turns].sort((a, b) => depth(b) - depth(a));
  // The wire of a turn is a flat bar over the core, and a leg on either side of it.
  const [low, up, wire] = [-5, HIGH + 6, 6];
  const faces = (deg) => {
    const a = rad(deg + TURN);
    const point = (r, s, z) => at(r * Math.cos(a) - s * Math.sin(a), r * Math.sin(a) + s * Math.cos(a), z);
    return { point, face: (...corners) => path(corners.map((p) => point(...p))), seen: Math.cos(a) > 0 ? -1 : 1 }; // the side that faces the viewer
  };
  const leg = (deg, r0, r1, wide, shown) => {
    const { face, seen } = faces(deg);
    const r = shown === "in" ? r0 : r1;
    return (
      <g key={`leg ${deg}`} fill={c.side} {...skin(c)}>
        <path d={face([r0, seen * wide, up], [r1, seen * wide, up], [r1, seen * wide, low], [r0, seen * wide, low])} />
        {shown && <path d={face([r, -wide, up], [r, wide, up], [r, wide, low], [r, -wide, low])} />}
      </g>
    );
  };
  const outer = (deg) => leg(deg, OUTER + 2, OUTER + 2 + wire, thick, depth(deg) < 0 && "out");
  const inner = (deg) => leg(deg, INNER - 2 - wire, INNER - 2, thick * inside, depth(deg) > 0 && "in");
  const bar = (deg) => {
    const { point, face, seen } = faces(deg);
    const [i, o, n] = [INNER - 2 - wire, OUTER + 2 + wire, thick * inside];
    return (
      <g key={deg}>
        <path d={face([i, seen * n, up], [o, seen * thick, up], [o, seen * thick, HIGH], [i, seen * n, HIGH])} fill={c.side} {...skin(c)} />
        <path d={face([i, -n, up], [o, -thick, up], [o, thick, up], [i, n, up])} fill={c.top} {...skin(c)} />
        {c.shine && <path d={path([point(i + 4, 0, up), point(o - 4, 0, up)], true)} fill="none" stroke={c.shine} strokeWidth="1.8" strokeLinecap="round" />}
      </g>
    );
  };
  const top = (from) => (
    <>
      <path d={half(from, 360)} fill={core} />
      {c.line && [INNER, OUTER].map((r) => <path key={r} d={path(arc(r, HIGH, from, 360), true)} fill="none" stroke={c.line} />)}
      {c.flux && [84, 96, 109, 123].map((r) => <path key={r} d={path(arc(r, HIGH, from, 360), true)} {...FLUX} />)}
    </>
  );

  return (
    <g>
      {order.filter((deg) => depth(deg) >= 0).map(outer)}
      <path d={path([...arc(INNER, HIGH, 0, 180), ...arc(INNER, 0, 180, 0)])} fill={c.inside} stroke={c.line} />
      {top(0)}
      {order.map(inner)}
      {/* The near half comes after the legs in the hole: it hides their lower ends. */}
      <path d={path([...arc(OUTER, HIGH, 180, 360), ...arc(OUTER, 0, 360, 180)])} fill={c.outside} stroke={c.line} />
      {top(180)}
      {order.map((deg) => <g key={deg}>{depth(deg) < 0 && outer(deg)}{bar(deg)}</g>)}
    </g>
  );
}

// ── DC-link filter: an oval core, two straight bars through it, and a block between them ──
const TALL = 66;
const oval = (t) => outline(84 + 50 * t, 28 + 50 * t, 22 + 48 * t);
const BANDS = 14;

/** A box in the housing's own axes. Seen are its top, its front (-y) and its right side (+x). */
function Box({ x, y, z, top, side, right = side, ...line }) {
  const [[x0, x1], [y0, y1], [z0, z1]] = [x, y, z];
  return (
    <g strokeLinejoin="round" {...line}>
      <path d={path([on(x0, y0, z1), on(x1, y0, z1), on(x1, y0, z0), on(x0, y0, z0)])} fill={side} />
      <path d={path([on(x1, y0, z1), on(x1, y1, z1), on(x1, y1, z0), on(x1, y0, z0)])} fill={right} />
      <path d={path([on(x0, y0, z1), on(x1, y0, z1), on(x1, y1, z1), on(x0, y1, z1)])} fill={top} />
    </g>
  );
}
const Bars = ({ c, z }) => [-34, 34].map((x) => <Box key={x} x={[x - 17, x + 17]} y={[-13, 13]} z={z} top={c.top} side={c.side} {...skin(c)} />);

function Oval({ c, lid }) {
  const [inner, outer] = [oval(0), oval(1)];
  const half = (run) => (
    <g>
      {c.core
        ? <path d={path([...line(outer[run], TALL), ...line(inner[run], TALL).reverse()])} fill={c.core} />
        : Array.from({ length: BANDS }, (_, i) => {
          const colour = mix(c.stops, (i + 0.5) / BANDS);
          return <path key={i} d={path([...line(oval((i + 1) / BANDS)[run], TALL), ...line(oval(i / BANDS)[run], TALL).reverse()])} fill={colour} stroke={colour} strokeWidth="0.6" />;
        })}
      {c.line && [inner, outer].map((o, i) => <path key={i} d={path(line(o[run], TALL), true)} fill="none" stroke={c.line} />)}
      {c.flux && [0.2, 0.5, 0.8].map((t) => <path key={t} d={path(line(oval(t)[run], TALL), true)} {...FLUX} />)}
    </g>
  );
  return (
    <g>
      <path d={sheet(inner.back, TALL, 0)} fill={c.inside} stroke={c.line} />
      {half("back")}
      <Box x={[-52, -18]} y={[-13, 13]} z={[-6, lid]} top={c.top} side={c.side} {...skin(c)} />
      <Box x={[-12, 12]} y={[-24, 24]} z={[6, TALL - 6]} top={c.insert} side={c.insert} stroke={c.line ?? c.edge} strokeOpacity="0.7" />
      <Box x={[18, 52]} y={[-13, 13]} z={[-6, lid]} top={c.top} side={c.side} {...skin(c)} />
      <path d={sheet(outer.front, TALL, 0)} fill={c.outside} stroke={c.line} />
      {half("front")}
    </g>
  );
}

// ── Transformer: two E-shaped halves, with two windings around the middle leg ──
const [E_LONG, E_LEG, E_DEEP, E_HIGH, E_YOKE] = [126, 92, 50, 104, 22];
const COILS = [{ from: 25, to: 51, turns: 8 }, { from: 55, to: 79, turns: 4 }];

function ECore({ c, id }) {
  const core = { top: c.core ?? `url(#${id}-e)`, side: c.core ?? `url(#${id}-e)`, stroke: c.line ?? "#1b2436", strokeOpacity: c.line ? 1 : 0.45 };
  const leg = ([a, b]) => (
    <g>
      <Box x={[a, b]} y={[-E_DEEP, E_DEEP]} z={[E_YOKE, E_HIGH - E_YOKE]} {...core} />
      {/* where the two halves meet */}
      <path d={path([on(a, -E_DEEP, E_HIGH / 2), on(b, -E_DEEP, E_HIGH / 2), on(b, E_DEEP, E_HIGH / 2)], true)} fill="none" stroke={core.stroke} />
    </g>
  );
  const wrap = outline(82, 86, 40);
  const flange = outline(86, 91, 43);
  return (
    <g>
      <Box x={[-E_LONG, E_LONG]} y={[-E_DEEP, E_DEEP]} z={[0, E_YOKE]} {...core} />
      {leg([-E_LONG, -E_LEG])}
      {COILS.map(({ from, to, turns }, n) => {
        const step = (to - from) / turns;
        return (
          <g key={from}>
            {n > 0 && <path d={sheet(flange.front, from - 1, from - 3)} fill="var(--section-surface-2)" stroke="var(--section-eyebrow)" />}
            {n > 0 && <path d={path(line(flange.all, from - 1))} fill="var(--section-surface-2)" stroke="var(--section-eyebrow)" />}
            {Array.from({ length: turns }, (_, i) => (
              <g key={i}>
                <path d={sheet(wrap.front, from + (i + 1) * step, from + i * step)} fill={c.side} {...skin(c)} strokeWidth={step < 4 ? 0.9 : 1.4} />
                {c.shine && <path d={path(line(wrap.front, from + (i + 0.62) * step), true)} fill="none" stroke={c.top} strokeWidth={step * 0.34} />}
              </g>
            ))}
            <path d={path(line(wrap.all, to))} fill={c.top} {...skin(c)} />
          </g>
        );
      })}
      {leg([E_LEG, E_LONG])}
      <Box x={[-E_LONG, E_LONG]} y={[-E_DEEP, E_DEEP]} z={[E_HIGH - E_YOKE, E_HIGH]} {...core} />
      {c.flux && [-28, 0, 28].map((y) => (
        <g key={y}>
          <path d={path([on(0, y, E_HIGH), on(E_LONG, y, E_HIGH), on(E_LONG, y, 0)], true)} {...FLUX} />
          <path d={path([on(0, y, E_HIGH), on(-E_LONG, y, E_HIGH)], true)} {...FLUX} />
        </g>
      ))}
    </g>
  );
}

// ── The see-through case: what is behind the parts, and what is before them ──
const glass = "var(--section-eyebrow)";
const CaseDefs = ({ id, walls, lid }) => (
  <>
    <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={glass} stopOpacity="0.2" />
      <stop offset="1" stopColor={glass} stopOpacity="0.05" />
    </linearGradient>
    <clipPath id={`${id}-lid`}><path d={path(line(walls.all, lid))} /></clipPath>
  </>
);
const CaseBack = ({ walls, lid }) => (
  <>
    <path d={path(line(walls.all, FLOOR))} fill={glass} fillOpacity="0.1" stroke={glass} strokeOpacity="0.35" />
    <path d={sheet(walls.back, lid, FLOOR)} fill={glass} fillOpacity="0.05" />
  </>
);
function CaseFront({ id, walls, long, wide, lid }) {
  // A soft reflection: a slanted band over the lid.
  const shine = [[-long + 34, wide], [-long + 100, wide], [long - 110, -wide], [long - 176, -wide]];
  return (
    <>
      <path d={sheet(walls.front, lid, FLOOR)} fill={`url(#${id}-wall)`} />
      {[walls.front[0], walls.front.at(-1)].map((p, i) => (
        <path key={i} d={path([on(p.x, p.y, lid), on(p.x, p.y, FLOOR)], true)} stroke={glass} strokeOpacity="0.8" strokeWidth="1.5" />
      ))}
      <path d={path(line(walls.front, FLOOR), true)} fill="none" stroke={glass} strokeOpacity="0.8" strokeWidth="1.5" />
      <path d={path(line(walls.all, lid))} fill={glass} fillOpacity="0.06" stroke={glass} strokeWidth="1.75" />
      <path d={path(line(outline(long - 7, wide - 7, 24).all, lid))} fill="none" stroke={glass} strokeOpacity="0.4" />
      <g clipPath={`url(#${id}-lid)`}>
        <path d={path(shine.map(([x, y]) => on(x, y, lid)))} fill="#fff" fillOpacity="0.055" />
      </g>
    </>
  );
}

/** `part` twice, as a drawing and as `view` shows it. The clip paths `ID-left` and `ID-right` say how much of each is seen. */
export const PartDrawing = memo(function PartDrawing({ id, part, view }) {
  const { long, wide, lid } = part.house;
  const e = part.id === "transformer";
  const inductor = part.id === "inductor";
  const seen = look(view, part);
  const both = (draw) => [["left", look("drawing", part)], ["right", seen]].map(([side, c]) => (
    <g key={side} clipPath={`url(#${id}-${side})`}>{draw(c)}</g>
  ));

  const walls = outline(long, wide, 30);
  const corners = [-1, 1].flatMap((x) => [-1, 1].map((y) => ({ x, y })));
  const apart = e ? 58 : 70; // the terminals from the middle
  // The bars of the filter are their own terminals.
  const ends = part.id === "filter" ? [] : inductor ? corners.filter(({ y }) => y < 0) : corners;
  const near = ({ x, y }) => spin(x * long, y * apart)[1] < 0;
  const middle = e ? 42 : HIGH / 2;

  // A ring terminal: a flat neck out through the wall, and a ring for the bolt.
  const terminal = (c) => ({ x, y }) => {
    const [out, r, hole, neck] = [24, 14, 7.5, 7];
    const place = (dx, dy, z) => on(x * (long + dx), y * apart + dy, z);
    const round = (radius, from, to, z) => Array.from({ length: 37 }, (_, i) => {
      const a = rad(from + ((to - from) * i) / 36);
      return place(out + radius * Math.cos(a), radius * Math.sin(a), z);
    });
    const open = 180 - (Math.asin(neck / r) * 180) / Math.PI; // where the neck meets the ring
    const plate = (z) => path([place(-10, -neck, z), ...round(r, -open, open, z), place(-10, neck, z)]) + path(round(hole, 0, 360, z));
    return (
      <g key={`${x}${y}`} fillRule="evenodd">
        <path d={plate(middle - 3.5)} fill={c.side} {...skin(c)} />
        <path d={plate(middle)} fill={c.top} {...skin(c)} />
      </g>
    );
  };
  const lead = (c) => ({ x, y }) => {
    const a = rad(inductor ? 60 : 58.5); // the last turn on the ring
    const from = e ? on(x * 62, y * 78, middle) : on(x * (OUTER + 6) * Math.cos(a), y * (OUTER + 6) * Math.sin(a), middle);
    const via = e ? on(x * (long - 42), y * 88, middle) : on(x * (long - 40), y * 112, middle);
    const d = `M${from.join(" ")}Q${via.join(" ")} ${on(x * (long - 8), y * apart, middle).join(" ")}`;
    return (
      <g key={`${x}${y}`} fill="none" strokeLinecap="round">
        <path d={d} stroke={c.edge} strokeWidth="8" />
        <path d={d} stroke={c.top} strokeWidth="5.5" />
      </g>
    );
  };
  const foot = ({ x, y }) => {
    const [cx, cy] = [x * (long + 12), y * (wide - 32)];
    const points = Array.from({ length: 13 }, (_, i) => rad(-90 + i * 15)).map((a) => on(cx + x * 13 * Math.cos(a), cy + 13 * Math.sin(a), FLOOR));
    return (
      <g key={`${x}${y}`} stroke={glass} strokeOpacity="0.7">
        <path d={path([on(x * long, cy - 13, FLOOR), ...points, on(x * long, cy + 13, FLOOR)])} fill={glass} fillOpacity="0.14" />
        <ellipse {...disc(cx, cy, FLOOR, 5)} fill="var(--section-bg)" />
      </g>
    );
  };
  // A lead goes over or behind the part by where it joins the winding, not by where its terminal is.
  const inFront = ({ y }) => y < 0;
  const stops = seen.stops ?? [];

  return (
    <>
      <defs>
        {/* In a ring core the field falls with 1/r: strongest at the inside. */}
        <radialGradient id={`${id}-ring`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={OUTER} gradientTransform={`translate(0 ${-HIGH * COS}) scale(1 ${SIN})`}>
          {stops.map((colour, i) => <stop key={i} offset={INNER / OUTER + (1 - INNER / OUTER) * (i / (stops.length - 1)) ** 0.85} stopColor={colour} />)}
        </radialGradient>
        <radialGradient id={`${id}-e`} gradientUnits="userSpaceOnUse" cx="0" cy={-E_HIGH * COS * 0.6} r="150">
          {stops.slice(view === "field" ? 1 : 0, view === "field" ? 4 : undefined).map((colour, i, all) => <stop key={i} offset={0.15 + (0.85 * i) / (all.length - 1)} stopColor={colour} />)}
        </radialGradient>
        <CaseDefs id={id} walls={walls} lid={lid} />
      </defs>

      {corners.map(foot)}
      <CaseBack walls={walls} lid={lid} />

      {both((c) => (
        <>
          {ends.filter((end) => !near(end)).map(terminal(c))}
          {ends.filter((end) => !inFront(end)).map(lead(c))}
          {part.id === "choke" && <Ring c={c} id={id} />}
          {part.id === "filter" && <Oval c={c} lid={lid} />}
          {inductor && <Ring c={c} id={id} turns={ONE_WINDING} thick={8} inside={1} />}
          {e && <ECore c={c} id={id} />}
          {ends.filter(inFront).map(lead(c))}
        </>
      ))}

      <CaseFront id={id} walls={walls} long={long} wide={wide} lid={lid} />
      {both((c) => (
        <>
          {ends.filter(near).map(terminal(c))}
          {part.id === "filter" && <Bars c={c} z={[lid, lid + 24]} />}
          {/* A bolt hole in the end of each bar: this is where the cable or busbar goes. */}
          {part.id === "filter" && [-34, 34].map((x) => <ellipse key={x} {...disc(x, 0, lid + 24, 7)} fill="var(--section-bg)" stroke={c.edge} strokeWidth="1.5" />)}
        </>
      ))}
    </>
  );
});

// A power supply on its board, with only what Ferrasage Products shows today: our parts, plain blocks for what others make, a board, a case and names.
const UNIT = { long: 246, wide: 154, lid: 82 };
const BOARD = FLOOR + 10; // its upper side
const PLACES = [
  { name: "filter", x: -184, y: 84, scale: 0.38 },
  { name: "inductor 1", x: -46, y: 78, scale: 0.45 },
  { name: "inductor 2", x: -46, y: -72, scale: 0.45 },
  { name: "transformer", x: 102, y: -62, scale: 0.56 },
  { name: "filter capacitors", x: -182, y: -62, block: [66, 84, 38] },
  { name: "bulk capacitors", x: 80, y: 88, block: [88, 84, 70] },
  { name: "heatsink", x: 188, y: 84, block: [66, 100, 58] },
  { name: "control", x: 208, y: -70, block: [44, 112, 14] },
].sort((a, b) => spin(b.x, b.y)[1] - spin(a.x, a.y)[1]); // the far ones first
// A pointer goes from its name to one or more points on the parts. `ours`: Ferrasage designs it.
const NAMES = [
  { text: "Mains filter", ours: true, to: [[-184, 124, 20]], at: [-236, -186] },
  { text: "PFC inductors", ours: true, to: [[-46, 125, 24], [-46, -25, 24]], at: [-70, -226] },
  { text: "Transformer", ours: true, to: [[102, -80, 52]], at: [-40, 190] },
  { text: "Bulk capacitors", to: [[80, 100, 64]], at: [104, -210] },
  { text: "Heatsink", to: [[188, 100, 52]], at: [262, -160] },
  { text: "Filter capacitors", to: [[-190, -90, 32]], at: [-226, 130] },
  { text: "Control", to: [[208, -90, 8]], at: [262, 130] },
];
const PLAIN = { ...COPPER, top: "#d08850", side: "#a5632f", core: "#4a5160", inside: "#2c323e", outside: "#363c49", line: "#717b8d" };
const BLOCK = { top: "#7486a0", side: "#5b6b84", right: "#4a5870", stroke: "#93a4be", strokeWidth: 0.8 };
const turnsOf = (count, step, middle) => Array.from({ length: count }, (_, i) => middle + (i - (count - 1) / 2) * step);
const MANY = { one: turnsOf(27, 12, 90), two: [...turnsOf(14, 10, 0), ...turnsOf(14, 10, 180)] };

/** Several parts on one board in one case: a filter, two inductors and a transformer, with blocks for the other parts. */
export const ProductDrawing = memo(function ProductDrawing({ id }) {
  const { long, wide, lid } = UNIT;
  const walls = outline(long, wide, 26);
  const board = outline(long - 9, wide - 9, 18);
  return (
    <>
      <defs><CaseDefs id={id} walls={walls} lid={lid} /></defs>
      <CaseBack walls={walls} lid={lid} />
      <g stroke="#58a67a" strokeWidth="1">
        <path d={sheet(board.front, BOARD, BOARD - 6)} fill="#164d2e" />
        <path d={path(line(board.all, BOARD))} fill="#1f6b3f" />
      </g>
      {PLACES.map(({ name, x, y, scale, block }) => {
        if (block) {
          const [l, w, h] = block;
          return (
            <g key={name}>
              <path d={path([on(x - l / 2, y - w / 2, BOARD), on(x + l / 2 + 7, y - w / 2 - 7, BOARD), on(x + l / 2 + 7, y + w / 2 - 7, BOARD), on(x - l / 2, y + w / 2, BOARD)])} fill="#000" fillOpacity="0.22" />
              <Box x={[x - l / 2, x + l / 2]} y={[y - w / 2, y + w / 2]} z={[BOARD, BOARD + h]} {...BLOCK} />
            </g>
          );
        }
        const e = name === "transformer";
        return (
          <g key={name}>
            {!e && <ellipse {...disc(x + 4, y - 4, BOARD, (OUTER + 16) * scale)} fill="#000" fillOpacity="0.28" />}
            <g transform={`translate(${on(x, y, BOARD + (e ? 0 : 5 * scale)).join(" ")}) scale(${scale})`}>
              {e && <ECore c={PLAIN} id={id} />}
              {name === "filter" && <Ring c={PLAIN} id={id} turns={MANY.two} thick={8.5} inside={0.62} />}
              {name.startsWith("inductor") && <Ring c={PLAIN} id={id} turns={MANY.one} thick={10.5} inside={0.62} />}
            </g>
          </g>
        );
      })}
      <CaseFront id={id} walls={walls} long={long} wide={wide} lid={lid} />

      {NAMES.map(({ text, ours, to, at: [x, y] }) => {
        const colour = ours ? "var(--section-heading)" : "var(--section-muted)";
        const start = y < 0 ? y + 7 : y - 21; // under a name above the board, over one below it
        return (
          // On a phone only the names of our parts: the others would be too small to read.
          <g key={text} className={ours ? undefined : "max-sm:hidden"}>
            {to.map((point, i) => {
              const [px, py] = on(...point);
              return (
                <g key={i}>
                  <path d={path([[x, start], [px, py]], true)} stroke={colour} strokeWidth="1.2" />
                  <circle cx={px} cy={py} r="3.2" fill={colour} stroke="var(--section-bg)" strokeWidth="1" />
                </g>
              );
            })}
            <text x={x} y={y} textAnchor="middle" fill={colour} className={ours ? "text-[21px] font-semibold sm:text-[15px]" : "text-[14px] font-medium"}>{text}</text>
          </g>
        );
      })}
    </>
  );
});
