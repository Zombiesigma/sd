import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { existsSync } from "fs";

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) return err("File tidak ditemukan", 400);

    const uploadDir = path.join(process.cwd(), "upload");
    if (!existsSync(uploadDir)) await mkdir(uploadDir, { recursive: true });

    const ext = path.extname(file.name) || "";
    const safeName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}${ext}`;
    const filePath = path.join(uploadDir, safeName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    const sizeKB = Math.round(buffer.length / 1024);
    await logActivity(session.name, "upload_file", file.name);
    return ok({
      url: `/api/file/${safeName}`,
      name: file.name,
      size: `${sizeKB} KB`,
      type: file.type,
    });
  }) as any;
}
