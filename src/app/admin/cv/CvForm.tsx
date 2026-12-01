"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { fileUrl, maxFileBytes } from "@/lib/files";
import { settingsLimits, type CvPayload } from "@/lib/settings-fields";
import HeadingEditor from "../_components/HeadingEditor";
import LocalizedField from "../_components/LocalizedField";
import SaveBar from "../_components/SaveBar";
import { smallButtonClass } from "../_components/styles";
import { useSave } from "../_components/useSave";
import { saveCv, uploadCv } from "./actions";

export default function CvForm({
  initial,
  originalPath,
}: {
  initial: CvPayload;
  /** CV livré avec le code, utilisé tant qu'aucun PDF n'est envoyé */
  originalPath: string;
}) {
  const [draft, setDraft] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const { state, pending, dirty, save } = useSave(draft);
  const preview = draft.file ? fileUrl(draft.file) : originalPath;

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (file.size > maxFileBytes) {
      setMessage("Fichier trop lourd : 4 Mo maximum.");
      return;
    }

    setUploading(true);
    setMessage("Envoi en cours…");
    try {
      const data = new FormData();
      data.set("cv", file);
      const result = await uploadCv(data);
      if (result.ok) setDraft((current) => ({ ...current, file: result.name }));
      setMessage(result.ok ? "CV envoyé. Vérifiez l’aperçu, puis cliquez sur Enregistrer." : result.message);
    } catch {
      setMessage("L’envoi a échoué. Réessayez.");
    } finally {
      setUploading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!uploading) save(() => saveCv(draft));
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
          max={settingsLimits.cvIntro}
          rows={2}
          onChange={(intro) => setDraft((current) => ({ ...current, intro }))}
        />

        <div>
          <h3 className="text-lg font-semibold">Fichier PDF</h3>
          <p className="mt-1 text-sm text-muted">
            4 Mo maximum. Le PDF est public : n’y mettez que les informations que vous acceptez de
            diffuser (téléphone, adresse…).
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <input type="file" accept="application/pdf" aria-label="Choisir un PDF" onChange={handleFile} disabled={uploading} className="text-sm" />
            {draft.file && (
              <button
                type="button"
                className={smallButtonClass}
                onClick={() => {
                  setDraft((current) => ({ ...current, file: "" }));
                  setMessage("Retour au CV d’origine. Cliquez sur Enregistrer pour publier.");
                }}
              >
                Revenir au CV d’origine
              </button>
            )}
          </div>
          <p role="status" className="mt-2 text-sm text-muted">
            {message}
          </p>
          <iframe src={`${preview}#toolbar=0`} title="Aperçu du CV" className="mt-3 h-[600px] w-full rounded-xl border border-line bg-white" />
          <a href={preview} target="_blank" className="mt-2 inline-block text-sm text-accent hover:underline">
            Ouvrir le PDF ↗
          </a>
        </div>
      </fieldset>

      <SaveBar state={state} pending={pending} dirty={dirty} />
    </form>
  );
}
