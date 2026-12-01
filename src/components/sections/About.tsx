import { AboutBody } from "@/components/ui/AboutParts";
import SectionTitle from "@/components/ui/SectionTitle";
import { getI18n } from "@/i18n/server";
import { getAboutText } from "@/lib/content";

export default async function About() {
  const { locale, t } = await getI18n();
  const about = await getAboutText(locale);

  return (
    <section id="about" className="px-6 py-32">
      <div className="reveal mx-auto max-w-7xl">
        <div className="grid gap-12 md:grid-cols-2">
          <SectionTitle
            index={1}
            label={t.about.label}
            title={about.title}
            highlight={about.highlight}
            className=""
          />

          <div>
            <AboutBody {...about} />
          </div>
        </div>
      </div>
    </section>
  );
}
