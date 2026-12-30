<template>
  <div
    :id="'inventory_card_' + item.inventory_id"
    class="inv-card"
    :class="{ 'is-selected': isSelected || checkValue === '1' }"
  >
    <!-- Photo (click opens vehicle details) -->
    <div
      class="inv-card-photo"
      title="Click to open vehicle details"
      @click="openInventoryDetail(item.inventory_id)"
    >
      <img
        :src="thumbnailUrl"
        :alt="vehicleTitle"
        loading="lazy"
        @error="onImageError"
      />

      <label class="custom-chk-container card-chk" @click.stop>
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

      <div class="card-flags">
        <!-- Eye: visibility key from the list API (green = shown, grey = hidden). Not clickable, same as the table. -->
        <span
          class="card-flag card-flag-eye"
          :class="{ 'is-eye-on': isVisibleOnWebsite }"
          :title="isVisibleOnWebsite ? 'Shown on website' : 'Hidden from website'"
          @click.stop
        >
          <i class="bx" :class="isVisibleOnWebsite ? 'bxs-show' : 'bx-hide'"></i>
        </span>
        <span
          class="card-flag"
          :class="{ 'is-star-on': isFeatured }"
          :title="isFeatured ? 'Featured vehicle' : 'Not featured'"
          @click.stop
        >
          <i class="bx" :class="isFeatured ? 'bxs-star' : 'bx-star'"></i>
        </span>
        <!-- Window sticker download: kept for later, not used for now (same as the table)
        <button
          type="button"
          class="card-flag card-flag-sticker"
          title="Download Window Sticker"
          @click.stop="windowSticker(item.inventory_id)"
        >
          <i class="bx bxs-purchase-tag-alt"></i>
        </button>
        -->
        <!-- Tags: internal + external tag count; counts on hover, click opens the tag names (same as the table) -->
        <inventory-tag-popover
          class="card-flag card-flag-tags"
          :class="{ 'is-on': tagCount > 0 }"
          :tooltip="tagTooltip"
          :internal="internalTagList"
          :external="externalTagList"
        >
          <i class="bx bxs-purchase-tag-alt"></i>
          <span v-if="tagCount > 0" class="tag-count-badge">{{ tagCount }}</span>
        </inventory-tag-popover>
      </div>

      <span v-if="imageCount > 1" class="card-photo-count">
        <i class="bx bxs-camera"></i> {{ imageCount }}
      </span>

      <button type="button" class="card-preview-btn" title="Quick Preview" @click.stop="openPreview">
        <i class="bx bx-search-alt"></i>
      </button>
    </div>

    <!-- Body -->
    <div class="inv-card-body">
      <div class="card-title-row">
        <div
          class="card-title"
          :title="vehicleFullTitle + ' · Click to open vehicle details'"
          @click="openInventoryDetail(item.inventory_id)"
        >
          {{ vehicleFullTitle }}
        </div>
        <!-- 3-dot menu: kept for later, not used for now (same as the table)
        <button type="button" class="row-menu-btn" :class="{ 'is-open': menuOpen }" title="More actions" @click.stop="toggleMenu">
          <i class="bx bx-dots-vertical-rounded"></i>
        </button>
        <inventory-action-menu
          ref="actionMenu"
          :open="menuOpen"
          :menu-style="menuStyle"
          @select="onMenuAction"
        ></inventory-action-menu>
        -->
      </div>

      <!-- Same order as the table: VIN, then Stock -->
      <div class="card-meta-line">
        <span class="meta-label">VIN:</span>
        <span class="copyable-text" @click.stop="copyVin">{{ item.vin || "—" }}</span>
        <button v-if="item.vin" type="button" class="zd-inline-copy-btn" title="Copy VIN" @click.stop="copyVin">
          <i class="bx bx-copy"></i>
        </button>
      </div>
      <div class="card-meta-line">
        <span class="meta-label">Stock:</span>
        <span class="copyable-text" @click.stop="copyStockNo">{{ item.stock_no || "—" }}</span>
        <button v-if="item.stock_no" type="button" class="zd-inline-copy-btn" title="Copy Stock #" @click.stop="copyStockNo">
          <i class="bx bx-copy"></i>
        </button>
      </div>

      <div class="card-status-row">
        <span class="status-line" :class="statusBadgeClass">
          <span class="status-dot"></span>{{ statusBadgeText }}
        </span>
        <span class="card-sub-status" :title="subStatusText || 'No sub status'">{{ subStatusText || "—" }}</span>
      </div>

      <div class="card-stats-row">
        <div class="card-stat">
          <span class="dis-pill" :class="daysInStockClass">{{ daysInStockLabel }}</span>
          <span class="card-stat-sub" title="Stock date">{{ stockDateLabel }}</span>
        </div>
        <div class="card-stat card-stat-right" @click.stop>
          <inventory-item-odometer-component
            :distance="item.odometer"
            :metric="item.km_miles || 'KM'"
            column="odometer"
            :stock_no="item.stock_no"
          ></inventory-item-odometer-component>
        </div>
      </div>

      <div class="card-price-row" @click.stop>
        <div>
          <div class="card-price">
            <inventory-item-currency-component
              :amount="item.price || item.selling_price || 0"
              column="price"
              :stock_no="item.stock_no"
            ></inventory-item-currency-component>
          </div>
          <div v-if="hasSpecialPrice" class="price-special" title="Special price">
            <i class="bx bx-check"></i>
            <inventory-item-currency-component
              :amount="item.special_price"
              column="special_price"
              :stock_no="item.stock_no"
            ></inventory-item-currency-component>
          </div>
        </div>
        <div v-if="leadCount === null" class="card-leads is-none">
          <i class="bx bxs-group"></i> <span class="text-dash">—</span>
        </div>
        <div
          v-else
          class="card-leads"
          :class="leadPillClass"
          :title="leadCount + (leadCount === 1 ? ' lead' : ' leads')"
        >
          <i class="bx" :class="isHotLead ? 'bxs-hot' : 'bxs-group'"></i> {{ leadCount }}
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="inv-card-footer" @click.stop>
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

      <div class="card-icons">
        <button
          type="button"
          class="icon-tile tile-carfax"
          :class="{ 'is-off': !hasCarfaxReport }"
          :title="hasCarfaxReport ? 'Open Carfax report' : 'No Carfax report attached'"
          @click="openCarfax"
        >
          C
        </button>
        <button
          type="button"
          class="icon-tile tile-insp"
          :class="{ 'is-off': !hasInspectionReport }"
          :title="hasInspectionReport ? 'Open inspection report' : 'No inspection report attached'"
          @click="openRepairReport"
        >
          <i class="bx" :class="hasInspectionReport ? 'bx-check-square' : 'bx-square'"></i>
        </button>
        <!-- Disclosure tile removed (DISC column is removed from the table too)
        <span class="icon-tile tile-disc" title="Disclosure: coming soon">—</span>
        -->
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
      </div>
    </div>
  </div>
</template>

<script>
import inventoryItemMixin from "./inventoryItemMixin";
import InventoryItemCurrencyComponent from "./InventoryItemCurrencyComponent.vue";
import InventoryItemOdometerComponent from "./InventoryItemOdometerComponent.vue";
import InventoryActionMenu from "./InventoryActionMenu.vue";
import InventoryTagPopover from "./InventoryTagPopover.vue";

export default {
  name: "InventoryCard",
  mixins: [inventoryItemMixin],
  components: {
    InventoryTagPopover,
    InventoryItemCurrencyComponent,
    InventoryItemOdometerComponent,
    InventoryActionMenu,
  },
};
</script>

<style scoped lang="scss">
.inv-card {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #e6eaf0;
  border-radius: 12px;
  overflow: hidden;
  cursor: default;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  transition: box-shadow 0.15s ease, border-color 0.15s ease, transform 0.15s ease;

  &:hover {
    border-color: #cbd5e1;
    box-shadow: 0 8px 22px rgba(15, 23, 42, 0.08);
    transform: translateY(-1px);

    .card-preview-btn {
      opacity: 1;
    }
  }

  &.is-selected {
    border-color: #2563eb;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.18);
  }
}

/* Photo */
.inv-card-photo {
  position: relative;
  height: 170px;
  background: #f1f5f9;
  cursor: pointer;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

/* Checkbox on the photo's top-left corner, level with the eye / star / tag icons.
   Two classes: .custom-chk-container below sets position: relative, which dropped it onto the title */
.custom-chk-container.card-chk {
  position: absolute;
  top: 13px;
  left: 12px;
  z-index: 3;
  padding: 4px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.92);
}

.card-flags {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  gap: 6px;
  z-index: 3;
}

.card-flag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: #94a3b8;
  font-size: 18.18px;
  padding: 0;
  border: 0;
  cursor: default;

  /* Eye and tags are display only (hover shows the text) */
  &.card-flag-eye {
    cursor: default;
  }

  &.card-flag-tags {
    cursor: pointer !important;
  }

  /* Tags: grey with no tags; black icon + blue count badge when the vehicle has tags */
  &.card-flag-tags {
    position: relative;
    color: #cbd5e1;

    &.is-on {
      color: #0f172a;
    }

    .tag-count-badge {
      position: absolute;
      top: -4px;
      right: -5px;
      min-width: 16px;
      height: 16px;
      padding: 0 4px;
      border-radius: 8px;
      background: #2563eb;
      color: #ffffff;
      font-size: 10.1px;
      font-weight: 700;
      line-height: 16px;
      text-align: center;
      box-shadow: 0 0 0 1.5px #ffffff;
    }
  }

  &.is-eye-on {
    color: #16a34a;
  }

  &.is-star-on {
    color: #f5b301;
  }
}

.card-photo-count {
  position: absolute;
  right: 10px;
  bottom: 10px;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.78);
  color: #ffffff;
  font-size: 11.615px;
  font-weight: 600;
}

.card-preview-btn {
  position: absolute;
  left: 10px;
  bottom: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 50%;
  background: #2563eb;
  color: #ffffff;
  font-size: 15.15px;
  opacity: 0;
  transition: opacity 0.15s ease;
  cursor: pointer;
}

/* Body */
.inv-card-body {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  padding: 12px 12px 10px;
}

.card-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 6px;
}

.card-title {
  margin: 0 0 4px; /* the theme adds a big bottom margin to .card-title */
  font-size: 15.15px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.3;
  white-space: normal;
  overflow-wrap: anywhere;
  cursor: pointer;

  &:hover {
    color: #2563eb;
  }
}

.row-menu-btn {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin: -3px -6px 0 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #334155;
  font-size: 20.2px;
  cursor: pointer;

  &:hover,
  &.is-open {
    background: #f1f5f9;
  }
}

.card-meta-line {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 2px;
  font-size: 12.625px;
  color: #334155;

  .meta-label {
    color: #475569;
  }

  .copyable-text {
    cursor: pointer;
    white-space: nowrap;

    &:hover {
      color: #2563eb;
    }
  }
}

.zd-inline-copy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #64748b;
  cursor: pointer;

  i {
    font-size: 13.13px;
  }

  &:hover {
    color: #2563eb;
    background: #eff6ff;
  }
}

.card-status-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  margin-top: 8px;
  min-width: 0;

  /* status pill stays on one line; sub status wraps below if needed */
  .status-line {
    white-space: nowrap;
  }
}

.status-line {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12.625px;
  font-weight: 600;

  .status-dot {
    width: 7px;
    height: 7px;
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

.card-sub-status {
  min-width: 0;
  font-size: 12.12px;
  color: #64748b;
  white-space: normal;
  overflow-wrap: anywhere;
}

/* Days in stock + stock date on the left, odometer on the right, all on one line */
.card-stats-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 8px;
}

.card-stat {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.13px;
  font-weight: 500;
  color: #1e293b;
}

.card-stat-sub {
  font-size: 12.12px;
  font-weight: 400;
  color: #475569;
  white-space: nowrap;
}

.dis-pill {
  display: inline-block;
  padding: 2px 12px;
  border-radius: 8px;
  font-size: 13.13px;
  font-weight: 700;
  line-height: 1.3;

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

.card-price-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-top: auto; /* price stays at the bottom, so it lines up across a row of cards */
  padding-top: 8px;
  cursor: default;
}

.card-price {
  font-size: 19.19px;
  font-weight: 800;
  color: #0f172a;
}

.price-special {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-top: 2px;
  padding: 1px 8px;
  border-radius: 6px;
  background: #ecfdf3;
  color: #15803d;
  font-size: 12.12px;
  font-weight: 700;

  i {
    font-size: 14.14px;
  }
}

.card-leads {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  color: #94a3b8;
  font-size: 13.13px;
  font-weight: 700;

  &.is-has {
    color: #1d4ed8;
  }

  &.is-hot {
    color: #dc2626;
    background: #fef2f2;
    border-color: #fecaca;
  }
}

.text-dash {
  color: #94a3b8;
  font-weight: 600;
}

/* Footer */
.inv-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  border-top: 1px solid #eef2f6;
  cursor: default;
}

.progress-ring {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;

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

.card-icons {
  display: flex;
  align-items: center;
  gap: 6px;
}

.icon-tile {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 7px;
  border: 0;
  background: transparent;
  cursor: pointer;
  font-size: 18.18px;
  line-height: 1;
  text-decoration: none;

  &.tile-carfax {
    background: #000000;
    color: #ffffff;
    font-size: 14.14px;
    font-weight: 800;
  }

  &.tile-insp {
    color: #16a34a;
    font-size: 23.23px;
  }

  &.tile-disc {
    color: #94a3b8;
    font-size: 14.14px;
    font-weight: 700;
    cursor: default;
  }

  &.tile-web {
    color: #2563eb;
    font-size: 22.22px;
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

/* Checkbox (same look as the table) */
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
    height: 16px;
    width: 16px;
    background-color: #ffffff;
    border: 1.5px solid #cbd5e1;
    border-radius: 4px;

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
}

/* ---------- Cursor: hand only on clickable parts; status, DIS, star, leads are read-only ---------- */
.inv-card {
  .card-flag:not(.card-flag-eye):not(.card-flag-sticker):not(.card-flag-tags),
  .lead-pill,
  .sub-status-box,
  .status-line,
  .dis-pill,
  .progress-ring {
    cursor: default !important;
  }

  .is-off {
    cursor: default !important;
  }
}

/* Window sticker download in the card corner (as in the old design) */
.card-flag.card-flag-sticker {
  cursor: pointer;
  color: #64748b;

  &:hover {
    color: #2563eb;
  }
}
</style>
