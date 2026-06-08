import Link from "next/link";

export default function CandidateFooter() {
  return (
    <footer className="bg-[#f8f9fa] dark:bg-slate-950 py-12 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 px-12 border-t border-slate-200 dark:border-slate-800 pt-12">
        <div>
          <span className="font-manrope font-bold text-slate-400 text-lg mb-6 block uppercase tracking-widest flex items-center gap-2">
            <span className="material-symbols-outlined text-primary bg-primary-fixed p-1 rounded-lg text-sm">work</span>
            VTT CAREERS
          </span>
          <p className="text-slate-500 font-inter text-xs tracking-wider uppercase mb-4">© 2026 VTT Team. Next.js PWA.</p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-4 md:justify-end">
          <Link className="font-inter text-xs tracking-wider uppercase text-slate-500 hover:text-[#005da7] transition-colors" href="#">
            Chính sách bảo mật
          </Link>
          <Link className="font-inter text-xs tracking-wider uppercase text-slate-500 hover:text-[#005da7] transition-colors" href="#">
            Điều khoản dịch vụ
          </Link>
          <Link className="font-inter text-xs tracking-wider uppercase text-slate-500 hover:text-[#005da7] transition-colors" href="#">
            Hỗ trợ
          </Link>
          <Link className="font-inter text-xs tracking-wider uppercase text-slate-500 hover:text-[#005da7] transition-colors" href="#">
            Tuyển dụng
          </Link>
        </div>
      </div>
    </footer>
  );
}
