"use client";

import Link from "next/link";
import { confirmLeave } from "./unsaved";

export default function AdminNav({
  pages,
  current,
}: {
  pages: { href: string; label: string }[];
  current: string;
}) {
  return (
    <nav aria-label="Sections du site" className="mt-8 flex flex-wrap gap-2">
      {pages.map((page) => (
        <Link
          key={page.href}
          href={page.href}
          aria-current={page.href === current ? "page" : undefined}
          onNavigate={(event) => {
            if (!confirmLeave()) event.preventDefault();
          }}
          className="rounded-full border border-line-strong px-4 py-2 text-sm transition hover:border-accent aria-[current=page]:border-accent aria-[current=page]:bg-accent aria-[current=page]:text-on-accent"
        >
          {page.label}
        </Link>
      ))}
    </nav>
  );
}
