"use client";

import * as React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";

/** Graceful error state with a retry that re-runs the server fetch. */
export function ExchangeError() {
  const t = useTranslations("exchange");
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" />
      </span>
      <h2 className="mt-4 font-medium">{t("errorTitle")}</h2>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        {t("errorBody")}
      </p>
      <Button
        variant="outline"
        className="mt-5"
        disabled={isPending}
        onClick={() => startTransition(() => router.refresh())}
      >
        <RefreshCw
          data-icon="inline-start"
          className={isPending ? "size-4 animate-spin" : "size-4"}
        />
        {t("retry")}
      </Button>
    </div>
  );
}
