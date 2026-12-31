<template>
  <!-- Deal Templates: a simple list, a click on a row opens the template.
       The page title and the back arrow are in the top header (Layout/Header.vue: pageTitle, backLink).
       lr-* styles (button, loader, pages) live in Lead/Response/LeadResponseList.vue -->
  <div class="app-content content">
    <div class="content-overlay"></div>
    <div class="content-body" id="deal-template-list-section">
      <section class="lr-page">
        <div class="dt-top">
          <span class="dt-count"><template v-if="totalRecords">{{ totalRecords }} {{ totalRecords === 1 ? "template" : "templates" }}</template></span>
          <router-link :to="{ name: 'deal-template-create', query: $route.query }" class="btn btn-primary lr-primary-btn">
            <i class="bx bx-plus"></i> Create New Template
          </router-link>
        </div>

        <div class="lr-card">
          <div v-if="isTableLoading" class="zd-leads-loading-overlay">
            <div class="zd-loading-indicator-card">
              <i class="bx bx-loader-alt bx-spin"></i>
              <span>Loading templates...</span>
            </div>
          </div>

          <div class="dt-list">
            <router-link v-for="template in templates" :key="template.id" :to="editRoute(template)" class="dt-row" title="Edit template">
              <span class="dt-main">
                <span class="dt-name">{{ template.title || "Untitled template" }}</span>
                <span v-if="showDescription(template)" class="dt-text">{{ template.description }}</span>
              </span>
              <span class="dt-chip" :class="isRetail(template) ? 'is-retail' : 'is-whole'">{{ isRetail(template) ? "Retail" : "Wholesale" }}</span>
              <span class="dt-date" title="Created on">{{ formatDate(template.created_at) }}</span>
              <i class="bx bx-edit-alt dt-edit"></i>
            </router-link>
            <list-empty v-if="!isTableLoading && !templates.length" noun="templates" icon="bx-file" :failed="loadFailed"></list-empty>
          </div>

          <!-- Pages: only when there is more than one -->
          <div v-if="pageCount > 1" class="lr-footer">
            <div class="lr-footer-info">Page {{ page }} of {{ pageCount }}</div>
            <ul class="lr-pagination">
              <li>
                <button type="button" class="lr-page-btn" :disabled="page <= 1" aria-label="Previous page" @click="loadTemplates(page - 1)"><i class="bx bx-chevron-left"></i></button>
              </li>
              <li>
                <button type="button" class="lr-page-btn" :disabled="page >= pageCount" aria-label="Next page" @click="loadTemplates(page + 1)"><i class="bx bx-chevron-right"></i></button>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import moment from "moment";
import ListEmpty from "../Common/ListEmpty.vue";
import ListLoaderMixin from "../../mixins/listLoader";

export default {
  name: "DealReplicator",
  props: ["application", "app_metadata"],
  mixins: [ListLoaderMixin],
  components: { ListEmpty },
  data() {
    return {
      page: 1,
      number_of_items: 100, // per page
      templates: [],
      pager: {},
    };
  },
  computed: {
    totalRecords() {
      return parseInt(this.pager.total) || 0;
    },
    pageCount() {
      return parseInt(this.pager.pageCount) || 1;
    },
  },
  methods: {
    isRetail(template) {
      return String(template.retail_or_wholesale_flag) === "0";
    },
    // not when it only repeats the name
    showDescription({ title, description }) {
      const plain = (text) => String(text || "").trim().toLowerCase();
      return plain(description) !== "" && plain(description) !== plain(title);
    },
    formatDate(date) {
      const value = date && date.date ? date.date : date;
      return value ? moment(value).format("MMM D, YYYY") : "";
    },
    // query: keeps the deal this page was opened from, so the back arrow returns to it
    editRoute(template) {
      return { name: "deal-template-update", params: { id: template.id }, query: this.$route.query };
    },
    // newest first
    loadTemplates(page = 1) {
      const requestId = this.startListRequest();
      this.withLoader(
        axios({
          method: "get",
          headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
          url: window.location.origin + "/api/business/model-deals",
          params: { page, items: this.number_of_items },
        }).then(({ data }) => {
          if (!this.isLatestListRequest(requestId)) return;
          this.templates = data.deal_replicator_listing || [];
          this.pager = data.pager || {};
          this.page = parseInt(this.pager.currentPage) || 1;
        }),
        requestId
      ).catch(() => {
        if (!this.isLatestListRequest(requestId)) return;
        this.templates = []; // the empty list says that the load failed
        this.pager = {};
        this.page = 1;
      });
    },
  },
  created() {
    this.loadTemplates();
  },
};
</script>

<style lang="scss">
#deal-template-list-section {
  padding-left: 0;
  padding-right: 0;
  .dt-top { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
  .dt-count { padding-left: 4px; font-size: 14.13px; color: #334155; }
  .lr-card { flex: 0 1 auto; min-height: 180px; } /* as high as the list, scrolls inside when it is longer than the page */
  .dt-list { flex: 0 1 auto; min-height: 0; overflow-y: auto; }
  .dt-row {
    display: grid; grid-template-columns: minmax(0, 1fr) 110px 110px 20px; align-items: center; gap: 16px; min-height: 60px; padding: 10px 20px; color: #0f172a; text-decoration: none;
    & + .dt-row { border-top: 1px solid #f1f5f9; }
    &:hover, &:focus-visible { background: #f8fafc; outline: 0; .dt-edit { color: #2563eb; } }
  }
  .dt-main { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .dt-name { font-size: 14.63px; font-weight: 600; overflow-wrap: anywhere; }
  .dt-text { font-size: 13.12px; color: #475569; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dt-chip { justify-self: start; padding: 3px 12px; border-radius: 999px; font-size: 12.62px; font-weight: 600; &.is-retail { background: #eaf1ff; color: #1d4ed8; } &.is-whole { background: #fef3c7; color: #92400e; } }
  .dt-date { font-size: 14.13px; color: #334155; white-space: nowrap; }
  .dt-edit { font-size: 19px; color: #475569; }
  /* phones: type and date go under the name */
  @media (max-width: 576px) {
    .dt-row { grid-template-columns: auto minmax(0, 1fr) 20px; gap: 6px 10px; padding: 12px 14px; }
    .dt-main { grid-column: 1 / 3; }
    .dt-edit { grid-column: 3; grid-row: 1; }
    .dt-chip { grid-column: 1; }
    .dt-date { grid-column: 2; font-size: 13.12px; }
  }
}
</style>
