import { prisma } from "@/lib/prisma";
import { spawn } from "child_process";
import { writeFileSync, unlinkSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";

export const dynamic = "force-dynamic";

export async function POST() {
  const items = await prisma.queueItem.findMany({
    where: { status: "pending" },
    orderBy: { createdAt: "asc" },
  });

  if (items.length === 0) {
    return Response.json(
      { error: "No pending items in queue" },
      { status: 400 }
    );
  }

  const itemIds = items.map((i) => i.id);

  // Mark all as processing
  await prisma.queueItem.updateMany({
    where: { id: { in: itemIds } },
    data: { status: "processing" },
  });

  const urls = items.map((i) => `- ${i.url}`).join("\n");
  const prompt = `Process these job posting URLs and create bookmarked applications for each one.

URLs to process:
${urls}

For each URL:
1. Fetch the page to extract: company name, job title/role, location, salary range (if available)
2. Create a bookmarked application by running:
   curl -s -X POST http://localhost:3000/api/applications -H "Content-Type: application/json" -d '{"company":"...","role":"...","url":"THE_URL","location":"...","salaryMin":NUMBER_OR_NULL,"salaryMax":NUMBER_OR_NULL,"status":"bookmarked","notes":"Brief summary of the role"}'
   Required fields: company, role. Optional: url, location, salaryMin (integer), salaryMax (integer), notes.
3. Show progress as you process each URL.

Important: Process ALL URLs listed above. If a URL fails to fetch, note the error and continue with the next one.`;

  const encoder = new TextEncoder();
  const stream = new TransformStream();
  const writer = stream.writable.getWriter();

  const send = async (event: {
    type: string;
    text?: string;
    code?: number;
  }) => {
    try {
      await writer.write(encoder.encode(JSON.stringify(event) + "\n"));
    } catch {
      // Stream may be closed
    }
  };

  // Spawn Claude CLI in background
  (async () => {
    try {
      await send({
        type: "status",
        text: `Processing ${items.length} queued URL(s) with Claude...`,
      });

      // Write prompt to temp file for reliable piping
      const promptPath = join(tmpdir(), `claude-prompt-${Date.now()}.txt`);
      writeFileSync(promptPath, prompt, "utf-8");

      // Pipe prompt file into claude -p
      const shellCmd =
        process.platform === "win32"
          ? `type "${promptPath}" | claude -p`
          : `cat "${promptPath}" | claude -p`;

      const proc = spawn(shellCmd, [], {
        shell: true,
        cwd: process.cwd(),
        env: process.env,
      });

      proc.stdout.on("data", (data: Buffer) => {
        send({ type: "output", text: data.toString() });
      });

      proc.stderr.on("data", (data: Buffer) => {
        send({ type: "output", text: data.toString() });
      });

      proc.on("close", async (code: number | null) => {
        // Clean up temp file
        try {
          unlinkSync(promptPath);
        } catch {
          // Ignore
        }

        if (code === 0) {
          await prisma.queueItem.updateMany({
            where: { id: { in: itemIds } },
            data: { status: "completed" },
          });
          await send({ type: "done", code: 0, text: "Processing complete!" });
        } else {
          await prisma.queueItem.updateMany({
            where: { id: { in: itemIds } },
            data: {
              status: "failed",
              error: `Claude exited with code ${code}`,
            },
          });
          await send({
            type: "done",
            code: code ?? 1,
            text: `Claude exited with code ${code}`,
          });
        }

        try {
          await writer.close();
        } catch {
          // Already closed
        }
      });

      proc.on("error", async (err: Error) => {
        // Clean up temp file
        try {
          unlinkSync(promptPath);
        } catch {
          // Ignore
        }

        await send({ type: "error", text: err.message });
        // Reset items back to pending since we couldn't start
        await prisma.queueItem.updateMany({
          where: { id: { in: itemIds } },
          data: { status: "failed", error: err.message },
        });

        try {
          await writer.close();
        } catch {
          // Already closed
        }
      });
    } catch (err) {
      await send({
        type: "error",
        text: `Failed to start Claude: ${err}`,
      });
      // Reset items back to pending
      await prisma.queueItem.updateMany({
        where: { id: { in: itemIds } },
        data: { status: "pending" },
      });

      try {
        await writer.close();
      } catch {
        // Already closed
      }
    }
  })();

  return new Response(stream.readable, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
