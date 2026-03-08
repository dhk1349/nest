import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TopicTree } from "@/components/topic-tree";
import { EmptyState } from "@/components/empty-state";
import { SeedTopicsButton } from "@/components/seed-topics-button";
import { BookOpen } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function PrepPage() {
  const topics = await prisma.topic.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { flashcards: true } },
      flashcards: {
        select: {
          nextReview: true,
          repetition: true,
        },
      },
    },
  });

  const totalCards = await prisma.flashcard.count();
  const dueCards = await prisma.flashcard.count({
    where: { nextReview: { lte: new Date() } },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Interview Prep</h1>
        <div className="flex gap-2">
          {dueCards > 0 && (
            <Link href="/prep/review">
              <Button>
                Review ({dueCards} due)
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Topics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{topics.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Flashcards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCards}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Due for Review
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dueCards}</div>
          </CardContent>
        </Card>
      </div>

      {topics.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <EmptyState
              icon={BookOpen}
              title="No topics yet"
              description="Seed the default topic structure to get started with interview prep."
              action={<SeedTopicsButton />}
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Topic Tree</CardTitle>
          </CardHeader>
          <CardContent>
            <TopicTree topics={topics} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
