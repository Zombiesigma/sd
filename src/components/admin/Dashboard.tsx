"use client";
import { useMemo } from "react";
import {
  Newspaper,
  Megaphone,
  Users,
  Images,
  FileDown,
  Trophy,
  TrendingUp,
  Eye,
  FileEdit,
  Clock,
  Activity,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFetch, AdminHeader, StatusBadge, TableSkeleton, AdminEmpty } from "./shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate, timeAgo } from "@/lib/api";

type DashboardData = {
  counts: {
    berita: number;
    pengumuman: number;
    guru: number;
    galeri: number;
    dokumen: number;
    banner: number;
    prestasi: number;
    users: number;
  };
  publishedBerita: number;
  draftBerita: number;
  recentBerita: {
    id: string;
    title: string;
    status: string;
    views: number;
    createdAt: string;
  }[];
  topBerita: { id: string; title: string; views: number }[];
  logs: { id: string; userName: string | null; action: string; detail: string | null; createdAt: string }[];
};

const STAT_CARDS: { key: keyof DashboardData["counts"]; label: string; icon: LucideIcon; tint: string }[] = [
  { key: "berita", label: "Total Berita", icon: Newspaper, tint: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40" },
  { key: "pengumuman", label: "Pengumuman", icon: Megaphone, tint: "text-amber-600 bg-amber-50 dark:bg-amber-950/40" },
  { key: "guru", label: "Guru & Staff", icon: Users, tint: "text-rose-600 bg-rose-50 dark:bg-rose-950/40" },
  { key: "galeri", label: "Galeri", icon: Images, tint: "text-purple-600 bg-purple-50 dark:bg-purple-950/40" },
  { key: "dokumen", label: "Dokumen", icon: FileDown, tint: "text-teal-600 bg-teal-50 dark:bg-teal-950/40" },
  { key: "prestasi", label: "Prestasi", icon: Trophy, tint: "text-yellow-600 bg-yellow-50 dark:bg-yellow-950/40" },
];

// Deterministic demo visitor data for the last 7 days
function useVisitorData() {
  return useMemo(() => {
    const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
    const today = new Date();
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const dayIdx = (d.getDay() + 6) % 7; // Monday = 0
      const base = 80 + ((i * 37 + d.getDate() * 13) % 90);
      const weekend = dayIdx >= 5 ? 0.65 : 1;
      return {
        name: days[dayIdx],
        tanggal: d.getDate(),
        pengunjung: Math.round(base * weekend),
        halaman: Math.round(base * weekend * (1.6 + ((i * 7) % 5) / 10)),
      };
    });
  }, []);
}

export default function Dashboard() {
  const { data, loading, error } = useFetch<DashboardData>("/api/dashboard");
  const visitorData = useVisitorData();

  if (loading) {
    return (
      <div>
        <AdminHeader title="Dashboard" description="Ringkasan aktivitas dan statistik situs." />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl border bg-card" />
          ))}
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="h-80 rounded-xl border bg-card lg:col-span-2" />
          <div className="h-80 rounded-xl border bg-card" />
        </div>
        <TableSkeleton rows={5} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div>
        <AdminHeader title="Dashboard" />
        <div className="rounded-lg border border-dashed bg-destructive/5 p-8 text-center">
          <p className="text-sm text-destructive">
            Gagal memuat dashboard: {error || "data tidak tersedia"}
          </p>
        </div>
      </div>
    );
  }

  const totalVisitor = visitorData.reduce((s, d) => s + d.pengunjung, 0);
  const totalPageview = visitorData.reduce((s, d) => s + d.halaman, 0);

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Dashboard"
        description={`Ringkasan aktivitas situs · ${formatDate(new Date())}`}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
        {STAT_CARDS.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.key} className="gap-0 py-4">
              <CardContent className="px-4">
                <div className="flex items-start justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${c.tint}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight">{data.counts[c.key]}</p>
                <p className="text-xs text-muted-foreground">{c.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Berita status summary + chart */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Published vs Draft */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Status Berita</CardTitle>
            <CardDescription>Distribusi konten artikel</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border bg-emerald-50/50 p-3 dark:bg-emerald-950/20">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50">
                  <Newspaper className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">Published</p>
                  <p className="text-xs text-muted-foreground">Artikel aktif</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {data.publishedBerita}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border bg-amber-50/50 p-3 dark:bg-amber-950/20">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/50">
                  <FileEdit className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">Draft</p>
                  <p className="text-xs text-muted-foreground">Belum dipublikasi</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-amber-700 dark:text-amber-400">
                {data.draftBerita}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-lg bg-muted/50 p-3 text-center">
                <p className="text-xs text-muted-foreground">Total User</p>
                <p className="text-lg font-bold">{data.counts.users}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3 text-center">
                <p className="text-xs text-muted-foreground">Banner Aktif</p>
                <p className="text-lg font-bold">{data.counts.banner}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Visitor chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <CardTitle className="text-base">Statistik Pengunjung</CardTitle>
                <CardDescription>7 hari terakhir (data demo)</CardDescription>
              </div>
              <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                Demo
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="text-muted-foreground">Pengunjung:</span>
                <span className="font-semibold">{totalVisitor.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                <span className="text-muted-foreground">Pageview:</span>
                <span className="font-semibold">{totalPageview.toLocaleString("id-ID")}</span>
              </div>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={visitorData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gVis" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gPage" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6ee7b7" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6ee7b7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                  <RTooltip
                    contentStyle={{
                      borderRadius: 8,
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--popover))",
                      color: "hsl(var(--popover-foreground))",
                      fontSize: 12,
                    }}
                    labelFormatter={(l, payload) => {
                      const item = payload?.[0]?.payload as { tanggal: number } | undefined;
                      return item ? `${l}, ${item.tanggal}` : l;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="halaman"
                    stroke="#6ee7b7"
                    strokeWidth={2}
                    fill="url(#gPage)"
                    name="Pageview"
                  />
                  <Area
                    type="monotone"
                    dataKey="pengunjung"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fill="url(#gVis)"
                    name="Pengunjung"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent + Top + Activity */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Recent berita */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Berita Terbaru</CardTitle>
                <CardDescription>5 artikel paling baru</CardDescription>
              </div>
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="px-0">
            {data.recentBerita.length === 0 ? (
              <AdminEmpty icon={Newspaper} title="Belum ada berita" />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Judul</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Views</TableHead>
                    <TableHead className="pr-6 text-right">Tanggal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recentBerita.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="pl-6 max-w-[280px]">
                        <p className="truncate font-medium">{b.title}</p>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={b.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Eye className="h-3.5 w-3.5" />
                          {b.views}
                        </span>
                      </TableCell>
                      <TableCell className="pr-6 text-right text-xs text-muted-foreground">
                        {formatDate(b.createdAt, { day: "numeric", month: "short" })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Top berita by views */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Berita Terpopuler</CardTitle>
            <CardDescription>Top 5 berdasarkan views</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.topBerita.length === 0 ? (
              <AdminEmpty icon={Trophy} title="Belum ada data" />
            ) : (
              data.topBerita.map((b, i) => (
                <div key={b.id} className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      i === 0
                        ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300"
                        : i === 1
                        ? "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                        : i === 2
                        ? "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{b.title}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Eye className="h-3 w-3" /> {b.views} views
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Aktivitas Terbaru</CardTitle>
              <CardDescription>Log aktivitas admin</CardDescription>
            </div>
            <Activity className="h-5 w-5 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          {data.logs.length === 0 ? (
            <AdminEmpty icon={History} title="Belum ada aktivitas" />
          ) : (
            <div className="space-y-3">
              {data.logs.slice(0, 8).map((log) => (
                <div key={log.id} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{log.userName || "Sistem"}</span>{" "}
                      <span className="text-muted-foreground">—</span>{" "}
                      <span className="inline-flex items-center gap-1">
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {log.action}
                        </Badge>
                      </span>
                    </p>
                    {log.detail && (
                      <p className="truncate text-xs text-muted-foreground">{log.detail}</p>
                    )}
                    <p className="text-[11px] text-muted-foreground/70">{timeAgo(log.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
