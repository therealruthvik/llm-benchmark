# Llama 3.1 8B — Cross-Platform Inference Benchmark

Side-by-side inference benchmark for **Llama 3.1 8B** across four providers — Groq, Cerebras, Cloudflare Workers AI, and Faceb.ai. All providers run in parallel. Metrics update live as tokens stream in.

## Providers

| Provider | Model | Pricing |
|---|---|---|
| [Groq](https://console.groq.com) | `llama-3.1-8b-instant` | $0.06 / 1M tokens |
| [Cerebras](https://cloud.cerebras.ai) | `llama3.1-8b` | $0.10 / 1M tokens |
| [Cloudflare Workers AI](https://ai.cloudflare.com) | `@cf/meta/llama-3.1-8b-instruct-fast` | Free tier |
| [Faceb.ai](https://faceb.ai) | `meta-llama/llama-3.1-8b-instruct` | Free credits |

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd llm-benchmark
npm install
```

### 2. Configure API keys

```bash
cp .env.example .env
```

Edit `.env` and fill in your keys:

```env
GROQ_API_KEY=gsk_...
CEREBRAS_API_KEY=csk-...
CLOUDFLARE_API_KEY=...
CLOUDFLARE_ACCOUNT_ID=...
FACEB_API_KEY=sk-faceb-...

PORT=3000
```

**Where to get keys:**
- **Groq** → [console.groq.com](https://console.groq.com) → API Keys
- **Cerebras** → [cloud.cerebras.ai](https://cloud.cerebras.ai) → API Keys
- **Cloudflare** → Dashboard right sidebar for Account ID + [AI API token](https://dash.cloudflare.com/profile/api-tokens)
- **Faceb.ai** → [faceb.ai/account/api](https://faceb.ai/account/api/)

You don't need all four keys — any provider without a key is automatically disabled and skipped.

### 3. Run

```bash
npm start
```

Dev mode with auto-reload:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Usage

1. Type a prompt and press **Run** (or **⌘+Enter** / **Ctrl+Enter**)
2. All configured providers run simultaneously
3. Metrics update live as tokens stream in
4. Leaderboard appears when all providers finish, ranked by throughput
5. **copy** button on each panel copies that provider's full output
6. **retry ↺** button appears on failed panels — re-runs just that provider and re-ranks

## Metrics

| Metric | Description |
|---|---|
| **TTFT** | Time to first token (ms) |
| **tok / sec** | Output throughput |
| **E2E** | Total request time (ms) |
| **est. cost** | Estimated cost for this run |
| **tokens** | Output token count (whitespace-split approximation) |
| **TPOT** | Time per output token (ms) |
| **P95** | 95th-percentile inter-token gap (ms) |
| **$/M tok** | Static per-provider output token rate |

## Requirements

- Node.js 18+
- At least one provider API key
