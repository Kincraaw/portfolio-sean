// Éléments du haut de la page, partagés entre le site et les aperçus de l'admin.

export const greetingClass =
  "text-sm font-medium uppercase tracking-[0.3em] text-subtle";
export const titleClass = "text-2xl font-semibold text-fg-soft md:text-3xl";
export const introClass = "max-w-lg text-base leading-8 text-muted";

export function HeroBadge({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div
      className={`inline-flex items-center gap-3 rounded-full border border-accent/20 bg-accent/5 px-4 py-2 ${className}`}
    >
      <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
      <span className="text-xs uppercase tracking-wide text-accent-soft">{text}</span>
    </div>
  );
}

type TitlePart = "role" | "roleAccent" | "roleEnd";

/** Contenu du titre. `focus` atténue les autres parties (aperçu de l'admin). */
export function HeroTitleText({
  role,
  roleAccent,
  roleEnd,
  focus,
}: Record<TitlePart, string> & { focus?: TitlePart }) {
  const dim = (part: TitlePart) => (focus && focus !== part ? "opacity-30" : "");

  return (
    <>
      <span className={dim("role")}>{role}</span>{" "}
      <span className={`text-accent ${dim("roleAccent")}`}>{roleAccent}</span>
      <br />
      <span className={dim("roleEnd")}>{roleEnd}</span>
    </>
  );
}
