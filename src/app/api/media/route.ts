import { ok, withAdmin } from "@/lib/http";
import { readdir, stat } from "fs/promises";
import path from "path";
import { existsSync } from "fs";

export async function GET() {
  return withAdmin(async () => {
    const dir = path.join(process.cwd(), "upload");
    if (!existsSync(dir)) return ok([]);
    const files = await readdir(dir);
    const result = await Promise.all(
      files.map(async (name) => {
        const s = await stat(path.join(dir, name));
        return {
          name,
          url: `/api/file/${name}`,
          size: Math.round(s.size / 1024),
          modified: s.mtime,
        };
      })
    );
    result.sort((a, b) => (b.modified as any) - (a.modified as any));
    return ok(result);
  }) as any;
}
