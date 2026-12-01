// Centres d'intérêt d'origine. Le site lit la base de données (gérée dans /admin) :
// cette liste ne sert que si aucune base n'est configurée.
import type { Interest } from "@/lib/interest-fields";

export const defaultInterests: Interest[] = [
  { label: { fr: "Voyages", en: "Travel" }, icon: "plane" },
  { label: { fr: "Jeux vidéo", en: "Video games" }, icon: "gamepad" },
  { label: { fr: "Informatique", en: "Computing" }, icon: "laptop" },
];
