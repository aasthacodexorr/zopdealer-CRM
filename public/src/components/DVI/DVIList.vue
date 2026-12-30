<template>
  <!-- BEGIN: Content-->
  <div class="app-content content">
    <div class="content-overlay"></div>
    <!-- form layout section start -->
    <div class="content-body" id="dvi-list-section">
      <form class="webapp-form" @submit.prevent>
        <section id="table-transactions" class="lr-page">
          <!-- Search: shows in the top header (phones: on top of the page), see Common/HeaderSearch.vue.
               Off while rows are selected, same as Leads and Deals -->
          <header-search
            v-model="searchString"
            wait="1000ms"
            :loading="isTableLoading"
            :disabled="getIds.length > 0"
            disabled-title="Cancel the selection to search"
            placeholder="Search title, stock #, VIN or vehicle..."
            @search="searchAction"
            @clear="clearSearch"
          ></header-search>

          <!-- Number cards : START -->
          <div class="lr-kpi-row">
            <list-kpi-cards :cards="kpiCards"></list-kpi-cards>
          </div>
          <!-- Number cards : END -->

          <!-- Toolbar : START (filters on the left, view tools on the right, same as Leads) -->
          <div class="lr-toolbar" v-show="getIds.length == 0">
            <!-- Views dropdown -->
            <div class="dropdown lr-select-wrap">
              <button
                class="lr-select lr-select-btn"
                type="button"
                id="dropdownMenuButton"
                data-toggle="dropdown"
                aria-haspopup="true"
                aria-expanded="false"
                :title="getViewTitle"
              >
                <i class="bx bx-layer lr-select-icon"></i>
                <span>{{ selectedView }}</span>
                <i class="bx bx-chevron-down lr-chevron"></i>
              </button>
              <div class="dropdown-menu lr-views-menu" aria-labelledby="dropdownMenuButton">
                <p class="lr-menu-heading">Default Views</p>
                <a
                  class="dropdown-item lr-view-item"
                  :class="{ 'is-current': dvi_view.id == getViewId }"
                  v-for="dvi_view in getDefaultViews"
                  :key="dvi_view.id"
                  ><span class="flex-fill" @click="changeCurrentEntityView(dvi_view.id)">{{
                    $helpers.truncate(dvi_view.header, 25, "...")
                  }}</span
                  ><router-link
                    class="lr-view-edit"
                    :to="{ name: 'dvi-view-update', params: { id: dvi_view.id } }"
                    exact
                    title="Edit view"
                  >
                    <i class="bx bx-edit-alt smart-view-edit-action"></i>
                  </router-link
                ></a>
                <p class="lr-menu-heading">Custom Views</p>
                <div class="lr-views-scroll">
                  <a
                    class="dropdown-item lr-view-item"
                    :class="{ 'is-current': dvi_view.id == getViewId }"
                    v-for="dvi_view in getCustomViews"
                    :key="dvi_view.id"
                    ><span class="flex-fill" @click="changeCurrentEntityView(dvi_view.id)">{{
                      $helpers.truncate(dvi_view.header, 25, "...")
                    }}</span
                    ><router-link
                      class="lr-view-edit"
                      :to="{ name: 'dvi-view-update', params: { id: dvi_view.id } }"
                      exact
                      title="Edit view"
                    >
                      <i class="bx bx-edit-alt smart-view-edit-action"></i>
                    </router-link
                  ></a>
                  <p class="lr-menu-empty" v-if="getCustomViews.length == 0">No custom views yet</p>
                </div>
                <div class="lr-menu-footer">
                  <router-link :to="{ name: 'dvi-view-create' }" class="btn btn-primary btn-sm w-100" exact>
                    + New Custom View
                  </router-link>
                </div>
              </div>
            </div>

            <filters-button :applied="appliedFilters" @remove="resetFilters"></filters-button>

            <!-- Quick filters (share state with the Filters popup) -->
            <div class="lr-select-wrap d-none d-lg-block">
              <select class="lr-select" v-model="statusFilter" @change="applyQuickFilters" aria-label="Filter by status">
                <option value="">All Statuses</option>
                <option v-for="status in getStatuses" :key="`qf_status_${status}`" :value="status">{{ formatHeader(status) }}</option>
              </select>
              <i class="bx bx-chevron-down lr-chevron"></i>
            </div>
            <div class="lr-select-wrap d-none d-xl-block">
              <select class="lr-select" v-model="assigneeFilter" @change="applyQuickFilters" aria-label="Filter by assignee">
                <option value="">All Assignees</option>
                <option v-for="user in allUsers" :key="`qf_user_${user.user_id}`" :value="user.user_id">{{ user.name }}</option>
              </select>
              <i class="bx bx-chevron-down lr-chevron"></i>
            </div>
            <div class="lr-toolbar-right">
              <button
                type="button"
                class="lr-icon-btn"
                data-toggle="modal"
                data-target="#grid-list"
                title="Modify View"
              >
                <i class="bx bx-columns"></i>
              </button>
              <button
                type="button"
                class="lr-icon-btn"
                :title="getCompact ? 'Comfortable View' : 'Compact View'"
                @click="changeCompact"
              >
                <i class="bx" :class="getCompact ? 'bx-expand' : 'bx-collapse'"></i>
              </button>
            </div>
          </div>
          <!-- Toolbar : END -->

          <!-- Bulk action bar : START -->
          <div class="lr-bulkbar" v-if="getIds.length > 0">
            <div class="lr-bulk-actions">
              <span class="lr-bulk-count">
                <i class="bx bx-check-circle"></i>
                {{ getIds.length }} selected
              </span>
              <button type="button" class="lr-bulk-btn lr-bulk-btn--danger" @click="confirmDeleteAction">
                <i class="bx bx-trash"></i> Delete
              </button>
            </div>
            <button type="button" class="lr-bulk-btn lr-bulk-btn--ghost" @click="clearBulkSelection">
              <i class="bx bx-x"></i> Cancel Selection
            </button>
          </div>
          <!-- Bulk action bar : END -->

          <!--grid list modal -->
          <div
            class="modal fade text-left lr-modal"
            id="grid-list"
            tabindex="-1"
            role="dialog"
            aria-labelledby="lrColumnsTitle"
            aria-hidden="true"
          >
            <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable lr-modal-sm" role="document">
              <div class="modal-content">
                <div class="lr-modal-header">
                  <div>
                    <h3 class="lr-modal-title" id="lrColumnsTitle">Columns</h3>
                    <p class="lr-modal-subtitle">Drag to reorder · switch to show or hide</p>
                  </div>
                  <button type="button" class="lr-modal-close" data-dismiss="modal" aria-label="Close">
                    <i class="bx bx-x"></i>
                  </button>
                </div>
                <div class="lr-modal-meta">
                  <span>{{ visibleColumnCount }} of {{ list.length }} columns visible</span>
                </div>
                <div class="modal-body lr-modal-body p-0">
                  <draggable
                    tag="transition-group"
                    :component-data="{ tag: 'ul', type: 'transition', name: 'flip-list' }"
                    :list="list"
                    v-bind="dragOptions"
                    @start="isDragging = true"
                    @end="isDragging = false"
                    class="lr-column-list"
                    @change="unsavedView"
                    handle=".handle"
                    item-key="header"
                  >
                    <template #item="{ element, index }">
                      <li class="lr-column-item" :class="{ 'is-hidden': element.visibility != '1' }">
                        <span class="bx bx-grid-vertical handle lr-drag-handle" title="Drag to reorder"></span>
                        <label class="lr-column-label" :for="'dragging_' + index">{{ formatHeader(element.header) }}</label>
                        <span class="lr-switch">
                          <input
                            type="checkbox"
                            @change="unsavedView"
                            v-model="element.visibility"
                            class="checkbox-input"
                            value="photodrag"
                            :id="'dragging_' + index"
                            :true-value="'1'"
                            :false-value="'0'"
                            :aria-label="'Show ' + formatHeader(element.header)"
                          />
                          <span class="lr-switch-track"></span>
                        </span>
                      </li>
                    </template>
                  </draggable>
                </div>
                <div class="lr-modal-footer">
                  <button type="button" class="btn btn-primary lr-modal-btn" data-dismiss="modal">Done</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Filter Model : START -->
          <div
            class="modal fade text-left lr-modal"
            id="filters"
            tabindex="-1"
            role="dialog"
            aria-labelledby="lrFiltersTitle"
            aria-hidden="true"
          >
            <div class="modal-dialog modal-dialog-centered" role="document">
              <div class="modal-content">
                <div class="lr-modal-header">
                  <div>
                    <h3 class="lr-modal-title" id="lrFiltersTitle">Filters</h3>
                    <p class="lr-modal-subtitle">Narrow down the DVIs shown in this list</p>
                  </div>
                  <button type="button" class="lr-modal-close" data-dismiss="modal" aria-label="Close">
                    <i class="bx bx-x"></i>
                  </button>
                </div>
                <div class="modal-body lr-modal-body lr-filter-body">
                  <div class="lr-field">
                    <label class="lr-field-label" for="filter-status">Status</label>
                    <v-select
                      id="filter-status"
                      placeholder="All statuses"
                      v-model="statusFilter"
                      clearable
                      :options="getStatuses"
                    >
                    </v-select>
                  </div>
                  <div class="lr-field">
                    <label class="lr-field-label" for="filter-assignee">Assignee</label>
                    <v-select
                      id="filter-assignee"
                      placeholder="All assignees"
                      v-model="assigneeFilter"
                      clearable
                      :options="allUsers"
                      :reduce="(user) => user.user_id"
                      label="name"
                    >
                    </v-select>
                  </div>
                  <div class="lr-field">
                    <label class="lr-field-label">Date Range</label>
                    <div class="lr-date-range">
                      <div class="lr-date-field">
                        <span class="lr-date-caption">From</span>
                        <date-picker
                          :inputAttributes="{ readonly: true }"
                          :format="'MM/DD/YYYY'"
                          :value-type="'MM/DD/YYYY'"
                          v-model="dateStartFilter"
                          placeholder="MM/DD/YYYY"
                        >
                        </date-picker>
                      </div>
                      <span class="lr-date-sep">–</span>
                      <div class="lr-date-field">
                        <span class="lr-date-caption">To</span>
                        <date-picker
                          :inputAttributes="{ readonly: true }"
                          :format="'MM/DD/YYYY'"
                          :value-type="'MM/DD/YYYY'"
                          v-model="dateEndFilter"
                          placeholder="MM/DD/YYYY"
                        >
                        </date-picker>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="lr-modal-footer lr-modal-footer--split">
                  <button type="button" @click="resetFilters" class="btn lr-btn-ghost" data-dismiss="modal" aria-label="Reset">
                    <i class="bx bx-reset"></i> Reset
                  </button>
                  <button type="button" @click="filterEntities" class="btn btn-primary lr-modal-btn" data-dismiss="modal" aria-label="Apply Filters">
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          </div>
          <!-- Filter Model : END -->

          <!-- Table card : START -->
          <div class="lr-card">
            <!-- Loading overlay (same as Inventory): shown for every load, search, filter and page change -->
            <div v-if="isTableLoading" class="zd-deal-loading-overlay">
              <div class="zd-loading-indicator-card">
                <i class="bx bx-loader-alt bx-spin"></i>
                <span>Loading DVIs...</span>
              </div>
            </div>
            <div class="table-responsive lr-table-wrap check-bulk" :class="getCompact ? 'compact' : ''">
              <table id="table-extended-transactions" class="lr-table list-page-content-p mt-0 mb-0">
                <thead>
                  <tr>
                    <th class="lr-col-check" id="d-list">
                      <label class="lr-custom-chk-container">
                        <input
                          class="select_check lr-custom-chk-input"
                          type="checkbox"
                          v-model="bulk_select"
                          :true-value="'1'"
                          :false-value="'0'"
                          aria-label="Select all DVIs on this page"
                        />
                        <span class="lr-custom-chk-box"></span>
                      </label>
                    </th>
                    <template v-for="element in list">
                      <th
                        :class="{
                          'lr-col-wide': element.header == 'TITLE',
                          'is-sorted': getSortColumn.hasOwnProperty(element.column),
                        }"
                        :key="element.header"
                        v-if="element.visibility == '1'"
                      >
                        <span class="lr-sort" v-if="getSortColumn.hasOwnProperty(element.column)">
                          <span
                            @click="updateSortColumn(element.column, 'ASC')"
                            v-if="getSortColumn[element.column] == 'DESC'"
                            title="Sorted descending — click to sort ascending"
                            >{{ formatHeader(element.header) }}
                            <i class="bx bx-down-arrow-alt"></i>
                          </span>
                          <span
                            @click="updateSortColumn(element.column, 'DESC')"
                            v-else-if="getSortColumn[element.column] == 'ASC'"
                            title="Sorted ascending — click to sort descending"
                            >{{ formatHeader(element.header) }}
                            <i class="bx bx-up-arrow-alt"></i>
                          </span>
                        </span>
                        <span class="lr-sort" @click="updateSortColumn(element.column, 'ASC')" v-else title="Sort"
                          >{{ formatHeader(element.header) }}
                          <i class="bx bx-sort lr-sort-idle"></i>
                        </span>
                      </th>
                    </template>
                    <th class="lr-col-actions"></th>
                  </tr>
                </thead>
                <tbody>
                  <d-v-i-item
                    v-for="item in getEntities"
                    :item="item"
                    :allUsers="allUsers"
                    :childCheck="bulk_select"
                    v-bind:key="item.id + '_item_listing_view'"
                  ></d-v-i-item>
                  <tr v-if="!isTableLoading && getEntities.length == 0" class="lr-empty-row">
                    <td>
                      <list-empty
                        noun="DVIs"
                        icon="bx-list-check"
                        :failed="loadFailed"
                        :search="getSearch ? getSearchString : ''"
                        :filters="Boolean(getFilterState)"
                        :view="getViewTitle"
                        @clear-search="clearSearch"
                        @clear-filters="resetFilters"
                      ></list-empty>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Navigation Pagination : START -->
            <div class="lr-footer">
              <div class="lr-footer-info" id="table-extended-transactions_info" role="status" aria-live="polite">
                <template v-if="totalRecords > 0">
                  Showing {{ rangeStart }}–{{ rangeEnd }} of {{ totalRecords }} DVIs
                </template>
                <template v-else>Total Records 0</template>
              </div>
              <div class="lr-footer-right">
                <ul class="lr-pagination" id="table-extended-transactions_paginate">
                  <li>
                    <button type="button" class="lr-page-btn" :disabled="getPager.previous == null" @click="paginationWithUrl(getPager.previous)" aria-label="Previous page">
                      <i class="bx bx-chevron-left"></i>
                    </button>
                  </li>
                  <li v-for="(n, idx) in pageList" :key="'nav_id' + idx">
                    <span v-if="n === '…'" class="lr-page-gap">…</span>
                    <button v-else type="button" class="lr-page-btn" :class="{ active: n === getCurrentPage }" @click="pagination(n)">{{ n }}</button>
                  </li>
                  <li>
                    <button type="button" class="lr-page-btn" :disabled="getPager.next == null || getEntities.length == 0" @click="paginationWithUrl(getPager.next)" aria-label="Next page">
                      <i class="bx bx-chevron-right"></i>
                    </button>
                  </li>
                </ul>
                <label class="lr-per-page" id="table-extended-transactions_length">
                  <span>Rows per page</span>
                  <span class="lr-select-wrap">
                    <select v-model="getNumberOfEntities" name="table-extended-transactions_length" aria-controls="table-extended-transactions" class="lr-select lr-select-sm">
                      <option value="25">25</option>
                      <option value="50">50</option>
                      <option value="100">100</option>
                      <option value="200">200</option>
                      <option value="250">250</option>
                    </select>
                    <i class="bx bx-chevron-down lr-chevron"></i>
                  </span>
                </label>
              </div>
            </div>
            <!-- Navigation Pagination : END -->
          </div>
          <!-- Table card : END -->
        </section>
      </form>
    </div>
    <d-v-i-snap-shot></d-v-i-snap-shot>
  </div>
  <!-- END: Content-->
</template>
<script>
import FiltersButton from "../Common/FiltersButton.vue";
import HeaderSearch from "../Common/HeaderSearch.vue";
import ListEmpty from "../Common/ListEmpty.vue";
import AppliedFiltersMixin from "../../mixins/appliedFilters";
import ListKpiCards from "../Common/ListKpiCards.vue";
import draggable from "vuedraggable";
import DVIItem from "./DVIItem";
import { mapGetters, mapActions } from "vuex";
import vSelect from "vue-select";
import DatePicker from "../Common/DatePickerAdapter.vue";
import "vue-datepicker-next/index.css";
import DVISnapShot from "./DVISnapShot.vue";
import SmartViewMixin from "../../mixins/smartView";

export default {
  name: "DVIList",
  components: {
    FiltersButton,
    HeaderSearch,
    ListEmpty,
    ListKpiCards,
    DVIItem,
    draggable,
    "v-select": vSelect,
    DatePicker,
    DVISnapShot,
  },
  data() {
    return {
      load: false,
      digital_vehicle_inspection_listing: "",
      pager: "",
      digital_vehicle_inspection_view_id: 1,
      dragging: true,
      sort_column: { created_at: "DESC" },
      form: {
        source: "",
        status: "",
      },

      api_entity_listing_attribute: "digital_vehicle_inspection_listing",
      api_entity_view_id_attribute: "digital_vehicle_inspection_view_id",
      api_entity_views_attribute: "digital_vehicle_inspection_views",
      api_entity_bulk_ids_attribute: "digital_vehicle_inspection_ids",
      entity_view_route_slug: "/api/business/dvi/views",
      entity_index_route_slug: "/api/business/dvi",
      entity_bulk_deletion_route_slug: "/api/business/dvi/deletes",
      entity_bulk_update_route_slug: "",
      user_entity_route_slug: "/api/business/user/dvi",
      entity_label: "DVI",
    };
  },
  mixins: [SmartViewMixin, AppliedFiltersMixin],
  computed: {
    ...mapGetters("dVI", ["getIds", "getStatuses"]),
    ...mapGetters("dVIView", [
      "list",
      "getViewId",
      "getViewTitle",
      "getEntities",
      "getPager",
      "getSortColumn",
      "getLoadState",
      "getEntitiesCount",
      "getCurrentPage",
      "getCurrentEntity",
      "getSearchString",
      "getSearch",
      "getCompact",
      "getFilters",
      "getFilterState",
    ]),
    ...mapGetters("users", ["allUsers"]),
    /** Number cards on top of the page */
    kpiCards() {
      return [
        { label: "Total DVIs", value: this.totalRecords, icon: "bx-list-check", color: "blue" },
        this.kpiCard("Incomplete", "bx-time-five", "orange", (row) => row.status === "INCOMPLETE"),
        this.kpiCard("Complete", "bx-check-circle", "green", (row) => row.status === "COMPLETE"),
        this.kpiCard("Archived", "bx-archive", "purple", (row) => row.status === "ARCHIVE"),
      ];
    },
    totalRecords() {
      return this.getPager && this.getPager.total ? parseInt(this.getPager.total) : 0;
    },
    rangeStart() {
      if (this.totalRecords == 0) return 0;
      return (parseInt(this.getCurrentPage) - 1) * parseInt(this.getEntitiesCount) + 1;
    },
    rangeEnd() {
      return Math.min(this.rangeStart + this.getEntities.length - 1, this.totalRecords);
    },
    // Filters that are on: names in the tooltip of the Filters button
    appliedFilters() {
      return this.describeFilters([
        { key: "status", label: "Status", text: this.formatHeader },
        { key: "assignee", label: "Assignee", text: (id) => this.filterUserName(id, this.allUsers) },
        { key: "date", label: "Date", range: true },
      ]);
    },
    visibleColumnCount() {
      return this.list.filter((element) => element.visibility == "1").length;
    },
    /** Page numbers with gaps, e.g. [1, 2, 3, 4, 5, "…", 19] */
    pageList() {
      const total = parseInt(this.getPager.pageCount) || 0;
      const current = parseInt(this.getCurrentPage) || 1;
      if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
      const pages = [1];
      let start = Math.max(2, current - 1);
      let end = Math.min(total - 1, current + 1);
      if (current <= 4) {
        start = 2;
        end = 5;
      } else if (current >= total - 3) {
        start = total - 4;
        end = total - 1;
      }
      if (start > 2) pages.push("…");
      for (let n = start; n <= end; n++) pages.push(n);
      if (end < total - 1) pages.push("…");
      pages.push(total);
      return pages;
    },
    dragOptions() {
      return {
        animation: 0,
        group: "description",
        disabled: false,
        ghostClass: "ghost",
      };
    },
    assigneeFilter: {
      get() {
        return this.getFilters.assignee;
      },
      set(value) {
        this.commitFilters({ name: "assignee", value: value || "" });
      },
    },
    statusFilter: {
      get() {
        return this.getFilters.status;
      },
      set(value) {
        this.commitFilters({ name: "status", value: value || "" });
      },
    },
    dateStartFilter: {
      get() {
        return this.getFilters.date_start;
      },
      set(value) {
        this.commitFilters({ name: "date_start", value: value });
      },
    },
    dateEndFilter: {
      get() {
        return this.getFilters.date_end;
      },
      set(value) {
        this.commitFilters({ name: "date_end", value: value });
      },
    },
  },
  methods: {
    ...mapActions("dVI", ["removeEveryId"]),
    /** "STOCK#" -> "Stock#", "FIRST NAME" -> "First Name", keeps short acronyms (VIN) as-is */
    formatHeader(header) {
      if (!header) return "";
      return String(header)
        .split(" ")
        .map((word) =>
          word.length <= 3 && word === word.toUpperCase() && word !== "NO"
            ? word
            : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join(" ");
    },
    /** Quick filters above the table: same filters as the popup, applied right away */
    applyQuickFilters() {
      const hasFilter = Object.values(this.getFilters).some((value) => value);
      this.clearBulkSelection();
      if (hasFilter) {
        this.filterEntities();
      } else {
        this.resetFilters();
      }
    },
    clearBulkSelection() {
      this.bulk_select = "0";
      this.removeEveryId();
    },
    ...mapActions("dVIView", [
      "updateView",
      "commitViewId",
      "commitViewTitle",
      "commitViewEntities",
      "commitViewPager",
      "commitSortColumn",
      "commitLoadState",
      "commitEntitiesCount",
      "commitCurrentPage",
      "commitRequestUrl",
      "commitSearchState",
      "commitSearchString",
      "commitCompactFlag",
      "commitFilters",
      "commitFilterState",
    ]),
    ...mapActions("users", ["getAllUsers"]),
    resetFilterProperties() {
      this.commitFilterState(false);
      this.commitFilters({ name: "status", value: "" });
      this.commitFilters({ name: "assignee", value: "" });
      this.commitFilters({ name: "date_start", value: null });
      this.commitFilters({ name: "date_end", value: null });
    },
  },
  created() {
    this.entityViews();
    this.currentUserSelectedViewEntityListing();
  },
  mounted() {
    this.getAllUsers();
    // the row we came back from is highlighted by the item component (row-last-viewed)
  },
};
</script>

<style lang="scss">
/* DVI listing uses the same lr-* look as Leads, Deals and Customers (rules live in LeadResponseList.vue) */
#dvi-list-section {
  padding-left: 0;
  padding-right: 0;
  .lr-page {
    padding: 54px 12px 0.85rem; /* same side gap as Inventory and Leads */
    width: 100%;
    margin: 0;
  }
  .lr-kpi-row,
  .lr-toolbar,
  .lr-bulkbar,
  .lr-card {
    margin-left: 0;
    margin-right: 0;
  }
}

#dvi-list-section .lr-card { position: relative; }
#dvi-list-section .lr-table-wrap { min-height: 320px; }
#dvi-list-section .zd-deal-loading-overlay {
  position: absolute; top: 0; left: 0; right: 0; bottom: 0; z-index: 50;
  background: rgba(255, 255, 255, 0.76); backdrop-filter: blur(2px);
  display: flex; align-items: center; justify-content: center; border-radius: 12px;
  .zd-loading-indicator-card {
    display: inline-flex; align-items: center; gap: 0.65rem; padding: 0.85rem 1.6rem;
    background: #fff; border: 1px solid #e5e7eb; border-radius: 10px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
    color: #374151; font-size: 0.959rem; font-weight: 600;
    i { font-size: 1.464rem; color: #5a8dee; }
  }
}
</style>

