import { Badge } from "@/components/ui/badge";
import {
  QUEUE_STATUS_LABELS,
  QUEUE_STATUS_COLORS,
  type QueueStatus,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export function QueueStatusBadge({ status }: { status: QueueStatus }) {
  return (
    <Badge
      variant="secondary"
      className={cn("font-medium", QUEUE_STATUS_COLORS[status])}
    >
      {QUEUE_STATUS_LABELS[status]}
    </Badge>
  );
}
