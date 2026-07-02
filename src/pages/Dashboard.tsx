import { motion } from "motion/react";
import React, { useState, useEffect } from "react";
import { Search, Shield, ShieldAlert, ShieldCheck, CheckCircle2, XCircle, AlertCircle, RefreshCw, FileJson, Copy, Printer, Bot, Server, Zap, Globe, History } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import type { DomainAnalysis, SecurityRecord } from "../types";
import { toast } from "sonner";
import { CompareResults } from "../components/CompareResults";

export default function Dashboard() {
  const [domain, setDomain] = useState("");
  const [selector, setSelector] = useState("default");
  
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [domain2, setDomain2] = useState("");
  const [data2, setData2] = useState<DomainAnalysis | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [data, setData] = useState<DomainAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<{domain: string, grade: string, timestamp: string}[]>(() => {
    try {
      const saved = localStorage.getItem("mailshield_recent");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const steps = [
    "Validating Domain",
    "Fetching DNS",
    "Checking SPF",
    "Checking DKIM",
    "Checking DMARC",
    "Calculating Score",
    "Generating Recommendations",
    "Completed"
  ];

  useEffect(() => {
    if (isAnalyzing) {
      setProgressStep(0);
      const interval = setInterval(() => {
        setProgressStep((prev) => (prev < steps.length - 2 ? prev + 1 : prev));
      }, 500);
      return () => clearInterval(interval);
    } else if (data && !error) {
      setProgressStep(steps.length - 1);
    }
  }, [isAnalyzing, data, error]);

  const handleAnalyze = async (e?: React.FormEvent, searchDomain?: string, searchDomain2?: string) => {
    if (e) e.preventDefault();
    const targetDomain = searchDomain || domain;
    if (!targetDomain) return;
    
    setDomain(targetDomain);
    setIsAnalyzing(true);
    setError(null);
    setData(null);
    setData2(null);

    try {
      const promises = [];
      const now = Date.now();
      const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
      
      const getCachedOrFetch = async (domainToAnalyze: string, selectorToUse: string) => {
        const cacheKey = `mailshield_cache_${domainToAnalyze}_${selectorToUse}`;
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (now - parsed.timestamp < CACHE_TTL) {
            return parsed.data;
          }
        }
        
        const res = await fetch(`/api/analyze?domain=${encodeURIComponent(domainToAnalyze)}&selector=${encodeURIComponent(selectorToUse)}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || `Failed to analyze ${domainToAnalyze}`);
        
        localStorage.setItem(cacheKey, JSON.stringify({ data: json, timestamp: now }));
        return json;
      };

      promises.push(getCachedOrFetch(targetDomain, selector));

      const targetDomain2 = searchDomain2 || (isCompareMode ? domain2 : "");
      if (isCompareMode && targetDomain2) {
        promises.push(getCachedOrFetch(targetDomain2, selector));
      }
      
      const results = await Promise.allSettled(promises);
      
      const firstResult = results[0];
      if (firstResult.status === 'fulfilled') {
        setData(firstResult.value);
        
        const newRecent = [
          { domain: firstResult.value.domain, grade: firstResult.value.grade, timestamp: new Date().toISOString() },
          ...recentSearches.filter((s) => s.domain !== firstResult.value.domain)
        ].slice(0, 5);
        setRecentSearches(newRecent);
        localStorage.setItem("mailshield_recent", JSON.stringify(newRecent));
      } else {
        toast.error(`Failed to analyze ${targetDomain}: ${firstResult.reason.message}`);
        if (!isCompareMode) {
          setError(firstResult.reason.message);
        }
      }

      if (results.length > 1) {
        const secondResult = results[1];
        if (secondResult.status === 'fulfilled') {
           setData2(secondResult.value);
        } else {
           toast.error(`Failed to analyze ${targetDomain2}: ${secondResult.reason.message}`);
        }
      }
      
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
      toast.error(err.message || "Failed to analyze domain");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Search Bar Header */}
      <div className="mb-8 p-6 lg:p-8 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 rounded-3xl shadow-sm flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center">
        <div className="flex-1 w-full lg:w-auto">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2 truncate">
            {data?.domain ? (
              <>
                Analysis: {data.domain}
                {data2 && <span className="text-cyan-500"> vs {data2.domain}</span>}
              </>
            ) : isCompareMode ? (
              "Compare Domains"
            ) : (
              "Domain Security Analysis"
            )}
          </h1>
          {data && <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Report generated on {new Date().toLocaleDateString()} • Scan ID: #MS-{Math.floor(Math.random() * 100000)}-X</p>}
        </div>
        <form onSubmit={handleAnalyze} className="flex flex-col gap-4 w-full lg:w-auto shrink-0">
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Input 
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="example.com"
              className="w-full sm:w-64 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md"
              disabled={isAnalyzing}
            />
            {!isCompareMode && (
              <Input 
                value={selector}
                onChange={(e) => setSelector(e.target.value)}
                placeholder="selector"
                className="w-full sm:w-32 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md text-slate-500 placeholder:text-slate-400"
                disabled={isAnalyzing}
                title="DKIM Selector"
              />
            )}
            <div className="flex gap-2 w-full sm:w-auto">
              <Button type="button" variant="outline" onClick={() => setIsCompareMode(!isCompareMode)} className="flex-1 sm:flex-none border-slate-200/50 dark:border-slate-700/50 bg-white/50 dark:bg-slate-800/50">
                {isCompareMode ? "Single" : "Compare"}
              </Button>
              <Button type="submit" disabled={isAnalyzing} className="flex-1 sm:flex-none bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-md">
                {isAnalyzing ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Search className="h-4 w-4 mr-2" />}
                Analyze
              </Button>
            </div>
          </div>
          {isCompareMode && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row gap-3 w-full items-center"
            >
              <div className="hidden sm:flex items-center justify-center">
                <span className="text-slate-400 font-bold text-xs uppercase px-2">VS</span>
              </div>
              <Input 
                value={domain2}
                onChange={(e) => setDomain2(e.target.value)}
                placeholder="second-domain.com"
                className="w-full sm:w-64 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md border-cyan-500/30 focus:border-cyan-500"
                disabled={isAnalyzing}
              />
              <Input 
                value={selector}
                onChange={(e) => setSelector(e.target.value)}
                placeholder="selector"
                className="w-full sm:w-32 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md text-slate-500 placeholder:text-slate-400"
                disabled={isAnalyzing}
                title="DKIM Selector"
              />
            </motion.div>
          )}
        </form>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-red-400 font-bold mb-1">Analysis Failed</h3>
            <p className="text-slate-700 dark:text-slate-300 text-sm mb-3">{error}</p>
            <Button variant="outline" size="sm" onClick={() => handleAnalyze()} className="bg-red-500/10 border-red-500/20 hover:bg-red-500/20 text-red-400">
              <RefreshCw className="h-4 w-4 mr-2" /> Retry Analysis
            </Button>
          </div>
        </div>
      )}

      {!data && !isAnalyzing && !error && (
        isCompareMode ? <CompareEmptyState /> : <DefaultEmptyState />
      )}

      {isAnalyzing && (
        <div className="max-w-4xl mx-auto py-16 px-4">
          {isCompareMode ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <LoadingCard domain={domain} steps={steps} progressStep={progressStep} />
              <LoadingCard domain={domain2} steps={steps} progressStep={progressStep} delay={1} />
            </div>
          ) : (
            <div className="max-w-2xl mx-auto">
              <LoadingCard domain={domain} steps={steps} progressStep={progressStep} />
            </div>
          )}
        </div>
      )}

      {data && !isAnalyzing && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 w-full sm:w-auto">
              <span className="text-slate-400 dark:text-slate-500 text-sm">Report for:</span>
              <span className="text-slate-900 dark:text-white font-bold truncate max-w-[200px] sm:max-w-none">{data.domain}</span>
              {data2 && <span className="text-cyan-400 font-bold sm:ml-2">vs {data2.domain}</span>}
            </div>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 w-full sm:w-auto">
              {isCompareMode && data2 && (
                <>
                  <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => {
                    const temp = domain;
                    setDomain(domain2);
                    setDomain2(temp);
                    handleAnalyze(undefined, domain2, temp);
                  }}>
                    <RefreshCw className="h-4 w-4 mr-2" /> Swap
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => {
                    setIsCompareMode(false);
                    setData2(null);
                    setDomain2("");
                  }}>
                    <XCircle className="h-4 w-4 mr-2" /> Clear Compare
                  </Button>
                </>
              )}
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => {
                const blob = new Blob([JSON.stringify(data2 ? { domain1: data, domain2: data2 } : data, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `mailshield-${data.domain}${data2 ? '-compare' : ''}.json`;
                a.click();
              }}>
                <FileJson className="h-4 w-4 mr-2" /> Export JSON
              </Button>
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => {
                let text = `MailShield Security Report for ${data.domain}\nScore: ${data.overallScore}/100\nGrade: ${data.grade}`;
                if (data2) {
                  text = `MailShield Security Comparison:\n\n${data.domain}\nScore: ${data.overallScore}/100\nGrade: ${data.grade}\n\nVS\n\n${data2.domain}\nScore: ${data2.overallScore}/100\nGrade: ${data2.grade}`;
                }
                navigator.clipboard.writeText(text);
                toast.success("Report summary copied to clipboard!");
              }}>
                <Copy className="h-4 w-4 mr-2" /> Copy Summary
              </Button>
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => window.print()}>
                <Printer className="h-4 w-4 mr-2" /> Print Report
              </Button>
            </div>
          </div>

          {isCompareMode && data2 ? (
            <CompareResults data1={data} data2={data2} />
          ) : (
            <div className="space-y-8">
               {isCompareMode && !data2 && (
                 <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl flex items-start gap-3">
                   <AlertCircle className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
                   <div>
                     <h3 className="text-orange-400 font-bold mb-1">Partial Comparison Failure</h3>
                     <p className="text-slate-700 dark:text-slate-300 text-sm">
                       Analysis for the second domain ({domain2}) failed. Displaying single results for {data.domain}.
                     </p>
                   </div>
                 </div>
               )}
               <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                 <div className="lg:col-span-1">
                   <ScoreCard data={data} />
                 </div>
                 <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
                   {data.records.map((record) => (
                     <RecordStatusCard key={record.id} record={record} />
                   ))}
                 </div>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 <div className="lg:col-span-2 space-y-6">
                   <AIAdvisor data={data} />
                   <RecommendationsList data={data} />
                 </div>
                 <div className="space-y-6">
                   <RawDnsList data={data} />
                   <RecentSearchesList recentSearches={recentSearches} onSelect={(d) => handleAnalyze(undefined, d)} onClear={() => { setRecentSearches([]); localStorage.removeItem("mailshield_recent"); }} />
                 </div>
               </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

const ScoreCard = ({ data, compact = false }: { data: DomainAnalysis, compact?: boolean }) => (
  <div className={`bg-white dark:bg-slate-900 rounded-2xl border ${data.overallScore >= 80 ? 'border-green-500/20' : data.overallScore >= 60 ? 'border-yellow-500/20' : 'border-red-500/20'} p-6 flex flex-col items-center justify-center relative overflow-hidden h-full`}>
    <div className="absolute top-0 right-0 p-4 opacity-10">
      <svg width="120" height="120" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="60" cy="60" r="50" strokeDasharray="4 4"/></svg>
    </div>
    <span className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-widest mb-4">Security Rating</span>
    <div className="relative flex items-center justify-center">
      <svg className={`${compact ? 'w-32 h-32' : 'w-40 h-40'} transform -rotate-90`}>
        <circle cx={compact ? '64' : '80'} cy={compact ? '64' : '80'} r={compact ? '56' : '70'} stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-800" />
        <circle cx={compact ? '64' : '80'} cy={compact ? '64' : '80'} r={compact ? '56' : '70'} stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={compact ? "351" : "440"} strokeDashoffset={(compact ? 351 : 440) - ((compact ? 351 : 440) * data.overallScore) / 100} className={`${data.overallScore >= 80 ? 'text-green-500' : data.overallScore >= 60 ? 'text-yellow-500' : 'text-red-500'} transition-all duration-1000 ease-out`} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`${compact ? 'text-4xl' : 'text-5xl'} font-bold text-slate-900 dark:text-white`}>{data.overallScore}</span>
        <span className="text-slate-400 dark:text-slate-500 text-sm font-medium">/ 100</span>
      </div>
    </div>
    <div className="mt-4 w-full space-y-2 relative z-10">
       {data.categoryScores && (
         <>
          <ScoreBar label="SPF" score={data.categoryScores.spf} max={25} />
          <ScoreBar label="DMARC" score={data.categoryScores.dmarc} max={30} />
          <ScoreBar label="DKIM" score={data.categoryScores.dkim} max={25} />
          <ScoreBar label="DNS" score={data.categoryScores.dnsQuality} max={10} />
          <ScoreBar label="Best Practices" score={data.categoryScores.bestPractices} max={10} />
         </>
       )}
    </div>
    {data.provider && (
      <div className="mt-4 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-3 py-1 rounded-full text-xs font-bold border border-slate-200 dark:border-slate-700 relative z-10">
        Provider: {data.provider}
      </div>
    )}
  </div>
);

const ScoreBar = ({ label, score, max }: { label: string, score: number, max: number }) => (
  <div className="flex items-center justify-between text-xs">
    <span className="text-slate-500 dark:text-slate-400 w-24 font-medium">{label}</span>
    <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mx-2 overflow-hidden">
      <div className={`h-full ${score/max >= 0.8 ? 'bg-green-500' : score/max >= 0.5 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${(score/max)*100}%` }}></div>
    </div>
    <span className="text-slate-700 dark:text-slate-300 font-mono w-10 text-right">{score}/{max}</span>
  </div>
);

const DomainColumn = ({ data, isWinner }: { data: DomainAnalysis, isWinner: boolean }) => (
  <div className={`space-y-6 p-6 rounded-3xl border relative ${isWinner ? 'border-cyan-500 bg-cyan-500/5' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50'}`}>
    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
      <h2 className={`text-2xl font-bold ${isWinner ? 'text-cyan-500' : 'text-slate-900 dark:text-white'}`}>{data.domain}</h2>
      {isWinner && <span className="bg-cyan-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1"><Zap className="w-3 h-3"/> Winner</span>}
    </div>
    <ScoreCard data={data} compact />
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {data.records.slice(0, 4).map((record) => (
        <RecordStatusCard key={record.id} record={record} />
      ))}
    </div>
    <RecommendationsList data={data} />
  </div>
);

const RecordStatusCard: React.FC<{ record: SecurityRecord }> = ({ record }) => {
  const isPass = record.status === 'pass';
  const isWarn = record.status === 'warning';
  
  const Icon = isPass ? CheckCircle2 : isWarn ? AlertCircle : XCircle;
  const colorClass = isPass ? "text-green-500" : isWarn ? "text-orange-500" : "text-red-500";
  const bgClass = isPass ? "bg-green-500/20" : isWarn ? "bg-orange-500/20" : "bg-red-500/20";

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 group hover:border-cyan-500/50 transition-all flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <span className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase">{record.type}</span>
        <div className={`w-6 h-6 rounded-full ${bgClass} flex items-center justify-center shrink-0`}>
          <Icon className={`h-3 w-3 ${colorClass}`} />
        </div>
      </div>
      <p className="text-lg font-bold text-slate-900 dark:text-white line-clamp-1 mb-1" title={record.value}>{record.value || "Not found"}</p>
      <p className="text-slate-400 dark:text-slate-500 text-xs flex-1 line-clamp-3">{record.message}</p>
    </div>
  );
}

const AIAdvisor = ({ data }: { data: DomainAnalysis }) => {
  if (!data.aiAdvisor) return null;
  return (
    <div className="bg-gradient-to-r from-indigo-500/10 to-cyan-500/10 border border-indigo-500/20 rounded-2xl p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-5">
        <Bot className="w-32 h-32" />
      </div>
      <div className="flex items-start gap-4 relative z-10">
        <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0">
          <Bot className="h-5 w-5 text-indigo-400" />
        </div>
        <div>
          <h3 className="text-indigo-400 font-bold mb-2 flex items-center gap-2">
            AI Security Advisor
            <span className="bg-indigo-500/20 text-indigo-300 text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">Beta</span>
          </h3>
          <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
            {data.aiAdvisor}
          </p>
        </div>
      </div>
    </div>
  );
};

const RecommendationsList = ({ data }: { data: DomainAnalysis }) => (
  <div className="space-y-4">
    <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
      <ShieldAlert className="h-5 w-5 text-orange-500" /> Recommendations
    </h2>
    <div className="grid gap-4">
      {data.recommendations.map((rec, i) => (
        <Card key={i} className={`border-l-4 ${rec.severity === 'critical' ? 'border-l-red-500' : rec.severity === 'high' ? 'border-l-orange-500' : 'border-l-yellow-500'}`}>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                rec.severity === 'critical' ? 'bg-red-500/20 text-red-400' :
                rec.severity === 'high' ? 'bg-orange-500/20 text-orange-400' :
                'bg-yellow-500/20 text-yellow-400'
              }`}>
                {rec.severity}
              </span>
              <CardTitle className="text-base">{rec.title}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-400 dark:text-slate-500">{rec.description}</p>
          </CardContent>
        </Card>
      ))}
      {data.recommendations.length === 0 && (
         <Card className="border-l-4 border-l-green-500 bg-green-500/5">
          <CardContent className="p-6 text-center">
            <ShieldCheck className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <p className="text-green-400 font-medium text-sm">No critical recommendations. Your domain is well protected.</p>
          </CardContent>
         </Card>
      )}
    </div>
  </div>
);

const RawDnsList = ({ data }: { data: DomainAnalysis }) => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Server className="h-4 w-4 text-cyan-500" /> DNS Raw Records
      </h3>
    </div>
    <div className="overflow-x-auto bg-slate-50 dark:bg-slate-950/50">
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="text-[11px] text-slate-400 dark:text-slate-500 border-b border-slate-200 dark:border-slate-800 uppercase">
          <tr>
            <th className="px-6 py-3 font-medium">Type</th>
            <th className="px-6 py-3 font-medium">Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {data.rawDns.map((dns, i) => (
            <tr key={i} className="hover:bg-white dark:bg-slate-900/50 transition-colors">
              <td className="px-6 py-4 font-mono text-cyan-400">{dns.type}</td>
              <td className="px-6 py-4 font-mono text-xs max-w-[200px] sm:max-w-[300px] truncate" title={dns.value}>{dns.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const RecentSearchesList = ({ recentSearches, onSelect, onClear }: { recentSearches: any[], onSelect: (d: string) => void, onClear: () => void }) => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Search className="h-4 w-4 text-cyan-500" /> Recent Searches
      </h3>
      {recentSearches.length > 0 && (
        <button 
          onClick={(e) => { e.stopPropagation(); onClear(); }}
          className="text-[10px] text-slate-400 dark:text-slate-500 hover:text-red-400 uppercase tracking-tighter"
        >
          Clear
        </button>
      )}
    </div>
    <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-slate-50 dark:bg-slate-950/50">
      {recentSearches.length === 0 ? (
        <div className="px-6 py-16 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-transparent to-slate-100/50 dark:to-slate-900/50" />
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="relative w-24 h-24 mb-6"
          >
            <div className="absolute inset-0 bg-slate-200/50 dark:bg-slate-800/50 rounded-full blur-xl animate-pulse" />
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-full h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center shadow-lg z-10"
            >
              <History className="h-8 w-8 text-slate-400 dark:text-slate-500" />
            </motion.div>
            
            {/* Decorative orbit dots */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              className="absolute inset-[-20px] rounded-full border border-dashed border-slate-300 dark:border-slate-700"
            >
              <div className="absolute top-0 left-1/2 -ml-1 w-2 h-2 bg-cyan-500 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
              <div className="absolute bottom-4 right-2 w-1.5 h-1.5 bg-blue-500 rounded-full" />
            </motion.div>
          </motion.div>
          
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="relative z-10"
          >
            <h4 className="text-slate-800 dark:text-slate-200 font-bold mb-1">No History Yet</h4>
            <p className="text-slate-500 dark:text-slate-500 text-sm max-w-[200px] mx-auto leading-relaxed">
              Your recent domain scans will securely log here.
            </p>
          </motion.div>
        </div>
      ) : (
        recentSearches.map((recent, i) => (
          <div key={i} className="px-6 py-4 hover:bg-white dark:bg-slate-900/50 transition-colors flex items-center justify-between cursor-pointer" onClick={() => onSelect(recent.domain)}>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{recent.domain}</span>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${recent.grade === 'A' || recent.grade === 'B' ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                <span className="text-xs text-slate-400 dark:text-slate-500 uppercase">{recent.grade}</span>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
);

const DefaultEmptyState = () => (
  <div className="text-center py-20 flex flex-col items-center">
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="relative w-32 h-32 mb-8"
    >
      <div className="absolute inset-0 bg-cyan-500/20 rounded-full blur-2xl" />
      <div className="relative w-full h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center shadow-2xl">
        <Shield className="h-12 w-12 text-cyan-500" />
      </div>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 border-2 border-dashed border-cyan-500/30 rounded-full"
      />
    </motion.div>
    <motion.h2 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.1 }}
      className="text-2xl font-bold text-slate-900 dark:text-white mb-2"
    >
      Ready for Analysis
    </motion.h2>
    <motion.p 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="text-slate-500 dark:text-slate-400 max-w-md mx-auto"
    >
      Enter a domain name above to perform a comprehensive security scan of SPF, DKIM, DMARC, and DNS records.
    </motion.p>
  </div>
);

const CompareEmptyState = () => (
  <div className="text-center py-24 flex flex-col items-center">
    <div className="flex justify-center items-center gap-6 mb-10 relative">
      {/* Background connecting line */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-700 to-transparent z-0" />
      
      <motion.div
        initial={{ x: -30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="relative w-28 h-28 z-10"
      >
        <div className="absolute inset-0 bg-blue-500/20 rounded-2xl blur-xl animate-pulse" />
        <motion.div 
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="relative w-full h-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center shadow-2xl"
        >
          <Globe className="h-10 w-10 text-blue-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
        </motion.div>
      </motion.div>
      
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 20 }}
        className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md px-4 py-2 rounded-full text-slate-700 dark:text-slate-300 z-20 font-bold shadow-lg border border-slate-200 dark:border-slate-700"
      >
        VS
      </motion.div>

      <motion.div
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 20 }}
        className="relative w-28 h-28 z-10"
      >
        <div className="absolute inset-0 bg-cyan-500/20 rounded-2xl blur-xl animate-pulse" style={{ animationDelay: "1s" }} />
        <motion.div 
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="relative w-full h-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center shadow-2xl"
        >
          <Globe className="h-10 w-10 text-cyan-500 drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]" />
        </motion.div>
      </motion.div>
    </div>
    
    <motion.h2 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.4 }}
      className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight"
    >
      Compare Security Posture
    </motion.h2>
    <motion.p 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="text-slate-500 dark:text-slate-400 max-w-md mx-auto text-lg leading-relaxed"
    >
      Enter two domains to analyze and compare their email security configurations side-by-side.
    </motion.p>
  </div>
);

const LoadingCard = ({ domain, steps, progressStep, delay = 0 }: { domain: string, steps: string[], progressStep: number, delay?: number }) => {
  const currentStep = Math.max(0, progressStep - delay);
  
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/40 dark:bg-white/[0.02] backdrop-blur-3xl border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-8 shadow-[0_0_50px_rgba(6,182,212,0.1)] relative overflow-hidden h-full"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5" />
      
      {/* Scanning radar visual */}
      <div className="flex flex-col items-center justify-center mb-8 relative">
        <div className="w-24 h-24 rounded-full border border-cyan-500/30 flex items-center justify-center relative shadow-[0_0_30px_rgba(6,182,212,0.2)] mb-4">
          <div className="absolute inset-0 rounded-full border border-cyan-500/20 animate-ping duration-1000" />
          <div className="w-16 h-16 rounded-full border border-cyan-500/40 flex items-center justify-center relative overflow-hidden bg-slate-900/50">
            <Shield className="w-6 h-6 text-cyan-400 z-10 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0deg,transparent_270deg,rgba(6,182,212,0.5)_360deg)]"
              style={{ originX: 0.5, originY: 0.5 }}
            />
          </div>
        </div>
        <h3 className="font-bold text-slate-900 dark:text-white truncate max-w-[200px] text-center">
          Analyzing {domain || "domain"}...
        </h3>
      </div>

      <div className="space-y-4 relative z-10">
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isPast = index < currentStep;
          
          if (index === steps.length - 1 && !isPast && !isActive) return null;

          return (
            <motion.div 
              key={step} 
              initial={{ opacity: 0, x: -10 }} 
              animate={{ opacity: isActive || isPast ? 1 : 0.3, x: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className={`flex items-center gap-3 ${isActive ? 'scale-[1.02] origin-left' : ''} transition-transform duration-300`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-all duration-500 ${
                isPast ? 'bg-green-500/20 border border-green-500/30 text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.2)]' :
                isActive ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-400 ring-1 ring-cyan-500/30 ring-offset-1 ring-offset-transparent shadow-[0_0_10px_rgba(6,182,212,0.3)]' :
                'bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
              }`}>
                {isPast ? <CheckCircle2 className="h-4 w-4" /> : 
                 isActive ? <RefreshCw className="h-4 w-4 animate-spin" /> : 
                 <span className="text-xs font-bold">{index + 1}</span>}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className={`font-semibold text-sm tracking-tight truncate ${isPast ? 'text-slate-700 dark:text-slate-200' : isActive ? 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400' : 'text-slate-400 dark:text-slate-600'}`}>
                  {step}
                </h4>
                {isActive && (
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
                    className="h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full mt-1"
                  />
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
