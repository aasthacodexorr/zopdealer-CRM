/**
 * Loader shared by the listing pages (same behaviour as the Inventory list).
 * Wrap every request that refills the table: this.withLoader(axios({...}).then(...))
 *  - isTableLoading : true while a request runs, shows the "Loading ..." card over the table
 *  - loadFailed     : true when the last request failed, so the empty table can say so
 */
export default {
  data() {
    return {
      isTableLoading: false,
      loadFailed: false,
      loader_requests: 0,
    };
  },
  methods: {
    withLoader(request) {
      this.loader_requests += 1;
      this.isTableLoading = true;
      this.loadFailed = false;
      return request
        .catch((error) => {
          this.loadFailed = true;
          throw error;
        })
        .finally(() => {
          this.loader_requests -= 1;
          this.isTableLoading = this.loader_requests > 0;
        });
    },
  },
};
