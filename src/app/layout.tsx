import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "清掃報告アプリ",
  description: "ビフォーアフター写真で清掃報告を管理",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <header className="bg-primary text-white shadow-md">
          <nav className="max-w-4xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <Link href="/" className="text-lg font-bold tracking-wide">
                清掃報告アプリ
              </Link>
              <div className="flex gap-2 text-sm">
                <Link
                  href="/"
                  className="hover:opacity-80 transition-opacity px-3 py-1 rounded-md bg-white/10"
                >
                  新規報告
                </Link>
                <Link
                  href="/admin"
                  className="hover:opacity-80 transition-opacity px-3 py-1 rounded-md bg-white/10"
                >
                  報告一覧
                </Link>
                <Link
                  href="/admin/masters"
                  className="hover:opacity-80 transition-opacity px-3 py-1 rounded-md bg-white/10"
                >
                  担当者管理
                </Link>
              </div>
            </div>
          </nav>
        </header>
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
          {children}
        </main>
      </body>
    </html>
  );
}
