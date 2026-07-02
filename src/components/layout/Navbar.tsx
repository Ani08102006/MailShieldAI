import { Link, useLocation } from "react-router-dom";
import { Shield, Moon, Sun, Github, Menu, X } from "lucide-react";
import { Button } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function Navbar() {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    if (typeof localStorage !== "undefined" && localStorage.getItem("theme")) {
      return localStorage.getItem("theme") === "dark";
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => setIsDark(!isDark);

  const links = [
    { name: "Home", href: "/" },
    { name: "Features", href: "/#features" },
    { name: "Documentation", href: "/docs" },
  ];

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        isScrolled 
          ? "border-b border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-[#030712]/70 backdrop-blur-xl shadow-sm" 
          : "bg-transparent border-transparent"
      }`}
    >
      <div className={`container mx-auto flex items-center px-4 md:px-8 transition-all duration-300 ${isScrolled ? "h-16" : "h-20"}`}>
        <div className="flex gap-4 lg:gap-10">
          <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity shrink-0">
            <Logo size="md" />
          </Link>
          <div className="hidden lg:flex gap-6 items-center text-sm font-medium text-slate-500 dark:text-slate-400">
            {links.map((link) => {
              const isActive = (location.pathname + location.hash === link.href) || (location.pathname === link.href && link.href !== "/#features");
              return (
                <Link
                  key={link.name}
                  to={link.href}
                  className={`relative transition-colors hover:text-slate-900 dark:hover:text-white py-2`}
                >
                  {link.name}
                  {isActive && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-500 rounded-full"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="flex flex-1 items-center justify-end gap-2 sm:gap-4">
          <nav className="hidden sm:flex items-center gap-2">
            <a href="https://github.com" target="_blank" rel="noreferrer">
              <Button variant="ghost" size="icon" className="hover:text-slate-900 dark:hover:text-white rounded-full">
                <Github className="h-5 w-5" />
                <span className="sr-only">GitHub</span>
              </Button>
            </a>
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="hover:text-slate-900 dark:hover:text-white text-slate-400 dark:text-slate-500 rounded-full">
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              <span className="sr-only">Toggle theme</span>
            </Button>
          </nav>
          <div className="hidden sm:block w-[1px] h-6 bg-slate-200 dark:bg-slate-800 mx-2" />
          <Link to="/analyze" className="hidden sm:block">
            <Button className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl text-sm font-semibold transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:scale-105 active:scale-95 border border-white/10">
              Analyze Domain
            </Button>
          </Link>
          
          {/* Mobile Menu Toggle */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="lg:hidden text-slate-600 dark:text-slate-300"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-3/4 max-w-sm bg-white dark:bg-[#0f172a] shadow-2xl z-50 flex flex-col border-l border-slate-200 dark:border-slate-800 lg:hidden"
            >
              <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                <Logo size="sm" />
                <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-6 w-6 text-slate-500" />
                </Button>
              </div>
              
              <div className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-4">
                {links.map((link) => (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-lg font-medium text-slate-700 dark:text-slate-200 hover:text-cyan-500 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
              </div>

              <div className="p-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">Theme</span>
                  <Button variant="outline" size="sm" onClick={toggleTheme} className="rounded-full">
                    {isDark ? <Sun className="h-4 w-4 mr-2" /> : <Moon className="h-4 w-4 mr-2" />}
                    {isDark ? "Light" : "Dark"}
                  </Button>
                </div>
                <Link to="/analyze" onClick={() => setMobileMenuOpen(false)} className="block w-full">
                  <Button className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl">
                    Analyze Domain
                  </Button>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
