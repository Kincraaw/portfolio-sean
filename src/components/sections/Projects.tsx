import Link from "next/link";
import ProjectCardContent, { projectCardClass } from "@/components/ui/ProjectCard";
import SectionTitle from "@/components/ui/SectionTitle";
import SkillBadges from "@/components/ui/SkillBadges";
import { localePath, tr } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getHeading, getProjects } from "@/lib/content";

export default async function Projects() {
  const { locale, t } = await getI18n();
  const [projects, heading] = await Promise.all([getProjects(), getHeading("projects", locale)]);

  return (
    <section id="projects" className="px-6 py-32">
      <div className="mx-auto max-w-7xl">
        <SectionTitle
          index={3}
          label={t.projects.label}
          title={heading.title}
          highlight={heading.highlight}
          className="reveal mb-14"
        />

        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((project, index) => (
            // L'animation d'apparition est sur un conteneur à part, pour ne pas
            // bloquer l'effet de survol (translate) de la carte.
            <div key={project.slug} className="reveal flex">
              <article
                className={`${projectCardClass} transition duration-300 hover:-translate-y-1 hover:border-accent/50 hover:bg-accent/5`}
              >
                <ProjectCardContent
                  position={index + 1}
                  title={tr(project.title, locale)}
                  context={tr(project.context, locale)}
                  period={project.period}
                  summary={tr(project.summary, locale)}
                  image={project.image}
                  titleNode={
                    // Le lien couvre toute la carte (::after), les badges restent cliquables
                    <Link
                      href={localePath(locale, `/projets/${project.slug}`)}
                      className="transition after:absolute after:inset-0 after:z-[1] after:rounded-3xl group-hover:text-accent focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
                    >
                      {tr(project.title, locale)}
                    </Link>
                  }
                >
                  <SkillBadges slugs={project.skills} size="sm" />
                </ProjectCardContent>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
