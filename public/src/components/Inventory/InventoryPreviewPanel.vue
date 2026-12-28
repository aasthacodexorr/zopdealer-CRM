<template>
  <div
    class="inventory-preview-panel shadow-sm"
    :style="{ '--zd-panel-top': headerOffset + 'px' }"
  >
    <!-- Vue Easy Lightbox for full image expansion -->
    <vue-easy-lightbox
      escDisabled
      moveDisabled
      :visible="lightboxVisible"
      :imgs="galleryImageUrls"
      :index="currentImageIndex"
      @hide="lightboxVisible = false"
    ></vue-easy-lightbox>

    <!-- Top Utility Bar -->
    <div class="zd-pv-topbar">
      <button
        type="button"
        class="zd-pv-icon-btn zd-pv-icon-btn--plain"
        title="Close Panel"
        @click="$emit('close')"
      >
        <i class="bx bx-chevron-left"></i>
      </button>

      <div class="zd-pv-topbar-right">
        <button
          type="button"
          class="zd-pv-icon-btn zd-pv-icon-btn--plain"
          title="Download Window Sticker"
          @click="downloadWindowSticker"
        >
          <i class="bx bx-printer"></i>
        </button>
        <button
          type="button"
          class="zd-pv-icon-btn zd-pv-icon-btn--plain"
          title="View on Website"
          @click="openVdpInNewTab"
        >
          <i class="bx bx-link-external"></i>
        </button>
        <button
          type="button"
          class="zd-pv-icon-btn zd-pv-icon-btn--plain"
          title="Close Preview"
          @click="$emit('close')"
        >
          <i class="bx bx-x"></i>
        </button>
      </div>
    </div>

    <!-- Scrollable Panel Body -->
    <div class="preview-scroll-container" ref="scrollContainer">
      <!-- 1. Vehicle Title & Status -->
      <div class="zd-pv-header">
        <div class="zd-pv-title-row">
          <h2 class="zd-pv-title" :title="vehicleTitle">{{ vehicleTitle }}</h2>
          <div :class="['zd-pv-status-pill', statusBadgeClass]">
            <div class="zd-pv-status-main">
              <span class="zd-pv-status-dot"></span>
              <span>{{ displayStatusText }}</span>
            </div>
            <span v-if="displaySubStatus" class="zd-pv-substatus">{{ displaySubStatus }}</span>
          </div>
        </div>
      </div>

      <!-- 2. Photo Mosaic Gallery -->
      <div class="zd-pv-mosaic" :class="{ 'is-single': mosaicSidePhotos.length === 0 }">
        <div class="zd-pv-mosaic-main" @click="hasRealPhotos && openLightboxAt(0)">
          <img
            :src="galleryImageUrls[0]"
            :alt="vehicleTitle"
            :class="{ 'is-placeholder': !hasRealPhotos }"
            @error="handleImageError"
          />
          <div v-if="realPhotoCount > 0" class="zd-pv-photo-badge">
            <i class="bx bx-image"></i>
            <span>1/{{ realPhotoCount }}</span>
          </div>
        </div>

        <div v-if="mosaicSidePhotos.length > 0" class="zd-pv-mosaic-grid">
          <div
            v-for="(thumb, idx) in mosaicSidePhotos"
            :key="idx"
            class="zd-pv-mosaic-tile"
            @click="openLightboxAt(idx + 1)"
          >
            <img :src="thumb" :alt="vehicleTitle" @error="handleImageError" />
            <div
              v-if="idx === 3 && extraPhotosCount > 0"
              class="zd-pv-mosaic-more"
            >
              +{{ extraPhotosCount }}
            </div>
          </div>
        </div>
      </div>

      <!-- Stock # & VIN row (below gallery, matching reference) -->
      <div v-if="displayStockNo !== '—' || displayVin !== '—'" class="zd-pv-ids">
        <span v-if="displayStockNo !== '—'" class="zd-pv-id-item">
          <span class="zd-pv-id-label">Stock #</span>
          <strong class="zd-pv-id-val">{{ displayStockNo }}</strong>
          <button
            type="button"
            class="zd-pv-copy-btn"
            title="Copy Stock #"
            @click.stop="doCopy(displayStockNo)"
          >
            <i class="bx bx-copy"></i>
          </button>
        </span>
        <span v-if="displayVin !== '—'" class="zd-pv-id-item">
          <span class="zd-pv-id-label">VIN</span>
          <strong class="zd-pv-id-val">{{ displayVin }}</strong>
          <button
            type="button"
            class="zd-pv-copy-btn"
            title="Copy VIN"
            @click.stop="doCopy(displayVin)"
          >
            <i class="bx bx-copy"></i>
          </button>
        </span>
      </div>

      <div class="zd-pv-footer-meta">
        <span v-if="displayCreatedAt !== '—'">Created {{ displayCreatedAt }}</span>
        <span v-if="displayLastSync !== '—'">Modified {{ displayLastSync }}</span>
      </div>

      <!-- 3. Primary Action Buttons -->
      <div class="zd-pv-actions">
        <router-link
          :to="{
            name: 'deal-create',
            query: { stock_no: displayStockNo !== '—' ? displayStockNo : '' },
          }"
          class="zd-pv-btn zd-pv-btn--primary"
        >
          Create Deal
        </router-link>

        <button
          type="button"
          class="zd-pv-btn zd-pv-btn--outline"
          @click="openFullDetails"
        >
          <i class="bx bx-briefcase-alt-2"></i>
          <span>Desk Deal</span>
        </button>

        <div class="zd-pv-more-wrap">
          <button
            type="button"
            class="zd-pv-btn zd-pv-btn--icon"
            title="More actions"
            @click.stop="moreMenuOpen = !moreMenuOpen"
          >
            <i class="bx bx-dots-vertical-rounded"></i>
          </button>
          <div v-if="moreMenuOpen" class="zd-pv-more-menu" @click.stop>
            <button v-if="canShowVdp" type="button" @click="moreMenuOpen = false; openVdpInNewTab()">
              <i class="bx bx-globe"></i> View on Website
            </button>
            <button type="button" @click="moreMenuOpen = false; openCarfaxReport()">
              <i class="bx bx-file"></i> CARFAX Report
            </button>
            <button type="button" @click="moreMenuOpen = false; openRepairReport()">
              <i class="bx bxs-file-pdf"></i> Repair Report
            </button>
            <button type="button" @click="moreMenuOpen = false; downloadWindowSticker()">
              <i class="bx bxs-purchase-tag-alt"></i> Window Sticker
            </button>
          </div>
        </div>
      </div>

      <!-- 4. Horizontal Tabs Bar -->
      <div class="zd-pv-tabs" role="tablist">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          role="tab"
          class="zd-pv-tab"
          :class="{ active: activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- 5. Tab Panels -->
      <div class="zd-pv-tab-body">
        <!-- ==================== TAB: OVERVIEW ==================== -->
        <div v-show="activeTab === 'overview'" class="zd-pv-stack">
          <!-- 4 Readiness Summary Pills -->
          <div class="zd-pv-summary-pills">
            <div class="zd-pv-pill-card">
              <i class="bx bxs-check-circle" :class="realPhotoCount > 0 ? 'text-success' : 'text-muted'"></i>
              <div class="zd-pv-pill-text">
                <strong>Photos</strong>
                <span>{{ realPhotoCount }}/{{ Math.max(realPhotoCount, 1) }}</span>
              </div>
            </div>
            <div class="zd-pv-pill-card">
              <i class="bx bxs-check-circle" :class="dviIsComplete ? 'text-success' : 'text-muted'"></i>
              <div class="zd-pv-pill-text">
                <strong>DVI {{ dviIsComplete ? 'Complete' : (dviListing.length > 0 ? 'In Progress' : 'Pending') }}</strong>
                <a href="javascript:void(0)" @click="activeTab = 'dvi'">View Report</a>
              </div>
            </div>
            <div class="zd-pv-pill-card">
              <i class="bx bxs-check-circle" :class="hasPurchaseInfo ? 'text-success' : 'text-muted'"></i>
              <div class="zd-pv-pill-text">
                <strong>Purchase Info</strong>
                <span>{{ hasPurchaseInfo ? 'Added' : 'Not Added' }}</span>
              </div>
            </div>
            <div class="zd-pv-pill-card">
              <i class="bx bxs-check-circle" :class="item.visibility == '1' ? 'text-success' : 'text-muted'"></i>
              <div class="zd-pv-pill-text">
                <strong>Advertised</strong>
                <span>{{ item.visibility == '1' ? 'Visible' : 'Hidden' }}</span>
              </div>
            </div>
          </div>

          <!-- 2-Column: Vehicle Status + Pricing & Margin -->
          <div class="zd-pv-grid-2">
            <div class="zd-pv-card">
              <div class="zd-pv-card-head">
                <h6>Vehicle Status</h6>
                <span v-if="savingField === 'status' || savingField === 'sub_status' || savingField === 'location'" class="zd-pv-saving">Saving...</span>
              </div>
              <div class="zd-pv-kv-list">
                <div class="zd-pv-kv">
                  <span class="zd-pv-k">Status</span>
                  <select
                    v-model="formData.status"
                    class="zd-pv-inline-select"
                    :disabled="!!savingField"
                    @change="saveQuickFields({ status: formData.status })"
                  >
                    <option v-for="st in statusOptions" :key="st" :value="st">{{ st }}</option>
                  </select>
                </div>
                <div class="zd-pv-kv">
                  <span class="zd-pv-k">Sub Status</span>
                  <select
                    v-model="formData.sub_status"
                    class="zd-pv-inline-select"
                    :disabled="!!savingField"
                    @change="saveQuickFields({ sub_status: formData.sub_status })"
                  >
                    <option value="">— Select —</option>
                    <option v-for="sub in subStatusOptions" :key="sub" :value="sub">{{ sub }}</option>
                  </select>
                </div>
                <div class="zd-pv-kv">
                  <span class="zd-pv-k">Location</span>
                  <select
                    v-model="formData.location"
                    class="zd-pv-inline-select"
                    :disabled="!!savingField"
                    @change="saveQuickFields({ location: formData.location })"
                  >
                    <option value="">— Select —</option>
                    <option v-for="loc in locationOptions" :key="loc" :value="loc">{{ loc }}</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="zd-pv-card">
              <div class="zd-pv-card-head zd-pv-card-head--tight">
                <h6>Pricing & Margin</h6>
                <button
                  type="button"
                  class="zd-pv-eye-btn"
                  :title="showCostDetails ? 'Hide Cost & Margin' : 'Show Cost & Margin'"
                  @click="showCostDetails = !showCostDetails"
                >
                  <i :class="showCostDetails ? 'bx bx-show' : 'bx bx-hide'"></i>
                </button>
              </div>
              <div class="zd-pv-kv-list">
                <div class="zd-pv-kv">
                  <span class="zd-pv-k">Regular Price</span>
                  <div v-if="editingField === 'price'" class="zd-pv-inline-edit-wrap">
                    <input
                      v-model="editPriceValue"
                      type="number"
                      class="zd-pv-inline-input"
                      @keyup.enter="commitPriceEdit"
                      @keyup.esc="editingField = null"
                    />
                    <button type="button" class="zd-pv-mini-edit is-save" title="Save" @click="commitPriceEdit"><i class="bx bx-check"></i></button>
                    <button type="button" class="zd-pv-mini-edit" title="Cancel" @click="editingField = null"><i class="bx bx-x"></i></button>
                  </div>
                  <span v-else class="zd-pv-price-edit">
                    <span class="zd-pv-v font-weight-bold">{{ displayRegularPrice }}</span>
                    <button type="button" class="zd-pv-mini-edit" title="Edit Price" @click="startPriceEdit"><i class="bx bx-pencil"></i></button>
                  </span>
                </div>
                <div v-if="displaySpecialPrice !== '—' || editingField === 'special_price'" class="zd-pv-kv">
                  <span class="zd-pv-k">Special Price</span>
                  <div v-if="editingField === 'special_price'" class="zd-pv-inline-edit-wrap">
                    <input
                      v-model="editSpecialPriceValue"
                      type="number"
                      class="zd-pv-inline-input"
                      @keyup.enter="commitSpecialPriceEdit"
                      @keyup.esc="editingField = null"
                    />
                    <button type="button" class="zd-pv-mini-edit is-save" title="Save" @click="commitSpecialPriceEdit"><i class="bx bx-check"></i></button>
                    <button type="button" class="zd-pv-mini-edit" title="Cancel" @click="editingField = null"><i class="bx bx-x"></i></button>
                  </div>
                  <span v-else class="zd-pv-price-edit">
                    <span class="zd-pv-v font-weight-bold">{{ displaySpecialPrice }}</span>
                    <button type="button" class="zd-pv-mini-edit" title="Edit Special Price" @click="startSpecialPriceEdit"><i class="bx bx-pencil"></i></button>
                  </span>
                </div>
                <div v-if="displayLandedCost !== '—'" class="zd-pv-kv">
                  <span class="zd-pv-k">Cost</span>
                  <span class="zd-pv-v">{{ showCostDetails ? displayLandedCost : '•••••' }}</span>
                </div>
                <div v-if="displayGrossProfit !== '—'" class="zd-pv-kv">
                  <span class="zd-pv-k">Gross Profit</span>
                  <span class="zd-pv-v" :class="showCostDetails && grossProfitValue >= 0 ? 'text-success font-weight-bold' : ''">
                    {{ showCostDetails ? displayGrossProfit : '•••••' }}
                  </span>
                </div>
                <div v-if="displayMarginPercent !== '—'" class="zd-pv-kv">
                  <span class="zd-pv-k">Margin</span>
                  <span class="zd-pv-v">{{ showCostDetails ? displayMarginPercent : '•••••' }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Odometer Strip -->
          <div v-if="displayOdometer !== '—' || editingField === 'odometer'" class="zd-pv-card zd-pv-odo-bar">
            <div class="zd-pv-odo-left">
              <i class="bx bx-tachometer"></i>
              <span class="zd-pv-k">Odometer</span>
              <div v-if="editingField === 'odometer'" class="zd-pv-inline-edit-wrap">
                <input
                  v-model="editOdometerValue"
                  type="number"
                  class="zd-pv-inline-input"
                  @keyup.enter="commitOdometerEdit"
                  @keyup.esc="editingField = null"
                />
                <select v-model="editOdometerUnit" class="zd-pv-mini-select">
                  <option value="KM">KM</option>
                  <option value="Miles">Miles</option>
                </select>
                <button type="button" class="zd-pv-mini-edit is-save" title="Save" @click="commitOdometerEdit"><i class="bx bx-check"></i></button>
                <button type="button" class="zd-pv-mini-edit" title="Cancel" @click="editingField = null"><i class="bx bx-x"></i></button>
              </div>
              <strong v-else class="zd-pv-odo-val">{{ displayOdometer }}</strong>
            </div>
            <button v-if="editingField !== 'odometer'" type="button" class="zd-pv-mini-edit" title="Edit Odometer" @click="startOdometerEdit">
              <i class="bx bx-pencil"></i>
            </button>
          </div>

          <!-- Lead Activity -->
          <div v-if="leads.length || deals.length || all_notes.length || files.length" class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Lead Activity ({{ leads.length }} Total)</h6>
              <button type="button" class="zd-pv-link-btn" @click="activeTab = 'activity'">
                View All Leads
              </button>
            </div>
            <div class="zd-pv-grid-4">
              <div v-if="leads.length" class="zd-pv-mini-stat">
                <div>
                  <strong>{{ leads.length }}</strong>
                  <span>Leads</span>
                </div>
              </div>
              <div v-if="deals.length" class="zd-pv-mini-stat">
                <div>
                  <strong>{{ deals.length }}</strong>
                  <span>Deals</span>
                </div>
              </div>
              <div v-if="all_notes.length" class="zd-pv-mini-stat">
                <div>
                  <strong>{{ all_notes.length }}</strong>
                  <span>Notes</span>
                </div>
              </div>
              <div v-if="files.length" class="zd-pv-mini-stat">
                <div>
                  <strong>{{ files.length }}</strong>
                  <span>Files</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Disclosures -->
          <div class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Disclosures</h6>
              <button type="button" class="zd-pv-outline-xs" @click="openFullDetails">Edit</button>
            </div>
            <ul class="zd-pv-disc-list">
              <li>Brand: <strong>{{ disclosures.brand || 'No' }}</strong></li>
              <li>Certified: <strong>{{ disclosures.certified || 'No' }}</strong></li>
              <li>Rebuilt Status: <strong>{{ disclosures.rebuilt_status || 'No' }}</strong></li>
              <li>Accident History: <strong>{{ disclosures.accident_history || 'No' }}</strong></li>
              <li>Lien Status: <strong>{{ disclosures.lien_status || 'Clear' }}</strong></li>
              <li v-if="disclosures.complete_disclosure">{{ disclosures.complete_disclosure }}</li>
            </ul>
          </div>

          <!-- Attachments & Links (a row shows only when it has a link) -->
          <div v-if="canShowVdp || hasCarfaxLink || hasRepairLink || otherFiles.length" class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Attachments & Links ({{ files.length }})</h6>
            </div>
            <div class="zd-pv-doc-list">
              <div v-if="canShowVdp" class="zd-pv-doc-row">
                <span>Website / VDP</span>
                <button type="button" class="zd-pv-link-btn" @click="openVdpInNewTab">View</button>
              </div>
              <div v-if="hasCarfaxLink" class="zd-pv-doc-row">
                <span>CARFAX History Report</span>
                <button type="button" class="zd-pv-link-btn" @click="openCarfaxReport">View</button>
              </div>
              <div v-if="hasRepairLink" class="zd-pv-doc-row">
                <span>Repair Report</span>
                <button type="button" class="zd-pv-link-btn" @click="openRepairReport">View</button>
              </div>
              <div v-for="file in otherFiles" :key="file.id + '_ov'" class="zd-pv-doc-row">
                <span>{{ file.header || 'Document' }}</span>
                <a
                  :href="parseAbsoluteOrRelativeUrl(file.file_url)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="zd-pv-link-btn"
                >View</a>
              </div>
            </div>
          </div>
        </div>

        <!-- ==================== TAB: PRICING & HISTORY ==================== -->
        <div v-show="activeTab === 'pricing'" class="zd-pv-stack">
          <div class="zd-pv-grid-2">
            <div class="zd-pv-card">
              <div class="zd-pv-kv-list">
                <div class="zd-pv-kv">
                  <span class="zd-pv-k">Regular Price</span>
                  <button type="button" class="zd-pv-link-btn" @click="openFullDetails" title="Edit Price">
                    <i class="bx bx-pencil"></i>
                  </button>
                </div>
                <div class="zd-pv-big-price">{{ displayRegularPrice }}</div>
                <div v-if="displaySpecialPrice !== '—'" class="zd-pv-kv mt-50">
                  <span class="zd-pv-k">Special Price</span>
                  <span class="zd-pv-v font-weight-bold">{{ displaySpecialPrice }}</span>
                </div>
              </div>
            </div>

            <div v-if="displayLandedCost !== '—' || displayGrossProfit !== '—' || displayMarginPercent !== '—'" class="zd-pv-card">
              <div class="zd-pv-card-head">
                <h6>Profitability <small class="text-muted">({{ showCostDetails ? 'Visible' : 'Hidden' }})</small></h6>
                <button
                  type="button"
                  class="zd-pv-eye-btn"
                  @click="showCostDetails = !showCostDetails"
                >
                  <i :class="showCostDetails ? 'bx bx-show' : 'bx bx-hide'"></i>
                </button>
              </div>
              <div class="zd-pv-kv-list">
                <div v-if="displayLandedCost !== '—'" class="zd-pv-kv">
                  <span class="zd-pv-k">Cost</span>
                  <span class="zd-pv-v">{{ showCostDetails ? displayLandedCost : '•••••' }}</span>
                </div>
                <div v-if="displayGrossProfit !== '—'" class="zd-pv-kv">
                  <span class="zd-pv-k">Gross Profit</span>
                  <span class="zd-pv-v" :class="showCostDetails && grossProfitValue >= 0 ? 'text-success font-weight-bold' : ''">
                    {{ showCostDetails ? displayGrossProfit : '•••••' }}
                  </span>
                </div>
                <div v-if="displayMarginPercent !== '—'" class="zd-pv-kv">
                  <span class="zd-pv-k">Margin</span>
                  <span class="zd-pv-v">{{ showCostDetails ? displayMarginPercent : '•••••' }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Price History</h6>
              <button type="button" class="zd-pv-outline-xs" @click="openFullDetails">Update Price</button>
            </div>
            <div v-if="displayRegularPrice === '—' && displaySpecialPrice === '—'" class="zd-pv-empty">No price added yet.</div>
            <div v-else class="table-responsive">
              <table class="zd-pv-table">
                <thead>
                  <tr>
                    <th>Date / Time</th>
                    <th>Regular Price</th>
                    <th v-if="displaySpecialPrice !== '—'">Special Price</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{{ displayLastSync }}</td>
                    <td>{{ displayRegularPrice }}</td>
                    <td v-if="displaySpecialPrice !== '—'">{{ displaySpecialPrice }}</td>
                    <td>Current listed price</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="zd-pv-card zd-pv-odo-bar">
            <div class="zd-pv-odo-left">
              <span class="zd-pv-k font-weight-bold text-dark">Market Valuation (Carfax)</span>
              <span class="zd-pv-carfax-chip">CARFAX</span>
            </div>
            <button type="button" class="zd-pv-link-btn" @click="openCarfaxReport">
              View Full Report
            </button>
          </div>
        </div>

        <!-- ==================== TAB: TIMELINE ==================== -->
        <div v-show="activeTab === 'timeline'" class="zd-pv-stack">
          <div class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Time to Frontline</h6>
              <span class="zd-pv-k">Days in Stock: <strong class="text-dark">{{ item.days_in_stock != null ? item.days_in_stock : 0 }}</strong></span>
            </div>
            <div class="zd-pv-stepper">
              <div
                v-for="step in timelineSteps"
                :key="step.label"
                class="zd-pv-step"
                :class="{ 'is-done': step.done }"
              >
                <div class="zd-pv-step-dot">
                  <i v-if="step.done" class="bx bx-check"></i>
                </div>
                <div class="zd-pv-step-label">{{ step.label }}</div>
                <div v-if="step.date" class="zd-pv-step-date">{{ step.date }}</div>
              </div>
            </div>
          </div>

          <div class="zd-pv-grid-2">
            <div class="zd-pv-card zd-pv-stat-box">
              <strong class="zd-pv-stat-big">{{ item.days_in_stock != null ? item.days_in_stock : 0 }} days</strong>
              <span class="zd-pv-k">Days in Stock</span>
              <small v-if="displayStockDate !== '—'" class="text-muted">{{ displayStockDate }} → Today</small>
            </div>
            <div class="zd-pv-card zd-pv-stat-box">
              <strong class="zd-pv-stat-big">{{ deals.length }} {{ deals.length === 1 ? 'Deal' : 'Deals' }}</strong>
              <span class="zd-pv-k">Recorded Deals</span>
              <small class="text-muted">Status: {{ displayStatusText }}</small>
            </div>
          </div>

          <div class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Events Log <span v-if="auditLogs.length > 0" class="text-muted font-weight-normal">({{ auditLogs.length }})</span></h6>
              <select v-model="timelineFilter" class="zd-pv-mini-select">
                <option value="all">All Events</option>
                <option value="price">Price</option>
                <option value="status">Status</option>
                <option value="deal">Deals</option>
                <option value="note">Notes</option>
              </select>
            </div>
            <div v-if="auditLoading && filteredTimelineEvents.length === 0" class="zd-pv-empty">
              Loading timeline...
            </div>
            <div v-else-if="filteredTimelineEvents.length > 0" class="zd-pv-timeline-list">
              <div v-for="(ev, idx) in filteredTimelineEvents" :key="idx" class="zd-pv-tl-row">
                <span class="zd-pv-tl-date">{{ ev.date }}</span>
                <span class="zd-pv-tl-dot"></span>
                <div class="zd-pv-tl-body">
                  <strong>{{ ev.title }}</strong>
                  <span v-if="ev.detail" class="text-muted"> — {{ ev.detail }}</span>
                  <div v-if="ev.actor" class="zd-pv-tl-actor">by {{ ev.actor }}</div>
                </div>
              </div>
              <button
                v-if="auditHasMore"
                type="button"
                class="zd-pv-outline-xs align-self-center mt-50"
                :disabled="auditLoading"
                @click="loadMoreAuditLogs"
              >
                {{ auditLoading ? 'Loading...' : 'Load More Events' }}
              </button>
            </div>
            <div v-else class="zd-pv-empty">No timeline events recorded yet.</div>
          </div>
        </div>

        <!-- ==================== TAB: MARKETING ==================== -->
        <div v-show="activeTab === 'marketing'" class="zd-pv-stack">
          <div class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Website & Syndication</h6>
              <span class="zd-pv-inline-pill" :class="item.visibility == '1' ? 'badge-active' : 'badge-not-advertised'">
                <span class="zd-pv-status-dot"></span>
                {{ item.visibility == '1' ? 'Visible on Website' : 'Hidden on Website' }}
              </span>
            </div>
            <div class="zd-pv-kv-list">
              <div class="zd-pv-kv">
                <span class="zd-pv-k">Website / VDP</span>
                <button v-if="canShowVdp" type="button" class="zd-pv-link-btn" @click="openVdpInNewTab">
                  Open VDP <i class="bx bx-link-external"></i>
                </button>
                <span v-else class="zd-pv-v text-muted">Not published</span>
              </div>
              <div v-if="displayFeedId !== '—'" class="zd-pv-kv">
                <span class="zd-pv-k">Feed ID</span>
                <span class="zd-pv-v">{{ displayFeedId }}</span>
              </div>
              <div v-if="displayLastSync !== '—'" class="zd-pv-kv">
                <span class="zd-pv-k">Last Sync</span>
                <span class="zd-pv-v">{{ displayLastSync }}</span>
              </div>
            </div>
          </div>

          <div v-if="syndicationList.length > 0" class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Active Syndication ({{ syndicationList.length }})</h6>
            </div>
            <div class="zd-pv-chip-wrap">
              <span v-for="(syn, idx) in syndicationList" :key="idx" class="zd-pv-tag-chip">
                {{ syn }}
              </span>
            </div>
          </div>

          <div v-if="vehicleTagsList.length > 0" class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Vehicle Tags</h6>
            </div>
            <div class="zd-pv-chip-wrap">
              <span v-for="(tag, idx) in vehicleTagsList" :key="idx" class="zd-pv-tag-chip">
                {{ tag }}
              </span>
            </div>
          </div>

          <div class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Vehicle Description</h6>
              <button type="button" class="zd-pv-outline-xs" @click="openFullDetails">Edit</button>
            </div>
            <div
              v-if="formData.vehicle_description"
              class="zd-pv-desc-html"
              v-html="formData.vehicle_description"
            ></div>
            <div v-else class="zd-pv-empty">No description added for this vehicle.</div>
          </div>
        </div>

        <!-- ==================== TAB: DVI ==================== -->
        <div v-show="activeTab === 'dvi'" class="zd-pv-stack">
          <div class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>DVI (Digital Vehicle Inspection)</h6>
              <div class="d-flex align-items-center" style="gap: 8px;">
                <button
                  v-if="selectedDviId"
                  type="button"
                  class="zd-pv-outline-xs"
                  @click="downloadDviPdf(selectedDviId)"
                >
                  <i class="bx bx-download"></i> PDF
                </button>
                <button type="button" class="zd-pv-link-btn" @click="openDviReport">
                  View Full DVI Report <i class="bx bx-link-external"></i>
                </button>
              </div>
            </div>

            <div v-if="dviListing.length > 0" class="zd-pv-dvi-history-bar mb-2">
              <span class="zd-pv-k">DVI History ({{ dviListing.length }})</span>
              <select
                v-model="selectedDviId"
                class="zd-pv-inline-select"
                style="max-width: 240px;"
                @change="fetchDviDetails(selectedDviId)"
              >
                <option v-for="dvi in dviListing" :key="dvi.id" :value="dvi.id">
                  {{ formatDate(dvi.created_at) }} — {{ dvi.status }} ({{ dvi.title || 'DVI' }})
                </option>
              </select>
            </div>

            <div class="zd-pv-dvi-stats">
              <div class="zd-pv-dvi-stat">
                <span class="zd-pv-dvi-lbl"><i class="zd-dot zd-dot--green"></i> Good</span>
                <strong>{{ dviStats.good }}</strong>
              </div>
              <div class="zd-pv-dvi-stat">
                <span class="zd-pv-dvi-lbl"><i class="zd-dot zd-dot--amber"></i> Monitor</span>
                <strong>{{ dviStats.monitor }}</strong>
              </div>
              <div class="zd-pv-dvi-stat">
                <span class="zd-pv-dvi-lbl"><i class="zd-dot zd-dot--red"></i> Needs Repair</span>
                <strong>{{ dviStats.repair }}</strong>
              </div>
              <div class="zd-pv-dvi-stat">
                <span class="zd-pv-dvi-lbl">Total</span>
                <strong>{{ dviStats.total }}</strong>
              </div>
            </div>
          </div>

          <div v-if="dviStats.total > 0" class="zd-pv-grid-2">
            <div class="zd-pv-card">
              <div class="zd-pv-card-head">
                <h6><i class="zd-dot zd-dot--red mr-50"></i>Needs Repair ({{ dviRepairItems.length }})</h6>
              </div>
              <div v-if="dviRepairItems.length > 0" class="zd-pv-dvi-list">
                <div v-for="(chk, idx) in dviRepairItems" :key="idx" class="zd-pv-dvi-item">
                  <span class="zd-pv-k">{{ chk.area }}</span>
                  <span class="zd-pv-v">{{ chk.item }}</span>
                </div>
              </div>
              <div v-else class="zd-pv-empty">No repairs needed.</div>
            </div>

            <div class="zd-pv-card">
              <div class="zd-pv-card-head">
                <h6><i class="zd-dot zd-dot--amber mr-50"></i>Monitor ({{ dviMonitorItems.length }})</h6>
              </div>
              <div v-if="dviMonitorItems.length > 0" class="zd-pv-dvi-list">
                <div v-for="(chk, idx) in dviMonitorItems" :key="idx" class="zd-pv-dvi-item">
                  <span class="zd-pv-k">{{ chk.area }}</span>
                  <span class="zd-pv-v">{{ chk.item }}</span>
                </div>
              </div>
              <div v-else class="zd-pv-empty">No items to monitor.</div>
            </div>
          </div>
          <div v-else-if="dviListing.length > 0" class="zd-pv-card">
            <div class="table-responsive">
              <table class="zd-pv-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Issues</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="dvi in dviListing" :key="dvi.id">
                    <td>{{ dvi.title }}</td>
                    <td>{{ dvi.status }}</td>
                    <td>{{ dvi.issues_count || 0 }}</td>
                    <td>{{ formatDate(dvi.created_at) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div v-else class="zd-pv-card zd-pv-empty">
            No inspection checkpoints recorded for this vehicle yet.
          </div>
        </div>

        <!-- ==================== TAB: PURCHASE ==================== -->
        <div v-show="activeTab === 'purchase'" class="zd-pv-stack">
          <div class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Purchase Information</h6>
              <button type="button" class="zd-pv-outline-xs" @click="openFullDetails">Edit</button>
            </div>
            <div v-if="hasPurchaseInfo" class="zd-pv-specs-grid">
              <div v-if="formatDate(purchaseData.purchase_date)" class="zd-pv-spec">
                <span>Purchase Date</span>
                <strong>{{ formatDate(purchaseData.purchase_date) }}</strong>
              </div>
              <div v-if="purchaseBasePrice > 0" class="zd-pv-spec">
                <span>Purchase Price</span>
                <strong>{{ formatMoney(purchaseData.price) }}</strong>
              </div>
              <div v-if="purchaseVendorName" class="zd-pv-spec">
                <span>Purchased From</span>
                <strong>{{ purchaseVendorName }}</strong>
              </div>
              <div v-if="purchaseLocation" class="zd-pv-spec">
                <span>Location</span>
                <strong>{{ purchaseLocation }}</strong>
              </div>
              <div class="zd-pv-spec">
                <span>Paid</span>
                <strong>{{ purchaseData.has_been_paid_for == 1 ? 'Yes' : 'No' }}</strong>
              </div>
              <div class="zd-pv-spec">
                <span>Title Received</span>
                <strong>{{ purchaseData.has_title_been_received == 1 ? 'Yes' : 'No' }}</strong>
              </div>
            </div>
            <div v-else class="zd-pv-empty">No purchase information added yet.</div>
          </div>

          <div class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Purchase Expenses</h6>
              <button type="button" class="zd-pv-outline-xs" @click="openFullDetails">View All Expenses</button>
            </div>
            <div class="zd-pv-kv-list">
              <div v-if="purchaseBasePrice > 0" class="zd-pv-kv">
                <span class="zd-pv-k">Purchase Price</span>
                <span class="zd-pv-v">{{ formatMoney(purchaseBasePrice) }}</span>
              </div>
              <div v-for="(cost, idx) in expensesList" :key="cost.id || idx" class="zd-pv-kv">
                <span class="zd-pv-k">{{ cost.name || cost.title || cost.description || 'Expense' }}</span>
                <span class="zd-pv-v">{{ formatMoney(cost.price || cost.amount || cost.total || 0) }}</span>
              </div>
              <div v-if="displayLandedCost !== '—'" class="zd-pv-kv zd-pv-kv-total">
                <strong>Total Landed Cost</strong>
                <strong>{{ displayLandedCost }}</strong>
              </div>
              <div v-if="displayLandedCost === '—' && expensesList.length === 0" class="zd-pv-empty">No expenses added yet.</div>
            </div>
          </div>

          <div class="zd-pv-card">
            <div class="zd-pv-card-head">
              <h6>Purchase Documents</h6>
              <button type="button" class="zd-pv-outline-xs" @click="openFullDetails">+ Add Document</button>
            </div>
            <div v-if="purchaseDocuments.length > 0" class="zd-pv-doc-list">
              <div v-for="(doc, idx) in purchaseDocuments" :key="idx" class="zd-pv-doc-row">
                <span><i class="bx bxs-file-pdf text-danger mr-50"></i>{{ doc.label }}</span>
                <a
                  :href="parseAbsoluteOrRelativeUrl(doc.url)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="zd-pv-link-btn"
                >
                  View <i class="bx bx-link-external"></i>
                </a>
              </div>
            </div>
            <div v-else class="zd-pv-empty">No purchase documents uploaded.</div>
          </div>
        </div>

        <!-- ==================== TAB: ACTIVITY ==================== -->
        <div v-show="activeTab === 'activity'" class="zd-pv-stack">
          <div class="zd-pv-grid-4">
            <div class="zd-pv-mini-stat">
              <i class="bx bx-group text-primary"></i>
              <div>
                <strong>{{ leads.length }}</strong>
                <span>Total Leads</span>
              </div>
            </div>
            <div class="zd-pv-mini-stat">
              <i class="bx bx-briefcase text-warning"></i>
              <div>
                <strong>{{ deals.length }}</strong>
                <span>Deals</span>
              </div>
            </div>
            <div class="zd-pv-mini-stat">
              <i class="bx bx-note text-info"></i>
              <div>
                <strong>{{ all_notes.length }}</strong>
                <span>Notes</span>
              </div>
            </div>
            <div class="zd-pv-mini-stat">
              <i class="bx bx-check-shield text-success"></i>
              <div>
                <strong>{{ dviStats.total }}</strong>
                <span>DVI Points</span>
              </div>
            </div>
          </div>

          <div class="zd-pv-filter-bar">
            <select v-model="activityFilter" class="zd-pv-mini-select">
              <option value="all">All Activity</option>
              <option value="lead">Leads</option>
              <option value="deal">Deals</option>
              <option value="note">Notes</option>
            </select>
            <div class="zd-pv-search-box">
              <i class="bx bx-search"></i>
              <input
                v-model="activitySearch"
                type="text"
                placeholder="Search activity..."
              />
            </div>
          </div>

          <div v-if="filteredActivities.length > 0" class="zd-pv-card">
            <div v-for="(act, idx) in filteredActivities" :key="idx" class="zd-pv-act-row">
              <span class="zd-pv-act-time">{{ act.time }}</span>
              <span class="zd-pv-act-icon" :class="'is-' + act.type">
                <i :class="act.icon"></i>
              </span>
              <div class="zd-pv-act-body">
                <strong>{{ act.title }}</strong>
                <span v-if="act.subtitle">{{ act.subtitle }}</span>
              </div>
              <span class="zd-pv-act-avatar">{{ act.initials }}</span>
            </div>
          </div>
          <div v-else class="zd-pv-card zd-pv-empty">
            No matching activity found for this vehicle.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
const moment = require("moment");
import { mapGetters } from "vuex";
import VueEasyLightbox from "vue-easy-lightbox";
import Toast from "../../library/Toast";

export default {
  name: "InventoryPreviewPanel",
  components: {
    VueEasyLightbox,
  },
  props: {
    item: {
      type: Object,
      required: true,
    },
    app_metadata: {
      type: Object,
      required: false,
      default: () => ({}),
    },
    time_zone: {
      type: String,
      required: false,
      default: "Canada/Eastern",
    },
    placeholder_image: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      activeTab: "overview",
      tabs: [
        { key: "overview", label: "Overview" },
        { key: "pricing", label: "Pricing & History" },
        { key: "timeline", label: "Timeline" },
        { key: "marketing", label: "Marketing" },
        { key: "dvi", label: "DVI" },
        { key: "purchase", label: "Purchase" },
        { key: "activity", label: "Activity" },
      ],
      headerOffset: 64,
      currentImageIndex: 0,
      lightboxVisible: false,
      moreMenuOpen: false,
      showCostDetails: false,
      editingField: null,
      savingField: "",
      editPriceValue: "",
      editSpecialPriceValue: "",
      editOdometerValue: "",
      editOdometerUnit: "KM",
      locationsList: [],
      fullShowData: null,
      timelineFilter: "all",
      activityFilter: "all",
      activitySearch: "",
      galleryList: [],
      files: [],
      deals: [],
      all_notes: [],
      leads: [],
      expensesList: [],
      inspectionCheckpoints: [],
      dviListing: [],
      selectedDviId: null,
      dviRenderItems: [],
      auditLogs: [],
      auditLoading: false,
      auditPage: 1,
      auditHasMore: false,
      purchaseData: {},
      hasPurchaseInfo: false,
      disclosures: {
        brand: "",
        certified: "",
        rebuilt_status: "No",
        accident_history: "No",
        lien_status: "Clear",
        complete_disclosure: "",
      },
      formData: {
        vin: "",
        year: "",
        make: "",
        model: "",
        trim: "",
        body_type: "",
        exterior_color: "",
        interior_color: "",
        engine: "",
        litres: "",
        transmission: "",
        drivetrain: "",
        odometer: "",
        km_miles: "KM",
        price: "",
        special_price: "",
        special_price_on: "",
        selling_price_numeric: "",
        status: "",
        sub_status: "",
        stock_no: "",
        stock_date: "",
        vehicle_type: "",
        door: "",
        passengers: "",
        fuel_type: "",
        fuel_city: "",
        fuel_hwy: "",
        location: "",
        page_url: "",
        vehicle_description: "",
        vehicle_tags: [],
        syndication: [],
        created_at: "",
        updated_at: "",
        feed_id: "",
      },
      loadingDetails: false,
    };
  },
  computed: {
    ...mapGetters("inventoryView", ["getStatuses", "getSubStatues"]),
    statusOptions() {
      const list = Array.isArray(this.getStatuses) && this.getStatuses.length
        ? [...this.getStatuses]
        : ["Instock", "Sold", "Archive", "Unpublished"];
      if (this.formData.status && !list.includes(this.formData.status)) {
        list.unshift(this.formData.status);
      }
      return list;
    },
    subStatusOptions() {
      const list = Array.isArray(this.getSubStatues) && this.getSubStatues.length
        ? [...this.getSubStatues]
        : ["Available For Sale", "Reconditioning", "Deal Pending", "Coming Soon"];
      if (this.formData.sub_status && !list.includes(this.formData.sub_status)) {
        list.unshift(this.formData.sub_status);
      }
      return list;
    },
    locationOptions() {
      const list = [...this.locationsList];
      if (this.formData.location && !list.includes(this.formData.location)) {
        list.unshift(this.formData.location);
      }
      return list;
    },
    vehicleTitle() {
      const parts = [this.displayYear, this.displayMake, this.displayModel, this.displayTrim].filter(Boolean);
      return parts.join(" ").trim() || "Vehicle Details";
    },
    displayYear() {
      return this.formData.year || this.item.year || "";
    },
    displayMake() {
      return this.formData.make || this.item.make || "";
    },
    displayModel() {
      return this.formData.model || this.item.model || "";
    },
    displayTrim() {
      return this.formData.trim || this.item.trim || "";
    },
    displayStockNo() {
      return this.formData.stock_no || this.item.stock_no || "—";
    },
    displayVin() {
      return this.formData.vin || this.item.vin || "—";
    },
    displayExteriorColor() {
      return this.formData.exterior_color || this.item.exterior_color || "—";
    },
    displayInteriorColor() {
      return this.formData.interior_color || this.item.interior_color || "—";
    },
    displayEngine() {
      const eng = this.formData.engine || this.item.engine || "";
      const lit = this.formData.litres || this.item.litres || "";
      if (eng && lit && !String(eng).includes(String(lit))) {
        return `${lit}L ${eng}`;
      }
      return eng || (lit ? `${lit}L` : "—");
    },
    displayTransmission() {
      return this.formData.transmission || this.item.transmission || "—";
    },
    displayDrivetrain() {
      return this.formData.drivetrain || this.item.drivetrain || "—";
    },
    displayFuelType() {
      return this.formData.fuel_type || this.item.fuel_type || "—";
    },
    displayLocation() {
      return this.formData.location || this.item.location || "";
    },
    displaySubStatus() {
      return this.formData.sub_status || this.item.sub_status || "";
    },
    displayOdometer() {
      const odo =
        this.formData.odometer != null && this.formData.odometer !== ""
          ? this.formData.odometer
          : this.item.odometer;
      if (odo == null || odo === "") return "—";
      const metric = this.formData.km_miles || this.item.km_miles || "KM";
      const num = Number(odo);
      return !isNaN(num) ? `${num.toLocaleString()} ${metric}` : `${odo} ${metric}`;
    },
    regularPriceNumber() {
      const p = this.formData.price || this.item.price || this.item.selling_price || 0;
      const n = Number(String(p).replace(/[^0-9.-]/g, ""));
      return isNaN(n) ? 0 : n;
    },
    specialPriceNumber() {
      const on = this.formData.special_price_on || this.item.special_price_on;
      const p = this.formData.special_price || this.item.special_price;
      if (!p || (on !== undefined && String(on) === "0")) return 0;
      const n = Number(String(p).replace(/[^0-9.-]/g, ""));
      return isNaN(n) ? 0 : n;
    },
    effectiveSellingPrice() {
      return this.specialPriceNumber > 0 ? this.specialPriceNumber : this.regularPriceNumber;
    },
    displayRegularPrice() {
      return this.regularPriceNumber > 0 ? this.formatMoney(this.regularPriceNumber) : "—";
    },
    displaySpecialPrice() {
      return this.specialPriceNumber > 0 ? this.formatMoney(this.specialPriceNumber) : "—";
    },
    purchaseBasePrice() {
      const p = Number(this.purchaseData.price || 0);
      return isNaN(p) ? 0 : p;
    },
    expensesTotal() {
      return this.expensesList.reduce((sum, c) => {
        const val = Number(c.price || c.amount || c.total || 0);
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
    },
    landedCostValue() {
      return this.purchaseBasePrice + this.expensesTotal;
    },
    displayLandedCost() {
      return this.landedCostValue > 0 ? this.formatMoney(this.landedCostValue) : "—";
    },
    grossProfitValue() {
      if (this.effectiveSellingPrice <= 0 || this.landedCostValue <= 0) return 0;
      return this.effectiveSellingPrice - this.landedCostValue;
    },
    displayGrossProfit() {
      if (this.effectiveSellingPrice <= 0 || this.landedCostValue <= 0) return "—";
      return this.formatMoney(this.grossProfitValue);
    },
    displayMarginPercent() {
      if (this.effectiveSellingPrice <= 0 || this.landedCostValue <= 0) return "—";
      return `${((this.grossProfitValue / this.effectiveSellingPrice) * 100).toFixed(1)}%`;
    },
    displayCreatedAt() {
      const dt = this.formData.created_at || this.item.created_at;
      return dt ? this.formatDateTime(dt) : "—";
    },
    displayLastSync() {
      const dt = this.formData.updated_at || this.item.updated_at || this.item.created_at;
      return dt ? this.formatDateTime(dt) : "—";
    },
    displayStockDate() {
      const dt = this.formData.stock_date || this.item.stock_date || this.formData.created_at || this.item.created_at;
      return dt ? this.formatDate(dt) : "—";
    },
    displayFeedId() {
      return this.item.feed_id || (this.item.inventory_id ? `AT-${this.item.inventory_id}` : "—");
    },
    displayStatusText() {
      const status = this.formData.status || this.item.status || "Instock";
      if (status === "Instock") return "In Stock";
      if (status === "Archive" || status === "Unpublished") return "Not Advertised";
      return status;
    },
    statusBadgeClass() {
      const text = `${this.displayStatusText} ${this.displaySubStatus}`.toLowerCase();
      if (text.includes("attention") || text.includes("missing")) return "badge-attention";
      if (text.includes("recon") || text.includes("detail") || text.includes("pending")) return "badge-pending";
      if (text.includes("sold") || text.includes("hold")) return "badge-sold";
      if (text.includes("not advertised") || text.includes("archive") || text.includes("unpub")) return "badge-not-advertised";
      return "badge-active";
    },
    realImageUrls() {
      const urls = [];
      if (this.galleryList && this.galleryList.length > 0) {
        this.galleryList.forEach((g) => {
          if (g && (g.active == null || g.active === "1" || g.active === 1)) {
            const url = g.image_url || g.url;
            if (url) {
              urls.push(this.$helpers.parseAbsoluteOrRelativeUrl(window.global.cdn, url));
            }
          }
        });
      }
      if (urls.length === 0 && this.item.image_urls) {
        this.item.image_urls.split(";").forEach((p) => {
          const trimmed = p.trim();
          if (trimmed) {
            urls.push(this.$helpers.parseAbsoluteOrRelativeUrl(window.global.cdn, trimmed));
          }
        });
      }
      return urls;
    },
    realPhotoCount() {
      return this.realImageUrls.length;
    },
    hasRealPhotos() {
      return this.realPhotoCount > 0;
    },
    galleryImageUrls() {
      if (this.hasRealPhotos) return this.realImageUrls;
      return [this.placeholder_image || "/app-assets/images/slider/01.jpg"];
    },
    mosaicSidePhotos() {
      if (this.realImageUrls.length <= 1) return [];
      return this.realImageUrls.slice(1, 5);
    },
    extraPhotosCount() {
      return Math.max(0, this.realImageUrls.length - 5);
    },
    canShowVdp() {
      const status = this.formData.status || (this.item && this.item.status);
      const url = this.formData.page_url || (this.item && this.item.page_url);
      return status === "Instock" && !!url;
    },
    hasCarfaxLink() {
      const h = (f) => (f && f.header ? f.header.toLowerCase() : "");
      return !!(
        this.files.find((f) => f && f.file_url && (h(f).includes("carfax") || h(f).includes("history"))) ||
        (this.item && this.item.carfax_url)
      );
    },
    hasRepairLink() {
      const h = (f) => (f && f.header ? f.header.toLowerCase() : "");
      return !!this.files.find((f) => f && f.file_url && (h(f).includes("repair") || h(f).includes("inspection")));
    },
    otherFiles() {
      const header = (f) => (f && f.header ? f.header.toLowerCase() : "");
      const carfax = this.files.find((f) => header(f).includes("carfax") || header(f).includes("history"));
      const repair = this.files.find((f) => header(f).includes("repair") || header(f).includes("inspection"));
      return this.files.filter((f) => f && f.file_url && f !== carfax && f !== repair);
    },
    syndicationList() {
      const s = this.formData.syndication;
      if (Array.isArray(s)) return s.filter(Boolean);
      return [];
    },
    vehicleTagsList() {
      const t = this.formData.vehicle_tags;
      if (Array.isArray(t)) return t.filter(Boolean);
      return [];
    },
    dviIsComplete() {
      return this.dviListing.some((d) => String(d.status || "").toUpperCase() === "COMPLETE");
    },
    dviSourceItems() {
      return this.dviRenderItems.length > 0 ? this.dviRenderItems : this.inspectionCheckpoints;
    },
    dviStats() {
      let good = 0;
      let monitor = 0;
      let repair = 0;
      this.dviSourceItems.forEach((chk) => {
        const val = String(chk.status || chk.answer || chk.selected || "").toLowerCase();
        if (val.includes("fail") || val.includes("repair") || val.includes("bad") || val.includes("red")) {
          repair++;
        } else if (val.includes("monitor") || val.includes("warn") || val.includes("amber") || val.includes("yellow") || val.includes("attention")) {
          monitor++;
        } else if (val) {
          good++;
        }
      });
      return { good, monitor, repair, total: this.dviSourceItems.length };
    },
    dviRepairItems() {
      return this.dviSourceItems
        .filter((chk) => {
          const val = String(chk.status || chk.answer || chk.selected || "").toLowerCase();
          return val.includes("fail") || val.includes("repair") || val.includes("bad") || val.includes("red");
        })
        .map((chk) => ({
          area: chk.category || chk.section || chk.area || "DVI",
          item: chk.title || chk.question || chk.name || "Item",
        }));
    },
    dviMonitorItems() {
      return this.dviSourceItems
        .filter((chk) => {
          const val = String(chk.status || chk.answer || chk.selected || "").toLowerCase();
          return val.includes("monitor") || val.includes("warn") || val.includes("amber") || val.includes("yellow") || val.includes("attention");
        })
        .map((chk) => ({
          area: chk.category || chk.section || chk.area || "DVI",
          item: chk.title || chk.question || chk.name || "Item",
        }));
    },
    purchaseVendorName() {
      if (this.purchaseData.company_name) return this.purchaseData.company_name;
      const full = `${this.purchaseData.first_name || ""} ${this.purchaseData.last_name || ""}`.trim();
      return full || "";
    },
    purchaseLocation() {
      return [this.purchaseData.city, this.purchaseData.province].filter(Boolean).join(", ");
    },
    purchaseDocuments() {
      const docs = [];
      const addIf = (url, label) => {
        if (url) docs.push({ url, label });
      };
      addIf(this.purchaseData.purchase_receipt_url, "Purchase Receipt");
      addIf(this.purchaseData.ownership_title_url, "Ownership / Title");
      addIf(this.purchaseData.title_transfer_proof_url, "Title Transfer Proof");
      addIf(this.purchaseData.lien_paid_proof_url, "Lien Paid Proof");
      addIf(this.purchaseData.url, "Purchase Document");
      return docs;
    },
    timelineSteps() {
      return [
        { label: "Purchased", date: this.purchaseData.purchase_date ? this.formatDate(this.purchaseData.purchase_date) : "", done: !!this.purchaseData.purchase_date },
        { label: "Stocked", date: this.displayStockDate !== "—" ? this.displayStockDate : "", done: this.displayStockDate !== "—" },
        { label: "DVI", date: this.dviStats.total > 0 ? `${this.dviStats.total} pts` : "", done: this.dviStats.total > 0 },
        { label: "Frontline", date: this.item.visibility == "1" ? "Live" : "", done: this.item.visibility == "1" },
      ];
    },
    filteredTimelineEvents() {
      let events = [];

      if (this.auditLogs.length > 0) {
        events = this.auditLogs.map((log) => {
          const dt = log.created_at || log.timestamp || log.date || "";
          const formattedDate = dt ? this.formatDateTime(dt) : "—";
          const action = String(log.action || log.event || "UPDATE").toLowerCase();
          const sub = log.sub_module ? this.humanizeKey(log.sub_module) : "";
          const fields = Array.isArray(log.changed_fields) ? log.changed_fields : [];

          let title = log.title || log.description || "";
          if (!title) {
            if (fields.length === 1) {
              title = `${this.humanizeKey(fields[0])} ${action === "create" ? "added" : "changed"}`;
            } else if (sub) {
              title = `${sub} ${action}`;
            } else {
              title = `Inventory ${action}`;
            }
          }

          let detail = "";
          if (log.changes && typeof log.changes === "object") {
            const parts = [];
            const entries = Array.isArray(log.changes)
              ? log.changes.map((c) => [c.field || "", c])
              : Object.entries(log.changes);
            entries.slice(0, 3).forEach(([field, val]) => {
              if (val && typeof val === "object" && ("old" in val || "new" in val)) {
                const oldV = val.old !== undefined && val.old !== null && val.old !== "" ? val.old : "—";
                const newV = val.new !== undefined && val.new !== null && val.new !== "" ? val.new : "—";
                parts.push(`${field ? this.humanizeKey(field) + ": " : ""}${oldV} → ${newV}`);
              } else if (field) {
                parts.push(this.humanizeKey(field));
              }
            });
            detail = parts.join(", ");
          } else if (fields.length > 1) {
            detail = fields.slice(0, 4).map((f) => this.humanizeKey(f)).join(", ");
          }

          const actor =
            log.user_name ||
            log.actor_name ||
            (log.actor && log.actor.name) ||
            (log.user && log.user.name) ||
            log.created_by_name ||
            "";

          const typeText = `${title} ${sub} ${fields.join(" ")}`.toLowerCase();
          let type = "other";
          if (typeText.includes("price")) type = "price";
          else if (typeText.includes("status")) type = "status";
          else if (typeText.includes("deal")) type = "deal";
          else if (typeText.includes("note")) type = "note";

          return { type, date: formattedDate, title, detail, actor };
        });
      } else {
        if (this.purchaseData.purchase_date) {
          events.push({ type: "purchase", date: this.formatDate(this.purchaseData.purchase_date), title: "Vehicle purchased", detail: this.purchaseVendorName, actor: "" });
        }
        if (this.formData.created_at || this.item.created_at) {
          events.push({ type: "created", date: this.displayCreatedAt, title: "Added to inventory", detail: this.displayStockNo, actor: "" });
        }
        this.deals.forEach((d) => {
          events.push({ type: "deal", date: this.formatDateTime(d.date || d.created_at), title: `Deal (${d.status || "Active"})`, detail: this.getDealCustomerName(d), actor: "" });
        });
        this.all_notes.forEach((n) => {
          events.push({ type: "note", date: this.formatDateTime(n.updated_at || n.created_at), title: n.title || "Note added", detail: n.description, actor: "" });
        });
      }

      if (this.timelineFilter === "all") return events;
      return events.filter((e) => e.type === this.timelineFilter);
    },
    filteredActivities() {
      const list = [];
      this.leads.forEach((l) => {
        const name = `${l.first_name || ""} ${l.last_name || ""}`.trim() || l.email || "Lead";
        list.push({
          type: "lead",
          icon: "bx bx-envelope",
          time: this.formatDateTime(l.created_at || l.updated_at),
          title: `Lead Inquiry — ${name}`,
          subtitle: l.lead_source || l.source || "Website Lead",
          initials: this.getInitials(name),
        });
      });
      this.deals.forEach((d) => {
        const name = this.getDealCustomerName(d);
        list.push({
          type: "deal",
          icon: "bx bx-purchase-tag",
          time: this.formatDateTime(d.date || d.created_at),
          title: `Deal ${d.status || ""}`.trim(),
          subtitle: `${d.type || "Deal"} • ${name}`,
          initials: this.getInitials(name),
        });
      });
      this.all_notes.forEach((n) => {
        list.push({
          type: "note",
          icon: "bx bx-note",
          time: this.formatDateTime(n.updated_at || n.created_at),
          title: n.title || "Note",
          subtitle: n.description || "",
          initials: "NT",
        });
      });

      return list.filter((a) => {
        if (this.activityFilter !== "all" && a.type !== this.activityFilter) return false;
        if (this.activitySearch.trim()) {
          const q = this.activitySearch.toLowerCase();
          return `${a.title} ${a.subtitle}`.toLowerCase().includes(q);
        }
        return true;
      });
    },
  },
  watch: {
    activeTab() {
      if (this.$refs.scrollContainer) this.$refs.scrollContainer.scrollLeft = 0;
    },
    item: {
      immediate: true,
      handler(newItem) {
        if (newItem && newItem.inventory_id) {
          this.moreMenuOpen = false;
          this.initVehicleData(newItem);
          this.loadAllVehicleDetails(newItem.inventory_id, newItem.stock_no);
        }
      },
    },
  },
  mounted() {
    this.measureHeader();
    this.getLocations();
    window.addEventListener("resize", this.measureHeader);
    window.addEventListener("click", this.closeMoreMenu);
  },
  beforeUnmount() {
    window.removeEventListener("resize", this.measureHeader);
    window.removeEventListener("click", this.closeMoreMenu);
  },
  methods: {
    closeMoreMenu() {
      this.moreMenuOpen = false;
    },
    measureHeader() {
      const header = document.querySelector(".main-header-navbar");
      const bottom = header ? Math.round(header.getBoundingClientRect().bottom) : 0;
      this.headerOffset = bottom > 0 ? bottom : 64;
    },
    initVehicleData(item) {
      this.currentImageIndex = 0;
      this.editingField = null;
      this.fullShowData = null;
      for (const key in this.formData) {
        if (item[key] !== undefined) {
          this.formData[key] = item[key];
        }
      }
    },
    getLocations() {
      axios
        .get(`${window.location.origin}/api/business/location/active`, {
          headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        })
        .then(({ data }) => {
          if (data && Array.isArray(data.locations)) {
            this.locationsList = data.locations.map((l) => l.name).filter(Boolean);
          }
        })
        .catch(() => {});
    },
    startPriceEdit() {
      this.editPriceValue = this.regularPriceNumber || "";
      this.editingField = "price";
    },
    commitPriceEdit() {
      const val = String(this.editPriceValue ?? "").trim();
      this.editingField = null;
      this.saveQuickFields({ price: val });
    },
    startSpecialPriceEdit() {
      this.editSpecialPriceValue = this.specialPriceNumber || "";
      this.editingField = "special_price";
    },
    commitSpecialPriceEdit() {
      const val = String(this.editSpecialPriceValue ?? "").trim();
      this.editingField = null;
      this.saveQuickFields({
        special_price: val,
        special_price_on: val && Number(val) > 0 ? "1" : "0",
      });
    },
    startOdometerEdit() {
      this.editOdometerValue =
        this.formData.odometer != null && this.formData.odometer !== ""
          ? this.formData.odometer
          : this.item.odometer || "";
      this.editOdometerUnit = this.formData.km_miles || this.item.km_miles || "KM";
      this.editingField = "odometer";
    },
    commitOdometerEdit() {
      const val = String(this.editOdometerValue ?? "").trim();
      this.editingField = null;
      this.saveQuickFields({
        odometer: val,
        km_miles: this.editOdometerUnit || "KM",
      });
    },
    async saveQuickFields(updates) {
      const id = this.item && this.item.inventory_id;
      if (!id) return;
      const firstKey = Object.keys(updates)[0] || "saving";
      this.savingField = firstKey;

      try {
        // Ensure we have full vehicle payload before updating so no field is cleared
        let baseData = this.fullShowData;
        if (!baseData) {
          const { data } = await axios.get(
            `${window.location.origin}/api/business/inventory/show/${id}`,
            { headers: { Authorization: "Bearer " + window.$cookies.get("_token") } }
          );
          baseData = data || {};
          this.fullShowData = baseData;
        }

        const merged = { ...baseData, ...updates };
        const fd = new FormData();
        const scalarKeys = [
          "vin_company", "vin", "vindisplay", "stock_no", "stock_date", "status", "sub_status",
          "feature_listing", "vehicle_type", "visibility", "title", "year", "make", "model", "trim",
          "body_type", "door", "engine", "litres", "transmission", "drivetrain", "passengers",
          "odometer", "km_miles", "fuel_type", "fuel_city", "fuel_hwy", "exterior_color",
          "interior_color", "price", "hide_price", "special_price_on", "special_price",
          "special_price_type", "special_price_date", "special_price_time", "show_stripe",
          "financing_on", "financing_special", "downpayment", "interest_rate", "term",
          "payment_frequency", "location", "vehicle_description", "kijiji_category",
          "autotrader_category", "facebook_category", "kijijinpv_category", "page_url",
        ];
        const arrayKeys = ["vehicle_tags", "internal_tags", "custom_features", "syndication"];
        const objectKeys = ["technical_specification", "generic_equipment", "standard", "optional"];

        scalarKeys.forEach((key) => {
          if (merged[key] !== undefined && merged[key] !== null) {
            if (key === "stock_date" && merged[key]) {
              const m = moment(merged[key], ["YYYY-MM-DD", "MM/DD/YYYY", moment.ISO_8601]);
              fd.append(key, m.isValid() ? m.format("MM/DD/YYYY") : merged[key]);
            } else if (key === "special_price_date") {
              const m = moment(merged[key], ["YYYY-MM-DD HH:mm:ss", "MM/DD/YYYY HH:mm", "MM/DD/YYYY", moment.ISO_8601]);
              if (m.isValid()) fd.append(key, m.format("MM/DD/YYYY HH:mm"));
            } else {
              fd.append(key, merged[key]);
            }
          }
        });

        arrayKeys.forEach((key) => {
          let val = merged[key];
          if (typeof val === "string") {
            try { val = JSON.parse(val); } catch (e) { val = []; }
          }
          fd.append(key, JSON.stringify(Array.isArray(val) ? val : []));
        });

        objectKeys.forEach((key) => {
          let val = merged[key];
          if (typeof val === "string") {
            try { val = JSON.parse(val); } catch (e) { val = null; }
          }
          if (val && typeof val === "object" && Object.keys(val).length > 0) {
            fd.append(key, JSON.stringify(val));
          }
        });

        await axios({
          method: "post",
          url: `${window.location.origin}/api/business/inventory/update/${id}`,
          data: fd,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
            "Content-Type": "multipart/form-data",
          },
        });

        Object.assign(this.formData, updates);
        Object.assign(this.item, updates);
        if (this.fullShowData) Object.assign(this.fullShowData, updates);
        Event.fire("refresh_inventory");

        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          position: "top-end",
          timer: 2000,
          title: "Vehicle updated",
        });
      } catch (e) {
        this.$swal({
          showConfirmButton: false,
          icon: "error",
          toast: true,
          position: "top-end",
          timer: 3000,
          title: "Unable to update vehicle",
        });
      } finally {
        this.savingField = "";
      }
    },
    openLightboxAt(idx) {
      this.currentImageIndex = idx;
      this.lightboxVisible = true;
    },
    openFullDetails() {
      if (this.item && this.item.inventory_id) {
        this.$router.push({
          name: "inventory-update",
          params: { id: String(this.item.inventory_id) },
        });
      }
    },
    handleImageError(e) {
      const fallback = this.placeholder_image || "/app-assets/images/slider/01.jpg";
      if (e.target.src !== fallback) {
        e.target.src = fallback;
      }
    },
    doCopy(text) {
      if (!text || text === "—") return;
      this.$helpers.doCopy(this, text);
    },
    formatMoney(val) {
      const num = Number(val || 0);
      if (isNaN(num)) return val;
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(num);
    },
    getInitials(name) {
      const parts = String(name || "").trim().split(/\s+/);
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return String(name || "Z").slice(0, 2).toUpperCase();
    },
    async openVdpInNewTab() {
      const directUrl = (this.formData && this.formData.page_url) || (this.item && this.item.page_url);
      if (directUrl) {
        window.open(directUrl, "_blank", "noopener,noreferrer");
        return;
      }
      if (this.item && this.item.inventory_id) {
        try {
          const { data } = await axios.get(
            `${window.location.origin}/api/business/inventory/show/${this.item.inventory_id}`,
            { headers: { Authorization: "Bearer " + window.$cookies.get("_token") } }
          );
          if (data && data.page_url) {
            this.formData.page_url = data.page_url;
            window.open(data.page_url, "_blank", "noopener,noreferrer");
            return;
          }
        } catch (e) {}
      }
      this.$swal({
        showConfirmButton: false,
        icon: "info",
        toast: true,
        position: "top-end",
        timer: 3000,
        title: "Website URL is not available for this vehicle.",
      });
    },
    openCarfaxReport() {
      const carfaxFile = this.files.find(
        (f) => f.header && (f.header.toLowerCase().includes("carfax") || f.header.toLowerCase().includes("history"))
      );
      if (carfaxFile && carfaxFile.file_url) {
        window.open(this.parseAbsoluteOrRelativeUrl(carfaxFile.file_url), "_blank");
        return;
      }
      if (this.item.carfax_url) {
        window.open(this.item.carfax_url, "_blank");
        return;
      }
      this.$swal({
        showConfirmButton: false,
        icon: "info",
        toast: true,
        timer: 3000,
        position: "bottom",
        title: "No Carfax report document attached for this vehicle.",
      });
    },
    openRepairReport() {
      const repairFile = this.files.find(
        (f) => f.header && (f.header.toLowerCase().includes("repair") || f.header.toLowerCase().includes("inspection"))
      );
      if (repairFile && repairFile.file_url) {
        window.open(this.parseAbsoluteOrRelativeUrl(repairFile.file_url), "_blank");
        return;
      }
      this.$swal({
        showConfirmButton: false,
        icon: "info",
        toast: true,
        timer: 3000,
        position: "bottom",
        title: "No Repair Report document attached for this vehicle.",
      });
    },
    downloadWindowSticker() {
      const inventory_id = this.item.inventory_id;
      const toast = new Toast("Downloading Window Sticker...");
      toast.fire();
      axios({
        method: "get",
        responseType: "blob",
        url: `${window.location.origin}/api/business/inventory/sticker/v2/${inventory_id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then((response) => {
          const file = new Blob([response.data], { type: "application/pdf" });
          const fileURL = URL.createObjectURL(file);
          window.open(fileURL, "_blank");
          toast.close();
        })
        .catch(() => {
          toast.fail("Unable to retrieve window sticker.");
        });
    },
    parseAbsoluteOrRelativeUrl(file_url) {
      return this.$helpers.parseAbsoluteOrRelativeUrl(window.global.cdn, file_url);
    },
    humanizeKey(key) {
      return String(key || "")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
    },
    openDviReport() {
      if (this.selectedDviId) {
        this.$router.push({ name: "dvi-update", params: { id: this.selectedDviId } });
      } else {
        this.openFullDetails();
      }
    },
    fetchDviDetails(dviId) {
      if (!dviId) {
        this.dviRenderItems = [];
        return;
      }
      axios
        .get(`${window.location.origin}/api/business/dvi/render/${dviId}`, {
          headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        })
        .then(({ data }) => {
          if (data && Array.isArray(data.items)) {
            this.dviRenderItems = data.items;
          } else {
            this.dviRenderItems = [];
          }
        })
        .catch(() => {
          this.dviRenderItems = [];
        });
    },
    downloadDviPdf(dviId) {
      if (!dviId) return;
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/dvi/pdf/dvi-complete/generate/${dviId}`,
        responseType: "blob",
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
      })
        .then((response) => {
          const blob = new Blob([response.data], { type: response.headers["content-type"] || "application/pdf" });
          const url = window.URL.createObjectURL(blob);
          window.open(url, "_blank");
        })
        .catch(() => {});
    },
    fetchAuditLogs(id, page = 1, append = false) {
      if (!id) return;
      this.auditLoading = true;
      const authHeader = { Authorization: "Bearer " + window.$cookies.get("_token") };
      axios
        .get(`${window.location.origin}/api/business/audit-logs/inventory/main_entity/${id}?page=${page}`, {
          headers: authHeader,
        })
        .then(({ data }) => {
          const rows = Array.isArray(data)
            ? data
            : (data && (data.data || data.logs || data.audit_logs || data.items)) || [];
          this.auditLogs = append ? [...this.auditLogs, ...rows] : rows;
          this.auditPage = page;
          if (data && !Array.isArray(data)) {
            this.auditHasMore = Boolean(
              (data.pager && data.pager.next) ||
              data.next_page_url ||
              data.has_more ||
              (data.current_page && data.last_page && data.current_page < data.last_page) ||
              (data.meta && data.meta.current_page < data.meta.last_page)
            );
          } else {
            this.auditHasMore = false;
          }
        })
        .catch(() => {
          if (!append) this.auditLogs = [];
          this.auditHasMore = false;
        })
        .finally(() => {
          this.auditLoading = false;
        });
    },
    loadMoreAuditLogs() {
      if (this.item && this.item.inventory_id && !this.auditLoading) {
        this.fetchAuditLogs(this.item.inventory_id, this.auditPage + 1, true);
      }
    },
    formatDate(d) {
      if (!d) return "";
      return moment(d).isValid() ? moment(d).format("MMM D, YYYY") : d;
    },
    formatDateTime(dt) {
      if (!dt) return "";
      return moment(dt).isValid() ? moment(dt).format("MMM D, YYYY h:mm A") : dt;
    },
    getDealCustomerName(deal) {
      if (deal && deal.customers && deal.customers.length > 0) {
        const cust = deal.customers[0];
        if (cust && cust.details) {
          return `${cust.details.first_name || ""} ${cust.details.last_name || ""}`.trim() || "Customer";
        }
      }
      return "Customer";
    },
    async loadAllVehicleDetails(id, stockNo) {
      this.loadingDetails = true;
      const authHeader = { Authorization: "Bearer " + window.$cookies.get("_token") };
      const base = window.location.origin;

      this.galleryList = [];
      this.files = [];
      this.deals = [];
      this.all_notes = [];
      this.leads = [];
      this.expensesList = [];
      this.inspectionCheckpoints = [];
      this.dviListing = [];
      this.selectedDviId = null;
      this.dviRenderItems = [];
      this.auditLogs = [];
      this.auditPage = 1;
      this.auditHasMore = false;
      this.purchaseData = {};
      this.hasPurchaseInfo = false;

      this.fetchAuditLogs(id, 1, false);

      axios.get(`${base}/api/business/inventory/show/${id}`, { headers: authHeader })
        .then(({ data }) => {
          if (data) {
            this.fullShowData = data;
            for (const key in this.formData) {
              if (data[key] !== undefined && data[key] !== null) {
                this.formData[key] = data[key];
              }
            }
          }
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/image/${id}`, { headers: authHeader })
        .then(({ data }) => {
          if (data && data.gallery) this.galleryList = data.gallery;
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/file/${id}`, { headers: authHeader })
        .then(({ data }) => {
          if (data && data.files) this.files = data.files;
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/${id}/common/disclosures`, { headers: authHeader })
        .then(({ data }) => {
          if (Array.isArray(data)) {
            data.forEach((elem) => {
              if (elem && elem.question && elem.answer) {
                const k = elem.question.toLowerCase().replace(/ /g, "_");
                if (this.disclosures[k] !== undefined) {
                  this.disclosures[k] = elem.answer;
                }
              }
            });
          }
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/${id}/notes`, { headers: authHeader })
        .then(({ data }) => {
          if (data && data.all_notes) this.all_notes = data.all_notes;
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/${id}/deals`, { headers: authHeader })
        .then(({ data }) => {
          if (data && data.deals) this.deals = data.deals;
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/${id}/purchase`, { headers: authHeader })
        .then(({ data }) => {
          if (data && data.id != null) {
            this.purchaseData = data;
            this.hasPurchaseInfo = true;
          }
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/${id}/costs`, { headers: authHeader })
        .then(({ data }) => {
          if (Array.isArray(data)) this.expensesList = data;
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/${id}/common/internal-inspection`, { headers: authHeader })
        .then(({ data }) => {
          if (Array.isArray(data)) this.inspectionCheckpoints = data;
        })
        .catch(() => {});

      const stk = stockNo || (this.item && this.item.stock_no);
      if (stk) {
        axios.get(`${base}/api/business/dvi?all=true&paginate=false&zm_stock_no[]=${encodeURIComponent(stk)}`, { headers: authHeader })
          .then(({ data }) => {
            const list = (data && Array.isArray(data.digital_vehicle_inspection_listing))
              ? data.digital_vehicle_inspection_listing
              : [];
            this.dviListing = list;
            if (list.length > 0 && list[0].id) {
              this.selectedDviId = list[0].id;
              this.fetchDviDetails(list[0].id);
            }
          })
          .catch(() => {});

        axios.get(`${base}/api/business/leads/responses/filters?zm_stock_no[]=${encodeURIComponent(stk)}`, { headers: authHeader })
          .then(({ data }) => {
            if (Array.isArray(data)) this.leads = data;
            else if (data && Array.isArray(data.data)) this.leads = data.data;
          })
          .catch(() => {});
      }

      this.loadingDetails = false;
    },
  },
};
</script>

<style scoped lang="scss">
.inventory-preview-panel {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 364px; /* 30% narrower than the previous 520px */
  max-width: 92vw;
  height: 100vh;
  max-height: 100vh;
  z-index: 1051;
  background: #ffffff;
  border-left: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  overflow: visible;
  box-shadow: -8px 0 30px rgba(15, 23, 42, 0.12);
  font-family: inherit;
}

.preview-sidebar-toggle {
  position: absolute;
  top: 50%;
  left: -36px;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  background-color: #2563eb;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top-left-radius: 8px;
  border-bottom-left-radius: 8px;
  box-shadow: -3px 0 8px rgba(0, 0, 0, 0.12);
  cursor: pointer;
  z-index: 10;

  i {
    font-size: 22.22px;
    color: #ffffff;
  }

  &:hover {
    background-color: #1d4ed8;
  }
}

/* Top Utility Bar */
.zd-pv-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 14px 2px;
  background: #ffffff;
  flex-shrink: 0;
}

.zd-pv-topbar-right {
  display: flex;
  align-items: center;
  gap: 6px;
}

.zd-pv-icon-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 16.16px;
  transition: all 0.15s ease;

  &:hover {
    background: #f8fafc;
    color: #0f172a;
    border-color: #cbd5e1;
  }

  &--plain {
    border-color: transparent;
    background: transparent;
    font-size: 20.2px;

    &:hover {
      background: #f1f5f9;
      border-color: transparent;
    }
  }
}

.preview-scroll-container {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 0;
  padding: 14px 16px 20px;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
  }
}

/* Header */
.zd-pv-header {
  margin-bottom: 12px;
}

.zd-pv-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 6px;
}

.zd-pv-title {
  margin: 0;
  font-size: 17.17px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.25;
}

.zd-pv-status-pill {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 11.615px;
  font-weight: 600;
  line-height: 1.2;

  .zd-pv-status-main {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .zd-pv-substatus {
    font-size: 10.1px;
    font-weight: 500;
    opacity: 0.85;
  }

  &.badge-active {
    background: #dcfce7;
    color: #166534;
    .zd-pv-status-dot { background: #16a34a; }
  }
  &.badge-pending {
    background: #fef3c7;
    color: #92400e;
    .zd-pv-status-dot { background: #d97706; }
  }
  &.badge-attention {
    background: #fee2e2;
    color: #991b1b;
    .zd-pv-status-dot { background: #dc2626; }
  }
  &.badge-sold {
    background: #e2e8f0;
    color: #334155;
    .zd-pv-status-dot { background: #64748b; }
  }
  &.badge-not-advertised {
    background: #f1f5f9;
    color: #475569;
    .zd-pv-status-dot { background: #94a3b8; }
  }
}

.zd-pv-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
}

.zd-pv-ids {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  font-size: 12.12px;
  color: #475569;
  margin-bottom: 10px;
}

.zd-pv-id-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.zd-pv-id-label {
  color: #64748b;
}

.zd-pv-id-val {
  color: #0f172a;
  font-weight: 600;
}

.zd-pv-copy-btn {
  border: 0;
  background: transparent;
  padding: 0 2px;
  color: #64748b;
  cursor: pointer;
  font-size: 13.13px;
  line-height: 1;

  &:hover {
    color: #2563eb;
  }
}

/* Mosaic Gallery */
.zd-pv-mosaic {
  display: grid;
  grid-template-columns: 1.65fr 1fr;
  gap: 6px;
  height: 156px;
  margin-bottom: 10px;

  &.is-single {
    grid-template-columns: 1fr;
  }
}

.zd-pv-mosaic-main {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  background: #f1f5f9;
  cursor: pointer;
  height: 100%;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;

    &.is-placeholder {
      object-fit: contain;
      background: #f8fafc;
      padding: 6px;
    }
  }
}

.zd-pv-photo-badge {
  position: absolute;
  left: 8px;
  bottom: 8px;
  background: rgba(15, 23, 42, 0.72);
  color: #ffffff;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 11.11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.zd-pv-mosaic-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 6px;
  height: 100%;
}

.zd-pv-mosaic-tile {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  background: #f1f5f9;
  cursor: pointer;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.zd-pv-mosaic-more {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.62);
  color: #ffffff;
  font-size: 13.13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Primary Actions */
.zd-pv-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.zd-pv-btn {
  height: 36px;
  border-radius: 8px;
  font-size: 13.13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  text-decoration: none !important;
  transition: all 0.15s ease;

  &--primary {
    flex: 1;
    background: #2563eb;
    color: #ffffff !important;
    border: 1px solid #2563eb;

    &:hover {
      background: #1d4ed8;
    }
  }

  &--outline {
    flex: 1;
    background: #ffffff;
    color: #1e293b;
    border: 1px solid #cbd5e1;

    &:hover {
      background: #f8fafc;
      border-color: #94a3b8;
    }
  }

  &--icon {
    width: 36px;
    padding: 0;
    background: #ffffff;
    color: #475569;
    border: 1px solid #cbd5e1;

    &:hover {
      background: #f8fafc;
    }
  }
}

.zd-pv-more-wrap {
  position: relative;
}

.zd-pv-more-menu {
  position: absolute;
  right: 0;
  top: 40px;
  min-width: 175px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.14);
  padding: 4px;
  z-index: 30;
  display: flex;
  flex-direction: column;

  button {
    border: 0;
    background: transparent;
    padding: 8px 10px;
    text-align: left;
    font-size: 12.625px;
    font-weight: 500;
    color: #1e293b;
    border-radius: 6px;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;

    &:hover {
      background: #eff6ff;
      color: #2563eb;
    }
  }
}

/* Horizontal Tabs */
.zd-pv-tabs {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 2px;
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 12px;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.zd-pv-tab {
  flex: 0 0 auto;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  padding: 8px 6px;
  font-size: 12.12px;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  white-space: nowrap;
  outline: none !important;
  box-shadow: none !important;
  transition: all 0.15s ease;

  &:hover {
    color: #0f172a;
  }

  &:focus {
    outline: none !important;
    box-shadow: none !important;
  }

  &.active {
    color: #2563eb;
    border-bottom-color: #2563eb;
  }
}

/* Cards & Content */
.zd-pv-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.zd-pv-summary-pills {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

.zd-pv-pill-card {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 9px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
  font-size: 11.11px;
  line-height: 1.25;

  i {
    font-size: 15.15px;
    margin-top: 1px;
    flex-shrink: 0;
  }

  .zd-pv-pill-text {
    display: flex;
    flex-direction: column;
    min-width: 0;

    strong {
      color: #0f172a;
      font-weight: 600;
    }
    span, a {
      color: #64748b;
      font-size: 10.605px;
    }
    a {
      color: #2563eb;
      text-decoration: none;
    }
  }
}

.zd-pv-grid-2 {
  display: grid;
  grid-template-columns: minmax(0, 1fr); /* stacked: the panel is narrow */
  gap: 10px;
}

.zd-pv-grid-4 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.zd-pv-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px;
}

.zd-pv-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;

  &--tight {
    justify-content: flex-start;
    gap: 6px;
  }

  h6 {
    margin: 0;
    font-size: 12.625px;
    font-weight: 700;
    color: #0f172a;
    display: flex;
    align-items: center;
  }
}

.zd-pv-eye-btn {
  border: 0;
  background: transparent;
  padding: 2px;
  color: #64748b;
  cursor: pointer;
  font-size: 15.15px;

  &:hover {
    color: #0f172a;
  }
}

.zd-pv-link-btn {
  border: 0;
  background: transparent;
  padding: 0;
  color: #2563eb;
  font-size: 12.12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}

.zd-pv-outline-xs {
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 11.615px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 6px;
  cursor: pointer;

  &:hover {
    background: #f8fafc;
  }
}

.zd-pv-kv-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.zd-pv-kv {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12.12px;
}

.zd-pv-kv-total {
  border-top: 1px solid #e2e8f0;
  padding-top: 8px;
  margin-top: 4px;
  font-size: 12.625px;
  color: #0f172a;
}

.zd-pv-k {
  color: #64748b;
}

.zd-pv-v {
  color: #0f172a;
  text-align: right;
}

.zd-pv-inline-box {
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 2px 8px;
  font-size: 11.615px;
  background: #ffffff;
  max-width: 138px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.zd-pv-price-edit {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.zd-pv-mini-edit {
  width: 22px;
  height: 22px;
  border: 1px solid #e2e8f0;
  border-radius: 5px;
  background: #ffffff;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12.12px;
  cursor: pointer;
  padding: 0;

  &:hover {
    color: #2563eb;
    border-color: #cbd5e1;
    background: #f8fafc;
  }

  &.is-save {
    color: #16a34a;
    border-color: #bbf7d0;
    background: #f0fdf4;
  }
}

.zd-pv-inline-select {
  height: 26px;
  max-width: 144px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 0 6px;
  font-size: 11.615px;
  font-weight: 600;
  color: #0f172a;
  background: #ffffff;
  cursor: pointer;
  outline: none;

  &:focus {
    border-color: #2563eb;
  }
}

.zd-pv-inline-edit-wrap {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.zd-pv-inline-input {
  width: 78px;
  height: 24px;
  border: 1px solid #2563eb;
  border-radius: 5px;
  padding: 0 6px;
  font-size: 12.12px;
  font-weight: 600;
  color: #0f172a;
  outline: none;
}

.zd-pv-saving {
  font-size: 11.11px;
  color: #2563eb;
  font-weight: 600;
}

.zd-pv-inline-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11.11px;
  font-weight: 600;

  &.badge-active { background: #dcfce7; color: #166534; .zd-pv-status-dot { background: #16a34a; } }
  &.badge-pending { background: #fef3c7; color: #92400e; .zd-pv-status-dot { background: #d97706; } }
  &.badge-attention { background: #fee2e2; color: #991b1b; .zd-pv-status-dot { background: #dc2626; } }
  &.badge-sold { background: #e2e8f0; color: #334155; .zd-pv-status-dot { background: #64748b; } }
  &.badge-not-advertised { background: #f1f5f9; color: #475569; .zd-pv-status-dot { background: #94a3b8; } }
}

.zd-pv-odo-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
}

.zd-pv-odo-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.625px;

  i {
    font-size: 17.17px;
    color: #475569;
  }
}

.zd-pv-odo-val {
  color: #0f172a;
  font-size: 13.13px;
}

.zd-pv-specs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px;
}

.zd-pv-spec {
  display: flex;
  flex-direction: column;
  font-size: 12.12px;

  span {
    color: #64748b;
    font-size: 11.11px;
  }
  strong {
    color: #0f172a;
    font-weight: 600;
  }
}

.zd-pv-mini-stat {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border: 1px solid #f1f5f9;
  border-radius: 8px;
  background: #f8fafc;

  i {
    font-size: 18.18px;
  }

  div {
    display: flex;
    flex-direction: column;
    line-height: 1.2;

    strong {
      font-size: 13.13px;
      color: #0f172a;
    }
    span {
      font-size: 10.605px;
      color: #64748b;
    }
  }
}

.zd-pv-disc-list {
  margin: 0;
  padding-left: 16px;
  font-size: 12.12px;
  color: #334155;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.zd-pv-doc-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.zd-pv-doc-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 8px;
  border-radius: 6px;
  background: #f8fafc;
  font-size: 12.12px;
  color: #1e293b;
}

.zd-pv-carfax-chip {
  display: inline-block;
  background: #0f172a;
  color: #ffffff;
  font-size: 9.595px;
  font-weight: 800;
  padding: 2px 5px;
  border-radius: 3px;
  letter-spacing: 0.4px;
}

.zd-pv-footer-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 14px;
  font-size: 11.11px;
  color: #94a3b8;
  margin: -4px 0 10px;
}

.zd-pv-big-price {
  font-size: 20.2px;
  font-weight: 800;
  color: #0f172a;
}

.zd-pv-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11.615px;

  th {
    text-align: left;
    color: #64748b;
    font-weight: 600;
    padding: 6px 8px;
    border-bottom: 1px solid #e2e8f0;
    background: #eff6ff;
  }

  td {
    padding: 7px 8px;
    color: #1e293b;
    border-bottom: 1px solid #f1f5f9;
  }
}

/* Timeline */
.zd-pv-stepper {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  text-align: center;
  padding: 6px 0;
}

.zd-pv-step {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;

  &:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 9px;
    left: calc(50% + 12px);
    width: calc(100% - 16px);
    height: 2px;
    background: #e2e8f0;
    z-index: 0;
  }

  &.is-done:not(:last-child)::after {
    background: #34d399;
  }

  .zd-pv-step-dot {
    position: relative;
    z-index: 1;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #e2e8f0;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13.13px;
    font-weight: 700;
    border: 2px solid #ffffff;
    box-shadow: 0 0 0 1.5px #cbd5e1;
  }

  &.is-done .zd-pv-step-dot {
    background: #10b981;
    box-shadow: 0 0 0 1.5px #6ee7b7;
  }

  .zd-pv-step-label {
    font-size: 11.11px;
    font-weight: 600;
    color: #0f172a;
  }

  .zd-pv-step-date {
    font-size: 10.1px;
    color: #64748b;
  }
}

.zd-pv-stat-box {
  display: flex;
  flex-direction: column;
  gap: 2px;

  .zd-pv-stat-big {
    font-size: 18.18px;
    font-weight: 800;
    color: #0f172a;
  }
}

.zd-pv-timeline-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.zd-pv-tl-row {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12.12px;
  padding-bottom: 4px;

  &:not(:last-child)::before {
    content: "";
    position: absolute;
    left: 121px;
    top: 14px;
    bottom: -6px;
    width: 1.5px;
    background: #cbd5e1;
  }

  .zd-pv-tl-date {
    width: 110px;
    flex-shrink: 0;
    color: #64748b;
    font-size: 11.11px;
  }
  .zd-pv-tl-dot {
    position: relative;
    z-index: 1;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #2563eb;
    margin-top: 5px;
    flex-shrink: 0;
  }
  .zd-pv-tl-body {
    color: #1e293b;
  }
  .zd-pv-tl-actor {
    font-size: 11.11px;
    color: #64748b;
  }
}

/* DVI */
.zd-pv-dvi-history-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12.12px;
}

.zd-pv-dvi-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.zd-pv-dvi-stat {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px;
  text-align: center;
  background: #f8fafc;

  .zd-pv-dvi-lbl {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 11.11px;
    color: #475569;
  }
  strong {
    font-size: 18.18px;
    color: #0f172a;
  }
}

.zd-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  &--green { background: #16a34a; }
  &--amber { background: #f59e0b; }
  &--red { background: #dc2626; }
}

.zd-pv-dvi-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.zd-pv-dvi-item {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.615px;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 4px;
}

/* Marketing */
.zd-pv-chip-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.zd-pv-tag-chip {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #dbeafe;
  padding: 3px 9px;
  border-radius: 6px;
  font-size: 11.615px;
  font-weight: 600;
}

.zd-pv-desc-html {
  font-size: 12.12px;
  color: #334155;
  line-height: 1.5;
  max-height: 200px;
  overflow-y: auto;
}

/* Activity */
.zd-pv-filter-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.zd-pv-mini-select {
  height: 30px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0 8px;
  font-size: 12.12px;
  color: #1e293b;
  background: #ffffff;
}

.zd-pv-search-box {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0 10px;
  background: #ffffff;

  i {
    color: #94a3b8;
    font-size: 14.14px;
  }

  input {
    border: 0;
    outline: none;
    width: 100%;
    font-size: 12.12px;
    color: #0f172a;
  }
}

.zd-pv-act-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid #f1f5f9;
  font-size: 12.12px;

  &:last-child {
    border-bottom: 0;
  }
}

.zd-pv-act-time {
  width: 95px;
  flex-shrink: 0;
  font-size: 10.605px;
  color: #64748b;
}

.zd-pv-act-icon {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 14.14px;

  &.is-lead { background: #eff6ff; color: #2563eb; }
  &.is-deal { background: #fef3c7; color: #d97706; }
  &.is-note { background: #f1f5f9; color: #475569; }
}

.zd-pv-act-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;

  strong {
    color: #0f172a;
    font-size: 12.12px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  span {
    color: #64748b;
    font-size: 11.11px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.zd-pv-act-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #e2e8f0;
  color: #334155;
  font-size: 10.1px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.zd-pv-empty {
  text-align: center;
  color: #94a3b8;
  font-size: 12.12px;
  padding: 16px 8px;
}
</style>
