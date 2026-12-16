import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/logger";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "File backup wajib diunggah" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith(".json")) {
      const parsed = JSON.parse(buffer.toString("utf-8"));
      if (!Array.isArray(parsed.groups) || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.guests) || !Array.isArray(parsed.services)) {
        return NextResponse.json({ error: "Format JSON backup tidak valid" }, { status: 400 });
      }

      await prisma.$transaction(async (tx) => {
        await tx.serviceBookmark.deleteMany();
        await tx.guest.deleteMany();
        await tx.node.deleteMany();
        await tx.hypervisorGroup.deleteMany();

        for (const g of parsed.groups) {
          await tx.hypervisorGroup.create({ data: g });
        }
        for (const n of parsed.nodes) {
          await tx.node.create({ data: n });
        }
        for (const gu of parsed.guests) {
          await tx.guest.create({ data: gu });
        }
        for (const s of parsed.services) {
          await tx.serviceBookmark.create({ data: s });
        }
      });

      await logActivity({
        userId: session.userId,
        username: session.username,
        action: "RESTORE",
        entityType: "DATABASE",
        details: `Restore database dari JSON (${file.name})`,
      });

      return NextResponse.json({ ok: true, message: "Database berhasil di-restore dari JSON" });
    }

    if (fileName.endsWith(".db")) {
      // Validasi header SQLite ("SQLite format 3\0")
      const header = buffer.subarray(0, 15).toString("utf-8");
      if (header !== "SQLite format 3") {
        return NextResponse.json({ error: "File bukan database SQLite yang valid" }, { status: 400 });
      }

      const dbPath = path.resolve(process.cwd(), "prisma", "dev.db");
      await prisma.$disconnect();
      fs.writeFileSync(dbPath, buffer);
      await prisma.$connect();

      await logActivity({
        userId: session.userId,
        username: session.username,
        action: "RESTORE",
        entityType: "DATABASE",
        details: `Restore database SQLite dari file ${file.name}`,
      });

      return NextResponse.json({ ok: true, message: "Database SQLite berhasil di-restore" });
    }

    return NextResponse.json({ error: "Format file harus .db atau .json" }, { status: 400 });
  } catch (error) {
    console.error("Restore error:", error);
    return NextResponse.json({ error: "Gagal melakukan restore database" }, { status: 500 });
  }
}
