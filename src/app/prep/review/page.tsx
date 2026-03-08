import { prisma } from "@/lib/prisma";
import { ReviewSession } from "@/components/review-session";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  const dueCards = await prisma.flashcard.findMany({
    where: { nextReview: { lte: new Date() } },
    include: { topic: { select: { name: true } } },
    orderBy: { nextReview: "asc" },
    take: 20,
  });

  if (dueCards.length === 0) {
    return (
      <div>
        <h1 className="text-3xl font-bold mb-6">Review Session</h1>
        <Card>
          <CardContent className="pt-6">
            <EmptyState
              icon={GraduationCap}
              title="No cards due for review"
              description="All caught up! Add more flashcards or check back later."
              action={
                <Link href="/prep">
                  <Button variant="outline">Go to Prep</Button>
                </Link>
              }
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Review Session</h1>
      <ReviewSession
        cards={dueCards.map((c) => ({
          id: c.id,
          question: c.question,
          answer: c.answer,
          topicName: c.topic.name,
          confidence: c.confidence,
          repetition: c.repetition,
        }))}
      />
    </div>
  );
}
