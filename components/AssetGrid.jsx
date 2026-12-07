"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Info } from "lucide-react";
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

const VIDEO_EXTENSIONS = new Set(["webm"]);

function isVideoFile(file) {
  if (file.contentType?.startsWith("video/")) return true;
  const ext = file.name.split(".").pop()?.toLowerCase();
  return ext ? VIDEO_EXTENSIONS.has(ext) : false;
}

function isMediaFile(file) {
  return isImageFile(file) || isVideoFile(file);
}

function ThumbSkeleton({ loaded, className = "" }) {
  return (
    <div
      className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${loaded ? "opacity-0" : "opacity-100"
        } ${className}`}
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
  );
}

function Thumbnail({ src, alt, imgClassName = "", skeletonClassName = "" }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative h-full w-full">
      <ThumbSkeleton loaded={loaded} className={skeletonClassName} />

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

function VideoThumbnail({ src, label, hoverPlay = true, videoClassName = "", skeletonClassName = "" }) {
  const [loaded, setLoaded] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    if (!hoverPlay) return;
    const video = videoRef.current;
    const card = video?.closest("[data-asset-card]");
    if (!video || !card) return;

    const play = () => {
      video.play().catch(() => { });
    };
    const stop = () => {
      video.pause();
      video.currentTime = 0;
    };
    const onPointerEnter = (e) => {
      if (e.pointerType !== "touch") play();
    };
    const onPointerLeave = (e) => {
      if (e.pointerType !== "touch") stop();
    };
    const onFocusIn = (e) => {
      if (e.target.matches?.(":focus-visible")) play();
    };

    card.addEventListener("pointerenter", onPointerEnter);
    card.addEventListener("pointerleave", onPointerLeave);
    card.addEventListener("focusin", onFocusIn);
    card.addEventListener("focusout", stop);
    return () => {
      card.removeEventListener("pointerenter", onPointerEnter);
      card.removeEventListener("pointerleave", onPointerLeave);
      card.removeEventListener("focusin", onFocusIn);
      card.removeEventListener("focusout", stop);
    };
  }, [hoverPlay]);

  return (
    <div className="relative h-full w-full">
      <ThumbSkeleton loaded={loaded} className={skeletonClassName} />

      <video
        ref={videoRef}
        src={hoverPlay ? `${src}#t=0.001` : src}
        aria-label={label}
        muted
        loop
        playsInline
        autoPlay={!hoverPlay}
        preload={hoverPlay ? "metadata" : "auto"}
        disablePictureInPicture
        draggable={false}
        onContextMenu={preventImageContextMenu}
        onLoadedData={() => setLoaded(true)}
        className={`transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${videoClassName}`}
      />
    </div>
  );
}

function cardBgStyle(url) {
  return {
    backgroundImage: `url("${url}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  };
}

function CardFooter({ title, description, image, text1, text2 }) {
  const hasInfo = Boolean(image || text1 || text2);
  const [showInfo, setShowInfo] = useState(false);
  const btnRef = useRef(null);
  const pointerType = useRef("mouse");

  useEffect(() => {
    if (!showInfo) return;
    const onDown = (e) => {
      if (!btnRef.current?.contains(e.target)) setShowInfo(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [showInfo]);

  const layerClassName = "col-start-1 row-start-1 min-w-0 transition-opacity duration-300";

  return (
    <div className="pointer-events-none flex items-center gap-2 p-3">
      <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)]">
        <div
          aria-hidden={showInfo}
          className={`${layerClassName} ${showInfo ? "opacity-0" : "opacity-100"}`}
        >
          <div className="truncate text-xs font-semibold" style={{ color: "var(--text)" }}>
            {title}
          </div>
          {description ? (
            <div className="mt-0.5 truncate text-[11px]" style={{ color: "var(--text-muted)" }}>
              {description}
            </div>
          ) : null}
        </div>

        {hasInfo ? (
          <div
            aria-hidden={!showInfo}
            className={`${layerClassName} flex items-center gap-2 ${showInfo ? "opacity-100" : "opacity-0"}`}
          >
            {image ? (
              <img
                src={image}
                alt=""
                draggable={false}
                onContextMenu={preventImageContextMenu}
                className="h-8 w-8 shrink-0 object-contain"
              />
            ) : null}
            <div className="min-w-0 flex-1">
              {text1 ? (
                <div className="truncate text-xs font-semibold" style={{ color: "var(--text)" }}>
                  {text1}
                </div>
              ) : null}
              {text2 ? (
                <div className="mt-0.5 truncate text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {text2}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {hasInfo ? (
        <button
          ref={btnRef}
          type="button"
          aria-label={`Info: ${title}`}
          aria-pressed={showInfo}
          onPointerEnter={(e) => {
            pointerType.current = e.pointerType;
            if (e.pointerType === "mouse") setShowInfo(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setShowInfo(false);
          }}
          onPointerDown={(e) => {
            pointerType.current = e.pointerType;
          }}
          onClick={() => {
            if (pointerType.current !== "mouse") setShowInfo((v) => !v);
          }}
          onFocus={(e) => {
            if (e.currentTarget.matches(":focus-visible")) setShowInfo(true);
          }}
          onBlur={() => setShowInfo(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setShowInfo(false);
          }}
          className="pointer-events-auto relative z-10 -my-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors hover:text-[color:var(--accent-bright)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--accent)]"
          style={{ color: showInfo ? "var(--accent-bright)" : "var(--text-muted)" }}
        >
          <Info size={16} strokeWidth={2} />
        </button>
      ) : null}
    </div>
  );
}

export default function AssetGrid({ files, hoverPlay = true }) {
  const media = files.filter(isMediaFile);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const openLightbox = (file) => {
    const idx = media.findIndex((f) => f.name === file.name);
    if (idx !== -1) setLightboxIndex(idx);
  };
  const closeLightbox = () => setLightboxIndex(null);
  const showPrev = useCallback(
    () => setLightboxIndex((i) => (i === null ? i : (i - 1 + media.length) % media.length)),
    [media.length]
  );
  const showNext = useCallback(
    () => setLightboxIndex((i) => (i === null ? i : (i + 1) % media.length)),
    [media.length]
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

  const activeFile = lightboxIndex !== null ? media[lightboxIndex] : null;
  const activeIsVideo = activeFile ? isVideoFile(activeFile) : false;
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
          const isVideo = !isImage && isVideoFile(file);
          const isViewable = isImage || isVideo;
          const displayTitle = file.title || file.name;

          const cardInner = (
            <>
              <div className="pointer-events-none relative flex aspect-square items-center justify-center overflow-hidden">
                <div aria-hidden="true" className="absolute inset-0" style={cardBgStyle("/card-bg.png")} />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={cardBgStyle("/card-bg-hover.png")}
                />

                {isImage ? (
                  <Thumbnail
                    src={file.url}
                    alt={displayTitle}
                    imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : isVideo ? (
                  <VideoThumbnail
                    src={file.url}
                    label={displayTitle}
                    hoverPlay={hoverPlay}
                    videoClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <span
                    className="font-display relative text-3xl font-bold uppercase"
                    style={{ color: "var(--accent)" }}
                  >
                    {file.name.split(".").pop()?.slice(0, 4)}
                  </span>
                )}
              </div>

              <CardFooter
                title={displayTitle}
                description={file.description}
                image={file.infoImage}
                text1={file.text1}
                text2={file.text2}
              />
            </>
          );

          const cardClassName =
            "group relative overflow-hidden rounded-lg border transition-transform duration-300 hover:-translate-y-1";
          const cardStyle = { borderColor: "var(--border)", backgroundColor: "var(--surface)" };

          const overlayClassName =
            "absolute inset-0 z-[1] block h-full w-full cursor-pointer rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--accent)]";

          return (
            <FadeUp key={file.name} delay={i * 0.04}>
              <div className={cardClassName} style={cardStyle} data-asset-card>
                {cardInner}
                {isViewable ? (
                  <button
                    type="button"
                    aria-label={displayTitle}
                    onClick={() => openLightbox(file)}
                    onContextMenu={preventImageContextMenu}
                    className={overlayClassName}
                  />
                ) : (
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={displayTitle}
                    className={overlayClassName}
                  />
                )}
              </div>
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
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full text-xl transition-colors hover:bg-white/10"
              style={{ color: "#fff" }}
            >
              ✕
            </button>

            {media.length > 1 ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                aria-label="Previous"
                className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-2xl transition-colors hover:bg-white/10 sm:left-6"
                style={{ color: "#fff" }}
              >
                ‹
              </button>
            ) : null}

            {media.length > 1 ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label="Next"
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
                {activeIsVideo ? (
                  <video
                    src={activeFile.url}
                    aria-label={activeFile.title || activeFile.name}
                    autoPlay
                    loop
                    playsInline
                    controls
                    controlsList="nodownload"
                    disablePictureInPicture
                    onContextMenu={preventImageContextMenu}
                    onLoadedData={() => setLightboxImageLoaded(true)}
                    className={`max-h-[70vh] max-w-full rounded-lg object-contain transition-opacity duration-300 ${lightboxImageLoaded ? "opacity-100" : "absolute opacity-0"
                      }`}
                    style={{ border: "1px solid var(--border)" }}
                  />
                ) : (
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
                )}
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
                  {media.length > 1 ? (
                    <span>
                      {lightboxIndex + 1} / {media.length}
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