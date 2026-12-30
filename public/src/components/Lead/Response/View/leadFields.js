/* Extra details of a lead, saved inside its "other_data".
   To add a field to the Overview tab, add a row here: nothing else is needed. */

// Website forms save some details under other names: the first one that has a value is used
const OTHER_NAMES = {
  preferred_contact: ["contact_method", "preferred_contact_method", "preferred_method_of_contact"],
  address_1: ["home_address", "address"],
  lead_comments: ["comments", "comment", "message"],
  driving_licence: ["drivers_license_number"],
  driving_licence_expiry_date: ["drivers_license_expiry_date"],
};

// Older ways the birth date was saved; replaced by "birthdate" when the user changes it
export const OLD_BIRTH_KEYS = ["date_of_birth", "birth_date", "birth_month", "birth_year"];

const CONTACT_ROWS = [
  {
    key: "preferred_contact",
    label: "Preferred Contact",
    type: "segment",
    options: [
      { value: "Phone", icon: "bx-phone-call" },
      { value: "Email", icon: "bx-envelope" },
      { value: "Text", icon: "bx-message-rounded" },
    ],
  },
  { key: "best_time_to_contact_you", label: "Best Time To Contact", type: "select", options: ["Anytime", "Morning", "Afternoon", "Evening"] },
  { key: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Prefer Not To Say / Other"] },
];

const MORE_GROUPS = [
  {
    title: "Personal",
    rows: [
      { key: "birthdate", label: "Birth Date", type: "date" },
      { key: "home_phone", label: "Home Phone", type: "tel" },
      { key: "work_phone", label: "Work Phone", type: "tel" },
      { key: "driving_licence", label: "Driving Licence" },
      { key: "driving_licence_expiry_date", label: "Licence Expiry", type: "date" },
    ],
  },
  {
    title: "Buying Interest",
    rows: [
      { key: "vehicle_type", label: "Vehicle Type", type: "select", options: ["Car", "SUV", "Truck", "Van", "Sedan", "Coupe", "Hatchback", "Unsure"] },
      { key: "credit_rating", label: "Credit Rating", type: "select", options: ["Over 650", "Between 550 And 650", "Rebuilding 550 and Under", "Current Bankruptcy", "Unsure"] },
    ],
  },
  {
    title: "Address",
    rows: [
      { key: "address_1", label: "Address 1", placeholder: "Street address" },
      { key: "address_2", label: "Address 2", placeholder: "Apt, suite, unit" },
      { key: "city", label: "City" },
      { key: "province", label: "Province / State" },
      { key: "postal_code", label: "Postal Code / ZIP" },
      { key: "country", label: "Country" },
    ],
  },
  {
    title: "Comments",
    rows: [{ key: "lead_comments", label: "Lead Comments", type: "textarea", placeholder: "Anything your team should know" }],
  },
];

// The customer's trade-in car, saved as trade_in_year, trade_in_make...
// The second list: names used by the website trade-in forms
const TRADE_FIELDS = {
  vin: ["vin"],
  year: ["year"],
  make: ["make"],
  model: ["model"],
  trim: ["trim"],
  odometer: ["odometer", "mileage"],
  km_miles: ["km_miles"],
  body_type: ["body_type"],
  condition: ["vehicle_condition", "condition"],
  exterior_color: ["exterior_color", "color", "colour"],
  interior_color: ["interior_color"],
  trade_value: ["trade_value"],
  lien_value: ["lien_value", "lien_amount"],
  lien_holder: ["lien_holder"],
};

// Saved details that have a place of their own on the page
const SHOWN_ELSEWHERE = ["price_advisory", "lead_type"];

const isEmpty = (value) => value === null || value === undefined || value === "";
const pad = (number) => String(number).padStart(2, "0");

// "2001-05-09...", "05/09/2001" or "May 9, 2001" -> "2001-05-09" (what a date field needs), "" when it is no date
export function toDateValue(value) {
  const text = String(value || "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);
  const parts = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (parts) return +parts[1] <= 12 && +parts[2] <= 31 ? `${parts[3]}-${pad(parts[1])}-${pad(parts[2])}` : "";
  const date = /[a-z]/i.test(text) && /\d{4}/.test(text) ? new Date(text) : null;
  return date && !isNaN(date) ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` : "";
}

function birthDateOf(data) {
  const { birth_date: day, birth_month: month, birth_year: year } = data;
  const parts = day && month && year ? (/^\d+$/.test(month) ? `${month}/${day}/${year}` : `${month} ${day}, ${year}`) : "";
  return toDateValue(data.birthdate) || toDateValue(data.date_of_birth) || toDateValue(parts);
}

/* -> { keys, values }: under which name each trade-in field is saved, and its value.
   Parts, service and other forms ask for a year and make too: they count only on a trade-in lead */
function readTradeIn(data, source) {
  const fromForm = /trade/i.test(source || "") || !isEmpty(data.vehicle_condition);
  const keys = {};
  const values = {};
  Object.keys(TRADE_FIELDS).forEach((field) => {
    const own = "trade_in_" + field;
    const usable = (name) => !isEmpty(data[name]) && typeof data[name] !== "object";
    keys[field] = !usable(own) && fromForm ? TRADE_FIELDS[field].find(usable) || own : own;
    values[field] = usable(keys[field]) ? String(data[keys[field]]) : "";
  });
  return { keys, values };
}

/* other_data -> { contactRows, moreGroups, values, tradeIn }: the rows to show, the value of every editable one
   and the trade-in car (which has its own card) */
export function readLeadDetails(otherData, source) {
  const data = otherData && typeof otherData === "object" && !Array.isArray(otherData) ? otherData : {};
  const values = {};
  const tradeIn = readTradeIn(data, source);
  const used = new Set([...SHOWN_ELSEWHERE, ...Object.values(tradeIn.keys)]);

  const place = (row) => {
    const key = isEmpty(data[row.key]) ? (OTHER_NAMES[row.key] || []).find((name) => !isEmpty(data[name])) || row.key : row.key;
    let value = isEmpty(data[key]) ? "" : String(data[key]);
    let type = row.type;
    if (row.key === "birthdate") {
      value = birthDateOf(data);
      if (value) OLD_BIRTH_KEYS.forEach((name) => used.add(name));
    } else if (type === "date" && value) {
      // a date that can't be read stays as typed
      if (toDateValue(value)) value = toDateValue(value);
      else type = "text";
    }
    if (row.key === "preferred_contact" && value === "Call") value = "Phone";
    used.add(key);
    values[key] = value;
    return { ...row, key, type };
  };

  const contactRows = CONTACT_ROWS.map(place);
  const moreGroups = MORE_GROUPS.map((group) => ({ title: group.title, rows: group.rows.map(place) }));

  // Everything else the customer filled in on a website form
  const formRows = [];
  const fixed = [];
  Object.keys(data).forEach((key) => {
    if (used.has(key) || isEmpty(data[key])) return;
    const label = key.replace(/_/g, " ");
    const text = plainText(data[key]);
    if (typeof data[key] === "object" || text !== String(data[key]) || /^https?:\/\/\S+$/i.test(text)) {
      fixed.push({ key, label, value: text, isUrl: /^https?:\/\/\S+$/i.test(text) });
    } else {
      values[key] = text;
      formRows.push({ key, label, type: text.length > 60 || text.includes("\n") ? "textarea" : "text" });
    }
  });
  if (formRows.length || fixed.length) moreGroups.push({ title: "From The Lead Form", rows: formRows, fixed });

  return { contactRows, moreGroups, values, tradeIn };
}

// Lists lose their [ ] and quotes
function plainText(raw) {
  let value = raw;
  if (typeof value === "string" && /^\s*[\[{]/.test(value)) {
    try {
      value = JSON.parse(value);
    } catch (e) {
      return value;
    }
  }
  if (Array.isArray(value)) return value.map((v) => (v !== null && typeof v === "object" ? JSON.stringify(v) : String(v))).join(", ");
  return value !== null && typeof value === "object" ? JSON.stringify(value) : String(value);
}
