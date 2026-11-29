"use client";

import { motion } from "framer-motion";

const textContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.15, delayChildren: 0.1 },
  },
};

const easeOut = [0.22, 1, 0.36, 1];

const textLineBright = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 0.3, y: 0, transition: { duration: 0.8, ease: easeOut } },
};

const textLineDim = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 0.15, y: 0, transition: { duration: 0.8, ease: easeOut } },
};

const textLineBrightDesktop = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 0.3, y: 0, transition: { duration: 0.8, ease: easeOut } },
};

const textLineDimDesktop = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 0.15, y: 0, transition: { duration: 0.8, ease: easeOut } },
};

export default function Hero() {
  return (
    <section id="top" className="bg-tooltip-grid relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full opacity-25 blur-[120px]"
        style={{ backgroundColor: "var(--accent)" }}
      />

      <div className="relative pt-6 sm:hidden">
        <div className="relative w-full pt-[56.25%]">
          <motion.div
            aria-hidden
            variants={textContainer}
            initial="hidden"
            animate="show"
            className="pointer-events-none absolute inset-0 z-0 flex select-none flex-col items-center justify-center leading-[0.85]"
          >
            <motion.span
              variants={textLineBright}
              className="font-display text-[10vw] font-bold uppercase"
              style={{ color: "#ffffff" }}
            >
              Portofolio
            </motion.span>
            <motion.span
              variants={textLineDim}
              className="font-display text-[10vw] font-bold uppercase"
              style={{ color: "#e9e9e9" }}
            >
              Project
            </motion.span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: easeOut }}
            className="absolute inset-0 z-10"
          >
            <motion.div
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="h-full w-full"
            >
              <img
                src="/hero-mascot2.png"
                alt="noctenz mascot"
                className="h-full w-full object-contain object-center"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="relative hidden min-h-screen sm:block">
        <motion.div
          aria-hidden
          variants={textContainer}
          initial="hidden"
          animate="show"
          className="pointer-events-none absolute inset-0 z-0 flex -translate-y-16 select-none flex-col items-center justify-center leading-[0.85]"
        >
          <motion.span
            variants={textLineBrightDesktop}
            className="font-display text-[11rem] font-bold uppercase md:text-[14rem]"
            style={{ color: "var(--text)" }}
          >
            Portofolio
          </motion.span>
          <motion.span
            variants={textLineDimDesktop}
            className="font-display text-[11rem] font-bold uppercase md:text-[14rem]"
            style={{ color: "var(--text)" }}
          >
            Project
          </motion.span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: easeOut }}
          className="absolute inset-0 z-10 overflow-hidden"
        >
          <motion.div
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-full scale-105"
          >
            <img
              src="/hero-mascot2.png"
              alt="noctenz mascot"
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}