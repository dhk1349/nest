import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.queueItem.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const urls: string[] = body.urls;

  if (!urls || !Array.isArray(urls) || urls.length === 0) {
    return NextResponse.json(
      { error: "urls array is required" },
      { status: 400 }
    );
  }

  const validUrls = urls
    .map((u: string) => u.trim())
    .filter(
      (u: string) =>
        u.length > 0 && (u.startsWith("http://") || u.startsWith("https://"))
    );

  if (validUrls.length === 0) {
    return NextResponse.json(
      { error: "No valid URLs provided. URLs must start with http:// or https://" },
      { status: 400 }
    );
  }

  const items = await prisma.queueItem.createMany({
    data: validUrls.map((url: string) => ({ url })),
  });

  return NextResponse.json(
    { message: `${items.count} URL(s) added to queue`, count: items.count },
    { status: 201 }
  );
}
