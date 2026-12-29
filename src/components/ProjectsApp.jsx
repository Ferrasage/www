import { Fragment, useState } from "react";
import { PROJECTS_ID } from "../data/app";
import { PARTS as EXAMPLES, VIEWS } from "../data/exampleParts";
// What "Pair with your agent" copies on the New project page of the online app, before anything is typed (_start_text in simulation_jobs.py there). Copy it again when it changes there.
import HANDOFF from "../data/newProjectHandoff.md?raw";
import { AgentPill, CopyAgentPill, PoweredByCli } from "./AgentPill";
import { AgentReads } from "./AgentText";
import { AppButton } from "./AppButton";
import { Choice } from "./Choice";
import { ClosedAlpha } from "./ClosedAlpha";
import { Headline } from "./Headline";
import { HousedPart } from "./HousedPart";
import { Section } from "./Section";

const PARTS = [
  { name: "EMC filters", note: "DC link, AC output" },
  { name: "Power inductors", note: "Buck, boost, PFC" },
  { name: "Transformers", note: "PSFB, DAB, LLC, CLLC, isolated boost, active-clamp forward" },
  { name: "Common-mode chokes", note: "Wound on a ring" },
];

const FILES = [
  { name: "Circuit models", kind: "SPICE, Modelica, S-parameters", icon: "M2 12h4l2-6 4 12 4-12 2 6h4" },
  { name: "3D CAD", kind: "STEP, GLB", icon: "M12 3 4 7.5v9L12 21l8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" },
  { name: "Field and heat maps", kind: "2D and 3D", icon: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 11.5v1" },
  { name: "FEMM model", kind: "Check our numbers yourself", icon: "M4 5h16v14H4zM4 12h16M12 5v14" },
  { name: "Handoff", agent: "For your AI agent", icon: "M5 12h13m-5-5 5 5-5 5" },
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
      className="relative scroll-mt-20 border-b border-section-border"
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
          <Headline id="projects-app-title" size="3xl-4xl" underlined className="max-w-lg text-balance md:max-w-[38.5rem]">
            From one sentence to a simulated magnetic component
          </Headline>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-section-text">
            Describe what you need. Get up to three sized options, simulated in 2D and 3D. Change what does not fit, run it again, and take the files to build it.
          </p>
          <p data-id="projects-app-time" className="mt-4 text-balance text-lg font-semibold text-section-heading">
            Time to simulated prototype: from days or weeks to <span className="text-section-accent">minutes</span>
          </p>
          <AppButton page="new" name="Projects" data-id="projects-app-cta" className="mt-5" />
          <ClosedAlpha data-id="projects-app-alpha" className="mt-4 justify-center" />
        </div>

        <ol className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2 lg:mt-6 lg:items-center lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)]">
          <Step title="Describe it" note="In your words, or from your agent.">
            <Choice label="Example part" options={EXAMPLES} value={example} onPick={setExample} className="mb-2" />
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
            <p className="mt-3 text-pretty text-sm text-section-muted">It asks for what is missing. No simulation runs until you approve.</p>
            <div data-id="projects-app-agent" className="mt-4 border-t border-section-border pt-4">
              <CopyAgentPill text={HANDOFF} data-id="projects-app-agent-copy">Pair with your agent</CopyAgentPill>
              <PoweredByCli className="mt-1.5 pl-1" />
              <AgentReads text={HANDOFF} data-id="projects-app-agent-reads" className="mt-3" />
              <p data-id="projects-app-ail" className="mt-2 text-pretty text-sm text-section-muted">
                <strong className="font-semibold text-section-heading">Agent in the Loop (AITL).</strong>{" "}
                Ferrasage is the agent in the loop. With the Ferrasage command, it works out the spec with you, then sizes and iterates
                autonomously: it runs{" "}<code>ferrasage projects size</code> and <code>ferrasage compare</code> itself, reads the simulation's
                findings and starts the next run. That is a progression from HITL, where you carry each step, to AITL with you on the loop
                (HOTL): you supervise the design loop and review the designs it ends with. Without the command, in a cloud chat, it prepares
                the inputs and a link, and you carry each step and approve.
              </p>
            </div>
          </Step>

          <li className="min-w-0 md:order-first md:col-span-2 lg:order-none lg:col-span-1">
            <h3 className="sr-only">It is sized and simulated</h3>
            <HousedPart part={part} view={view} onView={setView} className="mx-auto w-full max-w-[24rem] lg:max-w-none" />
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
              <li key={part.name} className="rounded-xl border border-section-border px-4 py-2.5">
                <span className="block font-semibold text-section-heading">{part.name}</span>
                <span className="block text-sm text-section-muted">{part.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
