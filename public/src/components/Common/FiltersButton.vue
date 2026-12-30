<template>
  <!-- Filters button of a list page (like Zoho CRM). With filters on: grey with a blue dot, a cross that
       removes them all, and their names in a tooltip on hover.
       Used by: Inventory, and every other list through Common/ListFilters.vue. Opens the popup id="filters".
         <filters-button :applied="appliedFilters" @remove="removeAppliedFilters"></filters-button>
       applied: [{ label: "Status", value: "Delivered" }]. @open: the popup opens. -->
  <div class="filters-btn-group" :class="{ 'is-applied': applied.length > 0 }">
    <button
      type="button"
      class="btn-more-filters"
      data-toggle="modal"
      data-target="#filters"
      :aria-label="text ? 'Filters: ' + text : 'Filters'"
      @click="$emit('open')"
    >
      <span class="filters-icon"><i class="bx bx-filter-alt"></i></span>
      <span class="filters-text">Filters</span>
    </button>
    <button
      v-if="applied.length > 0"
      type="button"
      class="btn-remove-filters"
      title="Remove filters"
      aria-label="Remove filters"
      @click="$emit('remove')"
    >
      <i class="bx bx-x"></i>
    </button>
    <span v-if="text" class="filters-tooltip" aria-hidden="true">{{ text }}</span>
  </div>
</template>

<script>
export default {
  name: "FiltersButton",
  props: {
    applied: { type: Array, default: () => [] },
  },
  emits: ["open", "remove"],
  computed: {
    // "Status: Delivered, Type: Cash"
    text() {
      return this.applied.map((filter) => filter.label + ": " + filter.value).join(", ");
    },
  },
};
</script>

<style lang="scss">
.filters-btn-group {
  display: inline-flex;
  align-items: center;
  height: 36px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  position: relative;

  /* Filters on: grey button, blue dot on the icon and the cross */
  &.is-applied {
    border-color: #e2e8f0;
    background: #e9edf5;
    box-shadow: none;
    .btn-more-filters { padding-right: 8px; color: #0f172a; }
    .filters-icon::after {
      content: "";
      position: absolute;
      top: -3px;
      right: -4px;
      width: 9px;
      height: 9px;
      border: 2.5px solid #2563eb;
      border-radius: 50%;
      background: #ffffff;
    }
  }

  .btn-more-filters,
  .btn-remove-filters {
    display: inline-flex;
    align-items: center;
    height: 100%;
    border: 0;
    background: transparent;
    cursor: pointer;
    transition: background 0.15s ease;
    &:focus { outline: none; box-shadow: none; }
    &:focus-visible { background: #dce3ee; }
  }
  .btn-more-filters {
    gap: 7px;
    padding: 0 12px;
    color: #1d4ed8;
    font-size: 13.635px;
    font-weight: 600;
    white-space: nowrap;
    i { font-size: 17.17px; color: inherit; }
    &:hover { background: #f8fafc; }
  }
  &.is-applied .btn-more-filters:hover,
  .btn-remove-filters:hover { background: #dce3ee; }
  .btn-more-filters { border-radius: 8px; }
  &.is-applied .btn-more-filters { border-radius: 8px 0 0 8px; }
  .btn-remove-filters { border-radius: 0 8px 8px 0; }
  .filters-icon { position: relative; display: inline-flex; }

  /* Names of the applied filters, on hover */
  .filters-tooltip {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    z-index: 60; /* above the "Loading ..." card of the table */
    width: max-content;
    max-width: min(360px, calc(100vw - 40px));
    padding: 8px 12px;
    border-radius: 8px;
    background: #323a4d;
    color: #ffffff;
    font-size: 13.13px;
    font-weight: 500;
    line-height: 1.45;
    overflow-wrap: anywhere;
    box-shadow: 0 6px 18px rgba(15, 23, 42, 0.22);
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.12s ease;
  }
  .btn-more-filters:hover ~ .filters-tooltip { opacity: 1; visibility: visible; }
  .btn-remove-filters {
    justify-content: center;
    width: 30px;
    padding: 0;
    color: #0f172a;
    i { font-size: 19px; }
  }

  /* Phones: only the icon, and a tooltip that fits beside the views button */
  @media (max-width: 576px) {
    .filters-text { display: none; }
    .filters-tooltip { max-width: 190px; }
  }
}

/* Save Filter, beside the Filters button (InventoryList.vue and ListFilters.vue) */
button.btn-save-filter {
  flex: 0 0 auto;
  height: 36px;
  padding: 0 14px;
  border: 1px solid #2563eb;
  border-radius: 9px;
  background: #eff6ff;
  color: #2563eb;
  font-size: 13.635px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease;
  &:hover { background: #dbeafe; }
  &:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18); }
}
</style>
