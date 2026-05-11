const express = require('express');
const path = require('path');

require('dotenv').config();

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;

const PROVIDERS = {
  groq: {
    label: 'Groq',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    model: 'llama-3.1-8b-instant',
    key: process.env.GROQ_API_KEY,
  },
  cerebras: {
    label: 'Cerebras',
    url: 'https://api.cerebras.ai/v1/chat/completions',
    model: 'llama3.1-8b',
    key: process.env.CEREBRAS_API_KEY,
  },
  cloudflare: {
    label: 'Cloudflare',
    url: process.env.CLOUDFLARE_ACCOUNT_ID
      ? `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/v1/chat/completions`
      : null,
    model: '@cf/meta/llama-3.1-8b-instruct-fast',
    key: process.env.CLOUDFLARE_API_KEY,
  },
  faceb: {
    label: 'Faceb.ai',
    url: 'https://api.faceb.ai/v1/chat/completions',
    model: 'meta-llama/llama-3.1-8b-instruct',
    key: process.env.FACEB_API_KEY,
  },
};

app.get('/api/config', (req, res) => {
  const providers = {};
  for (const [id, cfg] of Object.entries(PROVIDERS)) {
    providers[id] = { label: cfg.label, ready: !!cfg.key && !!cfg.url, model: cfg.model };
  }
  res.json({ providers });
});

app.post('/api/infer', async (req, res) => {
  const { provider, prompt, max_tokens = 512 } = req.body;
  const cfg = PROVIDERS[provider];
  if (!cfg) return res.status(400).json({ error: 'unknown provider' });
  if (!cfg.key) return res.status(500).json({ error: `${cfg.label} API key not set` });
  if (!cfg.url) return res.status(500).json({ error: `${cfg.label} account ID not set` });
  if (!prompt) return res.status(400).json({ error: 'prompt required' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    const upstream = await fetch(cfg.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.key}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        max_tokens,
        stream: true,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!upstream.ok) {
      let errorMsg;
      try {
        const err = await upstream.json();
        errorMsg = err.error?.message || err.message || err.detail;
      } catch {}
      if (upstream.status === 404) errorMsg = `Model not available on ${cfg.label}`;
      res.write(`data: ${JSON.stringify({ error: errorMsg || upstream.statusText })}\n\n`);
      return res.end();
    }

    const reader = upstream.body.getReader();
    const dec = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(dec.decode(value));
    }
  } catch (e) {
    res.write(`data: ${JSON.stringify({ error: e.message })}\n\n`);
  }
  res.end();
});

app.listen(PORT, () => {
  console.log(`LLM Benchmark running at http://localhost:${PORT}`);
  for (const [id, cfg] of Object.entries(PROVIDERS)) {
    let status = 'ready';
    if (!cfg.key) status = 'MISSING KEY';
    else if (id === 'cloudflare' && !process.env.CLOUDFLARE_ACCOUNT_ID) status = 'MISSING ACCOUNT_ID';
    console.log(`  ${cfg.label.padEnd(12)}: ${status}`);
  }
});
