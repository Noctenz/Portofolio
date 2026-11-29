"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CategoryToggle from "@/components/CategoryToggle";

export default function LoadingCategoryPage() {
  const pathname = usePathname();
  const active = pathname?.split("/").filter(Boolean).pop();

  return (
    <main>
      <Navbar />
      <section className="relative w-full px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 flex flex-col items-center gap-6 text-center">
            <div>
              <span className="font-mono-label text-[11px] uppercase" style={{ color: "var(--accent)" }}>
                Storage
              </span>
              <h1 className="font-display mt-2 text-3xl font-semibold sm:text-4xl" style={{ color: "var(--text)" }}>
                Loading Data...
              </h1>
            </div>
            <CategoryToggle active={active} />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse overflow-hidden rounded-lg border"
                style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
                <div
                  className="aspect-square"
                  style={{ backgroundColor: "var(--surface-2, var(--border))" }}/>
                <div className="space-y-2 p-3">
                  <div className="h-3 w-3/4 rounded" style={{ backgroundColor: "var(--surface-2, var(--border))" }} />
                  <div className="h-2 w-1/2 rounded" style={{ backgroundColor: "var(--surface-2, var(--border))" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}