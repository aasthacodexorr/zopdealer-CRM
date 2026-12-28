<template>
  <div
    class="tab-pane"
    id="inventory-timeline-panel"
    aria-labelledby="inventory-timeline-tab"
    role="tabpanel"
  >
    <section class="tl-page">
      <div class="tl-card">
        <!-- First load -->
        <div v-if="loading && !logs.length" class="tl-body" aria-hidden="true">
          <div class="tl-item" v-for="n in 3" :key="'sk' + n">
            <span class="tl-dot tl-skel"></span>
            <div class="tl-box">
              <span class="tl-skel" style="width: 220px; height: 16px"></span>
              <span class="tl-skel" style="width: 60%; height: 14px"></span>
              <span class="tl-skel" style="width: 45%; height: 14px"></span>
            </div>
          </div>
        </div>

        <div v-else-if="failed && !logs.length" class="tl-empty">
          <i class="bx bx-error-circle"></i>
          <p>The timeline could not be loaded.</p>
          <button type="button" class="tl-link" @click="load(1)">Try again</button>
        </div>

        <div v-else-if="!logs.length" class="tl-empty">
          <i class="bx bx-history"></i>
          <p>No updates yet. Changes to this vehicle will show here.</p>
        </div>

        <div v-else class="tl-body">
          <template v-for="day in days" :key="day.date">
            <h5 class="tl-day">{{ day.date }}</h5>
            <div class="tl-item" v-for="log in day.logs" :key="log.id">
              <span class="tl-dot" :class="{ 'tl-dot--admin': log.isAdmin }">
                <i class="bx" :class="log.isAdmin ? 'bx-shield' : 'bx-user'"></i>
              </span>
              <div class="tl-box">
                <div class="tl-box-head">
                  <span class="tl-name">{{ log.name }}</span>
                  <span v-if="log.email" class="tl-email">{{ log.email }}</span>
                  <span class="tl-action" :title="log.action">{{ log.actionLabel }}</span>
                  <span class="tl-time">{{ log.time }}</span>
                </div>

                <div v-if="log.changes.length" class="tl-changes">
                  <div class="tl-change" v-for="change in visibleChanges(log)" :key="change.field">
                    <span class="tl-field">{{ change.label }}</span>
                    <span class="tl-values">
                      <span v-if="!change.old.length" class="tl-chip tl-chip--empty">Empty</span>
                      <span v-for="(value, i) in change.old" :key="'o' + i" class="tl-chip tl-chip--old">{{ value }}</span>
                    </span>
                    <i class="bx bx-right-arrow-alt tl-arrow" aria-label="changed to"></i>
                    <span class="tl-values">
                      <span v-if="!change.new.length" class="tl-chip tl-chip--empty">Empty</span>
                      <span v-for="(value, i) in change.new" :key="'n' + i" class="tl-chip tl-chip--new">{{ value }}</span>
                    </span>
                  </div>
                </div>
                <button
                  v-if="log.changes.length > shortCount"
                  type="button"
                  class="tl-link"
                  @click="expanded[log.id] = !expanded[log.id]"
                >
                  {{ expanded[log.id] ? "Show less" : `Show ${log.changes.length - shortCount} more` }}
                </button>
              </div>
            </div>
          </template>

          <div v-if="nextPage" class="tl-more">
            <button type="button" class="tl-more-btn" :disabled="loading" @click="load(nextPage)">
              {{ loading ? "Loading..." : "Load more" }}
            </button>
            <span v-if="failed" class="text-danger">Could not load more. Please try again.</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
<script>
// Fields saved as 1 / 0
const ON_OFF_FIELDS = [
  "visibility", "hide_price", "special_price_on", "financing_on", "financing_special", "feature_listing",
  "show_stripe", "vindisplay", "has_lien", "lien_has_been_paid", "has_been_paid_for",
  "has_title_been_received", "has_title_been_transferred",
];
// Fields shown as $ amounts
const MONEY_FIELDS = [
  "price", "special_price", "downpayment", "financing_additional_fees", "lien_amount", "cost", "discount",
  "tax_amount", "tax_amount_secondary", "tax_amount_total", "sub_total",
];
const LONG_TEXT = 200;

export default {
  name: "InventoryManageTimeline",
  props: {
    id: { required: true },
    // The Timeline tab is open: the history is read again every time the tab opens
    active: { type: Boolean, default: false },
    allUsers: { required: true },
    time_zone: String,
  },
  data() {
    return {
      logs: [],
      nextPage: null,
      loading: false,
      failed: false,
      expanded: {},
      shortCount: 5, // changes shown before "Show more"
    };
  },
  computed: {
    // Newest first, grouped by day (dealer's time zone)
    days() {
      const days = [];
      this.logs.forEach((raw) => {
        const log = this.readLog(raw);
        const last = days[days.length - 1];
        if (last && last.date === log.date) last.logs.push(log);
        else days.push({ date: log.date, logs: [log] });
      });
      return days;
    },
  },
  watch: {
    active(open) {
      if (open) this.load(1);
    },
    id() {
      this.requestNumber += 1; // a late answer for the previous vehicle is ignored
      this.logs = [];
      this.nextPage = null;
      this.expanded = {};
      this.loading = this.failed = false;
      if (this.active) this.load(1);
    },
  },
  created() {
    this.requestNumber = 0;
  },
  methods: {
    load(page) {
      if (!this.id) return;
      const request = ++this.requestNumber;
      this.loading = true;
      this.failed = false;
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/audit-logs/inventory/main_entity/${this.id}?page=${page}`,
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
      })
        .then(({ data }) => {
          if (request !== this.requestNumber) return;
          const known = page === 1 ? [] : this.logs;
          const ids = known.map((log) => log._id);
          this.logs = known.concat(data.data.filter((log) => !ids.includes(log._id)));
          this.nextPage = data.pager.next;
        })
        .catch(() => {
          if (request === this.requestNumber) this.failed = true;
        })
        .finally(() => {
          if (request === this.requestNumber) this.loading = false;
        });
    },
    visibleChanges(log) {
      return this.expanded[log.id] ? log.changes : log.changes.slice(0, this.shortCount);
    },
    readLog(raw) {
      const isAdmin = raw.actor_type === "ADMIN";
      const email = !isAdmin && raw.user_email !== "noemail@example.com" ? raw.user_email : "";
      const user = isAdmin
        ? null
        : (this.allUsers || []).find((u) => (raw.user_uid && u.user_id == raw.user_uid) || (email && u.email === email));
      const userName = user ? String(user.name || "").trim() : "";
      const name = isAdmin ? "Admin" : userName || email || this.humanize(raw.actor_type || "system");
      return {
        id: raw._id,
        isAdmin,
        name,
        email: email === name ? "" : email,
        action: raw.action,
        actionLabel: this.actionLabel(raw.action),
        date: this.$helpers.changeUTCtoLocalDate(raw.created_at, "MMM D, YYYY", this.time_zone),
        time: this.$helpers.changeUTCtoLocalDate(raw.created_at, "hh:mm A", this.time_zone),
        changes: Object.entries(raw.changes || {}).map(([field, change]) => ({
          field,
          label: this.humanize(field),
          old: this.readValue(field, change && change.old),
          new: this.readValue(field, change && change.new),
        })).filter((change) => change.old.length || change.new.length), // blank saved as blank is not a change
      };
    },
    // "inventory.bulk.updated" -> "Bulk updated", "inventory.inventory_cost.created" -> "Expense created"
    actionLabel(action) {
      const parts = String(action || "").split(".").slice(1);
      const names = { inventory_cost: "expense", inventory_purchase: "purchase" };
      const label = parts.map((part) => names[part] || part.replace(/_/g, " ")).join(" ");
      if (!label) return "Updated";
      return label.charAt(0).toUpperCase() + label.slice(1);
    },
    humanize(key) {
      return String(key)
        .toLowerCase()
        .split("_")
        .filter(Boolean)
        .map((word) => (["vin", "dvi", "gst", "hst"].includes(word) ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1)))
        .join(" ");
    },
    // A value as a list of texts to show; empty list = "Empty"
    readValue(field, value) {
      if (value === null || value === undefined) return [];
      const text = String(typeof value === "object" ? JSON.stringify(value) : value).trim();
      if (text === "" || text === "null" || text === "[]" || text === "{}") return [];
      if (ON_OFF_FIELDS.includes(field) && (text === "1" || text === "0")) return [text === "1" ? "On" : "Off"];
      if (MONEY_FIELDS.includes(field) && !isNaN(Number(text))) {
        return ["$" + Number(text).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })];
      }
      if (field === "interest_rate" && !isNaN(Number(text))) return [text + "%"];
      // Lists saved as JSON text (tags, features, warranty details)
      if (/^[[{]/.test(text) && this.$helpers.isValidJsonString(text)) {
        const parsed = JSON.parse(text);
        const items = Array.isArray(parsed)
          ? parsed.map((item) => (item && typeof item === "object" ? item.name || item.title || item.label || JSON.stringify(item) : item))
          : Object.entries(parsed)
              .filter(([, v]) => v !== null && v !== "")
              .map(([k, v]) => `${this.humanize(k)}: ${typeof v === "object" ? JSON.stringify(v) : v}`);
        return items.map((item) => this.shorten(String(item)));
      }
      // Descriptions are saved as HTML: show the text only
      const plain = /<[a-z][^>]*>/i.test(text)
        ? new DOMParser().parseFromString(text.replace(/<\/(p|div|li|h\d)>|<br\s*\/?>/gi, " "), "text/html").body.textContent.trim()
        : text;
      return plain ? [this.shorten(plain)] : [];
    },
    shorten(text) {
      return text.length > LONG_TEXT ? text.slice(0, LONG_TEXT).trim() + "…" : text;
    },
  },
};
</script>
<style lang="scss">
/* ==========================================================================
   Inventory — Timeline tab. Scoped to #inventory-timeline-panel (same card look as Attachments).
   ========================================================================== */
#inventory-timeline-panel {
  font-family: var(--zd-font-family);
  font-size: 14.13px;
  color: #0f172a;

  .tl-page { padding: 8px 20px 14px; }
  .tl-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; box-shadow: 0 1px 3px rgba(15, 23, 42, .05); }

  .tl-body { padding: 16px 16px 4px; }
  .tl-day { margin: 0 0 12px; font-size: 13.12px; font-weight: 600; letter-spacing: .03em; text-transform: uppercase; color: #64748b; }

  /* One update: icon with the vertical line | box */
  .tl-item { position: relative; display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 14px; padding-bottom: 14px; }
  .tl-item::before { content: ""; position: absolute; left: 16px; top: 40px; bottom: 4px; width: 2px; background: #e2e8f0; border-radius: 2px; }
  .tl-dot { width: 34px; height: 34px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: #eff6ff; color: #2563eb; font-size: 18px; }
  .tl-dot--admin { background: #f3e8ff; color: #7e22ce; }
  .tl-box { border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 16px; min-width: 0; }

  .tl-box-head { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; }
  .tl-name { font-weight: 600; }
  .tl-email { color: #64748b; font-size: 13.12px; overflow-wrap: anywhere; }
  .tl-action { padding: 2px 10px; border-radius: 6px; background: #eff6ff; color: #1d4ed8; font-size: 12.5px; font-weight: 600; }
  .tl-time { margin-left: auto; color: #64748b; font-size: 13.12px; white-space: nowrap; }

  /* Changes: field | old | arrow | new, in line on every row */
  .tl-changes { margin-top: 8px; }
  .tl-change { display: grid; grid-template-columns: 190px minmax(0, 260px) 20px minmax(0, 1fr); gap: 12px; align-items: center; padding: 7px 0; border-top: 1px solid #f1f5f9; }
  .tl-field { font-weight: 500; color: #475569; }
  .tl-values { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; }
  .tl-chip { max-width: 100%; padding: 3px 10px; border-radius: 6px; font-size: 13.12px; line-height: 1.45; overflow-wrap: anywhere; }
  .tl-chip--old { background: #fef2f2; color: #b91c1c; text-decoration: line-through; }
  .tl-chip--new { background: #f0fdf4; color: #15803d; font-weight: 500; }
  .tl-chip--empty { background: #f1f5f9; color: #64748b; font-style: italic; }
  .tl-arrow { color: #64748b; font-size: 18px; }

  .tl-link { margin-top: 6px; padding: 0; border: 0; background: none; color: #2563eb; font-size: 13.63px; font-weight: 600; cursor: pointer; }
  .tl-link:hover { text-decoration: underline; }

  .tl-more { display: flex; align-items: center; justify-content: center; gap: 12px; padding: 2px 0 14px; }
  .tl-more-btn { height: 34px; padding: 0 18px; border: 1px solid #dbe3ee; border-radius: 8px; background: #fff; color: #1d4ed8; font-size: 14.13px; font-weight: 600; }
  .tl-more-btn:hover:not(:disabled) { background: #f8fafc; }
  .tl-more-btn:disabled { opacity: .6; }

  .tl-empty { padding: 44px 20px; text-align: center; color: #64748b; }
  .tl-empty > i { font-size: 34px; color: #94a3b8; }
  .tl-empty > p { margin: 8px 0 0; }

  .tl-skel { display: block; border-radius: 6px; background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%); background-size: 200% 100%; animation: zd-shimmer 1.4s ease-in-out infinite; }
  .tl-dot.tl-skel { border-radius: 50%; }
  .tl-box .tl-skel + .tl-skel { margin-top: 10px; }

  @media (max-width: 767px) {
    .tl-page { padding: 8px 8px 14px; }
    .tl-time { margin-left: 0; }
    .tl-change { display: flex; flex-wrap: wrap; gap: 6px 8px; }
    .tl-field { flex: 0 0 100%; }
  }
}
</style>
