import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/logger";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const groups = await prisma.hypervisorGroup.findMany({
    orderBy: { name: "asc" },
    include: {
      nodes: {
        orderBy: { name: "asc" },
        include: {
          guests: {
            orderBy: { name: "asc" },
            include: {
              services: {
                orderBy: { name: "asc" },
              },
            },
          },
        },
      },
    },
  });

  return NextResponse.json({ groups });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { name, type, description } = await req.json();
  if (!name || !type) {
    return NextResponse.json({ error: "Nama dan tipe wajib diisi" }, { status: 400 });
  }

  const group = await prisma.hypervisorGroup.create({
    data: { name, type, description: description || null },
  });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "CREATE",
    entityType: "GROUP",
    entityId: group.id,
    details: `Membuat Hypervisor Group "${group.name}" (${group.type})`,
  });

  return NextResponse.json({ group }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id, name, type, description } = await req.json();
  if (!id || !name || !type) {
    return NextResponse.json({ error: "ID, nama, dan tipe wajib diisi" }, { status: 400 });
  }

  const group = await prisma.hypervisorGroup.update({
    where: { id },
    data: { name, type, description: description || null },
  });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "UPDATE",
    entityType: "GROUP",
    entityId: group.id,
    details: `Mengubah Hypervisor Group "${group.name}"`,
  });

  return NextResponse.json({ group });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 });

  const existing = await prisma.hypervisorGroup.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });

  await prisma.hypervisorGroup.delete({ where: { id } });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "DELETE",
    entityType: "GROUP",
    entityId: id,
    details: `Menghapus Hypervisor Group "${existing.name}"`,
  });

  return NextResponse.json({ ok: true });
}
