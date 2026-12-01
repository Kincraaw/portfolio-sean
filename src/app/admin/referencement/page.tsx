import { getSettings } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import AdminShell from "../_components/AdminShell";
import DescriptionForm from "./DescriptionForm";

export default async function AdminSeoPage() {
  const { user } = await requireAdmin();
  const { description } = await getSettings();

  return (
    <AdminShell email={user.email} current="/admin/referencement" title="Moteurs de recherche">
      <DescriptionForm initial={description} />
    </AdminShell>
  );
}
