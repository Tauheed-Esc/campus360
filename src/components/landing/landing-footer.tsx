import Link from "next/link";
import { Logo } from "@/components/layout/logo";

export function LandingFooter() {
  return (
    <footer className="border-t border-white/5 bg-[#181818]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo size={30} />
          <p className="caption-5 mt-3 text-[#9B9B9B]">Smarter Campuses. Happier Communities.</p>
        </div>
        <div className="flex flex-wrap gap-5 caption-5 text-[#9B9B9B]">
          <Link href="/privacy" className="hover:text-white">Privacy</Link>
          <Link href="/terms" className="hover:text-white">Terms</Link>
          <Link href="/login" className="hover:text-white">Sign in</Link>
          <span>© {new Date().getFullYear()} Campus360</span>
        </div>
      </div>
    </footer>
  );
}
