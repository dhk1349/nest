"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Play } from "lucide-react";

export function QueueProcessButton({
  pendingCount,
}: {
  pendingCount: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleProcess() {
    setLoading(true);
    try {
      const res = await fetch("/api/queue/process", { method: "POST" });
      const data = await res.json();
      if (data.processed > 0) {
        toast.success(`Created ${data.processed} application(s)`);
      }
      if (data.failed > 0) {
        toast.error(`${data.failed} URL(s) failed to process`);
      }
      if (data.processed === 0 && data.failed === 0) {
        toast.info("No pending items to process");
      }
      router.refresh();
    } catch {
      toast.error("Failed to process queue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={handleProcess} disabled={loading || pendingCount === 0}>
      <Play className="h-4 w-4 mr-2" />
      {loading ? "Processing..." : `Process Queue (${pendingCount})`}
    </Button>
  );
}
