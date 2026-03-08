import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const topic = await prisma.topic.findUnique({
    where: { id },
    include: {
      children: {
        orderBy: { sortOrder: "asc" },
        include: {
          _count: { select: { flashcards: true } },
          flashcards: { select: { nextReview: true, repetition: true } },
        },
      },
      flashcards: {
        orderBy: { createdAt: "desc" },
      },
      parent: true,
    },
  });

  if (!topic) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(topic);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const topic = await prisma.topic.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
    },
  });

  return NextResponse.json(topic);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.topic.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
