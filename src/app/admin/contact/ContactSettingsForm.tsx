"use client";

import { useState, type FormEvent } from "react";
import { lines, settingsLimits, type ContactPayload } from "@/lib/settings-fields";
import HeadingEditor from "../_components/HeadingEditor";
import LocalizedField from "../_components/LocalizedField";
import SaveBar from "../_components/SaveBar";
import { inputClass } from "../_components/styles";
import { useSave } from "../_components/useSave";
import { saveContact } from "./actions";

export default function ContactSettingsForm({ initial }: { initial: ContactPayload }) {
  const [draft, setDraft] = useState(initial);
  // Les sujets se saisissent un par ligne.
  const [subjects, setSubjects] = useState({
    fr: initial.subjects.fr.join("\n"),
    en: initial.subjects.en.join("\n"),
  });
  const { state, pending, dirty, save } = useSave({ draft, subjects });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save(() => saveContact({ ...draft, subjects: { fr: lines(subjects.fr), en: lines(subjects.en) } }));
  }

  return (
    <form onSubmit={handleSubmit} method="post" className="mt-6">
      <fieldset disabled={pending} className="min-w-0 space-y-6">
        <HeadingEditor
          headings={draft.headings}
          onChange={(headings) => setDraft((current) => ({ ...current, headings }))}
        />
        <LocalizedField
          label="Introduction (vide = masquée)"
          value={draft.intro}
          max={settingsLimits.contactIntro}
          rows={4}
          onChange={(intro) => setDraft((current) => ({ ...current, intro }))}
        />
        <LocalizedField
          label="Sujets du formulaire — un par ligne, même ordre"
          value={subjects}
          max={(settingsLimits.subject + 1) * settingsLimits.subjects}
          rows={6}
          onChange={(value) => setSubjects(value)}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            Email de contact (public)
            <input
              type="email"
              value={draft.email}
              maxLength={settingsLimits.email}
              className={inputClass}
              onChange={(event) => {
                const { value } = event.target;
                setDraft((current) => ({ ...current, email: value }));
              }}
            />
            <span className="mt-1 block text-xs text-subtle">
              Reçoit les messages du formulaire. Ne change pas l’email de connexion à l’admin.
            </span>
          </label>
          <label className="block text-sm">
            Nom d’utilisateur GitHub
            <input
              value={draft.githubUsername}
              maxLength={39}
              className={inputClass}
              onChange={(event) => {
                const { value } = event.target;
                setDraft((current) => ({ ...current, githubUsername: value }));
              }}
            />
          </label>
        </div>
      </fieldset>

      <SaveBar state={state} pending={pending} dirty={dirty} />
    </form>
  );
}
