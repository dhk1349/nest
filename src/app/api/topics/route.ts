import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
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

  return NextResponse.json(topics);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const topic = await prisma.topic.create({
    data: {
      name: body.name,
      description: body.description || null,
      parentId: body.parentId || null,
      sortOrder: body.sortOrder ?? 0,
    },
  });

  return NextResponse.json(topic, { status: 201 });
}
