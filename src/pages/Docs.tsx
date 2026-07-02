import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight, FileText, Code, Database, Shield, Terminal, Zap, BookOpen, AlertCircle, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "../components/ui/Button";

export default function Docs() {
  const [activeSection, setActiveSection] = useState("introduction");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      setActiveSection(id);
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location]);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    setIsSidebarOpen(false); // Close sidebar on mobile after clicking
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const NavItem = ({ id, label, icon: Icon }: { id: string, label: string, icon: any }) => (
    <button
      onClick={() => scrollToSection(id)}
      className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-all duration-200 ${
        activeSection === id 
          ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-semibold shadow-[inset_0_0_10px_rgba(6,182,212,0.1)]" 
          : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200 font-medium"
      }`}
    >
      <Icon className={`w-4 h-4 ${activeSection === id ? "text-cyan-500" : ""}`} />
      {label}
    </button>
  );

  const SidebarContent = () => (
    <>
      <div className="mb-6 px-3 flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">Documentation</h2>
        <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsSidebarOpen(false)}>
          <X className="w-5 h-5" />
        </Button>
      </div>
      <nav className="space-y-1">
        <NavItem id="introduction" label="Introduction" icon={BookOpen} />
        <NavItem id="spf" label="SPF Configuration" icon={Shield} />
        <NavItem id="dkim" label="DKIM Validation" icon={Zap} />
        <NavItem id="dmarc" label="DMARC Policy" icon={FileText} />
        <NavItem id="mx" label="MX Records" icon={Database} />
        <NavItem id="score" label="Security Score" icon={AlertCircle} />
        <NavItem id="faq" label="FAQ" icon={AlertCircle} />
        <NavItem id="glossary" label="Glossary" icon={BookOpen} />
      </nav>
      
      <div className="mt-8 mb-6 px-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">Developers</h2>
      </div>
      <nav className="space-y-1">
        <NavItem id="api" label="API Reference" icon={Code} />
        <NavItem id="dev" label="Developer Guide" icon={Terminal} />
      </nav>
    </>
  );

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-64px)] bg-transparent relative">
      
      {/* Mobile Menu Toggle Button */}
      <div className="md:hidden sticky top-[64px] z-40 bg-white/70 dark:bg-[#030712]/70 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 p-4 flex justify-between items-center shadow-sm">
        <span className="font-semibold text-slate-900 dark:text-white">Documentation Menu</span>
        <Button variant="outline" size="sm" onClick={() => setIsSidebarOpen(true)} className="rounded-full shadow-sm bg-white/50 dark:bg-slate-900/50">
          <Menu className="w-4 h-4 mr-2" />
          Topics
        </Button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="w-full md:w-64 lg:w-72 shrink-0 border-r border-slate-200/50 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md hidden md:block sticky top-[64px] h-[calc(100vh-64px)] overflow-y-auto overflow-x-hidden p-6 z-20">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-3/4 max-w-sm bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-xl shadow-2xl z-50 overflow-y-auto p-6 border-r border-slate-200 dark:border-slate-800 md:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-12 mx-auto overflow-y-auto relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-16 pb-24">
          
          {/* Introduction */}
          <section id="introduction" className="scroll-mt-32 space-y-6">
            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">MailShield AI Documentation</h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Welcome to the official documentation for MailShield AI. Learn how to configure your DNS records, improve your email deliverability, and use our REST API.
              </p>
            </div>
            <div className="prose prose-slate dark:prose-invert prose-p:text-slate-600 dark:prose-p:text-slate-400 prose-headings:font-bold prose-headings:text-slate-800 dark:prose-headings:text-slate-200 max-w-none bg-white/40 dark:bg-white/[0.02] backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 p-6 sm:p-8 rounded-3xl shadow-sm">
              <h3>What is MailShield AI?</h3>
              <p>MailShield AI is an enterprise-grade email security analyzer that queries live DNS records to evaluate your domain's resistance to spoofing and phishing attacks. It calculates a weighted score and provides actionable, AI-driven recommendations.</p>
              
              <h3>How the Analyzer Works</h3>
              <p>When you submit a domain, our engine performs real-time queries against authoritative DNS servers to fetch TXT, MX, and A records. We parse the syntax of SPF, DKIM, and DMARC configurations, checking against RFC standards and security best practices.</p>
            </div>
          </section>

          {/* SPF */}
          <section id="spf" className="scroll-mt-32 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-4">SPF Configuration</h2>
            <div className="prose prose-slate dark:prose-invert max-w-none">
              <p>Sender Policy Framework (SPF) is an email authentication method that specifies which mail servers are authorized to send email on behalf of your domain.</p>
              
              <h4>Syntax & Mechanisms</h4>
              <ul className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                <li><code className="text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-900/20 px-1.5 py-0.5 rounded">v=spf1</code>: Identifies the TXT record as an SPF string.</li>
                <li><code className="text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-900/20 px-1.5 py-0.5 rounded">include:</code>: Authorizes a third-party service (e.g., Google, Microsoft).</li>
                <li><code className="text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-900/20 px-1.5 py-0.5 rounded">ip4: / ip6:</code>: Authorizes specific IP networks.</li>
                <li><code className="text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-900/20 px-1.5 py-0.5 rounded">a / mx</code>: Authorizes the domain's A or MX records.</li>
              </ul>
            </div>
          </section>

          {/* DMARC */}
          <section id="dmarc" className="scroll-mt-32 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-4">DMARC Policy</h2>
            <div className="prose prose-slate dark:prose-invert max-w-none">
              <p>DMARC ties SPF and DKIM together. It tells receiving servers what to do if an email fails authentication.</p>
              
              <h4>Policies (p=)</h4>
              <ul className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                <li><code className="text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-900/20 px-1.5 py-0.5 rounded">p=none</code>: Monitor mode. No action taken against failures.</li>
                <li><code className="text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 px-1.5 py-0.5 rounded">p=quarantine</code>: Send failing emails to the spam folder.</li>
                <li><code className="text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 rounded">p=reject</code>: Block failing emails entirely.</li>
              </ul>
            </div>
          </section>

          {/* Security Score */}
          <section id="score" className="scroll-mt-32 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-4">Security Score Engine</h2>
            <div className="prose prose-slate dark:prose-invert max-w-none">
              <p>The MailShield AI Security Score is calculated dynamically. We do not use placeholder values. The maximum score is 100.</p>
              
              <div className="overflow-x-auto my-8 bg-white/40 dark:bg-white/[0.02] backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 rounded-2xl shadow-sm">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                      <th className="py-4 px-6 text-sm font-bold text-slate-700 dark:text-slate-300">Category</th>
                      <th className="py-4 px-6 text-sm font-bold text-slate-700 dark:text-slate-300">Weight</th>
                      <th className="py-4 px-6 text-sm font-bold text-slate-700 dark:text-slate-300">Criteria</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="py-4 px-6 font-semibold text-slate-900 dark:text-white">SPF</td>
                      <td className="py-4 px-6 font-mono text-cyan-600 dark:text-cyan-400">25 Points</td>
                      <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-400">Existence (+10), Strict Policy (+10), Lookups under 10 (+5)</td>
                    </tr>
                    <tr className="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="py-4 px-6 font-semibold text-slate-900 dark:text-white">DMARC</td>
                      <td className="py-4 px-6 font-mono text-cyan-600 dark:text-cyan-400">30 Points</td>
                      <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-400">Existence (+10), Reject (+15) / Quarantine (+10), RUA Tag (+5)</td>
                    </tr>
                    <tr className="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="py-4 px-6 font-semibold text-slate-900 dark:text-white">DKIM</td>
                      <td className="py-4 px-6 font-mono text-cyan-600 dark:text-cyan-400">25 Points</td>
                      <td className="py-4 px-6 text-sm text-slate-600 dark:text-slate-400">Existence (+15), 2048-bit Key (+10) / 1024-bit Key (+5)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* API Reference */}
          <section id="api" className="scroll-mt-32 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-4">API Reference</h2>
            <div className="prose prose-slate dark:prose-invert max-w-none">
              <p>Integrate MailShield AI directly into your applications using our REST API.</p>
              
              <div className="bg-[#0f172a] rounded-2xl p-6 my-6 font-mono text-sm shadow-xl border border-slate-800">
                <div className="flex items-center gap-3 text-white mb-2">
                  <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded border border-green-500/30 font-bold">GET</span> 
                  <span className="text-cyan-400">/api/analyze</span>
                </div>
                <div className="text-slate-400 pl-2 opacity-80">?domain=example.com&selector=default</div>
              </div>

              <h4 className="font-bold text-slate-900 dark:text-white mt-8 mb-4">Response Payload</h4>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <pre className="relative bg-[#0f172a] text-slate-300 p-6 rounded-2xl overflow-x-auto text-sm shadow-xl border border-slate-800">
{`{
  "domain": "example.com",
  "overallScore": 85,
  "categoryScores": {
    "spf": 25,
    "dmarc": 30,
    "dkim": 20,
    "dnsQuality": 10,
    "bestPractices": 0
  },
  "provider": "Google Workspace",
  "grade": "B"
}`}
                </pre>
              </div>
            </div>
          </section>

        </motion.div>
      </main>
    </div>
  );
}
