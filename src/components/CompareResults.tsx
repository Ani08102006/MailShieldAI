import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { DomainAnalysis } from "../types";
import { Shield, CheckCircle2, XCircle, AlertCircle, TrendingUp, TrendingDown, Minus, Trophy, Bot, Info, BarChart2, PieChart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";

interface CompareResultsProps {
  data1: DomainAnalysis;
  data2: DomainAnalysis;
}

export function CompareResults({ data1, data2 }: CompareResultsProps) {
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  useEffect(() => {
    async function fetchSummary() {
      setIsLoadingSummary(true);
      try {
        const cacheKey = `mailshield_ai_compare_${data1.domain}_${data2.domain}`;
        const cached = localStorage.getItem(cacheKey);
        const now = Date.now();
        if (cached) {
          const parsed = JSON.parse(cached);
          if (now - parsed.timestamp < 5 * 60 * 1000) {
            setAiSummary(parsed.summary);
            setIsLoadingSummary(false);
            return;
          }
        }

        const res = await fetch("/api/compare-summary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            domain1: data1.domain,
            data1,
            domain2: data2.domain,
            data2
          })
        });
        const data = await res.json();
        if (data.summary) {
          setAiSummary(data.summary);
          localStorage.setItem(cacheKey, JSON.stringify({ summary: data.summary, timestamp: now }));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoadingSummary(false);
      }
    }
    fetchSummary();
  }, [data1, data2]);

  const winner = 
    data1.overallScore > data2.overallScore ? data1 : 
    data2.overallScore > data1.overallScore ? data2 : null;

  const renderComparisonValue = (val1: any, val2: any, type: 'score' | 'string' | 'status') => {
    let diff = 0;
    if (type === 'score') {
      diff = val1 - val2;
    }
    
    // Determine winner purely visually
    const v1IsBetter = (type === 'score' && val1 > val2);
    const v2IsBetter = (type === 'score' && val2 > val1);
    
    return {
      v1Class: v1IsBetter ? "text-green-500 font-bold" : v2IsBetter ? "text-red-500" : "text-slate-700 dark:text-slate-300",
      v2Class: v2IsBetter ? "text-green-500 font-bold" : v1IsBetter ? "text-red-500" : "text-slate-700 dark:text-slate-300",
      v1Icon: v1IsBetter ? <TrendingUp className="w-3 h-3 ml-1 inline text-green-500"/> : v2IsBetter ? <TrendingDown className="w-3 h-3 ml-1 inline text-red-500"/> : <Minus className="w-3 h-3 ml-1 inline text-slate-400"/>,
      v2Icon: v2IsBetter ? <TrendingUp className="w-3 h-3 ml-1 inline text-green-500"/> : v1IsBetter ? <TrendingDown className="w-3 h-3 ml-1 inline text-red-500"/> : <Minus className="w-3 h-3 ml-1 inline text-slate-400"/>
    }
  };

  const getStatusInfo = (data: DomainAnalysis, recordType: string) => {
    const record = data.records.find(r => r.type === recordType);
    if (!record) return { status: "missing", value: "Not Found", message: "" };
    return { status: record.status, value: record.value, message: record.message };
  };

  const d1Spf = getStatusInfo(data1, "SPF");
  const d2Spf = getStatusInfo(data2, "SPF");
  
  const d1Dkim = getStatusInfo(data1, "DKIM");
  const d2Dkim = getStatusInfo(data2, "DKIM");
  
  const d1Dmarc = getStatusInfo(data1, "DMARC");
  const d2Dmarc = getStatusInfo(data2, "DMARC");

  const StatusIcon = ({ status }: { status: string }) => {
    if (status === 'pass') return <CheckCircle2 className="w-4 h-4 text-green-500 inline" />;
    if (status === 'warning') return <AlertCircle className="w-4 h-4 text-orange-500 inline" />;
    return <XCircle className="w-4 h-4 text-red-500 inline" />;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Executive Summary & Winner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 border border-indigo-500/20 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5">
            <Bot className="w-40 h-40" />
          </div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-indigo-400 flex items-center gap-2 mb-4">
              <Bot className="w-6 h-6" /> AI Comparison Summary
            </h3>
            {isLoadingSummary ? (
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-indigo-500/20 rounded w-full"></div>
                <div className="h-4 bg-indigo-500/20 rounded w-5/6"></div>
                <div className="h-4 bg-indigo-500/20 rounded w-4/6"></div>
              </div>
            ) : (
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-lg">
                {aiSummary}
              </p>
            )}
          </div>
        </div>

        <div className={`rounded-2xl border p-8 flex flex-col items-center justify-center text-center relative overflow-hidden ${
          winner ? 'border-yellow-500/30 bg-yellow-500/5' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
        }`}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(234,179,8,0.1),transparent)]" />
          <Trophy className={`w-16 h-16 mb-4 ${winner ? 'text-yellow-500' : 'text-slate-400'}`} />
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">Overall Winner</h3>
          {winner ? (
            <>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white truncate max-w-full">{winner.domain}</h2>
              <div className="mt-4 text-sm text-slate-600 dark:text-slate-400 font-medium">
                {winner.overallScore - (winner === data1 ? data2.overallScore : data1.overallScore)} points higher
              </div>
            </>
          ) : (
            <h2 className="text-xl font-bold text-slate-700 dark:text-slate-300 mt-2">Tie - Equal Security</h2>
          )}
        </div>
      </div>

      {/* Side-by-side metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ScoreOverview data={data1} isWinner={winner === data1} />
        <ScoreOverview data={data2} isWinner={winner === data2} />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 overflow-hidden">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
            <PieChart className="w-5 h-5 text-cyan-500" /> Security Posture Radar
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                { subject: 'SPF', A: data1.categoryScores?.spf || 0, B: data2.categoryScores?.spf || 0, fullMark: 25 },
                { subject: 'DKIM', A: data1.categoryScores?.dkim || 0, B: data2.categoryScores?.dkim || 0, fullMark: 25 },
                { subject: 'DMARC', A: data1.categoryScores?.dmarc || 0, B: data2.categoryScores?.dmarc || 0, fullMark: 30 },
                { subject: 'DNS Health', A: data1.categoryScores?.dnsQuality || 0, B: data2.categoryScores?.dnsQuality || 0, fullMark: 10 },
                { subject: 'Best Practices', A: data1.categoryScores?.bestPractices || 0, B: data2.categoryScores?.bestPractices || 0, fullMark: 10 },
              ]}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 'dataMax']} tick={false} axisLine={false} />
                <Radar name={data1.domain} dataKey="A" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.3} />
                <Radar name={data2.domain} dataKey="B" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                <Legend iconType="circle" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 overflow-hidden">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
            <BarChart2 className="w-5 h-5 text-indigo-500" /> Category Breakdown
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                { name: 'SPF', [data1.domain]: data1.categoryScores?.spf || 0, [data2.domain]: data2.categoryScores?.spf || 0 },
                { name: 'DKIM', [data1.domain]: data1.categoryScores?.dkim || 0, [data2.domain]: data2.categoryScores?.dkim || 0 },
                { name: 'DMARC', [data1.domain]: data1.categoryScores?.dmarc || 0, [data2.domain]: data2.categoryScores?.dmarc || 0 },
                { name: 'DNS Health', [data1.domain]: data1.categoryScores?.dnsQuality || 0, [data2.domain]: data2.categoryScores?.dnsQuality || 0 },
                { name: 'Best Practices', [data1.domain]: data1.categoryScores?.bestPractices || 0, [data2.domain]: data2.categoryScores?.bestPractices || 0 },
                ]}
                margin={{ top: 20, right: 30, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc', borderRadius: '8px' }} cursor={{ fill: '#1e293b', opacity: 0.4 }} />
                <Legend iconType="circle" />
                <Bar dataKey={data1.domain} fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey={data2.domain} fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-cyan-500" /> Detailed Comparison Matrix
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap min-w-[600px]">
            <thead className="bg-slate-50 dark:bg-slate-950/50">
              <tr>
                <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 w-1/3">Security Metric</th>
                <th className="px-6 py-4 font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 w-1/3 truncate max-w-[200px]">{data1.domain}</th>
                <th className="px-6 py-4 font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 w-1/3 truncate max-w-[200px]">{data2.domain}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <ComparisonRow label="Overall Security Score" 
                v1={data1.overallScore} v2={data2.overallScore} 
                val1={data1.overallScore + "/100"} val2={data2.overallScore + "/100"} type="score" />
              
              <ComparisonRow label="SPF Status" 
                v1={data1.categoryScores?.spf || 0} v2={data2.categoryScores?.spf || 0} 
                val1={<><StatusIcon status={d1Spf.status} /> <span className="ml-2 capitalize">{d1Spf.status}</span></>} 
                val2={<><StatusIcon status={d2Spf.status} /> <span className="ml-2 capitalize">{d2Spf.status}</span></>} type="status" />
              
              <ComparisonRow label="DKIM Status" 
                v1={data1.categoryScores?.dkim || 0} v2={data2.categoryScores?.dkim || 0} 
                val1={<><StatusIcon status={d1Dkim.status} /> <span className="ml-2 capitalize">{d1Dkim.status}</span></>} 
                val2={<><StatusIcon status={d2Dkim.status} /> <span className="ml-2 capitalize">{d2Dkim.status}</span></>} type="status" />
              
              <ComparisonRow label="DMARC Status" 
                v1={data1.categoryScores?.dmarc || 0} v2={data2.categoryScores?.dmarc || 0} 
                val1={<><StatusIcon status={d1Dmarc.status} /> <span className="ml-2 capitalize">{d1Dmarc.status}</span></>} 
                val2={<><StatusIcon status={d2Dmarc.status} /> <span className="ml-2 capitalize">{d2Dmarc.status}</span></>} type="status" />
              
              <ComparisonRow label="DNS Health" 
                v1={data1.categoryScores?.dnsQuality || 0} v2={data2.categoryScores?.dnsQuality || 0} 
                val1={(data1.categoryScores?.dnsQuality || 0) + "/10"} 
                val2={(data2.categoryScores?.dnsQuality || 0) + "/10"} type="score" />
              
              <ComparisonRow label="Best Practices" 
                v1={data1.categoryScores?.bestPractices || 0} v2={data2.categoryScores?.bestPractices || 0} 
                val1={(data1.categoryScores?.bestPractices || 0) + "/10"} 
                val2={(data2.categoryScores?.bestPractices || 0) + "/10"} type="score" />

              <ComparisonRow label="Mail Provider" 
                v1={0} v2={0} 
                val1={data1.provider || "Unknown"} 
                val2={data2.provider || "Unknown"} type="string" />
                
              <ComparisonRow label="Recommendations Count" 
                v1={data2.recommendations.length} v2={data1.recommendations.length} // Less is better
                val1={data1.recommendations.length.toString()} 
                val2={data2.recommendations.length.toString()} type="score" />
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations Side-by-Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <RecommendationsList data={data1} />
        <RecommendationsList data={data2} />
      </div>

    </div>
  );
}

function ComparisonRow({ label, v1, v2, val1, val2, type }: { label: string, v1: number, v2: number, val1: React.ReactNode, val2: React.ReactNode, type: 'score' | 'string' | 'status' }) {
  const v1IsBetter = type === 'score' && v1 > v2;
  const v2IsBetter = type === 'score' && v2 > v1;
  const isEqual = type === 'score' && v1 === v2;

  return (
    <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
      <td className="px-6 py-4 font-medium text-slate-600 dark:text-slate-400">{label}</td>
      <td className={`px-6 py-4 font-semibold ${type === 'score' ? (v1IsBetter ? 'text-green-500' : v2IsBetter ? 'text-slate-500 dark:text-slate-500' : 'text-slate-700 dark:text-slate-300') : 'text-slate-700 dark:text-slate-300'}`}>
        <div className="flex items-center gap-2">
          {val1}
          {type === 'score' && !isEqual && (v1IsBetter ? <TrendingUp className="w-4 h-4 text-green-500" /> : <TrendingDown className="w-4 h-4 text-red-400" />)}
        </div>
      </td>
      <td className={`px-6 py-4 font-semibold ${type === 'score' ? (v2IsBetter ? 'text-green-500' : v1IsBetter ? 'text-slate-500 dark:text-slate-500' : 'text-slate-700 dark:text-slate-300') : 'text-slate-700 dark:text-slate-300'}`}>
        <div className="flex items-center gap-2">
          {val2}
          {type === 'score' && !isEqual && (v2IsBetter ? <TrendingUp className="w-4 h-4 text-green-500" /> : <TrendingDown className="w-4 h-4 text-red-400" />)}
        </div>
      </td>
    </tr>
  );
}

const ScoreOverview = ({ data, isWinner }: { data: DomainAnalysis, isWinner: boolean }) => (
  <div className={`p-6 rounded-2xl border relative flex flex-col items-center text-center ${isWinner ? 'border-cyan-500/50 bg-cyan-500/5 shadow-[0_0_30px_rgba(6,182,212,0.1)]' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'}`}>
    {isWinner && <div className="absolute top-4 right-4 bg-cyan-500/20 text-cyan-500 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1"><Trophy className="w-3 h-3"/> Winner</div>}
    <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate w-full px-8 mb-6">{data.domain}</h2>
    
    <div className="relative flex items-center justify-center mb-8">
      <svg className="w-32 h-32 transform -rotate-90">
        <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100 dark:text-slate-800" />
        <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="351" strokeDashoffset={351 - (351 * data.overallScore) / 100} className={`${data.overallScore >= 80 ? 'text-green-500' : data.overallScore >= 60 ? 'text-yellow-500' : 'text-red-500'} transition-all duration-1000 ease-out`} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold text-slate-900 dark:text-white">{data.overallScore}</span>
      </div>
    </div>

    <div className="w-full space-y-3">
      {data.categoryScores && (
        <>
          <ScoreBar label="SPF" score={data.categoryScores.spf} max={25} />
          <ScoreBar label="DMARC" score={data.categoryScores.dmarc} max={30} />
          <ScoreBar label="DKIM" score={data.categoryScores.dkim} max={25} />
        </>
      )}
    </div>
  </div>
);

const ScoreBar = ({ label, score, max }: { label: string, score: number, max: number }) => (
  <div className="flex items-center justify-between text-sm">
    <span className="text-slate-500 dark:text-slate-400 w-16 text-left font-medium">{label}</span>
    <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full mx-3 overflow-hidden">
      <div className={`h-full ${score/max >= 0.8 ? 'bg-green-500' : score/max >= 0.5 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${(score/max)*100}%` }}></div>
    </div>
    <span className="text-slate-700 dark:text-slate-300 font-mono w-12 text-right">{score}/{max}</span>
  </div>
);

const RecommendationsList = ({ data }: { data: DomainAnalysis }) => (
  <div className="space-y-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
    <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
      {data.domain} Recommendations
    </h2>
    <div className="grid gap-3">
      {data.recommendations.map((rec, i) => (
        <div key={i} className={`p-4 rounded-xl border-l-4 ${rec.severity === 'critical' ? 'border-l-red-500 bg-red-500/5' : rec.severity === 'high' ? 'border-l-orange-500 bg-orange-500/5' : 'border-l-yellow-500 bg-yellow-500/5'}`}>
          <div className="flex items-start gap-3">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 mt-0.5 ${
              rec.severity === 'critical' ? 'bg-red-500/20 text-red-500' :
              rec.severity === 'high' ? 'bg-orange-500/20 text-orange-500' :
              'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
            }`}>
              {rec.severity}
            </span>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{rec.title}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{rec.description}</p>
            </div>
          </div>
        </div>
      ))}
      {data.recommendations.length === 0 && (
         <div className="p-6 text-center border border-green-500/20 bg-green-500/5 rounded-xl">
          <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
          <p className="text-green-600 dark:text-green-400 font-medium text-sm">No recommendations. Excellent posture.</p>
         </div>
      )}
    </div>
  </div>
);
