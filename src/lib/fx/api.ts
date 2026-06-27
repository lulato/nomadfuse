import "server-only";

/**
 * FX data source. The endpoint is public (no key). Override the URL with the
 * `FX_API_URL` env var (e.g. in the Vercel dashboard); the live default is
 * baked in so the app works out of the box.
 */
export const FX_API_URL =
  process.env.FX_API_URL ?? "https://n8n-nearby.lulato.com/webhook/fx-rates";

/** Raw shape returned by the upstream webhook. */
export interface FxApiResponse {
  base: string;
  date: string;
  official: {
    date: string;
    base: string;
    fetched_at: string;
    api_last_update: string;
    [code: string]: number | string;
  };
  parallel: {
    date: string;
    fetched_at: string;
    [key: string]: number | string | null;
  };
}

export type RateMode = "official" | "parallel";

/** Normalized, app-friendly rate set. All rates are units per 1 USD. */
export interface NormalizedRates {
  base: string;
  date: string;
  fetchedAt: string;
  apiLastUpdate: string;
  /** code -> units per USD (official market). Includes USD: 1. */
  official: Record<string, number>;
  /** code -> units per USD (parallel/blue market), only where one exists. */
  parallel: Record<string, number>;
}

/** Maps a `parallel` block key to a currency code, or null to ignore it. */
function parallelKeyToCode(key: string): string | null {
  switch (key) {
    case "ARS_blue":
      return "ARS";
    case "BOB_binance":
      return "BOB";
    case "VES_paralelo":
      return "VES";
    // VES_oficial is folded into the official map below; CUP_informal is null.
    case "VES_oficial":
    case "CUP_informal":
    default:
      return null;
  }
}

const NON_RATE_KEYS = new Set([
  "date",
  "base",
  "fetched_at",
  "api_last_update",
]);

export function normalize(raw: FxApiResponse): NormalizedRates {
  const official: Record<string, number> = { [raw.base]: 1 };

  for (const [key, value] of Object.entries(raw.official)) {
    if (NON_RATE_KEYS.has(key)) continue;
    if (typeof value === "number" && Number.isFinite(value)) {
      official[key] = value;
    }
  }

  // VES has no entry in the official block — its official rate lives in the
  // parallel block as `VES_oficial`. Fold it in so VES has an official rate.
  const vesOfficial = raw.parallel?.VES_oficial;
  if (typeof vesOfficial === "number" && Number.isFinite(vesOfficial)) {
    official.VES = vesOfficial;
  }

  const parallel: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw.parallel ?? {})) {
    const code = parallelKeyToCode(key);
    if (!code) continue;
    if (typeof value === "number" && Number.isFinite(value)) {
      parallel[code] = value;
    }
  }

  return {
    base: raw.base,
    date: raw.official?.date ?? raw.date,
    fetchedAt: raw.official?.fetched_at ?? raw.parallel?.fetched_at ?? "",
    apiLastUpdate: raw.official?.api_last_update ?? "",
    official,
    parallel,
  };
}

/**
 * Fetch + normalize the live rates on the server.
 * @param noStore bypass the cache (used by the refresh route handler).
 */
export async function fetchFxRates(opts?: {
  noStore?: boolean;
}): Promise<NormalizedRates> {
  const res = await fetch(FX_API_URL, {
    headers: { accept: "application/json" },
    // ~1h ISR cache by default; refresh control opts out for a live read.
    ...(opts?.noStore
      ? { cache: "no-store" as const }
      : { next: { revalidate: 3600 } }),
  });

  if (!res.ok) {
    throw new Error(`FX API responded ${res.status}`);
  }

  const raw = (await res.json()) as FxApiResponse;
  return normalize(raw);
}
