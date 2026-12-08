# n8n-nodes-nodecode

Official [n8n](https://n8n.io) community node for **[Nodecode Cyber v1](https://nodecode.ai/cyber)** (`nodecode-cyber-v1`) - native FP8 abliterated DeepSeek V4.1 Flash 1017 with 1M context, `$0.009/M` cached input (`50%` off weekends), and memory-only zero data retention operated by Foresight Labs (Netherlands, KvK 97182214).

- **Product & Pricing:** [nodecode.ai/cyber](https://nodecode.ai/cyber) · [nodecode.ai/pricing](https://nodecode.ai/pricing)
- **Zero Data Retention Spec:** [nodecode.ai/zero-data-retention](https://nodecode.ai/zero-data-retention)
- **Paired Benchmarks:** [nodecode.ai/research/cyber-v1-benchmarks](https://nodecode.ai/research/cyber-v1-benchmarks)
- **API Documentation:** [nodecode.ai/docs/cyber](https://nodecode.ai/docs/cyber)

## Installation

In your n8n instance:

1. Go to **Settings -> Community Nodes**.
2. Select **Install** and enter `n8n-nodes-nodecode`.
3. Create a **Nodecode API** credential with your `sk-nc-...` key from [nodecode.ai/account/keys](https://nodecode.ai/account/keys) (base URL defaults to `https://api.nodecode.ai/v1`).

## Operations

- **Chat Completion (`POST /v1/chat/completions`):** Call `nodecode-cyber-v1` (or any Nodecode model) with optional system prompt, temperature, and max tokens. Marked `usableAsTool: true` for n8n AI Agent workflows.
- **List Models (`GET /v1/models`):** Fetch live served models and current pricing.

## License

MIT - Foresight Labs.
