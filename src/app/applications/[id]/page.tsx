import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  ExternalLink,
  Calendar,
  MapPin,
  DollarSign,
  Pencil,
} from "lucide-react";
import { format } from "date-fns";
import type { ApplicationStatus } from "@/lib/types";
import { ApplicationTimeline } from "@/components/application-timeline";
import { ApplicationContacts } from "@/components/application-contacts";
import { ApplicationActions } from "@/components/application-actions";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ApplicationDetailPage({ params }: Props) {
  const { id } = await params;
  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      events: { orderBy: { date: "desc" } },
      contacts: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!application) notFound();

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/applications">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{application.company}</h1>
            <StatusBadge
              status={application.status as ApplicationStatus}
            />
          </div>
          <p className="text-muted-foreground text-lg">{application.role}</p>
        </div>
        <ApplicationActions application={application} />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {application.location && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{application.location}</span>
                </div>
              )}
              {(application.salaryMin || application.salaryMax) && (
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {application.salaryMin &&
                      `$${(application.salaryMin / 1000).toFixed(0)}k`}
                    {application.salaryMin && application.salaryMax && " - "}
                    {application.salaryMax &&
                      `$${(application.salaryMax / 1000).toFixed(0)}k`}
                  </span>
                </div>
              )}
              {application.url && (
                <div className="flex items-center gap-2 text-sm">
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  <a
                    href={application.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Job Posting
                  </a>
                </div>
              )}
              {application.appliedAt && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Applied {format(new Date(application.appliedAt), "MMM d, yyyy")}
                  </span>
                </div>
              )}
              {application.notes && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-1">Notes</p>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {application.notes}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <ApplicationTimeline
            applicationId={application.id}
            events={application.events}
          />
        </div>

        <div>
          <ApplicationContacts
            applicationId={application.id}
            contacts={application.contacts}
          />
        </div>
      </div>
    </div>
  );
}
