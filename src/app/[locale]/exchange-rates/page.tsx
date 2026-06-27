import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Converter } from "@/components/exchange/converter";
import { ConverterSkeleton } from "@/components/exchange/converter-skeleton";
import { ExchangeError } from "@/components/exchange/exchange-error";
import { fetchFxRates } from "@/lib/fx/api";
import type { Locale } from "@/i18n/routing";

/** Fetches rates on the server; streamed in behind a skeleton via Suspense. */
async function RatesLoader({ locale }: { locale: Locale }) {
  try {
    const data = await fetchFxRates();
    return <Converter initialData={data} locale={locale} />;
  } catch {
    return <ExchangeError />;
  }
}

export default async function ExchangeRatesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("exchange");

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:py-10">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </header>

      <Suspense fallback={<ConverterSkeleton />}>
        <RatesLoader locale={locale as Locale} />
      </Suspense>
    </div>
  );
}
