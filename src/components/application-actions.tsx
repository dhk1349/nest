"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { APPLICATION_STATUSES, STATUS_LABELS } from "@/lib/types";
import { toast } from "sonner";

interface Props {
  application: {
    id: string;
    status: string;
  };
}

export function ApplicationActions({ application }: Props) {
  const router = useRouter();

  async function updateStatus(status: string) {
    const res = await fetch(`/api/applications/${application.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success(`Status updated to ${STATUS_LABELS[status as keyof typeof STATUS_LABELS]}`);
      router.refresh();
    } else {
      toast.error("Failed to update status");
    }
  }

  async function deleteApplication() {
    if (!confirm("Delete this application?")) return;
    const res = await fetch(`/api/applications/${application.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Application deleted");
      router.push("/applications");
      router.refresh();
    } else {
      toast.error("Failed to delete");
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Select
        value={application.status}
        onValueChange={updateStatus}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {APPLICATION_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {STATUS_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={() => router.push(`/applications/${application.id}/edit`)}
          >
            <Pencil className="h-4 w-4 mr-2" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={deleteApplication}
            className="text-destructive"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
