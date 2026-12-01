// Contenu d'une carte de compétence, partagé entre le site et l'aperçu de l'admin.
import { ArrowUpRight } from "lucide-react";

export const skillCardClass = "group relative rounded-2xl border border-line bg-surface p-7";

export default function SkillCardContent({
  position,
  category,
  name,
  projects,
}: {
  position: number;
  category: string;
  name: string;
  projects: string;
}) {
  return (
    <>
      <ArrowUpRight
        size={18}
        aria-hidden="true"
        className="absolute right-6 top-6 text-subtle transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
      />
      <span className="text-xs text-subtle">
        {String(position).padStart(2, "0")} / {category}
      </span>
      <h3 className="mt-6 text-xl font-semibold text-fg-soft transition group-hover:text-accent">
        {name}
      </h3>
      <p className="mt-2 text-xs text-subtle">{projects}</p>
      <div className="mt-6 h-1 w-10 rounded-full bg-accent transition-all group-hover:w-full" />
    </>
  );
}
