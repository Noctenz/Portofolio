"use client";

import { Github, Twitter, MessageCircle, Mail } from "lucide-react";

const socials = [
  { href: "https://github.com", label: "GitHub", icon: Github },
  { href: "https://twitter.com", label: "Twitter", icon: Twitter },
  { href: "https://discordapp.com/users/745500139736531006", label: "Discord", icon: MessageCircle },
  { href: "mailto:hello@noctenz.dev", label: "Email", icon: Mail },
];

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "https://discordapp.com/users/745500139736531006", label: "Contact" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative w-full border-t" style={{ borderColor: "var(--border)" }}>
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-5 py-10 sm:flex-row sm:justify-between sm:px-8">
        <a href="/" className="flex items-center gap-2">
          <span className="font-display text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--text)" }}>
            Portofolio Page
          </span>
        </a>

        <nav className="flex items-center gap-5">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono-label text-[11px] uppercase tracking-wide transition-colors hover:opacity-80"
              style={{ color: "var(--text-muted)" }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {socials.map(({ href, label, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              aria-label={label}
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:opacity-80"
              style={{ color: "var(--text-muted)" }}
            >
              <Icon size={16} strokeWidth={2} />
            </a>
          ))}
        </div>
      </div>

      <div
        className="border-t px-5 py-4 text-center font-mono-label text-[10px] uppercase tracking-wide sm:px-8"
        style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
      >
        © {year} All rights reserved. - made by noctenz
      </div>
    </footer>
  );
}