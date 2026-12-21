<template>
  <div class="zd-ds-wrap" :class="{ 'zd-ds-wrap--inline': inline }">
    <!-- Floating Arrow Toggle Button on Right Edge -->
    <button
      v-if="!inline && !isOpen"
      type="button"
      class="zd-ds-toggle"
      :style="areaStyle"
      title="Open Vehicle Insights"
      @mouseenter="openSidebar"
      @mouseleave="scheduleClose"
      @click="toggleSidebar"
    >
      <i class="bx bx-chevron-right"></i>
    </button>

    <!-- Dim the page behind the open panel -->
    <div
      v-if="!inline && isOpen"
      class="zd-ds-backdrop"
      :style="areaStyle"
      @click="toggleSidebar"
    ></div>

    <!-- Collapsible Right Side Panel -->
    <aside
      v-if="isOpen"
      class="zd-ds-panel"
      :class="{ 'zd-ds-panel--inline': inline }"
      :style="areaStyle"
      @mouseenter="cancelClose"
      @mouseleave="scheduleClose"
    >
      <button
        v-if="!inline"
        type="button"
        class="zd-ds-edgebtn"
        title="Close"
        @click="toggleSidebar"
      >
        <i class="bx bx-chevron-left"></i>
      </button>
      <div v-if="!inline" class="zd-ds-panelhead">
        <span class="zd-ds-panelhead-title">
          <i class="bx bx-check-circle"></i>Workflow
        </span>
        <span class="zd-ds-panelhead-count">{{ workflowDoneCount }} of {{ workflowTotalCount }}</span>
        <button type="button" class="zd-ds-panelhead-x" title="Close" @click="toggleSidebar">
          <i class="bx bx-x"></i>
        </button>
      </div>
      <div v-if="!inline" class="zd-ds-topprogress">
        <div class="zd-ds-progress-track">
          <div
            class="zd-ds-progress-fill"
            :style="{ width: workflowPercent + '%', backgroundColor: workflowBarColor }"
          ></div>
        </div>
        <span class="zd-ds-progress-pct">{{ workflowPercent }}%</span>
      </div>
      <div class="zd-ds-scroll">
        <!-- 1. Current Stage -->
        <div class="zd-ds-card">
          <div class="zd-ds-card-head">
            <span class="zd-ds-head-title">
              <span>Current Stage</span>
            </span>
          </div>

          <div class="zd-ds-stage-box">
            <div class="zd-ds-stage-icon">
              <i class="bx bx-car"></i>
            </div>
            <div class="zd-ds-stage-info">
              <strong>{{ displayStage }}</strong>
              <span>In stock for {{ daysInStock }} {{ Number(daysInStock) === 1 ? 'day' : 'days' }}</span>
            </div>
          </div>

          <div class="zd-ds-stepper">
            <div
              v-for="step in stageSteps"
              :key="step.label"
              class="zd-ds-step"
              :class="{ 'is-current': step.current, 'is-passed': step.passed }"
            >
              <span class="zd-ds-step-dot"></span>
              <span class="zd-ds-step-lbl">{{ step.label }}</span>
            </div>
          </div>

          <!-- Change Stage Dropdown Button -->
          <div class="zd-ds-stage-actions">
            <button
              type="button"
              class="zd-ds-change-stage-btn"
              :disabled="savingStage"
              @click.stop="stageMenuOpen = !stageMenuOpen"
            >
              <span>{{ savingStage ? 'Updating...' : 'Change Stage' }}</span>
              <i :class="stageMenuOpen ? 'bx bx-chevron-up' : 'bx bx-chevron-down'"></i>
            </button>
            <div v-if="stageMenuOpen" class="zd-ds-stage-menu" @click.stop>
              <button
                v-for="st in subStatusOptions"
                :key="st"
                type="button"
                class="zd-ds-stage-opt"
                :class="{ 'is-active': mergedInv.sub_status === st }"
                @click="changeStage(st)"
              >
                <span>{{ st }}</span>
                <i v-if="mergedInv.sub_status === st" class="bx bx-check text-primary"></i>
              </button>
            </div>
          </div>

          <!-- Collapsible Stage History -->
          <div v-if="historyOpen" class="zd-ds-history-box">
            <div v-if="historyLogs.length > 0" class="zd-ds-history-list">
              <div v-for="(h, idx) in historyLogs.slice(0, 5)" :key="idx" class="zd-ds-history-item">
                <strong>{{ h.title }}</strong>
                <span>{{ h.date }}</span>
              </div>
            </div>
            <div v-else class="zd-ds-muted" style="font-size: 11px;">No stage history found.</div>
          </div>
        </div>

        <!-- 2. Workflow Readiness -->
        <div class="zd-ds-card">
          <div class="zd-ds-card-head zd-ds-clickable" @click="workflowExpanded = !workflowExpanded">
            <span class="zd-ds-head-title">
              <span>Workflow Checklist</span>
            </span>
            <span class="zd-ds-head-right">
              <span class="zd-ds-muted">{{ workflowDoneCount }} of {{ workflowTotalCount }} Complete</span>
              <i :class="workflowExpanded ? 'bx bx-chevron-up' : 'bx bx-chevron-down'"></i>
            </span>
          </div>

          <div class="zd-ds-progress-row">
            <div class="zd-ds-progress-track">
              <div
                class="zd-ds-progress-fill"
                :style="{ width: workflowPercent + '%', backgroundColor: workflowBarColor }"
              ></div>
            </div>
            <span class="zd-ds-progress-pct">{{ workflowPercent }}%</span>
          </div>

          <div v-show="workflowExpanded" class="zd-ds-wf-body">
            <div class="zd-ds-wf-group">
              <div class="zd-ds-wf-group-title">Acquisition <span class="zd-ds-wf-count">({{ acquisitionItems.filter((r) => r.done).length }}/{{ acquisitionItems.length }})</span><i class="bx bx-chevron-down"></i></div>
              <div v-for="row in acquisitionItems" :key="row.label" class="zd-ds-wf-row">
                <span class="zd-ds-wf-left">
                  <i
                    class="bx"
                    :class="row.done ? 'bxs-check-square text-success' : 'bx-square text-muted'"
                  ></i>
                  <span>{{ row.label }}</span>
                </span>
                <span class="zd-ds-wf-right" :class="{ 'is-done': row.done }">{{ row.status }}</span>
              </div>
            </div>

            <div class="zd-ds-wf-group">
              <div class="zd-ds-wf-group-title">Retail Readiness <span class="zd-ds-wf-count">({{ readinessItems.filter((r) => r.done).length }}/{{ readinessItems.length }})</span><i class="bx bx-chevron-down"></i></div>
              <div v-for="row in readinessItems" :key="row.label" class="zd-ds-wf-row">
                <span class="zd-ds-wf-left">
                  <i
                    class="bx"
                    :class="row.done ? 'bxs-check-square text-success' : 'bx-square text-muted'"
                  ></i>
                  <span>{{ row.label }}</span>
                </span>
                <span class="zd-ds-wf-right" :class="{ 'is-done': row.done }">{{ row.status }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. Profitability (Estimated) -->
        <div class="zd-ds-card">
          <div class="zd-ds-card-head">
            <span class="zd-ds-head-title">
              <span>Profitability <small class="zd-ds-muted">(Estimated)</small></span>
            </span>
            <button
              type="button"
              class="zd-ds-eye-btn"
              :title="showProfit ? 'Hide Cost & Profit' : 'Show Cost & Profit'"
              @click="showProfit = !showProfit"
            >
              <i :class="showProfit ? 'bx bx-show' : 'bx bx-hide'"></i>
            </button>
          </div>

          <div class="zd-ds-profit-list">
            <div class="zd-ds-profit-row">
              <span>Selling Price</span>
              <strong>{{ displaySellingPrice }}</strong>
            </div>
            <div class="zd-ds-profit-row">
              <span>Total Cost <small class="zd-ds-muted">({{ showProfit ? 'Landed' : 'Masked' }})</small></span>
              <strong>{{ showProfit ? displayLandedCost : '•••••' }}</strong>
            </div>
            <div class="zd-ds-profit-row is-highlight">
              <span>Estimated Gross Profit</span>
              <strong :class="showProfit && grossProfit >= 0 ? 'text-success' : ''">
                {{ showProfit ? displayGrossProfit : '•••••' }}
              </strong>
            </div>
            <div class="zd-ds-profit-row is-highlight">
              <span>Estimated Margin</span>
              <strong :class="showProfit && grossProfit >= 0 ? 'text-success' : ''">
                {{ showProfit ? displayMargin : '•••••' }}
              </strong>
            </div>
          </div>
        </div>

        <!-- 4. Performance (Last 30 Days) -->
        <div class="zd-ds-card">
          <div class="zd-ds-card-head">
            <span class="zd-ds-head-title">
              <span>Performance <small class="zd-ds-muted">(Last 30 Days)</small></span>
            </span>
          </div>

          <div class="zd-ds-perf-grid">
            <div class="zd-ds-perf-item">
              <i class="bx bx-show text-primary"></i>
              <div>
                <strong>{{ viewsCount }}</strong>
                <span>Views</span>
              </div>
            </div>
            <div class="zd-ds-perf-item">
              <i class="bx bx-group text-primary"></i>
              <div>
                <strong>{{ displayLeadCount }}</strong>
                <span>Leads</span>
              </div>
            </div>
            <div class="zd-ds-perf-item">
              <i class="bx bx-calendar text-info"></i>
              <div>
                <strong>{{ appointmentsCount }}</strong>
                <span>Appointments</span>
              </div>
            </div>
            <div class="zd-ds-perf-item">
              <i class="bx bx-car text-success"></i>
              <div>
                <strong>{{ testDrivesCount }}</strong>
                <span>Test Drives</span>
              </div>
            </div>
            <div class="zd-ds-perf-item">
              <i class="bx bx-file text-primary"></i>
              <div>
                <strong>{{ creditAppsCount }}</strong>
                <span>Credit Apps</span>
              </div>
            </div>
            <div class="zd-ds-perf-item">
              <i class="bx bx-purchase-tag text-danger"></i>
              <div>
                <strong>{{ dealsCount }}</strong>
                <span>{{ dealsCount === 1 ? 'Deal' : 'Deals' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 5. Quick Actions -->
        <div class="zd-ds-card">
          <div class="zd-ds-card-head">
            <span class="zd-ds-head-title">
              <span>Quick Actions</span>
            </span>
          </div>

          <div class="zd-ds-actions-grid">
            <router-link
              :to="{
                name: 'deal-create',
                params: { preselected_stock_no: inventory.stock_no || '' },
              }"
              class="zd-ds-action-btn"
            >
              <i class="bx bx-briefcase"></i>
              <span>Create Deal</span>
            </router-link>

            <router-link
              :to="{ name: 'test-drive-list' }"
              class="zd-ds-action-btn"
            >
              <i class="bx bx-calendar-plus"></i>
              <span>Book A Test Drive</span>
            </router-link>

            <button
              type="button"
              class="zd-ds-action-btn"
              @click="switchToTab('update-tab')"
            >
              <i class="bx bx-dollar"></i>
              <span>Add Expenses</span>
            </button>

            <button
              type="button"
              class="zd-ds-action-btn"
              @click="switchToTab('inventory-note-tab')"
            >
              <i class="bx bx-note"></i>
              <span>Notes</span>
            </button>

            <a
              v-if="canShowWebsite"
              :href="mergedInv.page_url"
              target="_blank"
              rel="noopener noreferrer"
              class="zd-ds-action-btn"
            >
              <i class="bx bx-globe"></i>
              <span>View on Website</span>
            </a>
            <button
              v-else
              type="button"
              class="zd-ds-action-btn is-disabled"
              disabled
              title="Website URL not available"
            >
              <i class="bx bx-globe"></i>
              <span>View on Website</span>
            </button>

            <button
              type="button"
              class="zd-ds-action-btn"
              @click="$emit('download-sticker')"
            >
              <i class="bx bx-printer"></i>
              <span>Print Window Sticker</span>
            </button>
          </div>

          <button
            v-if="activeTabHasSave"
            type="button"
            class="zd-ds-save-btn"
            :disabled="!activeTabDirty"
            @click="$emit('save-changes')"
          >
            Save Changes
          </button>

          <div v-if="updatedAt" class="zd-ds-saved-meta">
            <i class="bx bx-check-circle text-success"></i>
            <span>Last updated {{ updatedAt }}</span>
          </div>
        </div>
      </div>
    </aside>
  </div>
</template>

<script>
const moment = require("moment");
import { mapGetters } from "vuex";

export default {
  name: "InventoryDetailSidebar",
  props: {
    // Embedded in the page (General tab) instead of the floating drawer
    inline: {
      type: Boolean,
      default: false,
    },
    inventory: {
      type: Object,
      required: true,
    },
    inventoryId: {
      type: [String, Number],
      required: true,
    },
    daysInStock: {
      type: [String, Number],
      default: "—",
    },
    leadCount: {
      type: Number,
      default: 0,
    },
    canShowWebsite: {
      type: Boolean,
      default: false,
    },
    updatedAt: {
      type: String,
      default: "",
    },
    activeTabHasSave: {
      type: Boolean,
      default: false,
    },
    activeTabDirty: {
      type: Boolean,
      default: false,
    },
    progressInfo: {
      type: Object,
      default: () => ({ value: null, color: "#16a34a" }),
    },
  },
  data() {
    return {
      isOpen: false,
      headerOffset: 64,
      areaTop: 150,
      toggleTop: 190,
      toggleRight: 10,
      areaBottom: 72,
      areaLeft: 0,
      areaWidth: 0,
      areaRight: 14,
      panelWidth: 0,
      areaHeight: 0,
      loadedForId: null,
      workflowExpanded: true,
      showProfit: false,
      stageMenuOpen: false,
      savingStage: false,
      historyOpen: false,
      historyLogs: [],
      showData: {},
      purchaseData: {},
      hasPurchase: false,
      expensesList: [],
      dviList: [],
      leadsList: [],
      testDrivesCount: 0,
      liveLeadCount: null,
      dealsCount: 0,
      notesCount: 0,
      filesCount: 0,
      photoCount: 0,
      disclosuresCount: 0,
    };
  },
  computed: {
    areaStyle() {
      return {
        "--zd-ds-top": this.headerOffset + "px",
        "--zd-area-top": this.areaTop + "px",
        "--zd-toggle-top": this.toggleTop + "px",
        "--zd-toggle-right": this.toggleRight + "px",
        "--zd-area-bottom": this.areaBottom + "px",
        "--zd-area-left": this.areaLeft + "px",
        "--zd-panel-right": this.areaRight + "px",
        "--zd-panel-w": this.panelWidth ? this.panelWidth + "px" : "clamp(321px, 34vw, 375px)",
        "--zd-bd-w": this.areaWidth ? this.areaWidth + "px" : "auto",
        "--zd-bd-h": this.areaHeight ? this.areaHeight + "px" : "auto",
        "--zd-bd-r": this.areaWidth ? "auto" : "0px",
        "--zd-bd-b": this.areaWidth ? "auto" : this.areaBottom + "px",
      };
    },
    ...mapGetters("inventoryView", ["getSubStatues"]),
    subStatusOptions() {
      const list = Array.isArray(this.getSubStatues) && this.getSubStatues.length
        ? [...this.getSubStatues]
        : ["Available For Sale", "Reconditioning", "Deal Pending", "Coming Soon"];
      if (this.mergedInv.sub_status && !list.includes(this.mergedInv.sub_status)) {
        list.unshift(this.mergedInv.sub_status);
      }
      return list;
    },
    mergedInv() {
      return { ...(this.inventory || {}), ...(this.showData || {}) };
    },
    displayStage() {
      return this.mergedInv.sub_status || this.mergedInv.status || "In Stock";
    },
    stageSteps() {
      const steps = this.stageStepsRaw;
      // current stage = the furthest step reached; everything before it is "passed"
      let cur = -1;
      steps.forEach((st, i) => {
        if (st.done) cur = i;
      });
      return steps.map((st, i) => ({ label: st.label, current: i === cur, passed: i < cur }));
    },
    stageStepsRaw() {
      return [
        { label: "Purchased", done: this.hasPurchase },
        { label: "DVI", done: this.dviList.length > 0 },
        { label: "Recon", done: String(this.mergedInv.sub_status || "").toLowerCase().includes("recon") || this.expensesList.length > 0 },
        { label: "Photos", done: this.photoCount > 0 },
        { label: "Frontline", done: this.mergedInv.status === "Instock" && this.mergedInv.visibility == "1" },
      ];
    },
    acquisitionItems() {
      const p = this.purchaseData || {};
      const paid = p.has_been_paid_for == 1;
      const title = p.has_title_been_received == 1;
      const hasLien = p.has_lien == 1;
      const lienPaid = p.lien_has_been_paid == 1;
      return [
        {
          label: "Vehicle Paid",
          done: paid,
          status: paid ? (this.fmtShortDate(p.payment_date) || "Done") : "Pending",
        },
        {
          label: "Title Received",
          done: title,
          status: title ? (this.fmtShortDate(p.title_received_date) || "Done") : "Pending",
        },
        {
          label: "Lien Paid",
          done: !hasLien || lienPaid,
          status: hasLien ? (lienPaid ? "Paid" : "Pending") : "N/A",
        },
      ];
    },
    readinessItems() {
      const dviComplete = this.dviList.some((d) => String(d.status || "").toUpperCase() === "COMPLETE");
      return [
        {
          label: "DVI Completed",
          done: dviComplete,
          status: dviComplete ? "Complete" : (this.dviList.length > 0 ? "In Progress" : "Pending"),
        },
        {
          label: "Photos Completed",
          done: this.photoCount > 0,
          status: this.photoCount > 0 ? `${this.photoCount} Photos` : "Pending",
        },
        {
          label: "Expenses Added",
          done: this.expensesList.length > 0,
          status: this.expensesList.length > 0 ? `${this.expensesList.length} Items` : "Pending",
        },
        {
          label: "Disclosures Added",
          done: this.disclosuresCount > 0,
          status: this.disclosuresCount > 0 ? "Added" : "Pending",
        },
        {
          label: "Syndicated / Website",
          done: this.mergedInv.visibility == "1" || (Array.isArray(this.mergedInv.syndication) && this.mergedInv.syndication.length > 0),
          status: this.mergedInv.visibility == "1" ? "Visible" : "Hidden",
        },
      ];
    },
    workflowTotalCount() {
      return this.acquisitionItems.length + this.readinessItems.length;
    },
    workflowDoneCount() {
      return [...this.acquisitionItems, ...this.readinessItems].filter((i) => i.done).length;
    },
    workflowPercent() {
      if (this.workflowTotalCount === 0) return 0;
      return Math.round((this.workflowDoneCount / this.workflowTotalCount) * 100);
    },
    workflowBarColor() {
      if (this.progressInfo && this.progressInfo.color) return this.progressInfo.color;
      if (this.workflowPercent >= 75) return "#16a34a";
      if (this.workflowPercent >= 40) return "#f59e0b";
      return "#dc2626";
    },
    sellingPriceNum() {
      const on = String(this.mergedInv.special_price_on || "") === "1";
      const raw = on && this.mergedInv.special_price ? this.mergedInv.special_price : this.mergedInv.price;
      const n = Number(String(raw || 0).replace(/[^0-9.-]/g, ""));
      return isNaN(n) ? 0 : n;
    },
    landedCostNum() {
      const base = Number(this.purchaseData.price || 0) || 0;
      const exp = this.expensesList.reduce((sum, e) => sum + (Number(e.price || e.amount || e.total || 0) || 0), 0);
      return base + exp;
    },
    grossProfit() {
      if (this.sellingPriceNum <= 0 || this.landedCostNum <= 0) return 0;
      return this.sellingPriceNum - this.landedCostNum;
    },
    displaySellingPrice() {
      return this.sellingPriceNum > 0 ? this.formatMoney(this.sellingPriceNum) : "—";
    },
    displayLandedCost() {
      return this.landedCostNum > 0 ? this.formatMoney(this.landedCostNum) : "—";
    },
    displayGrossProfit() {
      if (this.sellingPriceNum <= 0 || this.landedCostNum <= 0) return "—";
      return this.formatMoney(this.grossProfit);
    },
    displayMargin() {
      if (this.sellingPriceNum <= 0 || this.landedCostNum <= 0) return "—";
      return `${((this.grossProfit / this.sellingPriceNum) * 100).toFixed(1)}%`;
    },
    dviCount() {
      return this.dviList.length;
    },
    displayLeadCount() {
      return this.liveLeadCount !== null ? this.liveLeadCount : this.leadCount;
    },
    viewsCount() {
      return Number(this.mergedInv.views || this.mergedInv.view_count || 0) || 0;
    },
    appointmentsCount() {
      return this.leadsList.filter((l) => {
        const t = `${l.lead_type || ""} ${l.type || ""} ${l.source || ""} ${l.lead_source || ""}`.toLowerCase();
        return t.includes("appoint");
      }).length;
    },
    creditAppsCount() {
      return this.leadsList.filter((l) => {
        const t = `${l.lead_type || ""} ${l.type || ""} ${l.source || ""} ${l.lead_source || ""}`.toLowerCase();
        return t.includes("credit") || t.includes("finance");
      }).length;
    },
  },
  watch: {
    inventoryId(newId) {
      this.loadedForId = null;
      if (this.isOpen && newId) {
        this.loadSidebarData(newId);
      }
    },
  },
  mounted() {
    if (this.inline) {
      this.isOpen = true;
      if (this.inventoryId) this.loadSidebarData(this.inventoryId);
    }
    this.measureHeader();
    this.measureToggle();
    window.addEventListener("resize", this.measureHeader);
    window.addEventListener("scroll", this.measureToggle, true);
    this._toggleTimer = setInterval(this.measureToggle, 600);
    window.addEventListener("click", this.closeStageMenu);
  },
  beforeUnmount() {
    document.body.classList.remove("zd-detail-sidebar-open");
    window.removeEventListener("resize", this.measureHeader);
    window.removeEventListener("scroll", this.measureToggle, true);
    clearInterval(this._toggleTimer);
    window.removeEventListener("click", this.closeStageMenu);
    clearTimeout(this.closeTimer);
  },
  methods: {
    closeStageMenu() {
      this.stageMenuOpen = false;
    },
    toggleHistory() {
      this.historyOpen = !this.historyOpen;
      if (this.historyOpen && this.historyLogs.length === 0 && this.inventoryId) {
        axios
          .get(`${window.location.origin}/api/business/audit-logs/inventory/main_entity/${this.inventoryId}?page=1`, {
            headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
          })
          .then(({ data }) => {
            const rows = Array.isArray(data)
              ? data
              : (data && (data.data || data.logs || data.audit_logs)) || [];
            this.historyLogs = rows.map((log) => {
              const fields = Array.isArray(log.changed_fields) ? log.changed_fields.join(", ") : "";
              return {
                title: log.description || log.title || (fields ? `Updated ${fields}` : `${log.action || "Updated"}`),
                date: log.created_at ? moment(log.created_at).format("MMM D, YYYY h:mm A") : "",
              };
            });
          })
          .catch(() => {});
      }
    },
    async changeStage(newSubStatus) {
      this.stageMenuOpen = false;
      if (!this.inventoryId || newSubStatus === this.mergedInv.sub_status) return;
      this.savingStage = true;
      try {
        let base = this.showData && this.showData.inventory_id ? this.showData : null;
        if (!base) {
          const { data } = await axios.get(
            `${window.location.origin}/api/business/inventory/show/${this.inventoryId}`,
            { headers: { Authorization: "Bearer " + window.$cookies.get("_token") } }
          );
          base = data || {};
          this.showData = base;
        }
        const merged = { ...base, sub_status: newSubStatus };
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
          url: `${window.location.origin}/api/business/inventory/update/${this.inventoryId}`,
          data: fd,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
            "Content-Type": "multipart/form-data",
          },
        });
        this.showData = { ...this.showData, sub_status: newSubStatus };
        this.inventory.sub_status = newSubStatus;
        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          position: "top-end",
          timer: 2000,
          title: `Stage updated to ${newSubStatus}`,
        });
      } catch (e) {
        this.$swal({
          showConfirmButton: false,
          icon: "error",
          toast: true,
          position: "top-end",
          timer: 3000,
          title: "Unable to update stage",
        });
      } finally {
        this.savingStage = false;
      }
    },
    /* The edge button sits on the right edge of the Pricing & Financing card, just under its title bar */
    measureToggle() {
      const card = document.querySelector("#general-block-list .zd-vi-right");
      const r = card && card.offsetParent !== null ? card.getBoundingClientRect() : null;
      if (r && r.width > 0) {
        const top = Math.round(r.top + 58);
        this.toggleTop = Math.min(Math.max(top, this.headerOffset + 10), window.innerHeight - 80);
        this.toggleRight = Math.max(2, Math.round(window.innerWidth - r.right - 15));
      } else {
        this.toggleTop = this.headerOffset + 90;
        this.toggleRight = 10;
      }
    },
    measureHeader() {
      const header = document.querySelector(".main-header-navbar");
      const bottom = header ? Math.round(header.getBoundingClientRect().bottom) : 0;
      this.headerOffset = bottom > 0 ? bottom : 64;
      // The drawer covers only the content area: below the tabs, above the save bar
      const content = document.querySelector(".inventory-manage-root .tab-content") ||
        document.querySelector(".tab-content");
      const bar = document.querySelector(".inventory-save-bar");
      const c = content ? content.getBoundingClientRect() : null;
      this.areaTop = c && c.top > this.headerOffset ? Math.round(c.top) : this.headerOffset + 110;
      this.areaLeft = c ? Math.max(0, Math.round(c.left)) : 0;
      // the drawer runs down to the bottom of the screen (over the save bar)
      this.areaBottom = 14;
      // Workflow drawer: a full-height sidebar on the right, opening right under the top nav bar
      this.areaTop = this.headerOffset;
      this.areaBottom = 0;
      this.areaLeft = 0;
      this.areaRight = 0;
      this.areaWidth = 0;
      this.areaHeight = 0;
      // 30% narrower than before (was min 343 / 34vw / max 480)
      this.panelWidth = Math.round(Math.min(353, Math.max(273, window.innerWidth * 0.25)));
    },
    /* Hovering the edge tab opens the panel automatically; moving the cursor away closes it */
    openSidebar() {
      this.cancelClose();
      if (!this.isOpen) this.toggleSidebar();
    },
    cancelClose() {
      clearTimeout(this.closeTimer);
    },
    scheduleClose() {
      if (!this.isOpen || this.inline) return;
      clearTimeout(this.closeTimer);
      // short delay so the cursor can travel between the edge tab and the panel
      this.closeTimer = setTimeout(this.closeIfIdle, 300);
    },
    closeIfIdle() {
      if (!this.isOpen) return;
      // keep it open while the user is typing/choosing inside it, or a dialog is open
      const active = document.activeElement;
      const panel = this.$el && this.$el.querySelector(".zd-ds-panel");
      const editing =
        active &&
        panel &&
        panel.contains(active) &&
        /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);
      if (editing || this.stageMenuOpen || document.body.classList.contains("modal-open")) return;
      this.toggleSidebar();
    },
    toggleSidebar() {
      this.measureHeader();
      this.isOpen = !this.isOpen;
      document.body.classList.toggle("zd-detail-sidebar-open", this.isOpen);
      if (this.isOpen && this.inventoryId && this.loadedForId !== this.inventoryId) {
        this.loadSidebarData(this.inventoryId);
      }
    },
    switchToTab(tabId) {
      const el = document.getElementById(tabId);
      if (el) el.click();
    },
    formatMoney(val) {
      const num = Number(val || 0);
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(isNaN(num) ? 0 : num);
    },
    fmtShortDate(d) {
      if (!d) return "";
      const m = moment(d);
      return m.isValid() ? m.format("MMM D, YYYY") : "";
    },
    loadSidebarData(id) {
      this.loadedForId = id;
      const authHeader = { Authorization: "Bearer " + window.$cookies.get("_token") };
      const base = window.location.origin;

      axios.get(`${base}/api/business/inventory/show/${id}`, { headers: authHeader })
        .then(({ data }) => {
          if (data) {
            this.showData = data;
            const stk = data.stock_no || (this.inventory && this.inventory.stock_no);
            if (stk) {
              this.loadStockLinkedData(stk, authHeader, base);
            }
          }
        })
        .catch(() => {
          if (this.inventory && this.inventory.stock_no) {
            this.loadStockLinkedData(this.inventory.stock_no, authHeader, base);
          }
        });

      axios.get(`${base}/api/business/inventory/${id}/purchase`, { headers: authHeader })
        .then(({ data }) => {
          if (data && data.id != null) {
            this.purchaseData = data;
            this.hasPurchase = true;
          } else {
            this.purchaseData = {};
            this.hasPurchase = false;
          }
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/${id}/costs`, { headers: authHeader })
        .then(({ data }) => {
          this.expensesList = Array.isArray(data) ? data : [];
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/image/${id}`, { headers: authHeader })
        .then(({ data }) => {
          this.photoCount = (data && Array.isArray(data.gallery)) ? data.gallery.length : 0;
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/${id}/common/disclosures`, { headers: authHeader })
        .then(({ data }) => {
          this.disclosuresCount = Array.isArray(data) ? data.length : 0;
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/${id}/deals`, { headers: authHeader })
        .then(({ data }) => {
          this.dealsCount = (data && Array.isArray(data.deals)) ? data.deals.length : 0;
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/${id}/notes`, { headers: authHeader })
        .then(({ data }) => {
          this.notesCount = (data && Array.isArray(data.all_notes)) ? data.all_notes.length : 0;
        })
        .catch(() => {});

      axios.get(`${base}/api/business/inventory/file/${id}`, { headers: authHeader })
        .then(({ data }) => {
          this.filesCount = (data && Array.isArray(data.files)) ? data.files.length : 0;
        })
        .catch(() => {});
    },
    loadStockLinkedData(stk, authHeader, base) {
      axios.get(`${base}/api/business/dvi?all=true&paginate=false&zm_stock_no[]=${encodeURIComponent(stk)}`, { headers: authHeader })
        .then(({ data }) => {
          this.dviList = (data && Array.isArray(data.digital_vehicle_inspection_listing))
            ? data.digital_vehicle_inspection_listing
            : [];
        })
        .catch(() => {});

      axios.get(`${base}/api/business/leads/responses/filters?zm_stock_no[]=${encodeURIComponent(stk)}`, { headers: authHeader })
        .then(({ data }) => {
          const rows = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
          this.leadsList = rows;
          this.liveLeadCount = rows.length;
        })
        .catch(() => {});

      axios.get(`${base}/api/business/test-drives?search=${encodeURIComponent(stk)}`, { headers: authHeader })
        .then(({ data }) => {
          if (data && data.pager && data.pager.total != null) {
            this.testDrivesCount = Number(data.pager.total) || 0;
          } else if (data && Array.isArray(data.data)) {
            this.testDrivesCount = data.data.length;
          } else if (Array.isArray(data)) {
            this.testDrivesCount = data.length;
          }
        })
        .catch(() => {});
    },
  },
};
</script>

<style scoped lang="scss">
.zd-ds-wrap {
  width: 0;
  height: 0;
  overflow: visible;
}

.zd-ds-wrap.zd-ds-wrap--inline {
  width: 100%;
  height: auto;
}

.zd-ds-toggle {
  position: fixed;
  right: var(--zd-toggle-right, 10px);
  top: var(--zd-toggle-top, 190px);
  width: 30px;
  height: 52px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #ffffff;
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21.2px;
  cursor: pointer;
  z-index: 1040;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
  transition: background-color 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    background: #f1f5f9;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18);
  }
}

.zd-ds-backdrop {
  position: fixed;
  top: var(--zd-area-top, 150px);
  left: var(--zd-area-left, 0);
  right: var(--zd-bd-r, 0);
  width: var(--zd-bd-w, auto);
  height: var(--zd-bd-h, auto);
  bottom: var(--zd-bd-b, var(--zd-area-bottom, 72px));
  border-radius: 0;
  z-index: 1038;
  background: rgba(15, 23, 42, 0.42);
}

.zd-ds-panel {
  position: fixed;
  top: var(--zd-area-top, 150px);
  right: var(--zd-panel-right, 14px);
  bottom: var(--zd-area-bottom, 72px);
  width: var(--zd-panel-w, 364px);
  max-width: calc(100vw - 40px);
  height: auto;
  z-index: 1039;
  background: #ffffff;
  border-radius: 16px 0 0 16px;
  box-shadow: -10px 0 32px rgba(15, 23, 42, 0.2);
  display: flex;
  flex-direction: column;
  overflow: visible;
}

/* Round white button on the left edge of the open panel */
.zd-ds-edgebtn {
  position: absolute;
  left: -18px;
  top: 14px;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: #ffffff;
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21.2px;
  cursor: pointer;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.25);
  z-index: 2;
}

.zd-ds-panelhead {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 16px 10px 16px;
  border-radius: 16px 16px 0 0;
}
.zd-ds-panelhead-title {
  flex: 1 1 auto;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 18.18px;
  font-weight: 700;
  color: #0f172a;
  i {
    font-size: 26px;
    color: #2563eb;
  }
}
.zd-ds-panelhead-count {
  font-size: 14.13px;
  font-weight: 600;
  color: #2563eb;
}
.zd-ds-panelhead-x {
  border: 0;
  background: transparent;
  color: #0f172a;
  font-size: 24px;
  line-height: 1;
  padding: 2px;
  cursor: pointer;
}

.zd-ds-scroll {
  flex: 1;
  overflow-y: auto;
  border-radius: 0 0 16px 16px;
  padding: 4px 16px 16px 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  &::-webkit-scrollbar {
    width: 5px;
  }
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
  }
}

.zd-ds-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px;
}

.zd-ds-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;

  &.zd-ds-clickable {
    cursor: pointer;
  }
}

.zd-ds-head-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14.13px;
  font-weight: 700;
  color: #0f172a;

  i {
    font-size: 17.16px;
  }
}

.zd-ds-head-right {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12.615px;
  color: #64748b;
}

.zd-ds-muted {
  color: #64748b;
  font-weight: 500;
}

.zd-ds-link {
  border: 0;
  background: transparent;
  padding: 0;
  font-size: 12.615px;
  font-weight: 600;
  color: #2563eb;
  display: inline-flex;
  align-items: center;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}

.zd-ds-stage-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
  margin-bottom: 10px;
}

.zd-ds-stage-icon {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 19.18px;
  flex-shrink: 0;
}

.zd-ds-stage-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.3;

  strong {
    font-size: 14.13px;
    color: #0f172a;
  }
  span {
    font-size: 12.11px;
    color: #64748b;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.zd-ds-stepper {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 2px;
  text-align: center;
}

.zd-ds-step {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;

  &:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 4.5px;
    left: calc(50% + 6px);
    width: calc(100% - 8px);
    height: 2px;
    background: #e2e8f0;
  }

  &.is-passed:not(:last-child)::after,
  &.is-current:not(:last-child)::after {
    background: #e2e8f0;
  }
  &.is-passed:not(:last-child)::after {
    background: #93c5fd; /* progress line filled up to the current stage */
  }

  .zd-ds-step-dot {
    position: relative;
    z-index: 1;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #cbd5e1;
    border: 2px solid #ffffff;
    box-shadow: 0 0 0 1.5px #cbd5e1;
  }

  /* passed stages: hollow ring in blue */
  &.is-passed .zd-ds-step-dot {
    background: #ffffff;
    box-shadow: 0 0 0 1.5px #93c5fd;
  }
  /* current stage: filled */
  &.is-current .zd-ds-step-dot {
    background: #2563eb;
    box-shadow: 0 0 0 2px #bfdbfe;
  }
  &.is-current .zd-ds-step-lbl {
    color: #1d4ed8;
  }

  .zd-ds-step-lbl {
    font-size: 11.1px;
    color: #475569;
    font-weight: 600;
  }
}

.zd-ds-stage-actions {
  position: relative;
  margin-top: 10px;
}

.zd-ds-change-stage-btn {
  width: 100%;
  height: 32px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  background: #ffffff;
  color: #2563eb;
  font-size: 13.12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: #eff6ff;
    border-color: #93c5fd;
  }
}

.zd-ds-stage-menu {
  position: absolute;
  left: 0;
  right: 0;
  top: 36px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.14);
  padding: 4px;
  z-index: 25;
  max-height: 200px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.zd-ds-stage-opt {
  border: 0;
  background: transparent;
  padding: 6px 8px;
  border-radius: 5px;
  font-size: 13.12px;
  color: #1e293b;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  text-align: left;

  &:hover,
  &.is-active {
    background: #eff6ff;
    color: #1d4ed8;
    font-weight: 600;
  }
}

.zd-ds-history-box {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #f1f5f9;
}

.zd-ds-history-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.zd-ds-history-item {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  font-size: 12.11px;

  strong {
    color: #1e293b;
    font-weight: 600;
  }
  span {
    color: #64748b;
    flex-shrink: 0;
  }
}

/* Workflow */
.zd-ds-progress-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.zd-ds-progress-track {
  flex: 1;
  height: 6px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
}

.zd-ds-progress-fill {
  height: 100%;
  background: #16a34a;
  border-radius: 999px;
  transition: width 0.25s ease;
}

.zd-ds-progress-pct {
  font-size: 12.615px;
  font-weight: 700;
  color: #0f172a;
}

.zd-ds-wf-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.zd-ds-wf-group-title {
  font-size: 12.11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  margin-bottom: 4px;
}

.zd-ds-wf-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.615px;
  padding: 3px 0;
}

.zd-ds-wf-left {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #1e293b;

  i {
    font-size: 15.14px;
  }
}

.zd-ds-wf-right {
  font-size: 12.11px;
  color: #64748b;

  &.is-done {
    color: #0f172a;
    font-weight: 600;
  }
}

/* Profitability */
.zd-ds-eye-btn {
  border: 0;
  background: transparent;
  padding: 2px;
  color: #64748b;
  cursor: pointer;
  font-size: 16.15px;

  &:hover {
    color: #0f172a;
  }
}

.zd-ds-profit-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.zd-ds-profit-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13.12px;
  color: #334155;
  padding: 3px 6px;
  border-radius: 6px;

  &.is-highlight {
    background: #f0fdf4;
    padding: 5px 8px;
  }
}

/* Performance */
.zd-ds-perf-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}

.zd-ds-perf-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px;
  border: 1px solid #f1f5f9;
  border-radius: 8px;
  background: #f8fafc;

  padding: 8px 10px;

  /* icons removed so the full titles fit */
  i {
    display: none;
  }

  div {
    display: flex;
    flex-direction: column;
    min-width: 0;
    line-height: 1.25;

    strong {
      font-size: 13.625px;
      color: #0f172a;
    }
    span {
      font-size: 11.1px;
      color: #64748b;
      white-space: normal;
      overflow: visible;
    }
  }
}

/* Quick Actions */
.zd-ds-actions-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  margin-bottom: 10px;
}

.zd-ds-action-btn {
  height: 32px;
  min-width: 0;
  line-height: 1.15;
  text-align: left;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  background: #ffffff;
  color: #1e293b !important;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: flex-start; /* icon and text line up on the left in every button */
  gap: 6px;
  cursor: pointer;
  text-decoration: none !important;
  padding: 0 8px;
  white-space: nowrap; /* every label stays on one line */

  i {
    font-size: 15.14px;
    color: #2563eb;
    flex-shrink: 0;
  }

  &:hover:not(.is-disabled) {
    background: #eff6ff;
    border-color: #bfdbfe;
    color: #1d4ed8 !important;
  }

  &.is-disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.zd-ds-save-btn {
  width: 100%;
  height: 36px;
  border: 0;
  border-radius: 8px;
  background: #2563eb;
  color: #ffffff !important;
  font-size: 14.13px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover:not(:disabled) {
    background: #1d4ed8;
    color: #ffffff !important;
  }

  &:disabled {
    color: #ffffff !important;
    opacity: 0.65;
    cursor: not-allowed;
  }
}

.zd-ds-saved-meta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  margin-top: 8px;
  font-size: 12.11px;
  color: #64748b;
}

@media (max-width: 1199.98px) {
  .zd-ds-panel:not(.zd-ds-panel--inline) {
    position: fixed;
    top: 64px;
    right: 0;
    bottom: 0;
    height: calc(100vh - 64px);
    z-index: 1039;
    box-shadow: -6px 0 24px rgba(15, 23, 42, 0.12);
  }
}

/* Embedded (General tab): a normal card in the page flow instead of the fixed drawer */
.zd-ds-panel.zd-ds-panel--inline {
  position: static;
  width: 100%;
  max-width: none;
  height: auto;
  z-index: auto;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: none;
  overflow: hidden;
  .zd-ds-scroll {
    overflow: visible;
    padding: 0;
    gap: 0;
  }
  /* one section: the cards become parts of it, separated by thin dividers */
  .zd-ds-card {
    background: transparent;
    border: 0;
    border-radius: 0;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 0 16px;
    &:last-child {
      border-bottom: 0;
    }
    /* section title bar with a divider underneath, like the Vehicle Information header */
    > .zd-ds-card-head {
      margin: 0 0 14px;
      padding: 0.6rem 16px;
      min-height: 40px;
      box-sizing: border-box;
      border-bottom: 1px solid #e2e8f0;
    }
    .zd-ds-head-title {
      font-size: 1.0625rem;
      letter-spacing: -0.01em;
      line-height: 1.2;
    }
    > :not(.zd-ds-card-head) {
      margin-left: 16px;
      margin-right: 16px;
    }
  }
}

/* ===== Drawer content, flat like the client design (not used by the inline variant) ===== */
.zd-ds-topprogress {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px 6px 16px;
  .zd-ds-progress-track {
    flex: 1 1 auto;
  }
}
.zd-ds-panel:not(.zd-ds-panel--inline) {
  .zd-ds-scroll {
    padding: 4px 16px 16px 16px;
    gap: 4px;
  }
  .zd-ds-card {
    border: 0;
    border-radius: 0;
    padding: 6px 0 8px;
    background: transparent;
  }
  .zd-ds-card .zd-ds-progress-row {
    display: none;
  }
  .zd-ds-card-head .zd-ds-head-right .zd-ds-muted {
    display: none;
  }
  .zd-ds-head-title {
    font-size: 16.15px;
    font-weight: 700;
  }
  .zd-ds-wf-group {
    margin-top: 8px;
  }
  .zd-ds-wf-group-title {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    margin-bottom: 4px;
    border-radius: 8px;
    background: #f1f5f9;
    font-size: 14.13px;
    font-weight: 700;
    letter-spacing: 0;
    text-transform: none;
    color: #0f172a;
    .zd-ds-wf-count {
      font-weight: 600;
    }
    i {
      margin-left: auto;
      font-size: 20px;
    }
  }
  .zd-ds-wf-right:not(.is-done) {
    visibility: hidden;
  }
  .zd-ds-wf-right.is-done {
    color: #2563eb;
    font-weight: 700;
  }
  .zd-ds-wf-row {
    padding: 3px 8px;
  }
  .zd-ds-wf-left i {
    font-size: 22px;
  }
}
</style>
