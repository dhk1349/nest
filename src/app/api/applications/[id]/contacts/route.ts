import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const contact = await prisma.contact.create({
    data: {
      applicationId: id,
      name: body.name,
      role: body.role || null,
      email: body.email || null,
      linkedin: body.linkedin || null,
      notes: body.notes || null,
    },
  });

  return NextResponse.json(contact, { status: 201 });
}
