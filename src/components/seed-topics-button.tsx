"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";

export function SeedTopicsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSeed() {
    setLoading(true);
    try {
      const res = await fetch("/api/topics/seed", { method: "POST" });
      const data = await res.json();
      toast.success(data.message);
      router.refresh();
    } catch {
      toast.error("Failed to seed topics");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={handleSeed} disabled={loading}>
      <Sparkles className="h-4 w-4 mr-2" />
      {loading ? "Seeding..." : "Seed Default Topics"}
    </Button>
  );
}
