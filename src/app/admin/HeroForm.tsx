"use client";

import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import { heroFields, type HeroFieldName, type HeroText } from "@/lib/hero-fields";
import { translateHero, updateHero } from "./actions";
import HeroPreview from "./HeroPreview";
import SaveBar from "./_components/SaveBar";
import { inputClass } from "./_components/styles";
import TranslationBar from "./_components/TranslationBar";
import { useTranslator } from "./_components/useTranslator";

const languages: { locale: Locale; title: string }[] = [
  { locale: "fr", title: "Français" },
  { locale: "en", title: "Anglais" },
];

export default function HeroForm({ texts }: { texts: Record<Locale, HeroText> }) {
  const [state, action, pending] = useActionState(updateHero, { ok: false, message: "" });

  // Saisie en cours, pour que les aperçus suivent la frappe.
  const [draft, setDraft] = useState(texts);

  // Traduction automatique du français vers l'anglais.
  const translator = useTranslator();
  // Dernier texte français traité, pour ne pas retraduire un champ inchangé.
  const lastFrench = useRef<HeroText>(texts.fr);

  function translate(french: Partial<HeroText>) {
    translator.run(async () => {
      const result = await translateHero(french);
      if (!result.ok) return result.message;

      lastFrench.current = { ...lastFrench.current, ...french };
      setDraft((current) => {
        const en = { ...current.en };
        for (const [name, value] of Object.entries(result.texts) as [HeroFieldName, string][]) {
          // On ignore une réponse dépassée (le français a changé entre-temps).
          if (current.fr[name] === french[name]) en[name] = value;
        }
        return { ...current, en };
      });
      return null;
    });
  }

  function translateAll() {
    translate(
      Object.fromEntries(
        heroFields.filter((field) => field.translate).map(({ name }) => [name, draft.fr[name]]),
      ),
    );
  }

  // Envoi manuel : avec <form action>, React viderait la saisie après l'envoi,
  // même en cas d'erreur.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  return (
    <form onSubmit={handleSubmit} method="post" className="mt-6">
      <TranslationBar
        translator={translator}
        onTranslateAll={translateAll}
        note="Les deux champs principaux du titre restent manuels."
      />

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
                onBlur: () => {
                  const value = draft.fr[field.name];
                  if (locale !== "fr" || !translator.auto || !field.translate) return;
                  if (value !== lastFrench.current[field.name]) translate({ [field.name]: value });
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

      <SaveBar state={state} pending={pending} disabled={translator.busy} />
    </form>
  );
}
