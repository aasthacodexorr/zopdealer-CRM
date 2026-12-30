<template>
  <!-- BEGIN: Content-->
  <div class="app-content content">
    <div class="content-overlay"></div>
    <!-- form layout section start -->
    <div class="content-body" id="deal-list-section">
      <form class="webapp-form">
        <section id="table-transactions" class="lr-page">
          <!-- Search: shows in the top header (phones: on top of the page), see Common/HeaderSearch.vue.
               Off while rows are selected, as before: a new list would hide the selected rows -->
          <header-search
            v-model="searchString"
            wait="1000ms"
            :loading="isTableLoading"
            :disabled="getIds.length > 0"
            disabled-title="Cancel the selection to search"
            placeholder="Search customer, stock # or VIN..."
            @search="searchAction"
            @clear="clearSearch"
          ></header-search>

          <!-- KPI strip + actions : START -->
          <div class="lr-kpi-row">
            <div class="lr-kpi-strip">
              <div class="lr-kpi-item is-active">
                <span class="lr-kpi-icon lr-kpi-icon--blue"><i class="bx bx-purchase-tag"></i></span>
                <div class="lr-kpi-text">
                  <div class="lr-kpi-value">{{ totalRecords }}</div>
                  <div class="lr-kpi-label">Total Deals</div>
                </div>
                <i class="bx bx-chevron-right lr-kpi-chevron"></i>
              </div>
              <div class="lr-kpi-item">
                <span class="lr-kpi-icon lr-kpi-icon--purple"><i class="bx bx-folder-open"></i></span>
                <div class="lr-kpi-text">
                  <div class="lr-kpi-value">{{ dealKpiCounts.open }}</div>
                  <div class="lr-kpi-label">Open</div>
                </div>
              </div>
              <div class="lr-kpi-item">
                <span class="lr-kpi-icon lr-kpi-icon--green"><i class="bx bx-check-circle"></i></span>
                <div class="lr-kpi-text">
                  <div class="lr-kpi-value">{{ dealKpiCounts.delivered }}</div>
                  <div class="lr-kpi-label">Delivered</div>
                </div>
              </div>
              <div class="lr-kpi-item">
                <span class="lr-kpi-icon lr-kpi-icon--red"><i class="bx bx-x-circle"></i></span>
                <div class="lr-kpi-text">
                  <div class="lr-kpi-value">{{ dealKpiCounts.closedLost }}</div>
                  <div class="lr-kpi-label">Lost / Cancelled</div>
                </div>
              </div>
            </div>
            <div class="lr-header-actions">
              <router-link
                :to="{ name: 'deal-create' }"
                class="btn btn-primary lr-primary-btn"
                exact
              >
                <i class="bx bx-plus"></i> Create New Deal
              </router-link>
            </div>
          </div>
          <!-- KPI strip + actions : END -->

          <!-- Toolbar : START -->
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
                <span>{{ selected_deal_view }}</span>
                <i class="bx bx-chevron-down lr-chevron"></i>
              </button>
              <div class="dropdown-menu lr-views-menu" aria-labelledby="dropdownMenuButton">
                <p class="lr-menu-heading">Default Views</p>
                <a
                  class="dropdown-item lr-view-item"
                  :class="{ 'is-current': deal_view.id == getViewId }"
                  v-for="deal_view in getDefaultViews"
                  :key="deal_view.id"
                  ><span class="flex-fill" @click="changeDealView(deal_view.id)">{{
                    $helpers.truncate(deal_view.header, 25, "...")
                  }}</span
                  ><router-link
                    class="lr-view-edit"
                    :to="{ name: 'deal-view-update', params: { id: deal_view.id } }"
                    exact
                    :key="`default_default_view_${deal_view.id}`"
                    title="Edit view"
                  >
                    <i class="bx bx-edit-alt smart-view-edit-action"></i>
                  </router-link
                ></a>
                <p class="lr-menu-heading">Custom Views</p>
                <div class="lr-views-scroll">
                  <a
                    class="dropdown-item lr-view-item"
                    :class="{ 'is-current': deal_view.id == getViewId }"
                    v-for="deal_view in getCustomViews"
                    :key="deal_view.id"
                    ><span class="flex-fill" @click="changeDealView(deal_view.id)">{{
                      $helpers.truncate(deal_view.header, 25, "...")
                    }}</span
                    ><router-link
                      class="lr-view-edit"
                      :to="{ name: 'deal-view-update', params: { id: deal_view.id } }"
                      exact
                      :key="`deal_custom_view_${deal_view.id}`"
                      title="Edit view"
                    >
                      <i class="bx bx-edit-alt smart-view-edit-action"></i>
                    </router-link
                  ></a>
                  <p class="lr-menu-empty" v-if="getCustomViews.length == 0">No custom views yet</p>
                </div>
                <div class="lr-menu-footer">
                  <router-link
                    :to="{ name: 'deal-view-create' }"
                    class="btn btn-primary btn-sm w-100"
                    exact
                  >
                    + New Custom View
                  </router-link>
                </div>
              </div>
            </div>

            <filters-button :applied="appliedFilters" @remove="resetFilters"></filters-button>

            <!-- Quick filters (share state with the Filters modal) -->
            <div class="lr-select-wrap d-none d-lg-block">
              <select
                class="lr-select"
                v-model="statusFilter"
                @change="applyQuickFilters"
                aria-label="Filter by status"
              >
                <option value="">All Statuses</option>
                <option v-for="status in getDealStatuses" :key="`qf_status_${status}`" :value="status">
                  {{ status }}
                </option>
              </select>
              <i class="bx bx-chevron-down lr-chevron"></i>
            </div>
            <div class="lr-select-wrap d-none d-lg-block">
              <select
                class="lr-select"
                v-model="typeFilter"
                @change="applyQuickFilters"
                aria-label="Filter by type"
              >
                <option value="">All Types</option>
                <option value="Cash">Cash</option>
                <option value="Financed">Financed</option>
              </select>
              <i class="bx bx-chevron-down lr-chevron"></i>
            </div>
            <div class="lr-select-wrap d-none d-xl-block">
              <select
                class="lr-select"
                v-model="salespersonFilter"
                @change="applyQuickFilters"
                aria-label="Filter by salesperson"
              >
                <option value="">All Salespeople</option>
                <option v-for="user in allUsers" :key="`qf_user_${user.user_id}`" :value="user.user_id">
                  {{ user.name }}
                </option>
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
              <router-link
                :to="{ name: 'deal-import' }"
                class="lr-icon-btn"
                title="Quick Deal Import"
                exact
              >
                <i class="bx bx-upload"></i>
              </router-link>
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
            class="modal fade text-left"
            id="filters"
            tabindex="-1"
            role="dialog"
            aria-labelledby="myModalLabel19"
            aria-hidden="true"
          >
            <div
              class="modal-dialog modal-dialog-centered modal-dialog-scrollable"
              role="document"
            >
              <div class="modal-content" id="filterInventoryModel">
                <div class="modal-header pl-1 pr-1">
                  <h3 class="content-header-title">Filters</h3>
                  <button
                    type="button"
                    class="close"
                    data-dismiss="modal"
                    aria-label="Close"
                  >
                    <i class="bx bx-x"></i>
                  </button>
                </div>
                <div class="modal-body">
                  <div class="row">
                    <!-- type : START -->
                    <div class="col-md-5">
                      <label>Type</label>
                    </div>
                    <div class="col-md-7 form-group">
                      <v-select
                        id="filter-type"
                        placeholder="Type"
                        v-model="typeFilter"
                        clearable
                        :options="['Cash', 'Financed']"
                      >
                      </v-select>
                    </div>
                    <!-- type : END -->

                    <!-- status : START -->
                    <div class="col-md-5">
                      <label>Status</label>
                    </div>
                    <div class="col-md-7 form-group">
                      <v-select
                        id="filter-status"
                        placeholder="Status"
                        v-model="statusFilter"
                        clearable
                        :options="getDealStatuses"
                      >
                      </v-select>
                    </div>
                    <!-- status : END -->

                    <!-- rt-whl : START -->
                    <div class="col-md-5">
                      <label>RT-WHL</label>
                    </div>
                    <div class="col-md-7 form-group">
                      <v-select
                        id="filter-rt-whl"
                        placeholder="RT-WHL"
                        v-model="rtWhlFilter"
                        clearable
                        :options="[
                          { label: 'Retail', value: '0' },
                          { label: 'Wholesale', value: '1' },
                        ]"
                        :reduce="(option) => option.value"
                        label="label"
                      >
                      </v-select>
                    </div>
                    <!-- rt-whl : END -->

                    <!-- approved_by: START -->
                    <div class="col-md-5">
                      <label>Approved By</label>
                    </div>
                    <div class="col-md-7 form-group">
                      <v-select
                        id="filter-status"
                        placeholder="Approved By"
                        v-model="approvedByFilter"
                        clearable
                        :options="allUsers"
                        :reduce="(user) => user.user_id"
                        label="name"
                      >
                      </v-select>
                    </div>
                    <!-- approved_by : END -->

                    <!-- salesperson: START -->
                    <div class="col-md-5">
                      <label>Salesperson</label>
                    </div>
                    <div class="col-md-7 form-group">
                      <v-select
                        id="filter-salesperson"
                        placeholder="Salesperson"
                        v-model="salespersonFilter"
                        clearable
                        :options="allUsers"
                        :reduce="(user) => user.user_id"
                        label="name"
                      >
                      </v-select>
                    </div>
                    <!-- salesperson : END -->

                    <!-- date filter : START -->
                    <div class="col-md-12">
                      <label>Deal Date Range</label>
                    </div>
                    <div class="col-md-6 form-group">
                      <fieldset
                        class="has-icon-left"
                        style="position: relative"
                      >
                        <date-picker
                          :format="'MM/DD/YYYY'"
                          :value-type="'MM/DD/YYYY'"
                          v-model="dateStartFilter"
                          style="border: 1px solid #eee"
                        >
                        </date-picker>
                      </fieldset>
                    </div>
                    <div class="col-md-6 form-group">
                      <fieldset
                        class="has-icon-left"
                        style="position: relative"
                      >
                        <date-picker
                          style="border: 1px solid #eee"
                          :format="'MM/DD/YYYY'"
                          :value-type="'MM/DD/YYYY'"
                          v-model="dateEndFilter"
                        >
                        </date-picker>
                      </fieldset>
                    </div>
                    <!-- date filter  : END -->

                    <!-- delivery date: START -->
                    <div class="col-md-12">
                      <label>Delivery Date Range</label>
                    </div>
                    <div class="col-md-6 form-group">
                      <fieldset
                        class="has-icon-left"
                        style="position: relative"
                      >
                        <date-picker
                          :format="'MM/DD/YYYY'"
                          :value-type="'MM/DD/YYYY'"
                          v-model="dateDeliveryStartFilter"
                          style="border: 1px solid #eee"
                        >
                        </date-picker>
                      </fieldset>
                    </div>
                    <div class="col-md-6 form-group">
                      <fieldset
                        class="has-icon-left"
                        style="position: relative"
                      >
                        <date-picker
                         
                          style="border: 1px solid #eee"
                          :format="'MM/DD/YYYY'"
                          :value-type="'MM/DD/YYYY'"
                          v-model="dateDeliveryEndFilter"
                        >
                        </date-picker>
                      </fieldset>
                    </div>
                    <!-- delivery date : END -->

                    <div class="col-xs-12 p-1"></div>

                    <div class="col-sm-12 d-flex justify-content-left pb-1">
                      <button
                        type="close"
                        @click="filterDeal"
                        class="btn btn-primary mr-1 mt-1"
                        data-dismiss="modal"
                        aria-label="Close"
                      >
                        Apply Filters
                      </button>
                      <button
                        type="close"
                        @click="resetFilters"
                        class="btn btn-light-secondary mr-1 mt-1"
                        data-dismiss="modal"
                        aria-label="Reset"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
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
                <span>Loading deals...</span>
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
                          aria-label="Select all deals on this page"
                        />
                        <span class="lr-custom-chk-box"></span>
                      </label>
                    </th>
                    <template v-for="element in list">
                      <th
                        :class="{
                          'lr-col-wide': element.header == 'EMAIL' || element.header == 'STATUS',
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
                    <deal-item
                      v-for="item in getEntities"
                      :allUsers="allUsers"
                      :item="item"
                      :childCheck="bulk_select"
                      v-bind:key="item.id + '_item_listing_view'"
                    ></deal-item>
                    <tr v-if="!isTableLoading && getEntities.length == 0" class="lr-empty-row">
                      <td>
                        <list-empty
                          noun="deals"
                          icon="bx-purchase-tag"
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
            <!-- datatable ends -->

            <!-- Navigation Pagination : START -->
            <div class="lr-footer">
              <div class="lr-footer-info" id="table-extended-transactions_info" role="status" aria-live="polite">
                <template v-if="totalRecords > 0">
                  Showing {{ rangeStart }}–{{ rangeEnd }} of {{ totalRecords }} deals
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
                      <option value="10">10</option>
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
        <!-- form layout section end -->
      </form>
    </div>
  </div>
  <!-- END: Content-->
</template>
<script>
import FiltersButton from "../Common/FiltersButton.vue";
import HeaderSearch from "../Common/HeaderSearch.vue";
import ListEmpty from "../Common/ListEmpty.vue";
import AppliedFiltersMixin from "../../mixins/appliedFilters";
import ListLoaderMixin from "../../mixins/listLoader";
import draggable from "vuedraggable";
import DealItem from "./DealItem";
import { mapGetters, mapActions } from "vuex";
import vSelect from "vue-select";
import DatePicker from "../Common/DatePickerAdapter.vue";
import "vue-datepicker-next/index.css";


export default {
  name: "DealList",
  mixins: [ListLoaderMixin, AppliedFiltersMixin],
  components: {
    FiltersButton,
    HeaderSearch,
    ListEmpty,
    DealItem,
    draggable,
    "v-select": vSelect,
    DatePicker,
  },
  data() {
    return {
      load: false,
      single_search_deal: null,
      page: 1,
      number_of_items: 25,
      bulk_select: "0",
      deal_heading: "All Deals",
      deal_listing: "",
      deals: [],
      pager: "",
      deal_views: [],
      deal_view_id: 1,
      dragging: true,
      deal_view_flag: 1,
      deal_view_default: [],
      sort_column: { created_at: "DESC" },
      form: {
        source: "",
        status: "",
      },
    };
  },
  watch: {
    single_search_deal: function (newVal, oldVal) {
      if (newVal.hasOwnProperty("id")) {
        if (!isNaN(newVal.id)) {
          this.$router.push({ name: "deal-update", params: { id: newVal.id } });
        }
      }
    },
  },
  computed: {
    ...mapGetters("deal", ["getIds", "getDealStatuses"]),
    ...mapGetters("dealView", [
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
    totalRecords() {
      return this.getPager && this.getPager.total ? parseInt(this.getPager.total) : 0;
    },
    dealKpiCounts() {
      const list = Array.isArray(this.getEntities) ? this.getEntities : [];
      let open = 0,
        delivered = 0,
        closedLost = 0;
      for (let i = 0; i < list.length; i++) {
        const s = String((list[i] && list[i].status) || "").trim().toLowerCase();
        if (s === "open") open++;
        else if (s === "delivered") delivered++;
        else if (s === "lost" || s === "cancelled") closedLost++;
      }
      return { open, delivered, closedLost };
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
        { key: "type", label: "Type" },
        { key: "status", label: "Status" },
        { key: "retail_or_wholesale_flag", label: "RT-WHL" },
        { key: "approved_by", label: "Approved By", text: (id) => this.filterUserName(id, this.allUsers) },
        { key: "salesperson", label: "Salesperson", text: (id) => this.filterUserName(id, this.allUsers) },
        { key: "date", label: "Deal Date", range: true },
        { key: "delivery_date", label: "Delivery Date", range: true },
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
    getDefaultViews() {
      return this.deal_views.filter((view) => view.default == "1");
    },
    getCustomViews() {
      return this.deal_views.filter((view) => view.default == "0");
    },
    dragOptions() {
      return {
        animation: 0,
        group: "description",
        disabled: false,
        ghostClass: "ghost",
      };
    },
    selected_deal_view() {
      return this.getViewTitle.length > 12
        ? this.getViewTitle.substring(0, 12 - 3) + "..."
        : this.getViewTitle;
    },
    getNumberOfEntities: {
      get() {
        return this.getEntitiesCount;
      },
      set(value) {
        this.commitEntitiesCount(value);
        this.pagination();
      },
    },
    typeFilter: {
      get() {
        return this.getFilters.type;
      },
      set(value) {
        this.commitFilters({ name: "type", value: value });
      },
    },
    rtWhlFilter: {
      get() {
        return this.getFilters.retail_or_wholesale_flag;
      },
      set(value) {
        this.commitFilters({ name: "retail_or_wholesale_flag", value: value });
      },
    },
    salespersonFilter: {
      get() {
        return this.getFilters.salesperson;
      },
      set(value) {
        this.commitFilters({ name: "salesperson", value: value });
      },
    },
    approvedByFilter: {
      get() {
        return this.getFilters.approved_by;
      },
      set(value) {
        this.commitFilters({ name: "approved_by", value: value });
      },
    },
    statusFilter: {
      get() {
        return this.getFilters.status;
      },
      set(value) {
        this.commitFilters({ name: "status", value: value });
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
    dateDeliveryStartFilter: {
      get() {
        return this.getFilters.delivery_date_start;
      },
      set(value) {
        this.commitFilters({ name: "delivery_date_start", value: value });
      },
    },
    dateDeliveryEndFilter: {
      get() {
        return this.getFilters.delivery_date_end;
      },
      set(value) {
        this.commitFilters({ name: "delivery_date_end", value: value });
      },
    },
    searchString: {
      get() {
        return this.getSearchString;
      },
      set(value) {
        this.commitSearchString(value);
      },
    },
  },
  methods: {
    ...mapActions("deal", ["removeEveryId"]),
    ...mapActions("dealView", [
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
    searchAction(value, e) {
      if (value.length >= 3) {
        this.commitSearchState(true);
        this.searchDeals(this.getSearchString);
      } else {
        if (this.getSearch) {
          this.commitSearchState(false);
          // Filters stay on when only the search is cleared
          if (this.getFilterState) {
            this.filterDeal();
          } else {
            this.dealListing(true);
          }
        }
      }
    },
    searchDeals(search) {
      let url = window.location.origin;
      url += `/api/business/deals?all=true`;

      url += `&search=${this.getSearchString}`;

      if (this.getFilterState) {
        for (const key in this.getFilters) {
          if (this.getFilters.hasOwnProperty(key)) {
            if (this.getFilters[key]) {
              url += `&zm_${key}[]=${this.getFilters[key]}`;
            }
          }
        }
      }

      const requestId = this.startListRequest();
      this.withLoader(axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.deal_listing);
        this.commitRequestUrl(url);

        let pager = response.data.pager;
        pager.next =
          pager.next == null ? null : "/api" + pager.next.split("api")[1];
        pager.previous =
          pager.previous == null
            ? null
            : "/api" + pager.previous.split("api")[1];

        this.commitViewPager(pager);
        this.commitCurrentPage(parseInt(pager.currentPage));
        this.commitEntitiesCount(parseInt(pager.perPage));
        this.commitSortColumn(JSON.parse(JSON.stringify(response.data.sort)));

        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: `Search for ${search} has been completed.`,
        });
      }), requestId);
    },
    /** "SALES PERSON" -> "Sales Person", keeps short acronyms like VIN as-is */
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
    /** Toolbar dropdowns reuse the same filter state as the Filters modal. */
    applyQuickFilters() {
      const hasFilter = Object.values(this.getFilters).some((value) => value);
      this.clearBulkSelection();
      if (hasFilter) {
        this.filterDeal();
      } else {
        this.resetFilters();
      }
    },
    changeCompact() {
      this.commitCompactFlag(!this.getCompact);
    },
    unsavedView() {
      const vm = this;
      //check for the flag if flag is 0 that means the pop up is there and dont do any thing.
      // If flag is 1 that means reset the value to 0, show the popup
      if (this.deal_view_flag == 1) {
        this.deal_view_flag = 0;
        this.$swal({
          showConfirmButton: true,
          showCancelButton: true,
          cancelButtonText: "Revert",
          confirmButtonText: "Save",
          toast: true,
          position: "bottom",
          text: "Do you like the view ? Save It.",
        }).then((result) => {
          if (result.hasOwnProperty("dismiss")) {
            this.updateView(JSON.parse(JSON.stringify(this.deal_view_default)));
          } else if (result.hasOwnProperty("value") && result.value) {
            //Save the inventory view.
            let formData = new FormData();
            formData.append("view", JSON.stringify(vm.list));
            axios({
              method: "post",
              data: formData,
              headers: {
                Authorization: "Bearer " + window.$cookies.get("_token"),
              },
              url:
                window.location.origin +
                `/api/business/deals/views/update/${this.getViewId}`,
            }).then((response) => {
              this.$swal({
                showConfirmButton: false,
                icon: "success",
                toast: true,
                timer: 2000,
                position: "bottom",
                title: "Deal View Updated.",
              });
            });
          }
          this.deal_view_flag = 1;
        });
      }
    },
    updateSortColumn(column, order) {
      if (this.getSearch || this.getFilterState) {
        this.$swal({
          showConfirmButton: false,
          icon: "error",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: "Sort order for view cannot be updated while searching.",
        });
        return;
      }

      const vm = this;
      let formData = new FormData();
      vm.sort_column = {};
      vm.sort_column[column] = order;
      formData.append("sort", JSON.stringify(vm.sort_column));
      axios({
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url:
          window.location.origin +
          `/api/business/deals/views/update/${this.getViewId}`,
      }).then((response) => {
        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: "Deal View Changed.",
        });

        this.commitLoadState(false);
        vm.dealListing();
      });
    },
    filterDeal() {
      let vm = this;
      let url = window.location.origin;
      url += `/api/business/deals?all=true`;

      if (this.getSearch) {
        url += `&search=${this.getSearchString}`;
      }

      for (const key in this.getFilters) {
        if (this.getFilters.hasOwnProperty(key)) {
          if (this.getFilters[key]) {
            url += `&zm_${key}[]=${this.getFilters[key]}`;
          }
        }
      }
      // Marked as filtered right away, so a search typed while this loads keeps the filters
      const wasFiltered = this.getFilterState;
      this.commitFilterState(true);
      const requestId = this.startListRequest();
      this.withLoader(axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.deal_listing);
        this.commitRequestUrl(url);

        let pager = response.data.pager;
        pager.next =
          pager.next == null ? null : "/api" + pager.next.split("api")[1];
        pager.previous =
          pager.previous == null
            ? null
            : "/api" + pager.previous.split("api")[1];

        this.commitViewPager(pager);
        this.commitCurrentPage(parseInt(pager.currentPage));
        this.commitEntitiesCount(parseInt(pager.perPage));
        this.commitSortColumn(JSON.parse(JSON.stringify(response.data.sort)));

        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: `Deal has been filtered.`,
        });
      }), requestId).catch((error) => {
        if (this.isLatestListRequest(requestId)) this.commitFilterState(wasFiltered);
        throw error;
      });
    },
    resetFilters() {
      this.commitFilters({ name: "type", value: "" });
      this.commitFilters({ name: "retail_or_wholesale_flag", value: "" });
      this.commitFilters({ name: "status", value: "" });
      this.commitFilters({ name: "approved_by", value: "" });
      this.commitFilters({ name: "salesperson", value: "" });
      this.commitFilters({ name: "date_start", value: null });
      this.commitFilters({ name: "date_end", value: null });
      this.commitFilters({ name: "delivery_date_start", value: null });
      this.commitFilters({ name: "delivery_date_end", value: null });

      if (this.getSearch) {
        this.searchDeals(this.getSearchString);
      } else {
        this.dealListing(true);
      }

      this.commitFilterState(false);
    },
    changeDealView(id) {
      this.commitSearchString("");
      this.commitSearchState(false);

      this.commitFilterState(false);
      this.commitFilters({ name: "type", value: "" });
      this.commitFilters({ name: "retail_or_wholesale_flag", value: "" });
      this.commitFilters({ name: "status", value: "" });
      this.commitFilters({ name: "approved_by", value: "" });
      this.commitFilters({ name: "salesperson", value: "" });
      this.commitFilters({ name: "date_start", value: null });
      this.commitFilters({ name: "date_end", value: null });
      this.commitFilters({ name: "delivery_date_start", value: null });
      this.commitFilters({ name: "delivery_date_end", value: null });

      this.deal_view_id = id;
      let vm = this;
      this.clearBulkSelection();
      const requestId = this.startListRequest();
      const viewRequestId = ++this.viewRequestId;
      this.withLoader(axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: window.location.origin + `/api/business/deals/views/result/${id}`,
      }).then((response) => {
        // The view (name + columns) is applied even when a search has started meanwhile;
        // only the rows below must come from the newest request
        if (viewRequestId === this.viewRequestId) {
          this.commitViewId(response.data.deal_view_id);
          this.commitViewTitle(response.data.header);
          this.updateView(Object.values(response.data.view));
          this.deal_view_default = JSON.parse(
            JSON.stringify(Object.values(response.data.view))
          );
          // Remember this view for the user
          axios({
            method: "get",
            headers: {
              Authorization: "Bearer " + window.$cookies.get("_token"),
            },
            url:
              window.location.origin +
              `/api/business/user/deal/update?id=${this.getViewId}`,
          }).then((response) => {
            this.$swal({
              showConfirmButton: false,
              icon: "success",
              toast: true,
              timer: 2000,
              position: "bottom",
              title: "Deal View Changed.",
            });
          });
        }
        if (!this.isLatestListRequest(requestId)) return;

        this.commitViewEntities(response.data.deal_listing);
        this.commitRequestUrl(
          window.location.origin + `/api/business/deals/views/result/${id}`
        );

        let pager = response.data.pager;
        pager.next =
          pager.next == null ? null : "/api" + pager.next.split("api")[1];
        pager.previous =
          pager.previous == null
            ? null
            : "/api" + pager.previous.split("api")[1];

        this.commitViewPager(pager);
        this.commitCurrentPage(parseInt(pager.currentPage));
        this.commitEntitiesCount(parseInt(pager.perPage));

        this.commitSortColumn(JSON.parse(JSON.stringify(response.data.sort)));
      }), requestId);
    },

    pagination(n = 1) {
      const vm = this;
      let url = window.location.origin;

      if (this.getSearch || this.getFilterState) {
        url += `/api/business/deals?all=true`;

        if (this.getSearch) {
          url += `&search=${this.getSearchString}`;
        }

        if (this.getFilterState) {
          for (const key in this.getFilters) {
            if (this.getFilters.hasOwnProperty(key)) {
              if (this.getFilters[key]) {
                url += `&zm_${key}[]=${this.getFilters[key]}`;
              }
            }
          }
        }

        url += `&page=`;
      } else {
        url += `/api/business/deals/views/result/${this.getViewId}?page=`;
      }

      url += n;
      url += "&items=";
      url += this.getEntitiesCount;
      this.clearBulkSelection();

      const requestId = this.startListRequest();
      this.withLoader(axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.deal_listing);
        this.commitRequestUrl(url);

        let pager = response.data.pager;
        pager.next =
          pager.next == null ? null : "/api" + pager.next.split("api")[1];
        pager.previous =
          pager.previous == null
            ? null
            : "/api" + pager.previous.split("api")[1];

        this.commitViewPager(pager);
        this.commitCurrentPage(parseInt(pager.currentPage));
        this.commitEntitiesCount(parseInt(pager.perPage));
      }), requestId);
    },
    paginationWithUrl(url) {
      const vm = this;
      this.clearBulkSelection();
      const requestId = this.startListRequest();
      this.withLoader(axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.deal_listing);
        this.commitRequestUrl(url);

        let pager = response.data.pager;
        pager.next =
          pager.next == null ? null : "/api" + pager.next.split("api")[1];
        pager.previous =
          pager.previous == null
            ? null
            : "/api" + pager.previous.split("api")[1];

        this.commitViewPager(pager);
        this.commitCurrentPage(parseInt(pager.currentPage));
        this.commitEntitiesCount(parseInt(pager.perPage));
      }), requestId);
    },
    dealViews(refresh = false) {
      let vm = this;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: window.location.origin + "/api/business/deals/views",
      }).then((response) => {
        vm.$data.deal_views = response.data.deal_views;
      });
    },
    async dealListing(refresh = false) {
      let vm = this;

      if (refresh || !this.getLoadState) {
        const requestId = this.startListRequest();
        const viewRequestId = ++this.viewRequestId;
        await this.withLoader(axios({
          method: "get",
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
          url: window.location.origin + `/api/business/user/deal`,
        }).then((response) => {
          // The view (name + columns) is applied even when a search has started meanwhile;
          // only the rows below must come from the newest request
          if (viewRequestId === this.viewRequestId) {
            this.commitViewId(response.data.deal_view_id);
            this.commitViewTitle(response.data.header);
            this.updateView(Object.values(response.data.view));
            this.deal_view_default = JSON.parse(
              JSON.stringify(Object.values(response.data.view))
            );
          }
          if (!this.isLatestListRequest(requestId)) return;

          this.commitViewEntities(response.data.deal_listing);
          this.commitRequestUrl(
            window.location.origin + `/api/business/user/deal`
          );

          let pager = response.data.pager;
          pager.next =
            pager.next == null ? null : "/api" + pager.next.split("api")[1];
          pager.previous =
            pager.previous == null
              ? null
              : "/api" + pager.previous.split("api")[1];

          this.commitViewPager(pager);
          this.commitCurrentPage(parseInt(pager.currentPage));
          this.commitEntitiesCount(parseInt(pager.perPage));
          this.commitSortColumn(JSON.parse(JSON.stringify(response.data.sort)));
        }), requestId);

        this.commitLoadState(true);
      }
    },
    clearBulkSelection() {
      /** Toggle through 0 (integer) so row checkboxes always receive the reset, then back to "0" (same as Leads). */
      this.bulk_select = 0;
      this.removeEveryId();
      this.$nextTick(() => {
        this.bulk_select = "0";
      });
    },
    resetBulkColumns() {
      Object.keys(this.form).forEach((key) => {
        this.form[key] = "";
      });
    },
    applyBulkOptions() {
      const vm = this;
      let formData = new FormData();
      formData.append("deal_ids", this.getIds);
      for (const key in this.form) {
        if (this.form.hasOwnProperty(key)) {
          formData.append(key, this.form[key]);
        }
      }

      axios({
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: window.location.origin + `/api/business/deals/updates`,
      })
        .then((response) => {
          this.resetBulkColumns();
          /** Purposefully set to 0 (integer) to fail the prop check so subcomponents become reactive to change */
          vm.$data.bulk_select = 0;

          setTimeout(() => {
            this.pagination(this.getCurrentPage);
            this.$swal({
              showConfirmButton: false,
              icon: "success",
              toast: true,
              timer: 2000,
              position: "bottom",
              title: "Columns Are Updated Successfully.",
            });
          }, 1000);
        })
        .catch(function (error) {
          vm.resetBulkColumns();
          vm.$data.bulk_select = 0;
          setTimeout(() => {
            vm.$swal({
              showConfirmButton: false,
              icon: "error",
              toast: true,
              timer: 2000,
              position: "bottom",
              title: "No Columns Or Rows Were Selected.",
            });
          }, 1000);
        });
    },
    confirmDeleteAction() {
      const vm = this;
      this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Cancel",
        confirmButtonText: "Confirm",
        toast: false,
        position: "center",
        text: "Please confirm if you want to delete the deals.",
      }).then((result) => {
        if (result.isConfirmed) {
          vm.applyBulkDelete();
        }
      });
    },
    applyBulkDelete() {
      const vm = this;
      let formData = new FormData();
      formData.append("deal_ids", this.getIds);
      axios({
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: window.location.origin + `/api/business/deals/deletes`,
      })
        .then((response) => {
          this.resetBulkColumns();
          /** Purposefully set to 0 (integer) to fail the prop check so subcomponents become reactive to change */
          vm.$data.bulk_select = 0;

          setTimeout(() => {
            this.pagination(this.getCurrentPage);
            this.$swal({
              showConfirmButton: false,
              icon: "success",
              toast: true,
              timer: 2000,
              position: "bottom",
              title: "Selected data has been deleted.",
            });
          }, 1000);
        })
        .catch(function (error) {
          vm.resetBulkColumns();
          vm.$data.bulk_select = 0;
          setTimeout(() => {
            vm.$swal({
              showConfirmButton: false,
              icon: "error",
              toast: true,
              timer: 2000,
              position: "bottom",
              title: "There were some errors in deleting data.",
            });
          }, 1000);
        });
    },
    confirmDeleteAction() {
      const vm = this;
      this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Cancel",
        confirmButtonText: "Confirm",
        toast: false,
        position: "center",
        text: "Please confirm if you want to delete the deals.",
      }).then((result) => {
        console.log(result);
        if (result.isDismissed) {
        } else if (result.isConfirmed) {
          vm.applyBulkDelete();
        }
      });
    },
  },
  created() {
    this.dealViews();
    this.dealListing();
  },
  mounted() {
    this.getAllUsers();
    if (Number.isInteger(parseInt(this.getCurrentEntity))) {
      let rows = document.querySelector("#deal_" + this.getCurrentEntity);

      // line is zero-based
      // line is the row number that you want to see into view after scroll
      rows.style.background = "#e7e7e7";
      rows.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  },
};
</script>

<style lang="scss">
#deal-list-section {
  /* even left/right gutters (same on both sides), no extra theme margins */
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
  .vdpComponent {
    height: 3.9em !important;
  }
  .vdpComponent > input {
    padding-left: 2.2em !important;
    line-height: 1.4;
    color: #777;
    background-color: #ffffff !important;
    background-clip: padding-box;
    border: 1px solid #dfe3e7;
    border-radius: 0.267rem;
    font-size: 1.4em;
  }

  .vdpComponent input {
    background: white;
    border: 0px;
  }
  .vdpComponent input:read-only {
    display: inline-block;
    width: 80%;
    background: white !important;
    padding-right: 0em;
    font-size: 1.4em;
    border: 0px;
    padding-left: 0px !important;
    margin-left: 3em !important;
  }

  .vdpComponent .vdpTimeUnit {
    min-width: 50px;
  }

  .notification-icon-small {
    font-size: 0.5em;
    height: 50px;
    width: 50px;
  }

  .vdpComponent .vdpClearInput {
    display: none !important;
  }

  .smart-view-edit-action {
    &:hover {
      font-weight: 800;
    }
  }
}

#deal-list-section .lr-card { position: relative; }
#deal-list-section .lr-table-wrap { min-height: 320px; }
#deal-list-section .zd-deal-loading-overlay {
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
