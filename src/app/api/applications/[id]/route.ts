import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      events: { orderBy: { date: "desc" } },
      contacts: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!application) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(application);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const current = await prisma.application.findUnique({ where: { id } });
  if (!current) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data: Record<string, unknown> = {};
  if (body.company !== undefined) data.company = body.company;
  if (body.role !== undefined) data.role = body.role;
  if (body.url !== undefined) data.url = body.url || null;
  if (body.location !== undefined) data.location = body.location || null;
  if (body.salaryMin !== undefined)
    data.salaryMin = body.salaryMin ? parseInt(body.salaryMin) : null;
  if (body.salaryMax !== undefined)
    data.salaryMax = body.salaryMax ? parseInt(body.salaryMax) : null;
  if (body.notes !== undefined) data.notes = body.notes || null;
  if (body.appliedAt !== undefined)
    data.appliedAt = body.appliedAt ? new Date(body.appliedAt) : null;

  if (body.status !== undefined && body.status !== current.status) {
    data.status = body.status;
    // Create a status change event
    await prisma.applicationEvent.create({
      data: {
        applicationId: id,
        type: "status_change",
        title: `Status changed from ${current.status} to ${body.status}`,
      },
    });
  }

  const application = await prisma.application.update({
    where: { id },
    data,
  });

  return NextResponse.json(application);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.application.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
