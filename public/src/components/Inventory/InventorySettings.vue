<template>
  <!-- BEGIN: Content-->
  <div class="app-content content zd-inventory-settings-page">
    <div class="content-overlay"></div>
    <!-- form layout section start -->
    <form class="ivs-shell">
        <!-- Sections (back arrow: Layout/Header.vue > backLink): panel on the left; on phones the same tab row as the vehicle page -->
        <nav class="inventory-top-tabs ivs-side" aria-label="Inventory settings sections">
          <ul class="nav inventory-top-tabs__list" role="tablist">
            <li v-for="item in sections" :key="item.key" class="nav-item">
              <a
                :id="'ivs-tab-' + item.key"
                class="nav-link"
                :class="{ active: section === item.key }"
                href="#"
                role="tab"
                :aria-controls="item.pane"
                :aria-selected="section === item.key ? 'true' : 'false'"
                @click.prevent="section = item.key"
              >
                <i class="bx" :class="item.icon"></i>
                <span>{{ item.label }}</span>
              </a>
            </li>
          </ul>
        </nav>
        <!-- Above the menu and the card; on phones between the tab row and the card -->
        <p v-if="isGeneral" class="ivs-note">
          <i class="bx bx-info-circle"></i>
          These settings do not affect existing inventories and will be applied only to new inventories.
        </p>
        <div class="tab-content">
          <!-- Title & Description, Default Financing and Stock Preferences are one form with one Save -->
          <inventory-settings-general
            :section="section"
            :class="{ active: isGeneral }"
          ></inventory-settings-general>
          <inventory-settings-image :class="{ active: section === 'images' }"></inventory-settings-image>
          <inventory-settings-syndication :class="{ active: section === 'syndication' }"></inventory-settings-syndication>
          <inventory-settings-location :class="{ active: section === 'locations' }"></inventory-settings-location>
        </div>
    </form>
    <!-- form layout section end -->
  </div>
  <!-- END: Content-->
</template>
<script>
import InventorySettingsGeneral from "./InventorySettingsGeneral";
import InventorySettingsLocation from "./InventorySettingsLocation";
import InventorySettingsImage from "./InventorySettingsImage";
import InventorySettingsSyndication from './InventorySettingsSyndication';
export default {
  name: "InventorySettings",
  components: {
    InventorySettingsGeneral,
    InventorySettingsLocation,
    InventorySettingsImage,
    InventorySettingsSyndication
  },
  data() {
    return {
      section: "title", // the open section
      // Side menu, in this order. pane = id of the box that shows the section
      sections: [
        { key: "title", label: "Title & Description", icon: "bx-text", pane: "inventory-setting-file" },
        { key: "financing", label: "Default Financing", icon: "bx-dollar-circle", pane: "inventory-setting-file" },
        { key: "images", label: "Images", icon: "bx-image", pane: "image-setting" },
        { key: "syndication", label: "Syndication", icon: "bx-transfer", pane: "syndication-setting" },
        { key: "locations", label: "Locations", icon: "bx-map-pin", pane: "locations-setting" },
        { key: "stock", label: "Stock Preferences", icon: "bx-hash", pane: "inventory-setting-file" },
      ],
    };
  },
  computed: {
    // Sections of the general form; the note about new inventories is only for them
    isGeneral() {
      return ["title", "financing", "stock"].includes(this.section);
    },
  },
};
</script>
<style lang="scss">
/* ==========================================================================
   Inventory Settings (classes: ivs-*). The sections are listed in data() > sections.
   Same look as the vehicle page (tab row, cards, fields, Save bar) and the lists (tables).
   Sections: panel on the left (.ivs-side); on phones a tab row on top.
   The phone tab row and the base Save bar styles are in InventoryManage.vue.
   ========================================================================== */
.zd-inventory-settings-page {
  background: #f5f7fb;
  font-family: var(--zd-font-family);
  font-size: 14.13px;
  color: #0f172a;

  .ivs-shell { margin: 0; }
  .tab-content, .tab-pane { margin: 0 !important; padding: 0 !important; }
  .ivs-scroll { padding: 8px 12px 16px; }

  .ivs-save { position: static; margin: 0; }

  /* Sections on the left and Save at the bottom stay in place; only the section scrolls */
  @media (min-width: 768px) {
    height: 100vh !important;
    overflow: hidden !important;
    display: flex;
    flex-direction: column;
    padding-top: 46px !important;
    padding-bottom: 0 !important;

    .ivs-shell,
    .ivs-shell > .tab-content,
    .ivs-shell > .tab-content > .tab-pane.active {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .ivs-shell > .tab-content { min-width: 0; }

    .ivs-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; }

    /* ---------- Left panel ---------- */
    /* Row 1: the note over the full width. Row 2: the menu and the card, starting at the same level */
    .ivs-shell { display: grid; grid-template-columns: 244px minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
    .ivs-shell > .ivs-note { grid-area: 1 / 1 / 2 / 3; margin: 12px 12px 0; }
    .ivs-shell > .ivs-side { grid-area: 2 / 1; }
    .ivs-shell > .tab-content { grid-area: 2 / 2; }
    .ivs-side {
      flex-direction: column;
      align-items: stretch;
      justify-content: flex-start;
      margin: 12px;
      padding: 10px;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow-y: auto;

      .inventory-top-tabs__list { flex: 0 0 auto; flex-direction: column; gap: 4px; overflow: visible; }
      .nav-item { width: 100%; margin: 0; }
      .nav-link {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        height: 40px;
        margin: 0;
        padding: 0 12px;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: #334155;
        font-size: 14.63px;
        font-weight: 500;
        transition: background .15s ease, color .15s ease;
        i { margin: 0; font-size: 20px; color: #64748b; }
        &::after { display: none; }
        &:hover { background: #f5f7fb; color: #0f172a; }
        &:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(37, 99, 235, .18); }
        &.active { background: #eaf1ff; color: #2563eb; font-weight: 600;
          i { color: #2563eb; } }
      }
    }

    /* Content starts at the panel's top edge and ends at its bottom edge */
    .ivs-scroll { padding: 12px 12px 12px 0; }
    /* Table sections: no space inside the scroll area above the table. The table heading sticks below
       that space, so rows would show above the heading while scrolling */
    #image-setting, #syndication-setting, #locations-setting {
      .ivs-scroll { margin-top: 12px; padding-top: 0; }
    }
    .ivs-save { min-height: 54px; margin: 0 12px 12px 0 !important; padding: 8px 12px; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: none; }
  }

  .btn { border-radius: 6px !important; }
  .btn-primary { background: #2563eb !important; border-color: #2563eb !important; color: #fff !important;
    &:hover:not(:disabled) { background: #1d4ed8 !important; border-color: #1d4ed8 !important; } }

  /* ---------- Cards ---------- */
  .ivs-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; }
  .ivs-card + .ivs-card { margin-top: 12px; }
  .ivs-card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 46px; padding: 8px 16px; border-bottom: 1px solid #eef2f6;
    h4 { margin: 0; font-size: 15.64px; font-weight: 700; color: #0f172a; }
    h4 > i { margin-right: 8px; font-size: 1.35em; color: #2563eb; vertical-align: -3px; }
    .custom-switch { flex: 0 0 auto; min-height: 0 !important; line-height: 1; }
    .custom-control-label { margin: 0; vertical-align: middle; } }
  .ivs-card-body { padding: 14px 16px 16px; }

  .ivs-note { display: flex; align-items: center; gap: 8px; margin: 0 0 8px; padding: 9px 14px; border: 1px solid #fde68a; border-radius: 8px; background: #fffbeb; color: #92400e; font-size: 13.12px; font-weight: 500;
    i { font-size: 18px; flex: 0 0 auto; } }

  /* ---------- Fields ---------- */
  .ivs-label { display: block; margin: 0 0 6px; font-size: 14.12px; font-weight: 500; color: #0f172a; text-transform: none; }
  .ivs-field + .ivs-field { margin-top: 16px; }
  .ivs-label-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px;
    .ivs-label { margin: 0; } }
  .ivs-label-actions { display: flex; gap: 8px;
    .btn { display: inline-flex; align-items: center; height: 32px; padding: 0 12px; font-size: 13.12px; font-weight: 500; }
    .btn i { font-size: 16px; top: 0; } }
  .ivs-switch-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 16px; padding-top: 14px; border-top: 1px solid #eef2f6;
    .ivs-label { margin: 0; } }
  /* Fields in a row: 2, then --ivs-per-row on laptops and up (set per section), 1 on small phones */
  .ivs-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: start; }
  @media (min-width: 1200px) { .ivs-fields { grid-template-columns: repeat(var(--ivs-per-row, 3), minmax(0, 1fr)); } }
  @media (min-width: 1400px) { .ivs-fields--stock { --ivs-per-row: 4; } }
  @media (min-width: 1200px) and (max-width: 1399.98px) { .ivs-fields--stock { --ivs-per-row: 2; } }
  @media (min-width: 1800px) { .ivs-fields:not(.ivs-fields--stock) { --ivs-per-row: 5; } }
  @media (max-width: 479.98px) { .ivs-fields { grid-template-columns: minmax(0, 1fr); } }
  .ivs-full { grid-column: 1 / -1; }
  .ivs-hint { margin: 6px 0 0; font-size: 13.12px; color: #64748b; }
  .ivs-hint--warn { color: #b45309; }

  .ivs-card-body .form-control,
  .ivs-card-body .custom-select { height: 38px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14.63px; color: #0f172a; box-shadow: none;
    &:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, .12); } }

  /* $, % and Months inside the field */
  .ivs-affix { position: relative;
    > span { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #475569; font-size: 14.63px; pointer-events: none; }
    .form-control { padding-left: 28px; }
    &--end > span { left: auto; right: 12px; }
    &--end .form-control { padding-left: 12px; padding-right: 34px; }
    &--word .form-control { padding-right: 72px; }
    input[type="number"] { appearance: textfield; -moz-appearance: textfield; }
    input[type="number"]::-webkit-inner-spin-button { display: none; } }

  /* ---------- Text editors ---------- */
  .ivs-field .ql-toolbar.ql-snow { padding: 6px 10px; border: 1px solid #e2e8f0; border-bottom-color: #eef2f6; border-radius: 8px 8px 0 0; background: #f8fafc; }
  .ivs-field .ql-container.ql-snow { border: 1px solid #e2e8f0; border-top: 0; border-radius: 0 0 8px 8px; font-family: var(--zd-font-family); font-size: 14.13px; }
  .ivs-field .ql-editor { max-height: 420px; padding: 10px 14px; overflow-y: auto; }

  /* ---------- Tags ---------- */
  .ivs-soft-btn { display: inline-flex; align-items: center; gap: 4px; padding: 5px 12px; border: 0; border-radius: 8px; background: #eaf1ff; color: #2563eb; font-size: 14.13px; font-weight: 600; cursor: pointer;
    &:hover { background: #dbe8ff; } }
  .ivs-tags { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px 12px; }
  .ivs-tag { position: relative;
    .form-control { padding-right: 38px; }
    button { position: absolute; right: 5px; top: 5px; width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 6px; background: transparent; color: #94a3b8; font-size: 20px; cursor: pointer; }
    button:hover, button:focus-visible { background: #fef2f2; color: #dc2626; } }

  /* ---------- Images, Syndication, Locations: title row + tables ---------- */
  .ivs-head-btn { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; font-size: 14.13px; font-weight: 600;
    i { font-size: 18px; top: 0; } }

  /* separate + 0 spacing: the line under the heading moves with it, and the corners below can be rounded */
  .ivs-table { width: 100%; margin: 0; border-collapse: separate; border-spacing: 0;
    th { background: #fff; /* the heading stays on top while scrolling, so rows must not show through */ padding: 11px 16px; border-bottom: 1px solid #e2e8f0; font-size: 12.12px; font-weight: 700; letter-spacing: .02em; text-transform: uppercase; text-align: left; color: #0f172a; white-space: nowrap; }
    td { height: 52px; padding: 7px 16px; border-bottom: 1px solid #f1f5f9; font-size: 14.63px; color: #1e293b; text-align: left; vertical-align: middle; }
    tbody tr:last-child td { border-bottom: 0; }
    tbody tr:hover td { background: #f8fafc; }
    .ivs-col-actions { width: 90px; text-align: center; }
    .ivs-hint { font-size: 13.12px; color: #64748b; }
    .dropdown > .bx { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; color: #475569; top: 0; }
    .dropdown > .bx:hover { background: #eef2f7; color: #0f172a; } }
  /* The table fills the card, so its corner cells follow the card's rounded corners (12px less the 1px border) */
  /* Three dots menu of a table row (same look as .toolbar-menu in InventoryList.vue) */
  .ivs-menu-btn { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; color: #0f172a; font-size: 20px; cursor: pointer; transition: background .15s ease;
    &::after { display: none !important; }
    &:hover, &[aria-expanded="true"] { background: #eef2f7; } }
  .ivs-menu { min-width: 168px; margin: 4px 0 0; padding: 6px; border: 1px solid #e2e8f0; border-radius: 10px; background: #fff; box-shadow: 0 12px 32px rgba(15, 23, 42, .14);
    &::before { display: none !important; } /* the theme's little arrow */
    .dropdown-item { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 6px; background: transparent; color: #0f172a; font-size: 14.13px; font-weight: 500; line-height: 20px; cursor: pointer;
      i { font-size: 18px; line-height: 1; color: inherit; }
      &:hover, &:focus { background: #f1f5f9; color: #0f172a; }
      &.is-danger:hover, &.is-danger:focus { background: #fef2f2; color: #dc2626; } } }
  .ivs-card > .ivs-table-wrap:first-child th:first-child { border-top-left-radius: 11px; }
  .ivs-card > .ivs-table-wrap:first-child th:last-child { border-top-right-radius: 11px; }
  .ivs-card > .ivs-table-wrap:last-child tbody tr:last-child td:first-child { border-bottom-left-radius: 11px; }
  .ivs-card > .ivs-table-wrap:last-child tbody tr:last-child td:last-child { border-bottom-right-radius: 11px; }
  .ivs-strong { font-weight: 600; color: #0f172a; }
  .ivs-file { overflow-wrap: anywhere; }
  .ivs-thumb { display: block; width: 56px; height: 42px; object-fit: contain; border: 1px solid #e2e8f0; border-radius: 6px; background: #f8fafc; }
  .ivs-logo { display: block; max-width: 110px; max-height: 38px; object-fit: contain; }
  .ivs-pill { display: inline-block; padding: 2px 10px; border-radius: 6px; font-size: 13.12px; font-weight: 600; white-space: nowrap;
    &--on { background: #dcfce7; color: #15803d; }
    &--off { background: #f1f5f9; color: #64748b; }
    &--default { margin-left: 8px; background: #eff6ff; color: #1d4ed8; } }

  /* ---------- Popups: Add / Update Location, Upload Image (frame: dt-modal) ---------- */
  #imageModel .modal-dialog { max-width: 560px; }
  .modal.dt-modal .dt-header { flex-wrap: nowrap; }
  .dt-form + .dt-form { margin-top: 12px; }
  .ivs-ftitle { margin: 0 0 12px; font-size: 15.14px; font-weight: 700; color: #0f172a; }
  .ivs-fgrid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px 16px; }
  .ivs-fgrid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ivs-f--2 { grid-column: span 2; }
  .ivs-f--4 { grid-column: 1 / -1; }
  .dt-modal .form-control { height: 38px; padding: 0 12px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14.63px; color: #0f172a; box-shadow: none;
    &::placeholder { color: #94a3b8; }
    &:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, .12); }
    &:disabled { background: #f8fafc; color: #64748b; }
    &.is-invalid { border-color: #dc2626; } }
  .dt-modal textarea.form-control { height: auto; min-height: 64px; padding: 8px 12px; line-height: 1.5; }
  /* Label and hint on the left, switch in line on the right */
  .ivs-switch { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 16px; padding-top: 14px; border-top: 1px solid #eef2f6;
    .dt-label { display: block; margin: 0; }
    .custom-switch { flex: 0 0 auto; min-height: 0 !important; line-height: 1; }
    .custom-control-label { margin: 0; vertical-align: middle; } }
  .ivs-switch--first { margin: 0 0 14px; padding: 0 0 14px; border-top: 0; border-bottom: 1px solid #eef2f6; }
  .ivs-drop { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 84px; margin: 0; padding: 12px 16px; border: 1.5px dashed #bfd4f6; border-radius: 10px; background: #f8fbff; color: #2563eb; font-size: 14.63px; font-weight: 600; text-transform: none; letter-spacing: 0; cursor: pointer;
    i { font-size: 26px; } span { min-width: 0; overflow-wrap: anywhere; }
    &:hover { background: #eff6ff; } &.is-invalid { border-color: #dc2626; } }
  .ivs-file-input { position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden; }
  .ivs-drop:has(+ .ivs-file-input:focus-visible) { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, .12); }
  .ivs-index { max-width: 160px; margin-top: 16px; }

  .dataTables_paginate { padding: 10px 16px; border-top: 1px solid #e2e8f0;
    .pagination { display: flex; justify-content: flex-end; gap: 6px; margin: 0; }
    .page-item { margin: 0 !important; padding: 0 !important; border: 0 !important; background: transparent !important; }
    .page-link { display: inline-flex; align-items: center; justify-content: center; min-width: 32px; height: 32px; padding: 0 10px; border: 1px solid #e2e8f0 !important; border-radius: 8px !important; background: #fff; color: #334155; font-size: 13.13px; font-weight: 500; box-shadow: none;
      &:hover { background: #f1f5f9; } }
    .page-item.active .page-link { background: #2563eb !important; border-color: #2563eb !important; color: #fff !important; }
    .page-item.disabled .page-link { background: #f8fafc; color: #94a3b8; opacity: .6; } }

  @media (max-width: 1199px) {
    padding-top: 52px !important; /* the top header is taller here */
  }
  @media (max-width: 767px) {
    .ivs-shell > .ivs-note { margin: 8px 12px 0; }
    .ivs-table-wrap { overflow-x: auto; }
    .ivs-save { position: sticky; }
    .ivs-fgrid, .ivs-fgrid--3 { grid-template-columns: minmax(0, 1fr); }
    .ivs-f--2, .ivs-f--4 { grid-column: auto; }
  }
}
</style>
