import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { supermemo, type SuperMemoGrade } from "supermemo";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const quality = body.quality as number; // 0-5

  const flashcard = await prisma.flashcard.findUnique({ where: { id } });
  if (!flashcard) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Calculate SM-2 values
  const sm2Result = supermemo({
    interval: flashcard.interval,
    repetition: flashcard.repetition,
    efactor: flashcard.efactor,
  }, quality as SuperMemoGrade);

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + sm2Result.interval);

  // Map quality to confidence: 0-1 = 1, 2 = 2, 3 = 3, 4 = 4, 5 = 5
  const confidence = Math.max(1, Math.min(5, quality));

  // Update flashcard with new SM-2 values
  const updated = await prisma.flashcard.update({
    where: { id },
    data: {
      interval: sm2Result.interval,
      repetition: sm2Result.repetition,
      efactor: sm2Result.efactor,
      nextReview,
      confidence,
    },
  });

  // Record review
  await prisma.review.create({
    data: {
      flashcardId: id,
      quality,
    },
  });

  return NextResponse.json(updated);
}
