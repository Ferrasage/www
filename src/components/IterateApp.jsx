import { Section } from "./Section";

// What helps in each stage: only what exists today.
const STAGES = [
  {
    name: "First inputs",
    features: ["Spec with your agent", "Known designs"],
  },
  {
    name: "Hill-climbing",
    features: ["Sizing in seconds", "2D and 3D simulation", "Autofix"],
  },
  {
    name: "Build and verify",
    features: ["CAD and circuit models", "Your acceptance test"],
  },
  {
    name: "RTM",
    title: "Release to manufacturing",
    features: ["Design review in Git", "Plan of what is open"],
  },
];

const KITS = [
  { short: "SDK", long: "Software Development Kit" },
  { short: "HDK", long: "Hardware Development Kit" },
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
        {/* On a phone everything joins into one card. From sm on, the stages stand side by side on the platform. */}
        <div
          data-id="iterate-app-platform"
          className="overflow-hidden rounded-2xl border border-section-border sm:overflow-visible sm:rounded-none sm:border-0"
        >
          <ol
            className="divide-y divide-section-border sm:grid sm:grid-cols-4 sm:gap-x-7 sm:divide-y-0"
            aria-label="The stages of a design, up to release to manufacturing (RTM), and what helps in each"
          >
            {STAGES.map((stage, i) => {
              const last = i === STAGES.length - 1;
              return (
                <li
                  key={stage.name}
                  className="relative grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 px-4 py-3 sm:block sm:p-0"
                >
                  <span
                    title={stage.title}
                    className={`block font-semibold text-section-heading sm:rounded-xl sm:border sm:px-2 sm:py-2 sm:text-center sm:text-sm ${last ? "sm:border-section-accent sm:bg-section-surface" : "sm:border-section-border"}`}
                  >
                    {stage.name}
                  </span>
                  {!last && (
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="absolute -right-6 top-2.5 hidden size-5 fill-none stroke-section-accent stroke-[1.6] sm:block"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h13m-5-5 5 5-5 5" />
                    </svg>
                  )}
                  <ul className="space-y-1 text-sm text-section-muted sm:mt-3 sm:px-1 sm:text-center sm:text-xs">
                    {stage.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
          <p
            data-id="iterate-app-kits"
            className="flex flex-wrap items-baseline justify-center gap-x-3 border-t border-section-border px-4 py-2 text-sm text-section-muted sm:mt-5 sm:rounded-t-xl sm:border"
            style={{
              backgroundImage:
                "repeating-linear-gradient(135deg, transparent 0 10px, color-mix(in srgb, currentColor 10%, transparent) 10px 11px)",
            }}
          >
            {KITS.map((kit, i) => (
              <span key={kit.short} className="contents">
                {i > 0 && <span aria-hidden="true">/</span>}
                <span>
                  <abbr
                    title={kit.long}
                    className="font-semibold text-section-heading no-underline"
                  >
                    {kit.short}
                  </abbr>
                  <span className="hidden lg:inline"> {kit.long}</span>
                </span>
              </span>
            ))}
          </p>
          <p
            data-id="iterate-app-ferrasage"
            className="border-t border-section-accent bg-section-surface px-4 py-4 text-center sm:rounded-b-xl sm:border"
          >
            <strong className="block text-xl font-bold text-section-heading">
              Ferrasage
            </strong>
            <span className="text-sm text-section-muted">
              One platform for every stage
            </span>
          </p>
        </div>
      </div>
    </Section>
  );
}
