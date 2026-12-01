import { getHeading, getProjects, getSkills } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import AdminShell from "../_components/AdminShell";
import ProjectsForm from "./ProjectsForm";

export default async function AdminProjectsPage() {
  const { user } = await requireAdmin();
  const [projects, skills, fr, en] = await Promise.all([
    getProjects(),
    getSkills(),
    getHeading("projects", "fr"),
    getHeading("projects", "en"),
  ]);

  return (
    <AdminShell email={user.email} current="/admin/projets" title="Projets" anchor="#projects">
      <ProjectsForm
        initial={{ headings: { fr, en }, projects }}
        skills={skills.map(({ slug, name }) => ({ slug, name }))}
      />
    </AdminShell>
  );
}
