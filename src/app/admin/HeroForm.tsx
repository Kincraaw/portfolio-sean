"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import { heroFields, type HeroText } from "@/lib/hero-fields";
import { updateHero } from "./actions";
import HeroPreview from "./HeroPreview";
import SaveBar from "./_components/SaveBar";
import { useSave } from "./_components/useSave";
import { inputClass } from "./_components/styles";

const languages: { locale: Locale; title: string }[] = [
  { locale: "fr", title: "Français" },
  { locale: "en", title: "Anglais" },
];

export default function HeroForm({ texts }: { texts: Record<Locale, HeroText> }) {
  // Saisie en cours, pour que les aperçus suivent la frappe.
  const [draft, setDraft] = useState(texts);
  const { state, pending, dirty, save } = useSave(draft);

  // Envoi manuel : avec <form action>, React viderait la saisie après l'envoi,
  // même en cas d'erreur.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    save(() => updateHero({ ok: false, message: "" }, data));
  }

  return (
    <form onSubmit={handleSubmit} method="post" className="mt-6">
      <div className="grid gap-8 md:grid-cols-2">
        {languages.map(({ locale, title }) => (
          <fieldset key={locale} className="min-w-0 space-y-6">
            <legend className="text-lg font-semibold">{title}</legend>

            {heroFields.map((field) => {
              const props = {
                name: `${locale}.${field.name}`,
                value: draft[locale][field.name],
                maxLength: field.max,
                required: field.required,
                lang: locale,
                className: inputClass,
                onChange: (event: { target: { value: string } }) => {
                  const { value } = event.target;
                  setDraft((current) => ({
                    ...current,
                    [locale]: { ...current[locale], [field.name]: value },
                  }));
                },
              };

              return (
                <div key={field.name}>
                  <label className="block text-sm">
                    {field.label}
                    {"multiline" in field ? <textarea rows={7} {...props} /> : <input {...props} />}
                  </label>
                  <HeroPreview field={field.name} text={draft[locale]} />
                </div>
              );
            })}
          </fieldset>
        ))}
      </div>

      <SaveBar state={state} pending={pending} dirty={dirty} />
    </form>
  );
}
