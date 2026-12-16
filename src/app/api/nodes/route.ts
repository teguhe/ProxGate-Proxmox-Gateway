import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/logger";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const nodes = await prisma.node.findMany({
    orderBy: { name: "asc" },
    include: { group: true, _count: { select: { guests: true } } },
  });

  return NextResponse.json({ nodes });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { groupId, name, ipAddress, managementPort, url, notes } = await req.json();
  if (!groupId || !name || !ipAddress) {
    return NextResponse.json({ error: "Group, nama, dan IP wajib diisi" }, { status: 400 });
  }

  const port = Number(managementPort) || 8006;
  const node = await prisma.node.create({
    data: {
      groupId,
      name,
      ipAddress,
      managementPort: port,
      url: url || `https://${ipAddress}:${port}`,
      notes: notes || null,
    },
  });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "CREATE",
    entityType: "NODE",
    entityId: node.id,
    details: `Menambahkan Node "${node.name}" (${node.ipAddress}:${node.managementPort})`,
  });

  return NextResponse.json({ node }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id, groupId, name, ipAddress, managementPort, url, notes } = await req.json();
  if (!id || !groupId || !name || !ipAddress) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  }

  const port = Number(managementPort) || 8006;
  const node = await prisma.node.update({
    where: { id },
    data: {
      groupId,
      name,
      ipAddress,
      managementPort: port,
      url: url || `https://${ipAddress}:${port}`,
      notes: notes || null,
    },
  });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "UPDATE",
    entityType: "NODE",
    entityId: node.id,
    details: `Mengubah Node "${node.name}"`,
  });

  return NextResponse.json({ node });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 });

  const existing = await prisma.node.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });

  await prisma.node.delete({ where: { id } });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "DELETE",
    entityType: "NODE",
    entityId: id,
    details: `Menghapus Node "${existing.name}"`,
  });

  return NextResponse.json({ ok: true });
}
