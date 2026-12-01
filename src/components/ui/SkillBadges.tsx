import Link from "next/link";
import { localePath } from "@/i18n/config";
import { getLocale } from "@/i18n/server";
import { getSkills } from "@/lib/content";

type SkillBadgesProps = {
  slugs: string[];
  /** Compétence mise en avant (page en cours) */
  current?: string;
  size?: "sm" | "md";
};

/** Liste de technologies ; chaque badge mène à la page de la compétence. */
export default async function SkillBadges({ slugs, current, size = "md" }: SkillBadgesProps) {
  const [locale, skills] = await Promise.all([getLocale(), getSkills()]);
  const padding = size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm";

  return (
    <ul className="flex flex-wrap gap-2">
      {slugs.map((slug) => {
        const skill = skills.find((item) => item.slug === slug);
        if (!skill) return null;
        const isCurrent = skill.slug === current;

        return (
          <li key={skill.slug}>
            <Link
              href={localePath(locale, `/competences/${skill.slug}`)}
              aria-current={isCurrent ? "page" : undefined}
              className={`relative z-10 inline-block rounded-full ${padding} ${
                isCurrent
                  ? "bg-accent font-medium text-on-accent"
                  : "border border-line-strong text-muted transition hover:border-accent hover:text-accent"
              }`}
            >
              {skill.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
