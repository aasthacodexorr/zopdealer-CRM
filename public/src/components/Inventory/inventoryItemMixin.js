const moment = require("moment");
import { mapGetters, mapActions } from "vuex";
import Toast from "../../library/Toast";
import { readProgress, INVENTORY_SAMPLE_DATA } from "./inventoryProgress";

/**
 * Shared display logic for one inventory record.
 * Used by InventoryItem.vue (table row) and InventoryCard.vue (card view)
 * so both views show exactly the same data and run the same actions.
 */
export default {
  props: {
    item: {
      type: Object,
      required: true,
    },
    childCheck: {
      type: [String, Number],
      default: "0",
    },
    placeholder_image: {
      type: String,
      default: "",
    },
    time_zone: {
      type: String,
      default: "Canada/Eastern",
    },
    app_metadata: {
      type: Object,
      required: true,
    },
    isSelected: {
      type: Boolean,
      default: false,
    },
    isCompact: {
      type: Boolean,
      default: false,
    },
    showCarfaxColumn: {
      type: Boolean,
      default: false,
    },
  },
  emits: ["select-row", "open-preview", "close-preview-if-selected"],
  data() {
    return {
      checkValue: "0",
      vdp_loading: false,
      resolved_page_url: "",
      menuOpen: false,
      menuStyle: {},
    };
  },
  watch: {
    childCheck: {
      immediate: true,
      handler(val) {
        this.checkValue = String(val);
        if (this.checkValue === "1") {
          this.addInventoryId(this.item.inventory_id);
        } else {
          this.removeInventoryId(this.item.inventory_id);
        }
      },
    },
    getInventoryIds: {
      immediate: true,
      handler(ids) {
        if (ids && ids.includes(this.item.inventory_id)) {
          this.checkValue = "1";
        } else if (!this.childCheck || this.childCheck === "0") {
          this.checkValue = "0";
        }
      },
    },
  },
  computed: {
    ...mapGetters("inventory", ["getInventoryIds"]),
    ...mapGetters("inventoryView", [
      "list",
      "getCurrentSyndicationViewStatus",
      "getActiveSyndicationList",
    ]),
    vehicleTitle() {
      return `${this.item.year || ""} ${this.item.make || ""} ${this.item.model || ""}`.trim();
    },
    vehicleFullTitle() {
      const year = this.item.year || "";
      const make = this.item.make || "";
      const model = this.item.model || "";
      const trim = this.item.trim || "";
      return [year, make, model, trim].filter(Boolean).join(" ") || "Vehicle Details";
    },
    filesText() {
      return this.item.files ? String(this.item.files).toLowerCase() : "";
    },
    // Progress ring: backend keys progress (0-100) + progress_color (see inventoryProgress.js)
    progressInfo() {
      return readProgress(this.item);
    },
    hasCarfaxReport() {
      if (this.item.carfax_url) return true;
      if (this.item.carfax && this.item.carfax !== "0" && this.item.carfax !== 0) return true;
      if (this.item.has_carfax === 1 || this.item.has_carfax === "1") return true;
      const lower = this.filesText;
      if (lower.includes("carfax") || lower.includes("vehicle history report") || lower.includes("vhr")) return true;
      return INVENTORY_SAMPLE_DATA;
    },
    // Backend keys has_inspection / inspection_url; the attachment file name as before
    hasInspectionReport() {
      if (this.item.inspection_url) return true;
      if (this.item.has_inspection === 1 || this.item.has_inspection === "1") return true;
      const lower = this.filesText;
      if (lower.includes("inspection") || lower.includes("repair")) return true;
      return INVENTORY_SAMPLE_DATA;
    },
    isVisibleOnWebsite() {
      return String(this.item.visibility) === "1";
    },
    isFeatured() {
      return String(this.item.feature_listing) === "1";
    },
    // Tags from the list API (internal_tags / vehicle_tags). They may come as an
    // array, a JSON string ('["A","B"]') or a comma list; empty until the API sends them.
    internalTagList() {
      return this.parseTagList(this.item.internal_tags);
    },
    externalTagList() {
      return this.parseTagList(this.item.vehicle_tags);
    },
    tagCount() {
      return this.internalTagList.length + this.externalTagList.length;
    },
    tagTooltip() {
      // Hover shows only the counts, not the tag names
      if (!this.tagCount) return "No tags";
      return "Internal Tags: " + this.internalTagList.length + "\nExternal Tags: " + this.externalTagList.length;
    },
    thumbnailUrl() {
      const rawUrls = this.item.image_urls || this.item.image_url || this.item.image || "";
      if (rawUrls) {
        const parts = String(rawUrls).includes(";")
          ? String(rawUrls).split(";")
          : String(rawUrls).split(",");
        const cleanParts = parts.map((p) => p.trim()).filter(Boolean);
        // Show index 1 photo; fallback to index 0
        const selected = cleanParts.length > 1 ? cleanParts[1] : cleanParts[0];
        if (selected) {
          const cdn = (window.global && window.global.cdn) ? window.global.cdn : "";
          return this.$helpers.parseAbsoluteOrRelativeUrl(cdn, selected);
        }
      }
      return this.placeholder_image || "/app-assets/images/slider/01.jpg";
    },
    imageCount() {
      const n = Number(this.item.image_count);
      return isNaN(n) ? 0 : n;
    },
    // Status exactly as the API sends it (same as the detail page header); "—" when empty
    statusBadgeText() {
      return this.item.status ? String(this.item.status) : "—";
    },
    // Colour only, from the API status (Deal Pending sub status shows the pending colour)
    statusBadgeClass() {
      if (this.item.sub_status === "Deal Pending") return "is-pending";
      const text = String(this.item.status || "").toLowerCase();
      if (text.includes("active") || text.includes("instock")) return "is-active";
      if (text.includes("sold")) return "is-sold";
      if (text.includes("pending")) return "is-pending";
      if (text.includes("not advertised") || text.includes("archive") || text.includes("unpub")) return "is-muted";
      return "is-active";
    },
    subStatusText() {
      return this.item.sub_status ? String(this.item.sub_status) : "";
    },
    // Same value as the original DIS column: the API's days_in_stock as-is
    // (0 stays 0); only when it is missing is it worked out from the date.
    daysInStock() {
      const raw = this.item.days_in_stock;
      if (raw !== null && raw !== undefined && raw !== "") {
        return raw;
      }
      const baseDate = this.item.stock_date || this.item.created_at;
      if (baseDate) {
        try {
          const diff = moment().diff(moment(baseDate), "days");
          return !isNaN(diff) && diff >= 0 ? diff : null;
        } catch (e) {
          return null;
        }
      }
      return null;
    },
    daysInStockLabel() {
      if (this.daysInStock === null) return "—";
      return `${this.daysInStock}`;
    },
    daysInStockClass() {
      const d = this.daysInStock === null ? null : Number(this.daysInStock);
      if (d === null || isNaN(d)) return "is-none";
      if (d <= 30) return "is-fresh";
      if (d <= 90) return "is-aging";
      return "is-old";
    },
    createdDateLabel() {
      const m = this.item.created_at ? moment(this.item.created_at) : null;
      return m && m.isValid() ? m.format("MMM D, YYYY") : "—";
    },
    updatedDateLabel() {
      const m = this.item.updated_at ? moment(this.item.updated_at) : null;
      return m && m.isValid() ? m.format("MMM D, YYYY") : "—";
    },
    // Time under the date, e.g. 3:45 PM (empty when there is no date)
    createdTimeLabel() {
      const m = this.item.created_at ? moment(this.item.created_at) : null;
      return m && m.isValid() ? m.format("h:mm A") : "";
    },
    updatedTimeLabel() {
      const m = this.item.updated_at ? moment(this.item.updated_at) : null;
      return m && m.isValid() ? m.format("h:mm A") : "";
    },
    stockDateLabel() {
      const dt = this.item.stock_date;
      if (!dt) return "—";
      const m = moment(dt);
      return m.isValid() ? m.format("MMM D, YYYY") : "—";
    },
    // Leads: lead_count comes from the list API; null when the key is missing
    leadCount() {
      const raw = this.item.lead_count;
      if (raw === null || raw === undefined || raw === "") return null;
      const n = Number(raw);
      return isNaN(n) ? null : n;
    },
    // is_hot_lead is not sent by the API yet; 🔥 shows once it is
    isHotLead() {
      const v = this.item.is_hot_lead;
      return v === true || v === 1 || v === "1" || v === "true";
    },
    leadPillClass() {
      if (this.leadCount === null) return "is-none";
      if (this.isHotLead) return "is-hot";
      return this.leadCount > 0 ? "is-has" : "is-zero";
    },
    hasSpecialPrice() {
      return Boolean(this.item.special_price && Number(this.item.special_price) > 0);
    },
    vdpHref() {
      return this.resolved_page_url || (this.item && this.item.page_url) || "";
    },
  },
  methods: {
    // Text of a Customize Columns column that has no cell design of its own
    customText(column) {
      if (column === "feature_listing") return this.isFeatured ? "Yes" : "No";
      const value = String(this.item[column] ?? "").trim();
      return value && value.toLowerCase() !== "null" ? value : "—";
    },
    parseTagList(raw) {
      if (raw === null || raw === undefined || raw === "") return [];
      let list = raw;
      if (typeof list === "string") {
        try {
          list = JSON.parse(list);
        } catch (e) {
          list = list.split(",");
        }
      }
      if (!Array.isArray(list)) list = [list];
      return list
        .map((tag) => (tag && typeof tag === "object" ? tag.name || tag.label || tag.value || "" : tag))
        .map((tag) => String(tag == null ? "" : tag).trim())
        .filter(Boolean);
    },
    ...mapActions("inventory", ["addInventoryId", "removeInventoryId"]),
    ...mapActions("leadResponseView", [
      "commitSearchState",
      "commitSearchString",
      "commitLoadState",
    ]),
    onCheckboxChange() {
      if (this.checkValue === "1") {
        this.addInventoryId(this.item.inventory_id);
      } else {
        this.removeInventoryId(this.item.inventory_id);
      }
    },
    // Opens the right-side preview panel (InventoryPreviewPanel.vue): eye icon and 🔍 button
    openPreview(e) {
      if (e && e.stopPropagation) {
        e.stopPropagation();
      }
      this.$emit("open-preview", this.item);
    },
    onRowClick(e) {
      if (
        e &&
        e.target &&
        e.target.closest(
          "button, a, select, input, .custom-chk-container, .inventory-inline-editable, .copyable-text, .thumbnail-magnifier-btn, .zd-no-row-click"
        )
      ) {
        return;
      }
      this.openInventoryDetail(this.item.inventory_id);
    },
    copyVin() {
      if (this.item.vin) {
        this.$helpers.doCopy(this, this.item.vin);
      }
    },
    copyStockNo() {
      if (this.item.stock_no) {
        this.$helpers.doCopy(this, this.item.stock_no);
      }
    },
    onImageError(e) {
      const fallback = this.placeholder_image || "/app-assets/images/slider/01.jpg";
      const cdn = (window.global && window.global.cdn) ? window.global.cdn : "";
      const rawUrls = this.item.image_urls || this.item.image_url || this.item.image || "";
      if (rawUrls) {
        const parts = String(rawUrls).includes(";")
          ? String(rawUrls).split(";")
          : String(rawUrls).split(",");
        const cleanParts = parts.map((p) => p.trim()).filter(Boolean);
        // If index 1 failed, try index 0 before the placeholder
        if (cleanParts[0]) {
          const index0Url = this.$helpers.parseAbsoluteOrRelativeUrl(cdn, cleanParts[0]);
          if (e.target.src !== index0Url && e.target.src !== fallback) {
            e.target.src = index0Url;
            return;
          }
        }
      }
      if (e.target.src !== fallback) {
        e.target.src = fallback;
      }
    },
    openInventoryDetail(id) {
      this.$router.push({ name: "inventory-update", params: { id: id } });
    },
    openInventoryNewTab(id) {
      const routeData = this.$router.resolve({
        name: "inventory-update",
        params: { id: id },
      });
      window.open(routeData.href, "_blank");
    },
    async openWebsiteVdp() {
      const directUrl = this.vdpHref;
      if (directUrl) {
        window.open(directUrl, "_blank", "noopener,noreferrer");
        return;
      }
      if (!this.item || !this.item.inventory_id || this.vdp_loading) return;
      this.vdp_loading = true;
      try {
        const { data } = await axios({
          method: "get",
          url: `${window.location.origin}/api/business/inventory/show/${this.item.inventory_id}`,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        });
        if (data && data.page_url) {
          this.resolved_page_url = data.page_url;
          window.open(data.page_url, "_blank", "noopener,noreferrer");
          return;
        }
      } catch (e) {}
      finally {
        this.vdp_loading = false;
      }
      const toast = new Toast("Website URL is not available for this vehicle.");
      toast.fail("Website URL is not available for this vehicle.");
      toast.close();
    },
    async openCarfax() {
      if (this.item.carfax_url) {
        window.open(this.item.carfax_url, "_blank");
        return;
      }
      try {
        const { data } = await axios.get(
          `${window.location.origin}/api/business/inventory/file/${this.item.inventory_id}`,
          { headers: { Authorization: "Bearer " + window.$cookies.get("_token") } }
        );
        if (data && data.files) {
          const f = data.files.find((file) =>
            file.header && (file.header.toLowerCase().includes("carfax") || file.header.toLowerCase().includes("history"))
          );
          if (f && f.file_url) {
            window.open(this.$helpers.parseAbsoluteOrRelativeUrl(window.global.cdn, f.file_url), "_blank");
            return;
          }
        }
      } catch (e) {}

      this.$swal({
        showConfirmButton: false,
        icon: "info",
        toast: true,
        timer: 3000,
        position: "bottom",
        title: "No Carfax report document attached for this vehicle.",
      });
    },
    async openRepairReport() {
      if (this.item.inspection_url) {
        window.open(this.item.inspection_url, "_blank");
        return;
      }
      try {
        const { data } = await axios.get(
          `${window.location.origin}/api/business/inventory/file/${this.item.inventory_id}`,
          { headers: { Authorization: "Bearer " + window.$cookies.get("_token") } }
        );
        if (data && data.files) {
          const f = data.files.find((file) =>
            file.header && (file.header.toLowerCase().includes("repair") || file.header.toLowerCase().includes("inspection"))
          );
          if (f && f.file_url) {
            window.open(this.$helpers.parseAbsoluteOrRelativeUrl(window.global.cdn, f.file_url), "_blank");
            return;
          }
        }
      } catch (e) {}

      this.$swal({
        showConfirmButton: false,
        icon: "info",
        toast: true,
        timer: 3000,
        position: "bottom",
        title: "No Inspection report document attached for this vehicle.",
      });
    },
    windowSticker(inventory_id) {
      const toast = new Toast("Retrieving Window Sticker...");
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
    searchLeadResponseByStockNumber() {
      this.commitSearchState(true);
      this.commitSearchString(this.item.stock_no);
      this.commitLoadState(false);
      this.$router.push({ name: "lead-responses" });
    },
    isSyndicationActiveInInventory(slug) {
      if (!this.item) return false;
      if (this.$helpers.isValidJsonString(this.item.syndication)) {
        const syndication_list = JSON.parse(this.item.syndication);
        return syndication_list.includes(slug);
      }
      return false;
    },
    updateSyndication(slugs, action) {
      Event.fire("update_bulk_syndication", {
        slugs,
        inventory_ids: [this.item.inventory_id],
        action,
      });
    },

    /* ---------- 3-dot (⋮) actions menu ---------- */
    toggleMenu(e) {
      if (this.menuOpen) {
        this.closeMenu();
        return;
      }
      const rect = e.currentTarget.getBoundingClientRect();
      const menuWidth = 210;
      const menuHeight = 250;
      const left = Math.max(8, rect.right - menuWidth);
      const style = { left: `${left}px`, width: `${menuWidth}px` };
      if (rect.bottom + menuHeight > window.innerHeight) {
        style.bottom = `${window.innerHeight - rect.top + 4}px`;
      } else {
        style.top = `${rect.bottom + 4}px`;
      }
      this.menuStyle = style;
      this.menuOpen = true;
      this.menuAnchor = e.currentTarget;
      document.addEventListener("click", this.onDocumentClickForMenu, true);
      window.addEventListener("scroll", this.closeMenu, true);
      window.addEventListener("resize", this.closeMenu);
    },
    onDocumentClickForMenu(e) {
      // The menu is teleported to <body>, so look it up by class
      if (e.target && e.target.closest && e.target.closest(".zd-inv-action-menu")) return;
      if (this.menuAnchor && this.menuAnchor.contains(e.target)) return;
      this.closeMenu();
    },
    closeMenu() {
      this.menuOpen = false;
      document.removeEventListener("click", this.onDocumentClickForMenu, true);
      window.removeEventListener("scroll", this.closeMenu, true);
      window.removeEventListener("resize", this.closeMenu);
    },
    onMenuAction(action) {
      this.closeMenu();
      const id = this.item.inventory_id;
      switch (action) {
        case "open":
          this.openInventoryDetail(id);
          break;
        case "new-tab":
          this.openInventoryNewTab(id);
          break;
        case "preview":
          this.$emit("open-preview", this.item);
          break;
        case "website":
          this.openWebsiteVdp();
          break;
        case "sticker":
          this.windowSticker(id);
          break;
        case "leads":
          this.searchLeadResponseByStockNumber();
          break;
        default:
          break;
      }
    },
  },
  beforeUnmount() {
    this.closeMenu();
  },
};
