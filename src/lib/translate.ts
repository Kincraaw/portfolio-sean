// Traduction français → anglais avec DeepL (côté serveur uniquement).
import "server-only";

export class MissingTranslationKey extends Error {}

function endpoint(key: string) {
  // Les clés de l'ancienne offre « API Free » finissent par ":fx"
  // et utilisent une autre adresse.
  const base = key.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com";
  return `${process.env.DEEPL_API_URL || base}/v2/translate`;
}

/** Traduit une liste de textes ; le résultat garde le même ordre. */
export async function translateFrenchToEnglish(texts: string[]): Promise<string[]> {
  const key = process.env.DEEPL_API_KEY;
  if (!key) throw new MissingTranslationKey();

  const response = await fetch(endpoint(key), {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: texts,
      source_lang: "FR",
      target_lang: "EN-GB",
      context: "Page d’accueil du portfolio d’un développeur web.",
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) throw new Error(`DeepL a répondu ${response.status}`);

  const data = (await response.json()) as { translations: { text: string }[] };
  return data.translations.map((translation) => translation.text);
}
