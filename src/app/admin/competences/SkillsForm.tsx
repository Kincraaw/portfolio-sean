"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import SkillCardContent, { skillCardClass } from "@/components/ui/SkillCard";
import type { Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import {
  isCategory,
  skillCategories,
  skillLimits,
  type Heading,
  type SkillsPayload,
} from "@/lib/skill-fields";
import SaveBar from "../_components/SaveBar";
import { inputClass, smallButtonClass } from "../_components/styles";
import { saveSkills } from "./actions";

const languages: { locale: Locale; title: string }[] = [
  { locale: "fr", title: "Français" },
  { locale: "en", title: "Anglais" },
];

type Item = SkillsPayload["skills"][number] & { id: string };

export default function SkillsForm({
  initial,
  usage,
}: {
  initial: SkillsPayload;
  /** Pour chaque slug, les projets qui utilisent la compétence. */
  usage: Record<string, string[]>;
}) {
  const [headings, setHeadings] = useState(initial.headings);
  const [items, setItems] = useState<Item[]>(() =>
    initial.skills.map((skill) => ({ ...skill, id: skill.slug as string })),
  );
  const [openId, setOpenId] = useState<string | null>(null);
  const [state, setState] = useState({ ok: false, message: "" });
  const [pending, startTransition] = useTransition();
  const nextId = useRef(0);

  function update(id: string, change: Partial<Item>) {
    setItems((list) => list.map((item) => (item.id === id ? { ...item, ...change } : item)));
  }

  function move(from: number, to: number) {
    setItems((list) => {
      const copy = [...list];
      copy.splice(to, 0, ...copy.splice(from, 1));
      return copy;
    });
  }

  function add() {
    const id = `nouvelle-${nextId.current++}`;
    setItems((list) => [
      ...list,
      { id, slug: null, name: "", category: "frontend", description: { fr: "", en: "" } },
    ]);
    setOpenId(id);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: SkillsPayload = {
      headings,
      skills: items.map(({ slug, name, category, description }) => ({ slug, name, category, description })),
    };

    startTransition(async () => {
      try {
        const result = await saveSkills(payload);
        setState(result);
        // Les nouvelles compétences reçoivent leur adresse : on la mémorise.
        if (result.ok)
          setItems((list) => list.map((item, i) => ({ ...item, slug: result.slugs[i] })));
      } catch {
        setState({ ok: false, message: "L’enregistrement a échoué. Réessayez." });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} method="post" className="mt-6">
      {/* Saisie bloquée pendant l'enregistrement */}
      <fieldset disabled={pending} className="min-w-0">
        <h3 className="text-lg font-semibold">Titre de la section</h3>
        <div className="mt-3 grid gap-8 md:grid-cols-2">
          {languages.map(({ locale, title }) => (
            <div key={locale} className="space-y-4">
              {(
                [
                  ["title", "première partie"],
                  ["highlight", "partie en couleur"],
                ] satisfies [keyof Heading, string][]
              ).map(([key, label]) => (
                <label key={key} className="block text-sm">
                  {title} — {label}
                  <input
                    value={headings[locale][key]}
                    maxLength={skillLimits.title}
                    lang={locale}
                    className={inputClass}
                    onChange={(event) => {
                      const { value } = event.target;
                      setHeadings((current) => ({
                        ...current,
                        [locale]: { ...current[locale], [key]: value },
                      }));
                    }}
                  />
                </label>
              ))}
              <p className="rounded-xl border border-dashed border-line-strong bg-bg p-4 text-3xl font-bold break-words">
                {headings[locale].title}
                <span className="text-accent"> {headings[locale].highlight}</span>
              </p>
            </div>
          ))}
        </div>

        <h3 className="mt-10 text-lg font-semibold">Compétences ({items.length})</h3>
        <p className="mt-1 text-sm text-muted">
          Rien n’est publié, ajouts et suppressions compris, tant que vous n’avez pas cliqué sur
          Enregistrer.
        </p>

        <ul className="mt-4 space-y-3">
          {items.map((item, index) => {
            const used = (item.slug && usage[item.slug]) || [];
            const open = openId === item.id;
            const label = item.name || "Nouvelle compétence";

            return (
              <li key={item.id} className="rounded-xl border border-line p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span className="font-medium">
                      {open ? "▾" : "▸"} {index + 1}. {label}
                    </span>
                    <span className="ml-2 text-xs text-subtle">
                      {skillCategories[item.category].fr}
                    </span>
                  </button>
                  <button type="button" aria-label={`Monter ${label}`} disabled={index === 0} onClick={() => move(index, index - 1)} className={smallButtonClass}>
                    ↑
                  </button>
                  <button type="button" aria-label={`Descendre ${label}`} disabled={index === items.length - 1} onClick={() => move(index, index + 1)} className={smallButtonClass}>
                    ↓
                  </button>
                  <button
                    type="button"
                    disabled={used.length > 0}
                    onClick={() => setItems((list) => list.filter((other) => other.id !== item.id))}
                    className={smallButtonClass}
                  >
                    Supprimer
                  </button>
                </div>

                {used.length > 0 && (
                  <p className="mt-1 text-xs text-subtle">
                    Suppression impossible, utilisée par : {used.join(", ")}
                  </p>
                )}

                {open && (
                  <div className="mt-4 border-t border-line pt-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="block text-sm">
                        Nom
                        <input
                          value={item.name}
                          maxLength={skillLimits.name}
                          className={inputClass}
                          onChange={(event) => update(item.id, { name: event.target.value })}
                        />
                      </label>
                      <label className="block text-sm">
                        Catégorie
                        <select
                          value={item.category}
                          className={`${inputClass} bg-card`}
                          onChange={(event) => {
                            const { value } = event.target;
                            if (isCategory(value)) update(item.id, { category: value });
                          }}
                        >
                          {Object.entries(skillCategories).map(([key, names]) => (
                            <option key={key} value={key}>
                              {names.fr}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="mt-4 grid gap-8 md:grid-cols-2">
                      {languages.map(({ locale, title }) => {
                        const count = used.length;
                        const t = dictionaries[locale].skills;

                        return (
                          <div key={locale} className="min-w-0">
                            <label className="block text-sm">
                              Description — {title}
                              <textarea
                                rows={5}
                                value={item.description[locale]}
                                maxLength={skillLimits.description}
                                lang={locale}
                                className={inputClass}
                                onChange={(event) =>
                                  update(item.id, {
                                    description: { ...item.description, [locale]: event.target.value },
                                  })
                                }
                              />
                            </label>

                            <div className="mt-3 rounded-xl border border-dashed border-line-strong bg-bg p-4 break-words">
                              <span className="mb-3 block text-[10px] uppercase tracking-widest text-subtle">
                                Aperçu — {title}
                              </span>
                              <div className={skillCardClass}>
                                <SkillCardContent
                                  position={index + 1}
                                  category={skillCategories[item.category][locale]}
                                  name={item.name}
                                  projects={count === 0 ? t.noProject : t.projectCount(count)}
                                />
                              </div>
                              <p className="mt-4 text-lg leading-8 text-muted">
                                {item.description[locale]}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <button type="button" disabled={items.length >= skillLimits.count} onClick={add} className={`${smallButtonClass} mt-4`}>
          + Ajouter une compétence
        </button>
      </fieldset>

      <SaveBar state={state} pending={pending} />
    </form>
  );
}
