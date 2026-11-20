import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-5 text-white">
      <div className="surface w-full max-w-xl rounded-2xl p-8 text-center sm:p-12">
        <div className="mx-auto w-fit">
          <Logo size={36} />
        </div>
        <p className="caption-3 mt-8 uppercase tracking-widest text-primary">Page not found</p>
        <h1 className="heading-5 mt-4">This page is not part of Campus360.</h1>
        <p className="body-6 mt-3 text-[#9B9B9B]">
          The link may have changed. Return to the home page or open the account sign in.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="flat-button button-sm inline-flex items-center gap-2 rounded-lg px-3 py-2"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to home
          </Link>
          <Link
            href="/login"
            className="flat-button button-sm inline-flex items-center gap-2 rounded-lg px-3 py-2"
          >
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
