"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const tabs = [
  { slug: "skins", label: "Skins" },
  { slug: "assets", label: "Assets" },
  { slug: "animation", label: "Animation" },
];

export default function CategoryToggle({ active }) {
  return (
    <div
      className="inline-flex items-center gap-1 rounded-full p-1"
      style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)" }}>
      {tabs.map((tab) => {
        const isActive = tab.slug === active;
        return (
          <Link
            key={tab.slug}
            href={`/projects/${tab.slug}`}
            className="relative rounded-full px-5 py-2 font-mono-label text-[11px] uppercase tracking-wide transition-colors"
            style={{ color: isActive ? "var(--bg)" : "var(--text-muted)" }}>
            {isActive && (
              <motion.span
                layoutId="category-toggle-pill"
                className="absolute inset-0 rounded-full"
                style={{ backgroundColor: "var(--accent)" }}
                transition={{ type: "spring", stiffness: 400, damping: 32 }}/>
            )}
            <span className="relative z-10">{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}