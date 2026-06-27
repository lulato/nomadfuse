"use client";

import * as React from "react";
import { Info, Plus, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CurrencyRow } from "@/components/exchange/currency-row";
import {
  activeRates,
  availableCodes,
  convert,
  formatDateTime,
  formatMoney,
  formatPremium,
  formatRate,
  parallelPremium,
  unitRate,
  type NormalizedRates,
  type RateMode,
} from "@/lib/fx/convert";
import { CURRENCIES, currencyName, getCurrency } from "@/lib/fx/registry";
import type { Locale } from "@/i18n/routing";

const DEFAULT_BASE = "USD";
const DEFAULT_TARGETS = ["COP", "ARS", "BRL", "PEN", "EUR", "GBP"];
const DEFAULT_AMOUNT = "1000";

// Stable registry order for menus/lists.
const REGISTRY_ORDER = Object.keys(CURRENCIES);

export function Converter({
  initialData,
  locale,
}: {
  initialData: NormalizedRates;
  locale: Locale;
}) {
  const t = useTranslations("exchange");

  const [data, setData] = React.useState(initialData);
  const [mode, setMode] = React.useState<RateMode>("official");
  const [base, setBase] = React.useState(DEFAULT_BASE);
  const [amount, setAmount] = React.useState(DEFAULT_AMOUNT);
  const [targets, setTargets] = React.useState<string[]>(DEFAULT_TARGETS);
  const [isRefreshing, startRefresh] = React.useTransition();

  const rateMap = React.useMemo(() => activeRates(data, mode), [data, mode]);
  const numericAmount = Number.parseFloat(amount) || 0;

  // Currencies that have a rate and can be picked as the base.
  const selectableCodes = React.useMemo(() => {
    const avail = new Set(availableCodes(data, mode));
    return REGISTRY_ORDER.filter((c) => avail.has(c));
  }, [data, mode]);

  // Visible target rows (exclude the base; only those with a rate).
  const visibleTargets = targets.filter(
    (c) => c !== base && rateMap[c] !== undefined,
  );

  // Currencies available to add (not base, not already shown).
  const addableCodes = selectableCodes.filter(
    (c) => c !== base && !targets.includes(c),
  );

  const { date, time } = formatDateTime(data.fetchedAt, locale);

  function addTarget(code: string) {
    setTargets((prev) => (prev.includes(code) ? prev : [...prev, code]));
  }

  function removeTarget(code: string) {
    setTargets((prev) => prev.filter((c) => c !== code));
  }

  function handleRefresh() {
    startRefresh(async () => {
      try {
        const res = await fetch("/api/fx", { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const fresh = (await res.json()) as NormalizedRates;
        setData(fresh);
        const stamp = formatDateTime(fresh.fetchedAt, locale);
        toast.success(t("lastUpdated", { date: stamp.date, time: stamp.time }));
      } catch {
        toast.error(t("errorTitle"));
      }
    });
  }

  const baseMeta = getCurrency(base);

  return (
    <div className="space-y-4">
      {/* Last updated + source info + refresh */}
      <div className="flex items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <span>{t("lastUpdated", { date, time })}</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="inline-flex rounded-full text-muted-foreground/80 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={t("sourceTitle")}
              >
                <Info className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              {t("sourceTooltip")}
            </TooltipContent>
          </Tooltip>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw
            data-icon="inline-start"
            className={isRefreshing ? "size-4 animate-spin" : "size-4"}
          />
          {isRefreshing ? t("refreshing") : t("refresh")}
        </Button>
      </div>

      {/* Official vs. Parallel */}
      <Tabs value={mode} onValueChange={(v) => setMode(v as RateMode)}>
        <TabsList className="w-full">
          <TabsTrigger value="official" className="flex-1">
            {t("tabs.official")}
          </TabsTrigger>
          <TabsTrigger value="parallel" className="flex-1 gap-1.5">
            {t("tabs.parallel")}
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className="inline-flex"
                  role="img"
                  aria-label={t("tabs.parallel")}
                >
                  <Info className="size-3.5 opacity-70" />
                </span>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                {t("parallelTooltip")}
              </TooltipContent>
            </Tooltip>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Base currency card */}
      <div className="rounded-2xl border border-brand/30 bg-brand/5 p-4">
        <div className="flex items-center justify-between gap-3">
          <Label
            htmlFor="fx-amount"
            className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
          >
            {t("amountLabel")}
          </Label>
          <Select value={base} onValueChange={setBase}>
            <SelectTrigger
              size="sm"
              aria-label={t("changeBase")}
              className="gap-2 bg-background font-medium"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {selectableCodes.map((code) => (
                <SelectItem key={code} value={code}>
                  <span className="mr-1">{getCurrency(code).flag}</span>
                  {code}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <span className="text-3xl leading-none" aria-hidden>
            {baseMeta.flag}
          </span>
          <span className="text-xl font-medium text-muted-foreground">
            {baseMeta.symbol}
          </span>
          <Input
            id="fx-amount"
            inputMode="decimal"
            value={amount}
            onChange={(e) =>
              setAmount(e.target.value.replace(/[^0-9.,]/g, ""))
            }
            onFocus={(e) => e.target.select()}
            className="h-12 border-0 bg-transparent px-0 text-3xl font-semibold tabular-nums shadow-none focus-visible:ring-0 dark:bg-transparent"
            aria-label={t("amountLabel")}
          />
        </div>
      </div>

      {/* Converted currency rows */}
      <div className="space-y-2.5">
        {visibleTargets.map((code) => {
          const converted = convert(numericAmount, base, code, rateMap) ?? 0;
          const rate = unitRate(base, code, rateMap) ?? 0;
          const premiumFraction =
            mode === "parallel" ? parallelPremium(data, code) : null;
          return (
            <CurrencyRow
              key={code}
              code={code}
              flag={getCurrency(code).flag}
              name={currencyName(code, locale)}
              amount={formatMoney(converted, code, locale)}
              rateLine={t("rateLine", {
                base,
                rate: formatRate(rate, locale),
                code,
              })}
              premium={
                premiumFraction !== null
                  ? t("premium", {
                      value: formatPremium(premiumFraction, locale),
                    })
                  : null
              }
              premiumTooltip={t("parallelTooltip")}
              removeLabel={t("remove", { code })}
              onRemove={() => removeTarget(code)}
            />
          );
        })}
      </div>

      {/* Add currency */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="w-full border-dashed"
            disabled={addableCodes.length === 0}
          >
            <Plus data-icon="inline-start" className="size-4" />
            {t("addCurrency")}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="center"
          className="max-h-72 w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto"
        >
          {addableCodes.length > 0 ? (
            addableCodes.map((code) => (
              <DropdownMenuItem
                key={code}
                onSelect={() => addTarget(code)}
                className="gap-2"
              >
                <span>{getCurrency(code).flag}</span>
                <span className="font-medium">{code}</span>
                <span className="truncate text-muted-foreground">
                  {currencyName(code, locale)}
                </span>
              </DropdownMenuItem>
            ))
          ) : (
            <DropdownMenuItem disabled>{t("allAdded")}</DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
