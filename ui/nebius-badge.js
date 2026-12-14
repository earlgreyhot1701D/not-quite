// Job: Render the live Nebius runtime badge from one real response.

export function nebiusBadge(telemetry) {
  if (!telemetry || typeof telemetry !== 'object') return null;

  const model = typeof telemetry.model === 'string' ? telemetry.model.trim() : '';
  const latencyMs = telemetry.latencyMs;
  const tokensPerSec = telemetry.tokensPerSec;

  if (
    !model ||
    typeof latencyMs !== 'number' ||
    !Number.isFinite(latencyMs) ||
    latencyMs <= 0 ||
    typeof tokensPerSec !== 'number' ||
    !Number.isFinite(tokensPerSec) ||
    tokensPerSec <= 0
  ) {
    return null;
  }

  const text = `Read by Nebius \u00b7 ${model} \u00b7 ${Math.round(latencyMs)} ms \u00b7 ${Math.round(tokensPerSec)} tok/s`;
  const el = document.createElement('div');
  el.className = 'nebius-badge';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-label', text);
  el.textContent = text;
  return el;
}
