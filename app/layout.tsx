import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import RankSwitcher from "@/components/RankSwitcher";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eternus Builds",
  description: "Most-picked items and builds among Eternus and Ascendant Deadlock players.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="border-b border-line bg-panel/80 backdrop-blur sticky top-0 z-10">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="text-lg font-bold tracking-wide text-gold">
              ETERNUS BUILDS
            </Link>
            <Suspense fallback={null}>
              <RankSwitcher />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-8 pt-4 text-xs text-muted">
          Data from the public{" "}
          <a className="underline" href="https://deadlock-api.com" target="_blank" rel="noreferrer">
            Deadlock API
          </a>
          , refreshed hourly. Not affiliated with Valve.
        </footer>
      </body>
    </html>
  );
}
