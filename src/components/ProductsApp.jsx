import { AgentPill, PoweredByCli } from "./AgentPill";
import { AppButton } from "./AppButton";
import { ClosedAlpha } from "./ClosedAlpha";
import { Headline } from "./Headline";
import { ProductDrawing } from "./PartDrawing";
import { Section } from "./Section";

const STEPS = [
  { name: "Pick your projects", note: "The option you selected in each one goes in, or else the recommended one." },
  { name: "See if they fit", note: "All parts in 3D, in a case sized around them." },
  { name: "Know what is left", note: "One path to production for the whole product, and a handoff that keeps your agent in the loop." },
];
const PARTS = ["Mains filter", "2 PFC inductors", "Transformer"];

/** Ferrasage Products, in short: several projects as one product. Shown to the same people as ProjectsApp, right after it. */
export function ProductsApp({ variant }) {
  return (
    <Section
      variant={variant}
      padding="sm"
      data-id="products-app"
      aria-labelledby="products-app-title"
      className="border-b border-section-border"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <Headline id="products-app-title" size="3xl" underlined className="max-w-[20.5rem] text-balance">
            From single parts to one power product
          </Headline>
          <p data-id="products-app-time" className="mt-4 text-balance text-lg font-semibold text-section-heading">
            Time to product: from years to <span className="text-section-accent">months</span>
          </p>
          <ul className="mt-5 space-y-3">
            {STEPS.map((step) => (
              <li key={step.name} className="border-l-2 border-section-accent/60 pl-4">
                <h3 className="font-semibold text-section-heading">{step.name}</h3>
                <p className="text-pretty text-sm text-section-muted">{step.note}</p>
              </li>
            ))}
          </ul>
          <AppButton page="products" name="Products" data-id="products-app-cta" className="mt-6" />
          <ClosedAlpha data-id="products-app-alpha" className="mt-4" />
          <div data-id="products-app-agent" className="mt-5 border-t border-section-border pt-4">
            <AgentPill>Pair with your agent</AgentPill>
            <PoweredByCli className="mt-1.5 pl-1" />
          </div>
        </div>

        <figure className="mx-auto w-full max-w-[36rem]">
          <svg viewBox="-312 -246 624 446" role="img" aria-label="Illustration of a filter, two inductors and a transformer on one board in a see-through case, with plain blocks for the filter capacitors, bulk capacitors, heatsink and control" className="h-auto w-full">
            <ProductDrawing id="products-app" />
          </svg>
          <figcaption className="mt-2 text-balance text-center text-sm text-section-muted">
            <span className="block font-semibold text-section-heading">Power supply, 230 V to 48 V, 4 kW</span>
            {PARTS.join(" · ")}. Plain blocks: parts from others. Illustration.
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}
