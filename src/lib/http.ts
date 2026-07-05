import { NextResponse } from "next/server";
import { requireAdmin, getSession } from "./auth";

export function ok(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function withAdmin<T>(
  fn: (session: { userId: string; role: string; name: string }) => Promise<T>
) {
  try {
    const session = await requireAdmin();
    const result = await fn(session);
    return result;
  } catch (e: any) {
    if (e?.message === "UNAUTHORIZED") {
      return err("Unauthorized", 401);
    }
    return err(e?.message || "Server error", 500);
  }
}

export { getSession };
