import { getHeroText } from "@/lib/content";
import { requireAdmin } from "@/lib/session";
import { logout } from "./actions";
import HeroForm from "./HeroForm";

export default async function AdminPage() {
  const { user } = await requireAdmin();
  const [fr, en] = await Promise.all([getHeroText("fr"), getHeroText("en")]);

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Tableau de bord</h1>
          <p className="mt-2 text-sm text-muted">Connecté : {user.email}</p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-xl border border-line-strong px-5 py-2 transition hover:border-accent hover:text-accent"
          >
            Se déconnecter
          </button>
        </form>
      </header>

      <section className="mt-10 rounded-2xl border border-line bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">Haut de la page d’accueil</h2>
          <a href="/fr" target="_blank" className="text-sm text-accent hover:underline">
            Voir le site ↗
          </a>
        </div>
        <HeroForm texts={{ fr, en }} />
      </section>
    </main>
  );
}
