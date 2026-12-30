/**
 * The filters that are on, as text for the Filters button (Common/FiltersButton.vue).
 * Used by: Leads, Deals, Test Drives, DVI. Each page lists its filters:
 *   appliedFilters() {
 *     return this.describeFilters([
 *       { key: "status", label: "Status" },
 *       { key: "assignee", label: "Assignee", text: (id) => this.filterUserName(id, this.allUsers) },
 *       { key: "date", label: "Lead Date", range: true }, // date_start + date_end
 *     ]);
 *   }
 */
export default {
  methods: {
    describeFilters(fields) {
      if (!this.getFilterState || !this.getFilters) return [];
      const filters = this.getFilters;
      const applied = [];
      fields.forEach(({ key, label, text, range }) => {
        if (range) {
          const from = filters[key + "_start"];
          const to = filters[key + "_end"];
          if (from && to) applied.push({ label, value: `${from} – ${to}` });
          else if (from) applied.push({ label, value: `from ${from}` });
          else if (to) applied.push({ label, value: `up to ${to}` });
        } else if (filters[key]) {
          applied.push({ label, value: text ? text(filters[key]) : filters[key] });
        }
      });
      return applied;
    },
    filterUserName(id, users) {
      const user = (users || []).find((one) => String(one.user_id) === String(id));
      return user ? user.name : "Selected";
    },
  },
};
