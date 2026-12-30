/**
 * Only the newest request may fill a list. Used by: Inventory, Leads and, through listLoader.js, the other lists.
 * Every load of the list (search, filters, pages, views) gets a number, so a slow old response
 * can not replace a newer result:
 *   const requestId = this.startListRequest();
 *   axios(...).then((response) => {
 *     if (!this.isLatestListRequest(requestId)) return;
 *     ...
 * viewRequestId does the same for the selected view (name + columns).
 */
export default {
  data() {
    return {
      listRequestId: 0,
      viewRequestId: 0,
    };
  },
  methods: {
    startListRequest() {
      this.listRequestId += 1;
      return this.listRequestId;
    },
    isLatestListRequest(requestId) {
      return requestId === this.listRequestId;
    },
  },
};
