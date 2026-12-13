import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import mascot from "../../../public/brand/mascot.png";

export default function NotFound() {
  const t = useTranslations();
  return (
    <div className="container-page grid items-center gap-10 py-16 md:grid-cols-[1fr_auto]">
      <div>
        <p className="font-heading text-7xl font-extrabold text-brand sm:text-8xl" aria-hidden="true">
          404
        </p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">{t("notFound.title")}</h1>
        <p className="mt-4 max-w-xl text-xl text-muted">{t("notFound.body")}</p>
        <Link href="/" className="btn btn-primary mt-8">
          {t("common.backHome")}
        </Link>
      </div>
      <div className="relative mx-auto aspect-square w-60 md:w-80" aria-hidden="true">
        <div className="absolute inset-[8%] rounded-full bg-pop" />
        <Image src={mascot} alt="" sizes="320px" className="absolute inset-0 m-auto h-[85%] w-auto rotate-12 object-contain" />
      </div>
    </div>
  );
}
