import { Section } from "./Section";

const STAGES = [
  { name: "First inputs" },
  { name: "Hill-climbing" },
  { name: "Build and measure" },
  { name: "RTM", title: "Release to manufacturing" },
];

const KITS = [
  {
    short: "SDK",
    long: "Software Development Kit",
    features:
      "CLI, agent skills, API for your own apps, GitHub Action for acceptance tests",
  },
  {
    short: "HDK",
    long: "Hardware Development Kit",
    features: "CAD, circuit models, lab measurements, BOM, test pack",
  },
];

/** How a design gets there, for single parts and products alike. Shown to the same people as ProjectsApp, below ProductsApp. The long text is folded behind "How it works". */
export function IterateApp({ variant }) {
  return (
    <Section
      variant={variant}
      padding="sm"
      data-id="iterate-app"
      aria-labelledby="iterate-app-title"
      className="border-b border-section-border"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-10">
        <div>
          <h2
            id="iterate-app-title"
            className="text-lg font-bold text-section-heading"
          >
            Iterate until it fits
          </h2>
          <details data-id="iterate-app-details" className="group mt-1">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-lg py-1 text-sm text-section-muted outline-none transition-colors hover:text-section-heading focus-visible:text-section-heading focus-visible:ring-2 focus-visible:ring-section-accent/60 [&::-webkit-details-marker]:hidden">
              How it works
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-4 fill-none stroke-current stroke-[1.6] transition-transform duration-300 group-open:rotate-180"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <div
              data-id="iterate-app-ail"
              className="mt-1 space-y-2 text-pretty text-sm text-section-muted"
            >
              <p>
                <strong className="font-semibold text-section-heading">
                  Agent in the Loop (AITL).
                </strong>{" "}
                Ferrasage is the agent. With the command, it sizes, compares and
                iterates by itself, and you move from carrying each step (HITL)
                to supervising the loop (HOTL). Without it, it prepares the
                inputs and a link, and you carry each step.
              </p>
              <p>
                Change an input yourself, or let your agent propose one. You
                approve each new run, and every iteration stays in the project.
              </p>
            </div>
          </details>
        </div>
        {/* The platform floats below the stages. On a phone the stages run downwards, from sm on from left to right. */}
        <div data-id="iterate-app-platform">
          <ol
            className="grid gap-7 sm:grid-cols-4"
            aria-label="The stages of a design, up to release to manufacturing (RTM)"
          >
            {STAGES.map((stage, i) => {
              const last = i === STAGES.length - 1;
              return (
                <li
                  key={stage.name}
                  className="relative text-center"
                >
                  <span
                    title={stage.title}
                    className={`block rounded-xl border px-2 py-2 text-sm font-semibold text-section-heading ${last ? "border-section-accent bg-section-surface" : "border-section-border"}`}
                  >
                    {stage.name}
                  </span>
                  {!last && (
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="absolute -bottom-6 left-1/2 size-5 -translate-x-1/2 rotate-90 fill-none stroke-section-accent stroke-[1.6] sm:-right-6 sm:bottom-auto sm:left-auto sm:top-2.5 sm:translate-x-0 sm:rotate-0"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h13m-5-5 5 5-5 5" />
                    </svg>
                  )}
                </li>
              );
            })}
          </ol>
          <div
            data-id="iterate-app-kits"
            className="mt-7 grid grid-cols-2 divide-x divide-section-border rounded-t-xl border border-section-border text-center text-sm text-section-muted sm:mt-5"
            style={{
              backgroundImage:
                "repeating-linear-gradient(135deg, transparent 0 10px, color-mix(in srgb, currentColor 10%, transparent) 10px 11px)",
            }}
          >
            {KITS.map((kit) => (
              <p key={kit.short} className="px-4 py-2.5">
                <strong className="font-semibold text-section-heading">
                  <span className="sm:hidden">{kit.short}</span>
                  <span className="hidden sm:inline">
                    {kit.long} ({kit.short})
                  </span>
                </strong>
                <span className="mt-1 block text-pretty text-xs">
                  {kit.features}
                </span>
              </p>
            ))}
          </div>
          <p
            data-id="iterate-app-ferrasage"
            className="flex items-center justify-center gap-1 rounded-b-xl border border-section-accent bg-section-surface px-4 py-2"
          >
            <img src="/logo-dark.svg" alt="" className="-my-1 size-9" />
            <strong className="text-xl font-bold text-section-heading">
              Ferrasage
            </strong>
          </p>
        </div>
      </div>
    </Section>
  );
}
