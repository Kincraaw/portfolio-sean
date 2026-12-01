import { getHeading, getTimeline } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import AdminShell from "../_components/AdminShell";
import ExperienceForm from "./ExperienceForm";

export default async function AdminExperiencePage() {
  const { user } = await requireAdmin();
  const [timeline, fr, en] = await Promise.all([
    getTimeline(),
    getHeading("experience", "fr"),
    getHeading("experience", "en"),
  ]);

  return (
    <AdminShell email={user.email} current="/admin/parcours" title="Parcours" anchor="#parcours">
      <ExperienceForm initial={{ headings: { fr, en }, ...timeline }} />
    </AdminShell>
  );
}
