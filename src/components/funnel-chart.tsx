"use client";

import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  STATUS_COLORS,
  type ApplicationStatus,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export function FunnelChart({ data }: { data: Record<string, number> }) {
  const maxCount = Math.max(...Object.values(data), 1);

  return (
    <div className="space-y-2">
      {APPLICATION_STATUSES.map((status) => {
        const count = data[status] || 0;
        const widthPercent = maxCount > 0 ? (count / maxCount) * 100 : 0;

        return (
          <div key={status} className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground w-20 text-right">
              {STATUS_LABELS[status]}
            </span>
            <div className="flex-1 h-7 bg-muted rounded relative overflow-hidden">
              <div
                className={cn(
                  "h-full rounded transition-all",
                  STATUS_COLORS[status].replace("text-", "bg-").split(" ")[0],
                  count > 0 ? "min-w-[24px]" : ""
                )}
                style={{ width: `${widthPercent}%` }}
              />
              {count > 0 && (
                <span className="absolute inset-y-0 left-2 flex items-center text-xs font-medium">
                  {count}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
