import type { SaveState } from "../actions";

export default function SaveBar({
  state,
  pending,
}: {
  state: SaveState;
  pending: boolean;
}) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-4">
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-accent px-6 py-3 font-semibold text-on-accent transition hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>

      <p role="status" className={`text-sm ${state.ok ? "text-green-400" : "text-red-400"}`}>
        {pending ? "" : state.message}
      </p>
    </div>
  );
}
