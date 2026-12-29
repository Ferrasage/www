// What the app colours in a text for agents (st.code there, with the colours of jobs_style.py): a heading, a command, the dash of a list, the stars of bold text.
const TOKENS = /(^#{1,6} .*$|`[^`\n]+`|^- |\*\*)/m;

function look(token) {
  if (token.startsWith("#")) return "font-bold text-section-accent-hover";
  if (token.startsWith("`")) return "text-section-eyebrow";
  return "text-section-muted";
}

/** Markdown as an agent gets it, coloured as in the app. The text itself stays as it is. */
export function AgentText({ children, className = "", ...props }) {
  return (
    <pre tabIndex={0} className={`overflow-y-auto whitespace-pre-wrap bg-section-bg font-mono text-xs leading-relaxed text-section-text [overflow-wrap:anywhere] ${className}`} {...props}>
      {children.split(TOKENS).map((part, i) => (i % 2 ? <span key={i} className={look(part)}>{part}</span> : part))}
    </pre>
  );
}
