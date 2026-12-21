---
title: Multi-Provider LLM Routing Patterns
date: 2025-10
kind: article
tags: ai engineering
excerpt: Designing a unified interface for OpenAI, Anthropic, and open-source models with intelligent failover and cost optimization.
---

If you're using LLMs in production, you're probably using multiple providers. OpenAI for GPT-4, Anthropic for Claude, maybe a self-hosted model for simple tasks. Each has different APIs, pricing, rate limits, and failure modes. You need an abstraction layer.

The core interface is simple: send(messages, config) → response. The config specifies requirements: max_cost, max_latency, required_capabilities (like vision or function calling). The router picks the best provider based on these constraints.

Routing strategies: cost-optimized routes to the cheapest model that meets capability requirements. Latency-optimized picks the fastest. Quality-optimized uses the best model available. In practice, I use a scoring function that weights all three based on the use case.

Failover is where it gets interesting. Each provider has a circuit breaker. If error rate exceeds a threshold, the circuit opens and traffic shifts to fallbacks. But LLM errors are nuanced - a rate limit (429) is temporary, while an invalid request (400) won't be fixed by retrying with another provider.

The adapter pattern handles API differences. Each provider gets an adapter that translates the unified request format to provider-specific API calls, and normalizes responses back. Adding a new provider means writing one adapter class with three methods: send, stream, and count_tokens.

Cost tracking is built into the routing layer. Every request logs tokens, model, provider, and calculated cost. This feeds back into the router - if a provider's costs spike (they change pricing), the router automatically adjusts. I've saved significant money by catching pricing changes early through this feedback loop.
