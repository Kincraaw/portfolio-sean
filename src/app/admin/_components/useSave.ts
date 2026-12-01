"use client";

import { useEffect, useState, useTransition } from "react";
import type { SaveState } from "../actions";
import { setUnsaved } from "./unsaved";

// Les identifiants techniques ne comptent pas comme une modification :
// un nouvel élément reçoit son adresse au moment de l'enregistrement.
const serialize = (value: unknown) =>
  JSON.stringify(value, (key, item) => (key === "id" || key === "slug" ? undefined : item));

/**
 * Enregistrement d'un formulaire. `content` est la saisie en cours : on la
 * compare à la dernière version enregistrée pour savoir s'il reste à sauver.
 */
export function useSave(content: unknown) {
  const [state, setState] = useState<SaveState>({ ok: false, message: "" });
  const [pending, startTransition] = useTransition();
  const current = serialize(content);
  const [saved, setSaved] = useState(current);
  const dirty = current !== saved;

  useEffect(() => {
    setUnsaved(dirty);
    if (!dirty) return;

    // Fermeture ou rechargement de l'onglet : alerte du navigateur.
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      setUnsaved(false);
    };
  }, [dirty]);

  function save(action: () => Promise<SaveState>) {
    const sent = current;
    startTransition(async () => {
      try {
        const result = await action();
        setState(result);
        // Ce qui a été tapé pendant l'envoi reste à enregistrer.
        if (result.ok) setSaved(sent);
      } catch {
        setState({ ok: false, message: "L’enregistrement a échoué. Réessayez." });
      }
    });
  }

  return { state, pending, dirty, save };
}
