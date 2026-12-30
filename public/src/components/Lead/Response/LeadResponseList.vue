<template>
  <!-- BEGIN: Content-->
  <div class="app-content content">
    <div class="content-overlay"></div>
    <!-- form layout section start -->
    <div class="content-body" id="lead-response-section">
      <form class="webapp-form" @submit.prevent>
        <section id="table-transactions" class="lr-page">
          <!-- Search: shows in the top header (phones: on top of the page), see Common/HeaderSearch.vue.
               Off while rows are selected, as before: a new list would hide the selected leads -->
          <header-search
            v-model="searchString"
            wait="1000ms"
            :loading="isTableLoading"
            :disabled="getLeadResponseIds.length > 0"
            disabled-title="Cancel the selection to search"
            placeholder="Search name, email, phone, stock # or VIN..."
            @search="searchAction"
            @clear="clearSearch"
          ></header-search>

          <!-- KPI strip + actions : START -->
          <div class="lr-kpi-row">
            <div class="lr-kpi-strip">
              <div class="lr-kpi-item is-active">
                <span class="lr-kpi-icon lr-kpi-icon--blue"><i class="bx bx-group"></i></span>
                <div class="lr-kpi-text">
                  <div class="lr-kpi-value">{{ totalRecords }}</div>
                  <div class="lr-kpi-label">Total Leads</div>
                </div>
                <i class="bx bx-chevron-right lr-kpi-chevron"></i>
              </div>
              <div class="lr-kpi-item">
                <span class="lr-kpi-icon lr-kpi-icon--purple"><i class="bx bx-user-plus"></i></span>
                <div class="lr-kpi-text">
                  <div class="lr-kpi-value">{{ leadKpiCounts.newLeads }}</div>
                  <div class="lr-kpi-label">New Leads</div>
                </div>
              </div>
              <div class="lr-kpi-item">
                <span class="lr-kpi-icon lr-kpi-icon--green"><i class="bx bx-phone-call"></i></span>
                <div class="lr-kpi-text">
                  <div class="lr-kpi-value">{{ leadKpiCounts.contacted }}</div>
                  <div class="lr-kpi-label">Contacted</div>
                </div>
              </div>
              <div class="lr-kpi-item">
                <span class="lr-kpi-icon lr-kpi-icon--orange"><i class="bx bx-calendar-check"></i></span>
                <div class="lr-kpi-text">
                  <div class="lr-kpi-value">{{ leadKpiCounts.appointmentBooked }}</div>
                  <div class="lr-kpi-label">Appointment Booked</div>
                </div>
              </div>
              <div class="lr-kpi-item">
                <span class="lr-kpi-icon lr-kpi-icon--red"><i class="bx bx-star"></i></span>
                <div class="lr-kpi-text">
                  <div class="lr-kpi-value">{{ leadKpiCounts.interested }}</div>
                  <div class="lr-kpi-label">Interested</div>
                </div>
              </div>
            </div>
            <div class="lr-header-actions">
              <router-link
                :to="{ name: 'lead-response-create' }"
                class="btn btn-primary lr-primary-btn"
                exact
              >
                <i class="bx bx-plus"></i> Create New Lead
              </router-link>
            </div>
          </div>
          <!-- Page header : END -->

          <!-- Toolbar : START -->
          <!-- Views + filters on the left, view tools on the right (same as Inventory) -->
          <div class="lr-toolbar" v-show="getLeadResponseIds.length == 0">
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
                <span>{{ selected_lead_response }}</span>
                <i class="bx bx-chevron-down lr-chevron"></i>
              </button>
              <div
                class="dropdown-menu lr-views-menu"
                aria-labelledby="dropdownMenuButton"
              >
                <p class="lr-menu-heading">Default Views</p>
                <a
                  class="dropdown-item lr-view-item"
                  :class="{ 'is-current': lead_response_view.id == getViewId }"
                  v-for="lead_response_view in getDefaultViews"
                  :key="lead_response_view.id"
                  ><span
                    class="flex-fill"
                    @click="changeLeadResponseView(lead_response_view.id)"
                    >{{
                      $helpers.truncate(lead_response_view.header, 25, "...")
                    }}</span
                  ><router-link
                    class="lr-view-edit"
                    :to="{
                      name: 'lead-response-view-update',
                      params: { id: lead_response_view.id },
                    }"
                    exact
                    :key="`lead_response_view_${lead_response_view.id}`"
                    title="Edit view"
                  >
                    <i class="bx bx-edit-alt smart-view-edit-action"></i>
                  </router-link
                ></a>
                <p class="lr-menu-heading">Custom Views</p>
                <div class="lr-views-scroll">
                  <a
                    class="dropdown-item lr-view-item"
                    :class="{ 'is-current': lead_response_view.id == getViewId }"
                    v-for="lead_response_view in getCustomViews"
                    :key="lead_response_view.id"
                    ><span
                      class="flex-fill"
                      @click="changeLeadResponseView(lead_response_view.id)"
                      >{{
                        $helpers.truncate(lead_response_view.header, 25, "...")
                      }}</span
                    ><router-link
                      class="lr-view-edit"
                      :to="{
                        name: 'lead-response-view-update',
                        params: { id: lead_response_view.id },
                      }"
                      exact
                      :key="`lead_response_default_view_${lead_response_view.id}`"
                      title="Edit view"
                    >
                      <i class="bx bx-edit-alt smart-view-edit-action"></i>
                    </router-link
                  ></a>
                  <p
                    class="lr-menu-empty"
                    v-if="getCustomViews.length == 0"
                  >
                    No custom views yet
                  </p>
                </div>
                <div class="lr-menu-footer">
                  <router-link
                    :to="{ name: 'lead-response-view-create' }"
                    class="btn btn-primary btn-sm w-100"
                    exact
                  >
                    + New Custom View
                  </router-link>
                </div>
              </div>
            </div>

            <button
              type="button"
              class="lr-filter-btn"
              :class="{ 'is-active': activeFilterCount > 0 }"
              data-toggle="modal"
              data-target="#filters"
              title="Filters"
            >
              <i class="bx bx-filter-alt"></i>
              <span>Filters</span>
              <span v-if="activeFilterCount > 0" class="lr-filter-count">{{ activeFilterCount }}</span>
            </button>

            <!-- Quick filters (share state with the Filters modal) -->
            <div class="lr-select-wrap d-none d-lg-block">
              <select
                class="lr-select"
                v-model="statusFilter"
                @change="applyQuickFilters"
                aria-label="Filter by status"
              >
                <option value="">All Statuses</option>
                <option
                  v-for="status in getLeadStatuses"
                  :key="`qf_status_${status}`"
                  :value="status"
                >
                  {{ status }}
                </option>
              </select>
              <i class="bx bx-chevron-down lr-chevron"></i>
            </div>
            <div class="lr-select-wrap d-none d-lg-block">
              <select
                class="lr-select"
                v-model="sourceFilter"
                @change="applyQuickFilters"
                aria-label="Filter by source"
              >
                <option value="">All Sources</option>
                <option
                  v-for="source in getLeadSources"
                  :key="`qf_source_${source}`"
                  :value="source"
                >
                  {{ source }}
                </option>
              </select>
              <i class="bx bx-chevron-down lr-chevron"></i>
            </div>
            <div class="lr-select-wrap d-none d-xl-block">
              <select
                class="lr-select"
                v-model="assigneeFilter"
                @change="applyQuickFilters"
                aria-label="Filter by assignee"
              >
                <option value="">All Assignees</option>
                <option
                  v-for="user in allUsers"
                  :key="`qf_user_${user.user_id}`"
                  :value="user.user_id"
                >
                  {{ user.name }}
                </option>
              </select>
              <i class="bx bx-chevron-down lr-chevron"></i>
            </div>
            <button
              type="button"
              class="lr-link-btn"
              v-if="getFilterState"
              @click="resetFilters"
            >
              <i class="bx bx-x"></i> Clear filters
            </button>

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

          <!-- Bulk action bar : START (replaces the toolbar while rows are selected) -->
          <div class="lr-bulkbar" v-if="getLeadResponseIds.length > 0">
            <div class="lr-bulk-actions">
              <span class="lr-bulk-count">
                <i class="bx bx-check-circle"></i>
                {{ getLeadResponseIds.length }} selected
              </span>
              <button
                type="button"
                class="lr-bulk-btn lr-bulk-btn--danger"
                @click="confirmDeleteAction"
              >
                <i class="bx bx-trash"></i> Delete
              </button>
              <a
                v-if="isAuthorized"
                href="#"
                data-toggle="modal"
                data-target="#bulk-list"
                class="lr-bulk-btn lr-bulk-btn--primary"
                ><i class="bx bx-edit"></i> Bulk Update</a
              >
            </div>
            <button
              type="button"
              class="lr-bulk-btn lr-bulk-btn--ghost"
              @click="clearBulkSelection"
            >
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
            <div
              class="modal-dialog modal-dialog-centered modal-dialog-scrollable lr-modal-sm"
              role="document"
            >
              <div class="modal-content">
                <div class="lr-modal-header">
                  <div>
                    <h3 class="lr-modal-title" id="lrColumnsTitle">Columns</h3>
                    <p class="lr-modal-subtitle">
                      Drag to reorder · switch to show or hide
                    </p>
                  </div>
                  <button
                    type="button"
                    class="lr-modal-close"
                    data-dismiss="modal"
                    aria-label="Close"
                  >
                    <i class="bx bx-x"></i>
                  </button>
                </div>
                <div class="lr-modal-meta">
                  <span
                    >{{ visibleColumnCount }} of {{ list.length }} columns
                    visible</span
                  >
                </div>
                <div class="modal-body lr-modal-body p-0">
                  <!-- Draggable List : OPEN -->
                  <draggable
                    tag="transition-group"
                    :component-data="{
                      tag: 'ul',
                      type: 'transition',
                      name: 'flip-list'
                    }"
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
                      <li
                        class="lr-column-item"
                        :class="{ 'is-hidden': element.visibility != '1' }"
                      >
                        <span
                          class="bx bx-grid-vertical handle lr-drag-handle"
                          title="Drag to reorder"
                        ></span>
                        <label
                          class="lr-column-label"
                          :for="'dragging_' + index"
                          >{{ formatHeader(element.header) }}</label
                        >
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
                  <!-- Draggable List : CLOSE -->
                </div>
                <div class="lr-modal-footer">
                  <button
                    type="button"
                    class="btn btn-primary lr-modal-btn"
                    data-dismiss="modal"
                  >
                    Done
                  </button>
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
            <div
              class="modal-dialog modal-dialog-centered"
              role="document"
            >
              <div class="modal-content" id="filterLeadModel">
                <div class="lr-modal-header">
                  <div>
                    <h3 class="lr-modal-title" id="lrFiltersTitle">Filters</h3>
                    <p class="lr-modal-subtitle">
                      Narrow down the leads shown in this list
                    </p>
                  </div>
                  <button
                    type="button"
                    class="lr-modal-close"
                    data-dismiss="modal"
                    aria-label="Close"
                  >
                    <i class="bx bx-x"></i>
                  </button>
                </div>
                <div class="modal-body lr-modal-body lr-filter-body">
                  <!-- status : START -->
                  <div class="lr-field">
                    <label class="lr-field-label" for="filter-status"
                      >Status</label
                    >
                    <v-select
                      id="filter-status"
                      placeholder="All statuses"
                      v-model="statusFilter"
                      clearable
                      :options="getLeadStatuses"
                    >
                    </v-select>
                  </div>
                  <!-- status : END -->

                  <!-- source : START -->
                  <div class="lr-field">
                    <label class="lr-field-label" for="filter-source"
                      >Source</label
                    >
                    <v-select
                      id="filter-source"
                      placeholder="All sources"
                      v-model="sourceFilter"
                      clearable
                      :options="getLeadSources"
                    >
                    </v-select>
                  </div>
                  <!-- source : END -->

                  <!-- assignee: START -->
                  <div class="lr-field">
                    <label class="lr-field-label" for="filter-assignee"
                      >Assignee</label
                    >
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
                  <!-- assignee : END -->

                  <!-- dates: START -->
                  <div class="lr-field">
                    <label class="lr-field-label">Lead Date Range</label>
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
                          v-model="endStartFilter"
                          placeholder="MM/DD/YYYY"
                        >
                        </date-picker>
                      </div>
                    </div>
                  </div>
                  <!-- dates : END -->
                </div>
                <div class="lr-modal-footer lr-modal-footer--split">
                  <button
                    type="button"
                    @click="resetFilters"
                    class="btn lr-btn-ghost"
                    data-dismiss="modal"
                    aria-label="Reset"
                  >
                    <i class="bx bx-reset"></i> Reset
                  </button>
                  <button
                    type="button"
                    @click="filterLeads"
                    class="btn btn-primary lr-modal-btn"
                    data-dismiss="modal"
                    aria-label="Apply Filters"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          </div>
          <!-- Filter Model : END -->

          <!-- bulk grid list modal -->
          <div
            class="modal fade text-left"
            id="bulk-list"
            tabindex="-1"
            role="dialog"
            aria-labelledby="myModalLabel19"
            aria-hidden="true"
          >
            <div
              class="modal-dialog modal-dialog-centered modal-dialog-scrollable"
              role="document"
            >
              <div class="modal-content">
                <div class="modal-header pl-1 pr-1">
                  <h3 class="content-header-title" id="myModalLabel19">
                    Lead Response Bulk Update
                  </h3>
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
                    <div class="col-md-5">
                      <label>Status</label>
                    </div>
                    <div class="col-md-7 form-group">
                      <fieldset>
                        <div class="input-group">
                          <select
                            class="custom-select form-control"
                            v-model="form.status"
                            id="status"
                            name="status"
                          >
                            <option value="" selected disabled>
                              - Select Status -
                            </option>
                            <option
                              :value="status"
                              v-for="status in getLeadStatuses"
                              :key="status"
                              v-text="status"
                            ></option>
                          </select>
                        </div>
                      </fieldset>
                    </div>
                    <div class="col-md-5">
                      <label>Source</label>
                    </div>
                    <div class="col-md-7 form-group">
                      <fieldset>
                        <div class="input-group">
                          <select
                            class="custom-select form-control"
                            v-model="form.source"
                            id="source"
                            name="source"
                          >
                            <option disabled value="">
                              -- Select Source --
                            </option>
                            <option
                              :value="source"
                              v-for="source in getLeadSources"
                              :key="source"
                              v-text="source"
                            ></option>
                          </select>
                        </div>
                      </fieldset>
                    </div>
                    <div class="col-md-5">
                      <label>Assignee</label>
                    </div>
                    <div class="col-md-7 form-group">
                      <fieldset>
                        <div class="input-group">
                          <select
                            class="custom-select form-control"
                            v-model="form.assignee"
                            id="assignee"
                            name="assignee"
                          >
                            <option disabled value="">
                              -- Select Assignee --
                            </option>
                            <option
                              :value="user.user_id"
                              v-for="user in allUsers"
                              :key="`user_${user.user_id}`"
                              v-text="user.name"
                            ></option>
                          </select>
                        </div>
                      </fieldset>
                    </div>
                    <div class="col-sm-12 d-flex justify-content-left pb-1">
                      <button
                        type="close"
                        @click="applyBulkOptions"
                        class="btn btn-primary mr-1 mt-1"
                        data-dismiss="modal"
                        aria-label="Close"
                      >
                        Update Fields
                      </button>
                      <button
                        type="close"
                        @click="resetBulkColumns"
                        class="btn btn-light-secondary mr-1 mt-1"
                        data-dismiss="modal"
                        aria-label="Close"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>


          <!-- Table card : START -->
          <div class="lr-card" style="position: relative;">
            <!-- Loading Overlay -->
            <div v-if="isTableLoading" class="zd-leads-loading-overlay">
              <div class="zd-loading-indicator-card">
                <i class="bx bx-loader-alt bx-spin text-primary"></i>
                <span>Loading leads...</span>
              </div>
            </div>

            <div
              class="table-responsive lr-table-wrap check-bulk"
              :class="getCompact ? 'compact' : ''"
            >
              <table
                id="table-extended-transactions"
                class="lr-table list-page-content-p mt-0 mb-0"
              >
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
                          aria-label="Select all leads on this page"
                        />
                        <span class="lr-custom-chk-box"></span>
                      </label>
                    </th>
                    <template v-for="element in displayColumns">
                      <th
                        :class="{
                          'lr-col-wide':
                            element.header == 'EMAIL' ||
                            element.header == 'STATUS' ||
                            element.header == 'ASSIGNEE',
                          'is-sorted': getSortColumn.hasOwnProperty(
                            element.sortKey || element.column
                          ),
                        }"
                        :key="element.header"
                        v-if="element.visibility == '1'"
                      >
                        <span
                          class="lr-sort"
                          v-if="getSortColumn.hasOwnProperty(element.sortKey || element.column)"
                        >
                          <span
                            @click="updateSortColumn(element.sortKey || element.column, 'ASC')"
                            v-if="getSortColumn[element.sortKey || element.column] == 'DESC'"
                            title="Sorted descending — click to sort ascending"
                            >{{ formatHeader(element.header) }}
                            <i class="bx bx-down-arrow-alt"></i>
                          </span>
                          <span
                            @click="updateSortColumn(element.sortKey || element.column, 'DESC')"
                            v-else-if="getSortColumn[element.sortKey || element.column] == 'ASC'"
                            title="Sorted ascending — click to sort descending"
                            >{{ formatHeader(element.header) }}
                            <i class="bx bx-up-arrow-alt"></i>
                          </span>
                        </span>
                        <span
                          class="lr-sort"
                          @click="updateSortColumn(element.sortKey || element.column, 'ASC')"
                          v-else
                          title="Sort"
                          >{{ formatHeader(element.header) }}
                          <i class="bx bx-sort lr-sort-idle"></i>
                        </span>
                      </th>
                    </template>
                    <th class="lr-col-actions"></th>
                  </tr>
                </thead>
                <tbody>
                  <!-- Loading Indicator (when loading and empty or initial load) -->
                  <tr v-if="!getLoadState || (isTableLoading && getEntities.length === 0)">
                    <td :colspan="visibleColumnCount + 3" class="text-center py-5 text-muted">
                      <div class="d-flex flex-column align-items-center justify-content-center py-4">
                        <i class="bx bx-loader-alt bx-spin text-primary mb-2" style="font-size: 32px;"></i>
                        <span style="font-size: 14px; font-weight: 500; color: #4b5563;">Loading leads...</span>
                      </div>
                    </td>
                  </tr>
                  <template v-else>
                    <lead-response-item
                      v-for="item in getEntities"
                      :allUsers="allUsers"
                      :item="item"
                      :childCheck="bulk_select"
                      v-bind:key="item.id + '_item_listing_view'"
                    ></lead-response-item>
                    <tr v-if="getEntities.length == 0" class="lr-empty-row">
                      <td :colspan="visibleColumnCount + 3">
                        <div class="lr-empty">
                          <i class="bx bx-user-x"></i>
                          <p>No leads found</p>
                          <span v-if="getSearch || getFilterState"
                            >Try a different search or clear the filters.</span
                          >
                        </div>
                      </td>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>
            <!-- datatable ends -->

            <!-- Navigation Pagination : START -->
            <div class="lr-footer">
              <div
                class="lr-footer-info"
                id="table-extended-transactions_info"
                role="status"
                aria-live="polite"
              >
                <template v-if="totalRecords > 0">
                  Showing {{ rangeStart }}–{{ rangeEnd }} of
                  {{ totalRecords }} leads
                </template>
                <template v-else>Total Records 0</template>
              </div>

              <div class="lr-footer-right">
                <ul class="lr-pagination" id="table-extended-transactions_paginate">
                  <li>
                    <button
                      type="button"
                      class="lr-page-btn"
                      :disabled="getPager.previous == null"
                      @click="paginationWithUrl(getPager.previous)"
                      aria-label="Previous page"
                    >
                      <i class="bx bx-chevron-left"></i>
                    </button>
                  </li>
                  <li v-for="(n, idx) in pageList" :key="'nav_id' + idx">
                    <span v-if="n === '…'" class="lr-page-gap">…</span>
                    <button
                      v-else
                      type="button"
                      class="lr-page-btn"
                      :class="{ active: n === getCurrentPage }"
                      @click="pagination(n)"
                    >
                      {{ n }}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      class="lr-page-btn"
                      :disabled="getPager.next == null"
                      @click="paginationWithUrl(getPager.next)"
                      aria-label="Next page"
                    >
                      <i class="bx bx-chevron-right"></i>
                    </button>
                  </li>
                </ul>

                <label class="lr-per-page" id="table-extended-transactions_length">
                  <span>Rows per page</span>
                  <span class="lr-select-wrap">
                    <select
                      v-model="getNumberOfEntities"
                      name="table-extended-transactions_length"
                      aria-controls="table-extended-transactions"
                      class="lr-select lr-select-sm"
                    >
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
    <lead-response-snap-shot></lead-response-snap-shot>
  </div>
  <!-- END: Content-->
</template>
<script>
import draggable from "vuedraggable";
import LeadResponseItem from "./LeadResponseItem";
import { mapGetters, mapActions } from "vuex";
import vSelect from "vue-select";
import DatePicker from "../../Common/DatePickerAdapter.vue";
import HeaderSearch from "../../Common/HeaderSearch.vue";
import latestListRequest from "../../../mixins/latestListRequest";
import "vue-datepicker-next/index.css";

import { buildDisplayColumns } from "./leadDisplayColumns.js";
import LeadResponseSnapShot from "./LeadResponseSnapShot.vue";

export default {
  props: ["application", "app_metadata"],
  name: "LeadResponseList",
  mixins: [latestListRequest],
  components: {
    HeaderSearch,
    LeadResponseItem,
    draggable,
    "v-select": vSelect,
    LeadResponseSnapShot,
    DatePicker,
  },
  data() {
    return {
      load: false,
      isTableLoading: false,
      single_search_lead: null,
      page: 1,
      number_of_items: 100,
      bulk_select: "0",
      lead_response_heading: "Leads",
      lead_response_listing: "",
      lead_responses: [],
      pager: "",
      lead_response_views: [],
      lead_response_id: 1,
      dragging: true,
      lead_response_view_flag: 1,
      lead_response_view_default: [],
      sort_column: { created_at: "DESC" },
      form: {
        source: "",
        status: "",
        assignee: "",
      },
    };
  },
  watch: {
    number_of_items: function(newVal, oldVal) {
      if (parseInt(newVal) != parseInt(this.getEntitiesCount)) {
        this.commitEntitiesCount(newVal);
        this.pagination();
      }
    },
    single_search_lead: function(newVal, oldVal) {
      if (newVal.hasOwnProperty("id")) {
        if (!isNaN(newVal.id)) {
          this.$router.push({
            name: "lead-response-show",
            params: { id: newVal.id },
          });
        }
      }
    },
  },
  computed: {
    ...mapGetters("leadResponse", [
      "getLeadResponseIds",
      "getLeadSources",
      "getLeadStatuses",
    ]),
    ...mapGetters("leadResponseView", [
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
    getDefaultViews() {
      return this.lead_response_views.filter((view) => view.default == "1");
    },
    getCustomViews() {
      return this.lead_response_views.filter((view) => view.default == "0");
    },
    dragOptions() {
      return {
        animation: 0,
        group: "description",
        disabled: false,
        ghostClass: "ghost",
      };
    },
    selected_lead_response() {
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
    statusFilter: {
      get() {
        return this.getFilters.status;
      },
      set(value) {
        this.commitFilters({ name: "status", value: value });
      },
    },
    sourceFilter: {
      get() {
        return this.getFilters.source;
      },
      set(value) {
        this.commitFilters({ name: "source", value: value });
      },
    },
    assigneeFilter: {
      get() {
        return this.getFilters.assignee;
      },
      set(value) {
        this.commitFilters({ name: "assignee", value: value });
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
    endStartFilter: {
      get() {
        return this.getFilters.date_end;
      },
      set(value) {
        this.commitFilters({ name: "date_end", value: value });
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
    /** Number on the Filters button (a date range counts as one filter) */
    activeFilterCount() {
      if (!this.getFilterState) return 0;
      const { date_start, date_end, ...others } = this.getFilters || {};
      return Object.values(others).filter((value) => value).length + (date_start || date_end ? 1 : 0);
    },
    isAuthorized() {
      return this.$helpers.isAuthorized(this.app_metadata.role);
    },
    totalRecords() {
      return this.getPager && this.getPager.total
        ? parseInt(this.getPager.total)
        : 0;
    },
    leadKpiCounts() {
      const list = Array.isArray(this.getEntities) ? this.getEntities : [];
      let newLeads = 0;
      let contacted = 0;
      let appointmentBooked = 0;
      let interested = 0;
      for (let i = 0; i < list.length; i++) {
        const s = String((list[i] && list[i].status) || "").trim().toLowerCase();
        if (s === "new" || s === "new lead") newLeads++;
        else if (s === "contacted") contacted++;
        else if (s === "appointment booked") appointmentBooked++;
        else if (s === "interested") interested++;
      }
      return { newLeads, contacted, appointmentBooked, interested };
    },
    rangeStart() {
      if (this.totalRecords == 0) return 0;
      return (
        (parseInt(this.getCurrentPage) - 1) * parseInt(this.getEntitiesCount) +
        1
      );
    },
    rangeEnd() {
      return Math.min(
        this.rangeStart + this.getEntities.length - 1,
        this.totalRecords
      );
    },
    displayColumns() {
      return buildDisplayColumns(this.list);
    },
    visibleColumnCount() {
      return this.list.filter((element) => element.visibility == "1").length;
    },
    /** Page numbers with gaps, e.g. [1, 2, 3, 4, 5, "…", 19] */
    pageList() {
      const total = parseInt(this.getPager.pageCount) || 0;
      const current = parseInt(this.getCurrentPage) || 1;
      if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
      }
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
  },
  methods: {
    ...mapActions("leadResponse", [
      "removeEveryLeadResponseId",
      "addAllLeadResponseId",
      "getLeadConfigurations",
    ]),
    ...mapActions("leadResponseView", [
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
        this.searchLeadResponses(this.getSearchString);
      } else {
        if (this.getSearch) {
          this.commitSearchState(false);
          // Filters stay on when only the search is cleared
          if (this.getFilterState) {
            this.filterLeads();
          } else {
            this.leadResponseListing(true);
          }
        }
      }
    },
    clearSearch() {
      this.searchString = "";
      this.searchAction("");
    },
    async searchLeadResponses(search) {
      let url = window.location.origin;
      url += `/api/business/leads/responses?all=true`;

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
      this.isTableLoading = true;
      await axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.lead_response_listing);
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
      }).catch((err) => {
        console.error("Search leads error:", err);
      }).finally(() => {
        if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
      });
    },
    changeCompact() {
      this.commitCompactFlag(!this.getCompact);
    },
    /** "FIRST NAME" -> "First Name", keeps short acronyms like VIN as-is */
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
        this.filterLeads();
      } else {
        this.resetFilters();
      }
    },
    unsavedView() {
      const vm = this;
      //check for the flag if flag is 0 that means the pop up is there and dont do any thing.
      // If flag is 1 that means reset the value to 0, show the popup
      if (this.lead_response_view_flag == 1) {
        this.lead_response_view_flag = 0;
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
              JSON.parse(JSON.stringify(this.lead_response_view_default)),
            );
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
                `/api/business/leads/responses/views/update/${this.getViewId}`,
            }).then((response) => {
              this.$swal({
                showConfirmButton: false,
                icon: "success",
                toast: true,
                timer: 2000,
                position: "bottom",
                title: "Lead Response View Updated.",
              });
            });
          }
          this.lead_response_view_flag = 1;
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
      this.isTableLoading = true;
      axios({
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url:
          window.location.origin +
          `/api/business/leads/responses/views/update/${this.getViewId}`,
      }).then((response) => {
        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: "Lead Response View Changed.",
        });

        this.commitLoadState(false);
        vm.leadResponseListing();
      }).catch((err) => {
        console.error("Update sort column error:", err);
      }).finally(() => {
        this.isTableLoading = false;
      });
    },
    filterLeads() {
      let url = window.location.origin;
      url += `/api/business/leads/responses?all=true`;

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
      this.isTableLoading = true;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.lead_response_listing);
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
          title: `Lead has been filtered.`,
        });
      }).catch((err) => {
        if (this.isLatestListRequest(requestId)) this.commitFilterState(wasFiltered);
        console.error("Filter leads error:", err);
      }).finally(() => {
        if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
      });
    },
    resetFilters() {
      this.commitFilters({ name: "status", value: "" });
      this.commitFilters({ name: "source", value: "" });
      this.commitFilters({ name: "assignee", value: "" });
      this.commitFilters({ name: "date_start", value: "" });
      this.commitFilters({ name: "date_end", value: "" });

      if (this.getSearch) {
        this.searchLeadResponses(this.getSearchString);
      } else {
        this.leadResponseListing(true);
      }
      this.commitFilterState(false);
      this.$swal({
        showConfirmButton: false,
        icon: "success",
        toast: true,
        timer: 2000,
        position: "bottom",
        title: "Filters have been reset.",
      });
    },
    changeLeadResponseView(id) {
      this.commitSearchString("");
      this.commitSearchState(false);

      this.commitFilterState(false);
      this.commitFilters({ name: "status", value: "" });
      this.commitFilters({ name: "source", value: "" });
      this.commitFilters({ name: "assignee", value: "" });
      this.commitFilters({ name: "date_start", value: "" });
      this.commitFilters({ name: "date_end", value: "" });

      let vm = this;
      this.clearBulkSelection();
      const requestId = this.startListRequest();
      const viewRequestId = ++this.viewRequestId;
      this.isTableLoading = true;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url:
          window.location.origin +
          `/api/business/leads/responses/views/result/${id}`,
      }).then((response) => {
        // The chosen view is applied and remembered even when a search has started meanwhile;
        // only the leads below must come from the newest request
        if (viewRequestId === this.viewRequestId) {
          this.commitViewId(response.data.lead_response_id);
          this.commitViewTitle(response.data.header);
          this.updateView(Object.values(response.data.view));
          this.lead_response_view_default = JSON.parse(
            JSON.stringify(Object.values(response.data.view)),
          );
          // Remember this view for the user
          axios({
            method: "get",
            headers: {
              Authorization: "Bearer " + window.$cookies.get("_token"),
            },
            url:
              window.location.origin +
              `/api/business/user/lead-response/update?id=${this.getViewId}`,
          }).then((response) => {
            this.$swal({
              showConfirmButton: false,
              icon: "success",
              toast: true,
              timer: 2000,
              position: "bottom",
              title: "Lead User View Changed.",
            });
          });
        }
        if (!this.isLatestListRequest(requestId)) return;

        this.commitViewEntities(response.data.lead_response_listing);
        this.commitRequestUrl(
          window.location.origin +
            `/api/business/leads/responses/views/result/${id}`,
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
      }).catch((err) => {
        console.error("Change lead response view error:", err);
      }).finally(() => {
        if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
      });
    },

    pagination(n = 1) {
      const vm = this;
      let url = window.location.origin;

      if (this.getSearch || this.getFilterState) {
        url += `/api/business/leads/responses?all=true`;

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
        url += `/api/business/leads/responses/views/result/${this.getViewId}?page=`;
      }

      url += n;
      url += "&items=";
      url += this.getEntitiesCount;
      this.clearBulkSelection();
      const requestId = this.startListRequest();
      this.isTableLoading = true;

      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.lead_response_listing);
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
      }).catch((err) => {
        console.error("Pagination error:", err);
      }).finally(() => {
        if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
      });
    },
    paginationWithUrl(url) {
      const vm = this;
      this.clearBulkSelection();
      const requestId = this.startListRequest();
      this.isTableLoading = true;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.lead_response_listing);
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
      }).catch((err) => {
        console.error("Pagination with url error:", err);
      }).finally(() => {
        if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
      });
    },
    lead_responses_views() {
      let vm = this;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: window.location.origin + "/api/business/leads/responses/views",
      }).then((response) => {
        vm.$data.lead_response_views = response.data.lead_response_views;
      });
    },
    async leadResponseListing(refresh = false) {
      let vm = this;

      if (refresh || !this.getLoadState) {
        const requestId = this.startListRequest();
        const viewRequestId = ++this.viewRequestId;
        this.isTableLoading = true;
        await axios({
          method: "get",
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
          url: window.location.origin + `/api/business/user/lead-response`,
        }).then((response) => {
          // The view (name + columns) is still needed when a search has started meanwhile;
          // only the leads below must come from the newest request
          if (viewRequestId === this.viewRequestId) {
            this.commitViewId(response.data.lead_response_id);
            this.commitViewTitle(response.data.header);
            this.updateView(Object.values(response.data.view));
            this.lead_response_view_default = JSON.parse(
              JSON.stringify(Object.values(response.data.view)),
            );
          }
          if (!this.isLatestListRequest(requestId)) return;

          this.commitViewEntities(response.data.lead_response_listing);
          this.commitRequestUrl(
            window.location.origin + `/api/business/user/lead-response`,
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
        }).catch((err) => {
          console.error("Lead response listing error:", err);
        }).finally(() => {
          if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
        });

        this.commitLoadState(true);
      }
    },
    async onlyListingSmartView(refresh = false) {
      let vm = this;

      if (refresh || !this.getLoadState) {
        await axios({
          method: "get",
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
          url: window.location.origin + `/api/business/user/lead-response`,
        }).then((response) => {
          this.commitViewId(response.data.lead_response_id);
          this.commitViewTitle(response.data.header);
          this.updateView(Object.values(response.data.view));
          this.lead_response_view_default = JSON.parse(
            JSON.stringify(Object.values(response.data.view)),
          );
        });

        this.commitLoadState(true);
      }
    },
    clearBulkSelection() {
      /** Toggle through 0 (integer) so row checkboxes always receive the reset, then back to "0". */
      this.bulk_select = 0;
      this.$nextTick(() => {
        this.bulk_select = "0";
      });
      this.removeEveryLeadResponseId();
    },
    resetBulkColumns() {
      Object.keys(this.form).forEach((key) => {
        this.form[key] = "";
      });
    },
    applyBulkOptions() {
      const vm = this;
      let formData = new FormData();
      formData.append("lead_response_ids", this.getLeadResponseIds);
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
        url: window.location.origin + `/api/leads/responses/updates`,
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
        .catch(function(error) {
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
    applyBulkDelete() {
      const vm = this;
      let formData = new FormData();
      formData.append("lead_response_ids", this.getLeadResponseIds);
      axios({
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: window.location.origin + `/api/leads/responses/deletes`,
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
        .catch(function(error) {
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
        text: "Please confirm if you want to delete the leads.",
      }).then((result) => {
        console.log(result);
        if (result.isDismissed) {
        } else if (result.isConfirmed) {
          vm.applyBulkDelete();
        }
      });
    },
  },
  async created() {
    this.getLeadConfigurations();

    await this.lead_responses_views();

    if (this.getSearch && !this.getLoadState) {
      await this.onlyListingSmartView();
      await this.searchLeadResponses(this.searchString);
    } else {
      await this.leadResponseListing();
    }
  },
  async mounted() {
    await this.getAllUsers();

    if (Number.isInteger(parseInt(this.getCurrentEntity))) {
      let rows = document.querySelector(
        "#lead_response_" + this.getCurrentEntity,
      );

      // line is zero-based
      // line is the row number that you want to see into view after scroll
      if (rows) {
        rows.classList.add("is-selected");
        rows.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  },
};
</script>
<style lang="scss">
/* ==========================================================================
   Leads listing — modern table layout
   Rules are scoped to #lead-response-section, #deal-list-section, #customer-list-section and #test-drive-list-section (Deals,
   Customers and Test Drives listings reuse the same lr-* classes) so other modules are untouched.
   ========================================================================== */
#lead-response-section,
#deal-list-section,
#customer-list-section,
#test-drive-list-section,
#vendor-list-section,
#test-drive-customer-list-section,
#dvi-list-section {
  --lr-bg: #f5f7fb;
  --lr-surface: #ffffff;
  --lr-border: #e2e8f0;
  --lr-border-strong: #cbd5e1;
  --lr-head-bg: #ffffff;
  --lr-text: #0f172a;
  --lr-text-2: #334155;
  --lr-muted: #64748b;
  --lr-primary: #2563eb;
  --lr-primary-hover: #1d4ed8;
  --lr-primary-soft: #eff6ff;
  --lr-row-hover: #f8fafc;
  --lr-radius: 12px;
  font-family: var(--zd-font-family);
  font-size: 14.14px;
  color: var(--lr-text);

  .lr-page {
    /* top padding clears the fixed theme navbar (~45px + 1px border + 8px gap), matching Inventory */
    padding: 54px 12px 0.85rem;
    background: var(--lr-bg);
    /* full-height column: header/toolbar fixed, table area takes the rest and scrolls */
    display: flex;
    flex-direction: column;
    height: 100vh;
    box-sizing: border-box;
    overflow: hidden;
  }

  /* ---------- KPI strip + actions (matching Inventory listing) ---------- */
  .lr-kpi-row {
    display: flex;
    align-items: stretch;
    gap: 12px;
    margin-bottom: 0.75rem;
    flex-wrap: wrap;
    flex-shrink: 0;
  }
  .lr-kpi-strip {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    align-items: stretch;
    background: var(--lr-surface);
    border: 1px solid var(--lr-border);
    border-radius: var(--lr-radius);
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    overflow: hidden;
  }
  .lr-kpi-item {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 5px 14px;
    min-height: 44px;
    position: relative;
    & + .lr-kpi-item::before {
      content: "";
      position: absolute;
      left: 0;
      top: 10px;
      bottom: 10px;
      width: 1px;
      background: var(--lr-border);
    }
  }
  .lr-kpi-icon {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    font-size: 17.17px;
    &--blue { background: #eaf1ff; color: #2563eb; }
    &--green { background: #e9f9ef; color: #16a34a; }
    &--purple { background: #f3edff; color: #7c3aed; }
    &--orange { background: #fff3e6; color: #ea7a12; }
    &--red { background: #ffecec; color: #dc2626; }
  }
  .lr-kpi-text {
    min-width: 0;
  }
  .lr-kpi-value {
    font-size: 17.17px;
    font-weight: 700;
    color: var(--lr-text);
    line-height: 1.1;
  }
  .lr-kpi-label {
    font-size: 12.12px;
    line-height: 1.2;
    color: var(--lr-text-2);
    white-space: normal;
  }
  .lr-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    margin-bottom: 0.75rem;
  }
  .lr-title {
    font-size: 1.364rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--lr-text);
    margin: 0;
    line-height: 1.2;
  }
  .lr-subtitle {
    margin: 0.15rem 0 0;
    font-size: 0.858rem;
    font-weight: 500;
    color: var(--lr-muted);
  }
  .lr-subtitle-sep {
    margin: 0 0.35rem;
  }
  .lr-header-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .lr-icon-btn {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px; /* same control height as the Add Inventory button and the toolbar below */
    border-radius: 9px;
    border: 1px solid var(--lr-border);
    background: var(--lr-surface);
    color: var(--lr-text-2);
    font-size: 1.212rem;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s, color 0.15s;
    &:hover {
      border-color: var(--lr-border-strong);
      color: var(--lr-text);
      background: #f8fafc;
    }
    &.is-active {
      color: var(--lr-primary);
      border-color: #bfdbfe;
      background: var(--lr-primary-soft);
    }
  }
  .lr-dot {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--lr-primary);
  }
  .lr-primary-btn {
    height: 36px;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0 1.05rem;
    border-radius: 9px;
    background: var(--lr-primary) !important;
    border-color: var(--lr-primary) !important;
    color: #ffffff !important;
    font-size: 13.635px;
    font-weight: 600;
    white-space: nowrap;
    line-height: 1;
    box-shadow: 0 1px 2px rgba(37, 99, 235, 0.2);
    transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;
    &:hover {
      background: var(--lr-primary-hover) !important;
      border-color: var(--lr-primary-hover) !important;
    }
    i {
      /* theme sets `.btn i { position: relative; top: 3px }` — reset so the icon centres with the label */
      position: static;
      top: 0;
      font-size: 1.111rem;
      line-height: 1;
      display: inline-flex;
    }
  }
  .lr-bulk-actions .btn i,
  .lr-icon-btn i {
    position: static;
    top: 0;
    line-height: 1;
  }

  /* ---------- Toolbar ---------- */
  .lr-toolbar {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    flex-wrap: wrap;
    margin-bottom: 0.75rem;
  }
  .lr-search {
    position: relative;
    /* the spin animation replaces the translateY below, so centre the spinner without it */
    i.bx-spin { top: calc(50% - 0.5em); line-height: 1; }
    flex: 1 1 300px;
    max-width: 480px;
    i {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 1.111rem;
      color: #94a3b8;
      pointer-events: none;
    }
    input {
      width: 100%;
      height: 36px;
      padding: 0 0.85rem 0 2.3rem;
      border: 1px solid var(--lr-border);
      border-radius: 8px;
      background: var(--lr-surface);
      color: var(--lr-text);
      font-size: 13.13px;
      outline: none;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
      transition: border-color 0.15s, box-shadow 0.15s;
      &::placeholder {
        color: #94a3b8;
      }
      &:focus {
        border-color: var(--lr-primary);
        box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
      }
    }
  }
  .lr-select-wrap {
    position: relative;
    display: inline-block;
  }
  .lr-select {
    appearance: none;
    -webkit-appearance: none;
    height: 36px;
    min-width: 155px;
    max-width: 220px;
    padding: 0 2rem 0 0.85rem;
    border: 1px solid var(--lr-border);
    border-radius: 8px;
    background: var(--lr-surface);
    color: var(--lr-text-2);
    font-size: 13.13px;
    font-weight: 500;
    cursor: pointer;
    outline: none;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
    &:hover {
      border-color: var(--lr-border-strong);
      background: #f8fafc;
    }
    &:focus {
      border-color: var(--lr-primary);
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
    }
  }
  .lr-select-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    text-align: left;
    span {
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  .lr-select-icon {
    color: var(--lr-muted);
    font-size: 1.111rem;
  }
  .lr-chevron {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(calc(-50% - 1px));
    color: var(--lr-muted);
    font-size: 1.161rem;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }
  .lr-select-sm {
    height: 30px;
    min-width: 68px;
    font-size: 0.858rem;
    padding: 2px 24px 2px 8px;
  }
  .lr-link-btn {
    border: 0;
    background: transparent;
    color: var(--lr-primary);
    font-size: 0.909rem;
    font-weight: 500;
    padding: 0.25rem 0.4rem;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    &:hover {
      text-decoration: underline;
    }
  }

  /* Views dropdown */
  .lr-views-menu {
    min-width: 270px;
    padding: 0.4rem 0;
    border: 1px solid var(--lr-border);
    border-radius: 12px;
    box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
    margin-top: 6px;
  }
  .lr-menu-heading {
    margin: 0.35rem 0 0.15rem;
    padding: 0.25rem 1rem;
    font-size: 0.727rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--lr-muted);
  }
  .lr-menu-empty {
    margin: 0;
    padding: 0.4rem 1rem;
    font-size: 0.858rem;
    color: var(--lr-muted);
  }
  .lr-views-scroll {
    max-height: 200px;
    overflow-y: auto;
  }
  .lr-view-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    cursor: pointer;
    color: var(--lr-text);
    &.is-current {
      background: var(--lr-primary-soft);
      color: var(--lr-primary);
      font-weight: 500;
    }
  }
  .lr-view-edit {
    color: var(--lr-muted);
    &:hover {
      color: var(--lr-primary);
    }
  }
  .lr-menu-footer {
    border-top: 1px solid var(--lr-border);
    margin-top: 0.4rem;
    padding: 0.6rem 0.75rem 0.25rem;
  }

  /* ---------- Bulk bar (shown in place of the toolbar) ---------- */
  .lr-bulkbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
    min-height: 48px;
    padding: 0.4rem 0.75rem;
    margin-bottom: 0.75rem;
    background: var(--lr-primary-soft);
    border: 1px solid #bfdbfe;
    border-radius: 10px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  }
  .lr-bulk-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  .lr-bulk-count {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 32px;
    padding: 0 0.85rem;
    border: 1px solid #bfdbfe;
    border-radius: 6px;
    background: #dbeafe;
    color: #1d4ed8;
    font-size: 12.625px;
    font-weight: 600;
    white-space: nowrap;
    i {
      font-size: 1.01rem;
    }
  }
  .lr-bulk-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 32px;
    padding: 0 0.85rem;
    border-radius: 6px;
    border: 1px solid var(--lr-border);
    background: var(--lr-surface);
    font-size: 13.13px;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    text-decoration: none !important;
    transition: background 0.15s, border-color 0.15s, color 0.15s;
    i {
      position: static;
      top: 0;
      font-size: 1.01rem;
      line-height: 1;
    }
  }
  .lr-bulk-btn--danger {
    border-color: #f3b4b4;
    color: #d64545;
    &:hover {
      background: #fdeeee;
      border-color: #e05252;
      color: #c23434;
    }
  }
  .lr-bulk-btn--primary {
    border-color: #bfdbfe;
    color: #1d4ed8;
    &:hover {
      background: var(--lr-primary-soft);
      border-color: var(--lr-primary);
      color: #1d4ed8;
    }
  }
  .lr-bulk-btn--ghost {
    color: var(--lr-text-2);
    &:hover {
      background: #f8fafc;
      border-color: var(--lr-border-strong);
      color: var(--lr-text);
    }
  }

  /* ---------- Table card ---------- */
  .lr-card {
    position: relative;
    background: var(--lr-surface);
    border: 1px solid var(--lr-border);
    border-radius: var(--lr-radius);
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    overflow: hidden;
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;

    .zd-leads-loading-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 255, 255, 0.76);
      backdrop-filter: blur(2px);
      z-index: 50;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--lr-radius);
      pointer-events: all;

      .zd-loading-indicator-card {
        display: inline-flex;
        align-items: center;
        gap: 0.65rem;
        padding: 0.85rem 1.6rem;
        background: #ffffff;
        border: 1px solid #e5e7eb;
        border-radius: 10px;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
        color: #374151;
        font-size: 0.959rem;
        font-weight: 600;

        i {
          font-size: 1.464rem;
          color: #2563eb;
        }
      }
    }
  }
  .lr-table-wrap {
    flex: 1 1 auto;
    min-height: 240px;
    overflow: auto;
  }
  .lr-header,
  .lr-toolbar,
  .lr-bulkbar,
  .lr-footer {
    flex-shrink: 0;
  }
  .lr-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: 14.625px;
    color: var(--lr-text);

    thead th {
      position: sticky;
      top: 0;
      z-index: 2;
      background: var(--lr-head-bg);
      color: var(--lr-text);
      font-weight: 700;
      font-size: 11.11px;
      text-align: left;
      text-transform: uppercase;
      letter-spacing: 0.02em;
      white-space: nowrap;
      padding: 14px 10px; /* header row height matches Inventory */
      border-bottom: 1px solid #e2e8f0;
      min-width: 150px;
      &.lr-col-wide {
        min-width: 230px;
      }
      &.is-sorted {
        color: var(--lr-text);
      }
    }
    th.lr-col-check,
    td.lr-col-check {
      /* left gap matches the Inventory list (about 23px from the card edge to the checkbox) */
      width: 45px;
      min-width: 45px;
      /* !important: the generic th/td padding rules are more specific and were winning */
      padding-left: 15px !important;
      padding-right: 0.25rem !important;
    }
    th.lr-col-avatar,
    td.lr-col-avatar {
      width: 82px;
      min-width: 82px;
    }
    th.lr-col-actions,
    td.lr-col-actions {
      width: 50px;
      min-width: 50px;
      text-align: center;
    }

    .lr-sort {
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      user-select: none;
      > span {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
      }
      i {
        font-size: 1.01rem;
        color: var(--lr-primary);
      }
      .lr-sort-idle {
        color: #b4bccb;
      }
      &:hover .lr-sort-idle {
        color: var(--lr-text-2);
      }
    }

    tbody tr {
      transition: background 0.12s;
      &:hover {
        background: var(--lr-row-hover);
      }
      &.is-selected {
        background: var(--lr-primary-soft);
      }
      /* Row of the lead the user just came back from */
      &.row-last-viewed {
        background: #fff8e1;
        animation: lr-row-flash 1.6s ease-out 1;
        td:first-child {
          box-shadow: inset 3px 0 0 #f59e0b;
        }
      }
    }
    tbody td {
      padding: 9px 10px;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
      text-align: left;
      font-size: 14.625px;
      color: #1e293b;
      line-height: 1.35;
    }
    tbody tr:last-child td {
      border-bottom: 0;
    }
  }

  .lr-checkbox,
  .lr-table .select_check {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: var(--lr-primary);
    vertical-align: middle;
  }

  .lr-custom-chk-container {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    cursor: pointer;
    user-select: none;
    margin: 0;
    vertical-align: middle;

    .lr-custom-chk-input {
      position: absolute;
      opacity: 0;
      cursor: pointer;
      height: 0;
      width: 0;

      &:checked ~ .lr-custom-chk-box {
        background-color: #2563eb;
        border-color: #2563eb;

        &:after {
          display: block;
        }
      }
    }

    .lr-custom-chk-box {
      position: relative;
      display: inline-block;
      height: 16px;
      width: 16px;
      background-color: #ffffff;
      border: 1.5px solid #cbd5e1;
      border-radius: 4px;
      transition: all 0.15s ease;

      &:after {
        content: "";
        position: absolute;
        display: none;
        left: 4.5px;
        top: 1.5px;
        width: 4.5px;
        height: 8.5px;
        border: solid #ffffff;
        border-width: 0 2px 2px 0;
        transform: rotate(45deg);
      }
    }

    &:hover .lr-custom-chk-box {
      border-color: #94a3b8;
    }
  }

  /* Cells */
  .lr-lead-cell {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }
  .lr-vehicle-cell {
    display: inline-flex;
    flex-direction: column;
    line-height: 1.3;
    small {
      color: var(--lr-muted);
      font-size: 0.75rem;
    }
  }
  .lr-avatar {
    width: 30px;
    height: 30px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 0.788rem;
    letter-spacing: 0.02em;
    flex-shrink: 0;
    cursor: pointer;
  }
  .lr-avatar-sm {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    font-size: 0.687rem;
    cursor: inherit;
  }
  .lr-snapshot-btn {
    border: 0;
    background: transparent;
    color: var(--lr-muted);
    font-size: 1.161rem;
    padding: 0.2rem;
    border-radius: 6px;
    cursor: pointer;
    line-height: 1;
    &:hover {
      color: var(--lr-primary);
      background: var(--lr-primary-soft);
    }
  }
  .lr-cell-strong {
    font-weight: 400;
    color: var(--lr-text);
  }
  .lr-cell-muted {
    color: var(--lr-muted);
  }
  .lr-cell-icon {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    white-space: nowrap;
    i {
      font-size: 1.06rem;
    }
  }
  .lr-icon-phone {
    color: #0ea5c6;
  }
  .lr-icon-mail {
    color: #22a35a;
  }
  .lr-date {
    display: flex;
    flex-direction: column;
    line-height: 1.25;
    white-space: nowrap;
    small {
      color: var(--lr-muted);
      font-size: 0.808rem;
    }
  }
  .lr-mono {
    font-variant-numeric: tabular-nums;
    color: var(--lr-text-2);
    letter-spacing: 0.01em;
  }
  .lr-user {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    white-space: nowrap;
  }
  .lr-unassigned {
    color: var(--lr-muted);
    font-style: italic;
  }

  /* Status pills */
  .lr-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.3rem 0.7rem;
    border-radius: 7px;
    font-size: 14.625px;
    font-weight: 500;
    white-space: nowrap;
    line-height: 1.2;
    background: #eef1f5;
    color: #4b5563;
  }
  .lr-pill--blue { background: #eff6ff; color: #1d4ed8; }
  .lr-pill--green { background: #e3f6e8; color: #1e8a43; }
  .lr-pill--amber { background: #fff3d1; color: #a26a00; }
  .lr-pill--red { background: #fde6e6; color: #c23434; }
  .lr-pill--purple { background: #efe8ff; color: #6b46c1; }
  .lr-pill--teal { background: #def6f3; color: #11806f; }
  .lr-pill--gray { background: #eef1f5; color: #5b6575; }

  /* Inline editors (status / assignee) */
  .lr-inline-edit {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    cursor: pointer;
    .lr-edit-hint {
      font-size: 1.01rem;
      color: var(--lr-muted);
      opacity: 0;
      transition: opacity 0.15s;
    }
    &:hover .lr-edit-hint {
      opacity: 1;
    }
  }
  .lr-inline-form {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    select {
      height: 36px;
      min-width: 160px;
      border-radius: 8px;
      font-size: 0.909rem;
    }
    i {
      font-size: 1.364rem;
      cursor: pointer;
    }
  }

  /* Row actions */
  .lr-row-menu-btn {
    border: 0;
    background: transparent;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    color: var(--lr-text-2);
    font-size: 1.313rem;
    line-height: 1;
    cursor: pointer;
    &:hover {
      background: #eef1f5;
      color: var(--lr-text);
    }
  }
  .lr-row-menu {
    border: 1px solid var(--lr-border);
    border-radius: 10px;
    box-shadow: 0 10px 28px rgba(15, 23, 42, 0.12);
    padding: 0.35rem 0;
    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      cursor: pointer;
    }
  }

  /* Empty state */
  .lr-empty {
    padding: 3.5rem 1rem;
    text-align: center;
    color: var(--lr-muted);
    i {
      font-size: 2.525rem;
      color: #c3cad6;
    }
    p {
      margin: 0.5rem 0 0.2rem;
      font-size: 1.06rem;
      font-weight: 500;
      color: var(--lr-text-2);
    }
  }
  .lr-empty-row:hover {
    background: transparent !important;
  }

  /* Compact mode */
  .compact .lr-table {
    font-size: 0.833rem;
    thead th {
      padding-top: 0.35rem;
      padding-bottom: 0.35rem;
    }
    tbody td {
      padding-top: 0.25rem;
      padding-bottom: 0.25rem;
    }
    .lr-avatar {
      width: 24px;
      height: 24px;
      border-radius: 6px;
      font-size: 0.687rem;
    }
    .lr-date small {
      display: none;
    }
  }

  /* ---------- Footer / pagination ---------- */
  .lr-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
    padding: 0.4rem 1.25rem;
    border-top: 1px solid var(--lr-border);
    background: var(--lr-surface);
  }
  .lr-footer-info {
    color: var(--lr-text-2);
    font-size: 0.884rem;
  }
  .lr-footer-right {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    flex-wrap: wrap;
  }
  .lr-pagination {
    display: flex;
    align-items: center;
    gap: 0.2rem;
    list-style: none;
    margin: 0;
    padding: 0.15rem;
    border: 1px solid var(--lr-border);
    border-radius: 8px;
  }
  .lr-page-btn {
    min-width: 30px;
    height: 30px;
    padding: 0 0.45rem;
    border: 1px solid transparent;
    border-radius: 6px;
    background: transparent;
    color: var(--lr-text-2);
    font-size: 0.884rem;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    i {
      font-size: 1.06rem;
    }
    &:hover:not(:disabled):not(.active) {
      background: #f1f4f8;
      color: var(--lr-text);
    }
    &.active {
      border-color: var(--lr-primary);
      color: #ffffff;
      background: var(--lr-primary);
      font-weight: 600;
    }
    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
  }
  .lr-page-gap {
    display: inline-block;
    min-width: 20px;
    text-align: center;
    color: var(--lr-muted);
  }
  .lr-per-page {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    color: var(--lr-text-2);
    font-size: 0.884rem;
    text-transform: none;
  }

  /* ---------- Modals (Columns / Filters) ---------- */
  .lr-modal {
    .modal-content {
      border: 1px solid var(--lr-border);
      border-radius: 16px;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.18);
      overflow: hidden;
    }
    .modal-dialog {
      max-width: 520px;
    }
    .lr-modal-sm {
      max-width: 400px;
    }
  }
  /* Filters: let dropdown menus and date popups extend past the dialog */
  #filters .modal-content {
    overflow: visible;
  }
  #filters .lr-modal-header {
    border-radius: 16px 16px 0 0;
  }
  #filters .lr-modal-footer {
    border-radius: 0 0 16px 16px;
  }
  #filters .lr-modal-body {
    max-height: none;
  }
  .lr-modal-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding: 1rem 1.35rem;
    background: var(--lr-head-bg);
    border-bottom: 1px solid #dbeafe;
  }
  .lr-modal-title {
    margin: 0;
    font-size: 1.313rem;
    font-weight: 600;
    color: var(--lr-text);
    letter-spacing: -0.01em;
  }
  .lr-modal-subtitle {
    margin: 0.2rem 0 0;
    font-size: 0.884rem;
    color: var(--lr-muted);
  }
  .lr-modal-close {
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--lr-muted);
    font-size: 1.414rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    &:hover {
      background: #f1f4f8;
      color: var(--lr-text);
    }
    i {
      position: static;
      top: 0;
    }
  }
  .lr-modal-meta {
    padding: 0.6rem 1.4rem;
    font-size: 0.808rem;
    font-weight: 500;
    color: var(--lr-text-2);
    background: var(--lr-head-bg);
    border-bottom: 1px solid var(--lr-border);
  }
  .lr-modal-body {
    max-height: 60vh;
  }
  .lr-modal-footer {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 0.5rem;
    padding: 0.9rem 1.4rem;
    border-top: 1px solid var(--lr-border);
    background: var(--lr-surface);
  }
  .lr-modal-footer--split {
    justify-content: space-between;
  }
  .lr-modal-btn {
    height: 40px;
    padding: 0 1.25rem;
    border-radius: 10px;
    font-weight: 500;
  }
  .lr-btn-ghost {
    height: 40px;
    padding: 0 0.9rem;
    border-radius: 10px;
    border: 1px solid var(--lr-border);
    background: var(--lr-surface);
    color: var(--lr-text-2);
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-weight: 500;
    i {
      position: static;
      top: 0;
      font-size: 1.111rem;
    }
    &:hover {
      background: #f8fafc;
      color: var(--lr-text);
    }
  }

  /* Column list */
  .lr-column-list {
    list-style: none;
    margin: 0;
    padding: 0.4rem 0;
  }
  .lr-column-item {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.55rem 1.4rem 0.55rem 1rem;
    background: var(--lr-surface);
    transition: background 0.12s;
    &:hover {
      background: var(--lr-row-hover);
    }
    &.is-hidden .lr-column-label {
      color: var(--lr-muted);
    }
    &.ghost {
      opacity: 0.6;
      background: var(--lr-primary-soft);
    }
  }
  .lr-drag-handle {
    cursor: grab;
    color: #b4bccb;
    font-size: 1.212rem;
    padding: 0.2rem;
    border-radius: 6px;
    &:hover {
      color: var(--lr-text-2);
      background: #eef1f5;
    }
    &:active {
      cursor: grabbing;
    }
  }
  .lr-column-label {
    flex: 1 1 auto;
    margin: 0;
    font-size: 0.959rem;
    font-weight: 500;
    color: var(--lr-text);
    text-transform: none;
    cursor: pointer;
    user-select: none;
  }

  /* Toggle switch (wraps the existing checkbox) */
  .lr-switch {
    position: relative;
    display: inline-block;
    width: 38px;
    height: 22px;
    flex-shrink: 0;
    input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      opacity: 0;
      cursor: pointer;
      z-index: 1;
    }
    .lr-switch-track {
      position: absolute;
      inset: 0;
      border-radius: 999px;
      background: #d6dce5;
      transition: background 0.15s;
      &::after {
        content: "";
        position: absolute;
        top: 3px;
        left: 3px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.2);
        transition: transform 0.15s;
      }
    }
    input:checked + .lr-switch-track {
      background: #16a34a;
      &::after {
        transform: translateX(16px);
      }
    }
    input:focus-visible + .lr-switch-track {
      box-shadow: 0 0 0 3px rgba(90, 141, 238, 0.25);
    }
  }

  /* Filters */
  .lr-filter-body {
    padding: 1.25rem 1.4rem 0.5rem;
    overflow: visible;
  }
  .lr-field {
    margin-bottom: 1.1rem;
  }
  .lr-field-label {
    display: block;
    margin-bottom: 0.4rem;
    font-size: 0.858rem;
    font-weight: 500;
    color: var(--lr-text-2);
    text-transform: none;
    letter-spacing: 0;
  }
  .lr-filter-body .v-select {
    .vs__dropdown-toggle {
      min-height: 44px;
      padding: 0 0.5rem 0 0.4rem;
      border: 1px solid var(--lr-border);
      border-radius: 10px;
      background: var(--lr-surface);
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    &:hover .vs__dropdown-toggle {
      border-color: var(--lr-border-strong);
    }
    &.vs--open .vs__dropdown-toggle {
      border-color: var(--lr-primary);
      box-shadow: 0 0 0 3px rgba(90, 141, 238, 0.15);
    }
    .vs__search,
    .vs__selected {
      font-size: 0.959rem;
      color: var(--lr-text);
    }
    .vs__search::placeholder {
      color: var(--lr-muted);
    }
    .vs__dropdown-menu {
      border: 1px solid var(--lr-border);
      border-radius: 10px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
      margin-top: 4px;
      padding: 0.3rem 0;
    }
    .vs__dropdown-option {
      padding: 0.5rem 0.9rem;
    }
    .vs__dropdown-option--highlight {
      background: var(--lr-primary-soft);
      color: var(--lr-primary);
    }
    .vs__clear,
    .vs__open-indicator {
      fill: var(--lr-muted);
    }
  }
  .lr-date-range {
    display: flex;
    align-items: flex-end;
    gap: 0.6rem;
  }
  .lr-date-field {
    flex: 1 1 0;
    min-width: 0;
  }
  .lr-date-caption {
    display: block;
    margin-bottom: 0.25rem;
    font-size: 0.758rem;
    color: var(--lr-muted);
  }
  .lr-date-sep {
    padding-bottom: 0.7rem;
    color: var(--lr-muted);
  }
  .lr-date-field .mx-datepicker {
    width: 100%;
  }
  .lr-date-field .mx-input {
    height: 44px;
    padding: 0 2.2rem 0 0.9rem;
    border: 1px solid var(--lr-border);
    border-radius: 10px;
    box-shadow: none;
    background: var(--lr-surface) !important;
    font-size: 0.959rem;
    color: var(--lr-text);
    &:hover {
      border-color: var(--lr-border-strong);
    }
    &:focus {
      border-color: var(--lr-primary);
      box-shadow: 0 0 0 3px rgba(90, 141, 238, 0.15);
    }
  }

  /* ---------- Responsive ---------- */
  @media (max-width: 767.98px) {
    .lr-page {
      padding: calc(45px + 1rem) 1rem 2.75rem;
      height: auto;
    }
    .lr-table-wrap {
      max-height: 70vh;
    }
    .lr-title {
      font-size: 1.616rem;
    }
    .lr-search {
      max-width: none;
      flex-basis: 100%;
    }
    .lr-footer {
      justify-content: center;
    }
    .lr-footer-right {
      justify-content: center;
    }
  }

  /* ---------- Legacy rules kept for modals / date pickers ---------- */
  .smart-view-edit-action {
    &:hover {
      font-weight: 800;
    }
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
    font-size: 1.414em;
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
    font-size: 1.414em;
    border: 0px;
    padding-left: 0px !important;
    margin-left: 3em !important;
  }
  .vdpComponent .vdpTimeUnit {
    min-width: 50px;
  }
  .notification-icon-small {
    font-size: 0.505em;
    height: 50px;
    width: 50px;
  }
  .vdpComponent .vdpClearInput {
    display: none !important;
  }
}
/* ---------- Header of the list pages, same as Inventory: search in the top header, number cards, one toolbar row.
   Used by Leads, Deals, Customers, Vendors, Test Drives, Test Drive Customers and DVI ---------- */
.app-content :is(#lead-response-section, #deal-list-section, #customer-list-section, #vendor-list-section,
  #test-drive-list-section, #test-drive-customer-list-section, #dvi-list-section) {
  --zd-hsearch-gutter: 1rem;

  .lr-kpi-row { align-items: center; margin-bottom: 10px; }
  .lr-toolbar { gap: 8px; margin-bottom: 10px; }

  /* Each number is its own card */
  .lr-kpi-strip { gap: 8px; background: transparent; border: 0; border-radius: 0; box-shadow: none; overflow: visible; }
  .lr-kpi-item {
    gap: 8px;
    padding: 6px 10px;
    background: #ffffff;
    border: 1px solid #e6eaf0;
    border-radius: 12px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    & + .lr-kpi-item::before { display: none; }
    &.is-active { border-color: #3b82f6; background: #eef4ff; }
  }
  .lr-kpi-icon { font-size: 18px; }
  .lr-kpi-value { font-size: 19px; line-height: 1.15; }
  .lr-kpi-label { font-size: 12.62px; }
  .lr-kpi-chevron { margin-left: auto; font-size: 18px; color: #2563eb; }

  /* Views + filters on the left, view tools on the right; every control is 36px high */
  .lr-toolbar .lr-select { border-radius: 9px; font-size: 13.635px; }
  .lr-toolbar-right { display: flex; align-items: center; gap: 8px; margin-left: auto; }
  .lr-filter-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 12px;
    border: 1px solid #e2e8f0;
    border-radius: 9px;
    background: #ffffff;
    color: #1d4ed8;
    font-size: 13.635px;
    font-weight: 600;
    white-space: nowrap;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    cursor: pointer;
    i { font-size: 17.17px; }
    &:hover { background: #f8fafc; }
    &.is-active { border-color: #93c5fd; }
  }
  /* Link to a sister page, e.g. Test Drives -> Test Drive Customers */
  .lr-nav-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 14px;
    border: 1px solid #bfdbfe;
    border-radius: 9px;
    background: #ffffff;
    color: #2563eb;
    font-size: 13.635px;
    font-weight: 600;
    white-space: nowrap;
    i { font-size: 17.17px; }
    &:hover { background: #eff6ff; color: #1d4ed8; text-decoration: none; }
  }
  .lr-filter-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 999px;
    background: #2563eb;
    color: #ffffff;
    font-size: 11.11px;
  }

  /* Small laptop and tablet: the cards swipe sideways when needed, so the buttons stay beside them */
  @media (max-width: 1199.98px) {
    .lr-kpi-chevron { display: none; }
    .lr-kpi-strip { flex: 1 1 0; overflow-x: auto; scrollbar-width: none;
      &::-webkit-scrollbar { display: none; } }
    .lr-kpi-item { flex: 1 0 auto; }
  }
  @media (max-width: 991.98px) {
    .lr-page { padding-top: 60px; }
  }
  @media (max-width: 767.98px) {
    /* overflow: lets the search row stay on top while scrolling */
    .lr-page { padding: 60px 1rem 2.75rem; overflow: visible; }
  }
  @media (max-width: 576px) {
    .lr-page { padding-top: 52px; }
    /* Create New Lead above the cards; the cards swipe sideways */
    .lr-header-actions { order: -1; margin-left: auto; }
    .lr-kpi-strip { flex: 0 0 100%; }
    .lr-kpi-item { min-width: 148px; }
    .lr-filter-btn { padding: 0 10px;
      span:not(.lr-filter-count) { display: none; } }
  }
}
@keyframes lr-row-flash {
  0% { background-color: #fde68a; }
  100% { background-color: #fff8e1; }
}
</style>
