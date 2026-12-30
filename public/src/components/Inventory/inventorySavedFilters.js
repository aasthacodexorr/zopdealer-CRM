// Values of the Filters popup ("draft") and of the filters applied to the list ("store filters").
// Used by InventoryFilterModal.vue (popup) and InventoryList.vue (Filters / Save Filter buttons).
import { EXTRA_GROUPS, groupKeys, emptyGroupValues } from "./inventoryFilterGroups";

// Every value the popup edits. Range filters are sent as <key>_min / <key>_max (or _from / _to).
export const EMPTY_DRAFT = () => ({
  make: [],
  model: [],
  trim: [],
  year_from: null,
  year_to: null,
  vehicle_age_min: null,
  vehicle_age_max: null,
  odometer_min: "",
  odometer_max: "",
  body_type: null,
  transmission: null,
  drivetrain: null,
  fuel_type: null,
  exterior_color: null,
  vehicle_type: null,
  status: [],
  sub_status: [],
  location: [],
  dis_min: "",
  dis_max: "",
  stock_date_from: "",
  stock_date_to: "",
  purchase_date_from: "",
  purchase_date_to: "",
  internal_tags: [],
  vehicle_tags: [],
  inventory_type: [],
  // Pricing / Readiness / Ownership / Marketing / Leads (inventoryFilterGroups.js)
  ...emptyGroupValues(),
});

// Store keys filled straight from the draft (same name)
export const PLAIN_KEYS = [
  "make", "model", "trim", "vehicle_age_min", "vehicle_age_max", "odometer_min", "odometer_max",
  "body_type", "transmission", "drivetrain", "fuel_type", "exterior_color", "vehicle_type",
  "status", "sub_status", "location", "dis_min", "dis_max",
  "stock_date_from", "stock_date_to", "purchase_date_from", "purchase_date_to",
  "internal_tags", "vehicle_tags", "inventory_type",
  ...EXTRA_GROUPS.flatMap(groupKeys),
];

export const hasValue = (v) => (Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined && v !== "");

// Only the filled values of a draft (what a saved filter stores)
export function compactDraft(draft) {
  const out = {};
  Object.keys(draft).forEach((key) => {
    const v = draft[key];
    if (hasValue(v)) out[key] = Array.isArray(v) ? [...v] : v;
  });
  return out;
}

// Same filters? (order of keys / number vs text does not matter)
export function sameFilters(a, b) {
  const norm = (obj) =>
    JSON.stringify(
      Object.keys(obj || {})
        .sort()
        .map((key) => [key, Array.isArray(obj[key]) ? obj[key].map(String).sort() : String(obj[key])])
    );
  return norm(a) === norm(b);
}

// Filters applied to the list -> popup values
export function draftFromFilters(filters) {
  const f = filters || {};
  const draft = EMPTY_DRAFT();
  PLAIN_KEYS.forEach((key) => {
    const v = f[key];
    if (v === undefined || v === null || v === "") return;
    if (Array.isArray(draft[key])) {
      draft[key] = Array.isArray(v) ? [...v] : [v];
    } else {
      draft[key] = Array.isArray(v) ? v[0] : v;
    }
  });
  // Year is stored as one year or a list of years
  const year = f.year;
  if (Array.isArray(year) && year.length) {
    const sorted = year.map(Number).sort((a, b) => a - b);
    draft.year_from = String(sorted[0]);
    draft.year_to = String(sorted[sorted.length - 1]);
  } else if (year) {
    draft.year_from = String(year);
    draft.year_to = String(year);
  }
  return draft;
}

// Year range -> the list of years in between (the API filters by zm_year[])
export function yearsInRange(draft, years) {
  const from = draft.year_from ? Number(draft.year_from) : null;
  const to = draft.year_to ? Number(draft.year_to) : null;
  if (from === null && to === null) return "";
  const low = from !== null ? from : -Infinity;
  const high = to !== null ? to : Infinity;
  const min = Math.min(low, high);
  const max = Math.max(low, high);
  const list = years.filter((y) => Number(y) >= min && Number(y) <= max).sort((a, b) => Number(a) - Number(b));
  if (list.length === 1) return list[0];
  return list.length > 1 ? list : "";
}

// Popup values -> filters for the list
export function filtersFromDraft(draft, years) {
  const values = { year: yearsInRange(draft, years) };
  PLAIN_KEYS.forEach((key) => {
    const v = draft[key];
    if (Array.isArray(v)) values[key] = v.length ? [...v] : "";
    else values[key] = v === null || v === undefined ? "" : String(v);
  });
  return values;
}

// The saved filter that gives exactly these popup values (null = these filters are not saved yet)
export function findSavedFilter(savedFilters, draft, years) {
  const applied = (d) => compactDraft(draftFromFilters(filtersFromDraft(d, years)));
  const current = applied(draft);
  if (!Object.keys(current).length) return null;
  return (savedFilters || []).find((item) => sameFilters(applied({ ...EMPTY_DRAFT(), ...item.filters }), current)) || null;
}
