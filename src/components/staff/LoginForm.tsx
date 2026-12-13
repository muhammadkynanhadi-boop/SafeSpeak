"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { signIn, type SignInState } from "@/app/[locale]/staff/actions";

export function LoginForm() {
  const t = useTranslations("staff");
  const locale = useLocale();
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});

  return (
    <form action={action} className="card flex max-w-md flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <div>
        <label htmlFor="staff-email" className="field-label">
          {t("email")}
        </label>
        <input id="staff-email" name="email" type="email" autoComplete="username" required className="input" />
      </div>
      <div>
        <label htmlFor="staff-password" className="field-label">
          {t("password")}
        </label>
        <input id="staff-password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      {state.error && (
        <p className="callout callout-danger font-bold" role="alert">
          {t(`loginErrors.${state.error}`)}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? t("signingIn") : t("signIn")}
      </button>
      <p className="text-base text-muted">{t("noSignup")}</p>
    </form>
  );
}
