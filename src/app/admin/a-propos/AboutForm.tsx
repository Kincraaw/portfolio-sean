"use client";

import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import { AboutBody } from "@/components/ui/AboutParts";
import type { Locale } from "@/i18n/config";
import {
  aboutFields,
  aboutLists,
  maxItemLength,
  maxListItems,
  type AboutFieldName,
  type AboutListName,
  type AboutText,
} from "@/lib/about-fields";
import SaveBar from "../_components/SaveBar";
import { inputClass, smallButtonClass } from "../_components/styles";
import TranslationBar from "../_components/TranslationBar";
import { useTranslator } from "../_components/useTranslator";
import { translateAboutTexts, updateAbout } from "./actions";

const locales: { locale: Locale; title: string }[] = [
  { locale: "fr", title: "Français" },
  { locale: "en", title: "Anglais" },
];

/** Un élément de liste, avec ses deux langues. */
type Item = { id: string; fr: string; en: string };

type Draft = {
  text: Record<Locale, Record<AboutFieldName, string>>;
  lists: Record<AboutListName, Item[]>;
};

/** Texte français à traduire, repéré par un champ ou par un élément de liste. */
type Target =
  | { kind: "field"; name: AboutFieldName }
  | { kind: "item"; list: AboutListName; id: string };

const keyOf = (target: Target) => (target.kind === "field" ? target.name : target.id);

function frenchOf(draft: Draft, target: Target) {
  if (target.kind === "field") return draft.text.fr[target.name];
  return draft.lists[target.list].find((item) => item.id === target.id)?.fr;
}

function withEnglish(draft: Draft, target: Target, value: string): Draft {
  if (target.kind === "field")
    return {
      ...draft,
      text: { ...draft.text, en: { ...draft.text.en, [target.name]: value } },
    };

  const items = draft.lists[target.list].map((item) =>
    item.id === target.id ? { ...item, en: value } : item,
  );
  return { ...draft, lists: { ...draft.lists, [target.list]: items } };
}

function toDraft(texts: Record<Locale, AboutText>): Draft {
  const pair = (list: AboutListName) =>
    texts.fr[list].map((fr, index) => ({
      id: `${list}-${index}`,
      fr,
      en: texts.en[list][index] ?? "",
    }));

  return {
    text: { fr: texts.fr, en: texts.en },
    lists: { qualities: pair("qualities"), languages: pair("languages") },
  };
}

export default function AboutForm({ texts }: { texts: Record<Locale, AboutText> }) {
  const [state, action, pending] = useActionState(updateAbout, { ok: false, message: "" });
  const [draft, setDraft] = useState(() => toDraft(texts));
  const translator = useTranslator();
  const nextId = useRef(0);

  // Dernier français traité, pour ne pas retraduire un texte inchangé.
  const [initialFrench] = useState(() => {
    const initial = toDraft(texts);
    return new Map<string, string>([
      ...aboutFields.map(({ name }) => [name, initial.text.fr[name]] as const),
      ...aboutLists.flatMap(({ name }) =>
        initial.lists[name].map((item) => [item.id, item.fr] as const),
      ),
    ]);
  });
  const lastFrench = useRef(initialFrench);

  function translate(targets: Target[]) {
    const french = targets.map((target) => frenchOf(draft, target) ?? "");

    translator.run(async () => {
      const result = await translateAboutTexts(french);
      if (!result.ok) return result.message;

      targets.forEach((target, i) => lastFrench.current.set(keyOf(target), french[i]));
      setDraft((current) =>
        targets.reduce(
          // On ignore une réponse dépassée (le français a changé entre-temps).
          (next, target, i) =>
            frenchOf(next, target) === french[i] ? withEnglish(next, target, result.texts[i]) : next,
          current,
        ),
      );
      return null;
    });
  }

  function translateIfChanged(target: Target) {
    const french = frenchOf(draft, target) ?? "";
    if (translator.auto && french !== (lastFrench.current.get(keyOf(target)) ?? ""))
      translate([target]);
  }

  function translateAll() {
    translate([
      ...aboutFields.map(({ name }): Target => ({ kind: "field", name })),
      ...aboutLists.flatMap(({ name }) =>
        draft.lists[name].map((item): Target => ({ kind: "item", list: name, id: item.id })),
      ),
    ]);
  }

  function setField(locale: Locale, name: AboutFieldName, value: string) {
    setDraft((current) => ({
      ...current,
      text: { ...current.text, [locale]: { ...current.text[locale], [name]: value } },
    }));
  }

  function setList(list: AboutListName, update: (items: Item[]) => Item[]) {
    setDraft((current) => ({
      ...current,
      lists: { ...current.lists, [list]: update(current.lists[list]) },
    }));
  }

  function move(list: AboutListName, from: number, to: number) {
    setList(list, (items) => {
      const copy = [...items];
      copy.splice(to, 0, ...copy.splice(from, 1));
      return copy;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  const preview = (locale: Locale) => ({
    ...draft.text[locale],
    qualities: draft.lists.qualities.map((item) => item[locale]).filter(Boolean),
    languages: draft.lists.languages.map((item) => item[locale]).filter(Boolean),
  });

  return (
    <form onSubmit={handleSubmit} method="post" className="mt-6">
      <TranslationBar
        translator={translator}
        onTranslateAll={translateAll}
        note="Relisez le titre anglais : ses deux parties sont traduites séparément."
      />

      {/* Textes */}
      <div className="grid gap-8 md:grid-cols-2">
        {locales.map(({ locale, title }) => (
          <fieldset key={locale} className="min-w-0 space-y-5">
            <legend className="text-lg font-semibold">{title}</legend>

            {aboutFields.map((field) => {
              const props = {
                name: `${locale}.${field.name}`,
                value: draft.text[locale][field.name],
                maxLength: field.max,
                required: field.required,
                lang: locale,
                className: inputClass,
                onChange: (event: { target: { value: string } }) =>
                  setField(locale, field.name, event.target.value),
                onBlur: () => {
                  if (locale === "fr") translateIfChanged({ kind: "field", name: field.name });
                },
              };

              return (
                <label key={field.name} className="block text-sm">
                  {field.label}
                  {"rows" in field ? <textarea rows={field.rows} {...props} /> : <input {...props} />}
                </label>
              );
            })}
          </fieldset>
        ))}
      </div>

      {/* Listes : une ligne = un élément dans les deux langues */}
      {aboutLists.map((list) => (
        <fieldset key={list.name} className="mt-8">
          <legend className="text-lg font-semibold">{list.label}</legend>

          <ul className="mt-2 space-y-3">
            {draft.lists[list.name].map((item, index) => (
              <li key={item.id} className="flex flex-wrap items-end gap-2">
                {locales.map(({ locale, title }) => (
                  <input
                    key={locale}
                    name={`${locale}.${list.name}`}
                    aria-label={`${list.itemLabel} ${index + 1} — ${title}`}
                    placeholder={title}
                    value={item[locale]}
                    maxLength={maxItemLength}
                    required
                    lang={locale}
                    className={`${inputClass} min-w-0 flex-1`}
                    onChange={(event) => {
                      const { value } = event.target;
                      setList(list.name, (items) =>
                        items.map((other) =>
                          other.id === item.id ? { ...other, [locale]: value } : other,
                        ),
                      );
                    }}
                    onBlur={() => {
                      if (locale === "fr")
                        translateIfChanged({ kind: "item", list: list.name, id: item.id });
                    }}
                  />
                ))}
                <button type="button" aria-label="Monter" disabled={index === 0} onClick={() => move(list.name, index, index - 1)} className={smallButtonClass}>
                  ↑
                </button>
                <button type="button" aria-label="Descendre" disabled={index === draft.lists[list.name].length - 1} onClick={() => move(list.name, index, index + 1)} className={smallButtonClass}>
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => setList(list.name, (items) => items.filter((other) => other.id !== item.id))}
                  className={smallButtonClass}
                >
                  Supprimer
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            disabled={draft.lists[list.name].length >= maxListItems}
            onClick={() => {
              const id = `nouveau-${nextId.current++}`;
              setList(list.name, (items) => [...items, { id, fr: "", en: "" }]);
            }}
            className={`${smallButtonClass} mt-3`}
          >
            + Ajouter
          </button>
        </fieldset>
      ))}

      {/* Aperçu */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {locales.map(({ locale, title }) => (
          <div key={locale} className="min-w-0 rounded-xl border border-dashed border-line-strong bg-bg p-5 break-words">
            <span className="mb-4 block text-[10px] uppercase tracking-widest text-subtle">
              Aperçu — {title}
            </span>
            <p className="mb-6 text-3xl font-bold leading-tight">
              {draft.text[locale].title}
              <span className="text-accent"> {draft.text[locale].highlight}</span>
            </p>
            <AboutBody {...preview(locale)} />
          </div>
        ))}
      </div>

      <SaveBar state={state} pending={pending} disabled={translator.busy} />
    </form>
  );
}
