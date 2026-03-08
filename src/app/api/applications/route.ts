import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const search = searchParams.get("search");
  const location = searchParams.get("location");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (location) where.location = { contains: location };
  if (search) {
    where.OR = [
      { company: { contains: search } },
      { role: { contains: search } },
    ];
  }

  const applications = await prisma.application.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { events: true, contacts: true } } },
  });

  return NextResponse.json(applications);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const application = await prisma.application.create({
    data: {
      company: body.company,
      role: body.role,
      url: body.url || null,
      location: body.location || null,
      salaryMin: body.salaryMin ? parseInt(body.salaryMin) : null,
      salaryMax: body.salaryMax ? parseInt(body.salaryMax) : null,
      status: body.status || "bookmarked",
      notes: body.notes || null,
      appliedAt: body.appliedAt ? new Date(body.appliedAt) : null,
      events: {
        create: {
          type: "status_change",
          title: `Application created with status: ${body.status || "bookmarked"}`,
        },
      },
    },
  });

  return NextResponse.json(application, { status: 201 });
}
