import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { APPLICATION_STATUSES } from "@/lib/types";

export async function GET() {
  const applications = await prisma.application.findMany({
    select: { status: true },
  });

  const total = applications.length;
  const byStatus: Record<string, number> = {};
  for (const s of APPLICATION_STATUSES) {
    byStatus[s] = applications.filter((a: { status: string }) => a.status === s).length;
  }

  const activeCount = total - (byStatus.accepted || 0) - (byStatus.rejected || 0);

  const upcomingEvents = await prisma.applicationEvent.findMany({
    where: {
      type: "interview_scheduled",
      date: { gte: new Date() },
    },
    include: {
      application: { select: { company: true, role: true } },
    },
    orderBy: { date: "asc" },
    take: 5,
  });

  const recentApplications = await prisma.application.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true,
      company: true,
      role: true,
      status: true,
      createdAt: true,
      location: true,
    },
  });

  return NextResponse.json({
    total,
    activeCount,
    byStatus,
    upcomingEvents,
    recentApplications,
  });
}
