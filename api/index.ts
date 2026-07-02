import express from "express";
import { GoogleGenAI } from "@google/genai";
import rateLimit from "express-rate-limit";
import helmet from "helmet";

const app = express();

app.set("trust proxy", 1);

// Security headers
app.use(helmet({
  contentSecurityPolicy: false,
}));

app.use(express.json());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests from this IP, please try again after 15 minutes" },
  standardHeaders: true,
  legacyHeaders: false,
  validate: {
    trustProxy: false,
    xForwardedForHeader: false,
  },
});

app.use("/api/", apiLimiter);

async function resolveDnsSafely(type: "TXT" | "MX" | "A", domain: string) {
  try {
    const typeMap = { A: 1, MX: 15, TXT: 16 };
    const typeNumber = typeMap[type];
    const url = `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${typeNumber}`;
    
    const response = await fetch(url);
    if (!response.ok) return null;
    
    const data = await response.json();
    if (!data.Answer) return null;

    if (type === "TXT") {
      return data.Answer.map((ans: any) => {
        let text = ans.data;
        if (text.startsWith('"') && text.endsWith('"')) {
          text = text.slice(1, -1);
        }
        return [text];
      });
    } else if (type === "MX") {
      return data.Answer.map((ans: any) => {
        const parts = ans.data.split(" ");
        return { priority: parseInt(parts[0], 10), exchange: parts[1] };
      });
    } else if (type === "A") {
      return data.Answer.map((ans: any) => ans.data);
    }
  } catch (err: any) {
    return null;
  }
}

function countSpfLookups(spfRecord: string): number {
  const mechanisms = spfRecord.split(" ");
  let lookups = 0;
  for (const mech of mechanisms) {
    if (
      mech.startsWith("include:") ||
      mech.startsWith("a") ||
      mech.startsWith("mx") ||
      mech.startsWith("ptr") ||
      mech.startsWith("exists:") ||
      mech.startsWith("redirect=")
    ) {
      lookups++;
    }
  }
  return lookups;
}

function detectEmailProvider(mxRecords: any[]): string {
  if (!mxRecords || mxRecords.length === 0) return "Unknown / No MX Records";
  const exchanges = mxRecords.map(mx => mx.exchange.toLowerCase());
  
  if (exchanges.some(ex => ex.includes("google.com"))) return "Google Workspace";
  if (exchanges.some(ex => ex.includes("outlook.com") || ex.includes("protection.outlook.com"))) return "Microsoft 365";
  if (exchanges.some(ex => ex.includes("zoho.com") || ex.includes("zohomail.com"))) return "Zoho";
  if (exchanges.some(ex => ex.includes("protonmail.ch"))) return "Proton Mail";
  if (exchanges.some(ex => ex.includes("fastmail.com") || ex.includes("messagingengine.com"))) return "Fastmail";
  if (exchanges.some(ex => ex.includes("pphosted.com"))) return "Proofpoint";
  if (exchanges.some(ex => ex.includes("mimecast.com"))) return "Mimecast";
  if (exchanges.some(ex => ex.includes("iphmx.com") || ex.includes("cisco.com"))) return "Cisco Secure Email";
  
  return "Self Hosted / Other";
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/analyze", async (req, res) => {
  try {
    const domain = req.query.domain as string;
    const selector = (req.query.selector as string) || "default";

    if (!domain) {
      return res.status(400).json({ error: "Domain is required" });
    }

    const cleanDomain = domain.trim().toLowerCase();
    const cleanSelector = selector.trim().toLowerCase();

    if (cleanDomain.length > 255 || !/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(cleanDomain)) {
      return res.status(400).json({ error: "Invalid domain format" });
    }

    const [txtRecords, dmarcRecords, dkimRecords, mxRecords, aRecords, bimiRecords, mtaStsRecords, tlsRptRecords] = await Promise.all([
      resolveDnsSafely("TXT", cleanDomain),
      resolveDnsSafely("TXT", `_dmarc.${cleanDomain}`),
      resolveDnsSafely("TXT", `${cleanSelector}._domainkey.${cleanDomain}`),
      resolveDnsSafely("MX", cleanDomain),
      resolveDnsSafely("A", cleanDomain),
      resolveDnsSafely("TXT", `default._bimi.${cleanDomain}`),
      resolveDnsSafely("TXT", `_mta-sts.${cleanDomain}`),
      resolveDnsSafely("TXT", `_smtp._tls.${cleanDomain}`),
    ]);

    const records: any[] = [];
    const recommendations: any[] = [];
    const rawDns: any[] = [];
    
    let scores = {
      spf: 0,
      dmarc: 0,
      dkim: 0,
      dnsQuality: 0,
      bestPractices: 0
    };

    // --- SPF Analysis (Max 25) ---
    let spfRecord = "";
    let spfDuplicateCount = 0;
    if (txtRecords) {
      txtRecords.forEach((recordChunks: string[]) => {
        const record = recordChunks.join("");
        rawDns.push({ type: "TXT", value: record });
        if (record.startsWith("v=spf1")) {
          spfRecord = record;
          spfDuplicateCount++;
        }
      });
    }

    if (spfRecord && spfDuplicateCount === 1) {
      scores.spf += 10; // Exists and unique
      const lookups = countSpfLookups(spfRecord);
      
      let status = "pass";
      let message = `Valid SPF record found with ${lookups} DNS lookups.`;

      if (lookups <= 10) scores.spf += 5; // Lookups within limit
      
      if (spfRecord.includes("-all")) {
        scores.spf += 10; // Strict fail
      } else if (spfRecord.includes("~all")) {
        scores.spf += 5; // Soft fail
        status = "warning";
        message += " Softfail (~all) policy is used. Consider strict (-all).";
        recommendations.push({ severity: "warning", title: "Weak SPF Policy", description: "SPF ends with ~all. Consider using -all for better security." });
      } else if (spfRecord.includes("?all") || spfRecord.includes("+all")) {
        status = "fail";
        message += " Record allows anyone to send email on your behalf (+all/?all).";
        recommendations.push({ severity: "critical", title: "Overly Permissive SPF", description: "Your SPF record allows anyone to send email on your behalf (+all or ?all)." });
      }

      if (lookups > 10) {
        status = "fail";
        message = `SPF record exceeds 10 DNS lookups (${lookups}). This will cause SPF failures.`;
        scores.spf = Math.max(0, scores.spf - 10);
        recommendations.push({ severity: "critical", title: "Too Many SPF Lookups", description: `Your SPF record requires ${lookups} DNS lookups (limit is 10). Flatten it.` });
      }

      records.push({ id: "spf", type: "SPF", status, value: spfRecord, message });
    } else if (spfDuplicateCount > 1) {
      records.push({ id: "spf", type: "SPF", status: "fail", value: "Multiple Records", message: "Multiple SPF records found. This breaks SPF evaluation." });
      recommendations.push({ severity: "critical", title: "Duplicate SPF Records", description: "You have multiple SPF records. Merge them into a single record." });
    } else {
      records.push({ id: "spf", type: "SPF", status: "fail", value: "Not Found", message: "No SPF record found." });
      recommendations.push({ severity: "critical", title: "Missing SPF Record", description: "Create an SPF record to authorize mail servers for your domain." });
    }

    // --- DMARC Analysis (Max 30) ---
    let dmarcRecord = "";
    if (dmarcRecords) {
      dmarcRecords.forEach((recordChunks: string[]) => {
        const record = recordChunks.join("");
        rawDns.push({ type: "TXT", value: record });
        if (record.startsWith("v=DMARC1")) {
          dmarcRecord = record;
        }
      });
    }

    if (dmarcRecord) {
      scores.dmarc += 10; // Exists
      
      const isNone = dmarcRecord.includes("p=none");
      const isQuarantine = dmarcRecord.includes("p=quarantine");
      const isReject = dmarcRecord.includes("p=reject");
      const hasRua = dmarcRecord.includes("rua=");
      const pctMatch = dmarcRecord.match(/pct=(\d+)/);
      const pct = pctMatch ? parseInt(pctMatch[1], 10) : 100;
      
      if (isReject) {
        scores.dmarc += 15;
      } else if (isQuarantine) {
        scores.dmarc += 10;
        recommendations.push({ severity: "info", title: "DMARC Policy is Quarantine", description: "Your policy is quarantine. Consider moving to reject once you are confident." });
      } else if (isNone) {
        scores.dmarc += 0; // None gives no extra points
        recommendations.push({ severity: "warning", title: "DMARC Policy is None", description: "Update DMARC policy to p=quarantine or p=reject to enforce protection." });
      }
      
      if (hasRua) {
        scores.dmarc += 5;
      } else {
        recommendations.push({ severity: "info", title: "Missing DMARC Reporting", description: "Add a 'rua=' tag to receive aggregate reports." });
      }

      records.push({ id: "dmarc", type: "DMARC", status: isNone ? "warning" : "pass", value: dmarcRecord, message: `DMARC Policy found.` });
    } else {
      records.push({ id: "dmarc", type: "DMARC", status: "fail", value: "Not Found", message: "No DMARC record found." });
      recommendations.push({ severity: "critical", title: "Missing DMARC Record", description: "Configure a DMARC record to protect against domain spoofing." });
    }

    // --- DKIM Analysis (Max 25) ---
    let dkimRecord = "";
    if (dkimRecords) {
      dkimRecords.forEach((recordChunks: string[]) => {
        const record = recordChunks.join("");
        rawDns.push({ type: "TXT", value: record });
        if (record.startsWith("v=DKIM1")) {
          dkimRecord = record;
        }
      });
    }

    if (dkimRecord) {
      scores.dkim += 15; // Exists
      
      const keyMatch = dkimRecord.match(/p=([a-zA-Z0-9+/=]+)/);
      if (keyMatch && keyMatch[1]) {
        // Approximate key length check by base64 string length
        const keyLen = keyMatch[1].length;
        if (keyLen > 350) {
          scores.dkim += 10; // Likely 2048-bit or higher
        } else {
          scores.dkim += 5; // Likely 1024-bit
          recommendations.push({ severity: "warning", title: "Weak DKIM Key", description: "Your DKIM key appears to be 1024-bit. Upgrade to 2048-bit." });
        }
      }
      records.push({ id: "dkim", type: "DKIM", status: "pass", value: dkimRecord, message: `Valid DKIM record found for selector '${selector}'.` });
    } else {
      records.push({ id: "dkim", type: "DKIM", status: "warning", value: "Not Found", message: `No DKIM record found for selector '${selector}'.` });
      recommendations.push({ severity: "warning", title: "Missing DKIM Record", description: "Ensure DKIM is configured. Try providing a different selector if it exists." });
    }

    // --- DNS Quality (Max 10) ---
    if (mxRecords && mxRecords.length > 0) {
      scores.dnsQuality += 5;
      mxRecords.forEach((mx: any) => {
        rawDns.push({ type: "MX", value: `${mx.priority} ${mx.exchange}` });
      });
    } else {
      recommendations.push({ severity: "critical", title: "Missing MX Records", description: "No MX records found. This domain cannot receive email." });
    }

    if (aRecords && aRecords.length > 0) {
      scores.dnsQuality += 5;
      aRecords.forEach((a: string) => {
        rawDns.push({ type: "A", value: a });
      });
    }

    // --- Best Practices (Max 10) ---
    if (mtaStsRecords && mtaStsRecords.length > 0) {
      scores.bestPractices += 4;
      rawDns.push({ type: "TXT", value: mtaStsRecords[0].join("") });
    } else {
      recommendations.push({ severity: "info", title: "Missing MTA-STS", description: "Implement MTA-STS to enforce TLS encryption for incoming emails." });
    }

    if (tlsRptRecords && tlsRptRecords.length > 0) {
      scores.bestPractices += 3;
      rawDns.push({ type: "TXT", value: tlsRptRecords[0].join("") });
    } else {
      recommendations.push({ severity: "info", title: "Missing TLS-RPT", description: "Implement SMTP TLS Reporting (TLS-RPT) to receive diagnostic reports." });
    }

    if (bimiRecords && bimiRecords.length > 0) {
      scores.bestPractices += 3;
      rawDns.push({ type: "TXT", value: bimiRecords[0].join("") });
    } else {
      recommendations.push({ severity: "info", title: "Missing BIMI", description: "Implement BIMI to display your brand logo in supported email clients." });
    }

    const overallScore = scores.spf + scores.dmarc + scores.dkim + scores.dnsQuality + scores.bestPractices;
    
    let grade = "F";
    if (overallScore >= 90) grade = "A";
    else if (overallScore >= 80) grade = "B";
    else if (overallScore >= 70) grade = "C";
    else if (overallScore >= 60) grade = "D";

    const emailProvider = detectEmailProvider(mxRecords || []);

    let aiAdvisor = "";
    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const prompt = `You are a Principal Cybersecurity Engineer and Email Security Specialist. 
Analyze the domain ${cleanDomain} which received a score of ${overallScore}/100.
Scores breakdown: SPF: ${scores.spf}/25, DMARC: ${scores.dmarc}/30, DKIM: ${scores.dkim}/25, DNS Quality: ${scores.dnsQuality}/10, Best Practices: ${scores.bestPractices}/10.
Recommendations discovered: ${JSON.stringify(recommendations.map(r => r.title))}
Email Provider: ${emailProvider}

Write exactly one highly professional paragraph explaining:
1. Why this score was received
2. What the specific weaknesses are
3. What should be improved
4. What risks exist right now if left unfixed

Do not use bullet points. Write a cohesive, executive-level technical summary.`;
        
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
        
        aiAdvisor = response.text || "";
      } catch (error: any) {
        aiAdvisor = "AI analysis is currently unavailable. Please review the recommendations below.";
      }
    } else {
      aiAdvisor = "Configure the GEMINI_API_KEY environment variable to receive AI-powered security insights.";
    }

    res.json({
      domain: cleanDomain,
      overallScore,
      categoryScores: {
        spf: scores.spf,
        dmarc: scores.dmarc,
        dkim: scores.dkim,
        dnsQuality: scores.dnsQuality,
        bestPractices: scores.bestPractices
      },
      provider: emailProvider,
      grade,
      lastChecked: new Date().toISOString(),
      records,
      recommendations,
      rawDns,
      aiAdvisor,
    });
  } catch (error: any) {
    console.error("DNS Analysis Error:", error);
    res.status(500).json({ error: "Failed to analyze domain. The DNS server may be unreachable." });
  }
});

app.post("/api/compare-summary", async (req, res) => {
  try {
    const { domain1, data1, domain2, data2 } = req.body;
    
    if (!domain1 || !domain2 || !data1 || !data2) {
      return res.status(400).json({ error: "Invalid payload" });
    }
    
    if (!process.env.GEMINI_API_KEY) {
      return res.json({ summary: "Configure the GEMINI_API_KEY environment variable to receive AI-powered comparison insights." });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `You are a Principal Cybersecurity Engineer. Compare the email security posture of ${domain1} and ${domain2}.
    
Domain 1 (${domain1}): Score ${data1.overallScore}/100, SPF: ${data1.categoryScores.spf}/25, DMARC: ${data1.categoryScores.dmarc}/30, DKIM: ${data1.categoryScores.dkim}/25.
Provider: ${data1.provider}
Recommendations: ${data1.recommendations.map((r: any) => r.title).join(", ")}

Domain 2 (${domain2}): Score ${data2.overallScore}/100, SPF: ${data2.categoryScores.spf}/25, DMARC: ${data2.categoryScores.dmarc}/30, DKIM: ${data2.categoryScores.dkim}/25.
Provider: ${data2.provider}
Recommendations: ${data2.recommendations.map((r: any) => r.title).join(", ")}

Write exactly one highly professional paragraph explaining the comparison. 
Explain which domain is more secure and WHY (cite specific differences in DMARC, DNSSEC, SPF, or recommendations).
Keep it concise, objective, and executive-level. Do not use bullet points.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });
    
    res.json({ summary: response.text || "Comparison summary unavailable." });
  } catch (error: any) {
    console.error("AI Compare Error:", error);
    res.status(500).json({ error: "Failed to generate comparison summary." });
  }
});

export default app;

