import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";

export default function NotFound() {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-canvas px-6">
      <div className="pointer-events-none absolute inset-0 grove-glow" aria-hidden="true" />
      <div className="relative animate-fade-up text-center">
        <p className="primary-gradient bg-clip-text font-display text-[7rem] font-extrabold leading-none tracking-tightest text-transparent opacity-60 sm:text-[9rem]">
          404
        </p>
        <h1 className="mt-2 font-display text-[2.2rem] font-extrabold leading-tight tracking-tightest text-ink sm:text-[2.8rem]">
          This page is off the board
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-muted">
          The page you&apos;re looking for doesn&apos;t exist, or it moved. Let&apos;s get
          you back to your workspace.
        </p>
        <Link
          to="/"
          className="focus-ring mt-7 inline-flex items-center gap-2 rounded-xl primary-gradient px-5 py-3 text-sm font-semibold text-white shadow-soft transition-all hover:shadow-lift hover:brightness-[1.04]"
        >
          <LuArrowLeft className="h-4 w-4" /> Back to workspace
        </Link>
      </div>
    </div>
  );
}
