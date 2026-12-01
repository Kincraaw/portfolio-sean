import type { SaveState } from "../actions";

/** Barre d'enregistrement, toujours visible en bas de l'écran. */
export default function SaveBar({
  state,
  pending,
  dirty,
}: {
  state: SaveState;
  pending: boolean;
  dirty: boolean;
}) {
  // Un ancien « Enregistré » ne doit pas rester après une nouvelle modification.
  const message = pending || (dirty && state.ok) ? "" : state.message;

  return (
    <div className="sticky bottom-0 z-40 -mx-6 mt-8 flex flex-wrap items-center gap-4 border-t border-line-strong bg-card px-6 py-4">
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-accent px-6 py-3 font-semibold text-on-accent transition hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>

      {dirty && !pending && (
        <p className="text-sm text-amber-300">● Modifications non enregistrées</p>
      )}

      <p role="status" className={`text-sm ${state.ok ? "text-green-400" : "text-red-400"}`}>
        {message}
      </p>
    </div>
  );
}
