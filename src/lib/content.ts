// Lecture et écriture du contenu du site (côté serveur uniquement).
import "server-only";
import type { Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { db } from "./db";
import { heroFields, type HeroText } from "./hero-fields";

function pickHeroText(source: HeroText): HeroText {
  return Object.fromEntries(
    heroFields.map(({ name }) => [name, source[name]]),
  ) as HeroText;
}

/**
 * Textes enregistrés dans l'admin, sinon ceux du code.
 * Si une base est configurée mais injoignable, l'erreur remonte volontairement :
 * mieux vaut ça que republier en silence d'anciens textes.
 */
export async function getHeroText(locale: Locale): Promise<HeroText> {
  const saved = process.env.DATABASE_URL
    ? await db.heroContent.findUnique({ where: { locale } })
    : null;

  return pickHeroText(saved ?? dictionaries[locale].hero);
}

export async function saveHeroTexts(texts: Record<Locale, HeroText>) {
  // Les deux langues sont enregistrées ensemble, ou pas du tout.
  await db.$transaction(
    Object.entries(texts).map(([locale, text]) =>
      db.heroContent.upsert({
        where: { locale },
        create: { locale, ...text },
        update: text,
      }),
    ),
  );
}
