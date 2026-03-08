"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Bot } from "lucide-react";
import { ClaudeTerminal } from "@/components/claude-terminal";

export function ClaudeProcessButton({
  pendingCount,
}: {
  pendingCount: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [terminalOpen, setTerminalOpen] = useState(false);
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const handleDone = useCallback(() => {
    // Only refresh if still on the queue page
    if (pathnameRef.current === "/queue") {
      router.refresh();
    }
  }, [router]);

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setTerminalOpen(true)}
        disabled={pendingCount === 0 || terminalOpen}
      >
        <Bot className="h-4 w-4 mr-2" />
        Process with Claude ({pendingCount})
      </Button>

      <ClaudeTerminal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        onDone={handleDone}
      />
    </>
  );
}
