export const config = { runtime: 'edge' };

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: cors()
    });
  }

  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return json({ error: 'ANTHROPIC_API_KEY not set — add it in Vercel → Project → Settings → Environment Variables' }, 500);
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const { text, from, to } = body;
  if (!text || !from || !to) {
    return json({ error: 'Missing text, from, or to fields' }, 400);
  }

  // Same-language passthrough
  if (from === to) {
    return json({ translation: text });
  }

  try {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 512,
        system: `You are a real-time speech translator. Translate the user's spoken text from ${from} to ${to}. Reply with ONLY the translated text — no explanations, no quotes, no extra punctuation. Keep the tone, register, and intent of the original.`,
        messages: [{ role: 'user', content: text }]
      })
    });

    if (!resp.ok) {
      const err = await resp.text();
      return json({ error: 'Anthropic API error', detail: err }, 502);
    }

    const data = await resp.json();
    const translation = data.content?.[0]?.text?.trim() ?? '';
    return json({ translation });
  } catch (err) {
    return json({ error: 'Translation failed', detail: err.message }, 500);
  }
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors() }
  });
}

function cors() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
}
