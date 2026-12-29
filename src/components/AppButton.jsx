import { APP_URL } from "../data/app";

/** Opens a page of the Ferrasage app, such as `new` or `products`, in a new tab. Any other prop (data-id, …) goes to the link. */
export function AppButton({ page, name, className = "", ...props }) {
  return (
    <a
      href={`${APP_URL}/?page=${page}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-12 items-center gap-3 rounded-full bg-section-accent py-1.5 pl-1.5 pr-6 font-semibold text-section-bg transition-[background-color,box-shadow] duration-300 hover:bg-section-accent-hover hover:shadow-[0_0_32px_4px_color-mix(in_srgb,var(--section-accent)_45%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-section-accent ${className}`}
      {...props}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-section-bg">
        <img src="/logo-dark.svg" alt="" className="size-8" />
      </span>
      <span>
        Open <span className="font-bold">FERRASAGE</span> {name}
      </span>
    </a>
  );
}
