import latestListRequest from "./latestListRequest";

/**
 * Loader and search helpers shared by the listing pages (same behaviour as the Inventory list).
 * Wrap every request that refills the table:
 *   const requestId = this.startListRequest();
 *   this.withLoader(axios({...}).then((response) => {
 *     if (!this.isLatestListRequest(requestId)) return; // an old answer must not replace a newer one
 *     ...
 *   }), requestId);
 *  - isTableLoading : true while the newest request runs, shows the "Loading ..." card over the table
 *  - loadFailed     : true when the newest request failed, so the empty table can say so
 */
export default {
  mixins: [latestListRequest],
  data() {
    return {
      isTableLoading: false,
      loadFailed: false,
    };
  },
  computed: {
    /** Number on the Filters button (a start + end date counts as one filter) */
    activeFilterCount() {
      if (!this.getFilterState) return 0;
      const filters = this.getFilters || {};
      const names = Object.keys(filters)
        .filter((name) => filters[name])
        .map((name) => name.replace(/_(start|end)$/, ""));
      return new Set(names).size;
    },
  },
  methods: {
    /** One number card: counts the rows in the table that pass "test" (like the Leads and Deals cards) */
    kpiCard(label, icon, color, test) {
      const rows = Array.isArray(this.getEntities) ? this.getEntities : [];
      return { label, icon, color, value: rows.filter(test).length, hint: "Counted from the rows on this page" };
    },
    isAddedThisMonth(row) {
      const added = row.created_at && row.created_at.date ? row.created_at.date : row.created_at;
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      return String(added || "").slice(0, 7) === month;
    },
    withLoader(request, requestId = this.startListRequest()) {
      this.isTableLoading = true;
      this.loadFailed = false;
      return request
        .catch((error) => {
          if (this.isLatestListRequest(requestId)) this.loadFailed = true;
          throw error;
        })
        .finally(() => {
          if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
        });
    },
    /** The x button in the search box */
    clearSearch() {
      this.searchString = "";
      this.searchAction("");
    },
  },
};
