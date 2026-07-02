export interface SecurityRecord {
  id: string;
  type: 'SPF' | 'DKIM' | 'DMARC';
  status: 'pass' | 'fail' | 'warning' | 'none';
  value: string;
  message: string;
}

export interface Recommendation {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
}

export interface DomainAnalysis {
  domain: string;
  overallScore: number;
  categoryScores?: {
    spf: number;
    dmarc: number;
    dkim: number;
    dnsQuality: number;
    bestPractices: number;
  };
  provider?: string;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  lastChecked: string;
  records: SecurityRecord[];
  recommendations: Recommendation[];
  rawDns: {
    type: string;
    value: string;
  }[];
  aiAdvisor?: string;
}
