"use client";

import { useRef, useState, type FormEvent } from "react";
import { TimelineCard } from "@/components/ui/TimelineCard";
import {
  maxEntries,
  timelineKinds,
  timelineTexts,
  type ExperiencePayload,
  type TimelineEntry,
} from "@/lib/settings-fields";
import HeadingEditor from "../_components/HeadingEditor";
import LocalizedField from "../_components/LocalizedField";
import SaveBar from "../_components/SaveBar";
import SortableList from "../_components/SortableList";
import { smallButtonClass } from "../_components/styles";
import { useSave } from "../_components/useSave";
import { saveExperience } from "./actions";

type Item = TimelineEntry & { id: string };
type List = "jobs" | "education";

const withIds = (entries: TimelineEntry[], list: List) =>
  entries.map((entry, i) => ({ ...entry, id: `${list}-${i}` }));

export default function ExperienceForm({ initial }: { initial: ExperiencePayload }) {
  const [headings, setHeadings] = useState(initial.headings);
  const [lists, setLists] = useState<Record<List, Item[]>>(() => ({
    jobs: withIds(initial.jobs, "jobs"),
    education: withIds(initial.education, "education"),
  }));
  const [openId, setOpenId] = useState<string | null>(null);
  const { state, pending, dirty, save } = useSave({ headings, lists });
  const nextId = useRef(0);

  function setList(list: List, change: (items: Item[]) => Item[]) {
    setLists((current) => ({ ...current, [list]: change(current[list]) }));
  }

  function move(list: List, from: number, to: number) {
    setList(list, (items) => {
      const copy = [...items];
      copy.splice(to, 0, ...copy.splice(from, 1));
      return copy;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const strip = (items: Item[]) =>
      items.map(({ title, place, period, details }) => ({ title, place, period, details }));
    save(() =>
      saveExperience({ headings, jobs: strip(lists.jobs), education: strip(lists.education) }),
    );
  }

  return (
    <form onSubmit={handleSubmit} method="post" className="mt-6">
      <fieldset disabled={pending} className="min-w-0">
        <HeadingEditor headings={headings} onChange={setHeadings} />
        <p className="mt-6 text-sm text-muted">
          Les éléments s’affichent dans l’ordre de la liste : placez le plus récent en haut. Rien
          n’est publié tant que vous n’avez pas cliqué sur Enregistrer.
        </p>

        {timelineKinds.map(({ list, label, add }) => (
          <div key={list} className="mt-8">
            <h3 className="text-lg font-semibold">
              {label} ({lists[list].length})
            </h3>

            <SortableList
              items={lists[list]}
              onReorder={(items) => setList(list, () => items)}
              labelOf={(item) => item.title.fr || "Nouvel élément"}
              disabled={pending}
            >
              {(item, index) => {
                const open = openId === item.id;
                const name = item.title.fr || "Nouvel élément";

                return (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : item.id)} className="min-w-0 flex-1 text-left">
                        <span className="font-medium">
                          {open ? "▾" : "▸"} {name}
                        </span>
                        <span className="ml-2 text-xs text-subtle">{item.place.fr}</span>
                      </button>
                      <button type="button" aria-label={`Monter ${name}`} disabled={index === 0} onClick={() => move(list, index, index - 1)} className={smallButtonClass}>
                        ↑
                      </button>
                      <button type="button" aria-label={`Descendre ${name}`} disabled={index === lists[list].length - 1} onClick={() => move(list, index, index + 1)} className={smallButtonClass}>
                        ↓
                      </button>
                      <button
                        type="button"
                        className={smallButtonClass}
                        onClick={() => {
                          if (window.confirm(`Supprimer « ${name} » ?`))
                            setList(list, (items) => items.filter((other) => other.id !== item.id));
                        }}
                      >
                        Supprimer
                      </button>
                    </div>

                    {open && (
                      <div className="mt-4 space-y-4 border-t border-line pt-4">
                        {timelineTexts.map((field) => (
                          <LocalizedField
                            key={field.name}
                            label={field.label}
                            value={item[field.name]}
                            max={field.max}
                            rows={"rows" in field ? field.rows : undefined}
                            onChange={(value) =>
                              setList(list, (items) =>
                                items.map((other) =>
                                  other.id === item.id ? { ...other, [field.name]: value } : other,
                                ),
                              )
                            }
                          />
                        ))}
                        <div className="grid gap-4 md:grid-cols-2">
                          {(["fr", "en"] as const).map((locale) => (
                            <div key={locale} className="min-w-0 rounded-xl border border-dashed border-line-strong bg-bg p-4 break-words">
                              <span className="mb-3 block text-[10px] uppercase tracking-widest text-subtle">
                                Aperçu — {locale === "fr" ? "Français" : "Anglais"}
                              </span>
                              <TimelineCard entry={item} locale={locale} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              }}
            </SortableList>

            <button
              type="button"
              disabled={lists[list].length >= maxEntries}
              className={`${smallButtonClass} mt-3`}
              onClick={() => {
                const id = `nouveau-${nextId.current++}`;
                const empty = { fr: "", en: "" };
                // Ajouté en haut : le plus récent en premier.
                setList(list, (items) => [{ id, title: empty, place: empty, period: empty, details: empty }, ...items]);
                setOpenId(id);
              }}
            >
              {add}
            </button>
          </div>
        ))}
      </fieldset>

      <SaveBar state={state} pending={pending} dirty={dirty} />
    </form>
  );
}
