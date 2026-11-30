import { requireAdmin } from "@/lib/session";
import { logout } from "./actions";

export default async function AdminPage() {
  const { user } = await requireAdmin();

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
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

      <p className="mt-10 rounded-2xl border border-line bg-card p-6 text-muted">
        La modification des textes et du CV arrivera à l’étape suivante.
      </p>
    </main>
  );
}
