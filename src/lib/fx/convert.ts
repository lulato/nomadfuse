import type { NormalizedRates, RateMode } from "./api";
import type { Locale } from "@/i18n/routing";

// Re-export the shared types so client components can import everything FX
// from one place without pulling in the server-only fetch module.
export type { NormalizedRates, RateMode } from "./api";

const INTL_LOCALE: Record<Locale, string> = {
  en: "en-US",
  es: "es-ES",
};

/**
 * The rate map in effect for a given mode. In "parallel" mode we prefer the
 * parallel/blue rate where one exists and fall back to the official rate.
 */
export function activeRates(
  rates: NormalizedRates,
  mode: RateMode,
): Record<string, number> {
  if (mode === "official") return rates.official;
  return { ...rates.official, ...rates.parallel };
}

/** Codes that have data in the current mode (official always; parallel union). */
export function availableCodes(
  rates: NormalizedRates,
  mode: RateMode,
): string[] {
  return Object.keys(activeRates(rates, mode));
}

/**
 * Convert `amount` from one currency to another. All stored rates are units
 * per USD, so we route through USD: amount / rate(from) * rate(to).
 */
export function convert(
  amount: number,
  from: string,
  to: string,
  rateMap: Record<string, number>,
): number | null {
  const rFrom = rateMap[from];
  const rTo = rateMap[to];
  if (!rFrom || !rTo) return null;
  return (amount / rFrom) * rTo;
}

/** Per-unit rate: how many `to` you get for 1 `from`. */
export function unitRate(
  from: string,
  to: string,
  rateMap: Record<string, number>,
): number | null {
  return convert(1, from, to, rateMap);
}

/**
 * Parallel premium for a currency vs. its official rate, as a fraction
 * (e.g. 0.42 = +42%). Returns null when there's no parallel rate.
 */
export function parallelPremium(
  rates: NormalizedRates,
  code: string,
): number | null {
  const off = rates.official[code];
  const par = rates.parallel[code];
  if (!off || !par) return null;
  return par / off - 1;
}

function fractionDigitsFor(value: number): number {
  const abs = Math.abs(value);
  if (abs === 0) return 2;
  if (abs >= 100) return 2;
  if (abs >= 0.01) return 4;
  return 6;
}

/** Money formatting using the currency's own (narrow) symbol per locale. */
export function formatMoney(
  value: number,
  code: string,
  locale: Locale,
): string {
  try {
    return new Intl.NumberFormat(INTL_LOCALE[locale], {
      style: "currency",
      currency: code,
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${code}`;
  }
}

/** A bare rate number (no currency symbol), precision scaled to magnitude. */
export function formatRate(value: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    maximumFractionDigits: fractionDigitsFor(value),
  }).format(value);
}

/** Signed percentage, e.g. "+42%" / "-3%". */
export function formatPremium(fraction: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: "percent",
    maximumFractionDigits: 0,
    signDisplay: "exceptZero",
  }).format(fraction);
}

/** Locale-aware date + time from an ISO string. */
export function formatDateTime(
  iso: string,
  locale: Locale,
): { date: string; time: string } {
  const d = iso ? new Date(iso) : new Date();
  const valid = !Number.isNaN(d.getTime());
  const dt = valid ? d : new Date();
  return {
    date: new Intl.DateTimeFormat(INTL_LOCALE[locale], {
      dateStyle: "medium",
    }).format(dt),
    time: new Intl.DateTimeFormat(INTL_LOCALE[locale], {
      timeStyle: "short",
    }).format(dt),
  };
}
