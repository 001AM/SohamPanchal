---
title: Building an LLM Cost Tracker from Scratch
date: 2026-03
kind: article
tags: ai engineering
excerpt: How I built a lightweight system to track token usage, latency, and cost across OpenAI, Anthropic, and Cohere - without relying on third-party observability tools.
---

When you're running LLM calls in production, cost sneaks up on you. A misplaced retry loop or an overly verbose system prompt can blow through your budget overnight. I needed something simple: a way to log every call, tag it by feature, and see where the money was going.

The first version was just a decorator. Wrap any LLM call, capture the input/output tokens, model name, and timestamp. Store it in PostgreSQL. That alone gave me 80% of the value - I could finally answer 'which feature costs the most?'

The tricky part was handling multiple providers. OpenAI returns token counts in the response. Anthropic does too, but the format differs. For models that don't return token counts, I used tiktoken for estimation. The abstraction layer normalizes everything into a common schema: prompt_tokens, completion_tokens, model, provider, cost_usd.

For cost calculation, I built a pricing engine with configurable rates per model. When providers update pricing (which happens often), I just update a config file. Historical costs are calculated at ingestion time and stored, so queries are fast.

The dashboard is a simple React app. Three views: cost over time (line chart), cost by feature (bar chart), and a detailed log table. Nothing fancy - just the information I actually need when debugging a cost spike.

Lessons learned: Start with logging, not alerting. You need to understand your baseline before you can set meaningful thresholds. Also, batch your inserts - individual row inserts for every LLM call will kill your database at scale.
