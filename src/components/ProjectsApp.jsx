import { APP_URL, PROJECTS_ID } from "../data/app";
import { COMPANY } from "../data/company";
import { AgentPill, PoweredByCli } from "./AgentPill";
import { Section } from "./Section";

const SETTLED = ["800 V", "400 A peak", "8–12 kHz", "DC link"];

const PARTS = [
  { name: "EMC filters", note: "In the online app", online: true },
  { name: "Power inductors", note: "Buck, boost, PFC" },
  { name: "Transformers", note: "PSFB, DAB, LLC, CLLC, isolated boost, active-clamp forward" },
  { name: "Common-mode chokes", note: "Wound on a ring" },
];

const FILES = [
  { name: "3D CAD", kind: "STEP", icon: "M12 3 4 7.5v9L12 21l8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" },
  { name: "Field and heat maps", kind: "2D and 3D", icon: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 11.5v1" },
  { name: "Circuit models", kind: "SPICE, S-parameters", icon: "M2 12h4l2-6 4 12 4-12 2 6h4" },
  { name: "FEMM model", kind: "Check our numbers yourself", icon: "M4 5h16v14H4zM4 12h16M12 5v14" },
  { name: "Handoff", agent: "For your AI agent", icon: "M5 12h13m-5-5 5 5-5 5" },
];

const ITERATIONS = [
  { name: "Iteration 1", change: "Your first inputs" },
  { name: "Iteration 2", change: "One input changed" },
  { name: "Iteration 3", change: "The one you build" },
];

const C = 180; // centre of the drawing
const INNER = 74;
const OUTER = 136;

// Points at an angle (degrees, 0 = right) on a circle.
const at = (r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)].map((n) => n.toFixed(1)).join(" ");
};
const ring = (r) => `M${at(r, 0)}A${r} ${r} 0 1 1 ${at(r, 180)}A${r} ${r} 0 1 1 ${at(r, 0)}Z`;

// Two windings, as in a common-mode choke.
const TURNS = [-1, 1].flatMap((side) =>
  Array.from({ length: 9 }, (_, i) => (side < 0 ? 180 : 0) + (i - 4) * 13),
);

/** One choke, drawn on the left as it is sized and on the right as it is simulated. */
function Choke() {
  return (
    <svg
      viewBox="18 14 324 326"
      role="img"
      aria-label="A ring-shaped choke with two windings. The left half is a dimensioned drawing, the right half a map of the magnetic field."
      className="mx-auto h-auto w-full max-w-[19rem] lg:max-w-[23rem]"
    >
      <defs>
        {/* In a ring core the field falls with 1/r: strongest at the inside. */}
        <radialGradient id="choke-field" gradientUnits="userSpaceOnUse" cx={C} cy={C} r={OUTER}>
          <stop offset={INNER / OUTER} stopColor="#e8553d" />
          <stop offset="0.66" stopColor="#f0b541" />
          <stop offset="0.78" stopColor="#7fc97a" />
          <stop offset="0.9" stopColor="#3f8fc4" />
          <stop offset="1" stopColor="#2f4f9e" />
        </radialGradient>
        <clipPath id="choke-left">
          <rect width={C} height="360" />
        </clipPath>
        <clipPath id="choke-right">
          <rect x={C} width={C} height="360" />
        </clipPath>
      </defs>

      {/* Sized: a drawing */}
      <g clipPath="url(#choke-left)" fill="none" stroke="var(--section-eyebrow)">
        <path d={ring(OUTER) + ring(INNER)} fill="var(--section-surface)" fillRule="evenodd" strokeWidth="1.5" />
        <circle cx={C} cy={C} r={(INNER + OUTER) / 2} strokeWidth="1" strokeDasharray="10 4 2 4" opacity="0.6" />
        {TURNS.filter((deg) => Math.abs(deg - 180) < 90).map((deg) => (
          <g key={deg}>
            <path d={`M${at(INNER - 9, deg)}L${at(OUTER + 9, deg)}`} strokeWidth="13" strokeLinecap="round" />
            <path d={`M${at(INNER - 9, deg)}L${at(OUTER + 9, deg)}`} stroke="var(--section-bg)" strokeWidth="10.5" strokeLinecap="round" />
          </g>
        ))}
      </g>

      {/* Simulated: the field */}
      <g clipPath="url(#choke-right)" fill="none">
        <path d={ring(OUTER) + ring(INNER)} fill="url(#choke-field)" fillRule="evenodd" />
        {[84, 96, 109, 123].map((r) => (
          <circle key={r} cx={C} cy={C} r={r} stroke="#fff" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="12 8" className="animate-flux" />
        ))}
        {TURNS.filter((deg) => Math.abs(deg) < 90).map((deg) => (
          <g key={deg} strokeLinecap="round">
            <path d={`M${at(INNER - 9, deg)}L${at(OUTER + 9, deg)}`} stroke="#5f3418" strokeWidth="13" />
            <path d={`M${at(INNER - 9, deg)}L${at(OUTER + 9, deg)}`} stroke="#d18a55" strokeWidth="9.5" />
            <path d={`M${at(INNER - 7, deg - 1)}L${at(OUTER + 7, deg - 1)}`} stroke="#f3c79c" strokeWidth="2" />
          </g>
        ))}
      </g>

      <path d={`M${C} 22V338`} stroke="var(--section-accent)" strokeWidth="1.5" />
      <g fill="var(--section-text)" fontSize="14" fontWeight="600">
        <text x={C - 12} y="32" textAnchor="end">Sized</text>
        <text x={C + 12} y="32">Simulated</text>
      </g>
    </svg>
  );
}

function Step({ title, note, children }) {
  return (
    <li className="min-w-0">
      <h3 className="text-lg font-bold text-section-heading">{title}</h3>
      <p className="text-sm text-section-muted">{note}</p>
      <div className="mt-3">{children}</div>
    </li>
  );
}

/** The way into Ferrasage Projects, for people who can open the app or got the link ferrasage.com/#projects-app: what goes in, what happens, what comes out, and how to go on from there. */
export function ProjectsApp({ variant }) {
  return (
    <Section
      variant={variant}
      padding="sm"
      id={PROJECTS_ID}
      data-id="projects-app"
      aria-labelledby="projects-app-title"
      className="relative scroll-mt-20 overflow-hidden border-b border-section-border"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 55% at 50% 68%, color-mix(in srgb, var(--section-accent) 20%, transparent), transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <p
            data-id="projects-app-alpha"
            className="mb-3 inline-flex rounded-full border border-section-accent px-3 py-1 text-sm font-semibold text-section-heading"
          >
            Closed alpha
          </p>
          <h2
            id="projects-app-title"
            className="text-balance text-3xl font-bold leading-tight text-section-heading md:text-4xl"
          >
            From one sentence to a simulated magnetic component
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-pretty text-section-text">
            Describe what you need. Get up to three sized options, simulated in 3D. Change what does not fit, run it again, and take the files to build it.
          </p>
          <a
            href={`${APP_URL}/?page=new`}
            target="_blank"
            rel="noopener noreferrer"
            data-id="projects-app-cta"
            className="mt-5 inline-flex min-h-12 items-center gap-3 rounded-full bg-section-accent py-1.5 pl-1.5 pr-6 font-semibold text-section-bg transition-[background-color,box-shadow] duration-300 hover:bg-section-accent-hover hover:shadow-[0_0_32px_4px_color-mix(in_srgb,var(--section-accent)_45%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-section-accent"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-section-bg">
              <img src="/logo-dark.svg" alt="" className="size-8" />
            </span>
            <span>
              Open <span className="font-bold">FERRASAGE</span> Projects
            </span>
          </a>
          <p className="mt-3 text-pretty text-sm text-section-muted">
            Only for invited users at the moment. No access yet?{" "}
            <a
              href={`mailto:${COMPANY.email}?subject=${encodeURIComponent("Ferrasage Projects: closed alpha")}`}
              data-id="projects-app-ask"
              className="font-semibold text-section-heading underline underline-offset-4 hover:text-section-accent"
            >
              Ask for an invitation
            </a>
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2 lg:mt-6 lg:items-center lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)]">
          <Step title="Describe it" note="In your words, or from your agent.">
            <p className="rounded-2xl rounded-bl-sm border border-section-border bg-section-surface px-4 py-2.5 text-section-heading">
              DC-link filter, 800 V, 400 A peak, <span className="whitespace-nowrap">8–12 kHz</span>
            </p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Inputs it understood">
              {SETTLED.map((value) => (
                <li key={value} className="inline-flex items-center gap-1.5 rounded-full border border-section-accent px-2.5 py-0.5 text-sm text-section-text">
                  <span aria-hidden="true" className="text-section-accent">✓</span>
                  {value}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-section-muted">It asks for what is missing. Nothing runs until you approve.</p>
          </Step>

          <li className="min-w-0 md:order-first md:col-span-2 lg:order-none lg:col-span-1">
            <h3 className="sr-only">It is sized and simulated</h3>
            <Choke />
          </li>

          <Step title="Build it" note="Compare the options, choose one, take the files.">
            <ul className="divide-y divide-section-border border-y border-section-border">
              {FILES.map((file) => (
                <li key={file.name} className="flex items-center gap-3 py-2">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0 fill-none stroke-section-accent stroke-[1.6]" strokeLinecap="round" strokeLinejoin="round">
                    <path d={file.icon} />
                  </svg>
                  <span className="min-w-0">
                    <span className="block font-semibold text-section-heading">{file.name}</span>
                    {file.agent ? (
                      <>
                        <AgentPill className="mt-1.5">{file.agent}</AgentPill>
                        <PoweredByCli className="mt-1.5 pl-1" />
                      </>
                    ) : (
                      <span className="block text-sm text-section-muted">{file.kind}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Step>
        </ol>

        <div data-id="projects-app-parts" className="mt-8 border-t border-section-border pt-6 lg:mt-6">
          <h3 className="text-lg font-bold text-section-heading">What it designs</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {PARTS.map((part) => (
              <li key={part.name} className={`rounded-xl border px-4 py-2.5 ${part.online ? "border-section-accent bg-section-surface" : "border-section-border"}`}>
                <span className="block font-semibold text-section-heading">{part.name}</span>
                <span className="block text-sm text-section-muted">{part.note}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-section-muted">Inductors, transformers and ring chokes are in preview and not in the online app yet.</p>
        </div>

        <div
          data-id="projects-app-iterate"
          className="mt-8 grid grid-cols-[minmax(0,1fr)] items-center gap-5 border-t border-section-border pt-6 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-10"
        >
          <div>
            <h3 className="text-lg font-bold text-section-heading">Iterate until it fits</h3>
            <p className="mt-1 text-pretty text-sm text-section-muted">
              Change an input yourself, or let your agent propose one. You approve each new run, and every iteration stays in the project.
            </p>
          </div>
          <ol className="flex flex-col gap-2 sm:flex-row sm:items-center" aria-label="An example with three iterations">
            {ITERATIONS.map((step, i) => {
              const last = i === ITERATIONS.length - 1;
              return (
                <li key={step.name} className="flex min-w-0 flex-col gap-2 sm:flex-1 sm:flex-row sm:items-center">
                  <span className={`min-w-0 flex-1 rounded-xl border px-4 py-2.5 ${last ? "border-section-accent bg-section-surface" : "border-section-border"}`}>
                    <span className="block font-semibold text-section-heading">{step.name}</span>
                    <span className="block text-sm text-section-muted">{step.change}</span>
                  </span>
                  {!last && (
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0 rotate-90 self-center fill-none stroke-section-accent stroke-[1.6] sm:rotate-0" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h13m-5-5 5 5-5 5" />
                    </svg>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </Section>
  );
}
