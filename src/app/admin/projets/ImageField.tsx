"use client";

import { useState, type ChangeEvent } from "react";
import { ProjectImage } from "@/components/ui/ProjectCard";
import { maxImageBytes } from "@/lib/project-fields";
import { smallButtonClass } from "../_components/styles";
import { uploadImage } from "./actions";

export default function ImageField({
  image,
  onChange,
  onBusy,
}: {
  image: string;
  onChange: (name: string) => void;
  /** Signale un envoi en cours (+1 au début, -1 à la fin) */
  onBusy: (change: 1 | -1) => void;
}) {
  const [message, setMessage] = useState("");

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    input.value = ""; // permet de choisir de nouveau le même fichier
    if (!file) return;

    // Contrôle avant l'envoi ; le serveur revérifie.
    if (file.size > maxImageBytes) {
      setMessage("Image trop lourde : 4 Mo maximum.");
      return;
    }

    setMessage("Envoi en cours…");
    onBusy(1);
    try {
      const data = new FormData();
      data.set("image", file);
      const result = await uploadImage(data);
      if (result.ok) onChange(result.name);
      setMessage(result.ok ? "Image envoyée. Cliquez sur Enregistrer pour la publier." : result.message);
    } catch {
      setMessage("L’envoi a échoué. Réessayez.");
    } finally {
      onBusy(-1);
    }
  }

  return (
    <div>
      <p className="text-sm">Image (facultative) — PNG, JPEG ou WebP, 4 Mo maximum</p>
      <p className="mt-1 text-xs text-subtle">
        Format conseillé : paysage 16:9. Les bords d’une image d’un autre format sont rognés.
      </p>

      {image && <ProjectImage name={image} alt="Image du projet" className="mt-3 max-w-md" />}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-label="Choisir une image"
          onChange={handleFile}
          className="text-sm"
        />
        {image && (
          <button
            type="button"
            className={smallButtonClass}
            onClick={() => {
              onChange("");
              setMessage("Image retirée. Cliquez sur Enregistrer pour publier.");
            }}
          >
            Retirer l’image
          </button>
        )}
      </div>

      <p role="status" className="mt-2 text-sm text-muted">
        {message}
      </p>
    </div>
  );
}
