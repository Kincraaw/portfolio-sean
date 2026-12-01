import { projects } from "@/data/projects";
import { getSkills, getSkillsHeading } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import AdminShell from "../_components/AdminShell";
import SkillsForm from "./SkillsForm";

export default async function AdminSkillsPage() {
  const { user } = await requireAdmin();
  const [skills, fr, en] = await Promise.all([
    getSkills(),
    getSkillsHeading("fr"),
    getSkillsHeading("en"),
  ]);

  const usage = Object.fromEntries(
    skills.map(({ slug }) => [
      slug,
      projects.filter((p) => p.skills.includes(slug)).map((p) => p.title.fr),
    ]),
  );

  return (
    <AdminShell email={user.email} current="/admin/competences" title="Compétences" anchor="#skills">
      <SkillsForm initial={{ headings: { fr, en }, skills }} usage={usage} />
    </AdminShell>
  );
}
