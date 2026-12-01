import { Mail } from "lucide-react";
import { site } from "@/data/site";
import { getI18n } from "@/i18n/server";
import { getHeading, getSettings } from "@/lib/content";
import { githubUrl } from "@/lib/settings-fields";
import GithubIcon from "@/components/ui/GithubIcon";
import ContactForm from "@/components/ui/ContactForm";

export default async function Footer() {
  const { locale, t } = await getI18n();
  const [settings, heading] = await Promise.all([getSettings(), getHeading("contact", locale)]);
  const { email, githubUsername } = settings;

  return (
    <footer id="contact" className="border-t border-line px-6 py-20">
      <div className="reveal mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[5fr_6fr] lg:gap-16">
          <div>
            <p className="mb-5 text-sm uppercase tracking-[0.3em] text-accent">
              06 — {t.contact.label}
            </p>

            <h2 className="text-4xl font-bold md:text-6xl">
              {heading.title}
              <span className="text-accent"> {heading.highlight}</span>
            </h2>

            {settings.contactIntro[locale] && (
              <p className="mt-6 max-w-xl leading-8 text-muted">{settings.contactIntro[locale]}</p>
            )}

            <ul className="mt-10 space-y-4">
              <li>
                <a
                  href={`mailto:${email}`}
                  className="group inline-flex items-center gap-4 text-fg-soft transition hover:text-accent"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line-strong transition group-hover:border-accent">
                    <Mail size={20} aria-hidden="true" />
                  </span>
                  {email}
                </a>
              </li>
              <li>
                <a
                  href={githubUrl(githubUsername)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-4 text-fg-soft transition hover:text-accent"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line-strong transition group-hover:border-accent">
                    <GithubIcon size={20} />
                  </span>
                  github.com/{githubUsername}
                </a>
              </li>
            </ul>
          </div>

          <ContactForm email={email} subjects={settings.subjects[locale]} />
        </div>

        <div className="mt-24 flex flex-col justify-between gap-4 border-t border-line pt-8 text-sm text-subtle md:flex-row">
          <p>
            © {new Date().getFullYear()} {site.fullName}. {t.footer.rights}
          </p>
          <p>{t.footer.madeWith}</p>
        </div>
      </div>
    </footer>
  );
}
