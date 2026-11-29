"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, FolderGit2, MessageCircle } from "lucide-react";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/projects", label: "Projects", icon: FolderGit2 },
  { href: "https://discordapp.com/users/745500139736531006", label: "Contact", icon: MessageCircle },
];

export default function Navbar() {
  const pathname = usePathname();

  const isLinkActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <motion.header
      initial={{ y: -32, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
    >
      <nav
        className="tooltip-panel flex max-w-full items-center rounded-full p-1.5 backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--surface) 55%, transparent)",
          border: "none",
        }}
      >

        <Link
          href="/"
          aria-label="noctenz — home"
          className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-80 sm:mr-6"
        >
          <img src="/favicon.png" alt="noctenz logo" className="h-6 w-6" />
        </Link>

        <div className="flex items-center gap-1 sm:gap-3">
          {links.map(({ href, label, icon: Icon }) => {
            const isActive = isLinkActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex h-7 w-fit items-center overflow-hidden rounded-full transition-[max-width] duration-300 ease-out max-w-9 ${isActive ? "sm:max-w-40" : "sm:hover:max-w-40"
                  }`}
                style={{
                  backgroundColor: isActive ? "var(--accent)" : "transparent",
                  color: isActive ? "var(--bg)" : "var(--text-muted)",
                }}
              >

                <span className="flex h-7 w-9 shrink-0 items-center justify-center">
                  <Icon size={16} strokeWidth={2} />
                </span>

                <span
                  className={`hidden h-7 w-fit items-center whitespace-nowrap pr-5 font-mono-label text-[11px] uppercase leading-none transition-opacity duration-200 sm:flex ${isActive
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-100"
                    }`}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </motion.header>
  );
}