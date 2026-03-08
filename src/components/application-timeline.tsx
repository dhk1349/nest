"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Clock } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { EVENT_TYPES } from "@/lib/types";

interface Event {
  id: string;
  type: string;
  title: string;
  description: string | null;
  date: Date | string;
}

const EVENT_TYPE_LABELS: Record<string, string> = {
  status_change: "Status Change",
  interview_scheduled: "Interview",
  note: "Note",
  follow_up: "Follow Up",
};

export function ApplicationTimeline({
  applicationId,
  events,
}: {
  applicationId: string;
  events: Event[];
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch(
        `/api/applications/${applicationId}/events`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: formData.get("type"),
            title: formData.get("title"),
            description: formData.get("description"),
            date: formData.get("date") || undefined,
          }),
        }
      );
      if (!res.ok) throw new Error("Failed");
      toast.success("Event added");
      setShowForm(false);
      router.refresh();
    } catch {
      toast.error("Failed to add event");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Timeline</CardTitle>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Event
        </Button>
      </CardHeader>
      <CardContent>
        {showForm && (
          <form onSubmit={handleSubmit} className="space-y-3 mb-6 p-4 border rounded-lg">
            <div className="grid grid-cols-2 gap-3">
              <Select name="type" defaultValue="note">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {EVENT_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input name="date" type="datetime-local" />
            </div>
            <Input name="title" placeholder="Event title" required />
            <Textarea name="description" placeholder="Description (optional)" rows={2} />
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={loading}>
                {loading ? "Adding..." : "Add"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {events.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No events yet.
            </p>
          )}
          {events.map((event) => (
            <div key={event.id} className="flex gap-3">
              <div className="mt-0.5">
                <Clock className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{event.title}</span>
                  <span className="text-xs text-muted-foreground px-2 py-0.5 bg-muted rounded">
                    {EVENT_TYPE_LABELS[event.type] || event.type}
                  </span>
                </div>
                {event.description && (
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {event.description}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  {format(new Date(event.date), "MMM d, yyyy 'at' h:mm a")}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
