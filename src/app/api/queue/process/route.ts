import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function extractDomain(url: string): string {
  try {
    const hostname = new URL(url).hostname;
    return hostname.replace(/^www\./, "").split(".")[0];
  } catch {
    return "Unknown";
  }
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function extractJobInfo(
  html: string,
  url: string
): { company: string; role: string; notes: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";

  const ogTitleMatch =
    html.match(
      /<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']*)["']/i
    ) ||
    html.match(
      /<meta[^>]*content=["']([^"']*)["'][^>]*property=["']og:title["']/i
    );
  const ogTitle = ogTitleMatch ? ogTitleMatch[1].trim() : "";

  const ogDescMatch =
    html.match(
      /<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']*)["']/i
    ) ||
    html.match(
      /<meta[^>]*content=["']([^"']*)["'][^>]*property=["']og:description["']/i
    );
  const metaDescMatch =
    html.match(
      /<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i
    ) ||
    html.match(
      /<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i
    );
  const description =
    ogDescMatch?.[1]?.trim() || metaDescMatch?.[1]?.trim() || "";

  const siteNameMatch =
    html.match(
      /<meta[^>]*property=["']og:site_name["'][^>]*content=["']([^"']*)["']/i
    ) ||
    html.match(
      /<meta[^>]*content=["']([^"']*)["'][^>]*property=["']og:site_name["']/i
    );
  const siteName = siteNameMatch ? siteNameMatch[1].trim() : "";

  const bestTitle = ogTitle || title;
  let company = siteName || capitalizeFirst(extractDomain(url));
  let role = "Unknown Role";

  if (bestTitle) {
    const atMatch = bestTitle.match(
      /^(.+?)\s+at\s+(.+?)(?:\s*[-|]|$)/i
    );
    if (atMatch) {
      role = atMatch[1].trim();
      if (!siteName) company = atMatch[2].trim();
    } else {
      const parts = bestTitle.split(/\s*[-|]\s*/);
      if (parts.length >= 2) {
        role = parts[0].trim();
        if (!siteName) company = parts[1].trim();
      } else {
        role = bestTitle;
      }
    }
  }

  const notes = [
    description ? `Description: ${description}` : "",
    title ? `Page title: ${title}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  return { company, role, notes };
}

export async function POST() {
  const pendingItems = await prisma.queueItem.findMany({
    where: { status: "pending" },
    orderBy: { createdAt: "asc" },
  });

  if (pendingItems.length === 0) {
    return NextResponse.json({
      message: "No pending items in queue",
      processed: 0,
      failed: 0,
      total: 0,
    });
  }

  let processed = 0;
  let failed = 0;

  for (const item of pendingItems) {
    await prisma.queueItem.update({
      where: { id: item.id },
      data: { status: "processing" },
    });

    try {
      const response = await fetch(item.url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; JobTracker/1.0)",
          Accept: "text/html,application/xhtml+xml",
        },
        redirect: "follow",
        signal: AbortSignal.timeout(15000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const html = await response.text();
      const { company, role, notes } = extractJobInfo(html, item.url);

      await prisma.application.create({
        data: {
          company,
          role,
          url: item.url,
          status: "bookmarked",
          notes: notes || null,
          events: {
            create: {
              type: "status_change",
              title:
                "Application created with status: bookmarked (from job queue)",
            },
          },
        },
      });

      await prisma.queueItem.update({
        where: { id: item.id },
        data: { status: "completed" },
      });

      processed++;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error";
      await prisma.queueItem.update({
        where: { id: item.id },
        data: { status: "failed", error: errorMessage },
      });
      failed++;
    }
  }

  return NextResponse.json({
    message: `Processed ${processed} item(s), ${failed} failed`,
    processed,
    failed,
    total: pendingItems.length,
  });
}
