<template>
  <!-- BEGIN: Content-->
  <div class="app-content content" v-if="isAuthorized">
    <div class="content-overlay"></div>
    <!-- form layout section start -->
    <div class="content-body" id="test-drive-list-section">
      <form class="webapp-form" @submit.prevent>
        <section id="table-transactions" class="lr-page">
          <!-- Search + actions : START -->
          <div class="lr-kpi-row">
            <div class="lr-search lr-search--head">
              <i class="bx bx-search"></i>
              <input
                type="text"
                id="searchText"
                v-debounce:1000ms="searchAction"
                v-model="searchString"
                placeholder="Search test drives by name, phone, email, stock # or VIN..."
                autocomplete="off"
              />
            </div>
            <div class="lr-header-actions">
              <button
                type="button"
                class="lr-icon-btn d-none d-md-inline-flex"
                :class="{ 'is-active': getFilterState }"
                data-toggle="modal"
                data-target="#filters"
                title="Filters"
              >
                <i class="bx bx-filter-alt"></i>
                <span class="lr-dot" v-if="getFilterState"></span>
              </button>
              <button
                type="button"
                class="lr-icon-btn d-none d-md-inline-flex"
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
                v-if="isAuthorized"
                :to="{ name: 'test-drive-customer-list' }"
                class="lr-icon-btn"
                title="Test Drive Customers"
                exact
              >
                <i class="bx bx-group"></i>
              </router-link>
            </div>
          </div>
          <!-- Search + actions : END -->

          <!-- Bulk action bar : START -->
          <div class="lr-bulkbar" v-if="getTestDriveIds.length > 0">
            <div class="lr-bulk-actions">
              <span class="lr-bulk-count">
                <i class="bx bx-check-circle"></i>
                {{ getTestDriveIds.length }} selected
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
              <div class="modal-content" id="filterLeadModel">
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
                <div class="modal-body pt-4">
                  <div class="row">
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
                          :options="getTestDriveStatuses"
                      >
                      </v-select>
                    </div>
                    <!-- status : END -->

                    <!-- assignee: START -->
                    <div class="col-md-5">
                      <label>Sales Person</label>
                    </div>
                    <div class="col-md-7 form-group">
                      <v-select
                          id="filter-assignee"
                          placeholder="Assignee"
                          v-model="assigneeFilter"
                          clearable
                          :options="getTestDriveSalesReps"
                          :reduce="(user) => user.user_id"
                          label="name"
                      >
                      </v-select>
                    </div>
                    <!-- assignee : END -->

                    <!-- dates: START -->
                    <div class="col-md-12 mt-5">
                      <label>TestDrive Date Range</label>
                    </div>
                    <div class="col-md-5 form-group">
                      <fieldset
                          class="has-icon-left"
                          style="position: relative"
                      >
                        <date-picker
                            :inputAttributes="{ readonly: true }"
                            :format="'MM/DD/YYYY'"
                            :value-type="'MM/DD/YYYY'"
                            v-model="dateStartFilter"
                            style="border: 1px solid #eee"
                        >
                        </date-picker>
                      </fieldset>
                    </div>
                    <div class="col-md-5 form-group">
                      <fieldset
                          class="has-icon-left"
                          style="position: relative"
                      >
                        <date-picker
                            :inputAttributes="{ readonly: true }"
                            style="border: 1px solid #eee"
                            :format="'MM/DD/YYYY'"
                            :value-type="'MM/DD/YYYY'"
                            v-model="endStartFilter"
                        >
                        </date-picker>
                      </fieldset>
                    </div>
                    <!-- dates : END -->

                    <div class="col-xs-12 p-1"></div>

                    <div class="col-sm-12 d-flex justify-content-left pb-1">
                      <button
                          type="close"
                          @click="filterTestDrive"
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
            <div class="table-responsive lr-table-wrap check-bulk" :class="getCompact ? 'compact' : ''">
              <!-- Loading overlay (same as the Deals list) -->
              <div v-if="!getLoadState" class="zd-deal-loading-overlay">
                <div class="zd-loading-indicator-card">
                  <i class="bx bx-loader-alt bx-spin"></i>
                  <span>Loading test drives...</span>
                </div>
              </div>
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
                          aria-label="Select all test drives on this page"
                        />
                        <span class="lr-custom-chk-box"></span>
                      </label>
                    </th>
                    <template v-for="element in list">
                      <th
                        :class="{
                          'lr-col-wide': element.header == 'EMAIL',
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
                  <test-drive-item
                    v-for="item in getEntities"
                    :item="item"
                    :allUsers="allUsers"
                    :childCheck="bulk_select"
                    v-bind:key="item.id + '_item_listing_view'"
                  ></test-drive-item>
                  <tr v-if="getLoadState && getEntities.length == 0" class="lr-empty-row">
                    <td :colspan="visibleColumnCount + 2">
                      <div class="lr-empty">
                        <i class="bx bx-car"></i>
                        <p>No test drives found</p>
                        <span v-if="getSearch || getFilterState">Try a different search or reset the filters.</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Navigation Pagination : START -->
            <div class="lr-footer">
              <div class="lr-footer-info" id="table-extended-transactions_info" role="status" aria-live="polite">
                <template v-if="totalRecords > 0">
                  Showing {{ rangeStart }}–{{ rangeEnd }} of {{ totalRecords }} test drives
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
                    <button type="button" class="lr-page-btn" :disabled="getPager.next == null" @click="paginationWithUrl(getPager.next)" aria-label="Next page">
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
      </form>
    </div>
  </div>
  <!-- END: Content-->
</template>
<script>
import axios from "axios";
import draggable from "vuedraggable";
import TestDriveItem from "./TestDriveItem";
import {mapGetters, mapActions} from "vuex";
import vSelect from "vue-select";
import DatePicker from "../Common/DatePickerAdapter.vue";
import "vue-datepicker-next/index.css";

export default {
  props: ["application", "app_metadata"],
  name: "TestDriveList",
  components: {
    "v-select": vSelect,
    TestDriveItem,
    draggable,
    DatePicker,
  },
  data() {
    return {
      load: false,
      page: 1,
      number_of_items: 25,
      bulk_select: "0",
      test_drives: [],
      test_drive_heading: "Test Drives",
      test_drive_listing: "",
      pager: "",
      test_drive_view_id: 1,
      dragging: true,
      test_drive_view_flag: 1,
      test_drive_view_default: [],
      sort_column: {created_at: "DESC"},
    };
  },
  computed: {
    ...mapGetters("testDrive", [
      "getTestDriveIds",
      "getTestDriveStatuses",
      "getTestDriveSalesReps",
      
    ]),
    ...mapGetters("users", ["allUsers"]),
    ...mapGetters("testDriveView", [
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
    isAuthorized() {
      return this.$helpers.isAuthorized(this.app_metadata.role);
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
    searchString: {
      get() {
        return this.getSearchString;
      },
      set(value) {
        this.commitSearchString(value);
      },
    },
    statusFilter: {
      get() {
        return this.getFilters.status;
      },
      set(value) {
        this.commitFilters({name: "status", value: value});
      },
    },
    assigneeFilter: {
      get() {
        return this.getFilters.sales_rep_id;
      },
      set(value) {
        this.commitFilters({name: "sales_rep_id", value: value});
      },
    },
    dateStartFilter: {
      get() {
        return this.getFilters.date_start;
      },
      set(value) {
        this.commitFilters({name: "date_start", value: value});
      },
    },
    endStartFilter: {
      get() {
        return this.getFilters.date_end;
      },
      set(value) {
        this.commitFilters({name: "date_end", value: value});
      },
    },
  },
  methods: {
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
    ...mapActions("testDrive", [
      "removeEveryTestDriveId",
      "addAllTestDriveId",
      "fetchTestDriveFilters",
    ]),
    ...mapActions("users", ["getAllUsers"]),
    ...mapActions("testDriveView", [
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
    filterTestDrive() {
      let url = window.location.origin;
      url += `/api/business/test-drives/?all=true`;

      if (this.getSearch) {
        url += `&search=${this.getSearchString}`;
      }

      for (const key in this.getFilters) {
        if (Object.prototype.hasOwnProperty.call(this.getFilters, key)) {
          if (this.getFilters[key]) {
            url += `&zm_${key}[]=${this.getFilters[key]}`;
          }
        }
      }

      axios({
        method: "get",
        headers: {Authorization: "Bearer " + window.$cookies.get("_token")},
        url: url,
      }).then((response) => {
        this.commitViewEntities(response.data.test_drive_listing);
        this.commitRequestUrl(url);

        let pager = response.data.pager;
        pager.next = pager.next == null ? null : "/api" + pager.next.split("api")[1];
        pager.previous = pager.previous == null ? null : "/api" + pager.previous.split("api")[1];

        this.commitViewPager(pager);
        this.commitCurrentPage(parseInt(pager.currentPage));
        this.commitEntitiesCount(parseInt(pager.perPage));
        this.commitSortColumn(JSON.parse(JSON.stringify(response.data.sort)));
        this.commitFilterState(true);

        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: `Test Drives have been filtered.`,
        });
      });
    },
    resetFilters() {
      this.commitFilters({name: "status", value: ""});
      this.commitFilters({name: "sales_rep_id", value: ""});
      this.commitFilters({name: "date_start", value: ""});
      this.commitFilters({name: "date_end", value: ""});

      if (this.getSearch) {
        this.searchTestDriveResponses(this.getSearchString);
      } else {
        this.testDriveListing(true);
      }
      this.commitFilterState(false);
    },
    searchAction(value, e) {
      if (value.length >= 3) {
        this.commitSearchState(true);
        this.searchTestDrives(this.getSearchString);
      } else {
        if (this.getSearch) {
          this.testDriveListing(true);
          this.commitSearchState(false);
        }
      }
    },
    searchTestDrives(search) {
      let vm = this;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: window.location.origin + `/api/business/test-drives?search=${search}`,
      }).then((response) => {
        this.commitViewEntities(response.data.test_drive_listing);
        this.commitRequestUrl(
            window.location.origin + `/api/business/test-drives?search=${search}`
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

        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: `Search for ${search} has been completed.`,
        });
      });
    },
    changeCompact() {
      this.commitCompactFlag(!this.getCompact);
    },
    unsavedView() {
      const vm = this;
      if (this.test_drive_view_flag == 1) {
        this.test_drive_view_flag = 0;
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
            this.updateView(
                JSON.parse(JSON.stringify(this.test_drive_view_default))
            );
          } else if (result.hasOwnProperty("value") && result.value) {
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
                  `/api/business/test-drives/views/update/${this.getViewId}`,
            }).then((response) => {
              this.$swal({
                showConfirmButton: false,
                icon: "success",
                toast: true,
                timer: 2000,
                position: "bottom",
                title: "Test Drive View Updated.",
              });
            });
          }
          this.test_drive_view_flag = 1;
        });
      }
    },
    async searchTestDriveResponses(search) {
      let url = window.location.origin;
      url += `/api/business/test-drives/?all=true`;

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

      await axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        this.commitViewEntities(response.data.test_drive_listing);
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
      });
    },
    updateSortColumn(column, order) {
      if (this.getSearch) {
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
            `/api/business/test-drives/views/update/${this.getViewId}`,
      }).then((response) => {
        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: "Test Drive View Changed.",
        });

        this.commitLoadState(false);
        vm.testDriveListing();
      });
    },
    pagination(n = 1) {
      const vm = this;
      let url = window.location.origin;

      if (this.getSearch) {
        url += `/api/business/test-drives?search=${this.getSearchString}&page=`;
      } else {
        url += `/api/business/user/test-drive?page=`;
      }
      url += n;
      url += "&items=";
      url += this.getEntitiesCount;
      this.clearBulkSelection();

      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        this.commitViewEntities(response.data.test_drive_listing);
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
      });
    },
    paginationWithUrl(url) {
      const vm = this;
      this.clearBulkSelection();
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        this.commitViewEntities(response.data.test_drive_listing);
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
      });
    },
    testDriveListing(refresh = false) {
      let vm = this;

      if (refresh || !this.getLoadState) {
        axios({
          method: "get",
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
          url: window.location.origin + `/api/business/user/test-drive`,
        }).then((response) => {
          this.commitViewId(response.data.test_drive_view_id);
          this.commitViewTitle(response.data.header);
          this.commitViewEntities(response.data.test_drive_listing);
          this.commitRequestUrl(
              window.location.origin + `/api/business/user/test-drive`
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

          this.updateView(Object.values(response.data.view));
          this.test_drive_view_default = JSON.parse(
              JSON.stringify(Object.values(response.data.view))
          );
        });
        this.commitLoadState(true);
      }
    },
    clearBulkSelection() {
      this.bulk_select = "0";
      this.removeEveryTestDriveId();
    },
    resetBulkColumns() {
    },
    applyBulkDelete() {
      const vm = this;
      let formData = new FormData();
      formData.append("test_drive_ids", this.getTestDriveIds);
      axios({
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: window.location.origin + `/api/business/test-drives/deletes`,
      })
          .then((response) => {
            this.resetBulkColumns();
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
        text: "Please confirm if you want to delete the test drives.",
      }).then((result) => {
        if (result.isDismissed) {
          //@TODO Reset the selection
        } else if (result.isConfirmed) {
          vm.applyBulkDelete();
        }
      });
    },
  },
  created() {
    this.testDriveListing();
    this.fetchTestDriveFilters();
  },
  mounted() {
    if (Number.isInteger(parseInt(this.getCurrentEntity))) {
      let rows = document.querySelector("#test_drive_" + this.getCurrentEntity);

      rows.style.background = "#e7e7e7";
      rows.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }

    var input = document.getElementById("searchText");

    input.addEventListener("keydown", function (event) {
      if (event.keyCode === 13) {
        event.preventDefault();

        this.searchAction();
      }
    });
    this.getAllUsers();

  },
};
</script>

<style lang="scss">
/* Test Drives listing uses the same lr-* look as Leads, Deals and Customers (rules live in LeadResponseList.vue) */
#test-drive-list-section {
  padding-left: 0;
  padding-right: 0;
  .lr-page {
    padding: 54px 16px 0.85rem;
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
  .lr-kpi-row .lr-header-actions { margin-left: auto; }
  .lr-search--head { flex: 1 1 auto; min-width: 0; max-width: 560px; align-self: center; margin: 0; }
}

#test-drive-list-section .lr-table-wrap { position: relative; min-height: 320px; }
#test-drive-list-section .zd-deal-loading-overlay {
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

