import { site } from "@/data/site";
import { getHeroText, getInterests, getSettings } from "@/lib/content";
import { githubUrl } from "@/lib/settings-fields";
import { getI18n } from "@/i18n/server";
import {
  greetingClass,
  HeroBadge,
  HeroTitleText,
  introClass,
  titleClass,
} from "@/components/ui/HeroParts";
import GithubIcon from "@/components/ui/GithubIcon";
import InterestsAtom from "@/components/ui/InterestsAtom";

export default async function Hero() {
  const { locale, t } = await getI18n();
  const [hero, { githubUsername }, interests] = await Promise.all([
    getHeroText(locale),
    getSettings(),
    getInterests(),
  ]);

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden px-6 pt-28"
    >
      {/* Background effects */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-glow-a blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-glow-b blur-[120px]" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-16 py-12 lg:grid-cols-2">
        <div className="animate-fade-up">
          {hero.availability && <HeroBadge text={hero.availability} className="mb-8" />}

          <p className={`mb-4 ${greetingClass}`}>{hero.hello}</p>

          <h1 className="text-6xl font-bold leading-tight tracking-tight md:text-8xl">
            {site.name}<span className="text-accent">.</span>
          </h1>

          <h2 className={`mt-5 ${titleClass}`}>
            <HeroTitleText {...hero} />
          </h2>

          <p className={`mt-7 ${introClass}`}>{hero.intro}</p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#projects"
              className="rounded-full bg-accent px-7 py-4 font-semibold text-on-accent transition hover:-translate-y-1 hover:bg-accent-hover"
            >
              {t.hero.ctaProjects}
            </a>

            <a
              href="#contact"
              className="rounded-full border border-line-strong px-7 py-4 font-semibold text-fg transition hover:-translate-y-1 hover:border-accent hover:text-accent"
            >
              {t.hero.ctaContact}
            </a>

            <a
              href={githubUrl(githubUsername)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t.hero.github} (${githubUsername})`}
              title="GitHub"
              className="flex h-14 w-14 items-center justify-center rounded-full border border-line-strong text-fg transition hover:-translate-y-1 hover:border-accent hover:text-accent"
            >
              <GithubIcon size={22} />
            </a>
          </div>
        </div>

        <InterestsAtom
          interests={interests.map(({ label, icon }) => ({ label: label[locale], icon }))}
        />
      </div>
    </section>
  );
}
