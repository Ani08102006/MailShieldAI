import { motion } from "motion/react";
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  ArrowRight, ShieldCheck, Mail, Lock, Server, FileText, ChevronDown, 
  Activity, Globe, Search, RefreshCw, Moon, FileJson, SplitSquareHorizontal, FileBox, Database, MessageSquare, Plus, Clock, Cpu, Map, Settings
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

export default function Home() {
  const [stats, setStats] = useState({ domains: 0, checks: 0, reports: 0 });
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.replace('#', ''));
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [location]);

  useEffect(() => {
    // Simple animated counter effect
    const duration = 2000;
    const interval = 20;
    let step = 0;
    const maxSteps = duration / interval;
    
    const timer = setInterval(() => {
      step++;
      setStats({
        domains: Math.floor(easeOutQuart(step / maxSteps) * 12450),
        checks: Math.floor(easeOutQuart(step / maxSteps) * 850000),
        reports: Math.floor(easeOutQuart(step / maxSteps) * 45000),
      });
      if (step >= maxSteps) clearInterval(timer);
    }, interval);

    return () => clearInterval(timer);
  }, []);

  const easeOutQuart = (x: number): number => {
    return 1 - Math.pow(1 - x, 4);
  };

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-transparent">

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 md:pt-32 md:pb-32 overflow-hidden min-h-[calc(90vh-80px)] flex items-center">
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-sm font-medium mb-8 shadow-[0_0_20px_rgba(6,182,212,0.2)] backdrop-blur-md"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Enterprise-Grade Security Analysis</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 25, delay: 0.1 }}
            className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 leading-tight"
          >
            Analyze Your Domain <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 dark:from-cyan-400 dark:via-blue-500 dark:to-indigo-500 animate-gradient-x">
              Email Security Instantly
            </span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 25, delay: 0.2 }}
            className="text-lg md:text-2xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto mb-10 font-medium leading-relaxed"
          >
            Analyze SPF, DKIM and DMARC records with enterprise-grade reporting. 
            Protect your brand reputation and ensure email deliverability.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 25, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-2xl mx-auto relative group"
          >
            <div className="absolute inset-0 bg-cyan-500/20 blur-3xl rounded-full transition-opacity opacity-0 group-hover:opacity-100 duration-500" />
            <div className="relative w-full shadow-2xl rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl">
              <Input 
                placeholder="Enter domain (e.g., example.com)" 
                className="w-full h-16 pl-6 pr-12 text-lg focus-visible:ring-cyan-500 border-none bg-transparent placeholder:text-slate-400 font-medium"
              />
            </div>
            <Link to="/analyze" className="w-full sm:w-auto shrink-0 relative z-10">
              <Button size="lg" className="w-full text-lg h-16 px-8 font-semibold shadow-[0_0_30px_rgba(6,182,212,0.4)] bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl transition-all duration-300 hover:scale-105 active:scale-95 border border-white/10">
                Analyze Domain <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 border-y border-slate-200 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
            <div className="p-4">
              <div className="text-4xl font-bold text-slate-900 dark:text-white mb-2">{stats.domains.toLocaleString()}+</div>
              <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">Domains Analyzed</div>
            </div>
            <div className="p-4">
              <div className="text-4xl font-bold text-cyan-600 dark:text-cyan-400 mb-2">{stats.checks.toLocaleString()}+</div>
              <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">Security Checks Performed</div>
            </div>
            <div className="p-4">
              <div className="text-4xl font-bold text-slate-900 dark:text-white mb-2">{stats.reports.toLocaleString()}+</div>
              <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">PDF Reports Generated</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">Comprehensive Analysis Features</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Everything you need to secure your email infrastructure in one beautiful, high-performance dashboard.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[
              { icon: FileText, title: "SPF Record Analysis", desc: "Verify Sender Policy Framework records and detect syntax issues, lookup limits, duplicate records, and weak configurations." },
              { icon: Lock, title: "DKIM Validation", desc: "Validate DomainKeys Identified Mail selectors, public keys, and recommend stronger key lengths." },
              { icon: ShieldCheck, title: "DMARC Policy Analysis", desc: "Analyze enforcement policy, alignment, reporting configuration, and provide best-practice recommendations." },
              { icon: Server, title: "MX Record Detection", desc: "Automatically identify mail servers and verify email routing to top-tier providers." },
              { icon: Activity, title: "DNS Health Scanner", desc: "Check DNS consistency, malformed records, duplicate TXT records, and missing email-related records." },
              { icon: Target, title: "Security Score Engine", desc: "Generate a weighted score based on SPF, DKIM, DMARC, DNS quality, and email security best practices." },
              { icon: MessageSquare, title: "AI Security Advisor", desc: "Explain results in plain English with actionable recommendations powered by Gemini API." },
              { icon: Globe, title: "Domain Intelligence", desc: "Display registrar, WHOIS summary, domain age, expiration date, and hosting provider." },
              { icon: FileBox, title: "PDF Report Generator", desc: "Generate downloadable professional PDF reports for executives and technical teams." },
              { icon: SplitSquareHorizontal, title: "Compare Two Domains", desc: "Compare two domains side-by-side with highlighted differences in their security posture." },
              { icon: Clock, title: "Recent Searches", desc: "Store recent analyses locally with one-click reanalysis for quick checks." },
              { icon: Moon, title: "Dark & Light Mode", desc: "Automatically remembers the user's preferred theme with a beautiful, seamless UI." },
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="p-8 rounded-3xl bg-white/40 dark:bg-white/[0.02] backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(6,182,212,0.15)] transition-all duration-300 relative group overflow-hidden hover:-translate-y-2"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute -inset-[1px] bg-gradient-to-r from-cyan-500/50 to-blue-500/50 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 blur-sm" />
                <div className="w-14 h-14 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 border border-cyan-500/20">
                  <feature.icon className="h-7 w-7 text-cyan-600 dark:text-cyan-400 drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-cyan-500 transition-colors">{feature.title}</h3>
                <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed font-medium">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Timeline */}
      <section className="py-24 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">How It Works</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Our analysis engine performs a complex sequence of checks in seconds.
            </p>
          </div>

          <div className="max-w-4xl mx-auto relative">
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-cyan-500/0 via-cyan-500/50 to-cyan-500/0 md:-translate-x-1/2" />
            
            {[
              { title: "Enter Domain", desc: "Submit the target domain to the analyzer." },
              { title: "Validate Domain", desc: "Check domain formatting and structure." },
              { title: "Query DNS Records", desc: "Fetch live TXT, MX, and A records from global servers." },
              { title: "Analyze SPF", desc: "Parse SPF, check lookups, syntax, and security posture." },
              { title: "Analyze DKIM", desc: "Fetch specific selectors and validate RSA key strength." },
              { title: "Analyze DMARC", desc: "Parse policy alignment and reporting endpoints." },
              { title: "Calculate Security Score", desc: "Apply weighted algorithms based on global best practices." },
              { title: "Generate AI Recommendations", desc: "Gemini analyzes the full context to provide tailored advice." },
              { title: "Display Dashboard", desc: "Render the beautiful, actionable UI." },
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className={`flex flex-col md:flex-row items-start md:items-center justify-between mb-8 relative ${i % 2 === 0 ? 'md:flex-row-reverse' : ''}`}
              >
                <div className="hidden md:block w-5/12" />
                
                <div className="absolute left-4 md:left-1/2 w-8 h-8 rounded-full bg-white dark:bg-slate-900 border-4 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.5)] md:-translate-x-1/2 z-10 flex items-center justify-center">
                   <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />
                </div>
                
                <div className="w-full md:w-5/12 pl-12 md:pl-0">
                  <div className={`p-6 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm ${i % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                    <span className="text-cyan-600 dark:text-cyan-400 font-mono text-sm font-bold mb-2 block">Step {i + 1}</span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{step.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{step.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us & Comparisons */}
      <section className="py-24 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">Why Choose MailShield AI?</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Built for modern security teams who need deep insights without the clutter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-white/40 dark:bg-white/[0.02] backdrop-blur-2xl border border-white/20 dark:border-white/10 p-8 rounded-3xl relative overflow-hidden shadow-lg"
            >
               <h3 className="text-2xl font-bold text-slate-500 mb-6 flex items-center gap-2"><XCircle className="w-6 h-6 text-red-500" /> Traditional Scanners</h3>
               <ul className="space-y-4 text-slate-500 dark:text-slate-400 font-medium">
                 <li className="flex items-start gap-3"><XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" /> Static, rule-based alerts with no context.</li>
                 <li className="flex items-start gap-3"><XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" /> Outdated UI from 2010.</li>
                 <li className="flex items-start gap-3"><XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" /> Complex jargon confusing to executives.</li>
                 <li className="flex items-start gap-3"><XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" /> No comparative analysis tools.</li>
               </ul>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 backdrop-blur-2xl border border-cyan-500/30 p-8 rounded-3xl relative overflow-hidden shadow-[0_0_30px_rgba(6,182,212,0.15)] group"
            >
               <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 group-hover:opacity-20 transition-all duration-700">
                 <ShieldCheck className="w-32 h-32 text-cyan-500" />
               </div>
               <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
               <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2 relative z-10"><CheckCircle2 className="w-6 h-6 text-cyan-500 drop-shadow-[0_0_10px_rgba(6,182,212,0.8)]" /> MailShield AI</h3>
               <ul className="space-y-4 text-slate-700 dark:text-slate-300 relative z-10 font-medium">
                 <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" /> Dynamic AI-powered explanations.</li>
                 <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" /> Beautiful, hardware-accelerated UI.</li>
                 <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" /> Executive-ready PDF reporting.</li>
                 <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" /> Side-by-side comparative analysis.</li>
               </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-slate-100 dark:bg-slate-800/20 border-y border-slate-200 dark:border-slate-800 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">Trusted by Security Professionals</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm italic">(Demonstration Content)</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              { name: "Sarah Jenkins", role: "CISO at TechFlow", text: "MailShield AI caught a nested SPF issue that our legacy scanner missed for months. The AI recommendations are incredibly precise." },
              { name: "David Chen", role: "IT Director", text: "The executive PDF reports have saved me hours of explaining DMARC policies to the board. It turns complex DNS into actionable business logic." },
              { name: "Marcus Thorne", role: "Security Engineer", text: "The side-by-side comparison feature is brilliant when migrating domains or auditing acquired companies. Highly recommended." },
            ].map((t, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                <div className="flex text-yellow-400 mb-4">{"★".repeat(5)}</div>
                <p className="text-slate-600 dark:text-slate-300 mb-6 italic">"{t.text}"</p>
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{t.name}</div>
                  <div className="text-sm text-slate-500">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="py-24 relative z-10">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">Product Roadmap</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">We are constantly improving MailShield AI.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { status: "Live", title: "SPF/DKIM/DMARC", color: "bg-green-500/20 text-green-500 border-green-500/30" },
              { status: "Live", title: "AI Integration", color: "bg-green-500/20 text-green-500 border-green-500/30" },
              { status: "Q3 2026", title: "BIMI Validation", color: "bg-cyan-500/20 text-cyan-500 border-cyan-500/30" },
              { status: "Q3 2026", title: "DNSSEC Checks", color: "bg-cyan-500/20 text-cyan-500 border-cyan-500/30" },
              { status: "Q4 2026", title: "MTA-STS Check", color: "bg-blue-500/20 text-blue-500 border-blue-500/30" },
              { status: "Q4 2026", title: "REST API", color: "bg-slate-500/20 text-slate-500 border-slate-500/30" },
              { status: "2027", title: "Webhook Alerts", color: "bg-slate-500/20 text-slate-500 border-slate-500/30" },
              { status: "2027", title: "Team Accounts", color: "bg-slate-500/20 text-slate-500 border-slate-500/30" },
            ].map((item, i) => (
              <div key={i} className={`p-4 rounded-xl border ${item.color} bg-white/5 dark:bg-slate-900/50 backdrop-blur-sm flex flex-col items-center justify-center text-center h-32`}>
                <span className="text-xs font-bold uppercase tracking-widest mb-2 opacity-80">{item.status}</span>
                <span className="font-bold">{item.title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Support */}
      <section className="py-24 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 relative z-10">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">Need Support?</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-10">Have questions about an analysis or need custom API integration? Our engineering team is here to help.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-cyan-600 hover:bg-cyan-500">
              <Mail className="w-5 h-5 mr-2" /> Contact Support
            </Button>
            <Button size="lg" variant="outline">
              <Globe className="w-5 h-5 mr-2" /> View GitHub Docs
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

// Target icon since it wasn't exported in the previous import set
function Target(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

function CheckCircle2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function XCircle(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </svg>
  );
}
