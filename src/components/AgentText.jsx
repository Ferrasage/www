import { useEffect, useRef } from "react";

// What the app colours in a text for agents (st.code there, with the colours of jobs_style.py): a heading, a command, the dash of a list, the stars of bold text.
const TOKENS = /(^#{1,6} .*$|`[^`\n]+`|^- |\*\*)/m;

function look(token) {
  if (token.startsWith("#")) return "font-bold text-section-accent-hover";
  if (token.startsWith("`")) return "text-section-eyebrow";
  return "text-section-muted";
}

/** Markdown as an agent gets it, coloured as in the app. The text itself stays as it is. */
function AgentText({ children, className = "", ...props }) {
  return (
    <pre tabIndex={0} className={`overflow-y-auto whitespace-pre-wrap bg-section-bg font-mono text-xs leading-relaxed text-section-text [overflow-wrap:anywhere] ${className}`} {...props}>
      {children.split(TOKENS).map((part, i) => (i % 2 ? <span key={i} className={look(part)}>{part}</span> : part))}
    </pre>
  );
}

/** Opens the text that an agent gets. It floats over what is below, so nothing moves, and closes with Escape or a click elsewhere. */
export function AgentReads({ text, className = "", ...props }) {
  const box = useRef(null);

  useEffect(() => {
    const close = (event) => {
      const open = box.current?.open;
      if (!open || (event.type === "keydown" ? event.key !== "Escape" : box.current.contains(event.target))) return;
      if (event.type === "keydown" && box.current.contains(document.activeElement)) box.current.querySelector("summary").focus();
      box.current.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details
      ref={box}
      className={`relative rounded-xl border border-section-border transition-[border-color,box-shadow] duration-300 open:z-20 open:rounded-b-none has-[summary:hover]:border-section-accent has-[summary:hover]:shadow-[0_0_18px_2px_color-mix(in_srgb,var(--section-accent)_45%,transparent)] has-[summary:focus-visible]:border-section-accent has-[summary:focus-visible]:shadow-[0_0_18px_2px_color-mix(in_srgb,var(--section-accent)_45%,transparent)] ${className}`}
      {...props}
    >
      <summary className="cursor-pointer rounded-xl px-3 py-1.5 text-xs text-section-text transition-colors outline-none hover:text-section-heading focus-visible:text-section-heading">
        What the agent reads first
      </summary>
      <AgentText aria-label="What the agent reads first" className="absolute -inset-x-px top-full max-h-72 rounded-b-xl border border-section-border px-3 py-2.5 shadow-2xl shadow-black/60">
        {text}
      </AgentText>
    </details>
  );
}
