# NomadFuse

A calm, mobile-first hub for the tools digital nomads use every day. The first
release ships a Linktree-style launcher and a full **Exchange Rates** converter
(XE-style) with a NomadFuse twist: **official vs. parallel ("blue") rates**.

Built with **Next.js 16 (App Router) + TypeScript**, **Tailwind CSS v4**,
**shadcn/ui**, **next-intl** (EN/ES) and **next-themes** (light/dark).

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:3000  → redirects to /en
```

```bash
pnpm build        # production build (type + lint checked)
pnpm start        # serve the production build
```

> This project uses **pnpm**. A `pnpm-lock.yaml` is committed; don't generate
> npm/yarn lockfiles.

## Environment

| Variable     | Required | Default                                          | Notes                                  |
| ------------ | -------- | ------------------------------------------------ | -------------------------------------- |
| `FX_API_URL` | no       | `https://n8n-nearby.lulato.com/webhook/fx-rates` | Public FX webhook (server-side fetch). |

A sensible default is baked in, so the app works with no configuration. Copy
`.env.example` to `.env.local` to override locally, or set it in the Vercel
dashboard. The endpoint is public — no secret keys are needed.

## Deploy to Vercel

Import the repository into Vercel — it auto-detects Next.js and just works
(`pnpm build`). The only optional step is setting `FX_API_URL` under
**Project → Settings → Environment Variables** if you want to point at a
different rates endpoint. No other configuration is required.

## How it's organized

```
src/
  app/
    [locale]/               # locale-prefixed routes (/en, /es)
      layout.tsx            # <html>, theme + i18n providers, header
      page.tsx              # home launcher
      exchange-rates/       # the converter (server fetch + <Suspense>)
      about/  storage/  ...   # tool pages ("Coming soon" placeholders)
    api/fx/route.ts         # live-refresh endpoint (no-store)
  components/
    exchange/               # converter, currency row, skeleton, error
    site-header.tsx, theme-toggle.tsx, language-switcher.tsx, ...
  config/tools.ts           # ← the launcher is driven by this array
  i18n/                     # next-intl routing, navigation, request config
  lib/fx/
    registry.ts             # ← currency registry (name/flag/symbol)
    api.ts                  # types + server fetch/normalize
    convert.ts              # conversion + locale formatting (client-safe)
  proxy.ts                  # locale middleware (Next 16 "Proxy")
messages/en.json, es.json   # ← all UI strings
```

### Adding a new tool card

Append one entry to `TOOLS` in [`src/config/tools.ts`](src/config/tools.ts)
(path, lucide icon, `status: "live" | "soon"`) and add its `label` +
`description` under `tools.<key>` in both message catalogs. A `"soon"` tool
automatically renders the shared **Coming soon** page.

### Adding a currency

Add one entry to `CURRENCIES` in
[`src/lib/fx/registry.ts`](src/lib/fx/registry.ts) (code → name EN/ES, flag,
symbol). As long as the API returns a rate for it, it shows up in the base
selector and the "Add currency" menu automatically.

## How the Exchange Rates page works

- **Data source.** Rates are USD-based (units of currency per 1 USD) and fetched
  on the **server** in `src/lib/fx/api.ts` with ~1h ISR caching
  (`next: { revalidate: 3600 }`). The page streams the result in behind a
  shadcn `Skeleton` via `<Suspense>`, with a graceful error + retry state.
- **Conversion.** Cross-rates between two non-USD currencies are computed
  through USD: `amount / rate(from) * rate(to)`. Amounts are formatted with
  `Intl.NumberFormat` for the active locale, using each currency's own symbol.
- **Official vs. Parallel.** The source returns both official and
  black-market/"blue" rates. The toggle switches between them; in **Parallel**
  mode, currencies with a parallel rate (ARS, BOB, VES) show their premium vs.
  official (e.g. `+42%`), explained in a tooltip. `VES`'s official rate comes
  from the parallel block's `VES_oficial`, and a `null` parallel value (e.g.
  `CUP_informal`) is handled gracefully.
- **Refresh.** The in-page refresh control hits `/api/fx` (uncached) for a live
  read without a full page reload.

## i18n & theming

- **i18n** — `next-intl` with locale-prefixed routing (`/en`, `/es`). Every
  string lives in `messages/*.json`; nothing is hardcoded. The language switcher
  preserves the current route. Add a locale in `src/i18n/routing.ts` and drop a
  matching catalog.
- **Theming** — `next-themes` with a `class` strategy. The brand accent (a
  tasteful teal) and all design tokens are CSS variables in
  `src/app/globals.css`, defined for both light and dark.
