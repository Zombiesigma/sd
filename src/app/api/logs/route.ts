import { listAll } from "@/lib/firestore";
import { ok, withAdmin } from "@/lib/http";

const COLL = "activity_logs";

export async function GET() {
  return withAdmin(async () => {
    const logs = await listAll<any>(COLL);
    logs.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return ok(logs.slice(0, 100));
  }) as any;
}
