"use client";

import { useRef, useState, type FormEvent } from "react";
import { interestIcons } from "@/components/ui/interest-icons";
import {
  iconNames,
  interestLimits,
  isIcon,
  type Interest,
} from "@/lib/interest-fields";
import LocalizedField from "../_components/LocalizedField";
import SaveBar from "../_components/SaveBar";
import SortableList from "../_components/SortableList";
import { inputClass, smallButtonClass } from "../_components/styles";
import { useSave } from "../_components/useSave";
import { updateInterests } from "./actions";

type Item = Interest & { id: string };

export default function InterestsForm({ initial }: { initial: Interest[] }) {
  const [items, setItems] = useState<Item[]>(() =>
    initial.map((item, i) => ({ ...item, id: `interet-${i}` })),
  );
  const { state, pending, dirty, save } = useSave(items);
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save(() => updateInterests(items.map(({ label, icon }) => ({ label, icon }))));
  }

  return (
    <form onSubmit={handleSubmit} method="post" className="mt-6">
      <p className="text-sm text-muted">
        De 1 à {interestLimits.count} éléments, affichés autour de l’atome et dans sa légende.
      </p>

      <fieldset disabled={pending} className="min-w-0">
        <SortableList
          items={items}
          onReorder={setItems}
          labelOf={(item) => item.label.fr || "Nouvel élément"}
          disabled={pending}
        >
          {(item, index) => {
            const Icon = interestIcons[item.icon];
            const name = item.label.fr || "Nouvel élément";

            return (
              <div className="space-y-3">
                <LocalizedField
                  label="Nom"
                  value={item.label}
                  max={interestLimits.label}
                  onChange={(label) => update(item.id, { label })}
                />
                <div className="flex flex-wrap items-end gap-2">
                  <label className="block text-sm">
                    Icône
                    <select
                      value={item.icon}
                      className={`${inputClass} bg-card`}
                      onChange={(event) => {
                        const { value } = event.target;
                        if (isIcon(value)) update(item.id, { icon: value });
                      }}
                    >
                      {Object.entries(iconNames).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  {/* Aperçu de l'icône */}
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/40 text-accent">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span className="flex-1" />
                  <button type="button" aria-label={`Monter ${name}`} disabled={index === 0} onClick={() => move(index, index - 1)} className={smallButtonClass}>
                    ↑
                  </button>
                  <button type="button" aria-label={`Descendre ${name}`} disabled={index === items.length - 1} onClick={() => move(index, index + 1)} className={smallButtonClass}>
                    ↓
                  </button>
                  <button
                    type="button"
                    disabled={items.length <= 1}
                    onClick={() => setItems((list) => list.filter((other) => other.id !== item.id))}
                    className={smallButtonClass}
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            );
          }}
        </SortableList>

        <button
          type="button"
          disabled={items.length >= interestLimits.count}
          className={`${smallButtonClass} mt-4`}
          onClick={() => {
            const id = `nouveau-${nextId.current++}`;
            setItems((list) => [...list, { id, label: { fr: "", en: "" }, icon: "globe" }]);
          }}
        >
          + Ajouter
        </button>
      </fieldset>

      <SaveBar state={state} pending={pending} dirty={dirty} />
    </form>
  );
}
