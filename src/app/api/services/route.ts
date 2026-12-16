import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/logger";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const services = await prisma.serviceBookmark.findMany({
    orderBy: [{ isFavorite: "desc" }, { name: "asc" }],
    include: {
      guest: {
        include: {
          node: {
            include: {
              group: true,
            },
          },
        },
      },
    },
  });

  return NextResponse.json({ services });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { guestId, name, port, protocol, path, url, description, tags, isFavorite } = await req.json();
  if (!guestId || !name || !port) {
    return NextResponse.json({ error: "VM/LXC, nama service, dan port wajib diisi" }, { status: 400 });
  }

  const guest = await prisma.guest.findUnique({ where: { id: guestId } });
  if (!guest) return NextResponse.json({ error: "Guest tidak ditemukan" }, { status: 404 });

  const proto = protocol || "http";
  const cleanPath = path || "";
  const computedUrl = url || `${proto}://${guest.ipAddress}:${Number(port)}${cleanPath}`;

  const service = await prisma.serviceBookmark.create({
    data: {
      guestId,
      name,
      port: Number(port),
      protocol: proto,
      path: cleanPath,
      url: computedUrl,
      description: description || null,
      tags: tags || null,
      isFavorite: Boolean(isFavorite),
    },
  });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "CREATE",
    entityType: "SERVICE",
    entityId: service.id,
    details: `Menambahkan Service "${service.name}" (:${service.port}) di ${guest.name}`,
  });

  return NextResponse.json({ service }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id, guestId, name, port, protocol, path, url, description, tags, isFavorite } = await req.json();
  if (!id || !guestId || !name || !port) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  }

  const guest = await prisma.guest.findUnique({ where: { id: guestId } });
  if (!guest) return NextResponse.json({ error: "Guest tidak ditemukan" }, { status: 404 });

  const proto = protocol || "http";
  const cleanPath = path || "";
  const computedUrl = url || `${proto}://${guest.ipAddress}:${Number(port)}${cleanPath}`;

  const service = await prisma.serviceBookmark.update({
    where: { id },
    data: {
      guestId,
      name,
      port: Number(port),
      protocol: proto,
      path: cleanPath,
      url: computedUrl,
      description: description || null,
      tags: tags || null,
      isFavorite: Boolean(isFavorite),
    },
  });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "UPDATE",
    entityType: "SERVICE",
    entityId: service.id,
    details: `Mengubah Service "${service.name}" (:${service.port})`,
  });

  return NextResponse.json({ service });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 });

  const existing = await prisma.serviceBookmark.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });

  await prisma.serviceBookmark.delete({ where: { id } });

  await logActivity({
    userId: session.userId,
    username: session.username,
    action: "DELETE",
    entityType: "SERVICE",
    entityId: id,
    details: `Menghapus Service "${existing.name}"`,
  });

  return NextResponse.json({ ok: true });
}
