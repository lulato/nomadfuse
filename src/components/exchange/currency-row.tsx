"use client";

import { X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export interface CurrencyRowProps {
  code: string;
  flag: string;
  name: string;
  /** Big converted amount, already formatted for the locale. */
  amount: string;
  /** Sub-line, e.g. "1 USD = 3,427.11 COP". */
  rateLine: string;
  /** Parallel premium label (e.g. "+42% vs. official") or null. */
  premium?: string | null;
  premiumTooltip?: string;
  removeLabel: string;
  onRemove: () => void;
}

export function CurrencyRow({
  code,
  flag,
  name,
  amount,
  rateLine,
  premium,
  premiumTooltip,
  removeLabel,
  onRemove,
}: CurrencyRowProps) {
  return (
    <div className="group flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-3 transition-colors hover:border-border sm:px-4">
      <span className="text-2xl leading-none" aria-hidden>
        {flag}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium">{code}</span>
          {premium ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge
                  variant="secondary"
                  className="cursor-help border-brand/30 bg-brand/10 text-brand"
                >
                  {premium}
                </Badge>
              </TooltipTrigger>
              {premiumTooltip ? (
                <TooltipContent className="max-w-xs">
                  {premiumTooltip}
                </TooltipContent>
              ) : null}
            </Tooltip>
          ) : null}
        </div>
        <p className="truncate text-xs text-muted-foreground">{name}</p>
      </div>

      <div className="text-right">
        <div className="font-semibold tabular-nums">{amount}</div>
        <div className="text-xs text-muted-foreground tabular-nums">
          {rateLine}
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={removeLabel}
        onClick={onRemove}
        className="text-muted-foreground opacity-60 transition-opacity hover:text-foreground group-hover:opacity-100"
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}
