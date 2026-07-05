import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/http";

export async function GET() {
  return withAdmin(async () => {
    const logs = await db.activityLog.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
    });
    return ok(logs);
  }) as any;
}
