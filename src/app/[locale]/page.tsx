import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import mascot from "../../../public/brand/mascot.png";
import { site } from "@/config/site";
import { ArrowRightIcon, ShieldIcon } from "@/components/icons";
import { HeroIllustration } from "@/components/HeroIllustration";
import { HowItWorksTabs } from "@/components/HowItWorksTabs";
import { TopAreas } from "@/components/TopAreas";
import { HomeSongs } from "@/components/HomeSongs";

/** Coral words inside a headline. */
const hl = (chunks: ReactNode) => <span className="text-pop-text">{chunks}</span>;

function CtaPair({ report, help }: { report: string; help: string }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
      <Link href="/report" className="btn btn-primary text-lg">
        {report}
        <ArrowRightIcon />
      </Link>
      <Link href="/help" className="btn btn-soft text-lg">
        {help}
      </Link>
    </div>
  );
}

export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("home");
  const tc = useTranslations("common");
  const tr = useTranslations("report");
  const tp = useTranslations("privacy");
  const tm = useTranslations("map");

  const facts = [1, 2, 3, 4].map((n) => ({ value: t(`fact${n}Value`), label: t(`fact${n}Label`) }));
  const types = (["place", "online", "harassment", "other"] as const).map((k) => ({
    key: k,
    label: tr(`type.${k}`),
    tag: t(`types.${k}Tag`),
  }));
  const limits = tp.raw("limitsItems") as string[];
  const min = site.minimumGroupSize;
  const faq = [
    { q: t("faq.q1"), a: [t("privacyBody"), limits[1]] },
    { q: t("faq.q2"), a: [tp("whoBody", { min })] },
    { q: t("faq.q3"), a: [limits[2], t("faq.a3extra")] },
    { q: t("faq.q4"), a: [limits[0], tc("inDanger")] },
    { q: t("faq.q5"), a: [tm("privacyNote", { min })] },
    { q: t("faq.q6"), a: [t("whyBody")] },
  ];
  const chips = t.raw("closing.chips") as string[];

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0 -top-24" aria-hidden="true" />
        <div className="container-wide relative grid items-center gap-10 pt-14 pb-16 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:pb-24">
          <div>
            <span className="pill">
              <ShieldIcon size={16} className="text-pop-text" />
              {t("badge")}
            </span>
            <h1 className="mt-6 text-5xl font-normal sm:text-6xl lg:text-7xl">{t.rich("heroTitle", { hl })}</h1>
            <p className="mt-6 max-w-xl text-lg text-muted sm:text-xl">{t("lead")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/report" className="btn btn-primary text-lg">
                {t("reportButton")}
                <ArrowRightIcon />
              </Link>
              <Link href="/help" className="btn btn-soft text-lg">
                {t("helpButton")}
              </Link>
            </div>
            <p className="mt-6 max-w-xl text-base text-muted">
              <strong className="text-text">{tc("notEmergency")}</strong> {tc("inDanger")}
            </p>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-80 lg:max-w-[460px]">
            <Image
              src={mascot}
              alt={t("illustrationAlt")}
              sizes="(min-width: 1024px) 460px, 320px"
              loading="eager"
              fetchPriority="high"
              className="absolute inset-x-0 top-0 mx-auto h-[90%] w-auto object-contain"
            />
            <div
              className="absolute inset-x-[18%] bottom-0 h-[7%] rounded-[50%] bg-[rgb(31_20_16/0.18)] blur-md"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* ---------- How it works, as tabs in a frame ---------- */}
      <section aria-labelledby="how" className="bg-glow py-16 lg:py-24">
        <div className="container-wide">
          <h2 id="how" className="mx-auto max-w-4xl text-center text-4xl font-normal sm:text-5xl">
            {t.rich("howHeading", { hl, br: () => <br /> })}
          </h2>
          <div className="mx-auto mt-12 max-w-5xl">
            <HowItWorksTabs />
          </div>
          <div className="mt-10 flex justify-center">
            <Link href="/report" className="btn btn-primary text-lg">
              {t("reportButton")}
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Numbers ---------- */}
      <section aria-labelledby="facts" className="container-wide py-16 lg:py-24">
        <h2 id="facts" className="mx-auto max-w-3xl text-center text-4xl font-normal sm:text-5xl">
          {t.rich("factsHeading", { hl })}
        </h2>
        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse items-center justify-end gap-2 text-center">
              <dt className="max-w-56 text-base text-muted">{f.label}</dt>
              <dd className="font-heading text-5xl font-normal tracking-tight sm:text-6xl">{f.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-12">
          <CtaPair report={t("reportButton")} help={t("helpButton")} />
        </div>
      </section>

      {/* ---------- What you can report ---------- */}
      <section className="container-wide grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
        <div>
          <h2 className="text-4xl font-normal sm:text-5xl">{t("types.title")}</h2>
          <p className="mt-5 max-w-xl text-lg text-muted">{t("types.body")}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {types.map((ty) => (
              <li key={ty.key} className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{ty.label}</span>
                <span className="rounded-full bg-brand-soft px-2 py-0.5 text-sm text-brand">{ty.tag}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="frame">
          <div className="frame-inner">
            <HeroIllustration label={t("nightAlt")} />
          </div>
        </div>
      </section>

      {/* ---------- Patterns, not people ---------- */}
      <section className="container-wide grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
        <div className="frame order-last lg:order-first">
          <div className="frame-inner relative bg-surface-2/60 p-6 sm:p-10" aria-hidden="true">
            <span className="pill absolute top-4 right-4">{t("tabs.example")}</span>
            <div className="mx-auto mt-6 grid max-w-md grid-cols-6 gap-2">
              {[1, 1, 2, 3, 1, 1, 2, 4, 5, 3, 1, 1, 1, 3, 4, 2, 1, 2, 1, 1, 2, 2, 1, 1].map((h, i) => (
                <span key={i} className={`heat-${h} aspect-square rounded-lg`} />
              ))}
            </div>
            <div className="mx-auto mt-4 flex max-w-md items-center justify-between text-sm text-muted">
              <span>{tm("fewer")}</span>
              <span className="flex gap-1">
                {[1, 2, 3, 4, 5].map((h) => (
                  <span key={h} className={`heat-${h} size-4 rounded`} />
                ))}
              </span>
              <span>{tm("more")}</span>
            </div>
          </div>
        </div>
        <div>
          <h2 className="text-4xl font-normal sm:text-5xl">{t.rich("patterns.title", { hl })}</h2>
          <p className="mt-5 max-w-xl text-lg text-muted">{t("patterns.body", { min })}</p>
          <Link href="/map" className="btn btn-soft mt-8">
            {t("patterns.link")}
            <ArrowRightIcon size={18} />
          </Link>
        </div>
      </section>

      <div className="container-wide">
        <TopAreas locale={locale} />
      </div>

      {/* ---------- Promise, in a big framed panel ---------- */}
      <section className="container-wide py-12 lg:py-20">
        <div className="frame">
          <div className="frame-inner relative overflow-hidden bg-surface-2/50">
            <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="relative grid items-center gap-8 p-8 sm:p-14 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <span className="pill">{t("promise.badge")}</span>
                <h2 className="mt-6 text-4xl font-normal sm:text-6xl">{t.rich("promise.title", { hl })}</h2>
                <p className="mt-6 max-w-xl text-lg text-muted">{t("privacyBody")}</p>
                <Link href="/privacy" className="btn btn-ink mt-8">
                  {t("privacyLink")}
                  <ArrowRightIcon size={18} />
                </Link>
              </div>
              <Image
                src={mascot}
                alt=""
                sizes="(min-width: 1024px) 340px, 240px"
                className="mx-auto h-auto w-60 -rotate-6 lg:w-80"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Songs: a quiet extra, below everything about reporting ---------- */}
      <div className="container-wide py-6 lg:py-10">
        <HomeSongs locale={locale} />
      </div>

      {/* ---------- FAQ ---------- */}
      <section aria-labelledby="faq" className="container-wide py-12 lg:py-20">
        <h2 id="faq" className="text-center text-4xl font-normal sm:text-5xl">
          {t("faq.title")}
        </h2>
        <div className="mx-auto mt-10 max-w-4xl border-t border-border">
          {faq.map((item) => (
            <details key={item.q} className="group border-b border-border">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="flex-none text-muted transition-transform group-open:rotate-180" aria-hidden="true">
                  ▾
                </span>
              </summary>
              <div className="flex flex-col gap-3 pb-6 text-muted">
                {item.a.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- Closing ---------- */}
      <section className="container-wide pt-12">
        <div className="rounded-[2.5rem] bg-surface-2/50 px-6 py-14 text-center sm:px-12">
          <h2 className="mx-auto max-w-4xl text-4xl font-normal sm:text-5xl">{t.rich("closing.title", { hl })}</h2>
          <ul className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2">
            {chips.map((c) => (
              <li key={c} className="pill">
                {c}
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <CtaPair report={t("reportButton")} help={t("helpButton")} />
          </div>
        </div>
      </section>
    </>
  );
}
