import { APP_NAME } from "@/lib/constants";

export function SiteNav() {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed left-0 right-0 top-0 z-50 flex h-14 items-center justify-between px-6 sm:px-8"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border-b border-white/[0.04] bg-[#080810]/80 backdrop-blur-md"
      />

      {/* Logo */}
      <div className="relative flex items-center gap-2.5">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-violet-500 to-indigo-600">
          <span className="text-[10px] font-black text-white" aria-hidden="true">
            C
          </span>
        </div>
        <span className="text-sm font-semibold tracking-[-0.02em] text-white">
          {APP_NAME}
        </span>
      </div>

      {/* Right side — reserved for future navigation */}
      <div className="relative" />
    </nav>
  );
}
