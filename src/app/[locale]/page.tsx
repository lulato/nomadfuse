import { ChevronRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { TOOLS } from "@/config/tools";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:py-14">
      <div className="mb-8 text-center sm:mb-10">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("home.heading")}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-balance text-sm text-muted-foreground sm:text-base">
          {t("home.subheading")}
        </p>
      </div>

      <nav aria-label={t("home.heading")}>
        <ul className="flex flex-col gap-3">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <li key={tool.messageKey}>
                <Link
                  href={tool.href}
                  className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-5"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
                    <Icon className="size-5" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-medium">
                        {t(`tools.${tool.messageKey}.label`)}
                      </span>
                      {tool.status === "soon" && (
                        <Badge variant="secondary" className="shrink-0">
                          {t("comingSoon.badge")}
                        </Badge>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                      {t(`tools.${tool.messageKey}.description`)}
                    </span>
                  </span>

                  <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
