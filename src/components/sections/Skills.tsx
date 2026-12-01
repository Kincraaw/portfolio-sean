import Link from "next/link";
import SectionTitle from "@/components/ui/SectionTitle";
import SkillCardContent, { skillCardClass } from "@/components/ui/SkillCard";
import { localePath, tr } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getHeading, getProjects, getSkills } from "@/lib/content";
import { projectsBySkill } from "@/lib/project-fields";
import { skillCategories } from "@/lib/skill-fields";

export default async function Skills() {
  const { locale, t } = await getI18n();
  const [skills, projects, heading] = await Promise.all([
    getSkills(),
    getProjects(),
    getHeading("skills", locale),
  ]);

  return (
    <section id="skills" className="px-6 py-32">
      <div className="mx-auto max-w-7xl">
        <SectionTitle
          index={2}
          label={t.skills.label}
          title={heading.title}
          highlight={heading.highlight}
          className="reveal mb-14"
        />

        {/* reveal sur la grille (pas sur les cartes) pour garder leur effet de survol */}
        <div className="reveal grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skills.map((skill, index) => {
            const count = projectsBySkill(projects, skill.slug).length;

            return (
              <Link
                key={skill.slug}
                href={localePath(locale, `/competences/${skill.slug}`)}
                className={`${skillCardClass} transition duration-300 hover:-translate-y-2 hover:border-accent/50 hover:bg-accent/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
              >
                <SkillCardContent
                  position={index + 1}
                  category={tr(skillCategories[skill.category], locale)}
                  name={skill.name}
                  projects={count === 0 ? t.skills.noProject : t.skills.projectCount(count)}
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
