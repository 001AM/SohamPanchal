---
title: Event-Driven Architecture for Financial Data
date: 2026-02
kind: article
tags: system design
excerpt: Why event-driven patterns are the natural fit for financial data pipelines, and how I designed one that handles market data from multiple Indian brokers.
---

Financial data is inherently event-driven. A trade happens. A price updates. An order fills. Trying to model this with polling and batch jobs feels wrong - and it introduces latency that matters when you're trying to capture market microstructure.

I started with a simple architecture: broker API → collector → database. It worked until it didn't. Market open would spike the load, collectors would fall behind, and by the time data landed in the DB, it was stale. I needed to decouple ingestion from processing.

The redesign introduced an event bus (Redis Streams for simplicity, though Kafka would work at larger scale). Collectors emit raw events. Processors subscribe and handle validation, normalization, and storage independently. If a processor falls behind, events queue up instead of being dropped.

Schema design was critical. Financial time-series data has specific access patterns: you almost always query by symbol + time range. I partitioned PostgreSQL tables by date and added composite indexes. Materialized views handle the common aggregations (OHLCV candles from tick data).

Gap detection runs as a separate consumer. It compares expected data points against received ones and flags anomalies. During market hours, gaps trigger alerts. After hours, a reconciliation job fills gaps from backup sources.

The system now handles data from Zerodha, Upstox, and Angel One. Each broker has its own collector with provider-specific rate limiting. The event schema is broker-agnostic - adapters normalize at the edge. This means adding a new broker is just writing a new collector, not touching the pipeline.
