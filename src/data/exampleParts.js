// The examples in the Projects section; it opens with the first. Each sentence is one that Ferrasage was given, and the shape is one of the options it gave: the drawing only simplifies it.
// heat: where the 3D simulation is warm, from the inside of the core to its outside, and for the copper (top, side).
export const PARTS = [
  {
    id: "transformer",
    name: "Transformer",
    ask: ["DAB transformer", "800 V to 400 V", "11 kW", "100 kHz"],
    alt: "an E-shaped core with two windings, one above the other",
    house: { long: 162, wide: 118, lid: 120 },
    heat: { core: ["#f0a541", "#e3bd4e", "#9fc969"], copper: ["#f08a4a", "#d8492f"] },
  },
  {
    id: "inductor",
    name: "Inductor",
    ask: ["Buck inductor", "350 V to 24 V", "1 kW", "150 kHz"],
    alt: "a ring-shaped inductor with one winding of thick wire",
    house: { long: 178, wide: 162, lid: 86 },
    heat: { core: ["#f0b541", "#b9c65c", "#7fc97a"], copper: ["#f08a4a", "#d8492f"] },
  },
  {
    id: "choke",
    name: "Ring choke",
    ask: ["Common-mode choke", "525 V", "30 A", "4 mH", "100 kHz"],
    alt: "a ring-shaped choke with two windings",
    house: { long: 178, wide: 162, lid: 86 },
    heat: { core: ["#f0b541", "#b9c65c", "#7fc97a"], copper: ["#f08a4a", "#d8492f"] },
  },
  {
    id: "filter",
    name: "EMC filter",
    ask: ["DC-link filter", "800 V", "400 A peak", "10–100 kHz"],
    alt: "an oval core with two straight copper bars through it",
    house: { long: 166, wide: 112, lid: 92 },
    heat: { core: ["#d8402f", "#e8703a", "#f0a541"], copper: ["#ee8a45", "#d9552f"] },
  },
];

// What the simulated side shows.
export const VIEWS = [
  { id: "field", name: "Field" },
  { id: "current", name: "Current" },
  { id: "losses", name: "Loss density" },
  { id: "heat", name: "Heat" },
];
