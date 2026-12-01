import { getInterests } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import AdminShell from "../_components/AdminShell";
import InterestsForm from "./InterestsForm";

export default async function AdminInterestsPage() {
  const { user } = await requireAdmin();
  const interests = await getInterests();

  return (
    <AdminShell email={user.email} current="/admin/interets" title="Centres d’intérêt" anchor="#home">
      <InterestsForm initial={interests} />
    </AdminShell>
  );
}
