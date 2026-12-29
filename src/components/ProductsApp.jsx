import { APP_URL } from "../data/app";
import { ClosedAlpha } from "./ClosedAlpha";
import { ProductDrawing } from "./PartDrawing";
import { Section } from "./Section";

const STEPS = [
  { name: "Pick your projects", note: "The option you selected in each one goes in, or else the recommended one." },
  { name: "See if they fit", note: "All parts in 3D, in a case sized around them." },
  { name: "Know what is left", note: "One path to production for the whole product, and a handoff for your AI agent." },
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
          <h2 id="products-app-title" className="text-balance text-3xl font-bold leading-tight text-section-heading">
            From single parts to one power product
          </h2>
          <ul className="mt-5 space-y-3">
            {STEPS.map((step) => (
              <li key={step.name} className="border-l-2 border-section-accent/60 pl-4">
                <h3 className="font-semibold text-section-heading">{step.name}</h3>
                <p className="text-pretty text-sm text-section-muted">{step.note}</p>
              </li>
            ))}
          </ul>
          <a
            href={`${APP_URL}/?page=products`}
            target="_blank"
            rel="noopener noreferrer"
            data-id="products-app-cta"
            className="mt-6 inline-flex min-h-11 items-center rounded-full border border-section-accent px-6 py-2 font-semibold text-section-heading transition-colors duration-300 hover:bg-section-accent hover:text-section-bg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-section-accent"
          >
            <span>
              Open <span className="font-bold">FERRASAGE</span> Products
            </span>
          </a>
          <ClosedAlpha data-id="products-app-alpha" className="mt-4" />
        </div>

        <figure className="mx-auto w-full max-w-[30rem]">
          <svg viewBox="-258 -222 516 378" role="img" aria-label="Illustration of a filter, two inductors and a transformer in one see-through case" className="h-auto w-full">
            <ProductDrawing id="products-app" />
          </svg>
          <figcaption className="mt-2 text-center text-sm text-section-muted">
            <span className="block font-semibold text-section-heading">Power supply, 230 V to 48 V, 4 kW</span>
            {PARTS.join(" · ")}. Illustration.
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}
