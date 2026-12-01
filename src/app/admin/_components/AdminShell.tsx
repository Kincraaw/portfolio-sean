import Link from "next/link";
import { logout } from "../actions";

// Menu de l'admin : une page par section du site.
const pages = [
  { href: "/admin", label: "Haut de page" },
  { href: "/admin/a-propos", label: "À propos" },
  { href: "/admin/competences", label: "Compétences" },
  { href: "/admin/projets", label: "Projets" },
  { href: "/admin/parcours", label: "Parcours" },
  { href: "/admin/cv", label: "CV" },
  { href: "/admin/contact", label: "Contact" },
  { href: "/admin/referencement", label: "Référencement" },
];

export default function AdminShell({
  email,
  current,
  title,
  anchor = "",
  children,
}: {
  email: string;
  current: string;
  title: string;
  /** Section correspondante sur le site, ex. "#about" */
  anchor?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Tableau de bord</h1>
          <p className="mt-2 text-sm text-muted">Connecté : {email}</p>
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

      <nav aria-label="Sections du site" className="mt-8 flex flex-wrap gap-2">
        {pages.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            aria-current={page.href === current ? "page" : undefined}
            className="rounded-full border border-line-strong px-4 py-2 text-sm transition hover:border-accent aria-[current=page]:border-accent aria-[current=page]:bg-accent aria-[current=page]:text-on-accent"
          >
            {page.label}
          </Link>
        ))}
      </nav>

      <section className="mt-6 rounded-2xl border border-line bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">{title}</h2>
          <a href={`/fr${anchor}`} target="_blank" className="text-sm text-accent hover:underline">
            Voir le site ↗
          </a>
        </div>
        {children}
      </section>
    </main>
  );
}
