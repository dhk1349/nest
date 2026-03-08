import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Briefcase } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { ApplicationStatus } from "@/lib/types";
import { ApplicationFilters } from "@/components/application-filters";

interface Props {
  searchParams: Promise<{ status?: string; search?: string; location?: string }>;
}

export default async function ApplicationsPage({ searchParams }: Props) {
  const params = await searchParams;
  const where: Prisma.ApplicationWhereInput = {};

  if (params.status) where.status = params.status;
  if (params.location) where.location = { contains: params.location };
  if (params.search) {
    where.OR = [
      { company: { contains: params.search } },
      { role: { contains: params.search } },
    ];
  }

  const applications = await prisma.application.findMany({
    where,
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Applications</h1>
        <Link href="/applications/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Application
          </Button>
        </Link>
      </div>

      <ApplicationFilters />

      {applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications yet"
          description="Start tracking your job applications by adding your first one."
          action={
            <Link href="/applications/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Application
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Salary Range</TableHead>
                <TableHead>Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applications.map((app) => (
                <TableRow key={app.id}>
                  <TableCell>
                    <Link
                      href={`/applications/${app.id}`}
                      className="font-medium hover:underline"
                    >
                      {app.company}
                    </Link>
                  </TableCell>
                  <TableCell>{app.role}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {app.location || "—"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={app.status as ApplicationStatus}
                    />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {app.salaryMin && app.salaryMax
                      ? `$${(app.salaryMin / 1000).toFixed(0)}k - $${(app.salaryMax / 1000).toFixed(0)}k`
                      : "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDistanceToNow(new Date(app.updatedAt), {
                      addSuffix: true,
                    })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
