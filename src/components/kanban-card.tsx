"use client";

import { useDraggable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

interface KanbanCardProps {
  application: {
    id: string;
    company: string;
    role: string;
    location: string | null;
    updatedAt: Date | string;
  };
  isOverlay?: boolean;
}

export function KanbanCard({ application, isOverlay }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: application.id,
  });

  const daysInStatus = formatDistanceToNow(new Date(application.updatedAt), {
    addSuffix: false,
  });

  return (
    <Card
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={cn(
        "cursor-grab active:cursor-grabbing",
        isDragging && "opacity-50",
        isOverlay && "shadow-lg rotate-3"
      )}
    >
      <CardContent className="p-3">
        <Link
          href={`/applications/${application.id}`}
          className="font-medium text-sm hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {application.company}
        </Link>
        <p className="text-xs text-muted-foreground mt-0.5">
          {application.role}
        </p>
        <div className="flex items-center justify-between mt-2">
          {application.location ? (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {application.location}
            </span>
          ) : (
            <span />
          )}
          <span className="text-xs text-muted-foreground">{daysInStatus}</span>
        </div>
      </CardContent>
    </Card>
  );
}
