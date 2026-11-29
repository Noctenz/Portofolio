export default function Loading() {
  return (
    <main
      className="bg-tooltip-grid relative flex min-h-screen w-full flex-col items-center justify-center gap-5 overflow-hidden px-5 text-center"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[120px]"
        style={{ backgroundColor: "var(--accent)" }}
      />

      <div
        className="relative h-10 w-10 animate-spin rounded-full border-2"
        style={{
          borderColor: "var(--border)",
          borderTopColor: "var(--accent)",
        }}
      />

      <span
        className="font-mono-label relative text-[11px] uppercase tracking-wide"
        style={{ color: "var(--text-muted)" }}
      >
        Loading
      </span>
    </main>
  );
}