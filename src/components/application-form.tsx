"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APPLICATION_STATUSES, STATUS_LABELS } from "@/lib/types";
import { toast } from "sonner";

interface ApplicationFormProps {
  initialData?: {
    id: string;
    company: string;
    role: string;
    url: string | null;
    location: string | null;
    salaryMin: number | null;
    salaryMax: number | null;
    status: string;
    notes: string | null;
    appliedAt: string | null;
  };
}

export function ApplicationForm({ initialData }: ApplicationFormProps) {
  const router = useRouter();
  const isEditing = !!initialData;
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      company: formData.get("company") as string,
      role: formData.get("role") as string,
      url: formData.get("url") as string,
      location: formData.get("location") as string,
      salaryMin: formData.get("salaryMin") as string,
      salaryMax: formData.get("salaryMax") as string,
      status: formData.get("status") as string,
      notes: formData.get("notes") as string,
      appliedAt: formData.get("appliedAt") as string,
    };

    try {
      const url = isEditing
        ? `/api/applications/${initialData.id}`
        : "/api/applications";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Failed to save");

      const app = await res.json();
      toast.success(isEditing ? "Application updated" : "Application created");
      router.push(`/applications/${app.id}`);
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {isEditing ? "Edit Application" : "New Application"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company">Company *</Label>
              <Input
                id="company"
                name="company"
                required
                defaultValue={initialData?.company ?? ""}
                placeholder="e.g. Google"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role *</Label>
              <Input
                id="role"
                name="role"
                required
                defaultValue={initialData?.role ?? ""}
                placeholder="e.g. Software Engineer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="url">Job URL</Label>
              <Input
                id="url"
                name="url"
                type="url"
                defaultValue={initialData?.url ?? ""}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                name="location"
                defaultValue={initialData?.location ?? ""}
                placeholder="e.g. San Francisco, CA"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="salaryMin">Salary Min ($)</Label>
              <Input
                id="salaryMin"
                name="salaryMin"
                type="number"
                defaultValue={initialData?.salaryMin ?? ""}
                placeholder="e.g. 150000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salaryMax">Salary Max ($)</Label>
              <Input
                id="salaryMax"
                name="salaryMax"
                type="number"
                defaultValue={initialData?.salaryMax ?? ""}
                placeholder="e.g. 250000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                name="status"
                defaultValue={initialData?.status ?? "bookmarked"}
              >
                <SelectTrigger>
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
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="appliedAt">Applied Date</Label>
            <Input
              id="appliedAt"
              name="appliedAt"
              type="date"
              defaultValue={
                initialData?.appliedAt
                  ? new Date(initialData.appliedAt).toISOString().split("T")[0]
                  : ""
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              defaultValue={initialData?.notes ?? ""}
              placeholder="Any notes about this application..."
              rows={4}
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={loading}>
              {loading
                ? "Saving..."
                : isEditing
                  ? "Update Application"
                  : "Create Application"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
