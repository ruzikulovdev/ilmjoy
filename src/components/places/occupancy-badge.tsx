"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Clock, HelpCircle } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils";
import type { OccupancySource, OccupancyStatus } from "@/types/domain";

interface OccupancyBadgeProps {
  status: OccupancyStatus;
  source?: OccupancySource;
  freshnessLabel?: string;
  showSource?: boolean;
  className?: string;
}

export function OccupancyBadge({
  status,
  source,
  freshnessLabel,
  showSource = false,
  className,
}: OccupancyBadgeProps) {
  const { t } = useApp();

  const config: Record<
    OccupancyStatus,
    { label: string; icon: React.ReactNode; classes: string }
  > = {
    empty: {
      label: t.occupancy.empty,
      icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
      classes:
        "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    },
    moderate: {
      label: t.occupancy.moderate,
      icon: <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
      classes:
        "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30",
    },
    full: {
      label: t.occupancy.full,
      icon: <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
      classes:
        "bg-red-500/12 text-red-700 dark:text-red-300 border-red-500/30",
    },
    unknown: {
      label: t.occupancy.unknown,
      icon: <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
      classes: "bg-muted text-muted-foreground border-border",
    },
  };

  const current = config[status] ?? config.unknown;

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
          current.classes
        )}
      >
        {current.icon}
        <span>{current.label}</span>
      </span>
      {showSource && source && source !== "unknown" && (
        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          {source === "partner"
            ? "Hamkor tasdig‘i"
            : source === "community"
              ? "Jamoatchilik xabari"
              : "Check-in"}
        </span>
      )}
      {freshnessLabel && (
        <span className="text-[11px] text-muted-foreground">{freshnessLabel}</span>
      )}
    </div>
  );
}
