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
