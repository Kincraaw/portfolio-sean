"use client";

import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import { heroFields, type HeroFieldName, type HeroText } from "@/lib/hero-fields";
import { translateHero, updateHero } from "./actions";
import HeroPreview from "./HeroPreview";

const languages: { locale: Locale; title: string }[] = [
  { locale: "fr", title: "Français" },
  { locale: "en", title: "Anglais" },
];

const inputClass =
  "mt-2 w-full rounded-xl border border-line-strong bg-transparent px-4 py-3 outline-none focus:border-accent";

export default function HeroForm({ texts }: { texts: Record<Locale, HeroText> }) {
  const [state, action, pending] = useActionState(updateHero, { ok: false, message: "" });

  // Saisie en cours, pour que les aperçus suivent la frappe.
  const [draft, setDraft] = useState(texts);

  // Traduction automatique du français vers l'anglais.
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [translating, setTranslating] = useState(0);
  const [translationError, setTranslationError] = useState("");
  // Dernier texte français traité, pour ne pas retraduire un champ inchangé.
  const lastFrench = useRef<HeroText>(texts.fr);

  async function translate(french: Partial<HeroText>) {
    setTranslating((count) => count + 1);
    setTranslationError("");

    try {
      const result = await translateHero(french);
      if (!result.ok) {
        setTranslationError(result.message);
        return;
      }

      lastFrench.current = { ...lastFrench.current, ...french };
      setDraft((current) => {
        const en = { ...current.en };
        for (const [name, value] of Object.entries(result.texts) as [HeroFieldName, string][]) {
          // On ignore une réponse dépassée (le français a changé entre-temps).
          if (current.fr[name] === french[name]) en[name] = value;
        }
        return { ...current, en };
      });
    } catch {
      setTranslationError("La traduction a échoué. Vos textes n’ont pas été modifiés.");
    } finally {
      setTranslating((count) => count - 1);
    }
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
      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-line p-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={autoTranslate}
            onChange={(event) => setAutoTranslate(event.target.checked)}
          />
          Traduire automatiquement en anglais
        </label>
        <button
          type="button"
          onClick={translateAll}
          disabled={translating > 0}
          className="rounded-lg border border-line-strong px-4 py-2 transition hover:border-accent hover:text-accent disabled:opacity-60"
        >
          Tout retraduire
        </button>
        <span role="status" className={translationError ? "text-red-400" : "text-muted"}>
          {translating > 0 ? "Traduction en cours…" : translationError}
        </span>
        <p className="w-full text-muted">
          La traduction se lance quand vous quittez un champ français modifié. Elle remplace le
          champ anglais, que vous pouvez corriger avant d’enregistrer. Les deux champs principaux
          du titre restent manuels.
        </p>
      </div>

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
                  if (locale !== "fr" || !autoTranslate || !field.translate) return;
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

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending || translating > 0}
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
