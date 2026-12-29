import { Section } from "./Section";

const ITERATIONS = [
  { name: "Iteration 1", change: "Your first inputs" },
  { name: "Iteration 2", change: "One input changed" },
  { name: "Iteration 3", change: "The one you build and verify" },
  { name: "RTM", change: "Released to manufacturing" },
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
        <ol
          className="flex flex-col gap-2 sm:flex-row sm:items-stretch"
          aria-label="An example with three iterations, up to release to manufacturing (RTM)"
        >
          {ITERATIONS.map((step, i) => {
            const last = i === ITERATIONS.length - 1;
            return (
              <li
                key={step.name}
                className="flex min-w-0 flex-col gap-2 sm:flex-1 sm:flex-row sm:items-center"
              >
                <span
                  className={`min-w-0 flex-1 self-stretch rounded-xl border px-4 py-2.5 ${last ? "border-section-accent bg-section-surface" : "border-section-border"}`}
                >
                  <span className="block font-semibold text-section-heading">
                    {step.name}
                  </span>
                  <span className="block text-sm text-section-muted">
                    {step.change}
                  </span>
                </span>
                {!last && (
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="size-5 shrink-0 rotate-90 self-center fill-none stroke-section-accent stroke-[1.6] sm:rotate-0"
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
      </div>
    </Section>
  );
}
