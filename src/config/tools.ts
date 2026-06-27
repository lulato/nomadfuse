import {
  ArrowLeftRight,
  HardDrive,
  Mail,
  ShieldCheck,
  ShoppingBag,
  Info,
  type LucideIcon,
} from "lucide-react";

/**
 * The home launcher is driven entirely by this array — add a new tool by
 * appending an entry. `messageKey` points at `tools.<key>` in the catalogs
 * (label + description), so no UI text is hardcoded here.
 */
export interface ToolCard {
  /** Key under `tools` in the message catalogs. */
  messageKey: string;
  /** Locale-relative path (the locale prefix is added by next-intl <Link>). */
  href: string;
  icon: LucideIcon;
  /** Live tools render normally; others show a "Coming soon" badge. */
  status: "live" | "soon";
}

export const TOOLS: ToolCard[] = [
  { messageKey: "exchangeRates", href: "/exchange-rates", icon: ArrowLeftRight, status: "live" },
  { messageKey: "storage", href: "/storage", icon: HardDrive, status: "soon" },
  { messageKey: "mailRouting", href: "/mail-routing", icon: Mail, status: "soon" },
  { messageKey: "vpn", href: "/vpn", icon: ShieldCheck, status: "soon" },
  { messageKey: "shopping", href: "/shopping", icon: ShoppingBag, status: "soon" },
  { messageKey: "about", href: "/about", icon: Info, status: "live" },
];
