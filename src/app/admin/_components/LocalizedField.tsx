import type { Locale, Localized } from "@/i18n/config";
import { inputClass } from "./styles";

const languages: { locale: Locale; title: string }[] = [
  { locale: "fr", title: "Français" },
  { locale: "en", title: "Anglais" },
];

/** Le même champ en français et en anglais, côte à côte. */
export default function LocalizedField({
  label,
  value,
  onChange,
  max,
  rows,
}: {
  label: string;
  value: Localized;
  onChange: (value: Localized) => void;
  max: number;
  /** Nombre de lignes ; sans cette valeur, champ sur une ligne */
  rows?: number;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {languages.map(({ locale, title }) => {
        const props = {
          value: value[locale],
          maxLength: max,
          lang: locale,
          className: inputClass,
          onChange: (event: { target: { value: string } }) =>
            onChange({ ...value, [locale]: event.target.value }),
        };
        return (
          <label key={locale} className="block min-w-0 text-sm">
            {label} — {title}
            {rows ? <textarea rows={rows} {...props} /> : <input {...props} />}
          </label>
        );
      })}
    </div>
  );
}
