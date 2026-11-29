"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import FadeUp from "./FadeUp";

function preventImageContextMenu(e) {
  e.preventDefault();
}

const IMAGE_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
  "avif",
  "svg",
  "bmp",
]);

function isImageFile(file) {
  if (file.contentType?.startsWith("image/")) return true;
  const ext = file.name.split(".").pop()?.toLowerCase();
  return ext ? IMAGE_EXTENSIONS.has(ext) : false;
}

function Thumbnail({ src, alt, imgClassName = "", skeletonClassName = "" }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative h-full w-full">
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${loaded ? "opacity-0" : "opacity-100"
          } ${skeletonClassName}`}
        style={{ backgroundColor: "var(--surface-2, var(--border))" }}
        aria-hidden="true"
      >

        <img
          src="/favicon.png"
          alt=""
          className="h-16 w-16 animate-pulse opacity-60"
          draggable={false}
        />
      </div>

      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        onContextMenu={preventImageContextMenu}
        onLoad={() => setLoaded(true)}
        className={`transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${imgClassName}`}
      />
    </div>
  );
}

export default function AssetGrid({ files }) {
  const images = files.filter(isImageFile);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const openLightbox = (file) => {
    const idx = images.findIndex((f) => f.name === file.name);
    if (idx !== -1) setLightboxIndex(idx);
  };
  const closeLightbox = () => setLightboxIndex(null);
  const showPrev = useCallback(
    () => setLightboxIndex((i) => (i === null ? i : (i - 1 + images.length) % images.length)),
    [images.length]
  );
  const showNext = useCallback(
    () => setLightboxIndex((i) => (i === null ? i : (i + 1) % images.length)),
    [images.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", onKeyDown);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxIndex, showPrev, showNext]);

  const activeFile = lightboxIndex !== null ? images[lightboxIndex] : null;
  const [lightboxImageLoaded, setLightboxImageLoaded] = useState(false);

  useEffect(() => {
    setLightboxImageLoaded(false);
  }, [activeFile?.url]);

  if (files.length === 0) {
    return (
      <div
        className="rounded-lg border border-dashed p-12 text-center font-mono-label text-xs uppercase tracking-wide"
        style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
      >
        No files uploaded to this category yet.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {files.map((file, i) => {
          const isImage = isImageFile(file);
          const displayTitle = file.title || file.name;

          const cardInner = (
            <>
              <div
                /*className="flex aspect-square items-center justify-center overflow-hidden"
                style={{ backgroundColor: "var(--surface-2, var(--surface))" }}*/
                className="flex aspect-square items-center justify-center overflow-hidden relative"
                style={{
                  backgroundImage: `url("/card-bg.png")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                }}
              >
                {isImage ? (
                  <Thumbnail
                    src={file.url}
                    alt={displayTitle}
                    imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <span className="font-display text-3xl font-bold uppercase" style={{ color: "var(--accent)" }}>
                    {file.name.split(".").pop()?.slice(0, 4)}
                  </span>
                )}
              </div>

              <div className="p-3">
                <div
                  className="truncate text-xs font-semibold"
                  style={{ color: "var(--text)" }}
                  title={displayTitle}
                >
                  {displayTitle}
                </div>
                {file.description ? (
                  <div
                    className="mt-0.5 truncate text-[11px]"
                    style={{ color: "var(--text-muted)" }}
                    title={file.description}
                  >
                    {file.description}
                  </div>
                ) : null}
              </div>
            </>
          );

          const cardClassName =
            "group block overflow-hidden rounded-lg border transition-transform duration-300 hover:-translate-y-1";
          const cardStyle = { borderColor: "var(--border)", backgroundColor: "var(--surface)" };

          if (isImage) {
            return (
              <FadeUp key={file.name} delay={i * 0.04}>
                <button
                  type="button"
                  onClick={() => openLightbox(file)}
                  className={`${cardClassName} w-full text-left`}
                  style={cardStyle}
                >
                  {cardInner}
                </button>
              </FadeUp>
            );
          }

          return (
            <FadeUp key={file.name} delay={i * 0.04}>
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cardClassName}
                style={cardStyle}
              >
                {cardInner}
              </a>
            </FadeUp>
          );
        })}
      </div>

      <AnimatePresence>
        {activeFile ? (
          <motion.div
            key="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
            style={{ backgroundColor: "rgba(0,0,0,0.85)" }}
            onClick={closeLightbox}
          >
            {/* Close */}
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full text-xl transition-colors hover:bg-white/10"
              style={{ color: "#fff" }}
            >
              ✕
            </button>

            {/* Prev */}
            {images.length > 1 ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                aria-label="Previous image"
                className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-2xl transition-colors hover:bg-white/10 sm:left-6"
                style={{ color: "#fff" }}
              >
                ‹
              </button>
            ) : null}

            {/* Next */}
            {images.length > 1 ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label="Next image"
                className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-2xl transition-colors hover:bg-white/10 sm:right-6"
                style={{ color: "#fff" }}
              >
                ›
              </button>
            ) : null}

            <motion.div
              key={activeFile.name}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="flex max-h-full max-w-3xl flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >

              <div className="relative flex max-h-[70vh] max-w-full items-center justify-center">
                {!lightboxImageLoaded ? (
                  <div
                    className="flex h-16 w-16 items-center justify-center"
                    aria-hidden="true"
                  >
                    <div
                      className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"
                      style={{ borderColor: "rgba(255,255,255,0.35)", borderTopColor: "transparent" }}
                    />
                  </div>
                ) : null}
                <img
                  src={activeFile.url}
                  alt={activeFile.title || activeFile.name}
                  draggable={false}
                  onContextMenu={preventImageContextMenu}
                  onLoad={() => setLightboxImageLoaded(true)}
                  className={`max-h-[70vh] max-w-full rounded-lg object-contain transition-opacity duration-300 ${lightboxImageLoaded ? "opacity-100" : "absolute opacity-0"
                    }`}
                  style={{ border: "1px solid var(--border)" }}
                />
                <div
                  className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
                  style={{
                    zIndex: 10,
                    userSelect: "none",
                    WebkitUserSelect: "none",
                  }}
                  aria-hidden="true"
                >
                  <span
                    className="font-mono-label uppercase tracking-widest opacity-10"
                    style={{
                      fontSize: "clamp(1.5rem, 8vw, 5rem)",
                      color: "rgba(255,255,255,0.5)",
                      textShadow: "0 0 30px rgba(0,0,0,0.8), 0 0 60px rgba(0,0,0,0.6)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Noctenz
                  </span>
                </div>
              </div>

              <div className="w-full text-center">
                <div className="font-display text-lg font-semibold" style={{ color: "#fff" }}>
                  {activeFile.title || activeFile.name}
                </div>
                {activeFile.description ? (
                  <p className="mx-auto mt-1 max-w-xl text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
                    {activeFile.description}
                  </p>
                ) : null}
                <div className="mt-2 flex items-center justify-center gap-3 font-mono-label text-[10px] uppercase" style={{ color: "rgba(255,255,255,0.5)" }}>
                  {images.length > 1 ? (
                    <span>
                      {lightboxIndex + 1} / {images.length}
                    </span>
                  ) : null}
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}