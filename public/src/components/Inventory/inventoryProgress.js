/**
 * Progress ring data for one vehicle, used by the listing (table + card) and the detail header,
 * so all three always show the same value and colour.
 *
 * Backend keys (list API and show API):
 *   progress        number 0-100
 *   progress_color  ring colour: a hex / rgb() value ("#22c55e") or a name ("green" / "yellow" / "red")
 *
 * No `progress`       -> empty grey ring with "—"
 * No `progress_color` -> neutral blue ring (the colour rule belongs to the backend)
 */

// TEMPORARY, to show the client how the UI looks with real data: when the API does not send the keys,
// show progress 100% (green) and Carfax / Inspection as available, on the listing (table + card)
// and the detail page. Real API values always win. Set to false to show only real data.
export const INVENTORY_SAMPLE_DATA = true;
const SAMPLE_PROGRESS = 100;
const SAMPLE_PROGRESS_COLOR = "green";

const NEUTRAL_COLOR = "#2563eb";
const NAMED_COLORS = {
  green: "#22c55e",
  yellow: "#facc15",
  amber: "#f59e0b",
  orange: "#f97316",
  red: "#ef4444",
  blue: "#2563eb",
  grey: "#94a3b8",
  gray: "#94a3b8",
};

// Ring circumference for r = 18 (viewBox 44)
const CIRCUMFERENCE = 113.1;

function resolveColor(raw) {
  if (raw === null || raw === undefined) return null;
  const text = String(raw).trim();
  if (!text) return null;
  const named = NAMED_COLORS[text.toLowerCase()];
  if (named) return named;
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(text)) return text;
  if (/^(rgb|rgba|hsl|hsla)\(/i.test(text)) return text;
  return null;
}

/**
 * @param {Object} record vehicle from the list or show API
 * @returns {{ value: number|null, color: string|null, dash: string|null }}
 */
export function readProgress(record) {
  const raw = record ? record.progress : null;
  let value = null;
  let color = null;

  if (raw !== null && raw !== undefined && raw !== "") {
    const n = Math.round(Number(raw));
    if (!isNaN(n)) {
      value = Math.min(100, Math.max(0, n));
      color = resolveColor(record.progress_color) || NEUTRAL_COLOR;
    }
  } else if (INVENTORY_SAMPLE_DATA) {
    value = SAMPLE_PROGRESS;
    color = resolveColor(SAMPLE_PROGRESS_COLOR);
  }

  return {
    value,
    color,
    dash: value === null ? null : (value / 100) * CIRCUMFERENCE + " " + CIRCUMFERENCE,
  };
}
