import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen } from "lucide-react";
import { FlashcardList } from "@/components/flashcard-list";
import { AddFlashcardForm } from "@/components/add-flashcard-form";
import { AddSubtopicForm } from "@/components/add-subtopic-form";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TopicDetailPage({ params }: Props) {
  const { id } = await params;
  const topic = await prisma.topic.findUnique({
    where: { id },
    include: {
      children: {
        orderBy: { sortOrder: "asc" },
        include: {
          _count: { select: { flashcards: true } },
        },
      },
      flashcards: {
        orderBy: { createdAt: "desc" },
      },
      parent: true,
    },
  });

  if (!topic) notFound();

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href={topic.parent ? `/prep/topics/${topic.parent.id}` : "/prep"}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">{topic.name}</h1>
          {topic.description && (
            <p className="text-muted-foreground">{topic.description}</p>
          )}
          {topic.parent && (
            <p className="text-sm text-muted-foreground">
              Parent:{" "}
              <Link
                href={`/prep/topics/${topic.parent.id}`}
                className="hover:underline"
              >
                {topic.parent.name}
              </Link>
            </p>
          )}
        </div>
      </div>

      {topic.children.length > 0 && (
        <Card className="mb-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Subtopics</CardTitle>
            <AddSubtopicForm parentId={topic.id} />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {topic.children.map((child) => (
                <Link
                  key={child.id}
                  href={`/prep/topics/${child.id}`}
                  className="flex items-center gap-3 p-3 rounded-md hover:bg-accent transition-colors"
                >
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1 text-sm font-medium">
                    {child.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {child._count.flashcards} cards
                  </span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {topic.children.length === 0 && (
        <AddSubtopicForm parentId={topic.id} />
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Flashcards ({topic.flashcards.length})</CardTitle>
          <AddFlashcardForm topicId={topic.id} />
        </CardHeader>
        <CardContent>
          <FlashcardList flashcards={topic.flashcards} topicId={topic.id} />
        </CardContent>
      </Card>
    </div>
  );
}
