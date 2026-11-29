import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CategoryToggle from "@/components/CategoryToggle";
import AssetGrid from "@/components/AssetGrid";
import { CATEGORIES, listCategoryAssets } from "@/lib/b2";

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category }));
}

export function generateMetadata({ params }) {
  const label = params.category?.charAt(0).toUpperCase() + params.category?.slice(1);
  return { title: `${label} — Portfolio` };
}

export const revalidate = 60;

export default async function ProjectCategoryPage({ params }) {
  const { category } = params;

  if (!CATEGORIES.includes(category)) {
    notFound();
  }

  let files = [];
  let loadError = null;

  try {
    files = await listCategoryAssets(category);
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Failed to load assets.";
  }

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
                Portofolio Project
              </h1>
            </div>
            <CategoryToggle active={category} />
          </div>

          {loadError ? (
            <div
              className="rounded-lg border p-6 text-center text-sm"
              style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
              Couldn&apos;t load files from storage right now.
              <div className="mt-1 font-mono-label text-[10px] uppercase opacity-70">{loadError}</div>
            </div>
          ) : (
            <AssetGrid files={files} />
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}