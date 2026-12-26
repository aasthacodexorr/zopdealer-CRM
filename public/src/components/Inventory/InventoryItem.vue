<template>
  <tr
    :id="'inventory_' + item.inventory_id"
    class="inventory-table-row"
    :class="{ 'row-selected': isSelected || checkValue === '1', 'row-compact': isCompact, 'row-last-viewed': isLastViewed }"
  >
    <!-- Checkbox -->
    <td class="col-checkbox" @click.stop>
      <label class="custom-chk-container">
        <input
          class="custom-chk-input"
          @change="onCheckboxChange"
          type="checkbox"
          v-model="checkValue"
          :true-value="'1'"
          :false-value="'0'"
          :data="item.inventory_id"
        />
        <span class="custom-chk-box"></span>
      </label>
    </td>

    <!-- Eye (website visibility) + Star (featured) : display only -->
    <td class="col-flags">
      <div class="flag-icons">
        <!-- Eye: visibility key from the list API (green = shown, grey = hidden). Not clickable. -->
        <span
          class="flag-icon flag-eye"
          :class="{ 'is-on': isVisibleOnWebsite }"
          :title="isVisibleOnWebsite ? 'Shown on website' : 'Hidden from website'"
        >
          <i class="bx" :class="isVisibleOnWebsite ? 'bxs-show' : 'bx-hide'"></i>
        </span>
        <span
          v-if="shownColumns.feature_listing"
          class="flag-icon flag-star"
          :class="{ 'is-on': isFeatured }"
          :title="isFeatured ? 'Featured vehicle' : 'Not featured'"
        >
          <i class="bx" :class="isFeatured ? 'bxs-star' : 'bx-star'"></i>
        </span>
        <!-- Window sticker download: kept for later, not used for now
        <button
          type="button"
          class="flag-icon flag-sticker"
          title="Download Window Sticker"
          @click.stop="windowSticker(item.inventory_id)"
        >
          <i class="bx bxs-purchase-tag-alt"></i>
        </button>
        -->
        <!-- Tags: internal + external tag count; counts on hover, click opens the tag names -->
        <inventory-tag-popover
          class="flag-icon flag-tags"
          :class="{ 'is-on': tagCount > 0 }"
          :tooltip="tagTooltip"
          :internal="internalTagList"
          :external="externalTagList"
        >
          <i class="bx bxs-purchase-tag-alt"></i>
          <span v-if="tagCount > 0" class="tag-count-badge">{{ tagCount }}</span>
        </inventory-tag-popover>
      </div>
    </td>

    <!-- Vehicle: photo + title + stock + VIN -->
    <td class="col-vehicle">
      <div class="vehicle-cell">
        <div
          class="vehicle-thumbnail-wrapper"
          @click.stop="openInventoryDetail(item.inventory_id)"
          title="Click to open vehicle details"
        >
          <img
            :src="thumbnailUrl"
            :alt="vehicleTitle"
            class="vehicle-thumbnail"
            loading="lazy"
            @error="onImageError"
          />
          <span v-if="imageCount > 1" class="thumbnail-count-badge">
            <i class="bx bxs-camera"></i> {{ imageCount }}
          </span>
          <div class="thumbnail-magnifier-btn" @click.stop="openPreview" title="Quick Preview">
            <i class="bx bx-search-alt"></i>
          </div>
        </div>

        <div class="vehicle-info">
          <div
            class="vehicle-primary-title"
            :title="vehicleFullTitle"
            @click.stop="openInventoryDetail(item.inventory_id)"
          >
            {{ vehicleFullTitle }}
          </div>
          <!-- Row 1: VIN + Stock # side by side (numbers only) -->
          <div class="vehicle-meta-line vehicle-meta-line--ids">
            <span class="copyable-text" :title="'Click to copy VIN'" @click.stop="copyVin">
              {{ item.vin || "—" }}
            </span>
            <button
              v-if="item.vin"
              type="button"
              class="zd-inline-copy-btn"
              title="Copy VIN"
              @click.stop="copyVin"
            >
              <i class="bx bx-copy"></i>
            </button>
            <span class="meta-sep">•</span>
            <span class="copyable-text" :title="'Click to copy Stock #'" @click.stop="copyStockNo">
              {{ item.stock_no || "—" }}
            </span>
            <button
              v-if="item.stock_no"
              type="button"
              class="zd-inline-copy-btn"
              title="Copy Stock #"
              @click.stop="copyStockNo"
            >
              <i class="bx bx-copy"></i>
            </button>
          </div>
          <!-- Row 2: Exterior Colour and Odometer -->
          <div v-if="metaColor || metaOdometer" class="vehicle-meta-line vehicle-meta-line--extras">
            <span v-if="metaColor" :title="'Exterior Colour: ' + metaColor">{{ metaColor }}</span>
            <span v-if="metaColor && metaOdometer" class="meta-sep">•</span>
            <span v-if="metaOdometer" title="Odometer">{{ metaOdometer }}</span>
          </div>
        </div>
      </div>
    </td>

    <template v-if="!getCurrentSyndicationViewStatus">
      <!-- Progress: backend progress + progress_color; grey "—" when not sent -->
      <td class="col-progress text-center">
        <span
          class="progress-ring"
          :class="{ 'is-empty': progressInfo.value === null }"
          :title="progressInfo.value === null ? 'Progress: coming soon' : 'Progress ' + progressInfo.value + '%'"
        >
          <svg viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r="18" class="ring-track" />
            <circle
              v-if="progressInfo.value !== null"
              cx="22"
              cy="22"
              r="18"
              transform="rotate(-90 22 22)"
              :style="{ fill: 'none', stroke: progressInfo.color, strokeWidth: 5, strokeLinecap: 'round' }"
              :stroke-dasharray="progressInfo.dash"
            />
          </svg>
          <span
            class="ring-label"
            :style="progressInfo.value !== null ? { color: '#0f172a', fontSize: progressInfo.value >= 100 ? '9px' : '10px', letterSpacing: '-0.3px' } : null"
          >{{ progressInfo.value === null ? "—" : progressInfo.value + "%" }}</span>
        </span>
      </td>

      <!-- Status / Sub status -->
      <td v-if="shownColumns.status" class="col-status">
        <div class="status-line" :class="statusBadgeClass">
          <span class="status-dot"></span>
          <span class="status-text">{{ statusBadgeText }}</span>
        </div>
        <div class="sub-status-box" :class="{ 'is-empty': !subStatusText }" :title="subStatusText || 'No sub status'">
          <span class="sub-status-text">{{ subStatusText || "—" }}</span>
        </div>
      </td>
    </template>

    <!-- Days in stock -->
    <td class="col-dis">
      <span class="dis-pill" :class="daysInStockClass">{{ daysInStockLabel }}</span>
      <div class="dis-stock-date" title="Stock date">{{ stockDateLabel }}</div>
    </td>

    <template v-if="!getCurrentSyndicationViewStatus">
      <!-- ODO (inline editable, as before) -->
      <td v-if="shownColumns.odometer" class="col-odometer" @click.stop>
        <inventory-item-odometer-component
          :distance="item.odometer"
          :metric="item.km_miles || 'KM'"
          column="odometer"
          :stock_no="item.stock_no"
        ></inventory-item-odometer-component>
      </td>

      <!-- Price (inline editable, as before) + special price -->
      <td v-if="shownColumns.price || shownColumns.special_price" class="col-price" @click.stop>
        <div v-if="shownColumns.price" class="price-main">
          <inventory-item-currency-component
            :amount="item.price || item.selling_price || 0"
            column="price"
            :stock_no="item.stock_no"
          ></inventory-item-currency-component>
        </div>
        <div v-if="hasSpecialPrice && shownColumns.special_price" class="price-special" title="Special price">
          <i class="bx bx-check"></i>
          <inventory-item-currency-component
            :amount="item.special_price"
            column="special_price"
            :stock_no="item.stock_no"
          ></inventory-item-currency-component>
        </div>
      </td>

      <!-- Leads: lead_count from the list API -->
      <td class="col-leads text-center">
        <span v-if="leadCount === null" class="text-dash">—</span>
        <span
          v-else
          class="lead-pill"
          :class="leadPillClass"
          :title="leadCount + (leadCount === 1 ? ' lead' : ' leads')"
        >
          <i class="bx" :class="isHotLead ? 'bxs-hot' : 'bxs-group'"></i>
          {{ leadCount }}
        </span>
      </td>

      <!-- Carfax -->
      <td class="col-icon text-center" @click.stop>
        <button
          type="button"
          class="icon-tile tile-carfax"
          :class="{ 'is-off': !hasCarfaxReport }"
          :title="hasCarfaxReport ? 'Open Carfax report' : 'No Carfax report attached'"
          @click="openCarfax"
        >
          C
        </button>
      </td>

      <!-- Inspection -->
      <td class="col-icon text-center" @click.stop>
        <button
          type="button"
          class="icon-tile tile-insp"
          :class="{ 'is-off': !hasInspectionReport }"
          :title="hasInspectionReport ? 'Open inspection report' : 'No inspection report attached'"
          @click="openRepairReport"
        >
          <i class="bx" :class="hasInspectionReport ? 'bx-check-square' : 'bx-square'"></i>
        </button>
      </td>

      <!-- Website / VDP -->
      <td class="col-icon text-center" @click.stop>
        <a
          v-if="vdpHref"
          :href="vdpHref"
          target="_blank"
          rel="noopener noreferrer"
          class="icon-tile tile-web"
          title="View on Website"
        >
          <i class="bx bx-globe"></i>
        </a>
        <button
          v-else
          type="button"
          class="icon-tile tile-web"
          :disabled="vdp_loading"
          title="View on Website"
          @click="openWebsiteVdp"
        >
          <i class="bx" :class="vdp_loading ? 'bx-loader-alt bx-spin' : 'bx-globe'"></i>
        </button>
      </td>

      <!-- Created / Updated (created_at, updated_at from the list API), last columns -->
      <td v-if="shownColumns.created_at" class="col-date col-created">
        <div>{{ createdDateLabel }}</div>
        <div v-if="createdTimeLabel" class="date-time">{{ createdTimeLabel }}</div>
      </td>
      <td v-if="shownColumns.updated_at" class="col-date col-updated">
        <div>{{ updatedDateLabel }}</div>
        <div v-if="updatedTimeLabel" class="date-time">{{ updatedTimeLabel }}</div>
      </td>
      <!-- Body Type / Transmission / Type, when switched on in Customize Columns -->
      <td v-for="col in extraColumns" :key="'extra_' + col.column" class="col-extra text-center">
        {{ item[col.column] || "—" }}
      </td>
    </template>

    <!-- Syndication columns (when Bulk Syndication view is on) -->
    <template v-if="getCurrentSyndicationViewStatus">
      <td
        class="text-center col-syndication-item"
        :key="`inventory_${active_syndication.slug}_${item.inventory_id}`"
        v-for="active_syndication in getActiveSyndicationList"
        @click.stop
      >
        <span
          class="btn badge badge-light-success font-small-2"
          style="cursor: pointer"
          role="button"
          :title="`${active_syndication.label} is ACTIVE for #${item.stock_no}`"
          v-if="isSyndicationActiveInInventory(active_syndication.slug)"
          @click="updateSyndication([active_syndication.slug], 'REMOVE')"
        >
          ACTIVE
        </span>
        <span
          class="btn badge badge-light-danger font-small-2"
          style="cursor: pointer"
          @click="updateSyndication([active_syndication.slug], 'ADD')"
          :title="`${active_syndication.label} is INACTIVE for #${item.stock_no}`"
          v-else
        >
          INACTIVE
        </span>
      </td>
    </template>

    <!-- 3-dot actions: not needed for now, kept for later
    <td class="col-menu text-center" @click.stop>
      <button type="button" class="row-menu-btn" :class="{ 'is-open': menuOpen }" title="More actions" @click="toggleMenu">
        <i class="bx bx-dots-vertical-rounded"></i>
      </button>
      <inventory-action-menu
        ref="actionMenu"
        :open="menuOpen"
        :menu-style="menuStyle"
        @select="onMenuAction"
      ></inventory-action-menu>
    </td>
    -->
  </tr>
</template>

<script>
import inventoryItemMixin from "./inventoryItemMixin";
import InventoryItemCurrencyComponent from "./InventoryItemCurrencyComponent.vue";
import InventoryItemOdometerComponent from "./InventoryItemOdometerComponent.vue";
import InventoryActionMenu from "./InventoryActionMenu.vue";
import InventoryTagPopover from "./InventoryTagPopover.vue";

export default {
  name: "InventoryItem",
  mixins: [inventoryItemMixin],
  props: {
    // From Customize Columns: { column: true/false } and the extra columns at the end of the row
    shownColumns: {
      type: Object,
      default: () => ({
        status: true, odometer: true, price: true, special_price: true, created_at: true, updated_at: true,
        exterior_color: true, feature_listing: true,
      }),
    },
    extraColumns: { type: Array, default: () => [] },
  },
  components: {
    InventoryTagPopover,
    InventoryItemCurrencyComponent,
    InventoryItemOdometerComponent,
    InventoryActionMenu,
  },
  data() {
    let lastViewed = "";
    try {
      lastViewed = sessionStorage.getItem("zd_inventory_last_viewed") || "";
    } catch (e) {}
    return { lastViewedId: lastViewed };
  },
  mounted() {
    if (this.isLastViewed) {
      this.$nextTick(() => {
        if (this.$el && this.$el.scrollIntoView) {
          this.$el.scrollIntoView({ block: "center", behavior: "auto" });
        }
      });
    }
  },
  computed: {
    isLastViewed() {
      return (
        this.lastViewedId !== "" &&
        String(this.item.inventory_id) === String(this.lastViewedId)
      );
    },
    displayExteriorColor() {
      const c = String((this.item && this.item.exterior_color) || "").trim();
      if (!c || c.toLowerCase() === "null" || c === "—" || c === "-") return "";
      return c;
    },
    displayOdometerText() {
      const odo = this.item && this.item.odometer;
      if (odo === null || odo === undefined || odo === "") return "";
      const num = Number(String(odo).replace(/,/g, ""));
      const unit = (this.item && this.item.km_miles) || "KM";
      return !isNaN(num) ? `${num.toLocaleString()} ${unit}` : `${odo} ${unit}`;
    },
    metaColor() {
      return this.shownColumns.exterior_color ? this.displayExteriorColor : "";
    },
    metaOdometer() {
      return this.shownColumns.odometer ? this.displayOdometerText : "";
    },
    exteriorColorChip() {
      const name = this.displayExteriorColor.toLowerCase();
      if (!name) return null;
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
  },
};
</script>

<style scoped lang="scss">
.inventory-table-row {
  cursor: default;
  transition: background-color 0.15s ease;
  background-color: #ffffff;

  &:hover {
    background-color: #f8fafc;
  }

  &.row-selected {
    background-color: #eff6ff !important;
  }

  /* Row of the vehicle the user just came back from */
  &.row-last-viewed {
    background-color: #fff8e1 !important;
    animation: zd-row-flash 1.6s ease-out 1;
    td:first-child {
      box-shadow: inset 3px 0 0 #f59e0b;
    }
  }

  td {
    padding: 7px 8px;
    vertical-align: middle;
    font-size: 14.625px;
    line-height: 1.3;
    white-space: nowrap;
    border-bottom: 1px solid #eef2f6;
    color: #1e293b;
  }
}

/* Checkbox */
.col-checkbox {
  width: 36px;
  min-width: 36px;
  text-align: center;
}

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
    border-radius: 4px;
    transition: all 0.15s ease;

    &:after {
      content: "";
      position: absolute;
      display: none;
      left: 4px;
      top: 1px;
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

/* Eye + Star */
.col-flags {
  width: 58px;
  min-width: 58px;
}

.flag-icons {
  display: flex;
  align-items: center;
  gap: 1px;
}

.flag-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 19.19px;
  color: #cbd5e1;
  line-height: 1;
  padding: 0;
  border: 0;
  background: transparent;

  /* Eye is display only (hover shows the text); tags open a small popup on click */
  &.flag-eye {
    cursor: default;
  }

  &.flag-tags {
    cursor: pointer;
  }

  &.flag-eye.is-on {
    color: #16a34a;
  }

  &.flag-star.is-on {
    color: #f5b301;
  }

  /* Tags: grey with no tags; black icon + blue count badge when the vehicle has tags */
  &.flag-tags {
    position: relative;
    font-size: 18.18px;
    color: #cbd5e1;

    &.is-on {
      color: #0f172a;
    }

    .tag-count-badge {
      position: absolute;
      top: -3px;
      right: -5px;
      min-width: 12px;
      height: 12px;
      padding: 0 2.5px;
      border-radius: 6px;
      background: #2563eb;
      color: #ffffff;
      font-size: 8.08px;
      font-weight: 700;
      line-height: 12px;
      text-align: center;
      box-shadow: 0 0 0 1.5px #ffffff;
    }
  }

  /* Window sticker download (as in the old design) */
  &.flag-sticker {
    color: #94a3b8;
    font-size: 18.18px;
    border-radius: 6px;
    transition: color 0.12s ease, transform 0.12s ease;

    &:hover {
      color: #2563eb;
      transform: scale(1.12);
    }
  }
}

/* Vehicle: photo always on the left, text right after it */
td.col-vehicle {
  width: 300px;
  min-width: 300px;
  max-width: 320px;
  text-align: left !important;
}

.vehicle-cell {
  display: flex !important;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  width: 100%;
  margin: 0;
  text-align: left;
}

.vehicle-thumbnail-wrapper {
  position: relative;
  flex: 0 0 84px;
  width: 84px;
  height: 54px;
  border-radius: 6px;
  overflow: hidden;
  background: #f1f5f9;
  cursor: pointer;

  &:hover {
    .vehicle-thumbnail {
      transform: scale(1.06);
    }

    .thumbnail-magnifier-btn {
      opacity: 1;
      pointer-events: auto;
      transform: translate(-50%, -50%) scale(1);
    }
  }
}

.vehicle-thumbnail {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.25s ease;
}

.thumbnail-count-badge {
  position: absolute;
  bottom: 3px;
  right: 3px;
  background: rgba(15, 23, 42, 0.78);
  color: #ffffff;
  font-size: 10.1px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 9px;
  line-height: 1.3;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  z-index: 3;

  i {
    font-size: 9.595px;
  }
}

.thumbnail-magnifier-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(0.75);
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #2563eb;
  border: 1.5px solid #ffffff;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 10px rgba(37, 99, 235, 0.5);
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.18s ease, transform 0.2s ease;
  z-index: 4;

  i {
    font-size: 13.13px;
  }
}

.vehicle-info {
  flex: 1 1 auto;
  min-width: 0;
  text-align: left;
}

.vehicle-primary-title {
  font-size: 15.635px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.3;
  white-space: normal;
  overflow-wrap: anywhere;
  cursor: pointer;

  &:hover {
    color: #2563eb;
  }
}

.vehicle-meta-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px;
  margin-top: 1px;
  font-size: 14.12px;
  line-height: 1.3;
  color: #334155;

  .meta-label {
    color: #475569;
  }

  .meta-sep {
    color: #94a3b8;
    margin: 0 2px;
  }

  .copyable-text {
    cursor: pointer;
    overflow-wrap: anywhere;

    &:hover {
      color: #2563eb;
    }
  }

  &--extras {
    margin-top: 3px;
  }

  /* VIN (max 17) + Stock # (max 8) always stay on one line with their copy icons */
  &--ids {
    flex-wrap: nowrap;
    white-space: nowrap;

    .copyable-text {
      white-space: nowrap;
      overflow-wrap: normal;
      flex: 0 0 auto;
    }
  }
}

.zd-list-colour-wrap {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.zd-list-colour-chip {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 7px;
  border: 1px solid #e2e8f0;
  border-radius: 5px;
  background: #f8fafc;
  color: #1f2937;
  font-size: 13.615px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}

.zd-inline-copy-btn {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #64748b;
  cursor: pointer;

  i {
    font-size: 14.12px;
  }

  &:hover {
    color: #2563eb;
    background: #eff6ff;
  }
}

/* Progress ring (placeholder) */
.col-progress {
  width: 68px;
  min-width: 68px;
}

.progress-ring {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;

  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .ring-track {
    fill: none;
    stroke: #e5e7eb;
    stroke-width: 5;
  }

  .ring-label {
    position: relative;
    font-size: 12.12px;
    font-weight: 700;
    color: #94a3b8;
  }
}

/* Status / Sub status */
.col-status {
  width: 150px;
  min-width: 150px;
}

.status-line {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap; /* status pill always on one line */
  padding: 1px 6px;
  border-radius: 5px;
  font-size: 14.625px;
  font-weight: 600;

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }

  &.is-active {
    color: #15803d;
    background: #ecfdf3;
  }

  &.is-sold {
    color: #b91c1c;
    background: #fef2f2;
  }

  &.is-pending {
    color: #a16207;
    background: #fefce8;
  }

  &.is-muted {
    color: #6b21a8;
    background: #faf5ff;
  }
}

.sub-status-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  margin-top: 3px;
  font-size: 14.12px;
  line-height: 1.35;
  color: #64748b;
  white-space: normal;

  .sub-status-text {
    overflow-wrap: anywhere;
  }

  &.is-empty {
    color: #94a3b8;
  }
}

/* Days in stock */
.col-dis {
  width: 118px;
  min-width: 118px;
  text-align: center;
}

.dis-pill {
  display: inline-block;
  padding: 2px 12px;
  border-radius: 7px;
  font-size: 15.13px;
  font-weight: 700;
  line-height: 1.35;

  &.is-fresh {
    background: #dcfce7;
    color: #166534;
  }

  &.is-aging {
    background: #fef3c7;
    color: #92400e;
  }

  &.is-old {
    background: #fee2e2;
    color: #991b1b;
  }

  &.is-none {
    background: #f1f5f9;
    color: #94a3b8;
  }
}

.dis-stock-date {
  margin-top: 3px;
  font-size: 13.615px;
  color: #475569;
}

/* ODO, price */
.col-odometer {
  width: 92px;
  min-width: 92px;
  text-align: center;
  font-size: 14.625px;
}

.col-price {
  width: 100px;
  min-width: 100px;
  text-align: center;
}

.price-main {
  font-size: 15.15px;
  font-weight: 700;
  color: #0f172a;
}

.price-special {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-top: 2px;
  padding: 0 7px;
  border-radius: 6px;
  background: #ecfdf3;
  color: #15803d;
  font-size: 12.12px;
  font-weight: 700;

  i {
    font-size: 14.14px;
  }
}

.text-dash {
  color: #94a3b8;
  font-weight: 600;
}

/* Leads, icon columns, menu */
.col-leads {
  width: 56px;
  min-width: 56px;
}

.lead-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  font-size: 14.625px;
  font-weight: 700;
  line-height: 1.3;

  i {
    font-size: 14.14px;
  }

  &.is-has {
    color: #1d4ed8;
    background: #ffffff;
  }

  &.is-hot {
    color: #dc2626;
    background: #fef2f2;
    border-color: #fecaca;
  }

  &.is-zero {
    color: #94a3b8;
    background: #ffffff;
  }
}

.col-icon {
  width: 46px;
  min-width: 46px;
  padding-left: 4px !important;
  padding-right: 4px !important;
}

.icon-tile {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border-radius: 6px;
  border: 0;
  background: transparent;
  cursor: pointer;
  font-size: 18.18px;
  line-height: 1;
  text-decoration: none;
  transition: transform 0.12s ease;

  &:hover {
    transform: translateY(-1px);
  }

  &.tile-carfax {
    background: #000000;
    color: #ffffff;
    font-size: 13.13px;
    font-weight: 800;
  }

  &.tile-insp {
    color: #16a34a;
    font-size: 22.22px;
  }

  &.tile-web {
    color: #2563eb;
    font-size: 21.21px;
  }

  &.is-off {
    opacity: 0.35;

    &.tile-carfax {
      background: #94a3b8;
    }

    &.tile-insp {
      color: #94a3b8;
    }
  }
}

.col-menu {
  width: 36px;
  min-width: 36px;
  padding-left: 2px !important;
  padding-right: 6px !important;
}

.row-menu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #0f172a;
  font-size: 19.19px;
  cursor: pointer;

  &:hover,
  &.is-open {
    background: #f1f5f9;
  }
}

.col-syndication-item {
  min-width: 100px;
}

/* Compact row density */
tr.row-compact {
  td {
    padding: 3px 6px !important;
  }

  .vehicle-thumbnail-wrapper {
    flex-basis: 60px;
    width: 60px;
    height: 40px;
  }

  .thumbnail-count-badge {
    font-size: 9.09px;
    padding: 0 4px;
  }

  .vehicle-primary-title {
    font-size: 14.625px;
  }

  .vehicle-meta-line {
    font-size: 13.11px;
    margin-top: 0;
  }

  .progress-ring {
    width: 34px;
    height: 34px;
  }

  .sub-status-box {
    margin-top: 2px;
    padding: 1px 6px;
  }

  .dis-pill {
    font-size: 14.12px;
    padding: 1px 10px;
  }

  .price-main {
    font-size: 13.635px;
  }
}

/* ---------- Tight widths: every column fits at 100% zoom on a laptop (no side scroll) ---------- */
.inventory-table-row {
  td {
    padding: 7px 6px;
  }

  .col-checkbox { width: 32px; min-width: 32px; max-width: 32px; }
  .col-flags {
    width: 32px;
    min-width: 32px;
    max-width: 32px;
    padding-left: 2px !important;
    padding-right: 2px !important;
  }

  /* Eye, star and sticker stacked in one narrow column */
  .flag-icons {
    flex-direction: column;
    justify-content: center;
    gap: 3px;
  }

  .flag-icon {
    flex: 0 0 20px;
    width: 22px;
    height: 20px;
    font-size: 17.17px;
  }

  .flag-icon.flag-eye {
    font-size: 18.18px;
  }
  td.col-vehicle { width: 336px; min-width: 336px; max-width: 336px; }
  .col-progress { width: 56px; min-width: 56px; }
  .col-status { width: 128px; min-width: 128px; }
  .col-dis { width: 108px; min-width: 108px; }
  .col-date { width: 84px; min-width: 84px; }
  .col-odometer { width: 70px; min-width: 70px; }
  .col-price { width: 88px; min-width: 88px; }
  .col-leads { width: 46px; min-width: 46px; }
  .col-icon {
    width: 34px;
    min-width: 34px;
    padding-left: 2px !important;
    padding-right: 2px !important;
  }
  .col-menu { width: 30px; min-width: 30px; }
}

.inventory-table-row .vehicle-cell {
  gap: 8px;
}

.inventory-table-row .vehicle-thumbnail-wrapper {
  flex: 0 0 74px;
  width: 74px;
  height: 48px;
}

.inventory-table-row .progress-ring {
  width: 38px;
  height: 38px;
}

.inventory-table-row .sub-status-box {
  max-width: 100%;
}

/* Status text can wrap to the next line instead of being cut */
.inventory-table-row .col-status {
  white-space: normal;
}

/* Created / Updated dates */
.inventory-table-row .col-extra {
  font-size: 13.615px;
  color: #1e293b;
  white-space: normal;
}

.inventory-table-row .col-date {
  text-align: center;
  font-size: 13.615px;
  color: #1e293b;
  white-space: nowrap; /* date on one line, e.g. "Dec 11, 2026" */

  .date-time {
    margin-top: 2px;
    font-size: 13.11px;
    color: #64748b;
  }
}

.inventory-table-row .dis-stock-date {
  font-size: 13.11px;
  white-space: nowrap;
}

.inventory-table-row .price-main {
  font-size: 14.14px;
}

/* ---------- Cursor: hand only on things that do something when clicked ---------- */
/* app.scss sets "cursor: pointer !important" on every inventory row; read-only cells get the normal cursor */
.inventory-table-row {
  cursor: default !important;

  td {
    cursor: default;
  }

  .status-line,
  .sub-status-box,
  .flag-star,
  .progress-ring,
  .dis-pill,
  .dis-stock-date,
  .lead-pill,
  .text-dash {
    cursor: default !important;
  }

  .custom-chk-container,
  .vehicle-thumbnail-wrapper,
  .thumbnail-magnifier-btn,
  .vehicle-primary-title,
  .copyable-text,
  .zd-inline-copy-btn,
  .icon-tile,
  .row-menu-btn,
  .flag-sticker {
    cursor: pointer !important;
  }

  /* Report not available: shown greyed out, normal cursor */
  .icon-tile.is-off {
    cursor: default !important;
  }
}
@keyframes zd-row-flash {
  0% { background-color: #fde68a; }
  100% { background-color: #fff8e1; }
}
</style>
