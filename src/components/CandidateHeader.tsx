"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function CandidateHeader() {
  const pathname = usePathname();

  const getLinkClass = (path: string) => {
    const isActive = pathname === path;
    return `font-headline font-semibold transition-colors ${
      isActive
        ? "text-primary border-b-2 border-primary py-2"
        : "text-on-surface-variant hover:text-primary"
    }`;
  };

  return (
    <nav className="bg-surface-container-lowest full-width top-0 z-50 border-b border-outline-variant/30 sticky">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 md:px-12 h-20">
        <Link href="/" className="text-xl font-bold text-primary font-headline flex items-center gap-2 hover:opacity-80 transition-opacity">
          <span className="material-symbols-outlined text-primary bg-primary-fixed p-1.5 rounded-lg">work</span>
          VTT Careers
        </Link>
        <div className="hidden md:flex space-x-10 items-center">
          <Link className={getLinkClass("/")} href="/">
            Trang chủ
          </Link>
          <Link className={getLinkClass("/jobs")} href="/jobs">
            Việc làm
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard/login" className="bg-primary text-on-primary px-6 py-2.5 rounded-lg font-headline font-bold hover:bg-primary-container transition-all active:scale-95">
            Nhà Tuyển Dụng
          </Link>
        </div>
      </div>
    </nav>
  );
}
