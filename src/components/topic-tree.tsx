"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, ChevronDown, BookOpen } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface TopicNode {
  id: string;
  name: string;
  description: string | null;
  parentId: string | null;
  sortOrder: number;
  _count: { flashcards: number };
  flashcards: { nextReview: string | Date; repetition: number }[];
  children?: TopicNode[];
}

function getProgress(topic: TopicNode, allTopics: TopicNode[]): { total: number; mastered: number } {
  const directCards = topic.flashcards.length;
  const directMastered = topic.flashcards.filter((f) => f.repetition >= 3).length;

  const children = allTopics.filter((t) => t.parentId === topic.id);
  let total = directCards;
  let mastered = directMastered;

  for (const child of children) {
    const childProgress = getProgress(child, allTopics);
    total += childProgress.total;
    mastered += childProgress.mastered;
  }

  return { total, mastered };
}

function TopicItem({
  topic,
  allTopics,
  depth,
}: {
  topic: TopicNode;
  allTopics: TopicNode[];
  depth: number;
}) {
  const [expanded, setExpanded] = useState(depth === 0);
  const children = allTopics.filter((t) => t.parentId === topic.id);
  const hasChildren = children.length > 0;
  const progress = getProgress(topic, allTopics);
  const progressPercent =
    progress.total > 0 ? Math.round((progress.mastered / progress.total) * 100) : 0;

  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-2 py-2 px-3 rounded-md hover:bg-accent transition-colors",
          depth === 0 && "font-semibold"
        )}
        style={{ paddingLeft: `${depth * 20 + 12}px` }}
      >
        {hasChildren ? (
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-0.5 hover:bg-muted rounded"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        ) : (
          <span className="w-5" />
        )}

        <BookOpen className="h-4 w-4 text-muted-foreground flex-shrink-0" />

        <Link
          href={`/prep/topics/${topic.id}`}
          className="flex-1 text-sm hover:underline"
        >
          {topic.name}
        </Link>

        {progress.total > 0 && (
          <div className="flex items-center gap-2 min-w-[120px]">
            <Progress value={progressPercent} className="h-2 flex-1" />
            <span className="text-xs text-muted-foreground w-12 text-right">
              {progress.mastered}/{progress.total}
            </span>
          </div>
        )}

        {progress.total === 0 && (
          <span className="text-xs text-muted-foreground">No cards</span>
        )}
      </div>

      {expanded && hasChildren && (
        <div>
          {children
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
            .map((child) => (
              <TopicItem
                key={child.id}
                topic={child}
                allTopics={allTopics}
                depth={depth + 1}
              />
            ))}
        </div>
      )}
    </div>
  );
}

export function TopicTree({ topics }: { topics: TopicNode[] }) {
  const rootTopics = topics
    .filter((t) => !t.parentId)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  return (
    <div className="space-y-1">
      {rootTopics.map((topic) => (
        <TopicItem
          key={topic.id}
          topic={topic}
          allTopics={topics}
          depth={0}
        />
      ))}
    </div>
  );
}
