import { useLocale, useTranslations } from "next-intl";
import { signOut } from "@/app/[locale]/staff/actions";

export function SignOutButton() {
  const t = useTranslations("staff");
  const locale = useLocale();
  return (
    <form action={signOut}>
      <input type="hidden" name="locale" value={locale} />
      <button type="submit" className="btn btn-ghost">
        {t("signOut")}
      </button>
    </form>
  );
}
