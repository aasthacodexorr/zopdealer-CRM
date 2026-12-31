// Filter popup: Pricing, Readiness, Ownership, Marketing and Leads tabs.
//
// Every group reads its options from GET /api/website/inventory/filters under its own key,
// as [{ name, value?, count }]: "name" is shown, "value" is sent back (name is sent when there is no value).
// The chosen values go to the list API as zm_<key>[] (ranges as zm_<key>_min / zm_<key>_max,
// dates as zm_<key>_from / zm_<key>_to).
// "fallback" is used only until the backend sends the key.
//
// Types:
//   money   Min / Max amount boxes with a "$" in front
//   number  Min / Max number boxes
//   range   Min / Max dropdowns of the values the API sends (the user can also type an amount)
//   price-presets  buttons that fill the Min / Max of another group (target); value "min-max",
//                  e.g. "-10000" = under 10,000, "50000-" = 50,000 and up. Not sent on its own.
//   date    From / To date boxes
//   checks  checkboxes, more than one can be ticked
//   chips   toggle chips, more than one can be on
//   tiles   boxes with an icon, more than one can be on
//   segment one choice, with "All" first
//   radio   one choice as radio buttons, with allLabel first
//   single-checks  checkboxes where only one can be ticked (click again to clear)
//   select  one choice from a dropdown
//   multi   dropdown, more than one can be chosen
//   presets buttons, one choice, with "Any" first
// Layout: each tab is rows of two columns with a line between them and between rows.
// "row" = row number, "wide" = the full row, "narrow" = a smaller first column in that row.
// A row with three groups gets three columns. "hidden" groups are not drawn on their own
// ("merge" shows another group's options at the end of this one). "info" adds an (i) note to the heading.
// "optionPrefix" goes in front of each option name (e.g. "On " + channel).
// "off" (on a group or an option) hides it, with the reason: the data it needs is not saved yet.
// Remove "off" and add the rule in Tenant/app/Libraries/Inventory/InventoryListFilter.php to bring it back.
// source: "syndication" reads the dealer's active channels (settings API) instead of the filters API.

const opt = (label, value, off) => ({ label, value: value === undefined ? label : String(value), ...(off ? { off } : {}) });
const NO_PRICE_HISTORY = "the date of the last price change is not saved";
const NO_RULE = "when an inspection / reconditioning counts as complete is not decided";
const steps = (from, to, step, unit) => {
  const list = [];
  for (let n = from; n <= to; n += step) list.push(opt(n + unit, n));
  return list;
};

const ALL_GROUPS = [
  // ---------------- Pricing ----------------
  { tab: "pricing", row: 1, key: "price", label: "Retail Price", type: "money", prefix: "$", fallback: [] },
  { tab: "pricing", row: 1, key: "special_price", label: "Special Price", type: "money", prefix: "$", fallback: [] },
  {
    tab: "pricing", row: 2, key: "price_status", label: "Price Status", type: "checks", column: true,
    fallback: [
      opt("Price Reduced", "price_reduced", NO_PRICE_HISTORY),
      opt("Has Special Price", "has_special_price"),
      opt("No Price Change (Last 30 Days)", "no_price_change_30", NO_PRICE_HISTORY),
      opt("Never Adjusted", "price_never_adjusted", NO_PRICE_HISTORY),
    ],
  },
  {
    tab: "pricing", row: 2, key: "missing_price", label: "Missing Information", type: "checks", column: true,
    fallback: [opt("Missing Retail Price", "retail_price"), opt("Missing Purchase Price", "purchase_price")],
  },
  {
    tab: "pricing", row: 2, key: "financing_on", label: "Financing", type: "checks", column: true,
    fallback: [opt("Financing On", 1), opt("Financing Off", 0)],
  },
  {
    tab: "pricing", row: 3, narrow: true, key: "last_price_change", off: NO_PRICE_HISTORY, label: "Last Price Change", type: "select", placeholder: "Any Time",
    fallback: [opt("Last 7 Days", 7), opt("Last 30 Days", 30), opt("Last 90 Days", 90)],
  },
  {
    tab: "pricing", row: 3, wide: true, key: "price_presets", label: "Price Range Presets", type: "price-presets", target: "price",
    fallback: [
      opt("Under $10K", "-10000"),
      opt("$10K – $20K", "10000-20000"),
      opt("$20K – $30K", "20000-30000"),
      opt("$30K – $50K", "30000-50000"),
      opt("$50K+", "50000-"),
    ],
  },

  // ---------------- Readiness ----------------
  {
    tab: "readiness", row: 1, wide: true, key: "frontline_ready", label: "Frontline Readiness", type: "radio", allLabel: "All Vehicles",
    fallback: [opt("Frontline Ready Only", 1), opt("Not Frontline Ready", 0)],
  },
  {
    tab: "readiness", row: 1, key: "progress", off: "the readiness progress is not calculated yet", label: "Readiness Progress", type: "range", suffix: "%",
    minPlaceholder: "Min %", maxPlaceholder: "Max %", fallback: steps(0, 100, 10, "%"),
  },
  {
    tab: "readiness", row: 2, key: "readiness_missing", label: "Missing / Incomplete Items", type: "tiles", wide: true,
    // Icon per value; a value the API adds later gets the default icon
    icons: {
      photos: "bx-image",
      description: "bx-file-blank",
      carfax: "carfax",
      inspection: "bx-clipboard",
      inspection_incomplete: "bx-wrench",
      disclosures: "bx-error",
      reconditioning_incomplete: "bx-paint-roll",
    },
    fallback: [
      opt("Missing Photos", "photos"),
      opt("Missing Description", "description"),
      opt("Missing CARFAX", "carfax"),
      opt("Missing Inspection", "inspection"),
      opt("Inspection Incomplete", "inspection_incomplete", NO_RULE),
      opt("Has Disclosures", "disclosures"),
      opt("Reconditioning Incomplete", "reconditioning_incomplete", NO_RULE),
    ],
  },

  // ---------------- Ownership ----------------
  {
    tab: "ownership", row: 1, key: "payment_status", label: "Payment Status", type: "checks", column: true,
    fallback: [opt("Unpaid", "unpaid"), opt("Partially Paid", "partially_paid", "only paid / not paid is saved"), opt("Paid", "paid")],
  },
  {
    tab: "ownership", row: 1, key: "ownership_status", label: "Ownership (Bill of Sale)", type: "checks", column: true,
    fallback: [opt("Ownership Received", "received"), opt("Missing Ownership", "missing")],
  },
  {
    tab: "ownership", row: 1, key: "title_status", label: "Title Transfer", type: "checks", column: true,
    fallback: [opt("Title Transferred", "transferred"), opt("Transfer Pending", "pending")],
  },
  {
    tab: "ownership", row: 2, key: "purchase_info", label: "Purchase Information", type: "checks", column: true,
    fallback: [
      opt("Missing Purchase Price", "purchase_price"),
      opt("Missing Purchase Date", "purchase_date"),
      opt("Missing Purchase Invoice", "purchase_invoice"),
    ],
  },
  { tab: "ownership", row: 2, key: "purchase_source", label: "Purchase Source", type: "multi", placeholder: "Type a company or seller name", fallback: [] },

  // ---------------- Marketing ----------------
  {
    tab: "marketing", row: 1, key: "visibility", label: "Visibility", type: "segment",
    fallback: [opt("Published", 1), opt("Unpublished", 0)],
  },
  {
    tab: "marketing", row: 1, key: "feature_listing", label: "Featured", type: "single-checks",
    fallback: [opt("Featured Only", 1), opt("Not Featured", 0)],
  },
  // Channels in one row; "Syndication Errors Only" (syndication_status) is shown at the end of the same row
  {
    tab: "marketing", row: 2, key: "syndication", label: "Syndication", type: "checks", grid: true, wide: true,
    source: "syndication", optionPrefix: "On ", merge: "syndication_status", fallback: [],
  },
  {
    tab: "marketing", row: 2, key: "syndication_status", label: "Syndication Status", type: "checks", hidden: true, off: "syndication errors are not saved",
    fallback: [opt("Syndication Errors Only", "errors")],
  },
  {
    tab: "marketing", row: 3, key: "listing_completeness", label: "Listing Completeness", type: "checks", column: true,
    fallback: [
      opt("Missing Photos", "photos"),
      opt("Missing Description", "description"),
      opt("Missing Website Price", "website_price"),
    ],
  },
  {
    tab: "marketing", row: 3, key: "marketing_activity", off: NO_PRICE_HISTORY, label: "Marketing Activity", type: "checks", column: true,
    fallback: [opt("Price Reduced", "price_reduced"), opt("No Price Change (Last 30 Days)", "no_price_change_30")],
  },
  {
    tab: "marketing", row: 3, key: "days_since_update", label: "Days Since Last Update", type: "select", placeholder: "Any Time",
    info: "Vehicles not updated for this many days",
    fallback: [opt("7+ Days", 7), opt("14+ Days", 14), opt("30+ Days", 30), opt("60+ Days", 60), opt("90+ Days", 90)],
  },

  // ---------------- Leads ----------------
  // Left column: Lead Count, Lead Date, Last Lead Received. Right column: Lead Activity, Activity, Days Since Last Lead.
  {
    tab: "leads", row: 1, narrow: true, key: "lead_count", label: "Lead Count", type: "number",
    minPlaceholder: "Min", maxPlaceholder: "Max",
  },
  {
    tab: "leads", row: 1, key: "lead_activity", label: "Lead Activity", type: "checks", inline: true,
    fallback: [opt("No Leads", "none"), opt("Low (1 – 3)", "low"), opt("Average (4 – 9)", "average"), opt("High (10+)", "high")],
  },
  { tab: "leads", row: 2, narrow: true, key: "lead_date", label: "Lead Date", type: "date" },
  {
    tab: "leads", row: 2, key: "deal_activity", label: "Activity", type: "checks", inline: true,
    fallback: [
      opt("Has Appointments", "appointments"),
      opt("Has Test Drive", "test_drive"),
      opt("Has Active Deal", "active_deal"),
      opt("Has Deposit", "deposit"),
    ],
  },
  {
    tab: "leads", row: 3, narrow: true, key: "last_lead", label: "Last Lead Received", type: "select", placeholder: "Any Time",
    fallback: [opt("Last 7 Days", 7), opt("Last 30 Days", 30), opt("Last 90 Days", 90)],
  },
  {
    tab: "leads", row: 3, key: "days_since_last_lead", label: "Days Since Last Lead", type: "presets",
    fallback: [opt("7+ Days", 7), opt("14+ Days", 14), opt("30+ Days", 30), opt("60+ Days", 60), opt("90+ Days", 90)],
  },
];

// The groups and options that work (without the "off" ones)
export const EXTRA_GROUPS = ALL_GROUPS.filter((group) => !group.off).map((group) => ({
  ...group,
  merge: ALL_GROUPS.some((g) => g.key === group.merge && !g.off) ? group.merge : undefined,
  fallback: (group.fallback || []).filter((option) => !option.off),
}));

// True for an option that is switched off, e.g. one kept in an older saved filter
export function isOffOption(key, value) {
  const group = ALL_GROUPS.find((g) => g.key === key);
  return Boolean(group && (group.fallback || []).some((option) => option.off && option.value === String(value)));
}

// Store / draft keys of one group
export function groupKeys(group) {
  if (group.type === "price-presets") return [];
  if (group.type === "range" || group.type === "money" || group.type === "number") return [group.key + "_min", group.key + "_max"];
  if (group.type === "date") return [group.key + "_from", group.key + "_to"];
  return [group.key];
}

// Empty values of every group (lists start as [], the rest as "")
export function emptyGroupValues() {
  const values = {};
  EXTRA_GROUPS.forEach((group) => {
    const isList = group.type === "checks" || group.type === "chips" || group.type === "multi";
    groupKeys(group).forEach((key) => {
      values[key] = isList ? [] : "";
    });
  });
  return values;
}

// Options of a group: from the filters API key, else the active syndication channels, else the fallback
export function groupOptions(group, availableFilters, syndicationList) {
  if (group.source === "syndication") {
    const list = Array.isArray(syndicationList) ? syndicationList : [];
    return list.filter((s) => s && s.slug).map((s) => opt((group.optionPrefix || "") + (s.label || s.slug), s.slug));
  }
  const rows = availableFilters && availableFilters[group.key];
  if (Array.isArray(rows)) {
    const options = rows
      .filter((x) => x && x.name !== null && x.name !== undefined && String(x.name).trim() !== "")
      .map((x) => opt(String(x.name), x.value !== undefined && x.value !== null ? x.value : x.name));
    if (group.type === "range") {
      // Numbers only, lowest first, no repeats
      const seen = new Set();
      return options
        .filter((o) => !isNaN(Number(o.value)) && !seen.has(Number(o.value)) && seen.add(Number(o.value)))
        .sort((a, b) => Number(a.value) - Number(b.value))
        .map((o) => opt(rangeLabel(group, o.value), Number(o.value)));
    }
    return options;
  }
  return group.fallback || [];
}

// "$12,500", "40%", "3"
export function rangeLabel(group, value) {
  const n = Number(value);
  const text = isNaN(n) ? String(value) : n.toLocaleString();
  return (group.prefix || "") + text + (group.suffix || "");
}

// Text for the chip above the list
export function groupChipValue(group, filters, availableFilters, syndicationList) {
  const has = (v) => (Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined && v !== "");
  if (group.type === "price-presets") return "";
  if (["range", "money", "number", "date"].includes(group.type)) {
    const [a, b] = groupKeys(group);
    if (!has(filters[a]) && !has(filters[b])) return "";
    const fmt = (v) => (group.type === "date" ? String(v) : rangeLabel(group, v));
    if (has(filters[a]) && has(filters[b])) return fmt(filters[a]) + " – " + fmt(filters[b]);
    return has(filters[a]) ? "from " + fmt(filters[a]) : "up to " + fmt(filters[b]);
  }
  const value = filters[group.key];
  if (!has(value)) return "";
  const options = groupOptions(group, availableFilters, syndicationList);
  const labelOf = (v) => {
    const found = options.find((o) => o.value === String(v));
    return found ? found.label : String(v);
  };
  return (Array.isArray(value) ? value : [value]).map(labelOf).join(", ");
}

// Rows of a tab: [{ row, narrow, groups }]
export function tabRows(tab) {
  const rows = [];
  EXTRA_GROUPS.filter((g) => g.tab === tab && !g.hidden).forEach((group) => {
    let row = rows.find((r) => r.row === group.row);
    if (!row) {
      row = { row: group.row, narrow: false, groups: [] };
      rows.push(row);
    }
    if (group.narrow && !row.groups.length) row.narrow = true;
    row.groups.push(group);
  });
  return rows.sort((a, b) => a.row - b.row);
}

// Preset value "min-max" -> { min, max } ("" when open-ended)
export function presetRange(value) {
  const [min = "", max = ""] = String(value).split("-");
  return { min: min.trim(), max: max.trim() };
}
