import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import { Logo } from "@/components/layout/logo";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <header className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Campus360 home">
          <Logo size={32} />
        </Link>
        <Link href="/" className="caption-4 inline-flex items-center gap-2 text-[#9B9B9B] hover:text-white">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to home
        </Link>
      </header>
      <article className="mx-auto max-w-4xl px-5 pb-20 pt-10 sm:px-8">
        <p className="caption-3 uppercase tracking-widest text-primary">Legal</p>
        <h1 className="heading-5 mt-4">Terms of use</h1>
        <p className="body-3 mt-6 text-[#9B9B9B]">
          Campus360 is provided for campus maintenance reporting, assignment, and tracking. Use the workspace with accurate information and respect the privacy of other campus members.
        </p>
        <div className="surface mt-8 rounded-2xl p-6">
          <h2 className="title-2">Acceptable use</h2>
          <ul className="body-6 mt-4 list-disc space-y-2 pl-5 text-[#9B9B9B]">
            <li>Report only issues you have observed on campus.</li>
            <li>Do not attempt to change roles or access records outside your assignment.</li>
            <li>Keep completion photos and work notes relevant to the reported issue.</li>
          </ul>
        </div>
        <p className="caption-5 mt-8 text-[#9B9B9B]">
          This page is a prototype notice. Replace it with the institution approved terms before production use.
        </p>
      </article>
    </main>
  );
}
