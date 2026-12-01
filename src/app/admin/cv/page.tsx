import { site } from "@/data/site";
import { getHeading, getSettings } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import AdminShell from "../_components/AdminShell";
import CvForm from "./CvForm";

export default async function AdminCvPage() {
  const { user } = await requireAdmin();
  const [settings, fr, en] = await Promise.all([
    getSettings(),
    getHeading("cv", "fr"),
    getHeading("cv", "en"),
  ]);

  return (
    <AdminShell email={user.email} current="/admin/cv" title="CV" anchor="#cv">
      <CvForm
        initial={{ headings: { fr, en }, intro: settings.cvIntro, file: settings.cvFile }}
        originalPath={site.cvPath}
      />
    </AdminShell>
  );
}
