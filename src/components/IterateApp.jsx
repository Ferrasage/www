import { Section } from "./Section";

const ITERATIONS = [
  { name: "Iteration 1", change: "Your first inputs" },
  { name: "Iteration 2", change: "One input changed" },
  { name: "Iteration 3", change: "The one you build" },
  { name: "RTM", change: "Released to manufacturing" },
];

/** How a design gets there, for single parts and products alike. Shown to the same people as ProjectsApp, below ProductsApp. */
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
          <h2 id="iterate-app-title" className="text-lg font-bold text-section-heading">Iterate until it fits</h2>
          <p className="mt-1 text-pretty text-sm text-section-muted">
            Change an input yourself, or let your agent propose one. You approve each new run, and every iteration stays in the project.
          </p>
          <p data-id="iterate-app-ail" className="mt-3 text-pretty text-sm text-section-muted">
            <strong className="font-semibold text-section-heading">Agent in the Loop (AITL).</strong>{" "}
            Hardware-in-the-loop tests a controller against a simulated plant before anything is built. Ferrasage is the agent in the loop. With
            the Ferrasage command, it works from the spec to the simulation: it proposes a change, its engine sizes it and the 2D and 3D
            solvers say what the physics does, and it corrects its proposal until the checks pass or says why it cannot. The critic is a
            deterministic engine, not another AI model. With the command, it is a progression from HITL, where you carry each step, to
            AITL with you on the loop (HOTL): the approval on the page stays, and you step in when something is missing or fails. Every
            number comes from a solver, never from the agent.
          </p>
        </div>
        <ol className="flex flex-col gap-2 sm:flex-row sm:items-stretch" aria-label="An example with three iterations, up to release to manufacturing (RTM)">
          {ITERATIONS.map((step, i) => {
            const last = i === ITERATIONS.length - 1;
            return (
              <li key={step.name} className="flex min-w-0 flex-col gap-2 sm:flex-1 sm:flex-row sm:items-center">
                <span className={`min-w-0 flex-1 self-stretch rounded-xl border px-4 py-2.5 ${last ? "border-section-accent bg-section-surface" : "border-section-border"}`}>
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
    </Section>
  );
}
