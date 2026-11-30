"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import { heroFields, type HeroText } from "@/lib/hero-fields";
import { updateHero } from "./actions";

const languages: { locale: Locale; title: string }[] = [
  { locale: "fr", title: "Français" },
  { locale: "en", title: "Anglais" },
];

const inputClass =
  "mt-2 w-full rounded-xl border border-line-strong bg-transparent px-4 py-3 outline-none focus:border-accent";

export default function HeroForm({ texts }: { texts: Record<Locale, HeroText> }) {
  const [state, action, pending] = useActionState(updateHero, { ok: false, message: "" });

  // Envoi manuel : avec <form action>, React viderait la saisie après l'envoi,
  // même en cas d'erreur.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  return (
    <form onSubmit={handleSubmit} method="post" className="mt-6">
      <div className="grid gap-8 md:grid-cols-2">
        {languages.map(({ locale, title }) => (
          <fieldset key={locale} className="space-y-5">
            <legend className="text-lg font-semibold">{title}</legend>

            {heroFields.map((field) => {
              const props = {
                name: `${locale}.${field.name}`,
                defaultValue: texts[locale][field.name],
                maxLength: field.max,
                required: field.required,
                lang: locale,
                className: inputClass,
              };

              return (
                <label key={field.name} className="block text-sm">
                  {field.label}
                  {"multiline" in field ? <textarea rows={7} {...props} /> : <input {...props} />}
                </label>
              );
            })}
          </fieldset>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-accent px-6 py-3 font-semibold text-on-accent transition hover:bg-accent-hover disabled:opacity-60"
        >
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>

        <p role="status" className={`text-sm ${state.ok ? "text-green-400" : "text-red-400"}`}>
          {pending ? "" : state.message}
        </p>
      </div>
    </form>
  );
}
