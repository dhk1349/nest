"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface Flashcard {
  id: string;
  question: string;
  answer: string;
  confidence: number;
  repetition: number;
  nextReview: Date | string;
}

const CONFIDENCE_LABELS = ["", "Unsure", "Weak", "Okay", "Good", "Mastered"];
const CONFIDENCE_COLORS = [
  "",
  "bg-red-100 text-red-800",
  "bg-orange-100 text-orange-800",
  "bg-yellow-100 text-yellow-800",
  "bg-blue-100 text-blue-800",
  "bg-green-100 text-green-800",
];

export function FlashcardList({
  flashcards,
  topicId,
}: {
  flashcards: Flashcard[];
  topicId: string;
}) {
  const router = useRouter();

  async function handleDelete(cardId: string) {
    if (!confirm("Delete this flashcard?")) return;
    try {
      const res = await fetch(`/api/flashcards/${cardId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Flashcard deleted");
      router.refresh();
    } catch {
      toast.error("Failed to delete flashcard");
    }
  }

  if (flashcards.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-8">
        No flashcards yet. Add your first card to start studying.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {flashcards.map((card) => (
        <Card key={card.id} className="border">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-2">
                <p className="text-sm font-medium">Q: {card.question}</p>
                <p className="text-sm text-muted-foreground">A: {card.answer}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className={CONFIDENCE_COLORS[card.confidence]}
                >
                  {CONFIDENCE_LABELS[card.confidence]}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Next: {format(new Date(card.nextReview), "MMM d")}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleDelete(card.id)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
