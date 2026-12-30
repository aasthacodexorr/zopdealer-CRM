<template>
  <!-- BEGIN: Content-->
  <div class="app-content content" v-if="isAuthorized">
    <div class="content-overlay"></div>
    <!-- form layout section start -->
    <div class="content-body" id="vendor-list-section">
      <form class="webapp-form" @submit.prevent>
        <section id="table-transactions" class="lr-page">
          <!-- Search: shows in the top header (phones: on top of the page), see Common/HeaderSearch.vue -->
          <header-search
            v-model="searchString"
            wait="1000ms"
            :loading="isTableLoading"
            placeholder="Search name, company, phone or email..."
            @search="searchAction"
            @clear="clearSearch"
          ></header-search>

          <!-- Number cards + actions : START -->
          <div class="lr-kpi-row">
            <list-kpi-cards :cards="kpiCards"></list-kpi-cards>
            <div class="lr-header-actions">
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
              <router-link :to="{ name: 'vendor-create' }" class="btn btn-primary lr-primary-btn" exact>
                <i class="bx bx-plus"></i> Add Vendor
              </router-link>
            </div>
          </div>
          <!-- Number cards + actions : END -->


          <!-- Bulk action bar : START -->
          <div class="lr-bulkbar" v-if="getVendorIds.length > 0">
            <div class="lr-bulk-actions">
              <span class="lr-bulk-count">
                <i class="bx bx-check-circle"></i>
                {{ getVendorIds.length }} selected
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

          <!-- Table card : START -->
          <div class="lr-card">
            <!-- Loading overlay (same as Inventory): shown for every load, search, filter and page change -->
            <div v-if="isTableLoading" class="zd-deal-loading-overlay">
              <div class="zd-loading-indicator-card">
                <i class="bx bx-loader-alt bx-spin"></i>
                <span>Loading vendors...</span>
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
                          aria-label="Select all vendors on this page"
                        />
                        <span class="lr-custom-chk-box"></span>
                      </label>
                    </th>
                    <template v-for="element in list">
                      <th
                        :class="{
                          'lr-col-wide': element.header == 'EMAIL' || element.header == 'COMPANY NAME',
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
                  <vendor-item
                    v-for="item in getEntities"
                    :item="item"
                    :childCheck="bulk_select"
                    v-bind:key="item.id + '_item_listing_view'"
                  ></vendor-item>
                  <tr v-if="!isTableLoading && getEntities.length == 0" class="lr-empty-row">
                    <td>
                      <list-empty
                        noun="vendors"
                        icon="bx-buildings"
                        :failed="loadFailed"
                        :search="getSearch ? getSearchString : ''"
                        @clear-search="clearSearch"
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
                  Showing {{ rangeStart }}–{{ rangeEnd }} of {{ totalRecords }} vendors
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
  <div class="app-content content" v-else>
    <div class="content-body" style="padding-top: 70px">
      <div class="lr-empty" style="text-align:center;color:#64748b">
        <i class="bx bx-lock-alt" style="font-size:36px"></i>
        <p>You do not have access to Vendors.</p>
      </div>
    </div>
  </div>
  <!-- END: Content-->
</template>
<script>
import HeaderSearch from "../Common/HeaderSearch.vue";
import ListEmpty from "../Common/ListEmpty.vue";
import ListKpiCards from "../Common/ListKpiCards.vue";
import ListLoaderMixin from "../../mixins/listLoader";
import axios from "axios";
import draggable from "vuedraggable";
import VendorItem from "./VendorItem";
import { mapGetters, mapActions } from "vuex";

export default {
  props: ["application", "app_metadata"],
  name: "VendorList",
  mixins: [ListLoaderMixin],
  components: {
    HeaderSearch,
    ListEmpty,
    ListKpiCards,
    VendorItem,
    draggable,
  },
  data() {
    return {
      load: false,
      page: 1,
      number_of_items: 25,
      bulk_select: "0",
      vendors: [],
      vendor_heading: "Vendors",
      vendor_listing: "",
      pager: "",
      vendor_view_id: 1,
      dragging: true,
      vendor_view_flag: 1,
      vendor_view_default: [],
      sort_column: { created_at: "DESC" },
    };
  },
  computed: {
    ...mapGetters("vendor", ["getVendorIds"]),
    ...mapGetters("vendorView", [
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
    ]),
    /** Number cards on top of the page */
    kpiCards() {
      return [
        { label: "Total Vendors", value: this.totalRecords, icon: "bx-store", color: "blue" },
        this.kpiCard("With Phone", "bx-phone", "green", (row) => row.phone || row.mobile),
        this.kpiCard("With Email", "bx-envelope", "purple", (row) => row.email),
        this.kpiCard("Added This Month", "bx-calendar-plus", "orange", this.isAddedThisMonth),
        this.kpiCard("No Contact Details", "bx-error-circle", "red", (row) => !row.phone && !row.mobile && !row.email),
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
  },
  methods: {
    ...mapActions("vendor", ["removeEveryVendorId", "addAllVendorId"]),
    ...mapActions("vendorView", [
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
    ]),
    /** "COMPANY NAME" -> "Company Name", keeps short acronyms as-is */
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
    searchAction(value, e) {
      if (value.length >= 3) {
        this.commitSearchState(true);
        this.searchVendors(this.getSearchString);
      } else {
        if (this.getSearch) {
          this.vendorListing(true);
          this.commitSearchState(false);
        }
      }
    },
    searchVendors(search) {
      let vm = this;
      const requestId = this.startListRequest();
      this.withLoader(axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: window.location.origin + `/api/business/vendors?search=${search}`,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.vendor_listing);
        this.commitRequestUrl(window.location.origin + `/api/business/vendors?search=${search}`);

        let pager = response.data.pager;
        pager.next = pager.next == null ? null : "/api" + pager.next.split("api")[1];
        pager.previous = pager.previous == null ? null : "/api" + pager.previous.split("api")[1];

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
    changeCompact() {
      this.commitCompactFlag(!this.getCompact);
    },
    unsavedView() {
      const vm = this;
      //check for the flag if flag is 0 that means the pop up is there and dont do any thing.
      // If flag is 1 that means reset the value to 0, show the popup
      if (this.vendor_view_flag == 1) {
        this.vendor_view_flag = 0;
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
            this.updateView(JSON.parse(JSON.stringify(this.vendor_view_default)));
          } else if (result.hasOwnProperty("value") && result.value) {
            //Save the vendor view.
            let formData = new FormData();
            formData.append("view", JSON.stringify(vm.list));
            axios({
              method: "post",
              data: formData,
              headers: {
                Authorization: "Bearer " + window.$cookies.get("_token"),
              },
              url: window.location.origin + `/api/business/vendors/views/update/${this.getViewId}`,
            }).then((response) => {
              this.$swal({
                showConfirmButton: false,
                icon: "success",
                toast: true,
                timer: 2000,
                position: "bottom",
                title: "Vendor View Updated.",
              });
            });
          }
          this.vendor_view_flag = 1;
        });
      }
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
        url: window.location.origin + `/api/business/vendors/views/update/${this.getViewId}`,
      }).then((response) => {
        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: "Vendor View Changed.",
        });

        this.commitLoadState(false);
        vm.vendorListing();
      });
    },
    pagination(n = 1) {
      const vm = this;
      let url = window.location.origin;

      if (this.getSearch) {
        url += `/api/business/vendors?search=${this.getSearchString}&page=`;
      } else {
        url += `/api/business/user/vendor?page=`;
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
        this.commitViewEntities(response.data.vendor_listing);
        this.commitRequestUrl(url);

        let pager = response.data.pager;
        pager.next = pager.next == null ? null : "/api" + pager.next.split("api")[1];
        pager.previous = pager.previous == null ? null : "/api" + pager.previous.split("api")[1];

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
        this.commitViewEntities(response.data.vendor_listing);
        this.commitRequestUrl(url);

        let pager = response.data.pager;
        pager.next = pager.next == null ? null : "/api" + pager.next.split("api")[1];
        pager.previous = pager.previous == null ? null : "/api" + pager.previous.split("api")[1];

        this.commitViewPager(pager);
        this.commitCurrentPage(parseInt(pager.currentPage));
        this.commitEntitiesCount(parseInt(pager.perPage));
      }), requestId);
    },
    vendorListing(refresh = false) {
      let vm = this;

      if (refresh || !this.getLoadState) {
        const requestId = this.startListRequest();
        const viewRequestId = ++this.viewRequestId;
        this.withLoader(axios({
          method: "get",
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
          url: window.location.origin + `/api/business/user/vendor`,
        }).then((response) => {
          // The view (name + columns) is applied even when a search has started meanwhile;
          // only the rows below must come from the newest request
          if (viewRequestId === this.viewRequestId) {
            this.commitViewId(response.data.vendor_view_id);
            this.commitViewTitle(response.data.header);
            this.updateView(Object.values(response.data.view));
            this.vendor_view_default = JSON.parse(JSON.stringify(Object.values(response.data.view)));
          }
          this.commitLoadState(true);
          if (!this.isLatestListRequest(requestId)) return;

          this.commitViewEntities(response.data.vendor_listing);
          this.commitRequestUrl(window.location.origin + `/api/business/user/vendor`);

          let pager = response.data.pager;
          pager.next = pager.next == null ? null : "/api" + pager.next.split("api")[1];
          pager.previous = pager.previous == null ? null : "/api" + pager.previous.split("api")[1];

          this.commitViewPager(pager);
          this.commitCurrentPage(parseInt(pager.currentPage));
          this.commitEntitiesCount(parseInt(pager.perPage));
          this.commitSortColumn(JSON.parse(JSON.stringify(response.data.sort)));
        }), requestId);
      }
    },
    clearBulkSelection() {
      this.bulk_select = "0";
      this.removeEveryVendorId();
    },
    resetBulkColumns() {},
    applyBulkDelete() {
      const vm = this;
      let formData = new FormData();
      formData.append("vendor_ids", this.getVendorIds);
      axios({
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: window.location.origin + `/api/business/vendors/deletes`,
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
        text: "Please confirm if you want to delete the selected vendors.",
      }).then((result) => {
        if (result.isDismissed) {
          //@TODO   Reset the selection
        } else if (result.isConfirmed) {
          vm.applyBulkDelete();
        }
      });
    },
  },
  created() {
    this.vendorListing();
  },
  mounted() {
    // the row we came back from is highlighted by the item component (row-last-viewed)
  },
};
</script>

<style lang="scss">
/* Vendors listing uses the same lr-* look as Leads, Deals and Customers (rules live in LeadResponseList.vue) */
#vendor-list-section {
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

#vendor-list-section .lr-card { position: relative; }
#vendor-list-section .lr-table-wrap { min-height: 320px; }
#vendor-list-section .zd-deal-loading-overlay {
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
