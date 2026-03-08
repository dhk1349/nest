"use client";

import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { STATUS_COLORS, type ApplicationStatus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

interface KanbanColumnProps {
  status: string;
  label: string;
  count: number;
  children: React.ReactNode;
}

export function KanbanColumn({
  status,
  label,
  count,
  children,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex w-72 min-w-[288px] flex-col rounded-lg border bg-muted/30 p-3",
        isOver && "ring-2 ring-primary/50 bg-primary/5"
      )}
    >
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className={cn("text-xs", STATUS_COLORS[status as ApplicationStatus])}
          >
            {label}
          </Badge>
        </div>
        <span className="text-xs text-muted-foreground font-medium">{count}</span>
      </div>
      <div className="flex flex-col gap-2 min-h-[100px]">{children}</div>
    </div>
  );
}
