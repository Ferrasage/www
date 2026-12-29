import { useId } from "react";

// One ring choke in a see-through housing, drawn from its geometry. An illustration, not a design.
// x: right, y: away from the viewer, z: up. The camera only tilts; the part and its housing turn by TURN.
const TILT = 37;
const TURN = -28;
const INNER = 74;
const OUTER = 136;
const HIGH = 58;
const LONG = 178; // half the length of the housing
const WIDE = 162; // half its width
const FLOOR = -16;
const LID = HIGH + 28;

const rad = (deg) => (deg * Math.PI) / 180;
const path = (points, open) => `M${points.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}${open ? "" : "Z"}`;

// Two windings, as in a common-mode choke.
const TURNS = [0, 180].flatMap((side) => Array.from({ length: 9 }, (_, i) => side + (i - 4) * 13));

function outline(l, w, r) {
  return [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([sx, sy, from]) =>
    Array.from({ length: 13 }, (_, i) => {
      const a = rad(from + i * 7.5);
      return { x: sx * (l - r) + r * Math.cos(a), y: sy * (w - r) + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) };
    }),
  );
}

const LOOKS = {
  drawing: { core: "var(--section-surface)", wall: "var(--section-surface)", line: "var(--section-eyebrow)", top: "var(--section-bg)", side: "var(--section-bg)", edge: "var(--section-eyebrow)" },
  field: { wall: "#2b4684", inside: "#b5402e", top: "#d18a55", side: "#a9683b", edge: "#5f3418", shine: "#f3c79c" },
};

function Ring({ look, at, id }) {
  const c = LOOKS[look];
  const arc = (r, z, from, to) => Array.from({ length: 49 }, (_, i) => {
    const a = rad(from + ((to - from) * i) / 48);
    return at(r * Math.cos(a), r * Math.sin(a), z);
  });
  const half = (from, to) => path([...arc(OUTER, HIGH, from, to), ...arc(INNER, HIGH, to, from)]);
  const core = look === "field" ? `url(#${id}-field)` : c.core;

  const winding = (deg) => {
    const a = rad(deg + TURN);
    const point = (r, s, z) => at(r * Math.cos(a) - s * Math.sin(a), r * Math.sin(a) + s * Math.cos(a), z);
    const face = (...corners) => path(corners.map((p) => point(...p)));
    const [i, o, s, low, up] = [INNER - 8, OUTER + 8, 5, -5, HIGH + 6];
    const skin = { stroke: c.edge, strokeWidth: 1.5, strokeLinejoin: "round" };
    return (
      <g key={deg}>
        {Math.sin(a) < 0 && <path d={face([o, -s, up], [o, s, up], [o, s, low], [o, -s, low])} fill={c.side} {...skin} />}
        {Math.sin(a) > 0 && <path d={face([i, -s * 0.8, up], [i, s * 0.8, up], [i, s * 0.8, low], [i, -s * 0.8, low])} fill={c.side} {...skin} />}
        <path d={face([i, -s, up], [o, -s, up], [o, s, up], [i, s, up])} fill={c.top} {...skin} />
        {c.shine && <path d={path([point(i + 4, 1.5, up), point(o - 4, 1.5, up)], true)} fill="none" stroke={c.shine} strokeWidth="1.8" strokeLinecap="round" />}
      </g>
    );
  };
  const depth = (deg) => Math.sin(rad(deg + TURN));
  const order = [...TURNS].sort((a, b) => depth(b) - depth(a));

  return (
    <g>
      <path d={path([...arc(OUTER, HIGH, 180, 360), ...arc(OUTER, 0, 360, 180)])} fill={c.wall} stroke={c.line} />
      <path d={path([...arc(INNER, HIGH, 0, 180), ...arc(INNER, 0, 180, 0)])} fill={c.inside ?? c.wall} stroke={c.line} />
      <path d={half(-2, 182)} fill={core} />
      {order.filter((deg) => depth(deg) > 0).map(winding)}
      <path d={half(180, 360)} fill={core} />
      {c.line && [INNER, OUTER].map((r) => <path key={r} d={path(arc(r, HIGH, 0, 360))} fill="none" stroke={c.line} />)}
      {look === "field" && [84, 96, 109, 123].map((r) => (
        <path key={r} d={path(arc(r, HIGH, 0, 360))} fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.2" strokeDasharray="12 8" className="animate-flux" />
      ))}
      {/* The turns at the back again, where the field lines crossed them. */}
      {look === "field" && order.filter((deg) => depth(deg) > 0).map(winding)}
      {order.filter((deg) => depth(deg) <= 0).map(winding)}
    </g>
  );
}

/** Drawn on the left as it is sized, on the right as it is simulated. */
export function HousedChoke({ className = "" }) {
  const id = useId().replace(/:/g, "");
  const [sin, cos] = [Math.sin(rad(TILT)), Math.cos(rad(TILT))];
  const at = (x, y, z) => [x, -(y * sin + z * cos)];
  const [ct, st] = [Math.cos(rad(TURN)), Math.sin(rad(TURN))];
  const spin = (x, y) => [x * ct - y * st, x * st + y * ct];
  const on = (x, y, z) => at(...spin(x, y), z); // from the housing's own axes

  const walls = outline(LONG, WIDE, 30).map((p) => ({ ...p, front: spin(p.nx, p.ny)[1] < 0 }));
  const start = walls.findIndex((p, i) => p.front && !walls[(i + walls.length - 1) % walls.length].front);
  const round = [...walls.slice(start), ...walls.slice(0, start)];
  const front = round.filter((p) => p.front);
  const back = round.filter((p) => !p.front);
  const line = (points, z) => points.map((p) => on(p.x, p.y, z));
  const sheet = (points) => path([...line(points, LID), ...line(points, FLOOR).reverse()]);
  const glass = "var(--section-eyebrow)";
  const disc = (x, y, z, r) => {
    const [cx, cy] = on(x, y, z);
    return { cx, cy, rx: r, ry: r * sin };
  };

  const ends = [-1, 1].flatMap((x) => [-1, 1].map((y) => ({ x, y })));
  const near = ({ x, y }) => spin(x * LONG, y * 70)[1] < 0;
  const metal = (x) => LOOKS[x < 0 ? "drawing" : "field"]; // drawn like the half they belong to
  const terminal = ({ x, y }) => {
    const { top, edge } = metal(x);
    const corner = (dx, dy) => on(x * (LONG + dx), y * 70 + dy, HIGH / 2);
    return (
      <g key={`${x}${y}`}>
        <path d={path([corner(-10, -9), corner(24, -9), corner(24, 9), corner(-10, 9)])} fill={top} stroke={edge} strokeWidth="1.5" strokeLinejoin="round" />
        <ellipse {...disc(x * (LONG + 13), y * 70, HIGH / 2, 4.5)} fill="var(--section-bg)" stroke={edge} />
      </g>
    );
  };
  const lead = ({ x, y }) => {
    const { top, edge } = metal(x);
    const a = rad(52);
    const from = on(x * (OUTER + 6) * Math.cos(a), y * (OUTER + 6) * Math.sin(a), HIGH / 2);
    const via = on(x * (LONG - 40), y * 112, HIGH / 2);
    const to = on(x * (LONG - 8), y * 70, HIGH / 2);
    const d = `M${from.join(" ")}Q${via.join(" ")} ${to.join(" ")}`;
    return (
      <g key={`${x}${y}`} fill="none" strokeLinecap="round">
        <path d={d} stroke={edge} strokeWidth="8" />
        <path d={d} stroke={top} strokeWidth="5.5" />
      </g>
    );
  };
  const foot = ({ x, y }) => {
    const [cx, cy] = [x * (LONG + 12), y * (WIDE - 32)];
    const points = Array.from({ length: 13 }, (_, i) => rad(-90 + i * 15)).map((a) => on(cx + x * 13 * Math.cos(a), cy + 13 * Math.sin(a), FLOOR));
    return (
      <g key={`${x}${y}`} stroke={glass} strokeOpacity="0.7">
        <path d={path([on(x * LONG, cy - 13, FLOOR), ...points, on(x * LONG, cy + 13, FLOOR)])} fill={glass} fillOpacity="0.14" />
        <ellipse {...disc(cx, cy, FLOOR, 5)} fill="var(--section-bg)" />
      </g>
    );
  };

  // A soft reflection: a slanted band over the lid.
  const shine = [[-LONG + 34, WIDE], [-LONG + 100, WIDE], [LONG - 110, -WIDE], [LONG - 176, -WIDE]];
  const shape = { left: { x: -400 }, right: { x: 0 } };

  return (
    <svg
      viewBox="-250 -252 500 402"
      role="img"
      aria-label="Illustration: a ring-shaped choke with two windings in a see-through housing. The left half is a drawing, the right half a map of the magnetic field."
      className={className}
    >
      <defs>
        {/* In a ring core the field falls with 1/r: strongest at the inside. */}
        <radialGradient id={`${id}-field`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={OUTER} gradientTransform={`translate(0 ${-HIGH * cos}) scale(1 ${sin})`}>
          <stop offset={INNER / OUTER} stopColor="#e8553d" />
          <stop offset="0.66" stopColor="#f0b541" />
          <stop offset="0.78" stopColor="#7fc97a" />
          <stop offset="0.9" stopColor="#3f8fc4" />
          <stop offset="1" stopColor="#2f4f9e" />
        </radialGradient>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={glass} stopOpacity="0.2" />
          <stop offset="1" stopColor={glass} stopOpacity="0.05" />
        </linearGradient>
        {Object.entries(shape).map(([side, rect]) => (
          <clipPath key={side} id={`${id}-${side}`}><rect y="-400" width="400" height="800" {...rect} /></clipPath>
        ))}
        <clipPath id={`${id}-lid`}><path d={path(line(walls, LID))} /></clipPath>
      </defs>

      <g>
          {ends.map(foot)}
          <path d={path(line(walls, FLOOR))} fill={glass} fillOpacity="0.1" stroke={glass} strokeOpacity="0.35" />
          <path d={sheet(back)} fill={glass} fillOpacity="0.05" />
          {ends.filter((e) => !near(e)).map(terminal)}
          {ends.filter((e) => !near(e)).map(lead)}
      </g>

      {[["left", "drawing"], ["right", "field"]].map(([side, look]) => (
        <g key={side} clipPath={`url(#${id}-${side})`}><Ring look={look} at={at} id={id} /></g>
      ))}

      <g>
          {ends.filter(near).map(lead)}
          <path d={sheet(front)} fill={`url(#${id}-wall)`} />
          {[front[0], front.at(-1)].map((p, i) => (
            <path key={i} d={path([on(p.x, p.y, LID), on(p.x, p.y, FLOOR)], true)} stroke={glass} strokeOpacity="0.8" strokeWidth="1.5" />
          ))}
          <path d={path(line(front, FLOOR), true)} fill="none" stroke={glass} strokeOpacity="0.8" strokeWidth="1.5" />
          <path d={path(line(walls, LID))} fill={glass} fillOpacity="0.06" stroke={glass} strokeWidth="1.75" />
          <path d={path(line(outline(LONG - 7, WIDE - 7, 24), LID))} fill="none" stroke={glass} strokeOpacity="0.4" />
          <g clipPath={`url(#${id}-lid)`}>
            <path d={path(shine.map(([x, y]) => on(x, y, LID)))} fill="#fff" fillOpacity="0.055" />
          </g>
          {ends.map(({ x, y }) => (
            <ellipse key={`${x}${y}`} {...disc(x * (LONG - 23), y * (WIDE - 23), LID, 6)} fill="var(--section-surface)" stroke={glass} strokeOpacity="0.8" />
          ))}
          {ends.filter(near).map(terminal)}
      </g>

      <path d="M0 -246V146" stroke="var(--section-accent)" strokeWidth="1.5" />
      <g fill="var(--section-text)" fontSize="17" fontWeight="600">
        <text x="-14" y="-232" textAnchor="end">Sized</text>
        <text x="14" y="-232">Simulated</text>
      </g>
    </svg>
  );
}
