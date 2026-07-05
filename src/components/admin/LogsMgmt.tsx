"use client";
import { useState, useMemo } from "react";
import { useFetch, AdminHeader, SearchInput, TableSkeleton, AdminEmpty } from "@/components/admin/shared";
import { formatDate } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, User as UserIcon, Activity } from "lucide-react";

interface Log {
  id: string;
  userName?: string | null;
  action: string;
  detail?: string | null;
  createdAt: string;
}

const actionColor: Record<string, string> = {
  create: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  update: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  delete: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  login: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
  logout: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  upload: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  change_password: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
};

function formatAction(action: string) {
  return action.replace(/_/g, " ");
}

function getActionType(action: string) {
  if (action.startsWith("create")) return "create";
  if (action.startsWith("update")) return "update";
  if (action.startsWith("delete")) return "delete";
  if (action.startsWith("login")) return "login";
  if (action.startsWith("logout")) return "logout";
  if (action.startsWith("upload")) return "upload";
  if (action.startsWith("change_password")) return "change_password";
  return "default";
}

export default function LogsMgmt() {
  const { data, loading } = useFetch<Log[]>("/api/logs");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    if (!data) return [];
    if (!q) return data;
    const lq = q.toLowerCase();
    return data.filter((l) =>
      (l.userName || "").toLowerCase().includes(lq) ||
      l.action.toLowerCase().includes(lq) ||
      (l.detail || "").toLowerCase().includes(lq)
    );
  }, [data, q]);

  return (
    <div>
      <AdminHeader
        title="Log Aktivitas Administrator"
        description="Riwayat aktivitas yang dilakukan oleh admin."
      />

      <div className="mb-4">
        <SearchInput value={q} onChange={setQ} placeholder="Cari log (user, aksi, detail)..." />
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : filtered.length === 0 ? (
        <AdminEmpty icon={History} title="Belum ada log" description="Aktivitas admin akan muncul di sini." />
      ) : (
        <div className="rounded-md border">
          <ScrollArea className="h-[calc(100vh-280px)] min-h-[300px]">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-background">
                <TableRow>
                  <TableHead className="w-[160px]">Waktu</TableHead>
                  <TableHead className="w-[160px]">User</TableHead>
                  <TableHead className="w-[160px]">Aksi</TableHead>
                  <TableHead>Detail</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((l) => {
                  const type = getActionType(l.action);
                  return (
                    <TableRow key={l.id}>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {formatDate(l.createdAt, { day: "2-digit", month: "short", year: "numeric" })}
                        <br />
                        <span className="text-xs">
                          {new Date(l.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-sm">
                          <UserIcon className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="font-medium">{l.userName || "Sistem"}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={actionColor[type] || ""}>
                          {formatAction(l.action)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {l.detail || "-"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
