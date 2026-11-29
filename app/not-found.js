import Link from "next/link";
import { Home, FolderGit2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "404 — Halaman Tidak Ditemukan",
};

export default function NotFound() {
  return (
    <main>
      <Navbar />
      <section className="bg-tooltip-grid relative flex min-h-[calc(100vh-1px)] w-full flex-col items-center justify-center overflow-hidden px-5 py-32 text-center sm:px-8">
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[120px]"
          style={{ backgroundColor: "var(--accent)" }}
        />

        <span
          className="font-mono-label relative text-[11px] uppercase"
          style={{ color: "var(--accent)" }}
        >
          Error 404
        </span>

        <h1
          className="font-display relative mt-3 text-6xl font-semibold tracking-tight sm:text-8xl"
          style={{ color: "var(--text)" }}
        >
          404
        </h1>

        <p
          className="relative mt-4 max-w-md text-sm sm:text-base"
          style={{ color: "var(--text-muted)" }}
        >
          The page you are looking for does not exist, has been moved, or never existed.
        </p>

        <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="tooltip-panel flex items-center gap-2 rounded-full px-5 py-2.5 font-mono-label text-[11px] uppercase transition-opacity hover:opacity-80"
            style={{ backgroundColor: "var(--accent)", color: "#ffffff", border: "none" }}
          >
            <Home size={14} strokeWidth={2} />
            Return to Home
          </Link>

          <Link
            href="/projects"
            className="tooltip-panel flex items-center gap-2 rounded-full px-5 py-2.5 font-mono-label text-[11px] uppercase transition-opacity hover:opacity-80"
            style={{ color: "var(--text)" }}
          >
            <FolderGit2 size={14} strokeWidth={2} />
            View Projects
          </Link>
        </div>
      </section>
      <Footer />
    </main>
  );
}