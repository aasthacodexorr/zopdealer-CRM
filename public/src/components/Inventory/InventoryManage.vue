<template>
  <div class="inventory-manage-root is-manage-mode" :class="{ 'is-update-mode': updateView }">
    <div
      class="app-content content inventory-manage-shell"
      style="overflow: visible"
    >
      <div class="inventory-manage-shell__inner">
        <!-- Vehicle header, then the section tabs, then the section content (only the content scrolls in update mode) -->
        <div class="inventory-manage-scroll" :class="{ 'is-scroll': updateView }">
        <!-- Top Page Header: Create Mode -->
        <div v-if="!updateView" class="inventory-manage-page-header inventory-manage-page-header--create">
          <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
            <h2 class="inventory-manage-main-title mb-0">Add Inventory</h2>
            <div class="inventory-header-actions d-flex align-items-center">
              <router-link
                to="/inventory"
                class="btn btn-outline-secondary zd-header-btn"
                exact
              >
                Cancel
              </router-link>
              <button
                v-show="show_general_submit_button"
                type="submit"
                :disabled="!submit_button"
                class="btn btn-primary zd-header-btn"
                @click="createEvent"
              >
                Save
              </button>
            </div>
          </div>
        </div>

        <!-- Top Page Header: Update Mode -->
        <div
          v-else-if="updateView"
          class="inventory-manage-page-header zd-zh"
        >
          <!-- Common back arrow (thin outline, like Zoho CRM) -->
          <back-arrow-link to="/inventory" label="Back To Inventory" class="zd-zh__back"></back-arrow-link>

          <!-- Vehicle photo; the placeholder image when there is none -->
          <div class="zd-zh__thumb">
            <img :src="headerThumbnailUrl" :alt="headerTitle" @error="onHeaderImageError" />
          </div>

          <template v-if="inventory.year !== ''">
            <!-- Line 1: title + Website link -->
            <div class="zd-zh__line1">
              <h2 class="zd-zh__title">{{ headerTitle }}</h2>
              <a
                v-if="showVDPUrl"
                target="_blank"
                rel="noopener noreferrer"
                :href="inventory.page_url"
                class="inventory-top-tabs__website zd-zh__website"
                title="View on Website"
              >
                <i class="bx bx-globe"></i>
                <span>Website</span>
                <i class="bx bx-link-external inventory-top-tabs__ext"></i>
              </a>
              <span
                v-else
                class="inventory-top-tabs__website zd-zh__website is-none"
                title="Not shown on the website"
              >
                <i class="bx bx-globe"></i>
                <span>Website</span>
              </span>
              <!-- Trim goes on its own line below Year Make Model + Website -->
              <div v-if="headerTrim" class="zd-zh__trim" :title="headerTrim">{{ headerTrim }}</div>
            </div>

            <!-- Line 2: Stock # • VIN | odometer | exterior colour -->
            <div class="zd-zh__ids">
              <span v-if="inventory.stock_no" class="zd-zh__id" title="Stock #">
                {{ inventory.stock_no }}
                <button type="button" class="zd-zh__copy" title="Copy Stock #" aria-label="Copy Stock #" @click="copyHeaderValue(inventory.stock_no)">
                  <i class="bx bx-copy"></i>
                </button>
              </span>
              <span v-if="inventory.stock_no && inventory.vin" class="zd-zh__bullet">•</span>
              <span v-if="inventory.vin" class="zd-zh__id" title="VIN">
                {{ inventory.vin }}
                <button type="button" class="zd-zh__copy" title="Copy VIN" aria-label="Copy VIN" @click="copyHeaderValue(inventory.vin)">
                  <i class="bx bx-copy"></i>
                </button>
              </span>
              <template v-if="odometerLabel !== '—'">
                <span v-if="inventory.stock_no || inventory.vin" class="zd-zh__sep" aria-hidden="true">|</span>
                <span class="zd-zh__id zd-zh__id--odo" title="Odometer">
                  <i class="bx bx-tachometer"></i>
                  <span>{{ odometerLabel }}</span>
                </span>
              </template>
              <template v-if="inventory.exterior_color">
                <span v-if="inventory.stock_no || inventory.vin || odometerLabel !== '—'" class="zd-zh__sep" aria-hidden="true">|</span>
                <span class="zd-zh__id zd-zh__id--colour" :title="'Exterior Colour: ' + inventory.exterior_color">
                  <span
                    class="zd-zh__swatch"
                    :style="exteriorColorChip ? { background: exteriorColorChip.background, borderColor: exteriorColorChip.borderColor } : null"
                  ></span>
                </span>
              </template>
            </div>

            <!-- Line 3: status, sub status | Updated -->
            <div class="zd-zh__status">
              <span v-if="inventory.status" class="zd-zh__pill zd-zh__pill--status" title="Status">{{ inventory.status }}</span>
              <span v-if="inventory.sub_status" class="zd-zh__pill zd-zh__pill--sub" title="Sub status">{{ inventory.sub_status }}</span>
              <template v-if="updated_at">
                <span v-if="inventory.status || inventory.sub_status" class="zd-zh__sep" aria-hidden="true">|</span>
                <span class="zd-zh__updated" title="Last updated">Updated: {{ updated_at }}</span>
              </template>
            </div>

            <!-- Right KPI Card: Days | Front Line | Leads | Carfax | Inspection -->
            <div class="zd-zh__strip">
              <span v-if="daysInStockNumber !== '—'" class="zd-zh__stat" :title="'Days in stock: ' + daysInStockLabel">
                <i class="bx bx-calendar"></i>
                <span class="zd-zh__stat-val">{{ daysInStockNumber }}</span>
                <span class="zd-zh__stat-lbl">{{ String(daysInStockNumber) === "1" ? "Day" : "Days" }}</span>
              </span>

              <span v-if="progressValue !== null" class="zd-zh__stat" :title="'Front Line Ready: ' + progressValue + '%'">
                <span
                  class="zd-zh__ring"
                  :class="{ 'is-empty': progressValue === null, 'is-full': progressValue >= 100 }"
                >
                  <svg viewBox="0 0 44 44" aria-hidden="true">
                    <circle cx="22" cy="22" r="18" class="ring-track" />
                    <circle
                      v-if="progressValue !== null"
                      cx="22"
                      cy="22"
                      r="18"
                      class="ring-value"
                      :style="{ stroke: progressInfo.color }"
                      :stroke-dasharray="progressInfo.dash"
                    />
                  </svg>
                </span>
                <span class="zd-zh__stat-val">{{ progressValue }}%</span>
                <span class="zd-zh__stat-lbl">Front Line</span>
              </span>

              <button
                type="button"
                class="zd-zh__stat zd-zh__stat--btn"
                :title="getLeadCount + (getLeadCount === 1 ? ' lead' : ' leads') + ' for this vehicle'"
                @click="searchLeadResponseByStockNumber"
              >
                <i class="bx bx-group"></i>
                <span class="zd-zh__stat-val">{{ getLeadCount }}</span>
                <span class="zd-zh__stat-lbl">{{ getLeadCount === 1 ? "Lead" : "Leads" }}</span>
              </button>

              <span class="zd-zh__stat">
                <a
                  v-if="carfaxUrl"
                  :href="carfaxUrl"
                  @click="onSampleReportLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="zd-zh__report zd-zh__report--carfax"
                  title="Open Carfax report"
                  aria-label="Open Carfax report"
                >
                  <span class="zd-zh__cfx">C</span>
                </a>
                <span v-else class="zd-zh__report zd-zh__report--carfax is-none" title="No Carfax report attached" aria-label="No Carfax report attached">
                  <span class="zd-zh__cfx">C</span>
                </span>
                <span class="zd-zh__stat-lbl">Carfax</span>
              </span>

              <span class="zd-zh__stat">
                <a
                  v-if="inspectionUrl"
                  :href="inspectionUrl"
                  @click="onSampleReportLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="zd-zh__report zd-zh__report--insp"
                  title="Open inspection report"
                  aria-label="Open inspection report"
                >
                  <i class="bx bx-check"></i>
                </a>
                <span v-else class="zd-zh__report zd-zh__report--insp is-none" title="No inspection report attached" aria-label="No inspection report attached"></span>
                <span class="zd-zh__stat-lbl">Inspection</span>
              </span>
            </div>
          </template>
          <!-- Loading: same lines and heights, so nothing moves when the data arrives -->
          <template v-else>
            <div class="zd-zh__line1">
              <span class="zd-skeleton zd-skeleton--title"></span>
            </div>
            <div class="zd-zh__ids">
              <span class="zd-skeleton zd-skeleton--badge"></span>
            </div>
            <div class="zd-zh__status">
              <span class="zd-skeleton zd-skeleton--badge"></span>
            </div>
            <div class="zd-zh__strip">
              <span class="zd-skeleton zd-skeleton--meta"></span>
            </div>
          </template>

          <!-- Right side: Create Deal, previous / next -->
          <div class="zd-zh__actions">
            <router-link
              :to="{
                name: 'deal-create',
                query: { stock_no: inventory.stock_no },
              }"
              class="zd-zh__btn"
              :class="{ 'zd-zh__btn--loading': !inventory.stock_no }"
              exact
            >
              Create Deal
            </router-link>
            <div class="zd-zh__nav">
              <button
                type="button"
                class="zd-zh__nav-btn"
                title="Previous vehicle"
                aria-label="Previous vehicle"
                :disabled="!siblingNav || !siblingNav.hasPrev || navLoading"
                @click="goToSibling(-1)"
              >
                <i class="bx bx-chevron-left"></i>
              </button>
              <button
                type="button"
                class="zd-zh__nav-btn"
                title="Next vehicle"
                aria-label="Next vehicle"
                :disabled="!siblingNav || !siblingNav.hasNext || navLoading"
                @click="goToSibling(1)"
              >
                <i class="bx bx-chevron-right"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Section tabs: below the vehicle header (header and tabs stay fixed; only the content scrolls) -->
        <nav v-if="updateView" class="inventory-top-tabs" aria-label="Inventory sections">
          <ul class="nav inventory-top-tabs__list" role="tablist">
            <li class="nav-item">
              <a
                class="nav-link active"
                @click="
                  show_general_submit_button = true;
                  show_disclosures_submit_button = false;
                  show_purchase_submit_button = false;
                  show_digital_retailing_button = false;
                "
                id="general-tab"
                data-toggle="tab"
                href="#general-block-list"
                aria-controls="information"
                role="tab"
                aria-selected="true"
              >
                <i class="bx bx-car"></i>
                <span>General</span>
              </a>
            </li>
            <li
              class="nav-item"
              v-show="updateView"
              @click="
                show_general_submit_button = false;
                show_disclosures_submit_button = true;
                show_purchase_submit_button = false;
                show_digital_retailing_button = false;
              "
            >
              <a
                class="nav-link"
                id="disclosure-tab"
                data-toggle="tab"
                href="#disclosure-block-list"
                aria-controls="Disclosure Tab"
                role="tab"
                aria-selected="false"
              >
                <i class="bx bx-file-blank"></i>
                <span>Disclosures</span>
              </a>
            </li>
            <li
              class="nav-item"
              v-show="updateView"
              @click="
                show_general_submit_button = false;
                show_disclosures_submit_button = false;
                show_purchase_submit_button = false;
                show_digital_retailing_button = false;
              "
            >
              <a
                class="nav-link"
                id="information-tab"
                data-toggle="tab"
                href="#media-block-list"
                aria-controls="information"
                role="tab"
                aria-selected="false"
              >
                <i class="bx bx-images"></i>
                <span>Media</span>
              </a>
            </li>
            <li
              class="nav-item"
              v-if="updateView"
              @click="
                show_general_submit_button = false;
                show_disclosures_submit_button = false;
                show_purchase_submit_button = false;
                show_digital_retailing_button = false;
              "
            >
              <a
                class="nav-link"
                id="attachment-tab"
                data-toggle="tab"
                href="#attachments-block-list"
                aria-controls="information"
                role="tab"
                aria-selected="false"
              >
                <i class="bx bx-paperclip"></i>
                <span>Attachments</span>
              </a>
            </li>
            <li
              class="nav-item"
              v-show="updateView"
              @click="
                show_general_submit_button = false;
                show_disclosures_submit_button = false;
                show_purchase_submit_button = false;
                show_digital_retailing_button = false;
              "
            >
              <a
                class="nav-link"
                id="inventory-note-tab"
                data-toggle="tab"
                href="#inventory-notes"
                aria-controls="Notes"
                role="tab"
                aria-selected="false"
              >
                <i class="bx bx-note"></i>
                <span>Notes</span>
              </a>
            </li>
            <li
              class="nav-item"
              v-show="updateView"
              @click="
                show_general_submit_button = false;
                show_disclosures_submit_button = false;
                show_purchase_submit_button = false;
                show_digital_retailing_button = false;
              "
            >
              <a
                class="nav-link"
                id="inventory-inspection-tab"
                data-toggle="tab"
                href="#inventory-inspection-panel"
                aria-controls="Inventory Inspection Tab"
                role="tab"
                aria-selected="false"
              >
                <i class="bx bx-check-shield"></i>
                <span>Inspection</span>
              </a>
            </li>
            <li
              class="nav-item"
              v-if="updateView && isAuthorized"
              @click="
                show_general_submit_button = false;
                show_disclosures_submit_button = false;
                show_purchase_submit_button = true;
                show_digital_retailing_button = false;
              "
            >
              <a
                class="nav-link"
                id="inventory-purchase-tab"
                data-toggle="tab"
                href="#inventory-purchase-panel"
                aria-controls="information"
                role="tab"
                aria-selected="false"
              >
                <i class="bx bx-receipt"></i>
                <span>Purchase</span>
              </a>
            </li>
            <li
              class="nav-item"
              v-if="updateView && isAuthorized"
              @click="
                show_general_submit_button = false;
                show_disclosures_submit_button = false;
                show_purchase_submit_button = false;
                show_digital_retailing_button = false;
              "
            >
              <a
                class="nav-link"
                id="update-tab"
                data-toggle="tab"
                href="#expenses-block-list"
                aria-controls="information"
                role="tab"
                aria-selected="false"
              >
                <i class="bx bx-dollar-circle"></i>
                <span>Expenses</span>
              </a>
            </li>
            <li
              class="nav-item"
              v-if="updateView && isAuthorized"
              @click="
                show_general_submit_button = false;
                show_disclosures_submit_button = false;
                show_purchase_submit_button = false;
                show_digital_retailing_button = false;
              "
            >
              <a
                class="nav-link"
                id="inventory-deals-tab"
                data-toggle="tab"
                href="#inventory-deals-panel"
                aria-controls="Inventory Deals Panel"
                role="tab"
                aria-selected="false"
              >
                <i class="bx bx-briefcase"></i>
                <span>Deals</span>
                <span
                  v-show="deal_count != '0'"
                  class="badge badge-light-primary badge-pill badge-round ml-auto"
                  >{{ deal_count }}</span
                >
              </a>
            </li>
            <li
              class="nav-item"
              v-if="updateView"
              @click="
                show_general_submit_button = false;
                show_disclosures_submit_button = false;
                show_purchase_submit_button = false;
                show_digital_retailing_button = true;
              "
            >
              <a
                class="nav-link"
                id="inventory-digital-retail-tab"
                data-toggle="tab"
                href="#inventory-digital-retail-panel"
                aria-controls="information"
                role="tab"
                aria-selected="false"
              >
                <i class="bx bx-calculator"></i>
                <span>e-Quote</span>
              </a>
            </li>
            <li
              class="nav-item"
              v-if="updateView"
              @click="
                show_general_submit_button = false;
                show_disclosures_submit_button = false;
                show_purchase_submit_button = false;
                show_digital_retailing_button = false;
              "
            >
              <a
                class="nav-link"
                id="inventory-timeline-tab"
                data-toggle="tab"
                href="#inventory-timeline-panel"
                aria-controls="inventory-timeline-panel"
                role="tab"
                aria-selected="false"
              >
                <i class="bx bx-history"></i>
                <span>Timeline</span>
              </a>
            </li>
          </ul>
        </nav>
        <div class="content-overlay"></div>
        <div class="content-body inventory-manage-content-body">
          <div class="inventory-manage-workspace" :class="{ 'is-create-mode': !updateView }">
            <div class="inventory-manage-main">
              <!-- No separate section title: the active tab already shows it -->
              <!-- form layout section start -->
              <div class="tab-content">
            <inventory-manage-general
              :key="viewKey"
              :app_metadata="app_metadata"
              :time_zone="timeZoneName"
            >
            </inventory-manage-general>
            <inventory-manage-disclosure></inventory-manage-disclosure>
            <inventory-manage-gallery></inventory-manage-gallery>
            <inventory-manage-attachment
              :vin="inventory.vin"
              :stock_no="inventory.stock_no"
              :app_metadata="app_metadata"
            ></inventory-manage-attachment>
            <inventory-manage-purchase
              v-if="isAuthorized"
              :app_metadata="app_metadata"
            ></inventory-manage-purchase>
            <inventory-manage-expense
              v-if="isAuthorized"
              :app_metadata="app_metadata"
              :selling_price="selling_price"
              :purchase_detail="purchase"
            ></inventory-manage-expense>
            <inventory-manage-inspection
              :allUsers="allUsers"
              :app_metadata="app_metadata"
              :id="$route.params.id"
              :stock_no="inventory.stock_no"
              :time_zone="timeZoneName"
            ></inventory-manage-inspection>
            <inventory-manage-note
              :allUsers="allUsers"
              :app_metadata="app_metadata"
              :id="$route.params.id"
              :time_zone="timeZoneName"
            ></inventory-manage-note>
            <inventory-manage-deal
              v-if="isAuthorized"
              :allUsers="allUsers"
              :app_metadata="app_metadata"
            ></inventory-manage-deal>
            <inventory-manage-digital-retail
              :app_metadata="app_metadata"
            ></inventory-manage-digital-retail>
            <inventory-manage-timeline
              v-if="updateView"
              :id="$route.params.id"
              :active="active_top_tab === 'inventory-timeline-tab'"
              :allUsers="allUsers"
              :time_zone="timeZoneName"
            ></inventory-manage-timeline>
            <!-- Skeleton for every tab until the vehicle has loaded (General has its own: InventoryManageGeneralSkeleton.vue) -->
            <div v-if="updateView && !inventory.stock_no" class="zd-tab-skel" aria-hidden="true">
              <div class="zd-tab-skel__card" v-for="c in 2" :key="'sk' + c">
                <span class="zd-skeleton" style="width: 180px; height: 20px"></span>
                <div class="zd-tab-skel__row" v-for="r in 4" :key="'skr' + r">
                  <span class="zd-skeleton" style="width: 140px; height: 14px"></span>
                  <span class="zd-skeleton" style="flex: 1; height: 38px"></span>
                  <span class="zd-skeleton" style="width: 120px; height: 14px"></span>
                  <span class="zd-skeleton" style="flex: 1; height: 38px"></span>
                </div>
              </div>
            </div>
              </div>
              <!-- Save at the bottom (stays visible while scrolling) -->
              <div
                v-if="
                  updateView &&
                  true
                "
                class="inventory-save-bar"
              >
                <!-- Same hint on every tab with change tracking -->
                <span v-if="activeTabHasSave" class="inventory-save-bar__hint">
                  {{ activeTabDirty ? "You have unsaved changes" : "No changes to save" }}
                </span>
                <div class="inventory-save-bar__actions">
                  <!-- Print (icon only): on every tab -->
                  <button
                    id="inventoryPrintDropDown"
                    type="button"
                    class="zd-print-icon-btn"
                    data-toggle="modal"
                    data-target="#inventory-print-options"
                    title="Print"
                    aria-label="Print"
                  >
                    <i class="bx bx-printer"></i>
                  </button>
                  <!-- Internal Inspection: Reset and Save (same functions as the old buttons in the tab) -->
                  <template v-if="showInternalInspectionActions">
                    <button
                      type="button"
                      class="btn btn-light-secondary zd-save-btn"
                      title="Reset Internal Inspection"
                      @click="fireInspectionEvent('inspection_internal_reset')"
                    >
                      <i class="bx bx-reset"></i> Reset
                    </button>
                    <button
                      type="button"
                      class="btn btn-primary zd-save-btn"
                      title="Save Internal Checklist"
                      @click="fireInspectionEvent('inspection_internal_save')"
                    >
                      Save
                    </button>
                  </template>
                  <button
                    v-show="show_general_submit_button"
                    type="submit"
                    :disabled="!submit_button || !general_dirty"
                    :title="general_dirty ? 'Save changes' : 'No changes to save'"
                    class="btn btn-primary zd-save-btn"
                    @click="createEvent"
                  >
                    Save
                  </button>
                  <button
                    v-show="show_disclosures_submit_button"
                    type="submit"
                    :disabled="!submit_button || !tab_dirty.disclosures"
                    :title="tab_dirty.disclosures ? 'Save changes' : 'No changes to save'"
                    class="btn btn-primary zd-save-btn"
                    @click="createDisclosureEvent"
                  >
                    Save
                  </button>
                  <button
                    v-show="show_purchase_submit_button"
                    type="submit"
                    :disabled="!submit_button || !tab_dirty.purchase"
                    :title="tab_dirty.purchase ? 'Save changes' : 'No changes to save'"
                    class="btn btn-primary zd-save-btn"
                    @click="createPurchaseEvent"
                  >
                    Save
                  </button>
                  <button
                    v-show="show_digital_retailing_button"
                    type="submit"
                    :disabled="!submit_button || !tab_dirty.digital_retail"
                    :title="tab_dirty.digital_retail ? 'Save changes' : 'No changes to save'"
                    class="btn btn-primary zd-save-btn"
                    @click="createDigitalRetailEvent"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
      <inventory-detail-sidebar
        v-if="updateView"
        :inventory="inventory"
        :inventory-id="$route.params.id"
        :days-in-stock="daysInStockNumber"
        :lead-count="getLeadCount"
        :can-show-website="canShowWebsite"
        :updated-at="updated_at"
        :active-tab-has-save="activeTabHasSave"
        :active-tab-dirty="activeTabDirty"
        :progress-info="progressInfo"
        @download-sticker="downloadWindowSticker"
        @print-recap="printInventoryRecap"
        @save-changes="saveChanges"
      ></inventory-detail-sidebar>
    </div>
    <!-- END: Content-->

    <!-- model for print : START -->
    <div
      class="modal fade text-left zd-print-modal"
      id="inventory-print-options"
      tabindex="-1"
      role="dialog"
      aria-labelledby="Print Options"
      aria-hidden="true"
    >
      <div
        class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable"
        role="document"
      >
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="content-header-title zd-print-modal__title" id="myModalLabel19">
              Print Documents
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
              <ul class="col-6 list-group">
                <!-- list element : START -->
                <li class="list-group-item">
                  <div class="checkbox">
                    <input
                      type="checkbox"
                      v-model="inventory_print_pdfs"
                      class="checkbox-input"
                      value="window-sticker"
                      :id="'inventory-window-sticker'"
                    />
                    <label class="pl-1" :for="'inventory-window-sticker'"
                      >Window Sticker</label
                    >
                  </div>
                </li>
                <!-- list element : END -->

                <!-- list element : START -->
                <li class="list-group-item">
                  <div class="checkbox">
                    <input
                      type="checkbox"
                      v-model="inventory_print_pdfs"
                      class="checkbox-input"
                      value="test-drive"
                      :id="'inventory-test-drive'"
                    />
                    <label class="pl-1" :for="'inventory-test-drive'"
                      >Test Drive</label
                    >
                  </div>
                </li>
                <!-- list element : END -->

                <!-- list element : START -->
                <li class="list-group-item" v-if="isAuthorized">
                  <div class="checkbox">
                    <input
                      type="checkbox"
                      v-model="inventory_print_pdfs"
                      class="checkbox-input"
                      value="public-purchase"
                      :id="'inventory-public-purchase'"
                    />
                    <label class="pl-1" :for="'inventory-public-purchase'"
                      >Public Purchase</label
                    >
                  </div>
                </li>
                <!-- list element : END -->

                <!-- list element : START -->
                <li class="list-group-item" v-if="isAuthorized">
                  <div class="checkbox">
                    <input
                      type="checkbox"
                      v-model="inventory_print_pdfs"
                      class="checkbox-input"
                      value="dealer-purchase"
                      :id="'inventory-dealer-purchase'"
                    />
                    <label class="pl-1" :for="'inventory-dealer-purchase'"
                      >Dealer Purchase</label
                    >
                  </div>
                </li>
                <!-- list element : END -->

                <!-- list element : START -->
                <li class="list-group-item">
                  <div class="checkbox">
                    <input
                      type="checkbox"
                      v-model="inventory_print_pdfs"
                      class="checkbox-input"
                      value="vehicle-disclosures"
                      :id="'inventory-vehicle-disclosures'"
                    />
                    <label class="pl-1" :for="'inventory-vehicle-disclosures'"
                      >Vehicle Disclosures</label
                    >
                  </div>
                </li>
                <!-- list element : END -->
              </ul>
              <ul class="col-6 list-group">
                <!-- list element : START -->
                <li class="list-group-item">
                  <div class="checkbox">
                    <input
                      type="checkbox"
                      v-model="inventory_print_pdfs"
                      class="checkbox-input"
                      value="internal-inspection"
                      :id="'inventory-internal-inspection'"
                    />
                    <label class="pl-1" :for="'inventory-internal-inspection'"
                      >Internal Inspection</label
                    >
                  </div>
                </li>
                <!-- list element : END -->

                <!-- list element : START -->
                <li class="list-group-item" v-show="enable_buyers_guide == '1'">
                  <div class="checkbox">
                    <input
                      type="checkbox"
                      v-model="inventory_print_pdfs"
                      class="checkbox-input"
                      value="buyers-guide"
                      :id="'inventory-buyers-guide'"
                    />
                    <label class="pl-1" :for="'inventory-buyers-guide'"
                      >Buyers Guide</label
                    >
                  </div>
                </li>
                <!-- list element : END -->

                <!-- list element : START -->
                <li class="list-group-item" v-if="isAuthorized">
                  <div class="checkbox">
                    <input
                      type="checkbox"
                      v-model="inventory_print_pdfs"
                      class="checkbox-input"
                      value="inventory-recap"
                      :id="'inventory-inventory-recap'"
                    />
                    <label class="pl-1" :for="'inventory-inventory-recap'"
                      >Inventory Recap</label
                    >
                  </div>
                </li>
                <!-- list element : END -->

                <!-- list element : START -->
                <li class="list-group-item">
                  <div class="checkbox">
                    <input
                      type="checkbox"
                      v-model="inventory_print_pdfs"
                      class="checkbox-input"
                      value="download-images"
                      :id="'inventory-download-images'"
                    />
                    <label class="pl-1" :for="'inventory-download-images'"
                      >Download Images</label
                    >
                  </div>
                </li>
                <!-- list element : END -->
              </ul>
            </div>
          </div>
          <!-- Print: always in the footer, disabled until something is selected -->
          <div class="modal-footer">
            <button
              type="button"
              class="zd-print-modal__print"
              data-dismiss="modal"
              :disabled="!inventory_print_pdfs.length"
              @click="unifiedDisclosureStatementWarning()"
            >
              <i class="bx bxs-printer"></i> Print
            </button>
          </div>
        </div>
      </div>
    </div>
    <!-- model for print : END -->
    <!-- Common confirm popup (leave with unsaved changes) -->
    <confirm-dialog ref="confirmDialog"></confirm-dialog>
  </div>
</template>
<script>
import { readProgress, INVENTORY_SAMPLE_DATA } from "./inventoryProgress";

// TEMPORARY sample link for Carfax / Inspection when INVENTORY_SAMPLE_DATA is on (opens nothing)
const SAMPLE_REPORT_LINK = "#sample-report";
import Toast from "../../library/Toast";
import InventoryManageAttachment from "./InventoryManageAttachment";
import InventoryManagePurchase from "./InventoryManagePurchase";
import InventoryManageDigitalRetail from "./InventoryManageDigitalRetail";
import InventoryManageTimeline from "./InventoryManageTimeline";
import InventoryManageExpense from "./InventoryManageExpense";
import InventoryManageGallery from "./InventoryManageGallery";
import InventoryManageGeneral from "./InventoryManageGeneral";
import InventoryManageDisclosure from "./InventoryManageDisclosure";
import InventoryManageWebInspection from "./InventoryManageWebInspection";
import InventoryManageNote from "./InventoryManageNote";
import InventoryManageInspection from "./InventoryManageInspection";
import InventoryManageDeal from "./InventoryManageDeal.vue";
import InventoryDetailSidebar from "./InventoryDetailSidebar.vue";

import { mapGetters, mapActions } from "vuex";
import ConfirmDialog from "../Common/ConfirmDialog.vue";
import BackArrowLink from "../Common/BackArrowLink.vue";

export default {
  props: {
    application: { required: true },
    app_metadata: { required: true },
    user_metadata: { required: true },
  },
  name: "InventoryManage",
  components: {
    ConfirmDialog,
    BackArrowLink,
    InventoryManageGeneral,
    InventoryManageGallery,
    InventoryManageAttachment,
    InventoryManageExpense,
    InventoryManagePurchase,
    InventoryManageDisclosure,
    InventoryManageWebInspection,
    InventoryManageNote,
    InventoryManageInspection,
    InventoryManageDigitalRetail,
    InventoryManageTimeline,
    InventoryManageDeal,
    InventoryDetailSidebar,
  },
  data() {
    return {
      deal_count: 0,
      created_at: null,
      updated_at: null,
      show_general_submit_button: true,
      show_purchase_submit_button: false,
      show_disclosures_submit_button: false,
      show_digital_retailing_button: false,
      enable_buyers_guide: "0",
      view_number: 0,
      submit_button: true,
      // General tab has unsaved changes (its Save button is enabled only then)
      general_dirty: false,
      // Unsaved changes in the other tabs with a Save button
      tab_dirty: { disclosures: false, purchase: false, digital_retail: false },
      // Open section tab and inspection tab (for the Internal Inspection buttons in the Save bar)
      active_top_tab: "general-tab",
      inspection_subtab: "",
      selling_price: 0,
      purchase: {},
      inventory: {
        year: "",
        make: "",
        model: "",
        stock_no: "",
        vin: "",
        page_url: "",
        status: "",
      },
      lead_count: "",
      // Attachments of this vehicle (header Carfax / Inspection chips)
      header_files: [],
      // Loading the next / previous listing page for the ‹ › buttons
      navLoading: false,
      inventory_print_pdfs: [],
      header_image_url: "",
      placeholder_image: "",
    };
  },
  watch: {
    "$route.params.id": function(newVal) {
      if (newVal && this.$route.name == "inventory-update") {
        this.rememberViewedVehicle(newVal);
        this.prefillHeaderFromStore();
        this.getHeaderImage();
      } else {
        this.header_image_url = "";
      }
    },
    "inventory.stock_no": function(newVal, oldVal) {
      if (newVal.length > 0) {
        if (newVal !== oldVal) {
          this.leadResponseCount(newVal);
        }
      }
    },
  },
  computed: {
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
      "getRequestUrl",
    ]),
    ...mapGetters("users", ["allUsers"]),
    // Header title: Year Make Model Trim
    // The open tab has a Save button with change tracking (for the "unsaved changes" hint)
    activeTabHasSave() {
      return (
        this.show_general_submit_button ||
        this.show_disclosures_submit_button ||
        this.show_purchase_submit_button ||
        this.show_digital_retailing_button
      );
    },
    showInternalInspectionActions() {
      return (
        this.updateView &&
        this.active_top_tab === "inventory-inspection-tab" &&
        this.inspection_subtab === "internal-inspection-tab"
      );
    },
    // Unsaved changes in the tab that is open (for the Save bar hint)
    activeTabDirty() {
      if (this.show_general_submit_button) return this.general_dirty;
      if (this.show_disclosures_submit_button) return this.tab_dirty.disclosures;
      if (this.show_purchase_submit_button) return this.tab_dirty.purchase;
      if (this.show_digital_retailing_button) return this.tab_dirty.digital_retail;
      return false;
    },
    headerTitle() {
      const inv = this.inventory || {};
      return [inv.year, inv.make, inv.model].filter((v) => v !== null && v !== undefined && String(v).trim() !== "").join(" ");
    },
    headerTrim() {
      const t = (this.inventory || {}).trim;
      return t === null || t === undefined ? "" : String(t).trim();
    },
    hasHeaderPhoto() {
      const inv = this.inventory || {};
      return Boolean(this.header_image_url || inv.image_urls || inv.image_url || inv.image);
    },
    odometerLabel() {
      const value = this.inventory.odometer;
      if (value === null || value === undefined || value === "") return "—";
      const n = Number(String(value).replace(/,/g, ""));
      const text = isNaN(n) ? String(value) : n.toLocaleString("en-US");
      return text + " " + (this.inventory.km_miles || "KM");
    },
    // Exterior colour box: colour found from a word in the name ("Pearl White" -> white).
    // White and light colours get black text; the others white text. Unknown colour: null (plain text).
    exteriorColorChip() {
      const name = String(this.inventory.exterior_color || "").toLowerCase();
      if (!name.trim()) return null;
      const colours = [
        ["charcoal", "#374151", false],
        ["navy", "#1e3a8a", false],
        ["maroon", "#7f1d1d", false],
        ["burgundy", "#7f1d1d", false],
        ["white", "#ffffff", true],
        ["black", "#111827", false],
        ["silver", "#c0c4cc", true],
        ["grey", "#6b7280", false],
        ["gray", "#6b7280", false],
        ["red", "#dc2626", false],
        ["blue", "#2563eb", false],
        ["green", "#16a34a", false],
        ["yellow", "#facc15", true],
        ["orange", "#f97316", false],
        ["brown", "#78350f", false],
        ["beige", "#e8dcc4", true],
        ["tan", "#d2b48c", true],
        ["gold", "#d4af37", true],
        ["purple", "#7c3aed", false],
        ["pink", "#ec4899", false],
        ["bronze", "#a16207", false],
      ];
      const hit = colours.find(([word]) => new RegExp("\\b" + word + "\\b").test(name));
      if (!hit) return null;
      const [, bg, light] = hit;
      return {
        background: bg,
        color: light ? "#111827" : "#ffffff",
        borderColor: light ? "#d1d5db" : bg,
      };
    },
    // Progress from the API (0-100); null until the API sends it
    // Progress ring: backend progress + progress_color, same as the listing (inventoryProgress.js)
    progressInfo() {
      return readProgress(this.inventory);
    },
    progressValue() {
      return this.progressInfo.value;
    },
    // DIS number only (header icon); "—" when unknown
    daysInStockNumber() {
      const label = this.daysInStockLabel;
      return label === "—" ? "—" : String(label).split(" ")[0];
    },
    // DIS: the API's days_in_stock; until it is sent, worked out from the stock date
    daysInStockLabel() {
      let days = this.inventory.days_in_stock;
      if (days === null || days === undefined || days === "") {
        const base = this.inventory.stock_date;
        days = base && moment(base).isValid() ? Math.max(0, moment().diff(moment(base), "days")) : null;
      }
      if (days === null || days === undefined || days === "") return "—";
      return days + (Number(days) === 1 ? " Day" : " Days");
    },
    // Carfax / Inspection: the API's URL when it sends one, otherwise the matching attachment
    carfaxUrl() {
      if (this.inventory.carfax_url) return this.inventory.carfax_url;
      return this.headerFileUrl(["carfax", "history", "vhr"]) || (INVENTORY_SAMPLE_DATA ? SAMPLE_REPORT_LINK : null);
    },
    inspectionUrl() {
      if (this.inventory.inspection_url) return this.inventory.inspection_url;
      return this.headerFileUrl(["inspection", "repair"]) || (INVENTORY_SAMPLE_DATA ? SAMPLE_REPORT_LINK : null);
    },
    // Previous / next vehicle in the order of the listing the user came from (current page)
    // Vehicle ids of the listing page the user came from (store), in its order
    listingIds() {
      const list = Array.isArray(this.getEntities) ? this.getEntities : [];
      const fromStore = list
        .map((item) => (item.inventory_id != null ? item.inventory_id : item.id))
        .filter((id) => id !== null && id !== undefined)
        .map(String);
      return fromStore;
    },
    // Position in the whole listing (all pages) and whether there is a previous / next vehicle.
    // At the end of a page the next / previous page is loaded with the same listing API (see goToSibling).
    siblingNav() {
      const ids = this.listingIds;
      const index = ids.indexOf(String(this.$route.params.id));
      if (index < 0) return null;
      const pager = this.getPager || {};
      const page = parseInt(pager.currentPage || this.getCurrentPage || 1, 10) || 1;
      const perPage = parseInt(pager.perPage || ids.length, 10) || ids.length;
      const total = pager.total != null ? parseInt(pager.total, 10) : ids.length;
      return {
        index,
        position: (page - 1) * perPage + index + 1,
        total,
        hasPrev: index > 0 || Boolean(pager.previous),
        hasNext: index < ids.length - 1 || Boolean(pager.next),
      };
    },
    getLeadCount() {
      const parsed = parseInt(this.lead_count, 10);
      return Number.isNaN(parsed) ? 0 : parsed;
    },
    headerThumbnailUrl() {
      if (this.header_image_url) {
        return this.header_image_url;
      }
      const rawUrls = this.inventory.image_urls || this.inventory.image_url || this.inventory.image || "";
      if (rawUrls) {
        const parts = String(rawUrls).includes(";")
          ? String(rawUrls).split(";")
          : String(rawUrls).split(",");
        const cleanParts = parts.map((p) => p.trim()).filter(Boolean);
        const selected = cleanParts[0];
        if (selected) {
          const cdn = window.global && window.global.cdn ? window.global.cdn : "";
          return this.$helpers.parseAbsoluteOrRelativeUrl(cdn, selected);
        }
      }
      return this.placeholder_image || "/media/logo/placeholder.png";
    },
    showVDPUrl() {
      return (
        this.inventory.status === "Instock" && this.inventory.page_url !== ""
      );
    },
    updateView() {
      return this.$route.params.id && this.$route.name == "inventory-update";
    },
    viewKey() {
      return this.$route.params.id && this.$route.name == "inventory-update"
        ? "inventory-update"
        : "inventory-create";
    },
    timeZoneName() {
      return this.user_metadata && this.user_metadata.hasOwnProperty("timezone")
        ? this.user_metadata.timezone
        : "Canada/Eastern";
    },
    isAuthorized() {
      return this.$helpers.isAuthorized(this.app_metadata.role);
    },
    activeSectionTitle() {
      if (this.show_disclosures_submit_button) return "Disclosures";
      if (this.show_purchase_submit_button) return "Purchase Details";
      if (this.show_digital_retailing_button) return "e-Quote";
      return "General Information";
    },
  },
  methods: {
    // The list highlights this vehicle's row when the user comes back to it
    rememberViewedVehicle(id) {
      try {
        sessionStorage.setItem("zd_inventory_last_viewed", String(id));
      } catch (e) {}
    },
    // TEMPORARY: the sample Carfax / Inspection link (INVENTORY_SAMPLE_DATA) opens nothing
    onSampleReportLink(event) {
      if (event.currentTarget.getAttribute("href") === SAMPLE_REPORT_LINK) event.preventDefault();
    },
    headerFileUrl(words) {
      const file = (this.header_files || []).find((f) => {
        const name = String((f && f.header) || "").toLowerCase();
        return f && f.file_url && words.some((w) => name.includes(w));
      });
      if (!file) return "";
      const cdn = window.global && window.global.cdn ? window.global.cdn : "";
      return this.$helpers.parseAbsoluteOrRelativeUrl(cdn, file.file_url);
    },
    getHeaderFiles() {
      if (!this.updateView) return;
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/inventory/file/${this.$route.params.id}`,
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
      })
        .then(({ data }) => {
          this.header_files = data && Array.isArray(data.files) ? data.files : [];
        })
        .catch(() => {});
    },
    copyHeaderValue(text) {
      if (text) this.$helpers.doCopy(this, text);
    },
    // Opens the previous / next vehicle; asks first when General has unsaved changes
    // Previous (-1) / next (1) vehicle in the listing order; asks first when General has unsaved changes
    goToSibling(step) {
      const nav = this.siblingNav;
      if (!nav || this.navLoading) return;
      const go = () => this.openSibling(step);
      if (!this.general_dirty) {
        go();
        return;
      }
      this.$refs.confirmDialog
        .open({
          title: "Are you sure?",
          message: "You have unsaved changes on this vehicle. Do you really want to leave without saving?",
          confirmText: "Leave",
          cancelText: "Stay",
          variant: "primary",
          icon: "bx-error-circle",
        })
        .then((ok) => {
          if (ok) go();
        });
    },
    // Page opened without the listing in the store (refresh, direct link, new tab): load the listing with the
    // same API the list page uses and find this vehicle, so previous / next work. Checks up to 5 pages.
    loadListingForNav() {
      if (this.siblingNav) return;
      const id = String(this.$route.params.id);
      const headers = { Authorization: "Bearer " + window.$cookies.get("_token") };
      const fixUrl = (u) => (u == null ? null : "/api" + u.split("api")[1]);
      const fetchPage = (url, left) => {
        if (!url || left <= 0) return Promise.resolve();
        return axios({ method: "get", headers, url }).then((response) => {
          const data = response.data || {};
          const list = Array.isArray(data.inventory) ? data.inventory : [];
          const found = list.some((item) => String(item.inventory_id != null ? item.inventory_id : item.id) === id);
          const pager = data.pager ? { ...data.pager } : null;
          if (pager) {
            pager.next = fixUrl(pager.next);
            pager.previous = fixUrl(pager.previous);
          }
          if (found) {
            // The user may have moved on to another vehicle meanwhile
            if (String(this.$route.params.id) !== id) return;
            this.commitViewEntities(list);
            this.commitRequestUrl(url);
            if (pager) {
              this.commitViewPager(pager);
              this.commitCurrentPage(parseInt(pager.currentPage, 10));
              this.commitEntitiesCount(parseInt(pager.perPage, 10));
            }
            return;
          }
          return fetchPage(pager && pager.next, left - 1);
        });
      };
      this.navLoading = true;
      fetchPage(this.getRequestUrl || window.location.origin + "/api/business/user/inventory", 5)
        .catch((err) => {
          console.error("Load listing for previous / next error:", err);
        })
        .finally(() => {
          this.navLoading = false;
        });
    },
    fireInspectionEvent(name) {
      Event.fire(name, null);
    },
    openSibling(step) {
      const nav = this.siblingNav;
      if (!nav) return;
      const ids = this.listingIds;
      const target = ids[nav.index + step];
      if (target) {
        this.$router.push({ name: "inventory-update", params: { id: target } });
        return;
      }
      // End of this page: load the next / previous page with the same listing API, then open its first / last vehicle
      const pager = this.getPager || {};
      const pageUrl = step > 0 ? pager.next : pager.previous;
      if (!pageUrl) return;
      this.navLoading = true;
      axios({
        method: "get",
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        url: pageUrl,
      })
        .then((response) => {
          const list = response.data && Array.isArray(response.data.inventory) ? response.data.inventory : [];
          this.commitViewEntities(list);
          this.commitRequestUrl(pageUrl);
          const newPager = response.data.pager;
          if (newPager) {
            newPager.next = newPager.next == null ? null : "/api" + newPager.next.split("api")[1];
            newPager.previous = newPager.previous == null ? null : "/api" + newPager.previous.split("api")[1];
            this.commitViewPager(newPager);
            this.commitCurrentPage(parseInt(newPager.currentPage, 10));
            this.commitEntitiesCount(parseInt(newPager.perPage, 10));
          }
          const item = step > 0 ? list[0] : list[list.length - 1];
          const id = item ? (item.inventory_id != null ? item.inventory_id : item.id) : null;
          if (id != null) this.$router.push({ name: "inventory-update", params: { id: String(id) } });
        })
        .catch((err) => {
          console.error("Load next / previous page error:", err);
        })
        .finally(() => {
          this.navLoading = false;
        });
    },
    ...mapActions("inventoryView", [
      "commitOnlyEntities",
      "commitCurrentEntity",
      "commitLoadState",
      "commitViewEntities",
      "commitViewPager",
      "commitCurrentPage",
      "commitRequestUrl",
      "commitEntitiesCount",
    ]),
    ...mapActions("users", ["getAllUsers"]),
    ...mapActions("leadResponseView", {
      leadCommitSearchState: "commitSearchState",
      leadCommitSearchString: "commitSearchString",
      leadCommitLoadState: "commitLoadState",
    }),
    onHeaderImageError(e) {
      if (e && e.target && !e.target.dataset.fallbackApplied) {
        e.target.dataset.fallbackApplied = "1";
        e.target.src = this.placeholder_image || "/media/logo/placeholder.png";
      }
    },
    prefillHeaderFromStore() {
      if (!this.updateView || !Array.isArray(this.getEntities)) return;
      const match = this.getEntities.find(
        (item) => String(item.id) === String(this.$route.params.id)
      );
      if (match) {
        this.inventory = {
          year: match.year || "",
          make: match.make || "",
          model: match.model || "",
          trim: match.trim || "",
          stock_no: match.stock_no || "",
          vin: match.vin || "",
          page_url: match.page_url || "",
          status: match.status || "",
          sub_status: match.sub_status || "",
          image_urls: match.image_urls || "",
          odometer: match.odometer,
          km_miles: match.km_miles,
          exterior_color: match.exterior_color || "",
          stock_date: match.stock_date,
          days_in_stock: match.days_in_stock,
          progress: match.progress,
          carfax_url: match.carfax_url,
          inspection_url: match.inspection_url,
        };
        if (match.created_at) {
          this.created_at = this.$helpers.changeUTCtoLocalDate(
            match.created_at,
            "MM/DD/YYYY hh:mm A",
            this.timeZoneName
          );
        }
        if (match.updated_at) {
          this.updated_at = this.$helpers.changeUTCtoLocalDate(
            match.updated_at,
            "MM/DD/YYYY hh:mm A",
            this.timeZoneName
          );
        }
      }
    },
    async getHeaderImage() {
      if (!this.updateView) return;
      try {
        const { data } = await axios({
          method: "get",
          url: `${window.location.origin}/api/business/inventory/image/${this.$route.params.id}`,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        });
        const list = Array.isArray(data && data.gallery) ? data.gallery : [];
        const first = list.find((img) => String(img.active) !== "0") || list[0];
        if (first && first.image_url) {
          const cdn = window.global && window.global.cdn ? window.global.cdn : "";
          this.header_image_url =
            this.$helpers.parseAbsoluteOrRelativeUrl(cdn, first.image_url) + "?width=200";
        } else {
          this.header_image_url = "";
        }
      } catch (e) {
        this.header_image_url = "";
      }
    },
    async getPlaceholderImage() {
      try {
        const { data } = await axios({
          method: "get",
          url: `${window.location.origin}/api/business/image/placeholder`,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        });
        if (data && data.image_url) {
          const cdn = window.global && window.global.cdn ? window.global.cdn : "";
          this.placeholder_image = this.$helpers.parseAbsoluteOrRelativeUrl(cdn, data.image_url);
        }
      } catch (e) {}
    },
    async searchLeadResponseByStockNumber() {
      this.leadCommitSearchState(true);
      this.leadCommitSearchString(this.inventory.stock_no);
      this.leadCommitLoadState(false);
      this.$router.push({ name: "lead-responses" });
    },
    async disclosureStatementWarning(slug) {
      const vm = this;
      await this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Back",
        confirmButtonText: "I Understand",
        toast: false,
        position: "center",
        text:
          "Before signing the document, please recheck the data. Wrong or missing information may have legal implications.",
      }).then((result) => {
        console.log(result);
        if (result.isDismissed) {
        } else if (result.isConfirmed) {
          vm.downloadPDF(slug);
        }
      });
    },
    async downloadPDF(bill_type) {
      if (this.$route.params.id && this.$route.name == "inventory-update") {
        const vm = this;
        await axios({
          method: "get",
          responseType: "blob",
          url:
            window.location.origin +
            `/api/business/inventory/pdf/${bill_type}/generate/${this.$route.params.id}`,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        })
          .then((response) => {
            const file = new Blob([response.data], { type: "application/pdf" }); //Build a URL from the file
            const fileURL = URL.createObjectURL(file); //Open the URL on new Window
            window.open(fileURL);
          })
          .catch(({ response }) => {
            console.log(response);
          });
      }
    },
    async downloadInventoryRecap() {
      const vm = this;
      await axios({
        method: "get",
        responseType: "blob",
        url:
          window.location.origin +
          `/api/business/inventory/print/inventory-recap/${this.$route.params.id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then((response) => {
          const file = new Blob([response.data], { type: "application/pdf" }); //Build a URL from the file
          const fileURL = URL.createObjectURL(file); //Open the URL on new Window
          window.open(fileURL);
        })
        .catch(({ response }) => {
          console.log(response);
        });
    },
    async zipWebsiteImages() {
      if (this.$route.params.id && this.$route.name == "inventory-update") {
        const toast = new Toast(`Downloading images...`);
        toast.fire();

        const vm = this;
        await axios({
          method: "get",
          responseType: "blob",
          url:
            window.location.origin +
            `/api/business/inventory/image/zip/${this.$route.params.id}`,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        })
          .then((response) => {
            const file = new Blob([response.data]); //Build a URL from the file
            const fileURL = URL.createObjectURL(file); //Open the URL on new Window

            // Create a link to download it
            var pom = document.createElement("a");
            pom.href = fileURL;
            pom.setAttribute(
              "download",
              `${this.inventory.year}-${this.inventory.make}-${this.inventory.model}-${this.$route.params.id}.zip`,
            );
            pom.click();

            toast.success(`Images downloaded successfully.`);
            toast.close();
          })
          .catch((error) => {
            toast.fail(
              `Either there was error in fetching the images or per day limit has been exceeded.`,
            );
            toast.close();
          });
      }
    },
    windowSticker() {
      if (this.$route.params.id && this.$route.name == "inventory-update") {
        const vm = this;
        axios({
          method: "get",
          responseType: "blob",
          url: `${window.location.origin}/api/business/inventory/sticker/v2/${this.$route.params.id}`,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        })
          .then((response) => {
            const file = new Blob([response.data], { type: "application/pdf" });
            const fileURL = URL.createObjectURL(file);
            window.open(fileURL);
          })
          .catch((response) => {
            let error =
              "There were some errors in retrieving the window sticker";
            console.log(error);
          });
      }
    },
    async getGlobalConfigurations() {
      let request_url =
        window.location.origin + "/api/business/configurations/active/global";
      await axios({
        method: "get",
        url: request_url,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          for (const key in data) {
            if (data.hasOwnProperty(key)) {
              const element = data[key];
              if (element.key == "enable_buyers_guide") {
                this.enable_buyers_guide = element.value;
              }
            }
          }
        })
        .catch(() => {});
    },
    async leadResponseCount(stock_no) {
      let request_url = `${window.location.origin}/api/business/leads/responses/filters?zm_stock_no[]=${stock_no}`;
      await axios({
        method: "get",
        url: request_url,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          console.log(data);
          if (data.hasOwnProperty("stock_no")) {
            let element = data["stock_no"];
            if (element.hasOwnProperty("0")) {
              this.lead_count = element["0"].count;
            }
          }
        })
        .catch(() => {});
    },
    createEvent() {
      this.submit_button = false;
      Event.fire("save_inventory", null);
    },
    createPurchaseEvent() {
      this.submit_button = false;
      Event.fire("save_inventory_purchase", null);
    },
    createDisclosureEvent() {
      this.submit_button = false;
      Event.fire("save_inventory_disclosures", null);
    },
    createDigitalRetailEvent() {
      this.submit_button = false;
      Event.fire("save_inventory_digital_retailing", null);
    },
    async unifiedDisclosureStatementWarning() {
      const vm = this;
      await this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Back",
        confirmButtonText: "I Understand",
        toast: false,
        position: "center",
        text:
          "Before signing the document, please recheck the data. Wrong or missing information may have legal implications.",
      }).then((result) => {
        console.log(result);
        if (result.isDismissed) {
        } else if (result.isConfirmed) {
          for (let single_pdf of this.inventory_print_pdfs) {
            switch (single_pdf) {
              case "window-sticker":
                vm.windowSticker();
                break;
              case "inventory-recap":
                vm.downloadInventoryRecap();
                break;

              case "download-images":
                vm.zipWebsiteImages();
                break;

              default:
                vm.downloadPDF(single_pdf);
                break;
            }
          }
        }
      });

      vm.inventory_print_pdfs = [];
    },
  },
  beforeMount() {
    // Registered before the child tabs mount: the Inspection tab tells which inspection tab is open when it mounts
    Event.listen("inspection_subtab", (id) => {
      this.inspection_subtab = id || "";
    });
  },
  async created() {
    moment.tz.setDefault(this.timeZoneName);

    await this.getGlobalConfigurations();
  },
  mounted() {
    const vm = this;
    if (vm.$route.params.id && vm.$route.name == "inventory-update") {
      vm.rememberViewedVehicle(vm.$route.params.id);
    }
    // Which section tab is open
    jQuery(vm.$el)
      .find('.inventory-top-tabs a[data-toggle="tab"]')
      .on("shown.bs.tab", (e) => {
        vm.active_top_tab = e.target.id;
        // Small screens: the tab row scrolls sideways, keep the open tab in view
        e.target.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
    Event.listen("inventory_tab_dirty", (data) => {
      if (data && Object.prototype.hasOwnProperty.call(vm.tab_dirty, data.tab)) {
        vm.tab_dirty[data.tab] = Boolean(data.dirty);
      }
    });
    Event.listen("inventory_general_dirty", (dirty) => {
      vm.general_dirty = Boolean(dirty);
    });
    Event.listen("save_complete", (data) => {
      vm.$data.submit_button = true;
      vm.getHeaderImage();

      if (data.hasOwnProperty("success")) {
        if (data.success == "Inventory has been created.") {
          this.commitOnlyEntities();
          vm.$router.push({
            name: "inventory-update",
            params: { id: data.inventory_id },
          });
        } else {
          this.commitOnlyEntities();
        }
      }
    });

    Event.listen("deal_count", (data) => {
      vm.$data.deal_count = data;
    });

    Event.listen("change_inventory_selling_price", (data) => {
      this.selling_price = data;
    });

    // General sends the header values; keep the ones it does not send (e.g. after a save)
    Event.listen("change_inventory", (data) => {
      const next = { ...this.inventory };
      Object.keys(data || {}).forEach((key) => {
        if (data[key] !== undefined) next[key] = data[key];
      });
      this.inventory = next;
    });

    Event.listen("get_inventory_datetime", (data) => {
      this.created_at = data.created_at;
      this.updated_at = data.updated_at;
    });

    Event.listen("change_inventory_purchase", (data) => {
      this.purchase = data;
    });

    if (this.$route.params.id && this.$route.name == "inventory-update") {
      this.prefillHeaderFromStore();
      this.commitCurrentEntity(this.$route.params.id);
      this.getHeaderImage();
      this.getHeaderFiles();
      this.loadListingForNav();
    }

    this.getPlaceholderImage();
    this.getAllUsers();
  },
  beforeUnmount() {
    Event.vue.$off("save_inventory", null);
    Event.vue.$off("inventory_general_dirty", null);
    Event.vue.$off("inventory_tab_dirty", null);
    Event.vue.$off("inspection_subtab", null);
    jQuery(this.$el).find('.inventory-top-tabs a[data-toggle="tab"]').off("shown.bs.tab");
    Event.vue.$off("save_inventory_purchase", null);
    Event.vue.$off("save_inventory_disclosures", null);
    Event.vue.$off("save_inventory_digital_retailing", null);
  },
};
</script>
<style lang="scss">
ul.nav.nav-tabs {
  border-bottom: 1px solid #dfe3e7;
}

.inventory-manage-page-header {
  background: #ffffff !important;
  border-bottom: 1px solid #f1f5f9 !important;
  /* compact header (less scrolling) */
  padding: 0.6rem 1.75rem !important;
  margin-bottom: 0 !important;
  box-shadow: none !important;

  .btn-back-nav.btn-back-nav--icon {
    width: 36px;
    height: 36px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    color: #475569;
    background: #ffffff;
    flex-shrink: 0;

    &:hover {
      background: #f8fafc;
      border-color: #cbd5e1;
      color: #0f172a;
    }
  }

  .inventory-header-thumb {
    width: 58px;
    height: 42px;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    flex-shrink: 0;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  }

  .zd-skeleton {
    display: inline-block;
    border-radius: 6px;
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
    background-size: 200% 100%;
    animation: zd-shimmer 1.4s ease-in-out infinite;
  }
  .zd-zh__btn--loading {
    color: transparent !important; border-color: transparent !important; box-shadow: none !important; pointer-events: none;
    background: linear-gradient(90deg, #eef2f7 25%, #e2e8f0 37%, #eef2f7 63%) !important;
    background-size: 400% 100% !important; animation: zd-shimmer 1.4s ease-in-out infinite;
  }
  .zd-skeleton--title { width: 200px; height: 24px; }
  .zd-skeleton--badge { width: 72px; height: 22px; }
  .zd-zh__status .zd-skeleton--badge { width: 150px; height: 24px; }
  .zd-skeleton--vin { width: 130px; height: 16px; }
  /* same size as the info box (days, front line, leads, Carfax, inspection) */
  .zd-skeleton--meta { width: min(374px, calc(100vw - 60px)); height: 70px; border-radius: 0; display: block; }
  .zd-skeleton--dates { width: 260px; height: 11px; display: block; }

  .inventory-header-actions {
    gap: 8px;

    .zd-header-btn {
      height: 36px;
      padding: 0 14px;
      border-radius: 8px;
      font-size: 14.13px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      white-space: nowrap;
      margin: 0 !important;
    }
  }
}

.inventory-manage-root .btn,
.inventory-manage-root .dc-btn,
.inventory-manage-root .mg-btn,
.inventory-manage-root .zd-header-btn,
.inventory-manage-root .btn-back-nav.btn-back-nav--icon {
  border-radius: 0.267rem !important;
}

/* skeleton shown on every tab until the vehicle loads */
.zd-tab-skel {
  position: absolute; inset: 0; z-index: 20; background: #f5f7fb; padding: 16px; display: flex; flex-direction: column; gap: 16px; overflow: hidden;
}
.zd-tab-skel__card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px; display: flex; flex-direction: column; gap: 16px; }
.zd-tab-skel__row { display: flex; align-items: center; gap: 16px; }
.zd-tab-skel .zd-skeleton { display: inline-block; border-radius: 6px; background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%); background-size: 200% 100%; animation: zd-shimmer 1.4s ease-in-out infinite; }
.inventory-manage-root .tab-content > .tab-pane#general-block-list.active ~ .zd-tab-skel { display: none; }
.inventory-manage-root .inventory-manage-main > .tab-content { position: relative; }

@keyframes zd-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.inventory-manage-root.is-manage-mode,
.inventory-manage-root.is-manage-mode .app-content.content.inventory-manage-shell,
.inventory-manage-root.is-manage-mode .inventory-manage-scroll,
.inventory-manage-root.is-manage-mode .inventory-manage-content-body {
  background-color: #f5f7fb !important;
}

.inventory-manage-workspace {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  padding: 18px 24px 32px;
  background-color: #f5f7fb;

  &.is-create-mode {
    display: block;
    padding: 16px 24px 32px;
  }

  .inventory-side-nav {
    width: 224px;
    flex: 0 0 224px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 12px 8px;
    position: sticky;
    top: 76px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);

    &__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4px 12px 10px;
      margin-bottom: 6px;
      border-bottom: 1px solid #f1f5f9;
      font-size: 13.12px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #64748b;

      i {
        font-size: 17.16px;
        color: #94a3b8;
      }
    }

    .inventory-side-tabs {
      gap: 2px;

      .nav-item {
        width: 100%;
      }

      .nav-link {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 12px;
        border-radius: 8px;
        font-size: 14.635px;
        font-weight: 500;
        color: #475569;
        transition: background-color 0.15s ease, color 0.15s ease;
        border: none;
        background: transparent;

        i {
          font-size: 18.17px;
          color: #94a3b8;
          flex-shrink: 0;
          transition: color 0.15s ease;
        }

        &:hover {
          background: #f8fafc;
          color: #0f172a;

          i {
            color: #475569;
          }
        }

        &.active {
          background: #eff6ff;
          color: #2563eb;
          font-weight: 600;

          i {
            color: #2563eb;
          }
        }
      }
    }
  }

  .inventory-manage-main {
    flex: 1 1 auto;
    min-width: 0;
  }

  .inventory-tab-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    /* slim bar: section title + Save */
    padding: 5px 16px;
    margin-bottom: 10px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);

    &__title {
      font-size: 15.645px;
      font-weight: 600;
      color: #0f172a;
    }

    &__actions {
      display: inline-flex;
      align-items: center;
      gap: 8px;

      .zd-header-btn {
        height: 32px;
        padding: 0 14px;
        border-radius: 8px;
        font-size: 14.13px;
        font-weight: 500;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
    }
  }
}

/* Laptop and tablet (768px+, also a small browser window or 125% zoom with DevTools open):
   page height fixed, header + tabs stay at the top, only the section below scrolls */
@media (min-width: 768px) {
  .inventory-manage-root.is-manage-mode {
    .app-content.content.inventory-manage-shell {
      height: 100vh !important;
      overflow: hidden !important;
      display: flex;
      flex-direction: column;
      /* Exactly below the 45px top bar (+1px border), no extra gap */
      padding-top: 46px !important;
      padding-bottom: 0 !important;
    }

    .inventory-manage-shell__inner {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-height: 0;
      overflow: hidden;
    }

    .inventory-manage-page-header {
      flex: 0 0 auto;
    }

    .inventory-manage-content-body {
      flex: 1 1 auto;
      min-height: 0;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      margin-bottom: 0 !important;
    }

    .inventory-manage-workspace {
      flex: 1 1 auto;
      min-height: 0;
      height: 100%;
      overflow: hidden;
      align-items: stretch;
      gap: 0;
      padding: 0;
      background: #f5f7fb;

      &.is-create-mode {
        display: flex;
        padding: 16px 24px 0;
      }
    }

    .inventory-side-nav {
      position: static;
      align-self: stretch;
      width: 224px;
      flex: 0 0 224px;
      height: 100%;
      max-height: 100%;
      overflow-y: auto;
      background: #ffffff;
      border: none;
      border-right: 1px solid #e2e8f0;
      border-radius: 0;
      box-shadow: none;
      padding: 16px 10px;
    }

    .inventory-manage-main {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 0;
      overflow: hidden;
      padding: 16px 24px 0;
    }

    .inventory-manage-workspace.is-create-mode .inventory-manage-main {
      padding: 0;
    }

    .inventory-tab-toolbar {
      flex: 0 0 auto;
      margin-bottom: 14px;
    }

    .inventory-manage-main > .tab-content {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      padding-bottom: 48px;
      padding-right: 0;

      #general-block-list {
        max-width: none !important;
        margin: 0 !important;
        padding: 0 0 2rem !important;
      }

      .at-page,
      .dl-page,
      .eq-page,
      .dvi-page,
      .dc-page,
      .ex-page,
      .mg-page,
      .ins-page,
      .nt-page,
      .pu-page,
      .tl-page,
      .wi-page {
        padding-top: 0 !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
      }

      .nt-page {
        background: transparent !important;
        padding-bottom: 1.5rem !important;
        min-height: 0 !important;
      }

      .m-width-s {
        max-width: none !important;
      }
    }
  }
}

/* ---------- Section tabs: one row below the vehicle header (General, Disclosures, Media ...) ---------- */
/* No line between the header and the tabs: they read as one block */
.inventory-manage-page-header:has(+ .inventory-top-tabs) {
  border-bottom: 0 !important;
  padding-bottom: 2px !important;
}

.inventory-top-tabs {
  flex: 0 0 auto;
  position: relative;
  z-index: 6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  /* Lined up with the header */
  padding: 0 16px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;

  .inventory-top-tabs__list {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-wrap: nowrap;
    gap: 4px;
    margin: 0;
    padding: 0;
    border: 0;
    overflow-x: auto;
    scrollbar-width: thin;

    &::-webkit-scrollbar {
      height: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 2px;
    }
  }

  .inventory-top-tabs__right {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
  }

  .inventory-top-tabs__website {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 8px;
    font-size: 14.635px;
    font-weight: 500;
    color: #334155;
    text-decoration: none;
    white-space: nowrap;

    > i.bx-globe {
      font-size: 18.17px;
      color: #2563eb;
    }

    .inventory-top-tabs__ext {
      font-size: 15.14px;
      color: #64748b;
    }

    &:hover:not(.is-none) {
      color: #2563eb;
      text-decoration: none;

      .inventory-top-tabs__ext {
        color: #2563eb;
      }
    }

    &.is-none {
      color: #94a3b8;
      cursor: default;

      > i.bx-globe {
        color: #cbd5e1;
      }
    }
  }

  .nav-item {
    flex: 0 0 auto;
  }

  .nav-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px 10px;
    border: 0;
    border-bottom: 2px solid transparent;
    border-radius: 0;
    background: transparent;
    /* Dark enough to read easily; the active tab stays blue */
    color: #334155 !important;
    font-size: 15.14px;
    font-weight: 500;
    white-space: nowrap;
    transition: color 0.15s ease, border-color 0.15s ease;

    i {
      font-size: 18.17px;
      color: #475569;
      transition: color 0.15s ease;
    }

    /* Count (e.g. Deals): light blue box, dark blue number */
    .badge {
      margin-left: 2px;
      padding: 2px 7px;
      font-size: 13.12px;
      font-weight: 600;
      background: #dbeafe !important;
      color: #1d4ed8 !important;
    }

    &:hover {
      color: #0f172a !important;
      border-bottom-color: #cbd5e1;

      i {
        color: #0f172a;
      }
    }

    &.active {
      color: #2563eb !important;
      font-weight: 600;
      border-bottom-color: #2563eb;
      background: transparent;

      i {
        color: #2563eb;
      }
    }
  }
}

/* Desktop: tabs and the vehicle header stay fixed at the top; only the section below them scrolls.
   The section's title + Save bar sticks to the top of that scroll area so Save is always reachable. */
@media (min-width: 768px) {
  .inventory-manage-root.is-manage-mode {
    .inventory-manage-scroll {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-height: 0;
    }

    .inventory-manage-scroll.is-scroll {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: #f5f7fb;

      /* Vehicle header and the tabs below it: fixed, do not scroll */
      > .inventory-manage-page-header,
      > .inventory-top-tabs {
        flex: 0 0 auto;
      }

      /* Only the section content scrolls */
      > .inventory-manage-content-body {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-height: 0;
        height: auto;
        overflow-y: auto;
        overflow-x: hidden;
      }

      /* At least as tall as the scroll area, so the Save bar sits at the bottom even when the tab is short */
      .inventory-manage-workspace,
      .inventory-manage-main {
        display: flex;
        flex-direction: column;
        flex: 1 0 auto;
        height: auto;
        min-height: 0;
        overflow: visible;
      }

      .inventory-manage-main > .tab-content {
        flex: 0 0 auto;
      }

      /* Short tab: pushed to the bottom; long tab: sticks to the bottom while scrolling */
      .inventory-save-bar {
        margin-top: auto;
      }

      /* Less grey space around the title + Save bar */
      /* Less grey space at the sides of the cards (sidebar is narrower now) */
      .inventory-manage-main {
        padding: 8px 12px 0;
      }

      /* Section title + Save: full-width bar right under the tabs (edge to edge, no card look),
         text lined up with the tabs and Save lined up with the header buttons */
      .inventory-tab-toolbar {
        position: sticky;
        top: 0;
        z-index: 5;
        margin: -8px -24px 10px;
        padding: 6px 1.75rem;
        border: 0;
        border-bottom: 1px solid #e2e8f0;
        border-radius: 0;
        box-shadow: none;
      }

      .inventory-manage-main > .tab-content {
        overflow: visible;
        padding-bottom: 48px;
      }
    }
  }
}

/* Laptop screens: tabs a little closer together so all of them fit in one row */
@media (min-width: 992px) and (max-width: 1660px) {
  .inventory-top-tabs {
    .inventory-top-tabs__list {
      gap: 0;
    }

    .nav-link {
      gap: 6px;
      padding-left: 8px;
      padding-right: 8px;
    }
  }
}

@media (max-width: 991.98px) {
  .inventory-top-tabs {
    padding: 0 1rem;
  }

  .inventory-manage-workspace {
    flex-direction: column;
    padding: 12px 16px 24px;
    gap: 14px;

    .inventory-side-nav {
      width: 100%;
      flex: none;
      position: static;
      padding: 8px;

      &__header {
        display: none;
      }

      .inventory-side-tabs {
        flex-direction: row !important;
        flex-wrap: nowrap;
        overflow-x: auto;
        gap: 6px;

        .nav-item {
          width: auto;
          flex: 0 0 auto;
        }

        .nav-link {
          white-space: nowrap;
          padding: 8px 12px;
        }
      }
    }

    .inventory-manage-main {
      width: 100%;
    }
  }
}

/* ==========================================================================
   Record header: old header size and density + one row of info chips.
   Line 1: back · photo · Year Make Model Trim · #Stock (copy) · (VIN) (copy) | View on Website, Print, Create Deal, ‹ ›
   Line 2: Odometer · Exterior Colour · Created · Updated (13px, muted)
   Line 3: Progress · Leads · DIS · Carfax · Inspection chips
   Sizes in px so the base font size does not change them.
   ========================================================================== */
.inventory-manage-page-header.zd-vh {
  display: grid !important;
  grid-template-columns: auto auto minmax(0, 1fr) auto;
  grid-template-areas:
    "back thumb line1 actions"
    "back thumb line2 actions"
    "back thumb dates .";
  /* Each line only as tall as its text; the buttons (top right) do not make line 1 taller */
  grid-template-rows: minmax(28px, auto) minmax(22px, auto) minmax(18px, auto);
  align-items: center;
  column-gap: 10px;
  row-gap: 0;
  padding: 8px 16px 8px !important;
}

/* Lines and icons are placed straight in the header grid */
.zd-vh__main {
  display: contents !important;
}

.zd-vh__line1 {
  grid-area: line1;
  min-width: 0;
}

.zd-vh__line2 {
  grid-area: line2;
  min-width: 0;
}

/* Line 3: Created · Updated (small, muted) */
.zd-vh__dates {
  grid-area: dates;
  justify-self: start;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  font-size: 13.625px;
  line-height: 1.4;
  color: #64748b;
  text-align: left;

  > span + span::before {
    content: "·";
    margin: 0 8px;
    color: #94a3b8;
  }
}

/* Small icons in line 2 */
.zd-vh__icon-wrap {
  display: inline-flex;
}

/* Progress ring: same as the listing, 38px like the website icon button */
.zd-vh__pring {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  cursor: default;

  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  .ring-track {
    fill: none;
    stroke: #e5e7eb;
    stroke-width: 5;
  }

  .ring-value {
    fill: none;
    stroke: #2563eb;
    stroke-width: 5;
    stroke-linecap: round;
  }

  .ring-label {
    position: relative;
    font-size: 12.11px;
    font-weight: 700;
    color: #0f172a;
  }

  &.is-empty .ring-label {
    color: #94a3b8;
  }
}

.zd-vh__back {
  grid-area: back;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* Small box, icon at its left edge; centred on the photo */
  align-self: start;
  justify-content: flex-start;
  width: 24px;
  height: 24px;
  margin-top: 15px;
  border-radius: 6px;
  color: #374151;
  text-decoration: none;

  svg {
    display: block;
    flex-shrink: 0;
  }

  &:hover {
    color: #0f172a;
  }
}

.zd-vh__thumb {
  grid-area: thumb;
  /* Starts with the title (line 1), not centred on the three lines */
  align-self: start;
  width: 72px;
  height: 54px;
  border-radius: 8px;
  overflow: hidden;
  background: #f1f5f9;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.zd-vh__main {
  grid-area: main;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  /* Same height while loading and with data (line 1 + gap + line 2) */
  min-height: 60px;
}

/* Line 2: details on the left, DIS / Carfax / Inspection icons on the right */
.zd-vh__line2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 16px;
  min-height: 22px;
}

.zd-vh__icons {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.zd-vh__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 24px;
  height: 24px;
  padding: 0 4px;
  border-radius: 6px;
  font-size: 14.13px;
  font-weight: 700;
  color: #0f172a;
  text-decoration: none;
  cursor: default;

  i {
    font-size: 17.16px;
    color: #64748b;
  }

  &[href] {
    cursor: pointer;

    &:hover {
      background: #f1f5f9;
    }
  }

  &--insp i {
    color: #16a34a;
  }

  /* No report: grey */
  &.is-none {
    i {
      color: #cbd5e1;
    }

    .zd-vh__cfx {
      background: #cbd5e1;
    }
  }
}

.zd-vh__progress {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 14.13px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  cursor: default;
}

.zd-vh__line1 {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  min-height: 28px;
}

.zd-vh__title {
  margin: 0;
  font-size: 22.21px;
  font-weight: 700;
  line-height: 1.25;
  color: #0f172a;
  word-break: break-word;
}

.zd-vh__id {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

/* Stock #: bold dark text in a grey box (as before) */
.zd-vh__stock {
  font-size: 14.635px;
  font-weight: 700 !important;
  letter-spacing: 0.2px;
  padding: 5px 12px;
  border-radius: 6px;
  background: #e5e9ef !important;
  color: #334155 !important;
}

.zd-vh__vin {
  font-size: 14.13px;
  color: #64748b;
  word-break: break-all;
}

.zd-vh__copy {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;

  i {
    font-size: 15.14px;
  }

  &:hover {
    background: #eef2ff;
    color: #2563eb;
  }
}

/* Line 2: one muted line, items separated by " · " (wraps on narrow screens) */
.zd-vh__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  font-size: 14.13px;
  line-height: 1.4;
  color: #64748b;

  > span + span::before {
    content: "·";
    margin: 0 8px;
    color: #94a3b8;
  }
}

/* Line 3: info chips */
.zd-vh__chips {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.zd-vh__chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  background: #ffffff;
  font-size: 13.12px;
  line-height: 1;
  color: #475569;
  white-space: nowrap;
  text-decoration: none;
  cursor: default;

  i {
    font-size: 15.14px;
    color: #64748b;
  }

  strong {
    font-weight: 700;
    color: #0f172a;
  }

  &[href],
  &:is(button) {
    cursor: pointer;

    &:hover {
      border-color: #cbd5e1;
      background: #f8fafc;
      color: #475569;
    }
  }

  &--primary {
    border-color: #bfdbfe;
    background: #eff6ff;
    color: #2563eb;

    i,
    strong {
      color: #2563eb;
    }

    &:hover {
      background: #dbeafe !important;
      color: #2563eb !important;
    }
  }

  /* No report attached */
  &.is-none {
    border-style: dashed;
    color: #64748b;

    .zd-vh__cfx {
      background: #94a3b8;
    }
  }
}

.zd-vh__cfx {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 4px;
  background: #0f766e;
  color: #ffffff;
  font-size: 11.1px;
  font-weight: 800;
}

/* Progress ring (same look as the listing); --p = 0..100 */
.zd-vh__ring {
  --p: 0;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: conic-gradient(#2563eb calc(var(--p) * 1%), #e2e8f0 0);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px));

  &.is-empty {
    background: #e2e8f0;
  }
}

/* Right side: same row as line 1 */
.zd-vh__actions {
  grid-area: actions;
  align-self: start;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.zd-vh__icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #2563eb;
  border-radius: 6px;
  color: #2563eb;
  background: #ffffff;
  text-decoration: none;

  i {
    font-size: 18.17px;
  }

  &:hover {
    background: #eff6ff;
    color: #1d4ed8;
  }
}

.zd-vh__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 6px;
  border: 1px solid transparent;
  font-size: 15.14px;
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;

  i {
    font-size: 17.16px;
  }

  /* Secondary (Print): light grey-lavender, thin border, like Zoho's Convert / Edit */
  &--outline {
    background: #f5f5fa;
    border-color: #d9d9e6;
    color: #1f2937;

    &:hover {
      background: #ebebf3;
      color: #0f172a;
    }
  }

  /* Primary (Create Deal): blue, like Zoho's Send Email */
  &--primary {
    background: #2563eb;
    border-color: #2563eb;
    color: #ffffff !important;

    &:hover {
      background: #1d4ed8;
      border-color: #1d4ed8;
    }
  }
}

.zd-vh__nav {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding-left: 4px;
}

.zd-vh__nav-count {
  font-size: 13.12px;
  color: #64748b;
  white-space: nowrap;
}

.zd-vh__nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* Plain chevron, no box (like Zoho); light background on hover */
  width: 28px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #1f2937;
  cursor: pointer;

  i {
    font-size: 23.22px;
  }

  &:hover:not(:disabled) {
    background: #f1f5f9;
  }

  &:disabled {
    color: #cbd5e1;
    cursor: not-allowed;
  }
}

/* Narrow screens: the right-side buttons go below the details (nothing is cut) */
@media (max-width: 1199.98px) {
  .inventory-manage-page-header.zd-vh {
    grid-template-columns: auto auto minmax(0, 1fr);
    grid-template-areas:
      "back thumb line1"
      "back thumb line2"
      "back thumb dates"
      ".    actions actions";
    grid-template-rows: auto;
    row-gap: 2px;
  }

  .zd-vh__actions {
    justify-content: flex-start;
    margin-top: 6px;
  }
}

@media (max-width: 575.98px) {
  .inventory-manage-page-header.zd-vh {
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-areas:
      "back line1"
      "back line2"
      "back dates"
      "actions actions";
    padding: 0.6rem 1rem 0.5rem !important;
  }

  .zd-vh__thumb {
    display: none;
  }

  .zd-vh__back {
    margin-top: 7px;
  }
}

/* Section title: plain bold text on the grey background (no bar) */
.inventory-manage-root.is-manage-mode .inventory-manage-scroll.is-scroll .inventory-tab-toolbar,
.inventory-manage-root .inventory-tab-toolbar {
  position: static;
  margin: 6px 0 12px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;

  .inventory-tab-toolbar__title {
    font-size: 15.645px;
    font-weight: 600;
    color: #0f172a;
  }
}

/* Save at the bottom: sticky bar across the content area */
.inventory-save-bar {
  position: sticky;
  bottom: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  min-height: 56px;
  margin: 12px -12px 0;
  /* Lined up with the header (16px at both sides) */
  padding: 10px 16px;
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  box-shadow: 0 -4px 12px rgba(15, 23, 42, 0.05);

  &__hint {
    margin-right: auto;
    font-size: 14.13px;
    color: #64748b;
  }

  &__actions {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .zd-save-btn {
    min-width: 80px;
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    font-size: 15.14px;
    font-weight: 500;
  }
}

.inventory-manage-root.is-manage-mode .inventory-manage-scroll.is-scroll .inventory-manage-main > .tab-content {
  padding-bottom: 8px;
}

/* ==========================================================================
   Print Documents modal: same layout (2 lists of checkboxes), cleaner look
   ========================================================================== */
.zd-print-modal {
  .modal-dialog {
    max-width: 640px;
  }

  .modal-content {
    border-radius: 12px;
    overflow: hidden;
  }

  .modal-header {
    align-items: center;
    padding: 14px 20px !important;
    border-bottom: 1px solid #f1f5f9;

    .close {
      width: 28px;
      height: 28px;
      margin: 0 !important;
      padding: 0 !important;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #f1f5f9;
      box-shadow: none;
      opacity: 1;
      transform: none;
      color: #475569;

      i {
        font-size: 19.18px;
      }

      &:hover {
        background: #e2e8f0;
        color: #0f172a;
      }
    }
  }

  .zd-print-modal__title {
    margin: 0;
    padding: 0;
    border: 0;
    font-size: 19.18px;
    font-weight: 600;
    color: #0f172a;
  }

  .modal-body {
    padding: 16px 20px !important;

    > .row {
      margin: 0 -6px;
    }

    .list-group {
      padding: 0 6px;
      align-self: flex-start;
    }
  }

  .list-group-item {
    padding: 0;
    border-color: #e2e8f0;

    &:first-child {
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;
    }

    &:last-child {
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
    }

    &:hover {
      background: #f8fafc;
    }
  }

  /* Whole row is the click area; small gap between the box and the name */
  .checkbox {
    position: relative;

    label {
      position: relative;
      display: block;
      margin: 0 !important;
      padding: 11px 14px 11px 40px !important;
      font-size: 15.14px;
      line-height: 1.45;
      color: #334155;
      cursor: pointer;
      word-break: break-word;
    }

    label::before,
    label::after {
      left: 14px;
      top: 50%;
      width: 16px;
      height: 16px;
      margin-top: -8px;
    }

    label::after {
      border-color: #cbd5e1;
    }

    input:checked ~ label {
      color: #0f172a;
    }

    /* Checked: blue box with a white tick */
    input:checked ~ label::before {
      background-color: #2563eb;
      border: 1px solid #2563eb;
    }

    input:checked ~ label::after {
      left: 18px;
      top: 50%;
      width: 9px;
      height: 5px;
      margin-top: -4px;
      border-color: #ffffff;
      border-width: 2px;
    }
  }

  .modal-footer {
    padding: 12px 20px !important;
    border-top: 1px solid #f1f5f9;
  }

  .zd-print-modal__print {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 34px;
    padding: 0 16px;
    margin: 0;
    border: 1px solid #2563eb;
    border-radius: 6px;
    background: #2563eb;
    color: #ffffff;
    font-size: 15.14px;
    font-weight: 500;
    cursor: pointer;

    i {
      font-size: 17.16px;
    }

    &:hover:not(:disabled) {
      background: #1d4ed8;
      border-color: #1d4ed8;
    }

    &:disabled {
      background: #cbd5e1;
      border-color: #cbd5e1;
      cursor: not-allowed;
    }
  }
}

@media (max-width: 575.98px) {
  .zd-print-modal .modal-body .list-group {
    flex: 0 0 100%;
    max-width: 100%;

    & + .list-group {
      margin-top: 12px;
    }
  }
}

/* ==========================================================================
   Buttons in every tab (and the Save bar): same size as Create Deal in the header.
   Size and colours come from the common theme (public/src/styles/_theme.scss, --zd-btn-*).
   Primary = blue, secondary = light grey (like Print).
   Not changed: icon-only buttons, buttons joined to an input (e.g. Decode keeps the input's height),
   dropdown items, segment / status toggles and buttons inside modals.
   ========================================================================== */
/* One compound selector (no spaces between :is and :not), so it targets the button itself */
.inventory-manage-root .inventory-manage-content-body :is(.btn, .at-btn, .ex-btn, .ex-file-btn, .mg-btn, .dc-btn, .nt-primary-btn, .nt-ghost-btn):not(.btn-icon:not(.zd-cf-add)):not(.bx):not([class*="icon-btn"]):not(.input-group-append *):not(.input-group-prepend *):not(.modal *):not(.dropdown-item):not(.dc-seg-btn):not(.wi-status-btn) {
  /* No !important here: v-show (display: none) and .d-none must still hide a button */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--zd-btn-gap);
  height: var(--zd-btn-height) !important;
  min-height: 0 !important;
  padding: 0 var(--zd-btn-padding-x) !important;
  border-radius: var(--zd-btn-radius) !important;
  font-size: var(--zd-btn-font-size) !important;
  font-weight: var(--zd-btn-font-weight) !important;
  line-height: 1 !important;
  white-space: nowrap;

  i,
  .bx {
    font-size: var(--zd-btn-icon-size) !important;
    margin: 0 !important;
    padding: 0 !important;
    position: static !important;
  }
}

/* Primary: blue */
.inventory-manage-root .inventory-manage-content-body :is(.btn-primary, .at-btn-primary, .ex-btn-primary, .mg-btn-primary, .dc-btn-primary, .nt-primary-btn):not(.btn-icon:not(.zd-cf-add)):not(.bx):not([class*="icon-btn"]):not(.input-group-append *):not(.input-group-prepend *):not(.modal *) {
  background: var(--zd-btn-primary-bg) !important;
  /* No glow / shadow (e.g. AI Rewriter) */
  box-shadow: none !important;
  animation: none !important;
  border: 1px solid var(--zd-btn-primary-border) !important;
  color: var(--zd-btn-primary-color) !important;

  &:hover:not(:disabled) {
    background: var(--zd-btn-primary-hover-bg) !important;
    border-color: var(--zd-btn-primary-hover-border) !important;
  }
}

/* Secondary: light grey-lavender with a thin border (like Print) */
.inventory-manage-root .inventory-manage-content-body :is(.btn-secondary, .btn-info, .at-btn-ghost, .mg-btn-ghost, .dc-btn-ghost, .nt-ghost-btn, .ex-file-btn):not(.btn-icon:not(.zd-cf-add)):not(.bx):not([class*="icon-btn"]):not(.input-group-append *):not(.input-group-prepend *):not(.modal *) {
  background: var(--zd-btn-secondary-bg) !important;
  border: 1px solid var(--zd-btn-secondary-border) !important;
  color: var(--zd-btn-secondary-color) !important;
  box-shadow: none !important;

  &:hover:not(:disabled) {
    background: var(--zd-btn-secondary-hover-bg) !important;
    color: var(--zd-btn-secondary-hover-color) !important;
  }
}

/* Cards in every tab: 16px inside at the left and right (the top / bottom spacing of each tab is kept) */
.inventory-manage-root .inventory-manage-main .tab-content > .tab-pane {
  .card-header,
  .card-body {
    padding-left: 16px !important;
    padding-right: 16px !important;
  }

  .card > .card-header,
  .zd-vi-box > .card-header {
    background: #ffffff !important;
    border-bottom: 1px solid #e2e8f0 !important;
    border-radius: 11px 11px 0 0;
  }
}

/* Dropdowns: room for the arrow, so the text never runs into it */
.inventory-manage-root :is(select.form-control, select.custom-select):not([multiple]) {
  padding-right: 30px !important;
  background-position: right 10px center !important;
}

/* A dropdown joined to an input (e.g. Engine: litres · L · cylinders): as wide as its longest option, full text shown */
.inventory-manage-root .input-group > select:is(.form-control, .custom-select) {
  flex: 0 0 auto;
  width: auto !important;
}

/* Header lines 2 and 3: "Label -" in grey, the value in black */
.zd-vh__kv {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.zd-vh__k {
  color: #64748b;
}

.zd-vh__v {
  font-weight: 500;
  color: #0f172a;
}

/* Exterior colour: small box in that colour */
.zd-vh__color {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 5px;
  font-size: 13.625px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}

/* ==========================================================================
   Every tab: the same side space as General (12px outside the cards, 16px inside), same labels.
   Each tab had its own page padding (20px) and card padding (18-20px).
   ========================================================================== */
.inventory-manage-root .inventory-manage-main .tab-content > .tab-pane {
  :is(.dc-page, .mg-page, .at-page, .nt-page, .ins-page, .wi-page, .dvi-page, .pu-page, .ex-page, .dl-page, .eq-page, .tl-page) {
    padding-top: 0 !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
    padding-bottom: 12px !important;
  }

  /* Inspection holds the inspection tabs; no second space around them */
  .ins-page :is(.dc-page, .wi-page, .dvi-page) {
    padding-bottom: 0 !important;
  }

  :is(.pu-card, .eq-card, .at-card-head, .wi-report, .wi-section-head, .ex-card, .dl-card, .dvi-card) {
    padding-left: 16px !important;
    padding-right: 16px !important;
  }

  /* Form labels like General: 14px, semibold, dark */
  .row > [class*="col-"] > label {
    font-size: 15.14px !important;
    font-weight: 600 !important;
    color: #1f2937 !important;
    text-transform: none;
  }

  /* Text boxes and dropdowns: 36px like General */
  :is(input.form-control, select.form-control, select.custom-select):not([type="checkbox"]):not([type="radio"]):not([type="file"]) {
    height: 36px;
  }

  /* Inspection: Internal / Web / Digital Vehicle Inspection tabs stay at the top while the content scrolls */
  .ins-pills {
    position: sticky;
    top: 0;
    z-index: 4;
    /* covers the content scrolling behind it */
    box-shadow: 0 0 0 8px #f8fafc;
  }
}

/* Purchase: fields use the full width (the theme box .m-width-s limited them to 880px, leaving the right side empty).
   Label columns get a fixed width (like General) and the boxes share the rest. */
.inventory-manage-root #purchase-initial-section {
  .m-width-s .row {
    max-width: none;
  }

  @media (min-width: 992px) {
    .pu-card > .row > .col-md-3:not(.form-group) {
      flex: 0 0 210px;
      max-width: 210px;
    }

    .pu-card > .row > :is(.col-md-3, .col-md-4, .col-md-6).form-group {
      flex: 1 1 0;
      max-width: none;
    }
  }
}

/* Deals: the icon buttons (the icon is the button itself, e.g. "bx bxs-user btn") keep their own 34px square
   style; the common button rule above skips .bx buttons. Icon centred both ways. */
.inventory-manage-root #customer-deals.dl-page .dl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  vertical-align: middle;
}

/* ==========================================================================
   Vehicle header like Zoho CRM (see the template comment)
   ========================================================================== */
.inventory-manage-page-header.zd-zh {
  display: grid !important;
  grid-template-columns: auto auto minmax(0, 1fr) auto auto;
  grid-template-areas:
    "back thumb line1  strip actions"
    "back thumb ids    strip actions"
    "back thumb status strip actions";
  grid-template-rows: auto auto auto;
  align-items: center;
  column-gap: 14px;
  row-gap: 4px;
  padding: 12px 16px 8px !important;
}

/* Back arrow and right-side buttons centered vertically */
.zd-zh__back {
  grid-area: back;
  align-self: center;
}

/* Square photo spanning the 3 info lines */
.zd-zh__thumb {
  grid-area: thumb;
  align-self: center;
  width: 60px;
  height: 60px;
  border-radius: 10px;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.zd-zh__line1 {
  grid-area: line1;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 12px;
  min-width: 0;
}

.zd-zh__trim {
  flex: 0 0 100%;
  font-size: 14.13px;
  font-weight: 600;
  line-height: 1.3;
  color: #475569;
  word-break: break-word;
}

.zd-zh__title {
  margin: 0;
  font-size: 19.18px;
  font-weight: 700;
  line-height: 1.25;
  color: #0f172a;
  word-break: break-word;
}

.zd-zh__website {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 9px;
  border-radius: 6px;
  background: #eff6ff;
  border: 1px solid #dbeafe;
  color: #2563eb !important;
  font-size: 13.12px;
  font-weight: 600;
  line-height: 1;
  text-decoration: none !important;
  white-space: nowrap;
  flex-shrink: 0;

  i {
    font-size: 15.14px;
    line-height: 1;
  }

  .inventory-top-tabs__ext {
    font-size: 13.12px;
  }

  &:hover {
    background: #dbeafe;
    color: #1d4ed8 !important;
  }

  &.is-none {
    background: #f8fafc;
    border-color: #e2e8f0;
    color: #94a3b8 !important;
    cursor: default;
  }
}

.zd-zh__leads {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border: 0;
  border-radius: 12px;
  background: #eff6ff;
  color: #2563eb;
  font-size: 14.13px;
  font-weight: 600;
  cursor: pointer;

  i {
    font-size: 16.15px;
  }

  &:hover {
    background: #dbeafe;
  }
}

/* Stock # and VIN: plain text */
.zd-zh__id {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 15.14px;
  color: #334155;
  word-break: break-all;
}

.zd-zh__copy {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: #64748b;
  cursor: pointer;

  i {
    font-size: 15.14px;
  }

  &:hover {
    background: #f1f5f9;
    color: #0f172a;
  }
}

/* Progress ring in the KPI card */
.zd-zh__ring {
  position: relative;
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin: 0;

  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  .ring-track {
    fill: none;
    stroke: #e5e7eb;
    stroke-width: 6;
  }

  .ring-value {
    fill: none;
    stroke: #2563eb;
    stroke-width: 6;
    stroke-linecap: round;
  }

  &.is-skeleton {
    border-radius: 50%;
    background: #f1f5f9;
  }
}

/* Line 2: Stock # • VIN | odometer | exterior colour */
.zd-zh__ids {
  grid-area: ids;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  row-gap: 2px;
  min-width: 0;

  .zd-zh__id {
    font-size: 13.625px;
    color: #64748b;
  }

  .zd-zh__id--odo {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #334155;
    font-weight: 500;

    i {
      font-size: 16.15px;
      color: #64748b;
    }
  }

  .zd-zh__id--colour {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #334155;
  }
}

.zd-zh__sep {
  margin: 0 10px;
  color: #cbd5e1;
  font-size: 14.13px;
  line-height: 1;
  user-select: none;
}

.zd-zh__swatch {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  background: #f8fafc;
  flex: 0 0 auto;
}

/* Line 3: Status, Sub-status | Updated */
.zd-zh__status {
  grid-area: status;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;

  .zd-zh__sep {
    margin: 0 4px;
  }
}

.zd-zh__updated {
  font-size: 13.625px;
  color: #64748b;
  white-space: nowrap;
}

/* Status and sub status pills next to the title (display only) */
.zd-zh__pill {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 6px;
  font-size: 13.12px;
  font-weight: 600;
  white-space: nowrap;

  &--status {
    background: #e0ecff;
    color: #1d4ed8;
  }

  &--sub {
    background: #dcfce7;
    color: #15803d;
  }
}

/* Right KPI card: bordered container with vertical dividers */
.zd-zh__strip {
  grid-area: strip;
  align-self: center;
  display: inline-flex;
  align-items: stretch;
  flex-wrap: nowrap;
  min-width: 0;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #ffffff;
  overflow: hidden;
}

/* Stacked KPI item inside the card */
.zd-zh__stat {
  flex: 0 0 auto;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 68px;
  padding: 6px 12px;
  border: 0;
  border-left: 1px solid #e2e8f0;
  background: transparent;
  font-size: 13.12px;
  line-height: 1.2;
  color: #334155;
  white-space: nowrap;
  text-decoration: none;

  &:first-child {
    border-left: 0;
  }

  > i {
    font-size: 19.18px;
    color: #475569;
    margin-bottom: 1px;
  }

  .zd-zh__stat-val {
    font-size: 13.625px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.15;
  }

  .zd-zh__stat-lbl {
    font-size: 12.11px;
    font-weight: 500;
    color: #64748b;
    line-height: 1.15;
  }

  /* Carfax / Inspection icons */
  .zd-zh__report {
    width: 24px;
    height: 24px;
    margin-bottom: 2px;

    i {
      font-size: 18.17px;
    }
  }

  .zd-zh__cfx {
    font-size: 14.13px;
  }

  &--btn {
    cursor: pointer;

    &:hover {
      background: #f8fafc;

      > i,
      .zd-zh__stat-lbl {
        color: #2563eb;
      }
    }
  }

  &.is-none {
    color: #94a3b8;

    > i {
      color: #cbd5e1;
    }
  }
}

.zd-zh__line2,
.zd-zh__line3 {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  min-width: 0;
  font-size: 13.625px;
  line-height: 1.4;
}

.zd-zh__line2 {
  grid-area: line2;
  color: #475569;
}

.zd-zh__line3 {
  grid-area: line3;
  color: #64748b;
}

.zd-zh__bullet {
  margin: 0 6px;
  color: #64748b;
}

/* Colour box: background in that colour, name inside (no match: plain grey box) */
.zd-zh__colour {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 8px;
  border: 1px solid #e2e8f0;
  border-radius: 5px;
  background: #f8fafc;
  color: #1f2937;
  font-size: 13.625px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}

.zd-zh__actions {
  grid-area: actions;
  align-self: center;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
}

/* Web, Carfax and Inspection: same 32px blue icon buttons; grey when there is no report */
.zd-zh__icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #2563eb;
  border-radius: 6px;
  background: #ffffff;
  color: #2563eb;
  text-decoration: none;

  i {
    font-size: 18.17px;
  }

  &:hover {
    background: #eff6ff;
    color: #1d4ed8;
    text-decoration: none;
  }

  &.is-none {
    border-color: #e2e8f0;
    color: #cbd5e1;
    cursor: default;

    &:hover {
      background: #ffffff;
      color: #cbd5e1;
    }
  }
}

/* Carfax (black box, white C) and Inspection (green border, green tick), like the listing.
   No report: light grey C / empty grey box */
.zd-zh__report {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }

  &--carfax {
    background: #000000;
    color: #ffffff;

    &:hover {
      background: #1f2937;
      color: #ffffff;
    }

    &.is-none,
    &.is-none:hover {
      background: #e2e8f0;
      color: #ffffff;
      cursor: default;
    }
  }

  &--insp {
    border: 1.5px solid #16a34a;
    background: #ffffff;
    color: #16a34a;

    i {
      font-size: 23.22px;
    }

    &:hover {
      background: #f0fdf4;
      color: #15803d;
    }

    &.is-none,
    &.is-none:hover {
      border-color: #cbd5e1;
      background: #ffffff;
      cursor: default;
    }
  }
}

.zd-zh__cfx {
  font-size: 16.15px;
  font-weight: 800;
  line-height: 1;
}

.zd-zh__btn {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  border: 1px solid #2563eb;
  border-radius: 6px;
  background: #2563eb;
  color: #ffffff !important;
  font-size: 15.14px;
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;

  &:hover {
    background: #1d4ed8;
    border-color: #1d4ed8;
    text-decoration: none;
  }
}

.zd-zh__nav {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.zd-zh__nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #1f2937;
  cursor: pointer;

  i {
    font-size: 23.22px;
  }

  &:hover:not(:disabled) {
    background: #f1f5f9;
  }

  &:disabled {
    color: #cbd5e1;
    cursor: not-allowed;
  }
}

/* Smaller desktop / tablet: wrap KPI card below the 3 info lines */
@media (max-width: 1199.98px) {
  .inventory-manage-page-header.zd-zh {
    grid-template-columns: auto auto minmax(0, 1fr) auto;
    grid-template-areas:
      "back thumb line1  actions"
      "back thumb ids    actions"
      "back thumb status actions"
      ".    strip strip  strip";
  }

  .zd-zh__strip {
    justify-self: start;
    margin-top: 6px;
  }
}

/* Small screens: the buttons go below the KPI card */
@media (max-width: 767.98px) {
  .inventory-manage-page-header.zd-zh {
    grid-template-columns: auto auto minmax(0, 1fr);
    grid-template-areas:
      "back thumb line1"
      "back thumb ids"
      "back thumb status"
      ".    strip strip"
      ".    actions actions";
  }

  .zd-zh__strip {
    flex-wrap: wrap;
  }

  .zd-zh__actions {
    justify-content: flex-start;
    margin-top: 6px;
  }
}

@media (max-width: 575.98px) {
  .inventory-manage-page-header.zd-zh {
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-areas:
      "back line1"
      ".    ids"
      ".    status"
      "strip strip"
      "actions actions";
  }

  .zd-zh__thumb {
    display: none;
  }
}

/* Print (icon only) in the Save bar */
.zd-print-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid #d9d9e6;
  border-radius: 6px;
  background: #f5f5fa;
  color: #1f2937;
  cursor: pointer;

  i {
    font-size: 18.17px;
  }

  &:hover {
    background: #ebebf3;
    color: #0f172a;
  }
}
</style>
