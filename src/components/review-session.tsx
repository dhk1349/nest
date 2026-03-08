"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Eye,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

interface ReviewCard {
  id: string;
  question: string;
  answer: string;
  topicName: string;
  confidence: number;
  repetition: number;
}

interface ReviewResult {
  cardId: string;
  quality: number;
}

const QUALITY_OPTIONS = [
  { value: 0, label: "Blackout", color: "bg-red-500 hover:bg-red-600", desc: "Complete failure" },
  { value: 1, label: "Wrong", color: "bg-red-400 hover:bg-red-500", desc: "Incorrect, but recognized" },
  { value: 2, label: "Hard", color: "bg-orange-400 hover:bg-orange-500", desc: "Correct with difficulty" },
  { value: 3, label: "Good", color: "bg-yellow-400 hover:bg-yellow-500", desc: "Correct with effort" },
  { value: 4, label: "Easy", color: "bg-green-400 hover:bg-green-500", desc: "Correct, easy recall" },
  { value: 5, label: "Perfect", color: "bg-green-500 hover:bg-green-600", desc: "Instant recall" },
];

export function ReviewSession({ cards }: { cards: ReviewCard[] }) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [results, setResults] = useState<ReviewResult[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const currentCard = cards[currentIndex];
  const progressPercent = ((currentIndex) / cards.length) * 100;

  async function handleRate(quality: number) {
    if (submitting) return;
    setSubmitting(true);

    try {
      const res = await fetch(`/api/flashcards/${currentCard.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quality }),
      });
      if (!res.ok) throw new Error("Failed");

      setResults((prev) => [...prev, { cardId: currentCard.id, quality }]);

      if (currentIndex + 1 >= cards.length) {
        setIsComplete(true);
      } else {
        setCurrentIndex((prev) => prev + 1);
        setShowAnswer(false);
      }
    } catch {
      toast.error("Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  }

  if (isComplete) {
    const avgQuality =
      results.reduce((sum, r) => sum + r.quality, 0) / results.length;
    const goodCount = results.filter((r) => r.quality >= 3).length;
    const poorCount = results.filter((r) => r.quality < 3).length;

    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-2" />
          <CardTitle>Session Complete!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-lg bg-muted">
              <div className="text-2xl font-bold">{results.length}</div>
              <div className="text-sm text-muted-foreground">Cards Reviewed</div>
            </div>
            <div className="p-4 rounded-lg bg-green-50">
              <div className="text-2xl font-bold text-green-600">{goodCount}</div>
              <div className="text-sm text-muted-foreground">Good/Easy</div>
            </div>
            <div className="p-4 rounded-lg bg-red-50">
              <div className="text-2xl font-bold text-red-600">{poorCount}</div>
              <div className="text-sm text-muted-foreground">Needs Work</div>
            </div>
          </div>
          <div className="text-center text-sm text-muted-foreground">
            Average Quality: {avgQuality.toFixed(1)} / 5
          </div>
          <div className="flex justify-center gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => {
                router.refresh();
                setCurrentIndex(0);
                setShowAnswer(false);
                setResults([]);
                setIsComplete(false);
              }}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Review Again
            </Button>
            <Button onClick={() => router.push("/prep")}>
              <ArrowRight className="h-4 w-4 mr-2" />
              Back to Prep
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Progress value={progressPercent} className="flex-1 h-2" />
        <span className="text-sm text-muted-foreground whitespace-nowrap">
          {currentIndex + 1} / {cards.length}
        </span>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Badge variant="secondary">{currentCard.topicName}</Badge>
            <span className="text-xs text-muted-foreground">
              Rep: {currentCard.repetition}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="min-h-[100px]">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Question
            </h3>
            <p className="text-lg whitespace-pre-wrap">{currentCard.question}</p>
          </div>

          {showAnswer ? (
            <>
              <div className="border-t pt-4 min-h-[100px]">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">
                  Answer
                </h3>
                <p className="text-lg whitespace-pre-wrap">
                  {currentCard.answer}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-3 text-center">
                  How well did you know this?
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {QUALITY_OPTIONS.map((opt) => (
                    <Button
                      key={opt.value}
                      onClick={() => handleRate(opt.value)}
                      disabled={submitting}
                      variant="outline"
                      className="flex flex-col h-auto py-3"
                    >
                      <span className="font-medium">{opt.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {opt.desc}
                      </span>
                    </Button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <Button
              onClick={() => setShowAnswer(true)}
              className="w-full"
              size="lg"
            >
              <Eye className="h-4 w-4 mr-2" />
              Show Answer
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
