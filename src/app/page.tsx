import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import {
  Briefcase,
  Plus,
  GraduationCap,
  Target,
  TrendingUp,
  Calendar,
  BookOpen,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  type ApplicationStatus,
} from "@/lib/types";
import { FunnelChart } from "@/components/funnel-chart";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const applications = await prisma.application.findMany({
    select: { status: true },
  });

  const total = applications.length;
  const byStatus: Record<string, number> = {};
  for (const s of APPLICATION_STATUSES) {
    byStatus[s] = applications.filter(
      (a: { status: string }) => a.status === s
    ).length;
  }
  const activeCount =
    total - (byStatus.accepted || 0) - (byStatus.rejected || 0);

  const upcomingEvents = await prisma.applicationEvent.findMany({
    where: {
      type: "interview_scheduled",
      date: { gte: new Date() },
    },
    include: {
      application: { select: { company: true, role: true, id: true } },
    },
    orderBy: { date: "asc" },
    take: 5,
  });

  const recentApplications = await prisma.application.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true,
      company: true,
      role: true,
      status: true,
      createdAt: true,
      location: true,
    },
  });

  const totalCards = await prisma.flashcard.count();
  const dueCards = await prisma.flashcard.count({
    where: { nextReview: { lte: new Date() } },
  });
  const masteredCards = await prisma.flashcard.count({
    where: { repetition: { gte: 3 } },
  });

  const rootTopics = await prisma.topic.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
    },
  });

  // Get flashcard counts per root topic tree
  const topicProgress = await Promise.all(
    rootTopics.map(async (rt) => {
      const allTopicIds = await getDescendantIds(rt.id);
      allTopicIds.push(rt.id);

      const totalInTopic = await prisma.flashcard.count({
        where: { topicId: { in: allTopicIds } },
      });
      const masteredInTopic = await prisma.flashcard.count({
        where: {
          topicId: { in: allTopicIds },
          repetition: { gte: 3 },
        },
      });

      return {
        name: rt.name,
        total: totalInTopic,
        mastered: masteredInTopic,
      };
    })
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex gap-2">
          <Link href="/applications/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Application
            </Button>
          </Link>
          {dueCards > 0 && (
            <Link href="/prep/review">
              <Button variant="outline">
                <GraduationCap className="h-4 w-4 mr-2" />
                Review ({dueCards} due)
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="Total Applications"
          value={total}
          icon={Briefcase}
          description={`${activeCount} active`}
        />
        <StatCard
          title="Interviews"
          value={upcomingEvents.length}
          icon={Calendar}
          description="upcoming"
        />
        <StatCard
          title="Flashcards"
          value={totalCards}
          icon={BookOpen}
          description={`${masteredCards} mastered`}
        />
        <StatCard
          title="Due for Review"
          value={dueCards}
          icon={Target}
          description="cards ready"
        />
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Funnel Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Application Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FunnelChart data={byStatus} />
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Interviews
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No upcoming interviews scheduled.
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={`/applications/${event.application.id}`}
                    className="flex items-center justify-between p-3 rounded-md hover:bg-accent transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {event.application.company}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {event.title}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(event.date), "MMM d, h:mm a")}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Prep Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Prep Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topicProgress.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-2">
                  No topics yet.
                </p>
                <Link href="/prep">
                  <Button variant="outline" size="sm">
                    Go to Prep
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {topicProgress.map((tp) => (
                  <div key={tp.name}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium">{tp.name}</span>
                      <span className="text-muted-foreground">
                        {tp.mastered}/{tp.total}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary rounded-full h-2 transition-all"
                        style={{
                          width:
                            tp.total > 0
                              ? `${(tp.mastered / tp.total) * 100}%`
                              : "0%",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Applications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Recent Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentApplications.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No applications yet.
              </p>
            ) : (
              <div className="space-y-3">
                {recentApplications.map((app) => (
                  <Link
                    key={app.id}
                    href={`/applications/${app.id}`}
                    className="flex items-center justify-between p-3 rounded-md hover:bg-accent transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium">{app.company}</p>
                      <p className="text-xs text-muted-foreground">
                        {app.role}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        status={app.status as ApplicationStatus}
                      />
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(app.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

async function getDescendantIds(topicId: string): Promise<string[]> {
  const children = await prisma.topic.findMany({
    where: { parentId: topicId },
    select: { id: true },
  });
  const ids: string[] = [];
  for (const child of children) {
    ids.push(child.id);
    const grandchildren = await getDescendantIds(child.id);
    ids.push(...grandchildren);
  }
  return ids;
}
