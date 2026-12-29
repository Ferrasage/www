import { Fragment, useState } from "react";
import { APP_URL, PROJECTS_ID } from "../data/app";
import { PARTS as EXAMPLES, VIEWS } from "../data/exampleParts";
import { AgentPill, PoweredByCli } from "./AgentPill";
import { Choice } from "./Choice";
import { HousedPart } from "./HousedPart";
import { Section } from "./Section";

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
  { name: "RTM", change: "Released to manufacturing" },
];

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
  const [example, setExample] = useState(EXAMPLES[0].id);
  const [view, setView] = useState(VIEWS[0].id);
  const part = EXAMPLES.find((one) => one.id === example);
  const [kind, ...settled] = part.ask;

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
          <h2
            id="projects-app-title"
            className="text-balance text-3xl font-bold leading-tight text-section-heading md:text-4xl"
          >
            From one sentence to a simulated magnetic component
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-pretty text-section-text">
            Describe what you need. Get up to three sized options, simulated in 2D and 3D. Change what does not fit, run it again, and take the files to build it.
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
          <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-sm text-section-muted">
            <span
              data-id="projects-app-alpha"
              className="inline-flex rounded-full border border-section-accent bg-section-surface px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-section-heading"
            >
              Closed alpha
            </span>
            Only for invited users at the moment
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2 lg:mt-6 lg:items-center lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)]">
          <Step title="Describe it" note="In your words, or from your agent.">
            <p className="rounded-2xl rounded-bl-sm border border-section-border bg-section-surface px-4 py-2.5 text-section-heading">
              {kind}{settled.map((value) => <Fragment key={value}>, <span className="whitespace-nowrap">{value}</span></Fragment>)}
            </p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Inputs it understood">
              {settled.map((value) => (
                <li key={value} className="inline-flex items-center gap-1.5 rounded-full border border-section-accent px-2.5 py-0.5 text-sm text-section-text">
                  <span aria-hidden="true" className="text-section-accent">✓</span>
                  {value}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-section-muted">It asks for what is missing. Nothing runs until you approve.</p>
            <div data-id="projects-app-choices" className="mt-4 space-y-1">
              <Choice label="Example part" options={EXAMPLES} value={example} onPick={setExample} />
              <Choice label="What the simulated side shows" options={VIEWS} value={view} onPick={setView} />
            </div>
          </Step>

          <li className="min-w-0 md:order-first md:col-span-2 lg:order-none lg:col-span-1">
            <h3 className="sr-only">It is sized and simulated</h3>
            <HousedPart part={part} view={view} className="mx-auto w-full max-w-[24rem] lg:max-w-none" />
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
          className="mt-8 grid grid-cols-[minmax(0,1fr)] items-center gap-5 border-t border-section-border pt-6 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-10"
        >
          <div>
            <h3 className="text-lg font-bold text-section-heading">Iterate until it fits</h3>
            <p className="mt-1 text-pretty text-sm text-section-muted">
              Change an input yourself, or let your agent propose one. You approve each new run, and every iteration stays in the project.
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
      </div>
    </Section>
  );
}
