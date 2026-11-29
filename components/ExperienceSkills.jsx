"use client";

import { useState } from "react";
import FadeUp from "./FadeUp";

const experience = [
  {
    role: "Owner",
    org: "Sovereign Studio",
    period: "2024 — Current",
    description: "My own minecraft studio.",
  },
  {
    role: "Designer",
    org: "Alwination",
    period: "2026 — Current",
    description: "An Indonesia-based Minecraft server.",
  },
  {
    role: "Contributor",
    org: "CrazyNetwork",
    period: "2024 — Closed",
    description: "An Indonesia-based Minecraft server.",
  },
];

const profile = {
  avatar: "/profile.png",
  name: "Noctenz",
  handle: "instagram: @mhmmdshandiakbar",
  bio: "Minecraft enthusiast since 2014, specializing 3D Modeling, Texturing, Confuguration. I have a strong passion for creating immersive experiences and captivating visuals within the Minecraft universe.",
};

const skills = [
  { name: "Blockbench", logo: "/skills/bb.png", level: 4 },
  { name: "Aseprite", logo: "/skills/aseprite.png", level: 3 },
  { name: "Cinema4D R21", logo: "/skills/c4d.png", level: 1 },
  { name: "Photoshop", logo: "/skills/photoshop.png", level: 2 },
];

const LEVEL_COLORS = ["#d42c34", "#f97316", "#eab308", "#22c55e"];

function SkillLevelBar({ level }) {
  return (
    <div className="mt-2 flex gap-1" role="img" aria-label={`Proficiency level ${level} of ${LEVEL_COLORS.length}`}>
      {LEVEL_COLORS.map((color, i) => (
        <span
          key={i}
          className="h-1.5 flex-1 rounded-full transition-colors duration-300"
          style={{ backgroundColor: i < level ? color : "var(--border)" }}
        />
      ))}
    </div>
  );
}

function SkillLogo({ name, logo }) {
  const [broken, setBroken] = useState(false);

  if (broken || !logo) {
    return (
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-display text-xs font-bold"
        style={{ backgroundColor: "var(--surface-2, var(--border))", color: "var(--text)" }}
        aria-hidden="true"
      >
        {name.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={logo}
      alt=""
      className="h-9 w-9 shrink-0 rounded-md object-contain"
      style={{ backgroundColor: "var(--surface-2, var(--border))" }}
      onError={() => setBroken(true)}
      draggable={false}
    />
  );
}

function ProfileLogo() {
  const [broken, setBroken] = useState(false);

  if (broken) {
    return (
      <div
        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full font-display text-xl font-bold"
        style={{ backgroundColor: "var(--surface-2, var(--border))", color: "var(--text)" }}
        aria-hidden="true"
      >
        {profile.name.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={profile.avatar}
      alt={profile.name}
      className="h-16 w-16 shrink-0 rounded-full object-cover"
      style={{ border: "1px solid var(--border)" }}
      onError={() => setBroken(true)}
      draggable={false}
    />
  );
}

export default function ExperienceSkills() {
  return (
    <section className="relative w-full px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-14 md:grid-cols-2 md:gap-10">
        <FadeUp>
          <span className="font-mono-label text-[11px] uppercase" style={{ color: "var(--accent)" }}>
            Journey
          </span>
          <h2 className="font-display mt-2 text-2xl font-semibold sm:text-3xl" style={{ color: "var(--text)" }}>
            Experience
          </h2>

          <div className="mt-8 space-y-8">
            {experience.map((item, i) => (
              <FadeUp key={`${item.org}-${item.period}`} delay={i * 0.08}>
                <div className="relative border-l-2 pl-5" style={{ borderColor: "#d42c3450" }}>
                  <span
                    className="absolute -left-[7px] top-1 h-3 w-3 rounded-full"
                    style={{ backgroundColor: "var(--accent)" }}
                    aria-hidden="true"
                  />
                  <div className="font-display text-base font-bold sm:text-lg" style={{ color: "var(--text)" }}>
                    {item.role} <span style={{ color: "var(--text-muted)" }}>@ {item.org}</span>
                  </div>
                  <div className="font-mono-label mt-0.5 text-[11px] uppercase tracking-wide" style={{ color: "var(--accent)" }}>
                    {item.period}
                  </div>
                  <p className="mt-1.5 text-sm" style={{ color: "var(--text-muted)" }}>
                    {item.description}
                  </p>
                </div>
              </FadeUp>
            ))}
          </div>
        </FadeUp>

        <FadeUp delay={0.1}>
          <span className="font-mono-label text-[11px] uppercase" style={{ color: "var(--accent)" }}>
              Information
          </span>
          <h2 className="font-display mt-2 text-2xl font-semibold sm:text-3xl mb-4" style={{ color: "var(--text)" }}>
              Profile
          </h2>
          <div
            className="flex items-center gap-4 rounded-lg border p-5"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
          >
            <ProfileLogo />
            <div>
              <div className="font-display text-base font-bold sm:text-lg" style={{ color: "var(--text)" }}>
                {profile.name}
              </div>
              <div className="font-mono-label text-[11px] uppercase" style={{ color: "var(--accent)" }}>
                {profile.handle}
              </div>
              <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
                {profile.bio}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <span className="font-mono-label text-[11px] uppercase" style={{ color: "var(--accent)" }}>
              Loadout
            </span>
            <h2 className="font-display mt-2 text-2xl font-semibold sm:text-3xl" style={{ color: "var(--text)" }}>
              Skills
            </h2>

            <div className="mt-6 space-y-4">
              {skills.map((skill, i) => (
                <FadeUp key={skill.name} delay={i * 0.06}>
                  <div
                    className="flex items-center gap-3 rounded-lg border p-3"
                    style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
                  >
                    <SkillLogo name={skill.name} logo={skill.logo} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold" style={{ color: "var(--text)" }}>
                        {skill.name}
                      </div>
                      <SkillLevelBar level={skill.level} />
                    </div>
                  </div>
                </FadeUp>
              ))}
            </div>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}