import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { site } from "@/config/site";
import { schools } from "@/content/schools";
import { pickL10n } from "@/lib/localize";
import logo from "../../public/brand/logo.png";
import { InstagramIcon, MailIcon } from "./icons";
import { ThemeSelect } from "./ThemeSelect";

/** A big rounded coral panel. Links use the dark ink colour so they stay readable on coral. */
export function SiteFooter() {
  const t = useTranslations();
  const locale = useLocale();
  const link = "inline-flex min-h-11 items-center text-on-pop underline decoration-1 underline-offset-4 hover:decoration-2";
  return (
    <footer className="container-wide mt-20 pb-4 sm:pb-6 print:hidden">
      <div className="grid gap-10 rounded-[2.5rem] bg-pop px-6 py-10 text-on-pop sm:px-10 sm:py-14 lg:grid-cols-[1.3fr_1fr_auto]">
        <div>
          <div className="inline-flex rounded-2xl bg-surface p-2">
            <Image src={logo} alt={t("meta.siteName")} sizes="150px" className="h-11 w-auto" />
          </div>
          <p className="mt-5 max-w-md text-lg">{t("footer.about", { campus: site.campusName })}</p>
          <p className="mt-5 font-bold">{t("common.notEmergency")}</p>
          <p className="max-w-md">{t("common.inDanger")}</p>

          <section aria-labelledby="footer-contact" className="mt-8">
            <h2 id="footer-contact" className="text-xl font-bold">
              {t("footer.contactTitle")}
            </h2>
            <ul className="mt-2 flex flex-col gap-2">
              {schools.map((s) => {
                const name = pickL10n(s.name, locale);
                return (
                  <li key={s.id}>
                    <span className="block font-bold">{name}</span>
                    <a
                      href={`mailto:${s.email}`}
                      className={`${link} gap-2 break-all`}
                      aria-label={t("footer.emailSchool", { school: name, email: s.email })}
                      dir="ltr"
                    >
                      <MailIcon className="flex-none" />
                      {s.email}
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 max-w-md text-base">{t("footer.contactNote")}</p>
          </section>

          <section aria-labelledby="footer-follow" className="mt-8">
            <h2 id="footer-follow" className="text-xl font-bold">
              {t("footer.followTitle")}
            </h2>
            <a
              href={site.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`${link} mt-1 gap-2 font-bold`}
              aria-label={`${t("footer.instagram", { handle: site.instagram.handle })} ${t("common.opensNewTab")}`}
            >
              <InstagramIcon className="flex-none" />
              <span dir="ltr">@{site.instagram.handle}</span>
            </a>
          </section>
        </div>
        <nav aria-label={t("footer.links")}>
          <ul className="flex flex-col gap-1">
            <li>
              <Link href="/help" className={`${link} font-bold`}>
                {t("common.getHelpNow")}
              </Link>
            </li>
            <li>
              <Link href="/report" className={link}>
                {t("nav.report")}
              </Link>
            </li>
            <li>
              <Link href="/status" className={link}>
                {t("nav.status")}
              </Link>
            </li>
            <li>
              <Link href="/feedback" className={link}>
                {t("footer.feedback")}
              </Link>
            </li>
            <li>
              <Link href="/privacy" className={link}>
                {t("footer.privacy")}
              </Link>
            </li>
            <li>
              <Link href="/data" className={link}>
                {t("footer.data")}
              </Link>
            </li>
          </ul>
        </nav>
        <div className="rounded-3xl bg-surface p-4 text-text lg:self-start">
          <ThemeSelect />
        </div>
      </div>
    </footer>
  );
}
