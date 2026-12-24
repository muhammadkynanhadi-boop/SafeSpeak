import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import logo from "../../public/brand/logo.png";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { QuickHideButton } from "./QuickHide";
import { ThemeSelect } from "./ThemeSelect";

/** A floating white pill that stays at the top while the page scrolls. */
export function SiteHeader() {
  const t = useTranslations();

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-3 sm:pt-3 print:hidden">
      <div className="container-wide px-0">
        <div className="relative flex min-h-16 items-center gap-2 rounded-full border border-border bg-surface/95 py-2 pr-2 pl-4 shadow-[0_10px_30px_-18px_rgb(31_20_16/0.35)] backdrop-blur sm:pl-6">
          <Link href="/" className="mr-auto inline-flex min-h-11 flex-none items-center rounded-lg no-underline xl:mr-4">
            <Image
              src={logo}
              alt={t("meta.siteName")}
              sizes="150px"
              loading="eager"
              fetchPriority="high"
              className="h-11 w-auto"
            />
          </Link>
          <nav aria-label={t("nav.label")} className="mr-auto hidden xl:block">
            <NavLinks layout="row" />
          </nav>
          <LanguageSwitcher />
          <QuickHideButton />
          <MobileMenu>
            <nav aria-label={t("nav.label")} className="px-3 py-3">
              <NavLinks layout="column" />
              <div className="mt-3 border-t border-border px-3 pt-3">
                <ThemeSelect />
              </div>
            </nav>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
