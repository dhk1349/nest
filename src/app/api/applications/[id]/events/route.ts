import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const event = await prisma.applicationEvent.create({
    data: {
      applicationId: id,
      type: body.type,
      title: body.title,
      description: body.description || null,
      date: body.date ? new Date(body.date) : new Date(),
    },
  });

  return NextResponse.json(event, { status: 201 });
}
