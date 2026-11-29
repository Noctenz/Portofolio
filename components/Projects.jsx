"use client";

import FadeUp from "./FadeUp";

const showcaseProjects = [
  {
    id: "skins",
    title: "MC Skins",
    subtitle: "Custom skins",
    image: "/projects/background-skins.jpg",
  },
  {
    id: "assets",
    title: "Models & Textures",
    subtitle: "3D Models & Textures",
    image: "/projects/background-assets.jpg",
  },
  {
    id: "animation",
    title: "Animation",
    subtitle: "VFX & Animations",
    image: "/projects/background-animation.jpg",
  },
];

export default function Projects() {
  return (
    <section id="projects" className="relative w-full overflow-hidden py-24 sm:py-32">
      <FadeUp>
        <div className="mb-14 px-5 text-center sm:px-8">
          <span className="font-mono-label text-[11px] uppercase" style={{ color: "var(--accent)" }}>
            Inventory
          </span>
          <h2 className="font-display mt-2 text-3xl font-semibold sm:text-4xl" style={{ color: "var(--text)" }}>
            Projects
          </h2>
        </div>
      </FadeUp>

      <div className="flex flex-col items-center gap-5 px-5 sm:flex-row sm:items-center sm:justify-center sm:gap-0 sm:px-8">
        {showcaseProjects.map((project, i) => {
          const isCenter = i === 1;
          const isRight = i === 2;

          return (
            <FadeUp
              key={project.id}
              delay={i * 0.12}
              className={isCenter ? "relative z-20" : "relative z-10 sm:-mx-6 md:-mx-10 lg:-mx-6"}
            >
              <a
                href={`/projects/${project.id}`}
                aria-label={project.title}
                className={`group relative block overflow-hidden rounded-lg border transition-all duration-300 ease-out hover:z-30 hover:scale-[1.02] ${project.image ? "" : "bg-tooltip-grid"
                  } ${isCenter
                    ? "h-[190px] w-[300px] border-2 sm:h-[230px] sm:w-[400px] md:h-[280px] md:w-[560px] lg:h-[300px] lg:w-[640px]"
                    : "h-[150px] w-[260px] sm:h-[180px] sm:w-[300px] md:h-[220px] md:w-[420px] lg:h-[230px] lg:w-[460px]"
                  }`}
              >
                {project.image && (
                  <>
                    <img
                      src={project.image}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, transparent 35%, color-mix(in srgb, var(--bg) 90%, transparent) 100%)",
                      }}
                    />
                  </>
                )}
                <div
                  className={`absolute inset-x-0 bottom-0 p-4 sm:p-5 ${isCenter ? "text-center" : isRight ? "text-right" : "text-left"
                    }`}
                  style={
                    project.image
                      ? undefined
                      : {
                        background:
                          "linear-gradient(to top, color-mix(in srgb, var(--bg) 88%, transparent) 15%, transparent 100%)",
                      }
                  }
                >
                  <div
                    className="font-display text-xl font-extrabold uppercase leading-none sm:text-2xl md:text-3xl"
                  >
                    {project.title}
                  </div>
                  <div
                    className="font-display mt-1.5 text-[10px] font-bold uppercase tracking-wide sm:text-xs"
                    style={{ color: "var(--text)" }}
                  >
                    {project.subtitle}
                  </div>
                </div>
              </a>
            </FadeUp>
          );
        })}
      </div>
    </section>
  );
}