<template>
  <!-- BEGIN: Content-->
  <div
    class="app-content content"
  >
    <div class="content-overlay"></div>
    <div class="content-body">
      <div class="content-wrapper mt-7 pt-1 pr-0 pl-0">
        <div class="content-body">
          <div class="card shadow-none mb-0 zd-tp">
            <div class="zd-tp-head">
              <button type="button" class="zd-tp-back" title="Back" @click="goBack"><i class="bx bx-arrow-back"></i></button>
              <div class="zd-tp-title">
                <h4>Deal Templates</h4>
                <span>{{ backToDeal ? "Back to Deal #" + $route.query.from : "Reusable fees, accessories and finance settings for new deals" }}</span>
              </div>
              <router-link
                tag="button"
                :to="{ name: 'deal-template-create', query: $route.query }"
                class="btn btn-primary zd-tp-create"
                exact
              >
                <i class="bx bx-plus"></i> Create New Template
              </router-link>
            </div>
            <div class="table-responsive tab-wid check-bulk zd-tp-table">
              <table
                id="table-extended-transactions"
                class="list-page-content-p mt-0 mb-0"
                style="width: 100%;"
              >
                <thead>
                  <tr>
                    <th class="left-set">ID</th>
                    <th class="left-set">Template Name</th>
                    <th class="left-set">Retail Or Wholesale</th>
                    <th class="left-set text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="template in deal_replicator_listing" :key="template.id">
                    <td>{{ template.id }}</td>
                    <td class="zd-tp-name">{{ template.title }}</td>
                    <td>
                      <span class="zd-tp-chip" :class="template.retail_or_wholesale_flag == '0' ? 'is-retail' : 'is-whole'">
                        {{ template.retail_or_wholesale_flag == '0' ? "Retail" : "Wholesale" }}
                      </span>
                    </td>
                    <td class="text-right">
                      <router-link
                        tag="button"
                        title="Edit template"
                        :to="{ name: 'deal-template-update', params: { id: template.id }, query: $route.query }"
                        class="zd-tp-edit"
                        exact
                      >
                        <i class="bx bxs-edit-alt"></i>
                      </router-link>
                    </td>
                  </tr>
                  <tr v-if="deal_replicator_listing && !deal_replicator_listing.length">
                    <td colspan="4" class="zd-tp-empty">No templates yet. Create one to reuse it on new deals.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <!-- datatable ends -->

            <!-- Navigation Pagination : START -->
            <div class="row content-wrapper pt-0">
              <div class="col-sm-4">
                <div
                  class="dataTables_info"
                  id="table-extended-transactions_info"
                  role="status"
                  aria-live="polite"
                >
                  Total Records {{ pager.total }}
                </div>
              </div>
              <div class="col-sm-5 text-right d-list-box">
                <div
                  class="dataTables_length"
                  id="table-extended-transactions_length"
                >
                  <label>
                    <select
                      @change="pagination"
                      v-model="number_of_items"
                      name="table-extended-transactions_length"
                      aria-controls="table-extended-transactions"
                      class="custom-select custom-select-sm form-control form-control-sm"
                    >
                      <option value="10">10</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                      <option value="200">200</option>
                    </select>
                    per Page
                  </label>
                </div>
              </div>
              <div class="col-sm-3 text-right">
                <div
                  class="dataTables_paginate paging_simple_numbers"
                  id="table-extended-transactions_paginate"
                >
                  <ul class="pagination">
                    <li
                      style="cursor: pointer; padding-right: 0.2em;"
                      class="paginate_button page-item previous"
                      @click="paginationWithUrl(pager.previous)"
                      :class="{ disabled: pager.previous == null }"
                      id="table-extended-transactions_previous"
                    >
                      <a
                        aria-controls="table-extended-transactions"
                        data-dt-idx="0"
                        tabindex="0"
                        class="page-link"
                        >&lt;</a
                      >
                    </li>
                    <li
                      style="cursor: pointer; padding-right: 0.2em;"
                      class="paginate_button page-item"
                      :class="{ active: n === page }"
                      v-show="n >= page - 2 && n <= page + 2"
                      v-for="n in pager.pageCount"
                      :key="'nav_id' + n"
                    >
                      <a
                        aria-controls="table-extended-transactions"
                        @click="pagination(n)"
                        :data-dt-idx="n"
                        tabindex="0"
                        class="page-link"
                        >{{ n }}</a
                      >
                    </li>
                    <li
                      style="cursor: pointer; padding-right: 0.2em;"
                      class="paginate_button page-item next"
                      :class="{ disabled: pager.next == null }"
                      id="table-extended-transactions_next"
                    >
                      <a
                        aria-controls="table-extended-transactions"
                        @click="paginationWithUrl(pager.next)"
                        data-dt-idx="3"
                        tabindex="0"
                        class="page-link"
                        >&gt;</a
                      >
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <!-- Navigation Pagination : END -->
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- END: Content-->
</template>
<script>
export default {
  name: "DealReplicator",
  props: ["application", "app_metadata"],
  data() {
    return {
      page: 1,
      number_of_items: 10,
      bulk_select: [],
      deal_replicator_listing: "",
      pager: "",
      global: window.global,
    };
  },
  computed: {
    backToDeal() {
      return !!(this.$route.query && this.$route.query.from);
    },
    mainApp() {
      return this.application == "main";
    },
  },
  methods: {
    goBack() {
      if (this.backToDeal) this.$router.push({ name: "deal-update", params: { id: this.$route.query.from } });
      else this.$router.back();
    },
    formatString(emails){
      return emails.split(",");
    },
    deal_replicator() {
      let vm = this;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: window.location.origin + "/api/business/model-deals",
      }).then((response) => {
        vm.$data.deal_replicator_listing = response.data.deal_replicator_listing;
        vm.$data.pager = response.data.pager;
      });
    },
    pagination(n) {
      const vm = this;
      let url = window.location.origin;
      url += `/api/business/model-deals?page=`;
      url += n;
      url += "&items=";
      url += this.number_of_items;

      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        vm.$data.deal_replicator_listing = response.data.deal_replicator_listing;
        vm.$data.pager = response.data.pager;
        vm.$data.page = vm.$data.pager.currentPage;
        vm.$data.pager.next =
          vm.$data.pager.next == null
            ? null
            : "/api" + vm.$data.pager.next.split("api")[1];
        vm.$data.pager.previous =
          vm.$data.pager.previous == null
            ? null
            : "/api" + vm.$data.pager.previous.split("api")[1];
      });
    },
    paginationWithUrl(url) {
      const vm = this;

      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        vm.$data.deal_replicator_listing = response.data.deal_replicator_listing;
        vm.$data.pager = response.data.pager;
        vm.$data.page = vm.$data.pager.currentPage;
        vm.$data.pager.next =
          vm.$data.pager.next == null
            ? null
            : "/api" + vm.$data.pager.next.split("api")[1];
        vm.$data.pager.previous =
          vm.$data.pager.previous == null
            ? null
            : "/api" + vm.$data.pager.previous.split("api")[1];
      });
    },
  },
  created() {
    this.deal_replicator();
  },
};
</script>

<style lang="scss">
.zd-tp { font-family: var(--zd-font-family); font-size: 14.13px; color: #0f172a; background: #fff; border: 1px solid #e2e8f0 !important; border-radius: 14px; margin: 16px; overflow: hidden;
  .zd-tp-head { display: flex; align-items: center; gap: 14px; padding: 16px 20px; border-bottom: 1px solid #eef2f6; }
  .zd-tp-back { width: 40px; height: 40px; border-radius: 10px; border: 1px solid #e2e8f0; background: #fff; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; i { font-size: 22px; color: #334155; } &:hover { background: #f1f5f9; } }
  .zd-tp-title { flex: 1 1 auto; h4 { margin: 0; font-size: 18px; font-weight: 700; } span { color: #64748b; font-size: 13.12px; } }
  .zd-tp-create { height: 40px; padding: 0 18px; border-radius: 8px; font-weight: 600; background: #2563eb !important; border-color: #2563eb !important; color: #fff !important; display: inline-flex; align-items: center; gap: 6px; i { color: #fff; font-size: 18px; } }
  .zd-tp-table { padding: 4px 12px 12px; }
  table { border-collapse: separate; border-spacing: 0; }
  thead th { background: #f8fafc; color: #64748b; font-size: 12.12px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; padding: 11px 14px; border-bottom: 1px solid #e2e8f0; }
  tbody td { padding: 12px 14px; border-bottom: 1px solid #eef2f6; vertical-align: middle; }
  tbody tr:hover { background: #f8fbff; }
  .zd-tp-name { font-weight: 600; }
  .zd-tp-chip { display: inline-block; padding: 3px 12px; border-radius: 999px; font-size: 12.5px; font-weight: 600; &.is-retail { background: #eaf1ff; color: #1d4ed8; } &.is-whole { background: #fef3c7; color: #92400e; } }
  .zd-tp-edit { width: 34px; height: 34px; border-radius: 8px; border: 0; background: #eaf1ff; color: #1d4ed8; cursor: pointer; &:hover { background: #dbe8ff; } i { font-size: 18px; color: #1d4ed8; } }
  .zd-tp-empty { text-align: center; color: #64748b; padding: 28px 0 !important; }
}
</style>
