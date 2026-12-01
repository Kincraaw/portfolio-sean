import { getHeading, getSettings } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import AdminShell from "../_components/AdminShell";
import ContactSettingsForm from "./ContactSettingsForm";

export default async function AdminContactPage() {
  const { user } = await requireAdmin();
  const [settings, fr, en] = await Promise.all([
    getSettings(),
    getHeading("contact", "fr"),
    getHeading("contact", "en"),
  ]);
  const { contactIntro, subjects, email, githubUsername } = settings;

  return (
    <AdminShell email={user.email} current="/admin/contact" title="Contact" anchor="#contact">
      <ContactSettingsForm
        initial={{ headings: { fr, en }, intro: contactIntro, subjects, email, githubUsername }}
      />
    </AdminShell>
  );
}
