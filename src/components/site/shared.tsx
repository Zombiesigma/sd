"use client";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function Container({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>
      {children}
    </div>
  );
}

export function SectionHeader({
  title,
  subtitle,
  align = "left",
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 mb-8",
        align === "center" && "items-center text-center",
        action && "sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className={cn(align === "center" && "items-center")}>
        <div className="flex items-center gap-2 mb-2">
          <span className="h-1 w-8 rounded-full bg-primary" />
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">
            {subtitle || "SD Harapan Bangsa"}
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

export function PageBanner({
  title,
  description,
  image,
  breadcrumb,
}: {
  title: string;
  description?: string;
  image?: string;
  breadcrumb?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
      {image && (
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/95 to-primary/70" />
      <Container className="relative py-14 sm:py-20">
        {breadcrumb && (
          <p className="text-sm text-primary-foreground/80 mb-2">{breadcrumb}</p>
        )}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-2xl text-primary-foreground/90 text-base sm:text-lg">
            {description}
          </p>
        )}
      </Container>
      <div className="absolute bottom-0 left-0 right-0 h-6 bg-background rounded-t-[3rem]" />
    </section>
  );
}

export function ImageWithFallback({
  src,
  alt,
  className,
  fallbackText,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackText?: string;
}) {
  if (!src) {
    const initials = (fallbackText || alt)
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-primary/10 text-primary font-bold text-xl",
          className
        )}
      >
        {initials}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={(e) => {
        (e.target as HTMLImageElement).style.display = "none";
      }}
    />
  );
}

export function StatCard({
  icon: Icon,
  value,
  label,
}: {
  icon: LucideIcon;
  value: string | number;
  label: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-5 text-center shadow-sm transition hover:shadow-md">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-6 w-6" />
      </div>
      <div className="text-3xl font-bold text-foreground">{value}</div>
      <div className="mt-1 text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

export function GridSkeleton({
  count = 6,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6",
        className
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card overflow-hidden">
          <Skeleton className="h-44 w-full" />
          <div className="p-4 space-y-3">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground max-w-sm">{description}</p>
      )}
    </div>
  );
}
