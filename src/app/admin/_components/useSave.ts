"use client";

import { useState, useTransition } from "react";
import type { SaveState } from "../actions";

/** Enregistrement d'un formulaire : état d'attente et message de retour. */
export function useSave() {
  const [state, setState] = useState<SaveState>({ ok: false, message: "" });
  const [pending, startTransition] = useTransition();

  function save(action: () => Promise<SaveState>) {
    startTransition(async () => {
      try {
        setState(await action());
      } catch {
        setState({ ok: false, message: "L’enregistrement a échoué. Réessayez." });
      }
    });
  }

  return { state, pending, save };
}
