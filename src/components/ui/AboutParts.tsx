// Éléments de la section « À propos », partagés entre le site et l'admin.
import { Languages, MapPin } from "lucide-react";

/** Affiche **ce texte** en gras. Aucun HTML saisi n'est interprété. */
export function RichText({ text }: { text: string }) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, index) =>
    index % 2 ? (
      <strong key={index} className="font-semibold text-fg-soft">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

export function AboutBody({
  p1,
  p2,
  p3,
  region,
  qualities,
  languages,
}: {
  p1: string;
  p2: string;
  p3: string;
  region: string;
  qualities: string[];
  languages: string[];
}) {
  return (
    <>
      {[p1, p2, p3].filter(Boolean).map((paragraph, index) => (
        <p key={index} className="mt-5 leading-8 text-muted first:mt-0">
          <RichText text={paragraph} />
        </p>
      ))}

      {qualities.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-2">
          {qualities.map((quality, index) => (
            <li
              key={index}
              className="rounded-full border border-accent/30 bg-accent/5 px-4 py-1.5 text-sm text-accent-soft"
            >
              {quality}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted">
        {region && (
          <span className="flex items-center gap-2">
            <MapPin size={16} className="text-accent" aria-hidden="true" />
            {region}
          </span>
        )}
        {languages.length > 0 && (
          <span className="flex items-center gap-2">
            <Languages size={16} className="text-accent" aria-hidden="true" />
            {languages.join(" · ")}
          </span>
        )}
      </div>
    </>
  );
}
