// Une étape du parcours, partagée entre le site et l'aperçu de l'admin.
import type { Locale } from "@/i18n/config";
import { lines, type TimelineEntry } from "@/lib/settings-fields";

export function TimelineCard({ entry, locale }: { entry: TimelineEntry; locale: Locale }) {
  const details = lines(entry.details[locale]);

  return (
    <>
      <p className="text-xs uppercase tracking-wider text-subtle">{entry.period[locale]}</p>
      <h4 className="mt-2 text-lg font-semibold text-fg">{entry.title[locale]}</h4>
      <p className="text-sm font-medium text-accent">{entry.place[locale]}</p>

      {details.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-sm leading-6 text-muted">
          {details.map((detail, index) => (
            <li key={index} className="flex gap-2">
              <span aria-hidden="true" className="text-accent">
                ›
              </span>
              {detail}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
