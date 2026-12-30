// Saved filters of the list pages (Filters popup + Save Filter button): [{ id, name, filters, created_at, updated_at }].
// Kept in this browser, per page and per user, until the backend API is ready: only this file changes then.
// page: "inventory", "leads", "deals" ... Used by: store/modules/inventoryView.js and Common/ListFilters.vue
const storageKey = (page) => {
  const user = window.global && window.global.app_metadata;
  return `zd_${page}_saved_filters_${(user && user.id) || "guest"}`;
};

export function readSavedFilters(page) {
  try {
    const list = JSON.parse(window.localStorage.getItem(storageKey(page)));
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

// Throws when the browser cannot store it, so "saved" is never shown for a filter that was not saved.
// Returns the stored list, like the functions below
function writeSavedFilters(page, list) {
  window.localStorage.setItem(storageKey(page), JSON.stringify(list));
  return list;
}

export function addSavedFilter(page, { name, filters }) {
  const now = new Date().toISOString();
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  return writeSavedFilters(page, [{ id, name, filters, created_at: now, updated_at: now }, ...readSavedFilters(page)]);
}

export function changeSavedFilter(page, id, changes) {
  const list = readSavedFilters(page);
  if (!list.some((item) => item.id === id)) throw new Error("Saved filter not found");
  const updated_at = new Date().toISOString();
  return writeSavedFilters(page, list.map((item) => (item.id === id ? { ...item, ...changes, updated_at } : item)));
}

export function removeSavedFilter(page, id) {
  return writeSavedFilters(page, readSavedFilters(page).filter((item) => item.id !== id));
}

export const hasValue = (v) => (Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined && v !== "");

// Only the filled values (what a saved filter stores)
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
