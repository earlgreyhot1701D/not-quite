// Job: Call Nebius chat completions from server-side env with timeout and telemetry.

const TIMEOUT_MS = 15_000;
const FRIENDLY_UNAVAILABLE = 'Receipt reader is unavailable right now. Please enter details manually.';

export class NebiusError extends Error {
  constructor(message, status = 503, code = 'PROVIDER_ERROR') {
    super(message);
    this.name = 'NebiusError';
    this.status = status;
    this.code = code;
  }
}

export async function nebiusChat({
  messages,
  responseFormat,
  maxTokens = 250,
  temperature = 0,
  signal,
}) {
  const apiKey = process.env.NEBIUS_API_KEY?.trim();
  const baseUrl = process.env.NEBIUS_BASE_URL?.trim().replace(/\/+$/, '');
  const model = process.env.NEBIUS_MODEL_ID?.trim();

  if (!apiKey || !baseUrl || !model) {
    throw new NebiusError(FRIENDLY_UNAVAILABLE, 503, 'NOT_CONFIGURED');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const t0 = performance.now();
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        response_format: responseFormat,
        max_tokens: maxTokens,
        temperature,
        chat_template_kwargs: { enable_thinking: false },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      console.error(`nebiusChat upstream HTTP ${res.status}`);
      throw new NebiusError(FRIENDLY_UNAVAILABLE, 503, `UPSTREAM_${res.status}`);
    }

    const data = await res.json();
    const latencyMs = Math.max(1, Math.round(performance.now() - t0));
    const content = data?.choices?.[0]?.message?.content;
    const completionTokens = data?.usage?.completion_tokens;
    const tokensPerSec =
      typeof completionTokens === 'number' && Number.isFinite(completionTokens)
        ? Math.round(completionTokens / (latencyMs / 1000))
        : null;

    return {
      content: typeof content === 'string' ? content : '',
      telemetry: {
        model: typeof data?.model === 'string' && data.model ? data.model : model,
        latencyMs,
        tokensPerSec,
      },
    };
  } catch (err) {
    if (err instanceof NebiusError) throw err;
    const code = err?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR';
    console.error(`nebiusChat failed: ${code}`);
    throw new NebiusError(FRIENDLY_UNAVAILABLE, 503, code);
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}

const OPENAI_TIMEOUT_MS = 25_000;
const FRIENDLY_POLICY_UNAVAILABLE = 'Policy lookup is unavailable right now. Please enter your deadline by hand.';

const POLICY_INSTRUCTIONS =
  'Find the US retail return policy for the given store using web search, including BOTH the regular return window and any active 2026 holiday extended return window. ' +
  'First write one short sentence summarizing the policy with a citation. ' +
  'Then output ONE fenced ```json block with keys: ' +
  'kind ("days" | "endDate" | "notFound"), days (regular window integer 1-365 or null), ' +
  'quote (one short exact verbatim sentence from the policy page containing the regular days, or explaining no time limit, or null), ' +
  'endDate (holiday return end date YYYY-MM-DD or null), windowStart (holiday purchase window start YYYY-MM-DD or null), ' +
  'windowEnd (holiday purchase window end YYYY-MM-DD or null), ' +
  'holidayQuote (one short exact verbatim sentence from the policy page containing the holiday end date, or null). ' +
  'If the store has no fixed return time limit (for example Nordstrom), set kind to "notFound", days to null, and keep quote explaining it. Never invent numbers.';

export class OpenAIError extends Error {
  constructor(message, status = 503, code = 'PROVIDER_ERROR') {
    super(message);
    this.name = 'OpenAIError';
    this.status = status;
    this.code = code;
  }
}

export function parsePolicyJsonBlock(text) {
  if (typeof text !== 'string' || !text.trim()) return null;
  const fenced = text.match(/```json\s*([\s\S]*?)```/i) || text.match(/```\s*(\{[\s\S]*?\})\s*```/);
  const candidate = fenced ? fenced[1] : null;
  if (!candidate) return null;
  try {
    const parsed = JSON.parse(candidate);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function openaiPolicySearch({ store, signal, fetchFn = fetch }) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const model = process.env.OPENAI_MODEL_ID?.trim();

  if (!apiKey || !model) {
    throw new OpenAIError(FRIENDLY_POLICY_UNAVAILABLE, 503, 'NOT_CONFIGURED');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OPENAI_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const res = await fetchFn('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        instructions: POLICY_INSTRUCTIONS,
        input: store,
        tools: [{ type: 'web_search' }],
        max_tool_calls: 2,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      console.error(`openaiPolicySearch upstream HTTP ${res.status}`);
      throw new OpenAIError(FRIENDLY_POLICY_UNAVAILABLE, 503, `UPSTREAM_${res.status}`);
    }

    const data = await res.json();
    let outputText = typeof data?.output_text === 'string' ? data.output_text : '';
    const citations = [];

    for (const item of data?.output || []) {
      if (item?.type !== 'message') continue;
      for (const part of item.content || []) {
        if (part?.type !== 'output_text') continue;
        if (!outputText && typeof part.text === 'string') outputText = part.text;
        for (const ann of part.annotations || []) {
          if (ann?.type === 'url_citation' && typeof ann.url === 'string') {
            citations.push({
              url: ann.url,
              title: typeof ann.title === 'string' ? ann.title : '',
            });
          }
        }
      }
    }

    return {
      data: parsePolicyJsonBlock(outputText),
      citations,
    };
  } catch (err) {
    if (err instanceof OpenAIError) throw err;
    const code = err?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR';
    console.error(`openaiPolicySearch failed: ${code}`);
    throw new OpenAIError(FRIENDLY_POLICY_UNAVAILABLE, 503, code);
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}
