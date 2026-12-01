import type { Localized, Locale } from "@/i18n/config";
import { skillLimits, type Heading } from "@/lib/skill-fields";
import { inputClass } from "./styles";

const languages: { locale: Locale; title: string }[] = [
  { locale: "fr", title: "Français" },
  { locale: "en", title: "Anglais" },
];

export default function HeadingEditor({
  headings,
  onChange,
}: {
  headings: Localized<Heading>;
  onChange: (headings: Localized<Heading>) => void;
}) {
  return (
    <>
      <h3 className="text-lg font-semibold">Titre de la section</h3>
      <div className="mt-3 grid gap-8 md:grid-cols-2">
        {languages.map(({ locale, title }) => (
          <div key={locale} className="min-w-0 space-y-4">
            {(
              [
                ["title", "première partie"],
                ["highlight", "partie en couleur"],
              ] satisfies [keyof Heading, string][]
            ).map(([key, label]) => (
              <label key={key} className="block text-sm">
                {title} — {label}
                <input
                  value={headings[locale][key]}
                  maxLength={skillLimits.title}
                  lang={locale}
                  className={inputClass}
                  onChange={(event) =>
                    onChange({
                      ...headings,
                      [locale]: { ...headings[locale], [key]: event.target.value },
                    })
                  }
                />
              </label>
            ))}
            <p className="rounded-xl border border-dashed border-line-strong bg-bg p-4 text-3xl font-bold break-words">
              {headings[locale].title}
              <span className="text-accent"> {headings[locale].highlight}</span>
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
