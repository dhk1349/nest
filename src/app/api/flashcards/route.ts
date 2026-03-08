import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const flashcard = await prisma.flashcard.create({
    data: {
      topicId: body.topicId,
      question: body.question,
      answer: body.answer,
    },
  });

  return NextResponse.json(flashcard, { status: 201 });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const topicId = searchParams.get("topicId");
  const due = searchParams.get("due");

  const where: Record<string, unknown> = {};
  if (topicId) where.topicId = topicId;
  if (due === "true") where.nextReview = { lte: new Date() };

  const flashcards = await prisma.flashcard.findMany({
    where,
    include: { topic: { select: { name: true } } },
    orderBy: { nextReview: "asc" },
    take: due === "true" ? 20 : undefined,
  });

  return NextResponse.json(flashcards);
}
