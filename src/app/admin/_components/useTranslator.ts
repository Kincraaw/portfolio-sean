"use client";

import { useState } from "react";

const failure = "La traduction a échoué. Vos textes n’ont pas été modifiés.";

/** État de la traduction automatique, commun aux formulaires. */
export function useTranslator() {
  const [auto, setAuto] = useState(true);
  const [running, setRunning] = useState(0);
  const [error, setError] = useState("");

  /** `task` renvoie un message d'erreur, ou null si tout s'est bien passé. */
  async function run(task: () => Promise<string | null>) {
    setRunning((count) => count + 1);
    setError("");
    try {
      const message = await task();
      if (message) setError(message);
    } catch {
      setError(failure);
    } finally {
      setRunning((count) => count - 1);
    }
  }

  return { auto, setAuto, busy: running > 0, error, run };
}
