import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/logger";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const guests = await prisma.guest.findMany({
    orderBy: { name: "asc" },
    include: {
      node: { include: { group: true } },
      _count: { select: { services: true } },
    },
  });

  return NextResponse.json({ guests });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { nodeId, name, type, vmid, ipAddress, os, status } = await req.json();
  if (!nodeId || !name || !type || !ipAddress) {
    return NextResponse.json({ error: "Node, nama, tipe, dan IP wajib diisi" }, { status: 400 });
  }

  const guest = await prisma.guest.create({
    data: {
      nodeId,
      name,
      type,
      vmid: vmid ? Number(vmid) : null,
      ipAddress,
      os: os || null,
      status: status || "running",
    },
  });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "CREATE",
    entityType: "GUEST",
    entityId: guest.id,
    details: `Menambahkan ${guest.type} "${guest.name}" (${guest.ipAddress})`,
  });

  return NextResponse.json({ guest }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id, nodeId, name, type, vmid, ipAddress, os, status } = await req.json();
  if (!id || !nodeId || !name || !type || !ipAddress) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  }

  const guest = await prisma.guest.update({
    where: { id },
    data: {
      nodeId,
      name,
      type,
      vmid: vmid ? Number(vmid) : null,
      ipAddress,
      os: os || null,
      status: status || "running",
    },
  });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "UPDATE",
    entityType: "GUEST",
    entityId: guest.id,
    details: `Mengubah ${guest.type} "${guest.name}"`,
  });

  return NextResponse.json({ guest });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 });

  const existing = await prisma.guest.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });

  await prisma.guest.delete({ where: { id } });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "DELETE",
    entityType: "GUEST",
    entityId: id,
    details: `Menghapus ${existing.type} "${existing.name}"`,
  });

  return NextResponse.json({ ok: true });
}
