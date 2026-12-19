# Sokumise Market Intelligence & Agent Utility MCP (`sokumise-souba-market-signals`)

[![MCP Streamable HTTP](https://img.shields.io/badge/MCP-Streamable%20HTTP-blue)](https://sokumise.com/.well-known/mcp-server-card.json)
[![x402 v2](https://img.shields.io/badge/x402-v2%20Base%20%2F%20Solana-emerald)](https://sokumise.com/.well-known/agent-products.json)
[![llms.txt](https://img.shields.io/badge/llms.txt-enabled-zinc)](https://sokumise.com/llms.txt)
[![M8ven Score](https://m8ven.ai/badge/mcp/ps012025-sokumise-mcp-dhsq7w?v=dd0f19db4e152a910cc3ab03173aec01)](https://m8ven.ai/mcp/ps012025-sokumise-mcp-dhsq7w?s=readme)

**Noise-filtered Japanese TCG, Gunpla & Hobby price intelligence and Agent Utility Rail for AI agents.**

Standard searches on Japanese marketplaces (Mercari JP, Yahoo! Auctions) are heavily skewed at the top by empty boxes (`空箱`), loose packs, display-only replicas, and damaged items. **Sokumise (`sokumise.com`)** filters out listing traps to deliver condition-segmented reference prices, Japan Sold Evidence, post–Section 321 US landed-cost estimates, and a 5-tool Agent Utility Rail across **28+ categories**.

---

## Why Use Sokumise MCP?

- **Catalog Coverage (3-Tier Funnel)**: `800+` deep-tracked curated SKUs (selected from `16,180+` observed items across **28 categories**), with `230+` 7-day verified fresh SKUs for ranking feeds.
- **Free Discovery & Preview Out of the Box**: 9 tools work with **zero API key** (`souba_discover`, `souba_search_preview`, `souba_get_freshness`, `souba_telemetry`, `souba_get_balance`, `souba_get_sources`, `souba_sandbox_preview`, plus free preview modes on `souba_get_sku`, `souba_get_price_history`, and `souba_get_japan_sold_evidence`).
- **Tool Profile Switch (`SOKUMISE_TOOL_PROFILE`)**: Exposes all 18 tools by default; set `SOKUMISE_TOOL_PROFILE=market_core` to expose only the 14 hobby-market & offer-preflight tools (excluding the 4 pipeline guard utilities).
- **Japan Sold Evidence & US Landed Cost**: Separates verified completed Japan sales from active asks, with post–Section 321 landed-cost estimates for US collectors.
- **5-Tool Agent Utility Rail (`$0.001/op`)**: Japanese offer normalization (`souba_jp_offer_preflight`), dataset join guard (`souba_data_join_guard`), silent-200 detector (`souba_silent_success_check`), dispersed retry slotter (`souba_retry_slot`), and bilingual JP+EN tool selector (`souba_tool_diet`).
- **Agent-Native Monetization (`x402 v2`)**: Supports Coinbase CDP `x402 v2` prepaid credits on Base (`eip155:8453`) and Solana (`solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp`), plus standard `X-Souba-Api-Key` (`ssk_...`) / `X-Souba-Api-Credit` (`scred_...`) headers.

---

## Repository Contents & Running Locally (STDIO / Docker)

This open-source (MIT) repository includes a runnable local STDIO MCP server (`index.mjs`) and `Dockerfile` that expose all 18 Sokumise MCP tools locally for Claude Desktop, Cursor, or Docker-based MCP inspectors.

### Files
- `index.mjs`: Zero-dependency Node.js (>=20) STDIO JSON-RPC MCP server implementation.
- `Dockerfile`: Alpine container image (`node:22-alpine`) running `index.mjs` over STDIO.
- `package.json`: Package metadata and `sokumise-mcp` binary entry point.
- `server.json`: Official MCP Registry manifest.

### Option 1: Run Locally with Node.js (>=20)
```bash
git clone https://github.com/ps012025/sokumise-mcp.git
cd sokumise-mcp
node index.mjs
```

Test `tools/list` locally:
```bash
printf '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}
' | node index.mjs
```

### Option 2: Run Locally with Docker
```bash
docker build -t sokumise-mcp .
docker run -i --rm sokumise-mcp
```

### Option 3: MCP Client Configuration (Local STDIO)
```json
{
  "mcpServers": {
    "sokumise-mcp": {
      "command": "node",
      "args": ["/path/to/sokumise-mcp/index.mjs"],
      "env": {
        "SOKUMISE_API_KEY": "optional_for_free_preview"
      }
    }
  }
}
```

### Option 4: Hosted Streamable HTTP Endpoint

```json
{
  "mcpServers": {
    "sokumise-souba-market-signals": {
      "url": "https://asia-northeast1-sokumise-souba.cloudfunctions.net/soubaMcpHttp"
    }
  }
}
```

Optional headers for paid full-signal queries:
- `X-Souba-Api-Key: ssk_...`
- `X-Souba-Api-Credit: scred_...`

---

## Included Tools (18 Verified Live Tools)

### 1. Free Discovery, Preview & Sandbox Tools

| Tool Name | Description |
| :--- | :--- |
| `souba_discover` | Free discovery JSON (usage, coverage, x402Gate). No API key required. |
| `souba_search_preview` | Free preview search (`avgYen` + `measuredAt`, `sampleCount`, `confidence`, `priceBasis`, `availablePaidFields`). Includes PR page links for EC/buyback. No key. |
| `souba_get_freshness` | Free observation-date & catalog coverage status (`latestMeasuredDate`, `measuredAgeDays`, `freshWithin7d`, `measuredSkuCount`, `staleOver14d`). |
| `souba_telemetry` | Free live operational telemetry from `machineAgentOpen` (`x402` handshake readiness, honest Firestore settlement counts, Bazaar status, health ping latency, live FX endpoint). |
| `souba_get_balance` | Free read-only quota and `scred_` credit balance inspection for the supplied `X-Souba-Api-Credit` / `X-Souba-Api-Key` headers (consumes 0 credits). |
| `souba_get_sources` | Free data sources compliance registry, freshness SLA thresholds, FX feed link, and exact scoring formulas (`leadingScore` weights, arbitrage cutoffs, post-Section 321 landed cost). |
| `souba_sandbox_preview` | Free deterministic test fixture mirroring full keyed SKU + history schema without spending real USDC or consuming credits. |

### 2. SKU Detail, History & Market Signals (Free Preview / Keyed Full)

| Tool Name | Description |
| :--- | :--- |
| `souba_get_sku` | Fetch a specific SKU by exact ID via `?id=<skuId>`. Preview mode is free (includes `confidence` & `availablePaidFields`); `fields='full'` returns provenance/pricing/`landedCostUs`/history/signals and requires `ssk_`/`scred_` or `x402` payment. |
| `souba_get_price_history` | Time-series price history for an exact SKU ID (`catalog_history_rollover` excluded). Free preview returns latest observed date & freshness SLA; keyed returns full `historySeries` + `7d`/`30d`/`90d` returns & volatility. |
| `souba_get_japan_sold_evidence` | Japan Sold Evidence product (`sokumise.japan_sold_evidence.v1`). Free preview returns eligibility + price; paid full requires `scred_`/`ssk_` or `x402`. Only `VERIFIED_SOLD` + `approved_derived` SKUs are chargeable — others return `not_eligible` without charging. |
| `souba_search_full` | Paid full SKU signals (provenance, pricing, `landedCostUs`, history returns/volatility, high/low/signals/analytics). Requires `ssk_`/`scred_` or returns `payment_required`. |
| `souba_feed` | Paid feeds: `movers` \| `leading` \| `arbitrage` \| `gap` \| `trending`. Requires key/credit. |
| `souba_market_snapshot` | Paid market-wide daily snapshot (top movers, top cross-border arbitrage pairs, category totals, daily FX). Requires `ssk_`/`scred_` or returns `402`. |

### 3. Agent Utility Rail (`$0.001/op`)

| Tool Name | Description |
| :--- | :--- |
| `souba_jp_offer_preflight` | Agent Utility Rail (`$0.001/op`): normalize Japanese product title, pack quantity/tier (BOX/carton/set), price ranges, tax mode, stock status, and GTIN/JAN check digit. |
| `souba_data_join_guard` | Agent Utility Rail (`$0.001/op`): verify cardinality (`1:1`, `1:N`, `N:1`, `N:M`), composite keys, unit synonyms, period, null/orphan keys, and row inflation before joining datasets. |
| `souba_silent_success_check` | Agent Utility Rail (`$0.001/op`): detect HTTP 200 responses that silently ignore constraints or return `not_verifiable` when constraint fields are missing. |
| `souba_retry_slot` | Agent Utility Rail (`$0.001/op`): compute dispersed multi-agent backoff slot (`endpointKey` + `agentId` + `retrySequence` + `requestId`) to prevent 429 thundering herds. |
| `souba_tool_diet` | Agent Utility Rail (`$0.001/op`): bilingual JP+EN MCP tool selector preserving `inputSchema`, `riskLevel`, and context budget. |

---

## Example Prompts for Your Agent

- *"Check the clean Japanese sold median and sample count `n` for Sylveon ex SAR (SV8a) or Shanks SEC Parallel (OP01-120) and compare it with US landed cost."*
- *"レックウザVMAX SA（美品）を国内フリマ4社で売った場合の手残り額を比較し、出品罠の注意点を出して"*

---

## Discovery & Documentation

- **API & MCP Portal**: https://sokumise.com/api
- **US Collector Portal (EN)**: https://sokumise.com/en
- **Pokémon Exact MI (EN)**: https://sokumise.com/en/pokemon
- **One Piece Exact MI (EN)**: https://sokumise.com/en/onepiece
- **MCP Server Card**: https://sokumise.com/.well-known/mcp-server-card.json
- **Agent Products (`x402 v2`)**: https://sokumise.com/.well-known/agent-products.json
- **Machine Onboarding**: https://sokumise.com/.well-known/machine-onboarding.json
- **OpenAPI Spec**: https://sokumise.com/.well-known/openapi.yaml
- **LLM Instructions (`llms.txt`)**: https://sokumise.com/llms.txt
- **Disclaimer**: All prices and indices are informational market observations only — not financial, investment, or flipping advice.
