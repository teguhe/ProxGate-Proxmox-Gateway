import { prisma } from "./prisma";

interface LogParams {
  userId?: string | null;
  username?: string;
  action: "LOGIN" | "LOGOUT" | "CREATE" | "UPDATE" | "DELETE" | "BACKUP" | "RESTORE";
  entityType: "AUTH" | "GROUP" | "NODE" | "GUEST" | "SERVICE" | "USER" | "DATABASE";
  entityId?: string | null;
  details: string;
}

export async function logActivity({
  userId = null,
  username = "system",
  action,
  entityType,
  entityId = null,
  details,
}: LogParams) {
  try {
    await prisma.activityLog.create({
      data: {
        userId,
        username,
        action,
        entityType,
        entityId,
        details,
      },
    });
  } catch (err) {
    console.error("Failed to write activity log:", err);
  }
}
