"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { KANBAN_STATUSES, STATUS_LABELS, type ApplicationStatus } from "@/lib/types";
import { KanbanColumn } from "@/components/kanban-column";
import { KanbanCard } from "@/components/kanban-card";
import { toast } from "sonner";

interface Application {
  id: string;
  company: string;
  role: string;
  location: string | null;
  status: string;
  updatedAt: Date | string;
}

export function KanbanBoard({
  applications: initialApps,
}: {
  applications: Application[];
}) {
  const router = useRouter();
  const [applications, setApplications] = useState(initialApps);
  const [activeApp, setActiveApp] = useState<Application | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  function handleDragStart(event: DragStartEvent) {
    const app = applications.find((a) => a.id === event.active.id);
    if (app) setActiveApp(app);
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveApp(null);
    const { active, over } = event;
    if (!over) return;

    const appId = active.id as string;
    const newStatus = over.id as string;

    const app = applications.find((a) => a.id === appId);
    if (!app || app.status === newStatus) return;

    // Optimistic update
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: newStatus } : a))
    );

    try {
      const res = await fetch(`/api/applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(
        `Moved ${app.company} to ${STATUS_LABELS[newStatus as ApplicationStatus]}`
      );
      router.refresh();
    } catch {
      // Revert on error
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: app.status } : a))
      );
      toast.error("Failed to update status");
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {KANBAN_STATUSES.map((status) => {
          const columnApps = applications.filter((a) => a.status === status);
          return (
            <KanbanColumn
              key={status}
              status={status}
              label={STATUS_LABELS[status]}
              count={columnApps.length}
            >
              {columnApps.map((app) => (
                <KanbanCard key={app.id} application={app} />
              ))}
            </KanbanColumn>
          );
        })}
      </div>
      <DragOverlay>
        {activeApp ? <KanbanCard application={activeApp} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
