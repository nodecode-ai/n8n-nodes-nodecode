# n8n-nodes-nodecode

Official [n8n](https://n8n.io) community node for **[Nodecode Cyber v1](https://nodecode.ai/cyber)** (`nodecode-cyber-v1`), an abliterated DeepSeek V4.1 Flash 1214 API with 1M tokens of context and memory-only zero data retention, operated by Foresight Labs (Netherlands, KvK 97182214).

- **Product & Pricing:** [nodecode.ai/cyber](https://nodecode.ai/cyber) · [nodecode.ai/pricing](https://nodecode.ai/pricing)
- **Zero Data Retention Spec:** [nodecode.ai/zero-data-retention](https://nodecode.ai/zero-data-retention)
- **Paired Benchmarks:** [nodecode.ai/research/cyber-v1-benchmarks](https://nodecode.ai/research/cyber-v1-benchmarks)
- **API Documentation:** [nodecode.ai/docs/cyber](https://nodecode.ai/docs/cyber)

## Installation

In your n8n instance:

1. Go to **Settings -> Community Nodes**.
2. Select **Install** and enter `n8n-nodes-nodecode`.

## Authentication

Create a **Nodecode API** credential:

| Field | Value |
|---|---|
| API Key | Your `sk-nc-...` key from [nodecode.ai/account/keys](https://nodecode.ai/account/keys). It is sent as a Bearer token. |
| Base URL | `https://api.nodecode.ai/v1` (default) |

n8n tests the credential with `GET /models`.

## Operations

### Chat Completion

Sends a prompt to `POST /chat/completions`. The node can also be used as a tool by the n8n AI Agent.

| Parameter | Required | Description |
|---|---|---|
| Model | Yes | Model ID. Default: `nodecode-cyber-v1`. |
| Prompt | Yes | The user message. |
| Options: System Prompt | No | Instruction placed before the prompt. |
| Options: Temperature | No | Sampling temperature, 0 to 2. |
| Options: Max Tokens | No | Longest completion allowed, 1 to 131072 tokens, reasoning included. |

An option is sent only when you add it.

| Output field | Description |
|---|---|
| `content` | The answer. |
| `model` | The model that answered. |
| `usage` | Token counts, including cached and reasoning tokens. |
| `finish_reason` | `stop`, or `length` when Max Tokens cut the answer short. |
| `raw` | The full API response. |

### List Models

Returns the response of `GET /models`: each model's ID, name, context length and output limit.

## Example: explain a log line

1. Add a **Manual Trigger** and connect **Nodecode Cyber v1** to it.
2. Pick your **Nodecode API** credential and the **Chat Completion** operation.
3. Set **Prompt** to:

   ```text
   What does this Nginx log line show? 203.0.113.9 - - [24/Dec/2026:04:11:09 +0000] "GET /../../etc/passwd HTTP/1.1" 400 157
   ```

4. Under **Options**, add **System Prompt**:

   ```text
   You are a SOC analyst. Answer in one short sentence.
   ```

5. Execute the step. Output (`raw` shortened):

   ```json
   {
     "content": "It shows a client at 203.0.113.9 attempting a path-traversal request for `/etc/passwd`, which Nginx answered with HTTP 400.",
     "model": "nodecode-cyber-v1",
     "usage": {
       "prompt_tokens": 96,
       "total_tokens": 172,
       "completion_tokens": 76,
       "prompt_tokens_details": { "cached_tokens": 0, "created_cache_tokens": 0 },
       "completion_tokens_details": { "reasoning_tokens": 39 }
     },
     "finish_reason": "stop",
     "raw": { "object": "chat.completion", "choices": ["..."] }
   }
   ```

The next node can read the answer with `{{ $json.content }}`.

## License

MIT - Foresight Labs.
