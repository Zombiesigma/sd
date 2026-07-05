import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SD Negeri Harapan Bangsa - Sekolah Dasar Unggulan",
  description:
    "Website resmi SD Negeri Harapan Bangsa. Sekolah dasar berakreditasi A (Unggul) di Bandung. PPDB 2025/2026 dibuka. Mendidik dengan hati, mencetak generasi cerdas dan berkarakter.",
  keywords: [
    "SD Harapan Bangsa",
    "sekolah dasar",
    "Bandung",
    "PPDB 2025",
    "sekolah unggulan",
    "pendidikan dasar",
  ],
  authors: [{ name: "SD Negeri Harapan Bangsa" }],
  openGraph: {
    title: "SD Negeri Harapan Bangsa",
    description: "Sekolah dasar berakreditasi A (Unggul) di Bandung",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider>
          {children}
          <Toaster />
          <SonnerToaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
