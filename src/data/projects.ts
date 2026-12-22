export type Project = { title: string; kind: string; summary: string; question: string; approach: string; stack: string[]; repo?: string };

export const experience = [
  {
    role: "Forward Deployed Engineer",
    company: "Ekalon Solutions",
    dates: "Apr 2026 to present",
    points: [
      "Engineered a risk management system for a SEBI-regulated financial firm: trading risk controls, risk monitoring and market-operations integrations.",
      "Built trading-system backend services in Python and FastAPI with SQL and Redis.",
      "Delivered 10+ production projects for financial and telecom clients across India, Saudi Arabia and Australia.",
      "Architected an AI agent platform for a Saudi Arabian telecom client, with tool execution, guardrails and human approvals.",
    ],
  },
  {
    role: "Junior Full Stack Developer",
    company: "Qode Advisors LLP, a SEBI-registered quantitative PMS",
    dates: "Aug 2025 to Apr 2026",
    points: [
      "Built a strategy backtesting platform with quantitative strategists, over 20 years of Indian market data, with comparison across sectors.",
      "Automated extraction, daily refresh and validation of that data, cutting manual analysis effort by 70%.",
      "Built Python APIs, React PMS dashboards and the myQode investor portal.",
    ],
  },
  {
    role: "Full Stack Developer",
    company: "Altiss Advance Tech",
    dates: "Jul 2023 to Feb 2025",
    points: [
      "Built CRM and affiliate systems for a platform serving 10,000+ customers.",
      "Automated WhatsApp workflows handling 300+ customer queries a day.",
      "Ran production on Docker Swarm, with build and deployment pipelines in GitLab CI/CD.",
    ],
  },
];

export const projects: Project[] = [
  {
    title: "Quant execution lab",
    kind: "C++ and Python",
    summary: "A trading system simulator. Python runs the backtests and risk checks. C++20 runs the order book and a price-time priority matching engine.",
    question: "What happens between a trading idea and a fill?",
    approach: "Runs are deterministic, strategies cannot see the future, and every trade pays its costs. Large orders are sliced by TWAP, VWAP or POV. The engine handles about 1.07 million operations a second on an Apple M4.",
    stack: ["C++20", "Python", "FastAPI", "CMake"],
    repo: "https://github.com/001AM/quant-execution-lab",
  },
  {
    title: "StratLab",
    kind: "PMS and backtesting",
    summary: "An open-source PMS dashboard for backtesting and comparing equity strategies, with six views: NAV curves, ratios, P&L, per-trade P&L, MIS and F&O.",
    question: "How is each strategy and portfolio really performing?",
    approach: "Broker trading data comes in through Zerodha Kite. NAV curves, performance ratios and per-trade results are managed from one interface.",
    stack: ["Zerodha Kite", "portfolio analytics"],
  },
  {
    title: "Stock backtesting engine",
    kind: "Trading systems",
    summary: "Replays historical market data one event at a time and trades a strategy against it.",
    question: "Is the edge real, or did the strategy see the future?",
    approach: "A strategy only sees data that existed at that moment. Transaction costs are included, and every run is reproducible.",
    stack: ["Python", "Pandas", "NumPy", "Plotly", "PostgreSQL"],
    repo: "https://github.com/001AM/BackTesting",
  },
  {
    title: "Broker data pipeline",
    kind: "Financial infrastructure",
    summary: "Pulls market data from brokerage APIs, validates it, cleans it and serves it.",
    question: "How do you trust market data when every source fails differently?",
    approach: "Each source has its own adapter. Jobs are safe to run twice, gaps are detected, and missing data is backfilled.",
    stack: ["Python", "Celery", "PostgreSQL", "Docker", "Redis"],
  },
  {
    title: "LLM observability dashboard",
    kind: "AI infrastructure",
    summary: "One dashboard over Anthropic, OpenAI, Gemini and Mistral, tracing every call.",
    question: "What did each call cost, how long did it take, and how good was the answer?",
    approach: "Langfuse captures prompts, responses, latency and token usage. Traces and sessions make multi-step runs easy to debug, and outputs can be compared across providers.",
    stack: ["Langfuse", "four LLM APIs"],
  },
  {
    title: "WhatsApp CRM and engagement platform",
    kind: "Product engineering",
    summary: "Messaging, browser calling, cloud calling and engagement automation in one system.",
    question: "Can a team reach every customer from one screen?",
    approach: "I owned it from requirements to production support, including the virtual calling and SIP setup.",
    stack: ["WhatsApp Business APIs", "SIP"],
  },
];
