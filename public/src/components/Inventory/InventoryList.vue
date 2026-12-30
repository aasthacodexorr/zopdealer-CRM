<template>
  <!-- BEGIN: Content-->
  <div class="app-content content">
    <div class="content-overlay"></div>
    <div class="content-body" id="inventory-response-section">
      <div class="inventory-module-page" :class="{ 'is-phone': isPhone, 'is-bulk': getInventoryIds.length > 0 }">
        <!-- SEARCH: sits in the top header beside the page title (slot #zd-header-tools in Layout/Header.vue).
             Phones: teleport is off, so it stays here as a sticky row on top of the page -->
        <teleport to="#zd-header-tools" defer :disabled="isPhone">
          <div class="inv-header-tools" :class="{ 'is-inpage': isPhone }">
            <div class="tier3-search-wrap inv-header-search" :class="{ 'is-loading': isTableLoading }">
              <i
                class="bx search-icon"
                :class="isTableLoading ? 'bx-loader-alt bx-spin text-primary' : 'bx-search'"
              ></i>
              <input
                type="text"
                id="searchText"
                class="tier3-search-input"
                v-debounce:600ms="searchAction"
                v-model="searchString"
                placeholder="Search inventory (VIN, Stock #, Make, Model...)"
              />
              <button
                v-if="searchString"
                type="button"
                class="clear-search-btn"
                title="Clear search"
                @click="clearSearch"
              >
                <i class="bx bx-x"></i>
              </button>
            </div>
          </div>
        </teleport>

        <!-- BULK ACTIONS BAR: shown only when vehicles are selected -->
        <div v-if="getInventoryIds.length > 0" class="inventory-tier3-card">
          <div class="tier3-bulk-mode">
            <div class="bulk-selection-summary">
              <span class="bulk-selection-count">
                <strong>{{ getInventoryIds.length }}</strong>
                {{ getInventoryIds.length === 1 ? "Record" : "Records" }} Selected.
              </span>
              <button
                type="button"
                class="btn-bulk-clear"
                @click="clearBulkSelection"
              >
                Clear
              </button>
            </div>

            <button
              type="button"
              class="btn-bulk-text btn-bulk-update"
              data-toggle="modal"
              data-target="#bulk-list"
            >
              <i class="bx bx-edit"></i> Mass Update
            </button>

            <div class="dropdown bulk-more-dropdown">
              <button
                type="button"
                class="btn-bulk-text btn-bulk-more"
                id="inventoryBulkMoreBtn"
                data-toggle="dropdown"
                aria-haspopup="true"
                aria-expanded="false"
                title="More actions"
              >
                <i class="bx bx-dots-horizontal-rounded"></i>
              </button>
              <div
                class="dropdown-menu bulk-more-menu"
                aria-labelledby="inventoryBulkMoreBtn"
              >
                <button
                  type="button"
                  class="dropdown-item bulk-more-item"
                  data-toggle="modal"
                  data-target="#bulk-syndication-update"
                >
                  <i class="bx bx-transfer"></i>
                  <span>Bulk Syndication</span>
                </button>
                <button
                  type="button"
                  class="dropdown-item bulk-more-item is-danger"
                  @click="confirmDeleteAction"
                >
                  <i class="bx bx-trash"></i>
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- KPI STRIP + Add Inventory -->
        <div class="inventory-kpi-row">
          <div class="kpi-strip">
            <div class="kpi-item is-active">
              <span class="kpi-icon kpi-blue"><i class="bx bx-car"></i></span>
              <div class="kpi-text">
                <div class="kpi-value">{{ totalInventoryCount }}</div>
                <div class="kpi-label">Total Inventory</div>
              </div>
              <i class="bx bx-chevron-right kpi-chevron"></i>
            </div>
            <div class="kpi-item">
              <span class="kpi-icon kpi-green"><i class="bx bx-cart"></i></span>
              <div class="kpi-text">
                <div class="kpi-value is-dash" title="Coming soon">—</div>
                <div class="kpi-label">Purchased (MTD)</div>
              </div>
            </div>
            <div class="kpi-item">
              <span class="kpi-icon kpi-purple"><i class="bx bx-purchase-tag-alt"></i></span>
              <div class="kpi-text">
                <div class="kpi-value is-dash" title="Coming soon">—</div>
                <div class="kpi-label">Sold (MTD)</div>
              </div>
            </div>
            <span class="kpi-sep" aria-hidden="true"></span>
            <div class="kpi-item">
              <span class="kpi-icon kpi-blue"><i class="bx bx-car"></i></span>
              <div class="kpi-text">
                <div class="kpi-value is-dash" title="Coming soon">—</div>
                <div class="kpi-label">Frontline Ready</div>
              </div>
            </div>
            <div class="kpi-item">
              <span class="kpi-icon kpi-orange"><i class="bx bx-time-five"></i></span>
              <div class="kpi-text">
                <div class="kpi-value is-dash" title="Coming soon">—</div>
                <div class="kpi-label">Over 60 Days</div>
              </div>
            </div>
            <div class="kpi-item">
              <span class="kpi-icon kpi-red"><i class="bx bx-time-five"></i></span>
              <div class="kpi-text">
                <div class="kpi-value is-dash" title="Coming soon">—</div>
                <div class="kpi-label">Over 90 Days</div>
              </div>
            </div>
          </div>

          <!-- Add Inventory + its menu, on the same line as the cards (like Leads) -->
          <div class="inv-pagehead-actions">
            <div class="btn-group split-inventory-btn-group dropdown" :class="{ show: isAddMenuOpen }">
                <router-link
                  :to="{ name: 'inventory-create' }"
                  class="btn-split-main"
                >
                  <i class="bx bx-plus mr-50"></i> Add Inventory
                </router-link>
                <button
                  type="button"
                  class="btn-split-toggle dropdown-toggle dropdown-toggle-split"
                  data-toggle="dropdown"
                  aria-haspopup="true"
                  :aria-expanded="isAddMenuOpen ? 'true' : 'false'"
                  title="Inventory Actions Menu"
                  @click.stop="isAddMenuOpen = !isAddMenuOpen"
                >
                  <i class="bx bx-chevron-down" style="font-size: 18px;"></i>
                </button>
                <div
                  class="dropdown-menu dropdown-menu-right shadow-sm border-0"
                  :class="{ show: isAddMenuOpen }"
                  style="min-width: 210px; margin-top: 4px;"
                >
                  <router-link
                    v-if="isAuthorized"
                    :to="{ name: 'inventory-updates-pricing' }"
                    class="dropdown-item d-flex align-items-center"
                    @click="isAddMenuOpen = false"
                  >
                    <i class="bx bxs-dollar-circle mr-1 text-primary"></i> Bulk Price Updates
                  </router-link>
                  <router-link
                    v-if="isAuthorized"
                    :to="{ name: 'inventory-updates-description' }"
                    class="dropdown-item d-flex align-items-center"
                    @click="isAddMenuOpen = false"
                  >
                    <i class="bx bx-text mr-1 text-info"></i> Bulk Description Updates
                  </router-link>
                  <a
                    v-if="isAuthorized"
                    href="javascript:void(0)"
                    class="dropdown-item d-flex align-items-center text-danger"
                    @click="isAddMenuOpen = false; warningForPurgeDeletingInventories()"
                  >
                    <i class="bx bxs-eraser mr-1"></i> Empty Recycle Bin
                  </a>
                  <div class="dropdown-divider"></div>
                  <router-link
                    :to="{ name: 'third-party-inventory' }"
                    class="dropdown-item d-flex align-items-center"
                    @click="isAddMenuOpen = false"
                  >
                    <i class="bx bx-import mr-1 text-secondary"></i> Bulk Import CSV
                  </router-link>
                  <router-link
                    :to="{ name: 'inventory-import' }"
                    class="dropdown-item d-flex align-items-center"
                    @click="isAddMenuOpen = false"
                  >
                    <i class="bx bx-upload mr-1 text-success"></i> Quick Inventory Import
                  </router-link>
                </div>
              </div>
          </div>
        </div>

        <!-- VIEWS + FILTERS + ACTIVE FILTERS (left), VIEW TOOLS (right) -->
        <div class="inventory-filter-toolbar">
          <div class="active-filters-wrap">
            <!-- Inventory views (All Inventory, custom views) -->
            <div class="inventory-views-dropdown dropdown">
              <button
                class="btn-views-toggle dropdown-toggle"
                type="button"
                id="inventoryViewsMenu"
                data-toggle="dropdown"
                data-display="static"
                aria-haspopup="true"
                aria-expanded="false"
                title="Select View"
              >
                <i class="bx bx-list-ul mr-50 text-primary"></i>
                <span>{{ selected_inventory }}</span>
              </button>
              <div class="dropdown-menu inventory-views-menu" aria-labelledby="inventoryViewsMenu">
                <h6 class="dropdown-header">
                  Default Views
                </h6>
                <a
                  v-for="inventory_view in getDefaultViews"
                  :key="inventory_view.id"
                  class="dropdown-item inventory-view-item"
                  :class="{ 'is-active': inventory_view.header === selected_inventory }"
                  href="javascript:void(0)"
                  @click="changeInventoryView(inventory_view.id)"
                >
                  <span class="view-item-label">{{ $helpers.truncate(inventory_view.header, 25, "...") }}</span>
                  <router-link
                    :to="{ name: 'inventory-view-update', params: { id: inventory_view.id } }"
                    class="view-edit-link"
                    title="Edit view"
                    @click.stop
                  >
                    <i class="bx bx-edit-alt"></i>
                  </router-link>
                </a>

                <div class="dropdown-divider"></div>
                <h6 class="dropdown-header">
                  Custom Views
                </h6>
                <div class="custom-views-scrollable">
                  <a
                    v-for="inventory_view in getCustomViews"
                    :key="inventory_view.id"
                    class="dropdown-item inventory-view-item"
                    :class="{ 'is-active': inventory_view.header === selected_inventory }"
                    href="javascript:void(0)"
                    @click="changeInventoryView(inventory_view.id)"
                  >
                    <span class="view-item-label">{{ $helpers.truncate(inventory_view.header, 25, "...") }}</span>
                    <router-link
                      :to="{ name: 'inventory-view-update', params: { id: inventory_view.id } }"
                      class="view-edit-link"
                      title="Edit view"
                      @click.stop
                    >
                      <i class="bx bx-edit-alt"></i>
                    </router-link>
                  </a>
                </div>

                <div class="dropdown-divider"></div>
                <router-link
                  :to="{ name: 'inventory-view-create' }"
                  class="dropdown-item view-create-link"
                >
                  <i class="bx bx-plus"></i>
                  <span>New Custom View</span>
                </router-link>
              </div>
            </div>
            <div class="dropdown toolbar-dropdown save-view-dropdown">
              <button
                type="button"
                class="btn-save-view"
                data-toggle="dropdown"
                aria-haspopup="true"
                aria-expanded="false"
              >
                <i class="bx bx-bookmark"></i>
                <span>Save View</span>
                <i class="bx bx-chevron-down"></i>
              </button>
              <div class="dropdown-menu toolbar-menu">
                <router-link :to="{ name: 'inventory-view-create' }" class="dropdown-item">
                  <i class="bx bx-plus"></i><span>Save as New View</span>
                </router-link>
                <router-link
                  v-if="getViewId"
                  :to="{ name: 'inventory-view-update', params: { id: getViewId } }"
                  class="dropdown-item"
                >
                  <i class="bx bx-edit-alt"></i><span>Edit Current View</span>
                </router-link>
              </div>
            </div>

            <!-- Make, Model and Year are inside this popup -->
            <button
              type="button"
              class="btn-more-filters"
              :class="{ active: moreFiltersCount > 0 }"
              data-toggle="modal"
              data-target="#filters"
              title="Filters"
              @click="$refs.filterModal && $refs.filterModal.syncFromStore()"
            >
              <i class="bx bx-filter-alt"></i>
              <span>Filters</span>
              <span v-if="moreFiltersCount > 0" class="more-filters-count">{{ moreFiltersCount }}</span>
            </button>

            <div v-if="activeFilterChips.length" class="active-chips-row">
              <span class="active-filters-label">Active Filters:</span>
              <span v-for="chip in activeFilterChips" :key="'chip_' + chip.key" class="filter-chip">
                <span>{{ chip.label }}: {{ chip.value }}</span>
                <button type="button" class="filter-chip-remove" :title="'Remove ' + chip.label" @click="removeFilterChip(chip)">
                  <i class="bx bx-x"></i>
                </button>
              </span>
              <button type="button" class="clear-all-link" @click="resetAllFilters">Clear All</button>
            </div>
          </div>

          <div class="toolbar-right">
            <div class="view-toggle">
              <button
                type="button"
                class="view-toggle-btn"
                :class="{ active: viewMode === 'list' }"
                title="Table view"
                @click="setViewMode('list')"
              >
                <i class="bx bx-list-ul"></i>
              </button>
              <button
                type="button"
                class="view-toggle-btn"
                :class="{ active: viewMode === 'grid' }"
                title="Card view"
                @click="setViewMode('grid')"
              >
                <i class="bx bx-grid-alt"></i>
              </button>
            </div>

            <div class="dropdown toolbar-dropdown">
              <button
                type="button"
                class="toolbar-icon-btn"
                data-toggle="dropdown"
                aria-haspopup="true"
                aria-expanded="false"
                title="More options"
              >
                <i class="bx bx-dots-vertical-rounded"></i>
              </button>
              <div class="dropdown-menu dropdown-menu-right toolbar-menu">
                <button type="button" class="dropdown-item" data-toggle="modal" data-target="#grid-list">
                  <i class="bx bx-columns"></i><span>Customize Columns</span>
                </button>
                <button type="button" class="dropdown-item" @click="changeCompact">
                  <i class="bx" :class="getCompact ? 'bx-expand' : 'bx-collapse'"></i>
                  <span>{{ getCompact ? "Normal View" : "Compact View" }}</span>
                </button>
                <button
                  v-if="isAuthorized"
                  type="button"
                  class="dropdown-item"
                  :class="{ 'is-on': getCurrentSyndicationViewStatus }"
                  @click="changeSyndicationViewStatus"
                >
                  <i class="bx bx-transfer"></i><span>Bulk Syndication</span>
                  <i v-if="getCurrentSyndicationViewStatus" class="bx bx-check menu-check"></i>
                </button>
              </div>
            </div>


            <router-link :to="{ name: 'inventory-settings' }" class="toolbar-icon-btn" title="Settings">
              <i class="bx bx-cog"></i>
            </router-link>
          </div>
        </div>
        <!-- 4. MAIN WORKSPACE: TABLE + PREVIEW PANEL (Side-by-Side) -->
          <div class="inventory-main-layout" :class="{ 'with-preview-open': isPreviewOpen }">
            <!-- LEFT: Table & Pagination Container -->
            <div class="inventory-table-container">
              <div class="inventory-table-card shadow-sm" style="position: relative;">
                <!-- Loading Overlay when filtering, searching, or paging -->
                <div v-if="isTableLoading" class="zd-inventory-loading-overlay">
                  <div class="zd-loading-indicator-card">
                    <i class="bx bx-loader-alt bx-spin text-primary"></i>
                    <span>Loading inventory...</span>
                  </div>
                </div>

                <!-- TABLE VIEW -->
                <div
                  v-if="viewMode === 'list'"
                  class="table-responsive inventory-table-responsive"
                  :class="{ compact: getCompact }"
                >
                  <!-- Fixed layout: column widths are set here and content can never widen them
                       (not in Bulk Syndication view, whose partner columns vary, or Compact view) -->
                  <table
                    class="inventory-main-table"
                    :class="{ 'is-fixed': !getCurrentSyndicationViewStatus && !getCompact }"
                    :style="{ '--inv-extra-cols': extraColumns.length }"
                  >
                    <thead>
                      <tr class="inventory-table-head-row">
                        <th class="th-checkbox">
                          <label class="custom-chk-container">
                            <input
                              class="custom-chk-input"
                              type="checkbox"
                              v-model="bulk_select"
                              :true-value="'1'"
                              :false-value="'0'"
                            />
                            <span class="custom-chk-box"></span>
                          </label>
                        </th>

                        <th class="th-flags"></th>

                        <th class="th-vehicle">
                          <!-- PHOTO sits over the thumbnail; the rest over title / VIN / Stock, on one line.
                               The inner box never makes the column wider than its set width. -->
                          <div class="th-vehicle-inner">
                            <span class="th-photo-label" @click.stop>PHOTO</span>
                            <span class="vehicle-th-labels">
                              <!-- Each word sorts by its own column; the active one is blue -->
                              <span
                                v-for="col in vehicleSortColumns"
                                :key="'sort_' + col.column"
                                class="th-sort-word"
                                :class="{ 'is-sorted': currentSortColumn === col.column }"
                                :title="'Sort by ' + col.label"
                                @click="toggleSort(col.column)"
                              >{{ col.label }}</span>
                              <span class="lr-sort"><span :class="vehicleSortColumn ? 'sort-active' : 'sort-idle'">{{ sortArrow(vehicleSortColumn) }}</span></span>
                            </span>
                          </div>
                        </th>

                        <template v-if="!getCurrentSyndicationViewStatus">
                          <th class="th-progress text-center">PROGRESS</th>

                          <th v-if="shownColumns.status" class="th-status th-sortable" @click="toggleSort('status')">
                            <span class="lr-sort">
                              <span>STATUS</span>
                              <span :class="sortArrowClass('status')">{{ sortArrow('status') }}</span>
                            </span>
                          </th>
                        </template>

                        <th class="th-dis th-sortable text-center" @click="toggleSort('days_in_stock')">
                          <span class="lr-sort justify-content-center">
                            <span>DIS</span>
                            <span :class="sortArrowClass('days_in_stock')">{{ sortArrow('days_in_stock') }}</span>
                          </span>
                        </th>

                        <template v-if="!getCurrentSyndicationViewStatus">
                          <th v-if="shownColumns.odometer" class="th-odometer th-sortable text-center" @click="toggleSort('odometer')">
                            <span class="lr-sort justify-content-center">
                              <span>ODOMETER</span>
                              <span :class="sortArrowClass('odometer')">{{ sortArrow('odometer') }}</span>
                            </span>
                          </th>

                          <th
                            v-if="shownColumns.price || shownColumns.special_price"
                            class="th-price th-sortable text-center"
                            @click="toggleSort(shownColumns.price ? 'price' : 'special_price')"
                          >
                            <span class="lr-sort justify-content-center">
                              <span>{{ shownColumns.price ? "PRICE" : "SPECIAL PRICE" }}</span>
                              <span :class="sortArrowClass(shownColumns.price ? 'price' : 'special_price')">{{ sortArrow(shownColumns.price ? 'price' : 'special_price') }}</span>
                            </span>
                          </th>

                          <th class="th-leads text-center">LEADS</th>
                          <th class="th-icon th-icon-carfax text-center">CARFAX</th>
                          <th class="th-icon th-icon-insp text-center">INSP</th>
                          <th class="th-icon th-icon-web text-center">WEB</th>

                          <!-- Created / Updated: last columns, after WEB -->
                          <th v-if="shownColumns.created_at" class="th-created th-sortable text-center" @click="toggleSort('created_at')">
                            <span class="lr-sort justify-content-center">
                              <span>CREATED AT</span>
                              <span :class="sortArrowClass('created_at')">{{ sortArrow('created_at') }}</span>
                            </span>
                          </th>

                          <th v-if="shownColumns.updated_at" class="th-updated th-sortable text-center" @click="toggleSort('updated_at')">
                            <span class="lr-sort justify-content-center">
                              <span>UPDATED AT</span>
                              <span :class="sortArrowClass('updated_at')">{{ sortArrow('updated_at') }}</span>
                            </span>
                          </th>

                          <!-- Body Type / Transmission / Type: only when switched on in Customize Columns -->
                          <th
                            v-for="col in extraColumns"
                            :key="'extra_' + col.column"
                            class="th-extra th-sortable text-center"
                            @click="toggleSort(col.column)"
                          >
                            <span class="lr-sort justify-content-center">
                              <span>{{ col.header }}</span>
                              <span :class="sortArrowClass(col.column)">{{ sortArrow(col.column) }}</span>
                            </span>
                          </th>
                        </template>

                        <template v-if="getCurrentSyndicationViewStatus">
                          <th
                            class="text-center th-syndication-header"
                            v-for="active_syndication in getActiveSyndicationList"
                            :key="`inventory_${active_syndication.slug}_header`"
                          >
                            {{ active_syndication.label }}
                          </th>
                        </template>

                        <!-- 3-dot column: not needed for now, kept for later
                        <th class="th-menu"></th>
                        -->
                      </tr>
                    </thead>

                    <tbody>
                      <tr v-if="!getLoadState && !isTableLoading">
                        <td colspan="20" class="text-center py-5 text-muted">
                          <div class="d-flex flex-column align-items-center justify-content-center py-4">
                            <i class="bx bx-loader-alt bx-spin text-primary mb-2" style="font-size: 32px;"></i>
                            <span style="font-size: 14px; font-weight: 500; color: #4b5563;">Loading vehicles...</span>
                          </div>
                        </td>
                      </tr>

                      <tr v-else-if="getEntities.length === 0">
                        <td colspan="20" class="text-center py-4 text-muted">
                          <i class="bx bx-search-alt mb-1" style="font-size: 28px;"></i>
                          <p class="mb-0">No vehicles found matching current criteria.</p>
                        </td>
                      </tr>

                      <template v-else>
                        <inventory-item
                          v-for="item in getEntities"
                          :key="item.inventory_id + '_item_listing_view'"
                          :item="item"
                          :time_zone="timeZoneName"
                          :childCheck="bulk_select"
                          :placeholder_image="placeholder_image"
                          :app_metadata="app_metadata"
                          :isSelected="selectedInventoryId === item.inventory_id"
                          :isCompact="Boolean(getCompact)"
                          :shownColumns="shownColumns"
                          :extraColumns="extraColumns"
                          :showCarfaxColumn="hasCarfaxInListing"
                          @select-row="handleOpenPreview"
                          @open-preview="handleOpenPreview"
                          @close-preview-if-selected="handleClosePreviewIfSelected"
                        ></inventory-item>
                      </template>
                    </tbody>
                  </table>
                </div>

                <!-- CARD VIEW -->
                <div v-else class="inventory-card-view">
                  <div class="card-view-bar">
                    <label class="custom-chk-container card-select-all">
                      <input
                        class="custom-chk-input"
                        type="checkbox"
                        v-model="bulk_select"
                        :true-value="'1'"
                        :false-value="'0'"
                      />
                      <span class="custom-chk-box"></span>
                      <span class="card-select-all-label">Select all</span>
                    </label>
                    <span class="card-view-count">Vehicles ({{ totalInventoryCount }})</span>

                    <div class="card-sort">
                      <span class="card-sort-label">Sort by</span>
                      <select
                        class="page-size-select card-sort-select"
                        :value="currentSortColumn"
                        @change="onCardSortChange($event.target.value)"
                      >
                        <option v-if="!cardSortOptions.some((o) => o.column === currentSortColumn)" :value="currentSortColumn">
                          {{ currentSortColumn ? currentSortColumn.replace(/_/g, " ") : "Default" }}
                        </option>
                        <option v-for="opt in cardSortOptions" :key="opt.column" :value="opt.column">
                          {{ opt.label }}
                        </option>
                      </select>
                      <button
                        type="button"
                        class="toolbar-icon-btn card-sort-dir"
                        :title="currentSortOrder === 'ASC' ? 'Ascending' : 'Descending'"
                        @click="toggleCardSortDirection"
                      >
                        <i class="bx" :class="currentSortOrder === 'ASC' ? 'bx-sort-up' : 'bx-sort-down'"></i>
                      </button>
                    </div>
                  </div>

                  <div class="inventory-card-scroll">
                    <div v-if="!getLoadState && !isTableLoading" class="card-view-state">
                      <i class="bx bx-loader-alt bx-spin text-primary"></i>
                      <span>Loading vehicles...</span>
                    </div>
                    <div v-else-if="getEntities.length === 0" class="card-view-state">
                      <i class="bx bx-search-alt"></i>
                      <span>No vehicles found matching current criteria.</span>
                    </div>
                    <div v-else class="inventory-card-grid">
                      <inventory-card
                        v-for="item in getEntities"
                        :key="item.inventory_id + '_item_card_view'"
                        :item="item"
                        :time_zone="timeZoneName"
                        :childCheck="bulk_select"
                        :placeholder_image="placeholder_image"
                        :app_metadata="app_metadata"
                        :isSelected="selectedInventoryId === item.inventory_id"
                        @select-row="handleOpenPreview"
                        @open-preview="handleOpenPreview"
                        @close-preview-if-selected="handleClosePreviewIfSelected"
                      ></inventory-card>
                    </div>
                  </div>
                </div>

              <!-- PAGINATION: footer row inside the table card (no separate card / gap below) -->
              <div class="inventory-pagination-footer">
                <div class="pagination-left">
                  <span class="rows-label">Rows per page:</span>
                  <select class="page-size-select" v-model="getNumberOfEntities" aria-label="Rows per page">
                    <option value="10">10</option>
                    <option value="15">15</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                    <option value="200">200</option>
                    <option value="250">250</option>
                  </select>
                  <span class="pagination-divider"></span>
                  <span class="pagination-range">
                    <strong>{{ paginationStart }} – {{ paginationEnd }}</strong> of <strong>{{ totalInventoryCount }}</strong>
                  </span>
                </div>

                <div class="pagination-controls">
                  <button
                    type="button"
                    class="pagination-arrow"
                    :disabled="!getPager || getPager.previous == null"
                    @click="paginationWithUrl(getPager.previous)"
                    title="Previous Page"
                  >
                    <i class="bx bx-chevron-left"></i>
                  </button>
                  <template v-for="(p, idx) in visiblePageNumbers" :key="'page_' + idx">
                    <span v-if="p === '...'" class="pagination-ellipsis">…</span>
                    <button
                      v-else
                      type="button"
                      class="pagination-page"
                      :class="{ active: p === getCurrentPage }"
                      @click="p !== getCurrentPage && pagination(p)"
                    >
                      {{ p }}
                    </button>
                  </template>
                  <span class="pagination-phone-page">
                    {{ getCurrentPage }} / {{ getPager && getPager.pageCount ? getPager.pageCount : 1 }}
                  </span>
                  <button
                    type="button"
                    class="pagination-arrow"
                    :disabled="!getPager || getPager.next == null"
                    @click="paginationWithUrl(getPager.next)"
                    title="Next Page"
                  >
                    <i class="bx bx-chevron-right"></i>
                  </button>
                </div>
              </div>
              </div>
            </div>
          </div>

          <!-- 6. PRESERVED MODALS: Custom Columns Draggable List Modal -->
          <div
            class="modal fade text-left"
            id="grid-list"
            tabindex="-1"
            role="dialog"
            aria-labelledby="gridListLabel"
            aria-hidden="true"
          >
            <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-sm" role="document">
              <div class="modal-content">
                <div class="modal-header pl-1 pr-1 col-list-header">
                  <h4 class="modal-title font-weight-bold" id="gridListLabel">Column List</h4>
                  <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <i class="bx bx-x"></i>
                  </button>
                </div>
                <div class="modal-body p-0">
                  <draggable
                    tag="transition-group"
                    :component-data="{ tag: 'ul', type: 'transition', name: 'flip-list' }"
                    :list="list"
                    v-bind="dragOptions"
                    @start="isDragging = true"
                    @end="isDragging = false"
                    class="list-group"
                    @change="unsavedView"
                    handle=".handle"
                    item-key="header"
                  >
                    <template #item="{ element, index }">
                      <li
                        class="list-group-item d-flex align-items-center col-list-item"
                        :class="{ 'is-off': element.visibility != '1' }"
                      >
                        <span style="cursor: pointer" class="bx bx-grid-vertical handle col-list-handle"></span>
                        <label :for="'dragging_' + index" class="col-list-name">{{
                          String(element.header || "").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
                        }}</label>
                        <div class="custom-control custom-switch col-list-switch">
                          <input
                            type="checkbox"
                            @change="unsavedView"
                            v-model="element.visibility"
                            class="custom-control-input"
                            :id="'dragging_' + index"
                            :true-value="'1'"
                            :false-value="'0'"
                          />
                          <label :for="'dragging_' + index" class="custom-control-label"></label>
                        </div>
                      </li>
                    </template>
                  </draggable>
                </div>
              </div>
            </div>
          </div>

          <!-- 7. Filter Inventory popup (tabs) -->
          <inventory-filter-modal ref="filterModal" @apply="applyFilterValues"></inventory-filter-modal>

          <!-- 8. PRESERVED MODALS: Bulk Update Modal -->
          <div
            class="modal fade text-left"
            id="bulk-list"
            tabindex="-1"
            role="dialog"
            aria-labelledby="bulkListModalLabel"
            aria-hidden="true"
          >
            <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" role="document">
              <div class="modal-content">
                <div class="modal-header pl-1 pr-1">
                  <h4 class="modal-title font-weight-bold" id="bulkListModalLabel">Bulk Update Vehicles</h4>
                  <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <i class="bx bx-x"></i>
                  </button>
                </div>
                <div class="modal-body">
                  <div class="row">
                    <div class="col-md-5"><label>Featured Vehicle</label></div>
                    <div class="col-md-7 form-group">
                      <select class="custom-select form-control" v-model="form.feature_listing">
                        <option value="" selected disabled>- Select Featured -</option>
                        <option value="1">Featured</option>
                        <option value="0">Not Featured</option>
                      </select>
                    </div>

                    <div class="col-md-5"><label>Status</label></div>
                    <div class="col-md-7 form-group">
                      <select class="custom-select form-control" v-model="form.status">
                        <option value="" selected disabled>- Select Status -</option>
                        <option :value="status" v-for="status in getStatuses" :key="status">
                          {{ status }}
                        </option>
                      </select>
                    </div>

                    <div class="col-md-5"><label>Sub Status</label></div>
                    <div class="col-md-7 form-group">
                      <select class="custom-select form-control" v-model="form.sub_status">
                        <option value="" selected disabled>- Select Sub Status -</option>
                        <option :value="status" v-for="status in getSubStatues" :key="status">
                          {{ status }}
                        </option>
                      </select>
                    </div>

                    <div class="col-md-5"><label>Vehicle Type</label></div>
                    <div class="col-md-7 form-group">
                      <select class="custom-select form-control" v-model="form.vehicle_type">
                        <option value="" selected disabled>- Select Vehicle Type -</option>
                        <option :value="vt" v-for="vt in getVehicleTypes" :key="vt">
                          {{ vt }}
                        </option>
                      </select>
                    </div>

                    <div class="col-md-5"><label>Body Type</label></div>
                    <div class="col-md-7 form-group">
                      <select class="custom-select form-control" v-model="form.body_type">
                        <option value="" selected disabled>- Select Body Type -</option>
                        <option :value="bt" v-for="bt in body_types" :key="bt">
                          {{ bt }}
                        </option>
                      </select>
                    </div>

                    <div class="col-md-5"><label>Transmission</label></div>
                    <div class="col-md-7 form-group">
                      <select class="custom-select form-control" v-model="form.transmission">
                        <option value="" selected disabled>- Select Transmission -</option>
                        <option :value="tr" v-for="tr in transmissions" :key="tr">
                          {{ tr }}
                        </option>
                      </select>
                    </div>

                    <div class="col-md-5"><label>Visibility</label></div>
                    <div class="col-md-7 form-group">
                      <select class="custom-select form-control" v-model="form.visibility">
                        <option value="" selected disabled>- Select Visibility -</option>
                        <option value="1">ON</option>
                        <option value="0">OFF</option>
                      </select>
                    </div>

                    <div class="col-sm-12 d-flex justify-content-left pt-1">
                      <button
                        type="button"
                        @click="applyBulkOptions"
                        class="btn btn-primary mr-1"
                        data-dismiss="modal"
                      >
                        Update Fields
                      </button>
                      <button
                        type="button"
                        @click="resetBulkColumns"
                        class="btn btn-light-secondary"
                        data-dismiss="modal"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 9. PRESERVED MODALS: Bulk Syndication Modal -->
          <div
            class="modal fade text-left"
            id="bulk-syndication-update"
            tabindex="-1"
            role="dialog"
            aria-labelledby="bulkSyndicationModalLabel"
            aria-hidden="true"
          >
            <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" role="document">
              <div class="modal-content">
                <div class="modal-header pl-1 pr-1">
                  <h4 class="modal-title font-weight-bold" id="bulkSyndicationModalLabel">Bulk Syndication Update</h4>
                  <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <i class="bx bx-x"></i>
                  </button>
                </div>
                <div class="modal-body">
                  <div class="row">
                    <div class="col-md-5"><label>Action</label></div>
                    <div class="col-md-7 form-group">
                      <select class="custom-select form-control" v-model="syndication.action">
                        <option value="ADD">ADD</option>
                        <option value="REMOVE">REMOVE</option>
                      </select>
                    </div>

                    <div class="col-md-5"><label>Syndication Partners</label></div>
                    <div class="col-md-7 form-group">
                      <v-select
                        multiple
                        v-model="syndication.slugs"
                        :reduce="(partner) => partner.slug"
                        :options="getActiveSyndicationList"
                      ></v-select>
                    </div>

                    <div class="col-sm-12 d-flex justify-content-left pt-1">
                      <button
                        type="button"
                        @click="confirmBulkSyndicationUpdate"
                        class="btn mr-1"
                        :class="getBulkSydnicationConfirmButtonClass"
                        data-dismiss="modal"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        @click="resetSyndicationColumns"
                        class="btn btn-light-secondary"
                        data-dismiss="modal"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT: INVENTORY PREVIEW PANEL (Opened when a row is clicked, sidebar to the whole page) -->
      <transition name="slide-panel">
        <inventory-preview-panel
          v-if="isPreviewOpen && selectedVehicleItem"
          :item="selectedVehicleItem"
          :app_metadata="app_metadata"
          :time_zone="timeZoneName"
          :placeholder_image="placeholder_image"
          @close="closePreviewPanel"
          @open-vdp="openInventoryNewTab"
        ></inventory-preview-panel>
      </transition>

    </div>
  <!-- END: Content-->
</template>

<script>
const moment = require("moment");
import draggable from "vuedraggable";
import InventoryItem from "./InventoryItem.vue";
import InventoryCard from "./InventoryCard.vue";
import InventoryPreviewPanel from "./InventoryPreviewPanel.vue";
import InventoryFilterModal from "./InventoryFilterModal.vue";
import { EXTRA_GROUPS, groupKeys, groupChipValue } from "./inventoryFilterGroups";
import { mapGetters, mapActions } from "vuex";
import Toast from "../../library/Toast";
import vSelect from "vue-select";

export default {
  name: "InventoryList",
  props: {
    application: { required: true },
    app_metadata: { required: true },
    user_metadata: { required: true },
  },
  components: {
    "v-select": vSelect,
    InventoryItem,
    InventoryCard,
    InventoryPreviewPanel,
    InventoryFilterModal,
    draggable,
  },
  data() {
    return {
      load: false,
      page: 1,
      bulk_select: "0",
      selected_inventory: "All Inventories",
      inventory_views: [],
      placeholder_image: "",
      sort_column: { created_at: "DESC" },
      // Customize Columns: last saved columns (for "Revert") and a flag so only one Save popup shows
      inventory_view_flag: 1,
      inventory_view_default: null,
      vehicleSortColumns: [
        { column: "year", label: "YEAR" },
        { column: "make", label: "MAKE" },
        { column: "model", label: "MODEL" },
        { column: "trim", label: "TRIM" },
        { column: "vin", label: "VIN" },
        { column: "stock_no", label: "STOCK #" },
      ],
      body_types: [],
      transmissions: [],
      isDragging: false,
      isAddMenuOpen: false,
      isTableLoading: false,
      listRequestId: 0, // see startListRequest()
      viewRequestId: 0, // same, for the selected view (name + columns)
      // Phone layout (576px and below): search in the page, "+" button, card view
      isPhone: window.matchMedia ? window.matchMedia("(max-width: 576px)").matches : window.innerWidth <= 576,
      // Table ("list") or card ("grid") view, remembered in this browser
      // No saved choice yet: phones start in card view, bigger screens in table view
      viewMode: (() => {
        let saved = null;
        try {
          saved = window.localStorage.getItem("zd_inventory_view_mode");
        } catch (e) {}
        if (saved === "grid" || saved === "list") return saved;
        return window.innerWidth < 768 ? "grid" : "list";
      })(),
      cardSortOptions: [
        { column: "year", label: "Year" },
        { column: "days_in_stock", label: "Days in Stock" },
        { column: "odometer", label: "ODO" },
        { column: "price", label: "Price" },
        { column: "status", label: "Status" },
        { column: "created_at", label: "Date Added" },
      ],
      // Toolbar Filter State
      selectedMake: "",
      selectedModel: "",
      selectedYear: "",
      selectedStatus: "",
      // Year range picked in More Filters (sent as several zm_year[] values)
      // Right-side preview panel state
      isPreviewOpen: false,
      selectedInventoryId: null,
      selectedVehicleItem: null,
      // Bulk update forms
      form: {
        feature_listing: "",
        status: "",
        sub_status: "",
        vehicle_type: "",
        visibility: "",
        body_type: "",
        transmission: "",
      },
      syndication: {
        action: "ADD",
        slugs: [],
      },
    };
  },
  computed: {
    ...mapGetters("inventory", ["getInventoryIds"]),
    ...mapGetters("inventoryView", [
      "list",
      "getViewId",
      "getViewTitle",
      "getEntities",
      "getPager",
      "getSortColumn",
      "getLoadState",
      "getEntitiesCount",
      "getCurrentPage",
      "getSearchString",
      "getSearch",
      "getCompact",
      "getStatuses",
      "getSubStatues",
      "getVehicleTypes",
      "getVehicleTags",
      "getInternalTags",
      "getAvailableFilters",
      "getFilters",
      "getFilterState",
      "getCurrentSyndicationViewStatus",
      "getActiveSyndicationList",
    ]),
    // Customize Columns: { column: true/false }. A column the view does not list stays on.
    shownColumns() {
      const shown = {
        status: true, odometer: true, price: true, special_price: true, created_at: true, updated_at: true,
        exterior_color: true, feature_listing: true, body_type: false, transmission: false, vehicle_type: false,
      };
      (this.list || []).forEach((el) => (shown[el.column] = String(el.visibility) === "1"));
      return shown;
    },
    // Columns with no place of their own in the table: added at the end, in the order of the popup
    extraColumns() {
      const extra = ["body_type", "transmission", "vehicle_type"];
      return (this.list || []).filter((el) => extra.includes(el.column) && String(el.visibility) === "1");
    },
    vehicleSortColumn() {
      return this.vehicleSortColumns.some((c) => c.column === this.currentSortColumn) ? this.currentSortColumn : "";
    },
    hasCarfaxInListing() {
      if (this.getCurrentSyndicationViewStatus) return false;
      return Boolean(
        this.getEntities &&
        this.getEntities.some(
          (item) =>
            item.carfax_url ||
            (item.carfax && item.carfax !== "0" && item.carfax !== 0) ||
            item.has_carfax === 1 ||
            item.has_carfax === "1"
        )
      );
    },
    totalInventoryCount() {
      return (this.getPager && this.getPager.total != null) ? this.getPager.total : this.getEntities.length;
    },
    paginationStart() {
      if (this.totalInventoryCount === 0) return 0;
      return (this.getCurrentPage - 1) * this.getEntitiesCount + 1;
    },
    paginationEnd() {
      return Math.min(this.getCurrentPage * this.getEntitiesCount, this.totalInventoryCount);
    },
    visiblePageNumbers() {
      const pageCount = (this.getPager && this.getPager.pageCount) ? this.getPager.pageCount : 1;
      const current = this.getCurrentPage || 1;
      const delta = 2;
      const range = [];
      const rangeWithDots = [];
      let l;

      for (let i = 1; i <= pageCount; i++) {
        if (i === 1 || i === pageCount || (i >= current - delta && i <= current + delta)) {
          range.push(i);
        }
      }

      for (const i of range) {
        if (l) {
          if (i - l === 2) {
            rangeWithDots.push(l + 1);
          } else if (i - l !== 1) {
            rangeWithDots.push("...");
          }
        }
        rangeWithDots.push(i);
        l = i;
      }

      return rangeWithDots;
    },
    hasActiveFilters() {
      return (
        Boolean(this.selectedMake) ||
        Boolean(this.selectedModel) ||
        Boolean(this.selectedYear) ||
        Boolean(this.selectedStatus) ||
        Boolean(this.searchString) ||
        this.getFilterState
      );
    },
    filteredModels() {
      return this.getModels;
    },
    // Chips for the filters/search that are currently applied to the list
    activeFilterChips() {
      const chips = [];
      if (this.getSearch && this.getSearchString) {
        chips.push({ key: "search", label: "Search", value: this.getSearchString });
      }
      if (this.getFilterState && this.getFilters) {
        const f = this.getFilters;
        const has = (v) => (Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined && v !== "");
        const range = (min, max, unit) => {
          const a = has(min) ? min : "";
          const b = has(max) ? max : "";
          if (a && b) return a + " – " + b + unit;
          return a ? a + "+" + unit : "up to " + b + unit;
        };
        const singles = [
          ["make", "Make"], ["model", "Model"], ["trim", "Trim"], ["body_type", "Body Style"],
          ["transmission", "Transmission"], ["drivetrain", "Drivetrain"], ["fuel_type", "Fuel Type"],
          ["exterior_color", "Colour"], ["vehicle_type", "Condition"], ["status", "Status"],
          ["sub_status", "Sub Status"], ["location", "Location"],
          ["internal_tags", "Internal Tags"], ["vehicle_tags", "External Tags"], ["inventory_type", "Inventory Type"],
        ];
        singles.forEach(([key, label]) => {
          if (has(f[key])) {
            chips.push({ key, keys: [key], label, value: Array.isArray(f[key]) ? f[key].join(", ") : f[key] });
          }
        });
        if (has(f.year)) {
          chips.push({ key: "year", keys: ["year"], label: "Year", value: Array.isArray(f.year) ? this.yearRangeLabel : f.year });
        }
        const pairs = [
          ["vehicle_age", "Vehicle Age", "vehicle_age_min", "vehicle_age_max", " yrs"],
          ["odometer", "Odometer", "odometer_min", "odometer_max", " km"],
          ["dis", "Inventory Age", "dis_min", "dis_max", " days"],
          ["stock_date", "Stock Date", "stock_date_from", "stock_date_to", ""],
          ["purchase_date", "Purchase Date", "purchase_date_from", "purchase_date_to", ""],
        ];
        pairs.forEach(([key, label, a, b, unit]) => {
          if (has(f[a]) || has(f[b])) {
            chips.push({ key, keys: [a, b], label, value: range(f[a], f[b], unit) });
          }
        });
        // Pricing / Readiness / Ownership / Marketing / Leads tabs: label from the filters API options
        EXTRA_GROUPS.forEach((group) => {
          const value = groupChipValue(group, f, this.getAvailableFilters, this.getActiveSyndicationList);
          if (value) chips.push({ key: group.key, keys: groupKeys(group), label: group.label, value });
        });
      }
      return chips;
    },
    // Number of applied filters, shown as a badge on the More Filters button
    moreFiltersCount() {
      return this.activeFilterChips.filter((chip) => chip.key !== "search").length;
    },
    // Value for the header Year select: one year, or "__range__" when a range is applied
    headerYearValue() {
      const value = this.getFilters.year;
      if (Array.isArray(value)) {
        if (value.length === 0) return "";
        return value.length === 1 ? value[0] : "__range__";
      }
      return value || "";
    },
    yearRangeLabel() {
      const value = this.getFilters.year;
      if (!Array.isArray(value) || value.length === 0) return value || "";
      const sorted = value.map(Number).sort((a, b) => a - b);
      return sorted.length === 1 ? String(sorted[0]) : sorted[0] + " – " + sorted[sorted.length - 1];
    },
    currentSortColumn() {
      const keys = this.getSortColumn ? Object.keys(this.getSortColumn) : [];
      return keys.length ? keys[0] : "";
    },
    currentSortOrder() {
      return this.currentSortColumn ? this.getSortColumn[this.currentSortColumn] : "DESC";
    },
    getDefaultViews() {
      return this.inventory_views.filter((view) => view.default === "1");
    },
    getCustomViews() {
      return this.inventory_views.filter((view) => view.default === "0");
    },
    timeZoneName() {
      return this.user_metadata && this.user_metadata.hasOwnProperty("timezone")
        ? this.user_metadata.timezone
        : "Canada/Eastern";
    },
    dragOptions() {
      return {
        animation: 0,
        group: "description",
        disabled: false,
        ghostClass: "ghost",
      };
    },
    getBulkSydnicationConfirmButtonClass() {
      return this.syndication.action === "ADD" ? "btn-primary" : "btn-danger";
    },
    getYears() {
      if (this.getAvailableFilters.hasOwnProperty("year") && Array.isArray(this.getAvailableFilters.year)) {
        return this.getAvailableFilters.year.filter((x) => x.name !== "").map((x) => x.name);
      }
      return [];
    },
    getMakes() {
      if (this.getAvailableFilters.hasOwnProperty("make") && Array.isArray(this.getAvailableFilters.make)) {
        return this.getAvailableFilters.make.filter((x) => x.name !== "").map((x) => x.name);
      }
      return [];
    },
    getModels() {
      if (this.getAvailableFilters.hasOwnProperty("model") && Array.isArray(this.getAvailableFilters.model)) {
        return this.getAvailableFilters.model.filter((x) => x.name !== "").map((x) => x.name);
      }
      return [];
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
    yearFilter: {
      get() {
        return this.getFilters.year;
      },
      set(value) {
        this.selectedYear = value || "";
        this.commitFilters({ name: "year", value: value });
      },
    },
    makeFilter: {
      get() {
        return this.getFilters.make;
      },
      set(value) {
        this.selectedMake = value || "";
        this.commitFilters({ name: "make", value: value });
      },
    },
    modelFilter: {
      get() {
        return this.getFilters.model;
      },
      set(value) {
        this.selectedModel = value || "";
        this.commitFilters({ name: "model", value: value });
      },
    },
    statusFilter: {
      get() {
        return this.getFilters.status;
      },
      set(value) {
        this.selectedStatus = value || "";
        this.commitFilters({ name: "status", value: value });
      },
    },
    subStatusFilter: {
      get() {
        return this.getFilters.sub_status;
      },
      set(value) {
        this.commitFilters({ name: "sub_status", value: value || "" });
      },
    },
    // Tags (multi select): stored as a list, or "" when nothing is picked
    vehicleTagsFilter: {
      get() {
        const v = this.getFilters.vehicle_tags;
        return Array.isArray(v) ? v : [];
      },
      set(value) {
        this.commitFilters({ name: "vehicle_tags", value: value && value.length ? value : "" });
      },
    },
    internalTagsFilter: {
      get() {
        const v = this.getFilters.internal_tags;
        return Array.isArray(v) ? v : [];
      },
      set(value) {
        this.commitFilters({ name: "internal_tags", value: value && value.length ? value : "" });
      },
    },
    visibilityFilter: {
      get() {
        return this.getFilters.visibility;
      },
      set(value) {
        this.commitFilters({ name: "visibility", value: value });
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
    isAuthorized() {
      return this.$helpers.isAuthorized(this.app_metadata.role);
    },
  },
  watch: {
    isPreviewOpen(val) {
      document.body.classList.toggle("zd-inv-preview-open", Boolean(val));
    },
    getViewTitle: {
      immediate: true,
      handler(val) {
        if (val) {
          this.selected_inventory = val.length > 20 ? val.substring(0, 18) + "..." : val;
        }
      },
    },
    getEntities: {
      handler(newEntities) {
        if (this.selectedInventoryId && newEntities && newEntities.length > 0) {
          const match = newEntities.find((e) => e.inventory_id === this.selectedInventoryId);
          if (match) {
            this.selectedVehicleItem = match;
          }
        }
      },
    },
    bulk_select(newVal) {
      if (newVal === "0") {
        this.closePreviewPanel();
      }
    },
  },
  methods: {
    ...mapActions("inventory", [
      "removeEveryInventoryId",
      "addEveryInventoryId",
    ]),
    ...mapActions("inventoryView", [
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
      "commitAvailableFilters",
      "commitFilters",
      "commitFilterState",
      "commitCurrentSyndicationViewStatus",
      "commitActiveSyndicationList",
    ]),
    handleRowSelect(item) {
      this.handleOpenPreview(item);
    },
    handleOpenPreview(item) {
      if (this.isPreviewOpen && this.selectedInventoryId === item.inventory_id) {
        this.closePreviewPanel();
        return;
      }
      this.selectedInventoryId = item.inventory_id;
      this.selectedVehicleItem = item;
      this.isPreviewOpen = true;
    },
    handleClosePreviewIfSelected(inventoryId) {
      if (this.selectedInventoryId === inventoryId) {
        const remaining = this.getInventoryIds.filter((id) => id !== inventoryId);
        if (remaining.length > 0) {
          const nextId = remaining[remaining.length - 1];
          const match = this.getEntities.find((e) => e.inventory_id === nextId);
          if (match) {
            this.selectedInventoryId = match.inventory_id;
            this.selectedVehicleItem = match;
            return;
          }
        }
        this.closePreviewPanel();
      }
    },
    closePreviewPanel() {
      this.isPreviewOpen = false;
      this.selectedInventoryId = null;
      this.selectedVehicleItem = null;
    },
    openInventoryNewTab(id) {
      const routeData = this.$router.resolve({
        name: "inventory-update",
        params: { id: id },
      });
      window.open(routeData.href, "_blank");
    },
    // Every load of the list (search, filters, pages, views) gets a number. Only the newest one may
    // update the list, so a slow old response can not replace a newer result.
    startListRequest() {
      this.listRequestId += 1;
      return this.listRequestId;
    },
    isLatestListRequest(requestId) {
      return requestId === this.listRequestId;
    },
    searchAction(value) {
      const q = value !== undefined ? value : this.searchString;
      if (q && q.length >= 3) {
        this.commitSearchState(true);
        this.searchInventory(q);
      } else {
        if (this.getSearch) {
          this.inventoryListing(true);
          this.commitSearchState(false);
        }
      }
    },
    clearSearch() {
      this.searchString = "";
      this.commitSearchString("");
      if (this.getSearch) {
        this.commitSearchState(false);
        this.inventoryListing(true);
      }
    },
    onToolbarFilterChange(filterName, value) {
      this.commitFilters({ name: filterName, value: value || "" });
      this.filterInventory();
    },
    resetAllFilters() {
      this.selectedMake = "";
      this.selectedModel = "";
      this.selectedYear = "";
      this.selectedStatus = "";
      this.searchString = "";
      this.commitSearchString("");
      this.commitSearchState(false);
      this.commitFilterState(false);
      Object.keys(this.getFilters || {}).forEach((key) => {
        this.commitFilters({ name: key, value: "" });
      });
      this.inventoryListing(true);
    },
    resetFilters() {
      this.resetAllFilters();
    },
    // Filter popup "Apply Filters": store every value, then filter the list (or show all when nothing is set)
    applyFilterValues(values) {
      Object.keys(values).forEach((key) => {
        this.commitFilters({ name: key, value: values[key] });
      });
      const year = values.year;
      this.selectedMake = values.make || "";
      this.selectedModel = values.model || "";
      this.selectedStatus = values.status || "";
      this.selectedYear = Array.isArray(year) ? year.join(",") : year || "";
      const anySet = Object.keys(this.getFilters || {}).some((k) => {
        const v = this.getFilters[k];
        return Array.isArray(v) ? v.length > 0 : Boolean(v);
      });
      if (anySet) {
        this.filterInventory();
      } else {
        this.commitFilterState(false);
        if (this.getSearch && this.getSearchString) {
          this.searchInventory(this.getSearchString);
        } else {
          this.inventoryListing(true);
        }
      }
    },
    // Builds &zm_key[]=value for each applied filter; a list (year range) sends one entry per value
    buildFilterQuery() {
      let query = "";
      for (const key in this.getFilters) {
        if (!this.getFilters.hasOwnProperty(key)) continue;
        const value = this.getFilters[key];
        const values = Array.isArray(value) ? value : [value];
        values.forEach((v) => {
          // Encoded so tags like "Manager's Special" or values with & are sent safely
          if (v) query += `&zm_${key}[]=${encodeURIComponent(v)}`;
        });
      }
      return query;
    },
    changeCompact() {
      this.commitCompactFlag(!this.getCompact);
    },
    setViewMode(mode) {
      this.viewMode = mode === "grid" ? "grid" : "list";
      try {
        window.localStorage.setItem("zd_inventory_view_mode", this.viewMode);
      } catch (e) {}
    },
    removeFilterChip(chip) {
      if (chip.key === "search") {
        if (this.getFilterState) {
          this.commitSearchString("");
          this.commitSearchState(false);
          this.filterInventory();
        } else {
          this.clearSearch();
        }
        return;
      }
      const selectedMap = { make: "selectedMake", model: "selectedModel", year: "selectedYear", status: "selectedStatus" };
      if (selectedMap[chip.key]) {
        this[selectedMap[chip.key]] = "";
      }
      (chip.keys || [chip.key]).forEach((key) => this.commitFilters({ name: key, value: "" }));
      const stillFiltered = Object.keys(this.getFilters || {}).some((k) => {
        const v = this.getFilters[k];
        return Array.isArray(v) ? v.length > 0 : Boolean(v);
      });
      if (stillFiltered) {
        this.filterInventory();
      } else {
        this.commitFilterState(false);
        if (this.getSearch && this.getSearchString) {
          this.searchInventory(this.getSearchString);
        } else {
          this.inventoryListing(true);
        }
      }
    },
    onCardSortChange(column) {
      if (!column) return;
      this.updateSortColumn(column, this.currentSortOrder === "ASC" ? "ASC" : "DESC");
    },
    toggleCardSortDirection() {
      const column = this.currentSortColumn || "created_at";
      this.updateSortColumn(column, this.currentSortOrder === "ASC" ? "DESC" : "ASC");
    },
    changeSyndicationViewStatus() {
      this.commitCurrentSyndicationViewStatus(!this.getCurrentSyndicationViewStatus);
    },
    toggleSort(column) {
      let currentOrder = (this.getSortColumn && this.getSortColumn[column]) || "";
      let nextOrder = currentOrder === "ASC" ? "DESC" : "ASC";
      this.updateSortColumn(column, nextOrder);
    },
    sortArrow(column) {
      if (!column || this.currentSortColumn !== column) return "⇅";
      return this.currentSortOrder === "ASC" ? "↑" : "↓";
    },
    sortArrowClass(column) {
      return this.currentSortColumn === column ? "sort-active" : "sort-idle";
    },
    isSortAsc(column) {
      return Boolean(this.getSortColumn && this.getSortColumn[column] === "ASC");
    },
    isSortDesc(column) {
      return Boolean(this.getSortColumn && this.getSortColumn[column] === "DESC");
    },
    toggleAddMenu() {
      this.isAddMenuOpen = !this.isAddMenuOpen;
    },
    filterInventory() {
      let url = `${window.location.origin}/api/business/inventory?all=true`;
      if (this.getSearch && this.getSearchString) {
        url += `&search=${this.getSearchString}`;
      }
      url += this.buildFilterQuery();
      // Marked as filtered right away, so a search typed while this loads keeps the filters
      const wasFiltered = this.getFilterState;
      this.commitFilterState(true);
      const requestId = this.startListRequest();
      this.isTableLoading = true;
      axios({
        method: "get",
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        url: url,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.inventory);
        this.commitRequestUrl(url);

        let pager = response.data.pager;
        if (pager) {
          pager.next = pager.next == null ? null : "/api" + pager.next.split("api")[1];
          pager.previous = pager.previous == null ? null : "/api" + pager.previous.split("api")[1];
          this.commitViewPager(pager);
          this.commitCurrentPage(parseInt(pager.currentPage));
          this.commitEntitiesCount(parseInt(pager.perPage));
        }
        if (response.data.sort) {
          this.commitSortColumn(JSON.parse(JSON.stringify(response.data.sort)));
        }

        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: "Inventory has been filtered.",
        });
      }).catch((err) => {
        if (this.isLatestListRequest(requestId)) this.commitFilterState(wasFiltered);
        console.error("Filter inventory error:", err);
      }).finally(() => {
        if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
      });
    },
    searchInventory(search) {
      let url = `${window.location.origin}/api/business/inventory?all=true&search=${this.getSearchString}`;
      if (this.getFilterState) {
        url += this.buildFilterQuery();
      }
      const requestId = this.startListRequest();
      this.isTableLoading = true;
      axios({
        method: "get",
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        url: url,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.inventory);
        this.commitRequestUrl(url);

        let pager = response.data.pager;
        if (pager) {
          pager.next = pager.next == null ? null : "/api" + pager.next.split("api")[1];
          pager.previous = pager.previous == null ? null : "/api" + pager.previous.split("api")[1];
          this.commitViewPager(pager);
          this.commitCurrentPage(parseInt(pager.currentPage));
          this.commitEntitiesCount(parseInt(pager.perPage));
        }
        if (response.data.sort) {
          this.commitSortColumn(JSON.parse(JSON.stringify(response.data.sort)));
        }

        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: `Search for ${this.getSearchString} has been completed.`,
        });
      }).catch((err) => {
        console.error("Search inventory error:", err);
      }).finally(() => {
        if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
      });
    },
    updateSortColumn(column, order) {
      if (this.getSearch || this.getFilterState) {
        this.$swal({
          showConfirmButton: false,
          icon: "error",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: "Sort order cannot be updated while search or filter is active.",
        });
        return;
      }
      let formData = new FormData();
      this.sort_column = {};
      this.sort_column[column] = order;
      formData.append("sort", JSON.stringify(this.sort_column));
      this.isTableLoading = true;
      axios({
        method: "post",
        data: formData,
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        url: `${window.location.origin}/api/business/inventories/views/update/${this.getViewId}`,
      }).then(() => {
        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: "Inventory View Changed.",
        });
        this.commitLoadState(false);
        this.inventoryListing();
      }).catch((err) => {
        console.error("Update sort column error:", err);
        this.isTableLoading = false;
      });
    },
    changeInventoryView(id) {
      this.resetAllFilters();
      this.clearBulkSelection();
      const requestId = this.startListRequest();
      const viewRequestId = ++this.viewRequestId;
      this.isTableLoading = true;
      axios({
        method: "get",
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        url: `${window.location.origin}/api/business/inventories/views/result/${id}`,
      }).then((response) => {
        // The chosen view is applied and remembered even when a search has started meanwhile;
        // only the vehicles below must come from the newest request
        if (viewRequestId === this.viewRequestId) {
          this.commitViewId(response.data.inventory_id);
          this.commitViewTitle(response.data.header);
          if (response.data.view) {
            this.applyView(Object.values(response.data.view));
          }
          // Remember this view for the user
          axios({
            method: "get",
            headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
            url: `${window.location.origin}/api/business/user/inventory/update?id=${this.getViewId}`,
          });
        }
        if (!this.isLatestListRequest(requestId)) return;

        this.commitViewEntities(response.data.inventory);
        this.commitRequestUrl(`${window.location.origin}/api/business/inventories/views/result/${id}`);

        let pager = response.data.pager;
        if (pager) {
          pager.next = pager.next == null ? null : "/api" + pager.next.split("api")[1];
          pager.previous = pager.previous == null ? null : "/api" + pager.previous.split("api")[1];
          this.commitViewPager(pager);
          this.commitCurrentPage(parseInt(pager.currentPage));
          this.commitEntitiesCount(parseInt(pager.perPage));
        }
        if (response.data.sort) {
          this.commitSortColumn(JSON.parse(JSON.stringify(response.data.sort)));
        }

        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: "Inventory View Changed.",
        });
      }).catch((err) => {
        console.error("Change inventory view error:", err);
      }).finally(() => {
        if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
      });
    },
    pagination(n = 1) {
      let url = window.location.origin;
      if (this.getSearch || this.getFilterState) {
        url += `/api/business/inventory?all=true`;
        if (this.getSearch) {
          url += `&search=${this.getSearchString}`;
        }
        if (this.getFilterState) {
          url += this.buildFilterQuery();
        }
        url += `&page=`;
      } else {
        url += `/api/business/inventories/views/result/${this.getViewId}?page=`;
      }
      url += n;
      url += "&items=" + this.getEntitiesCount;
      this.clearBulkSelection();
      this.fetchPageData(url);
    },
    paginationWithUrl(url) {
      if (!url) return;
      this.clearBulkSelection();
      this.fetchPageData(url);
    },
    fetchPageData(url) {
      const requestId = this.startListRequest();
      this.isTableLoading = true;
      axios({
        method: "get",
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        url: url,
      }).then((response) => {
        if (!this.isLatestListRequest(requestId)) return;
        this.commitViewEntities(response.data.inventory);
        this.commitRequestUrl(url);

        let pager = response.data.pager;
        if (pager) {
          pager.next = pager.next == null ? null : "/api" + pager.next.split("api")[1];
          pager.previous = pager.previous == null ? null : "/api" + pager.previous.split("api")[1];
          this.commitViewPager(pager);
          this.commitCurrentPage(parseInt(pager.currentPage));
          this.commitEntitiesCount(parseInt(pager.perPage));
        }
      }).catch((err) => {
        console.error("Fetch page data error:", err);
      }).finally(() => {
        if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
      });
    },
    async inventoryListing(refresh = false) {
      if (refresh || !this.getLoadState) {
        const requestId = this.startListRequest();
        const viewRequestId = ++this.viewRequestId;
        this.isTableLoading = true;
        try {
          await axios({
            method: "get",
            headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
            url: `${window.location.origin}/api/business/user/inventory`,
          }).then((response) => {
            // The view (name + columns) is still needed when a search has started meanwhile;
            // only the vehicles below must come from the newest request
            if (viewRequestId === this.viewRequestId) {
              this.commitViewId(response.data.inventory_id);
              this.commitViewTitle(response.data.header);
              if (response.data.view) {
                this.applyView(Object.values(response.data.view));
              }
            }
            if (!this.isLatestListRequest(requestId)) return;

            this.commitViewEntities(response.data.inventory);
            this.commitRequestUrl(`${window.location.origin}/api/business/user/inventory`);

            let pager = response.data.pager;
            if (pager) {
              pager.next = pager.next == null ? null : "/api" + pager.next.split("api")[1];
              pager.previous = pager.previous == null ? null : "/api" + pager.previous.split("api")[1];
              this.commitViewPager(pager);
              this.commitCurrentPage(parseInt(pager.currentPage));
              this.commitEntitiesCount(parseInt(pager.perPage));
            }
            if (response.data.sort) {
              this.commitSortColumn(JSON.parse(JSON.stringify(response.data.sort)));
            }
          });
          this.commitLoadState(true);
        } catch (err) {
          console.error("Inventory listing error:", err);
        } finally {
          if (this.isLatestListRequest(requestId)) this.isTableLoading = false;
        }
      }
    },
    clearBulkSelection() {
      this.bulk_select = "0";
      this.removeEveryInventoryId();
    },
    closeDropdowns(e) {
      if (!this.$el?.querySelector(".split-inventory-btn-group")?.contains(e.target)) {
        this.isAddMenuOpen = false;
      }
    },
    view_inventories() {
      axios({
        method: "get",
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        url: `${window.location.origin}/api/business/inventories/views`,
      }).then((response) => {
        this.inventory_views = response.data.inventory_views || [];
      });
    },
    getBodyTypes() {
      axios.get("/json/body_type.json").then(({ data }) => (this.body_types = data)).catch(() => {});
    },
    getTransmissions() {
      axios.get("/json/transmission.json").then(({ data }) => (this.transmissions = data)).catch(() => {});
    },
    getPlaceholder() {
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/image/placeholder`,
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
      })
        .then(({ data }) => {
          this.placeholder_image = this.$helpers.parseAbsoluteOrRelativeUrl(window.global.cdn, data.image_url);
        })
        .catch(() => {});
    },
    resetBulkColumns() {
      Object.keys(this.form).forEach((k) => (this.form[k] = ""));
    },
    resetSyndicationColumns() {
      this.syndication.slugs = [];
      this.syndication.action = "ADD";
    },
    applyBulkOptions() {
      let formData = new FormData();
      formData.append("inventory_ids", this.getInventoryIds);
      for (const key in this.form) {
        if (this.form.hasOwnProperty(key)) {
          formData.append(key, this.form[key]);
        }
      }
      const toast = new Toast("Updating selected inventories...");
      toast.fire();
      axios({
        method: "post",
        data: formData,
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        url: `${window.location.origin}/api/business/inventory/updates`,
      })
        .then(() => {
          this.resetBulkColumns();
          this.bulk_select = "0";
          setTimeout(() => {
            this.pagination(this.getCurrentPage);
            toast.success("Inventories updated successfully.");
            toast.close();
          }, 1000);
        })
        .catch(() => {
          this.resetBulkColumns();
          this.bulk_select = "0";
          toast.fail("No columns or rows were selected.");
        });
    },
    confirmBulkSyndicationUpdate() {
      this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Cancel",
        confirmButtonText: "Confirm",
        text: `Do you want to ${this.syndication.action} ${this.syndication.slugs.join(", ").toUpperCase()} for selected inventories?`,
      }).then((result) => {
        if (result.isConfirmed) {
          this.updateBulkSyndication(this.syndication.slugs, this.getInventoryIds, this.syndication.action);
        }
      });
    },
    updateBulkSyndication(slugs, inventory_ids, action) {
      let formData = new FormData();
      formData.append("slugs", slugs);
      formData.append("inventory_ids", inventory_ids);
      formData.append("action", action);
      const toast = new Toast("Updating syndication...");
      toast.fire();
      axios({
        method: "post",
        data: formData,
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        url: `${window.location.origin}/api/business/inventory/syndication/updates`,
      })
        .then(() => {
          this.resetSyndicationColumns();
          this.bulk_select = "0";
          setTimeout(() => {
            this.pagination(this.getCurrentPage);
            toast.success("Syndication updated successfully.");
            toast.close();
          }, 1000);
        })
        .catch(() => {
          this.resetSyndicationColumns();
          this.bulk_select = "0";
          toast.fail("Failed to update syndication.");
        });
    },
    confirmDeleteAction() {
      this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Cancel",
        confirmButtonText: "Confirm Delete",
        confirmButtonColor: "#ef4444",
        text: "Please confirm if you want to delete the selected inventories.",
      }).then((result) => {
        if (result.isConfirmed) {
          this.applyBulkDelete();
        }
      });
    },
    applyBulkDelete() {
      let formData = new FormData();
      formData.append("inventory_ids", this.getInventoryIds);
      axios({
        method: "post",
        data: formData,
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        url: `${window.location.origin}/api/business/inventory/deletes`,
      })
        .then(() => {
          this.resetBulkColumns();
          this.bulk_select = "0";
          setTimeout(() => {
            this.pagination(this.getCurrentPage);
            this.$swal({
              showConfirmButton: false,
              icon: "success",
              toast: true,
              timer: 2000,
              position: "bottom",
              title: "Selected inventories have been deleted.",
            });
          }, 1000);
        })
        .catch(() => {
          this.resetBulkColumns();
          this.bulk_select = "0";
          this.$swal({
            showConfirmButton: false,
            icon: "error",
            toast: true,
            timer: 2000,
            position: "bottom",
            title: "Errors occurred while deleting data.",
          });
        });
    },
    warningForPurgeDeletingInventories() {
      this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Cancel",
        confirmButtonText: "Empty Recycle Bin",
        confirmButtonColor: "#ef4444",
        text: "This action will permanently delete all vehicles in the recycle bin. Are you sure?",
      }).then((result) => {
        if (result.isConfirmed) {
          axios({
            method: "delete",
            headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
            url: `${window.location.origin}/api/business/inventory/trash/empty`,
          }).then(() => {
            this.inventoryListing(true);
            this.$swal({
              showConfirmButton: false,
              icon: "success",
              toast: true,
              timer: 2000,
              position: "bottom",
              title: "Recycle bin has been emptied.",
            });
          });
        }
      });
    },
    // Loads the columns of a view and remembers them for "Revert"
    applyView(view) {
      this.updateView(view);
      this.inventory_view_default = JSON.parse(JSON.stringify(view));
    },
    // Same Save / Revert popup as Leads and Deals
    unsavedView() {
      if (this.inventory_view_flag !== 1) return;
      this.inventory_view_flag = 0;
      this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Revert",
        confirmButtonText: "Save",
        toast: true,
        position: "bottom",
        text: "Do you like the view ? Save It.",
      }).then((result) => {
        this.inventory_view_flag = 1;
        if (!result.isConfirmed) {
          if (this.inventory_view_default) {
            this.updateView(JSON.parse(JSON.stringify(this.inventory_view_default)));
          }
          return;
        }
        const saved = JSON.parse(JSON.stringify(this.list));
        const formData = new FormData();
        formData.append("view", JSON.stringify(saved));
        axios({
          method: "post",
          data: formData,
          headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
          url: `${window.location.origin}/api/business/inventories/views/update/${this.getViewId}`,
        }).then(() => {
          this.inventory_view_default = saved;
          this.$swal({
            showConfirmButton: false,
            icon: "success",
            toast: true,
            timer: 2000,
            position: "bottom",
            title: "Inventory View Changed.",
          });
        });
      });
    },
  },
  created() {
    moment.tz.setDefault(this.timeZoneName);
    if (this.list && this.list.length) {
      this.inventory_view_default = JSON.parse(JSON.stringify(this.list));
    }
    this.view_inventories();

    if (this.getSearch && !this.getLoadState) {
      this.searchAction(this.getSearchString);
    } else {
      this.inventoryListing();
    }

    this.getBodyTypes();
    this.getTransmissions();
    this.getPlaceholder();
    this.commitActiveSyndicationList();

    if (Object.keys(this.getAvailableFilters).length === 0) {
      this.commitAvailableFilters();
    }
  },
  mounted() {
    Event.listen("update_bulk_syndication", ({ slugs, inventory_ids, action }) => {
      this.updateBulkSyndication(slugs, inventory_ids, action);
    });
    Event.listen("refresh_inventory", () => {
      this.inventoryListing(true);
    });
    document.addEventListener("click", this.closeDropdowns);
    if (window.matchMedia) {
      this.phoneMedia = window.matchMedia("(max-width: 576px)");
      this.onPhoneMediaChange = (e) => {
        this.isPhone = e.matches;
      };
      if (this.phoneMedia.addEventListener) this.phoneMedia.addEventListener("change", this.onPhoneMediaChange);
      else this.phoneMedia.addListener(this.onPhoneMediaChange);
    }
  },
  beforeUnmount() {
    document.body.classList.remove("zd-inv-preview-open");
    Event.vue.$off("update_bulk_syndication", null);
    Event.vue.$off("refresh_inventory", null);
    document.removeEventListener("click", this.closeDropdowns);
    if (this.phoneMedia) {
      if (this.phoneMedia.removeEventListener) this.phoneMedia.removeEventListener("change", this.onPhoneMediaChange);
      else this.phoneMedia.removeListener(this.onPhoneMediaChange);
    }
  },
};
</script>

<style scoped lang="scss">
/* Page container inside CRM - matching Leads page spacing */
.inventory-module-page {
  /* top: the 45px top bar (+1px border) and an 8px gap; sides: 12px, like the inventory detail page */
  /* small bottom gap only: the table card (with pagination inside) uses the rest of the screen */
  padding: 54px 12px 0.85rem;
  background-color: #ffffff;
  font-family: inherit;
  height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 1. Header Section */
.inventory-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 0.85rem;
  flex-shrink: 0;
}

.inventory-title-wrap {
  display: flex;
  flex-direction: column;
}

.inventory-page-title {
  font-size: 1.666rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
  margin: 0;
  letter-spacing: -0.02em;
}

.inventory-subtitle {
  font-size: 13.635px;
  color: #64748b;
  font-weight: 500;
  margin-top: 2px;
}

/* Header Right Controls */
.inventory-header-right {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.header-search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 280px;
  max-width: 380px;

  .search-icon {
    position: absolute;
    left: 10px;
    font-size: 16.16px;
    color: #94a3b8;
    pointer-events: none;
  }

  .header-search-input {
    width: 100%;
    height: 34px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    padding: 0 28px 0 32px;
    font-size: 12.625px;
    color: #1e293b;
    outline: none;
    transition: all 0.15s ease;

    &::placeholder {
      color: #94a3b8;
    }

    &:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
    }
  }

  .clear-search-btn {
    position: absolute;
    right: 8px;
    background: none;
    border: none;
    color: #94a3b8;
    font-size: 16.16px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      color: #475569;
    }
  }
}

.header-bulk-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  padding: 3px 8px;

  .bulk-count-badge {
    font-size: 12.12px;
    font-weight: 600;
    color: #1e40af;
    display: inline-flex;
    align-items: center;
  }

  .btn-bulk-icon {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 4px;
    width: 26px;
    height: 26px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 14.14px;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
      background: #f8fafc;
      transform: scale(1.05);
    }
  }
}

.header-tools-group {
  display: flex;
  align-items: center;
  gap: 6px;

  .btn-tool-icon {
    width: 34px;
    height: 34px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #475569;
    font-size: 16.16px;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
      background: #f8fafc;
      border-color: #cbd5e1;
      color: #0f172a;
    }

    &.active {
      background: #eff6ff;
      color: #2563eb;
      border-color: #bfdbfe;
    }
  }
}

.split-inventory-btn-group {
  display: inline-flex;
  position: relative;
  box-shadow: 0 1px 3px rgba(37, 99, 235, 0.2);

  .btn-split-main {
    display: inline-flex;
    align-items: center;
    background: #2563eb;
    color: #ffffff !important;
    font-size: 13.635px;
    font-weight: 600;
    padding: 8px 14px;
    border-top-left-radius: 0.267rem;
    border-bottom-left-radius: 0.267rem;
    border: none;
    text-decoration: none;
    transition: background 0.15s ease;

    &:hover {
      background: #1d4ed8;
    }
  }

  .btn-split-toggle {
    background: #2563eb;
    color: #ffffff;
    border: none;
    border-left: 1px solid rgba(255, 255, 255, 0.35);
    padding: 8px 9px;
    font-size: 14.14px;
    border-top-right-radius: 0.267rem;
    border-bottom-right-radius: 0.267rem;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s ease;

    &:hover {
      background: #1d4ed8;
    }

    &::after {
      display: none; /* Hide default bootstrap caret, boxicons chevron is used */
    }
  }

  .dropdown-menu {
    position: absolute !important;
    top: 100% !important;
    right: 0 !important;
    left: auto !important;
    transform: none !important;
    margin-top: 6px !important;
    background: #ffffff !important;
    border: 1px solid #e5e7eb !important;
    border-radius: 8px !important;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important;
    min-width: 220px !important;
    z-index: 1050 !important;
    padding: 6px 0 !important;
    display: none;

    &.show {
      display: block !important;
    }

    .dropdown-item {
      padding: 9px 16px;
      font-size: 13.635px;
      color: #374151;
      display: flex;
      align-items: center;
      transition: background-color 0.15s ease;

      &:hover {
        background-color: #f3f4f6;
        color: #111827;
      }
    }
  }
}

/* 2. Subbar (Above Search Bar): Views Dropdown + Action Icons */
.inventory-subbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.btn-views-toggle {
  display: inline-flex;
  align-items: center;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  padding: 0 14px;
  height: 34px;
  border-radius: 6px;
  font-size: 13.13px;
  font-weight: 500;
  color: #334155;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;

  i {
    font-size: 16.16px;
    margin-right: 8px !important;
    display: inline-flex;
    align-items: center;
  }

  span {
    display: inline-flex;
    align-items: center;
    margin-right: 8px;
  }

  &::after {
    position: static !important;
    left: auto !important;
    right: auto !important;
    top: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    font-size: 12.12px;
    color: #64748b;
    vertical-align: middle;
  }

  &:hover {
    border-color: #cbd5e1;
    background: #f8fafc;
    color: #0f172a;
  }
}

/* Always opens below the button (data-display="static"), above the table, and scrolls
   when the list is longer than the screen, so it never goes up behind the KPI cards */
.inventory-views-menu {
  top: 100%;
  left: 0;
  z-index: 1035;
  max-height: calc(100vh - 280px);
  overflow-y: auto;
  min-width: 270px;
  padding: 8px;
  margin-top: 6px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.12);

  .dropdown-header {
    padding: 6px 10px 4px;
    margin: 0;
    font-size: 11.11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: #64748b;
  }

  .dropdown-divider {
    margin: 6px 4px;
    border-top: 1px solid #f1f5f9;
  }

  /* One scrollbar only: the whole menu scrolls */
  .custom-views-scrollable {
    max-height: none;
    overflow: visible;
    padding-right: 2px;
  }

  .inventory-view-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 7px 10px;
    margin-bottom: 1px;
    border-radius: 7px;
    font-size: 13.635px;
    font-weight: 500;
    color: #1e293b;
    background: transparent;
    transition: background-color 0.15s ease, color 0.15s ease;

    &:hover,
    &:focus {
      background: #f1f5f9;
      color: #0f172a;
    }

    &.is-active {
      background: #eff6ff;
      color: #2563eb;
      font-weight: 600;
    }
  }

  .view-item-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .view-edit-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border-radius: 6px;
    color: #64748b;
    flex-shrink: 0;
    transition: background-color 0.15s ease, color 0.15s ease;

    i {
      font-size: 15.15px;
    }

    &:hover {
      background: #e2e8f0;
      color: #0f172a;
    }
  }

  .view-create-link {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 7px;
    font-size: 13.635px;
    font-weight: 600;
    color: #2563eb;
    transition: background-color 0.15s ease, color 0.15s ease;

    i {
      font-size: 16.16px;
    }

    &:hover,
    &:focus {
      background: #eff6ff;
      color: #1d4ed8;
    }
  }
}

.custom-views-scrollable {
  max-height: 200px;
  overflow-y: auto;
}

/* Action Icons Toolbar with Tooltips */
.inventory-actions-toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Custom Tooltip Styling matching Screenshot */
.custom-tooltip-wrapper {
  position: relative;
  display: inline-flex;

  .btn-action-icon {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    width: 32px;
    height: 32px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #475569;
    font-size: 16.16px;
    cursor: pointer;
    transition: all 0.15s ease;
    text-decoration: none;

    &:hover {
      border-color: #cbd5e1;
      background: #f8fafc;
      color: #0f172a;
    }

    &.active {
      background: #eff6ff;
      color: #2563eb;
      border-color: #bfdbfe;
    }
  }

  .custom-tooltip-text {
    visibility: hidden;
    opacity: 0;
    position: absolute;
    top: calc(100% + 7px);
    left: 50%;
    transform: translateX(-50%);
    background-color: #1e293b;
    color: #ffffff;
    font-size: 12.12px;
    font-weight: 500;
    white-space: nowrap;
    padding: 5px 9px;
    border-radius: 6px;
    z-index: 100;
    transition: opacity 0.15s ease, transform 0.15s ease;
    pointer-events: none;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);

    &::after {
      content: "";
      position: absolute;
      bottom: 100%;
      left: 50%;
      margin-left: -4px;
      border-width: 4px;
      border-style: solid;
      border-color: transparent transparent #1e293b transparent;
    }
  }

  &:hover .custom-tooltip-text {
    visibility: visible;
    opacity: 1;
  }
}

/* 3. Toolbar Card (Normal Filters vs Bulk Actions) */
.inventory-toolbar-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 6px 10px;
  margin-bottom: 8px;
  transition: all 0.2s ease;
}

/* State A: Bulk Mode */
.toolbar-bulk-mode {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  width: 100%;
}

.bulk-mode-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.bulk-count-pill {
  background: #eff6ff;
  font-size: 12.625px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid #bfdbfe;
  display: inline-flex;
  align-items: center;
}

.btn-bulk-item {
  display: inline-flex;
  align-items: center;
  font-size: 12.12px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
  border: 1px solid #e2e8f0;

  &.btn-bulk-danger {
    background: #ffffff;
    border-color: #fca5a5;
    color: #dc2626;

    &:hover {
      background: #fee2e2;
    }
  }

  &.btn-bulk-primary,
  &.btn-bulk-purple {
    background: #ffffff;
    border-color: #e2e8f0;
    color: #475569;

    i {
      color: #64748b;
    }

    &:hover {
      background: #f8fafc;
      border-color: #cbd5e1;
      color: #0f172a;

      i {
        color: #0f172a;
      }
    }
  }
}

.btn-bulk-cancel {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #475569;
  font-size: 12.12px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  transition: all 0.15s ease;

  i {
    color: #64748b;
  }

  &:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #0f172a;

    i {
      color: #0f172a;
    }
  }
}

/* State B: Normal Filter Mode */
.toolbar-filter-mode {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  width: 100%;
}

.toolbar-search-wrapper {
  position: relative;
  flex: 1;
  min-width: 220px;
  max-width: 360px;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 9px;
  font-size: 15.15px;
  color: #94a3b8;
  pointer-events: none;
}

.toolbar-search-input {
  width: 100%;
  height: 30px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 0 26px 0 30px;
  font-size: 12.625px;
  color: #1e293b;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &::placeholder {
    color: #94a3b8;
  }

  &:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
  }
}

.clear-search-btn {
  position: absolute;
  right: 6px;
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 15.15px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: #475569;
  }
}

.toolbar-filters-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.filter-dropdown-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.toolbar-select {
  appearance: none;
  -webkit-appearance: none;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 0 22px 0 9px;
  height: 30px;
  line-height: 28px;
  font-size: 12.12px;
  font-weight: 500;
  color: #334155;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s ease;
  min-width: 95px;

  &:hover {
    border-color: #cbd5e1;
  }

  &:focus {
    border-color: #2563eb;
  }
}

.select-chevron {
  position: absolute;
  right: 7px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 13.13px;
  line-height: 1;
  color: #94a3b8;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-reset-filters {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  color: #475569;
  font-size: 11.615px;
  font-weight: 600;
  height: 30px;
  padding: 4px 9px;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  transition: all 0.15s ease;

  &:hover {
    background: #e2e8f0;
    color: #0f172a;
  }
}


/* TIER 1: Header Row (Title & Add Inventory) */
.inventory-tier1-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  flex-wrap: wrap;
  gap: 10px;

  .inventory-page-title {
    font-size: 1.666rem;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.2;
    margin: 0;
    letter-spacing: -0.02em;
  }
}

/* TIER 2: Controls Row (Views Dropdown & Action Icons) */
.inventory-tier1-row {
  position: relative;
  z-index: 60;
}

.tier3-actions-divider {
  border-left: 1px solid #e2e8f0;
  padding-left: 10px;
}

.inventory-tier2-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  flex-wrap: wrap;
  gap: 8px;
}

.inventory-tier2-actions {
  display: flex;
  align-items: center;
  gap: 6px;

  .btn-tier2-icon {
    width: 32px;
    height: 32px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #475569;
    font-size: 16.16px;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
      background: #f8fafc;
      border-color: #cbd5e1;
      color: #0f172a;
    }

    &.active {
      background: #eff6ff;
      color: #2563eb;
      border-color: #bfdbfe;
    }
  }
}

/* TIER 3: Card Box (Normal Filter Mode & Bulk Action Mode) */
.inventory-tier3-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  position: relative;
  z-index: 25;
}

.tier3-normal-mode {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  width: 100%;
}

.tier3-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 220px;
  max-width: none;
  flex: 1 1 240px;

  .search-icon {
    position: absolute;
    left: 10px;
    font-size: 15.15px;
    color: #94a3b8;
    pointer-events: none;
  }

  .tier3-search-input {
    width: 100%;
    height: 32px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    padding: 0 28px 0 32px;
    font-size: 12.625px;
    color: #1e293b;
    outline: none;
    transition: all 0.15s ease;

    &::placeholder {
      color: #94a3b8;
    }

    &:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
    }
  }

  .clear-search-btn {
    position: absolute;
    right: 8px;
    background: none;
    border: none;
    color: #94a3b8;
    font-size: 15.15px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      color: #475569;
    }
  }
}

.tier3-filters-wrap {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.tier3-select-box {
  position: relative;
  display: inline-flex;
  align-items: center;

  .tier3-select {
    appearance: none;
    -webkit-appearance: none;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    padding: 0 24px 0 10px;
    height: 32px;
    line-height: 30px;
    font-size: 12.625px;
    font-weight: 500;
    color: #334155;
    cursor: pointer;
    outline: none;
    transition: border-color 0.15s ease;
    min-width: 105px;

    &:hover {
      border-color: #cbd5e1;
    }

    &:focus {
      border-color: #2563eb;
    }
  }

  .select-caret {
    position: absolute;
    right: 7px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 14.14px;
    color: #94a3b8;
    pointer-events: none;
  }
}

/* Bulk Selection Mode in Tier 3 */
.tier3-bulk-mode {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  width: 100%;
  min-height: 34px;
}

.bulk-selection-summary {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-right: 4px;
  font-size: 13.635px;
  color: #1e293b;
}

.bulk-selection-count strong {
  font-weight: 700;
  color: #0f172a;
}

.btn-bulk-clear {
  background: transparent;
  border: none;
  padding: 0;
  font-size: 13.635px;
  font-weight: 500;
  color: #334155;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;

  &:hover {
    color: #0f172a;
  }
}

.btn-bulk-text.btn-bulk-more {
  padding: 5px 10px;
  min-width: 36px;
  justify-content: center;

  i {
    font-size: 18.18px;
    color: #334155;
  }
}

.bulk-more-dropdown {
  position: relative;
}

.bulk-more-menu {
  min-width: 210px;
  padding: 6px;
  margin-top: 6px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.12);
}

.bulk-more-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 12px;
  border-radius: 7px;
  font-size: 13.635px;
  font-weight: 500;
  color: #1e293b;
  background: transparent;
  border: 0;
  cursor: pointer;

  i {
    font-size: 15.15px;
    color: #64748b;
  }

  &:hover,
  &:focus {
    background: #f1f5f9;
    color: #0f172a;

    i {
      color: #0f172a;
    }
  }

  &.is-danger {
    color: #dc2626;

    i {
      color: #dc2626;
    }

    &:hover,
    &:focus {
      background: #fef2f2;
      color: #b91c1c;

      i {
        color: #b91c1c;
      }
    }
  }
}

.btn-bulk-text {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border-radius: 6px;
  font-size: 13.13px;
  font-weight: 500;
  cursor: pointer;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #475569;
  transition: all 0.15s ease;

  i {
    font-size: 14.14px;
    color: #64748b;
  }

  &:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #0f172a;

    i {
      color: #0f172a;
    }
  }

  &.btn-bulk-delete {
    background: #ffffff;
    border: 1px solid #fecaca;
    color: #ef4444;

    i {
      color: #ef4444;
    }

    &:hover {
      background: #fef2f2;
      border-color: #f87171;
    }
  }
}

/* 4. Main Workspace: Table + Preview Panel */
.inventory-main-layout {
  display: flex;
  gap: 16px;
  align-items: stretch;
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}

.inventory-table-container {
  flex: 1;
  min-width: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

.inventory-table-card {
  position: relative;
  background: #ffffff;
  border: 1px solid #e6eaf0;
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  height: 100%;
  margin-bottom: 0;
}

/* Loading Overlay for Inventory Table */
.zd-inventory-loading-overlay {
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
  border-radius: 12px;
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
      color: #5a8dee;
    }
  }
}

.inventory-table-responsive {
  flex: 1 1 auto;
  width: 100%;
  overflow-x: auto;
  overflow-y: auto;
  min-height: 200px;

  &.compact {
    .inventory-table-head-row th {
      padding: 0.35rem 0.65rem !important;
      font-size: calc(0.833rem + 2px) !important;
    }
    .inventory-table-row td {
      padding: 0.15rem 0.65rem !important;
      font-size: 0.833rem !important;
    }
  }

  /* Custom slim scrollbar */
  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: #d1d5db;
    border-radius: 3px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
}

.inventory-main-table {
  width: 100%;
  min-width: 1150px;
  border-collapse: separate;
  border-spacing: 0;
  margin: 0;
  font-size: 0.821rem;
  color: #1e293b;
  background: #ffffff;
}

.inventory-table-head-row {
  background: #f8fafc;
  position: sticky;
  top: 0;
  z-index: 20;

  th {
    position: sticky;
    top: 0;
    z-index: 20;
    padding: 0.6rem 0.55rem;
    font-size: 11.11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #475569;
    border-top: 1px solid #e2e8f0;
    border-bottom: 1px solid #e2e8f0;
    white-space: nowrap;
    background: #f8fafc;
    text-transform: uppercase;
  }

  .th-checkbox {
    width: 36px;
    min-width: 36px;
    text-align: center;
  }

  .th-photo {
    width: 56px;
    min-width: 56px;
    text-align: center;
  }

  .th-vehicle {
    width: 300px;
    min-width: 300px;
    max-width: 300px;
  }

  .th-dis {
    width: 55px;
    min-width: 55px;
    text-align: left;
  }

  .th-odometer {
    width: 110px;
    min-width: 110px;
    text-align: left;
  }

  .th-special-price {
    width: 105px;
    min-width: 105px;
    text-align: left;
  }

  .th-price {
    width: 105px;
    min-width: 105px;
    text-align: left;
  }

  .th-status {
    width: 110px;
    min-width: 110px;
    text-align: center;
  }

  .th-creation-date {
    width: 105px;
    min-width: 105px;
  }

  .th-body-type {
    width: 85px;
    min-width: 85px;
  }

  .th-last-sync {
    width: 100px;
    min-width: 100px;
  }

  .th-website-vdp,
  .th-repair-report,
  .th-action {
    width: 65px;
    min-width: 65px;
    text-align: center;
  }

  .th-modified-at {
    width: 105px;
    min-width: 105px;
  }

  .th-syndication-header {
    min-width: 100px;
  }

  .th-sortable {
    cursor: pointer;
    user-select: none;
    transition: color 0.15s ease;

    &:hover {
      color: #0f172a;
    }
  }

  .lr-sort {
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    user-select: none;
    font-weight: 700;
    font-size: 11.11px;
    letter-spacing: 0.04em;
    color: #475569;

    > span {
      display: inline-flex;
      align-items: center;
    }
    .vehicle-th-labels {
      display: inline-flex;
      align-items: center;
      gap: 12px;
    }
    .sort-active {
      font-size: 14.14px;
      color: #2563eb;
      font-weight: 800;
    }
    .sort-idle {
      color: #94a3b8;
      font-size: 12.12px;
      margin-left: 2px;
    }
    &:hover .sort-idle {
      color: #0f172a;
    }
  }
}

/* Custom Checkbox */
.custom-chk-container {
  display: inline-flex;
  position: relative;
  cursor: pointer;
  user-select: none;
  margin: 0;

  .custom-chk-input {
    position: absolute;
    opacity: 0;
    cursor: pointer;
    height: 0;
    width: 0;

    &:checked ~ .custom-chk-box {
      background-color: #2563eb;
      border-color: #2563eb;

      &:after {
        display: block;
      }
    }
  }

  .custom-chk-box {
    position: relative;
    display: inline-block;
    height: 15px;
    width: 15px;
    background-color: #ffffff;
    border: 1.5px solid #cbd5e1;
    border-radius: 3px;
    transition: all 0.15s ease;

    &:after {
      content: "";
      position: absolute;
      display: none;
      left: 4.5px;
      top: 1.5px;
      width: 4px;
      height: 8px;
      border: solid white;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }
  }

  &:hover .custom-chk-box {
    border-color: #94a3b8;
  }
}

/* 5. Pagination Footer */
.inventory-pagination-footer {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 5px 14px;
  border-top: 1px solid #f1f5f9;
  background: #ffffff;
  z-index: 5;
}

.pagination-info {
  font-size: 12.625px;
  color: #475569;
  font-weight: 500;
}

.pagination-right-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 5px;
}

.pagination-nav-btn {
  height: 28px;
  padding: 0 10px;
  border-radius: 6px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #334155;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12.625px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover:not(:disabled) {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #0f172a;
  }

  &:disabled {
    color: #94a3b8;
    border-color: #f1f5f9;
    background: #ffffff;
    cursor: not-allowed;
  }
}

.pagination-current-page {
  min-width: 28px;
  height: 28px;
  padding: 0 7px;
  border-radius: 6px;
  background: #ffffff;
  border: 1px solid #60a5fa;
  color: #2563eb;
  font-size: 12.625px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.page-size-select {
  appearance: none;
  -webkit-appearance: none;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 0 22px 0 9px;
  font-size: 12.625px;
  font-weight: 500;
  height: 28px;
  color: #334155;
  outline: none;
  background: #ffffff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23475569' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right 7px center;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    border-color: #cbd5e1;
  }

  &:focus {
    border-color: #60a5fa;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
  }
}

/* Transitions for Right Preview Panel (Sidebar to whole page) */
.slide-panel-enter-active,
.slide-panel-leave-active {
  transition: transform 0.3s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.2s ease;
}

.slide-panel-enter-from,
.slide-panel-leave-to {
  opacity: 0;
  transform: translateX(100%);
}

@media (max-width: 1200px) {
  .inventory-main-layout {
    flex-direction: column;
  }
}

/* =====================================================================
   Client design: page, KPI strip, filter toolbar, table, cards, pagination
   ===================================================================== */

/* Page keeps the screen height; the table scrolls inside (as before) */
.inventory-module-page {
  background-color: #f5f7fb;
}

/* Table card fills the space left above the pagination card */
.inventory-table-card {
  height: auto;
}

.inventory-tier3-card {
  z-index: 60;
}

.tier3-normal-mode .inventory-views-dropdown {
  flex: 0 0 auto;
}

/* ---------- KPI strip ---------- */
.inventory-kpi-row {
  display: flex;
  align-items: stretch;
  gap: 12px;
  margin-bottom: 10px;
  flex-shrink: 0;
  position: relative;
  z-index: 40;
}

.kpi-strip {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: stretch;
  background: #ffffff;
  border: 1px solid #e6eaf0;
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  overflow: hidden;
}

/* Cards share the width (no scrollbar); a long label wraps instead */
.kpi-item {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  /* Compact height, like the client design */
  padding: 7px 16px;
  position: relative;

  & + .kpi-item::before {
    content: "";
    position: absolute;
    left: 0;
    top: 14px;
    bottom: 14px;
    width: 1px;
    background: #e6eaf0;
  }

  &.kpi-item-wide {
    flex-grow: 1.4;
    min-width: 200px;
  }
}

.kpi-icon {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-size: 21.21px;

  &.kpi-blue { background: #eaf1ff; color: #2563eb; }
  &.kpi-green { background: #e9f9ef; color: #16a34a; }
  &.kpi-purple { background: #f3edff; color: #7c3aed; }
  &.kpi-orange { background: #fff3e6; color: #ea7a12; }
  &.kpi-red { background: #ffecec; color: #dc2626; }
}

.kpi-text {
  min-width: 0;
}

.kpi-text-grow {
  flex: 1 1 auto;
}

.kpi-value-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.kpi-value {
  font-size: 20.2px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.15;
}

.kpi-percent {
  font-size: 13.13px;
  font-weight: 700;
  color: #0f172a;
}

.kpi-value.is-dash,
.kpi-percent.is-dash {
  color: #94a3b8;
}

.kpi-label {
  font-size: 13.13px;
  line-height: 1.25;
  color: #334155;
}

.kpi-bar {
  height: 5px;
  margin-top: 4px;
  border-radius: 5px;
  background: #e5e7eb;
  overflow: hidden;

  .kpi-bar-fill {
    display: block;
    height: 100%;
    background: #22c55e;
  }
}

/* White card behind the Add Inventory button */
.kpi-action-card {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  /* Hugs the button, like the client design */
  padding: 0 7px;
  background: #ffffff;
  border: 1px solid #e6eaf0;
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

/* ---------- Active filters + view tools ---------- */
.inventory-filter-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  min-height: 36px;
  flex-shrink: 0;
  position: relative;
  z-index: 35;
}

.active-filters-wrap {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.active-filters-label {
  font-size: 14.14px;
  font-weight: 600;
  color: #0f172a;
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px 4px 14px;
  border-radius: 18px;
  background: #e8eefb;
  color: #1e293b;
  font-size: 13.13px;
  font-weight: 500;
}

.filter-chip-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #1d4ed8;
  font-size: 17.17px;
  cursor: pointer;

  &:hover {
    background: #d4def6;
  }
}

.clear-all-link {
  border: 0;
  background: transparent;
  padding: 0 4px;
  color: #2563eb;
  font-size: 13.635px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}

.toolbar-right {
  flex: 0 0 auto;
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-save-view {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
  color: #1d4ed8;
  font-size: 13.635px;
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  cursor: pointer;

  i {
    font-size: 17.17px;
  }

  &:hover {
    background: #f8fafc;
  }
}

/* Plain icon buttons (⋮, download, settings) like the client design */
.toolbar-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #0f172a;
  font-size: 21.21px;
  cursor: pointer;
  text-decoration: none;

  &:hover {
    background: #e9edf4;
    color: #0f172a;
  }

  &.is-muted {
    color: #94a3b8;
    cursor: default;

    &:hover {
      background: transparent;
      color: #94a3b8;
    }
  }
}

.toolbar-menu {
  min-width: 210px;
  margin-top: 4px;
  padding: 6px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14);

  .dropdown-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 8px 10px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #334155;
    font-size: 13.13px;
    font-weight: 500;
    cursor: pointer;

    i {
      font-size: 16.16px;
      color: #64748b;
    }

    &:hover,
    &.is-on {
      background: #f1f5f9;
      color: #0f172a;
    }

    .menu-check {
      margin-left: auto;
      color: #2563eb;
    }
  }
}

/* Segmented grid / list toggle */
.view-toggle {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.view-toggle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #0f172a;
  font-size: 19.19px;
  cursor: pointer;

  &:hover:not(.active) {
    background: #f1f5f9;
  }

  &.active {
    background: #2563eb;
    color: #ffffff;
  }
}

/* ---------- Table (client look, all columns fit without side scroll) ---------- */
.inventory-main-table {
  /* No fixed table width: the column widths below decide it (~1110px), so it fits at 100% on a laptop */
  min-width: 0;
}

.inventory-table-head-row {
  background: #ffffff;

  th {
    background: #ffffff;
    color: #0f172a;
    font-size: 13.11px;
    font-weight: 700;
    letter-spacing: 0.01em;
    padding: 11px 6px;
    border-top: 0;
    white-space: normal;
    /* Never cut a header: a word longer than its column breaks to the next line */
    overflow-wrap: break-word;
    line-height: 1.25;
    vertical-align: middle;
    border-bottom: 1px solid #e2e8f0;
  }

  .lr-sort {
    color: #0f172a;
    font-size: 13.11px;
    letter-spacing: 0.01em;

    .sort-idle.is-disabled {
      color: #cbd5e1;
    }
  }

  /* width: 0 + min-width: 100% = the header text never widens the column (stays 336px) */
  .th-vehicle-inner {
    display: flex;
    align-items: center;
    width: 0;
    min-width: 100%;
    overflow: hidden;
    white-space: nowrap;
  }

  /* Same width as the row thumbnail (74px) + its gap (8px) */
  .th-photo-label {
    flex: 0 0 82px;
    cursor: default;
  }

  .vehicle-th-labels {
    display: inline-flex;
    align-items: center;
    flex-wrap: nowrap;
    gap: 4px;
    font-size: 12.605px;
    letter-spacing: 0;
    white-space: nowrap;

    .th-sort-word {
      cursor: pointer;

      &:hover,
      &.is-sorted {
        color: #2563eb;
      }
    }

    .sort-active,
    .sort-idle {
      margin-left: 1px;
    }
  }

  .th-checkbox { width: 32px; min-width: 32px; max-width: 32px; }
  .th-flags { width: 32px; min-width: 32px; max-width: 32px; }
  .th-vehicle { width: 336px; min-width: 336px; max-width: 336px; }
  .th-progress { width: 76px; min-width: 76px; white-space: nowrap; }
  .th-status { width: 128px; min-width: 128px; text-align: left; }
  .th-dis { width: 108px; min-width: 108px; }
  .th-created,
  .th-updated { width: 84px; min-width: 84px; }
  .th-odometer { width: 70px; min-width: 70px; }
  .th-price { width: 88px; min-width: 88px; }
  .th-leads { width: 46px; min-width: 46px; }
  .th-icon { width: 34px; min-width: 34px; padding-left: 2px; padding-right: 2px; }
  .th-menu { width: 30px; min-width: 30px; }
}

/* ---------- Fixed table layout: always fits the screen width (no side scroll) ----------
   Widths are % of the table, in the same proportions as the px widths above
   (checkbox 32, flags 64, vehicle 336, progress 56, status 128, DIS 108, purchase 70,
   ODO 70, price 88, leads 46, 4 icons x 34, menu 30). Extra space on big screens is
   shared by all columns. When the space is below 1200px (small laptop, tablet, phone)
   the table keeps 1200px and scrolls sideways instead of squeezing the columns. */
.inventory-main-table.is-fixed {
  table-layout: fixed;
  width: 100%;
  /* + 150px for each extra column switched on in Customize Columns */
  min-width: calc(1520px + 150px * var(--inv-extra-cols, 0));

  /* a little room after the last column */
  th:last-child,
  td:last-child {
    padding-right: 28px !important;
  }

  .inventory-table-head-row {
    th {
      min-width: 0;
      max-width: none;
    }

    /* At 1200px: checkbox 30, flags 66, vehicle 335, progress 54, status 132, DIS 112,
       purchase 66, ODO 86 ("296,367 KM"), price 101 ("$119,955.00") */
    .th-checkbox { width: 2.5%; }
    .th-flags { width: 2.4%; }
    /* DISC and the 3-dot column are gone; their width is shared by the other columns */
    /* Progress wide enough for the full word "PROGRESS"; the extra 1% comes from the vehicle column */
    /* Vehicle and Progress a little narrower; the space goes to Leads so "LEADS" stays on one line */
    .th-vehicle { width: 24.9%; } /* wide enough for photo + 17-char VIN + 8-char stock # on one line */
    .th-progress { width: 6.6%; white-space: nowrap; }
    .th-status { width: 10.3%; }
    .th-dis { width: 6.3%; }
    .th-odometer { width: 8%; }
    .th-price { width: 8%; }
    .th-leads { width: 4.8%; }
    /* Each icon column is as wide as its header word (CARFAX is the longest) */
    .th-icon-carfax { width: 4.6%; white-space: nowrap; }
    .th-icon-insp { width: 3.2%; white-space: nowrap; }
    .th-icon-web { width: 3.2%; white-space: nowrap; }
    .th-created { width: 7.6%; }
    .th-updated { width: 7.6%; }
    .th-extra { width: 8.6%; white-space: nowrap; }
  }

  /* No "…": text that does not fit wraps to the next line */
  :deep(.dis-stock-date) {
    white-space: normal;
  }

  /* Inline edit box sits above the next cell while editing */
  :deep(.inline-edit-box) {
    position: relative;
  }

  :deep(.sub-status-box) {
    max-width: 100%;
  }
}

/* ---------- Card view ---------- */
.inventory-card-view {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.card-view-bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 16px;
  border-bottom: 1px solid #e6eaf0;
}

.card-select-all {
  align-items: center;
  gap: 8px;

  .card-select-all-label {
    font-size: 13.13px;
    font-weight: 500;
    color: #334155;
  }
}

.card-view-count {
  font-size: 11.615px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #0f172a;
  text-transform: uppercase;
}

.card-sort {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;

  .card-sort-label {
    font-size: 13.13px;
    color: #475569;
  }

  .card-sort-select {
    height: 32px;
    min-width: 140px;
    font-size: 13.13px;
    text-transform: capitalize;
  }

  .card-sort-dir {
    width: 32px;
    height: 32px;
    font-size: 18.18px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
  }
}

.inventory-card-scroll {
  flex: 1 1 auto;
  min-height: 200px;
  overflow-y: auto;
  padding: 16px 10px 16px 16px; /* right: 10px + the 6px scrollbar = same 16px as the left */
  background: #f8fafc;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: #d1d5db;
    border-radius: 3px;
  }
}

.inventory-card-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 1500px) {
  .inventory-card-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1100px) {
  .inventory-card-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .inventory-card-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.card-view-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 48px 0;
  color: #64748b;
  font-size: 14.14px;

  i {
    font-size: 30.3px;
  }
}

/* ---------- Pagination: slim footer row inside the table card ----------
   It stays at the bottom of the card; only the rows above it scroll. */
.inventory-pagination-footer {
  flex-shrink: 0;
  margin-top: 0;
  padding: 7px 16px;
  border: 0;
  border-top: 1px solid #e6eaf0;
  border-radius: 0;
  background: #ffffff;
  box-shadow: none;
}

.pagination-left {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.635px;
  color: #334155;

  .page-size-select {
    height: 32px;
    min-width: 64px;
    font-size: 13.635px;
    font-weight: 600;
  }
}

.pagination-divider {
  width: 1px;
  height: 22px;
  background: #e2e8f0;
}

.pagination-range strong {
  color: #0f172a;
  font-weight: 700;
}

.pagination-controls {
  gap: 8px;
}

.pagination-arrow,
.pagination-page {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  height: 34px;
  padding: 0 8px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
  color: #0f172a;
  font-size: 13.635px;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled):not(.active) {
    background: #f8fafc;
    border-color: #cbd5e1;
  }
}

.pagination-arrow {
  border-color: transparent;
  background: transparent;
  font-size: 21.21px;

  &:disabled {
    color: #cbd5e1;
    cursor: not-allowed;
  }
}

.pagination-page.active {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
  cursor: default;
}

.pagination-ellipsis {
  min-width: 18px;
  text-align: center;
  color: #64748b;
  font-weight: 600;
}

/* =====================================================================
   Responsive
   ===================================================================== */

/* Laptop / tablet: KPI cards become a 3 x 2 grid and the page grows with its content (table still
   scrolls inside, with a height limit). */
@media (max-width: 1200px) {
  .inventory-module-page {
    height: auto;
    min-height: 100vh;
    overflow: visible;
  }

  .inventory-main-layout {
    flex: 0 0 auto;
    overflow: visible;
  }

  .inventory-table-container {
    height: auto;
  }

  .inventory-table-responsive,
  .inventory-card-scroll {
    max-height: 75vh;
  }

  .inventory-kpi-row {
    flex-direction: column;
    gap: 10px;
  }

  .kpi-action-card {
    order: -1;
    align-self: flex-end;
    padding: 0;
    border: 0;
    background: transparent;
    box-shadow: none;
  }

  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1px;
    background: #e6eaf0;
  }

  .kpi-item {
    background: #ffffff;
    min-width: 0;

    & + .kpi-item::before {
      display: none;
    }
  }
}

/* Tablet: views dropdown + chips on the left, view tools on the right, wrapping when needed */
@media (max-width: 992px) {
  .inventory-filter-toolbar {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .active-filters-wrap {
    flex: 1 1 auto;
  }

  .toolbar-right {
    flex-wrap: wrap;
    justify-content: flex-end;
    margin-left: auto;
  }
}

/* Small tablet / large phone: compact KPI cards (3 per row), Add Inventory stays a normal button */
@media (max-width: 768px) {
  .inventory-module-page {
    padding-left: 0.75rem;
    padding-right: 0.75rem;
  }

  .kpi-item {
    gap: 8px;
    padding: 8px 10px;
  }

  .kpi-icon {
    width: 32px;
    height: 32px;
    font-size: 17.17px;
  }

  .kpi-value {
    font-size: 17.17px;
  }

  .kpi-label {
    font-size: 12.12px;
  }

  .kpi-action-card {
    align-self: flex-end;
  }

  .btn-save-view {
    height: 34px;
    padding: 0 10px;
    font-size: 13.13px;
  }
}

/* Phone: 2 KPI cards per row, toolbar and pagination wrap */
@media (max-width: 576px) {
  .kpi-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .inventory-filter-toolbar {
    gap: 6px;
  }

  .active-filters-wrap {
    flex-basis: 100%;
  }

  .toolbar-right {
    width: 100%;
    justify-content: space-between;
    gap: 6px;
  }

  .card-view-bar {
    flex-wrap: wrap;
  }

  .card-sort {
    margin-left: 0;
    width: 100%;

    .card-sort-select {
      flex: 1 1 auto;
    }
  }

  .inventory-pagination-footer {
    justify-content: center;
  }

  .pagination-left {
    flex-wrap: wrap;
    justify-content: center;
  }
}

/* Chips: inline on bigger screens */
.active-chips-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

/* Only shown in the phone layout */
.pagination-phone-page {
  display: none !important;
}

/* =====================================================================
   PHONE LAYOUT (576px and below)
   ===================================================================== */
@media (max-width: 576px) {
  /* 1. Search + More Filters: first row of the page, stays on top while scrolling */
  .inv-header-tools.is-inpage {
    position: sticky;
    top: 45px;
    z-index: 70;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 -0.75rem 10px;
    padding: 8px 0.75rem;
    background: #f5f7fb;

    .inv-header-search {
      flex: 1 1 auto;
      min-width: 0;
    }

    .tier3-search-input {
      height: 38px;
      font-size: 14.14px;
    }

  }

  /* 2. Add Inventory: same button as on the web, on the right above the KPI cards */
  .kpi-action-card {
    align-self: flex-end;
  }

  /* 3. KPI cards: one row, swipe sideways */
  .kpi-strip {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    background: transparent;
    border: 0;
    border-radius: 0;
    box-shadow: none;
    padding-bottom: 2px;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .kpi-item {
    flex: 0 0 auto;
    min-width: 148px;
    background: #ffffff;
    border: 1px solid #e6eaf0;
    border-radius: 12px;
    scroll-snap-align: start;
  }

  .kpi-item-wide {
    min-width: 190px;
  }

  /* 4 + 6. Toolbar: same tools as the web. Row 1: views + filters, row 2: tools, row 3: chips (swipe) */
  .inventory-filter-toolbar {
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 8px;
  }

  .active-filters-wrap {
    display: contents;
  }

  .inventory-filter-toolbar .inventory-views-dropdown,
  .inventory-filter-toolbar .save-view-dropdown,
  .inventory-filter-toolbar .btn-more-filters {
    order: 1;
    margin-right: 0;
  }

  /* list / grid toggle on the left, the other tools on the right */
  .toolbar-right .view-toggle {
    margin-right: auto;
  }

  .toolbar-right {
    order: 2;
    flex: 0 0 100%;
    width: 100%;
    margin-left: 0;
    flex-wrap: nowrap;
    justify-content: space-between;
    gap: 6px;
  }

  .active-chips-row {
    order: 3;
    flex: 0 0 100%;
    flex-wrap: nowrap;
    overflow-x: auto;
    white-space: nowrap;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    > * {
      flex-shrink: 0;
    }
  }

  /* 7. Pagination: arrows + "page / pages" */
  .pagination-page,
  .pagination-ellipsis,
  .pagination-divider {
    display: none;
  }

  .pagination-phone-page {
    display: inline-flex !important;
    align-items: center;
    padding: 0 10px;
    font-size: 13.13px;
    font-weight: 600;
    color: #0f172a;
  }

  /* 8. Bulk actions: bar fixed at the bottom of the screen */
  .inventory-tier3-card {
    position: fixed;
    left: 8px;
    right: 8px;
    bottom: 8px;
    z-index: 990;
    margin: 0;
    box-shadow: 0 10px 28px rgba(15, 23, 42, 0.2);
  }

  .tier3-bulk-mode {
    flex-wrap: wrap;
    gap: 8px;
  }

  .inventory-module-page.is-bulk {
    padding-bottom: 84px;
  }

}

/* Very small phones: Save View shows only its icon */
@media (max-width: 380px) {
  .btn-save-view span {
    display: none;
  }
}
</style>

<style lang="scss">
/* ---------- Header tools (teleported into the global top bar) ---------- */
.inv-header-tools {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 auto;
  min-width: 0;

  .inv-header-search {
    flex: 1 1 auto;
    max-width: 520px;
    min-width: 160px;
  }
}

/* Search box in the white top bar: on the right, just before the header icons.
   (For the left side, beside the title, change flex-end to flex-start.) */
.zd-topbar .inv-header-tools {
  justify-content: flex-end;
}

/* Soft grey field, turns white with the blue ring while typing */
.zd-topbar .inv-header-search {
  flex: 0 1 380px;
  max-width: 380px;

  .tier3-search-input {
    height: 34px;
    padding: 0 34px 0 38px;
    border-radius: 9px;
    background: #f5f7fb;
    font-size: 13.635px;

    &:hover { border-color: #cbd5e1; }
    &:focus { background: #ffffff; border-color: #2563eb; }
  }
  .search-icon { left: 12px; font-size: 17.17px; }
  .clear-search-btn { right: 10px; font-size: 18.18px; }
}

/* Filters button: in the toolbar row, after Save View */
.inventory-module-page {
  .btn-more-filters {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    background: #ffffff;
    /* Same text style as Save View */
    color: #1d4ed8;
    font-size: 13.635px;
    font-weight: 600;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    white-space: nowrap;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease;

    i {
      font-size: 17.17px;
      color: inherit;
    }

    &:hover {
      background: #f8fafc;
    }

    &.active {
      border-color: #93c5fd;
    }

    .more-filters-count {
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
      font-weight: 600;
    }
  }
}

/* Tablet: search shrinks so the header icons stay on one line */
@media (max-width: 991px) {
  .inv-header-tools .inv-header-search {
    flex: 1 1 auto;
    min-width: 90px;
  }
}

/* Phones: the page title gives its space to the search box */
@media (max-width: 575px) {
  .zd-topbar .bookmark-wrapper:has(.inv-header-tools) .zd-topbar-page-title {
    display: none;
  }
}

/* Phones: narrower search; More Filters shows only its icon and count */
@media (max-width: 767px) {
  .inv-header-tools {
    gap: 6px;

    .inv-header-search {
      min-width: 0;
      flex: 1 1 auto;
    }
  }
}

@media (max-width: 576px) {
  .inventory-module-page .btn-more-filters {
    padding: 0 10px;

    span:not(.more-filters-count) {
      display: none;
    }
  }
}

/* ---------- Views dropdown (All Inventory) at the start of the Active Filters row ---------- */
.active-filters-wrap .inventory-views-dropdown {
  flex: 0 0 auto;
  margin-right: 4px;
}

.year-range-row .v-select {
  min-width: 0;
}

/* ---------- Views dropdown must sit above the sticky table header ---------- */
.inventory-tier1-row {
  position: relative;
  z-index: 60;
}

.tier3-actions-divider {
  border-left: 1px solid #e2e8f0;
  padding-left: 10px;
}

.inventory-tier2-row {
  position: relative;
  z-index: 60;
}

/* ---------- Compact view: fit every visible column on one screen ---------- */
.inventory-table-responsive.compact {
  overflow-x: auto;
  .inventory-main-table {
    min-width: 0 !important;
    width: 100% !important;
    table-layout: auto !important;
  }
  .inventory-main-table th,
  .inventory-main-table td {
    min-width: 0 !important;
    width: auto !important;
    max-width: none !important;
    padding: 0.3rem 0.35rem !important;
    font-size: 0.758rem !important;
    line-height: 1.25 !important;
  }
  .inventory-table-head-row th {
    font-size: 12.1px !important;
    letter-spacing: 0 !important;
    white-space: normal !important;
  }
  .inventory-main-table td * {
    max-width: none;
  }
  .th-vehicle,
  td.col-vehicle {
    max-width: 190px !important;
  }
  .th-vehicle .vehicle-th-labels {
    flex-wrap: wrap !important;
    white-space: normal !important;
    gap: 0 4px !important;
  }
  .vehicle-primary-title {
    white-space: normal !important;
    font-size: 0.788rem !important;
  }
  .vehicle-sub-meta {
    white-space: normal !important;
    font-size: 0.687rem !important;
  }
}

/* ---------- Column List modal ---------- */
#grid-list {
  .modal-content {
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 24px 60px rgba(15, 23, 42, 0.18);
  }
  .col-list-header {
    align-items: center;
    padding: 14px 18px !important;
    border-bottom: 1px solid #e2e8f0;
    .modal-title { font-size: 17.17px; color: #0f172a; }
    .close {
      margin: 0;
      padding: 0;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: transparent;
      box-shadow: none;
      transform: none;
      opacity: 1;
      color: #64748b;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      &:hover { background: #f1f5f9; color: #0f172a; }
    }
  }
  .list-group { margin: 0; padding: 6px 0; }
  .col-list-item {
    gap: 10px;
    padding: 9px 18px;
    border: 0;
    border-bottom: 1px solid #f1f5f9;
    border-radius: 0 !important;
    background: #ffffff;
    &:last-child { border-bottom: 0; }
    &:hover { background: #f8fafc; }
    &.is-off .col-list-name { color: #94a3b8; }
  }
  .col-list-handle {
    font-size: 18.18px;
    color: #94a3b8;
    cursor: grab !important;
  }
  .col-list-name {
    flex: 1 1 auto;
    margin: 0;
    font-size: 14.14px;
    font-weight: 500;
    color: #1e293b;
    text-transform: none;
    letter-spacing: 0;
    cursor: pointer;
  }
  .col-list-switch {
    margin: 0;
    padding-left: 2.25rem;
    min-height: 0;
    .custom-control-label { cursor: pointer; }
  }
}

/* Suppress pace progress and header shadow */
.pace,
.pace-progress {
  display: none !important;
}
.header-navbar-shadow {
  display: none !important;
}
</style>

<style lang="scss">
/* ---------- Inventory list header: title row, separate KPI cards, toolbar with inline search ---------- */
.inventory-module-page {
  /* cards on the left, Add Inventory on the right, one line (same as the Leads page) */
  .inventory-kpi-row { align-items: center; }
  .inv-pagehead-actions { flex: 0 0 auto; }
  .inv-pagehead-actions .split-inventory-btn-group {
    /* the group itself carries the blue + rounded corners so no white corner can show behind the two halves */
    background: #2563eb;
    border-radius: 9px;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25);
    .btn-split-main { height: 36px; padding: 0 16px; font-size: 14px; border-radius: 9px 0 0 9px; }
    .btn-split-toggle { height: 36px; padding: 0 10px; border-radius: 0 9px 9px 0; }
  }

  /* KPI: each metric is its own card */
  .kpi-strip {
    background: transparent;
    border: 0;
    box-shadow: none;
    overflow: visible;
    gap: 8px;
  }
  .kpi-item {
    flex: 1 1 auto; /* a card is as wide as its label needs, then they share the rest */
    background: #ffffff;
    border: 1px solid #e6eaf0;
    border-radius: 12px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    padding: 6px 10px;
    gap: 8px;
    min-height: 0;
    & + .kpi-item::before { display: none; }
    &.is-active { border-color: #3b82f6; background: #eef4ff; }
    .kpi-icon { width: 32px; height: 32px; font-size: 18px; }
    .kpi-value { font-size: 19px; line-height: 1.15; }
    .kpi-label { font-size: 12.62px; line-height: 1.2; white-space: normal; }
  }
  .kpi-chevron { margin-left: auto; font-size: 18px; color: #2563eb; }
  .kpi-sep { flex: 0 0 1px; align-self: stretch; margin: 8px 0; background: #dfe5ee; }

  /* toolbar: views + filters on the left, view tools on the right; every control is 36px high (same as Leads) */
  .inventory-filter-toolbar {
    .btn-views-toggle,
    .btn-save-view,
    .btn-more-filters { height: 36px; border-radius: 9px; font-size: 13.635px; }
    .btn-views-toggle { box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04); }
    .inventory-views-dropdown { margin-right: 0; }
    .active-chips-row { padding-left: 4px; }
    .toolbar-right { gap: 8px; }
    .toolbar-right .toolbar-icon-btn {
      border: 1px solid #e2e8f0;
      border-radius: 9px;
      background: #ffffff;
      color: #475569;
      font-size: 19.19px;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
      &:hover { border-color: #cbd5e1; background: #f8fafc; color: #0f172a; }
    }
  }
}
@media (max-width: 1199.98px) {
  .inventory-module-page .kpi-sep, .inventory-module-page .kpi-chevron { display: none; }
}
/* small laptop / tablet: still one line (the cards go 3 x 2 below 992px) */
@media (min-width: 769px) and (max-width: 1200px) {
  .inventory-module-page .inventory-kpi-row { flex-direction: row; gap: 12px; }
}
@media (min-width: 992px) and (max-width: 1200px) {
  .inventory-module-page .kpi-strip { display: flex; }
}
/* phone: Add Inventory on the right, above the cards */
@media (max-width: 768px) {
  .inventory-module-page .inventory-kpi-row { align-items: stretch; }
  .inventory-module-page .inv-pagehead-actions { order: -1; align-self: flex-end; }
}
</style>
