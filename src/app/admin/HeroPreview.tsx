// Aperçu d'un champ, avec le même style que sur le site.
import {
  greetingClass,
  HeroBadge,
  HeroTitleText,
  introClass,
  titleClass,
} from "@/components/ui/HeroParts";
import type { HeroFieldName, HeroText } from "@/lib/hero-fields";

function renderField(field: HeroFieldName, text: HeroText) {
  switch (field) {
    case "availability":
      return text.availability.trim() ? (
        <HeroBadge text={text.availability} />
      ) : (
        <p className="text-sm italic text-subtle">Le badge sera masqué.</p>
      );
    case "hello":
      return <p className={greetingClass}>{text.hello}</p>;
    case "intro":
      return <p className={introClass}>{text.intro}</p>;
    default:
      return (
        <p className={titleClass}>
          <HeroTitleText {...text} focus={field} />
        </p>
      );
  }
}

export default function HeroPreview({ field, text }: { field: HeroFieldName; text: HeroText }) {
  return (
    <div className="mt-2 rounded-xl border border-dashed border-line-strong bg-bg p-4 break-words">
      <span className="mb-3 block text-[10px] uppercase tracking-widest text-subtle">
        Aperçu
      </span>
      {renderField(field, text)}
    </div>
  );
}
