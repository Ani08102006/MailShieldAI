# MailShield - Enterprise Email Security Analyzer

MailShield is a professional-grade domain analysis tool that allows users to instantly check the health, configuration, and security of their SPF, DKIM, and DMARC records. Built to enterprise standards, MailShield offers rapid DNS lookup capabilities coupled with actionable AI-powered security insights.

## Features
- **Real-Time DNS Diagnostics:** Instantly resolve and analyze TXT, MX, and A records.
- **DMARC & SPF Parsing:** Intelligent extraction and grade calculation.
- **AI Security Advisor (Beta):** Google Gemini-powered insights summarizing domain risks.
- **Actionable Recommendations:** Clear, severity-rated advice for patching vulnerabilities.
- **Export Capabilities:** Download JSON reports, copy summary text, or print.
- **Dark/Light Mode:** First-class dual-theme support.
- **Production-Ready Security:** Protected by Helmet and Express Rate Limiter.

## Architecture Diagram

```mermaid
graph TD
    Client[Browser UI - React/Vite] -->|GET /api/analyze| Proxy[Nginx/Vercel Edge]
    Proxy --> Server[Express API Server]
    Server -->|Node DNS Module| DNS[Global DNS Registries]
    Server -->|Gemini API| AI[Google Gemini GenAI]
    DNS --> Server
    AI --> Server
    Server -->|JSON Response| Client
```

## Folder Structure

```
├── api/
│   └── index.ts          # Serverless Express API Entry (Vercel)
├── src/
│   ├── components/       # Reusable React components (UI, layout)
│   ├── pages/            # Application routes (Home, Dashboard, NotFound)
│   ├── App.tsx           # React Router setup
│   ├── main.tsx          # React DOM mounting
│   └── index.css         # Tailwind directives and base styles
├── server.ts             # Express Server Setup (Cloud Run / Local)
├── vercel.json           # Vercel deployment configuration
├── package.json          # Dependencies & Scripts
└── tailwind.config.js    # Tailwind themes (if present)
```

## Environment Variables

Copy `.env.example` to `.env` in the root of your project:

```env
# Optional: Used by the AI Security Advisor to generate insights.
# If omitted, the app will continue to function without AI insights.
GEMINI_API_KEY=your_gemini_api_key_here
```

## Installation Guide

### Prerequisites
- Node.js 18+
- npm or yarn

### Setup
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (see above).
4. Start the development server:
   ```bash
   npm run dev
   ```
The app will be available at `http://localhost:3000`.

## Deployment Guide

### Deploying to Vercel
This project is configured out-of-the-box for Vercel. Vercel will automatically detect the Vite build step, while the `vercel.json` file ensures that API routes are correctly mapped to the serverless function in `api/index.ts`.

1. Push your code to a Git repository.
2. Import the project in Vercel.
3. Configure your Environment Variables (`GEMINI_API_KEY`).
4. Click **Deploy**.

### Deploying to Google Cloud Run / Docker
The application uses a full-stack configuration (`npm run build && npm start`) natively supported by Cloud Run. 

1. Ensure the container exposes port 3000.
2. Build the project using `npm run build`.
3. Start the project using `npm start`.

## Security Guidelines
This project uses:
- `express-rate-limit` to prevent DNS reflection abuse.
- `helmet` for securing HTTP headers.
- Input sanitization enforcing valid domain patterns.
