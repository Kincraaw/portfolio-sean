import { smallButtonClass } from "./styles";
import type { useTranslator } from "./useTranslator";

export default function TranslationBar({
  translator,
  onTranslateAll,
  note,
}: {
  translator: ReturnType<typeof useTranslator>;
  onTranslateAll: () => void;
  note?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-line p-4 text-sm">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={translator.auto}
          onChange={(event) => translator.setAuto(event.target.checked)}
        />
        Traduire automatiquement en anglais
      </label>
      <button type="button" onClick={onTranslateAll} disabled={translator.busy} className={smallButtonClass}>
        Tout retraduire
      </button>
      <span role="status" className={translator.error ? "text-red-400" : "text-muted"}>
        {translator.busy ? "Traduction en cours…" : translator.error}
      </span>
      <p className="w-full text-muted">
        La traduction se lance quand vous quittez un champ français modifié. Elle remplace le champ
        anglais, que vous pouvez corriger avant d’enregistrer. {note}
      </p>
    </div>
  );
}
