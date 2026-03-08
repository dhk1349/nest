import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/empty-state";
import { QueueStatusBadge } from "@/components/queue-status-badge";
import { QueueUrlForm } from "@/components/queue-url-form";
import { QueueProcessButton } from "@/components/queue-process-button";
import { ClaudeProcessButton } from "@/components/claude-process-button";
import { QueueItemActions } from "@/components/queue-item-actions";
import { ListTodo } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { QueueStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function QueuePage() {
  const items = await prisma.queueItem.findMany({
    orderBy: { createdAt: "desc" },
  });

  const pendingCount = items.filter((i) => i.status === "pending").length;
  const completedCount = items.filter((i) => i.status === "completed").length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Job Queue</h1>
        <div className="flex items-center gap-2">
          <ClaudeProcessButton pendingCount={pendingCount} />
          <QueueProcessButton pendingCount={pendingCount} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Queued
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{items.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCount}</div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <QueueUrlForm />

        {items.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <EmptyState
                icon={ListTodo}
                title="Queue is empty"
                description="Paste job posting URLs above to add them to the queue."
              />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Queue Items</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>URL</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Error</TableHead>
                    <TableHead>Added</TableHead>
                    <TableHead className="w-[50px]" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="max-w-md truncate font-mono text-sm">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline text-blue-600"
                        >
                          {item.url}
                        </a>
                      </TableCell>
                      <TableCell>
                        <QueueStatusBadge
                          status={item.status as QueueStatus}
                        />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                        {item.error || "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDistanceToNow(new Date(item.createdAt), {
                          addSuffix: true,
                        })}
                      </TableCell>
                      <TableCell>
                        <QueueItemActions id={item.id} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
