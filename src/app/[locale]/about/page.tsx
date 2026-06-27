import { ArrowLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { BrandMark } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:py-16">
      <BrandMark className="size-12 rounded-2xl [&_svg]:size-7" />
      <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
        {t("title")}
      </h1>
      <p className="mt-3 text-base text-foreground/90">{t("lead")}</p>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        {t("body")}
      </p>
      <Button asChild variant="outline" className="mt-8">
        <Link href="/">
          <ArrowLeft data-icon="inline-start" className="size-4" />
          {t("backHome")}
        </Link>
      </Button>
    </div>
  );
}
