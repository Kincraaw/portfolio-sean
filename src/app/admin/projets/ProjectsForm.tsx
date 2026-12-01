"use client";

import { useRef, useState, type FormEvent } from "react";
import ProjectCardContent, { projectCardClass } from "@/components/ui/ProjectCard";
import type { Locale } from "@/i18n/config";
import {
  projectLimits,
  projectLinks,
  projectTexts,
  type ProjectsPayload,
} from "@/lib/project-fields";
import HeadingEditor from "../_components/HeadingEditor";
import SaveBar from "../_components/SaveBar";
import SortableList from "../_components/SortableList";
import { useSave } from "../_components/useSave";
import { inputClass, smallButtonClass } from "../_components/styles";
import { saveProjects } from "./actions";
import ImageField from "./ImageField";

const languages: { locale: Locale; title: string }[] = [
  { locale: "fr", title: "Français" },
  { locale: "en", title: "Anglais" },
];

type Item = ProjectsPayload["projects"][number] & { id: string };

export default function ProjectsForm({
  initial,
  skills,
}: {
  initial: ProjectsPayload;
  skills: { slug: string; name: string }[];
}) {
  const [headings, setHeadings] = useState(initial.headings);
  const [items, setItems] = useState<Item[]>(() =>
    initial.projects.map((project) => ({ ...project, id: project.slug as string })),
  );
  const [openId, setOpenId] = useState<string | null>(null);
  const [uploads, setUploads] = useState(0);
  const { state, pending, dirty, save } = useSave({ headings, items });
  const nextId = useRef(0);

  function update(id: string, change: (item: Item) => Partial<Item>) {
    setItems((list) => list.map((item) => (item.id === id ? { ...item, ...change(item) } : item)));
  }

  function move(from: number, to: number) {
    setItems((list) => {
      const copy = [...list];
      copy.splice(to, 0, ...copy.splice(from, 1));
      return copy;
    });
  }

  function add() {
    const id = `nouveau-${nextId.current++}`;
    const empty = { fr: "", en: "" };
    setItems((list) => [
      ...list,
      { id, slug: null, title: empty, context: empty, period: "", summary: empty, description: empty, skills: [], github: "", demo: "", image: "" },
    ]);
    setOpenId(id);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploads > 0) return;
    const payload: ProjectsPayload = {
      headings,
      projects: items.map((item) => {
        const { slug, title, context, period, summary, description, skills, github, demo, image } = item;
        return { slug, title, context, period, summary, description, skills, github, demo, image };
      }),
    };

    save(async () => {
      const result = await saveProjects(payload);
      // Les nouveaux projets reçoivent leur adresse : on la mémorise.
      if (result.ok) setItems((list) => list.map((item, i) => ({ ...item, slug: result.slugs[i] })));
      return result;
    });
  }

  return (
    <form onSubmit={handleSubmit} method="post" className="mt-6">
      <fieldset disabled={pending} className="min-w-0">
        <HeadingEditor headings={headings} onChange={setHeadings} />

        <h3 className="mt-10 text-lg font-semibold">Projets ({items.length})</h3>
        <p className="mt-1 text-sm text-muted">
          Rien n’est publié, ajouts et suppressions compris, tant que vous n’avez pas cliqué sur
          Enregistrer.
        </p>

        <SortableList
          items={items}
          onReorder={setItems}
          labelOf={(item) => item.title.fr || "Nouveau projet"}
          disabled={pending || uploads > 0}
        >
          {(item, index) => {
            const open = openId === item.id;
            const label = item.title.fr || "Nouveau projet";

            return (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="min-w-0 flex-1 text-left font-medium"
                  >
                    {open ? "▾" : "▸"} {index + 1}. {label}
                  </button>
                  <button type="button" aria-label={`Monter ${label}`} disabled={index === 0 || uploads > 0} onClick={() => move(index, index - 1)} className={smallButtonClass}>
                    ↑
                  </button>
                  <button type="button" aria-label={`Descendre ${label}`} disabled={index === items.length - 1 || uploads > 0} onClick={() => move(index, index + 1)} className={smallButtonClass}>
                    ↓
                  </button>
                  <button
                    type="button"
                    disabled={uploads > 0}
                    onClick={() => {
                      if (window.confirm(`Supprimer « ${label} » ?`))
                        setItems((list) => list.filter((other) => other.id !== item.id));
                    }}
                    className={smallButtonClass}
                  >
                    Supprimer
                  </button>
                </div>

                {/* Masqué plutôt que retiré : un envoi d'image en cours n'est pas perdu */}
                <div hidden={!open} className="mt-4 space-y-6 border-t border-line pt-4">
                  <div className="grid gap-8 md:grid-cols-2">
                    {languages.map(({ locale, title }) => (
                      <fieldset key={locale} className="min-w-0 space-y-4">
                        <legend className="font-semibold">{title}</legend>
                        {projectTexts.map((field) => {
                          const props = {
                            value: item[field.name][locale],
                            maxLength: field.max,
                            lang: locale,
                            className: inputClass,
                            onChange: (event: { target: { value: string } }) => {
                              const { value } = event.target;
                              update(item.id, (current) => ({
                                [field.name]: { ...current[field.name], [locale]: value },
                              }));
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

                  <div className="grid gap-4 md:grid-cols-3">
                    <label className="block text-sm">
                      Période
                      <input
                        value={item.period}
                        maxLength={projectLimits.period}
                        placeholder="2025 — 2026"
                        className={inputClass}
                        onChange={(event) => {
                          const { value } = event.target;
                          update(item.id, () => ({ period: value }));
                        }}
                      />
                    </label>
                    {projectLinks.map((link) => (
                      <label key={link.name} className="block text-sm">
                        {link.label}
                        <input
                          type="url"
                          value={item[link.name]}
                          maxLength={projectLimits.url}
                          placeholder="https://"
                          className={inputClass}
                          onChange={(event) => {
                            const { value } = event.target;
                            update(item.id, () => ({ [link.name]: value }));
                          }}
                        />
                      </label>
                    ))}
                  </div>

                  <fieldset>
                    <legend className="text-sm">Technologies (affichées dans l’ordre où vous les cochez)</legend>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                      {skills.map((skill) => (
                        <label key={skill.slug} className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={item.skills.includes(skill.slug)}
                            onChange={(event) => {
                              const { checked } = event.target;
                              update(item.id, (current) => ({
                                skills: checked
                                  ? [...current.skills, skill.slug]
                                  : current.skills.filter((slug) => slug !== skill.slug),
                              }));
                            }}
                          />
                          {skill.name}
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <ImageField
                    image={item.image}
                    onChange={(image) => update(item.id, () => ({ image }))}
                    onBusy={(change) => setUploads((count) => count + change)}
                  />

                  {open && (
                    <div className="grid gap-6 md:grid-cols-2">
                      {languages.map(({ locale, title }) => (
                        <div key={locale} className="min-w-0 rounded-xl border border-dashed border-line-strong bg-bg p-4 break-words">
                          <span className="mb-3 block text-[10px] uppercase tracking-widest text-subtle">
                            Aperçu de la carte — {title}
                          </span>
                          <div className={projectCardClass}>
                            <ProjectCardContent
                              position={index + 1}
                              title={item.title[locale]}
                              context={item.context[locale]}
                              period={item.period}
                              summary={item.summary[locale]}
                              image={item.image}
                            >
                              <ul className="flex flex-wrap gap-2">
                                {item.skills.map((slug) => (
                                  <li key={slug} className="rounded-full border border-line-strong px-3 py-1 text-xs text-muted">
                                    {skills.find((skill) => skill.slug === slug)?.name}
                                  </li>
                                ))}
                              </ul>
                            </ProjectCardContent>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            );
          }}
        </SortableList>

        <button type="button" disabled={items.length >= projectLimits.count} onClick={add} className={`${smallButtonClass} mt-4`}>
          + Ajouter un projet
        </button>
      </fieldset>

      {uploads > 0 && <p className="mt-4 text-sm text-muted">Envoi d’image en cours : patientez avant d’enregistrer.</p>}
      <SaveBar state={state} pending={pending} dirty={dirty} />
    </form>
  );
}
