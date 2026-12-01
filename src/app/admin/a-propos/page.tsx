import { getAboutText } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import AdminShell from "../_components/AdminShell";
import AboutForm from "./AboutForm";

export default async function AdminAboutPage() {
  const { user } = await requireAdmin();
  const [fr, en] = await Promise.all([getAboutText("fr"), getAboutText("en")]);

  return (
    <AdminShell email={user.email} current="/admin/a-propos" title="À propos" anchor="#about">
      <AboutForm texts={{ fr, en }} />
    </AdminShell>
  );
}
