import { Shield } from "lucide-react";
import { Logo } from "../ui/Logo";

export default function Footer() {
  return (
    <footer className="px-4 py-4 md:px-8 md:h-12 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between text-[11px] md:text-xs font-medium text-slate-400 dark:text-slate-500 mt-auto relative z-10 gap-4 md:gap-0">
      <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6">
        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"></div> System Operational</span>
        <span className="hidden sm:inline">Global Threat Intelligence: <span className="text-slate-700 dark:text-slate-300">Active</span></span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        <a href="#" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">Terms</a>
        <a href="#" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">Privacy</a>
        <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>
        <span className="flex items-center gap-2">
          <Logo size="sm" withText={false} /> 
          <span className="opacity-80">© {new Date().getFullYear()} MailShield AI</span>
        </span>
      </div>
    </footer>
  );
}
