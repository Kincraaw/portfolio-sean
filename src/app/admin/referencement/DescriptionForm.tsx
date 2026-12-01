"use client";

import { useState, type FormEvent } from "react";
import type { Localized } from "@/i18n/config";
import { settingsLimits } from "@/lib/settings-fields";
import LocalizedField from "../_components/LocalizedField";
import SaveBar from "../_components/SaveBar";
import { useSave } from "../_components/useSave";
import { saveDescription } from "./actions";

export default function DescriptionForm({ initial }: { initial: Localized }) {
  const [description, setDescription] = useState(initial);
  const { state, pending, dirty, save } = useSave(description);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save(() => saveDescription(description));
  }

  return (
    <form onSubmit={handleSubmit} method="post" className="mt-6">
      <p className="mb-4 text-sm text-muted">
        Ce texte n’apparaît pas sur la page : il peut être affiché par les moteurs de recherche et
        les aperçus quand le lien est partagé. Environ 150 caractères est une bonne longueur. Les
        services mettent parfois du temps à rafraîchir leurs aperçus.
      </p>
      <fieldset disabled={pending} className="min-w-0">
        <LocalizedField
          label="Description"
          value={description}
          max={settingsLimits.description}
          rows={5}
          onChange={setDescription}
        />
      </fieldset>
      <p className="mt-2 text-xs text-subtle">
        Longueur : {description.fr.length} (FR) · {description.en.length} (EN)
      </p>
      <SaveBar state={state} pending={pending} dirty={dirty} />
    </form>
  );
}
