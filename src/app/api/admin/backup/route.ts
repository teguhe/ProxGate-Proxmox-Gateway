import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/logger";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const format = req.nextUrl.searchParams.get("format") || "db";
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");

  if (format === "json") {
    const [groups, nodes, guests, services] = await Promise.all([
      prisma.hypervisorGroup.findMany(),
      prisma.node.findMany(),
      prisma.guest.findMany(),
      prisma.serviceBookmark.findMany(),
    ]);

    await logActivity({
      userId: session.userId,
      username: session.username,
      action: "BACKUP",
      entityType: "DATABASE",
      details: `Mengunduh backup JSON (${groups.length} group, ${nodes.length} node, ${guests.length} guest, ${services.length} service)`,
    });

    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), groups, nodes, guests, services }, null, 2);
    return new NextResponse(payload, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="safebm-backup-${timestamp}.json"`,
      },
    });
  }

  // Default: SQLite .db file
  const dbPath = path.resolve(process.cwd(), "prisma", "dev.db");
  if (!fs.existsSync(dbPath)) {
    return NextResponse.json({ error: "File database SQLite tidak ditemukan" }, { status: 404 });
  }

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "BACKUP",
    entityType: "DATABASE",
    details: "Mengunduh backup database SQLite (.db)",
  });

  const fileBuffer = fs.readFileSync(dbPath);
  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="safebm-backup-${timestamp}.db"`,
    },
  });
}
