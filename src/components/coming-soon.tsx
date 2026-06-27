import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { TOOLS } from "@/config/tools";

/** Shared placeholder for tools that aren't built yet. */
export async function ComingSoon({ toolKey }: { toolKey: string }) {
  const t = await getTranslations();
  const tool = TOOLS.find((x) => x.messageKey === toolKey);
  const Icon = tool?.icon;
  const label = t(`tools.${toolKey}.label`);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-brand/10 text-brand">
        {Icon ? <Icon className="size-7" /> : null}
      </span>
      <Badge variant="secondary" className="mt-5">
        {t("comingSoon.badge")}
      </Badge>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">
        {t("comingSoon.title", { tool: label })}
      </h1>
      <p className="mx-auto mt-2 max-w-sm text-balance text-sm text-muted-foreground">
        {t("comingSoon.body")}
      </p>
      <Button asChild variant="outline" size="lg" className="mt-6">
        <Link href="/">
          <ArrowLeft data-icon="inline-start" className="size-4" />
          {t("comingSoon.backHome")}
        </Link>
      </Button>
    </div>
  );
}
