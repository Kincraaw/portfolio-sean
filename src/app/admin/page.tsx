import { getHeroText } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import AdminShell from "./_components/AdminShell";
import HeroForm from "./HeroForm";

export default async function AdminPage() {
  const { user } = await requireAdmin();
  const [fr, en] = await Promise.all([getHeroText("fr"), getHeroText("en")]);

  return (
    <AdminShell email={user.email} current="/admin" title="Haut de la page d’accueil">
      <HeroForm texts={{ fr, en }} />
    </AdminShell>
  );
}
