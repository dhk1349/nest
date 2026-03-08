"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { APPLICATION_STATUSES, STATUS_LABELS } from "@/lib/types";
import { useCallback } from "react";

export function ApplicationFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value && value !== "all") {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`/applications?${params.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <div className="flex gap-3 mb-4">
      <Input
        placeholder="Search company or role..."
        defaultValue={searchParams.get("search") ?? ""}
        onChange={(e) => {
          const timeout = setTimeout(() => {
            updateFilter("search", e.target.value);
          }, 300);
          return () => clearTimeout(timeout);
        }}
        className="max-w-xs"
      />
      <Select
        defaultValue={searchParams.get("status") ?? "all"}
        onValueChange={(v) => updateFilter("status", v)}
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          {APPLICATION_STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {STATUS_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        placeholder="Filter by location..."
        defaultValue={searchParams.get("location") ?? ""}
        onChange={(e) => {
          const timeout = setTimeout(() => {
            updateFilter("location", e.target.value);
          }, 300);
          return () => clearTimeout(timeout);
        }}
        className="max-w-xs"
      />
    </div>
  );
}
