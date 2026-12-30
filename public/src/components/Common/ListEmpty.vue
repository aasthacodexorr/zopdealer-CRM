<template>
  <!-- "Nothing to show" message of a list page. It stays in the centre of the visible table while the table
       scrolls sideways (like Zoho CRM), and its text says why the list is empty.
       Used by: Inventory, Leads, Deals, Customers, Vendors, Test Drives, Test Drive Customers, DVI.
         <tr v-if="..." class="lr-empty-row"><td>
           <list-empty noun="leads" icon="bx-user-x" :failed="loadFailed" :search="getSearch ? getSearchString : ''"
             :filters="Boolean(getFilterState)" :view="getViewTitle"
             @clear-search="clearSearch" @clear-filters="resetFilters"></list-empty>
         </td></tr>
       The td needs no colspan (set here). It also works outside a table (Inventory card view).
       loading: shows "Loading leads..." with a spinner instead. -->
  <div class="zd-list-empty" role="status">
    <template v-if="loading">
      <i class="bx bx-loader-alt bx-spin zd-list-empty__spinner"></i>
      <p class="zd-list-empty__title">Loading {{ noun }}...</p>
    </template>
    <template v-else>
      <span class="zd-list-empty__icon"><i class="bx" :class="message.icon"></i></span>
      <p class="zd-list-empty__title">{{ message.title }}</p>
      <p class="zd-list-empty__hint">{{ message.hint }}</p>
      <div v-if="!failed && (shown.search || shown.filters)" class="zd-list-empty__actions">
        <button v-if="shown.search" type="button" class="zd-list-empty__btn" @click="$emit('clear-search')">Clear Search</button>
        <button v-if="shown.filters" type="button" class="zd-list-empty__btn" @click="$emit('clear-filters')">Clear Filters</button>
      </div>
    </template>
  </div>
</template>

<script>
export default {
  name: "ListEmpty",
  props: {
    noun: { type: String, required: true }, // plural, e.g. "leads"
    icon: { type: String, default: "bx-list-ul" }, // for an empty list
    search: { type: String, default: "" }, // searched text, "" = no search
    filters: { type: Boolean, default: false }, // filters are on
    view: { type: String, default: "" }, // name of the open view
    failed: { type: Boolean, default: false }, // the last load failed
    loading: { type: Boolean, default: false },
  },
  emits: ["clear-search", "clear-filters"],
  data() {
    // Kept from the moment the message appears (it is created again after every load), so typing a new
    // search does not change "No leads found for ..." before that search has run
    return { shown: { search: this.search.trim(), filters: this.filters, view: this.view } };
  },
  computed: {
    message() {
      const { noun } = this;
      const { search, filters, view } = this.shown;
      if (this.failed) {
        return { icon: "bx-error-circle", title: `Could not load the ${noun}`, hint: "Please refresh the page and try again." };
      }
      if (search && filters) {
        return { icon: "bx-search-alt", title: `No ${noun} found for "${search}" with these filters`, hint: "Try another search, or clear the filters." };
      }
      if (search) {
        return { icon: "bx-search-alt", title: `No ${noun} found for "${search}"`, hint: "Check the spelling or try another search." };
      }
      if (filters) {
        return { icon: "bx-filter-alt", title: `No ${noun} match these filters`, hint: "Change or clear the filters to see more." };
      }
      if (this.isNamedView) {
        return { icon: this.icon, title: `No ${noun} in "${view}"`, hint: "Choose another view to see more." };
      }
      return { icon: this.icon, title: `No ${noun} yet`, hint: `New ${noun} will show here.` };
    },
    // A view like "Sold Units", not the full list ("All Leads", "Leads", "Default")
    isNamedView() {
      const plain = (text) => text.toLowerCase().replace(/[^a-z]/g, "");
      const name = plain(this.shown.view);
      return Boolean(name) && !/^(all|default)/.test(name) && name !== plain(this.noun);
    },
  },
  mounted() {
    this.cell = this.$el.parentElement && this.$el.parentElement.closest("td");
    this.scroller = this.cell && this.cell.closest(".table-responsive");
    if (!this.scroller) return;
    this.fit();
    // Columns switched on or off in Customize Columns
    const head = this.cell.closest("table").tHead;
    if (head && head.rows.length) {
      this.columns = new MutationObserver(this.fit);
      this.columns.observe(head.rows[0], { childList: true });
    }
    if (window.ResizeObserver) {
      this.observer = new ResizeObserver(this.fit);
      this.observer.observe(this.scroller);
      this.observer.observe(this.cell.closest("table"));
    }
  },
  beforeUnmount() {
    if (this.observer) this.observer.disconnect();
    if (this.columns) this.columns.disconnect();
  },
  methods: {
    // As wide as the visible part of the table; the cell covers every column
    fit() {
      const head = this.cell.closest("table").tHead;
      if (head && head.rows.length) this.cell.colSpan = head.rows[0].cells.length;
      // Set here because older global table rules pad every cell, which would push the message off centre
      this.cell.style.setProperty("padding", "0", "important");
      this.$el.style.width = this.scroller.clientWidth + "px";
    },
  },
};
</script>

<style lang="scss">
.zd-list-empty {
  position: sticky; /* stays in view while the table scrolls sideways */
  left: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 52px 20px 44px;
  text-align: center;
  white-space: normal;
  /* !important: an older global rule gives every <p> another font */
  &, p, button { font-family: var(--zd-font-family) !important; }

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    margin-bottom: 14px;
    border-radius: 50%;
    background: #eff4ff;
    color: #2563eb;
    i { font-size: 26px; }
  }
  &__spinner { margin-bottom: 10px; font-size: 32px; color: #2563eb; }
  &__title { max-width: 560px; margin: 0; font-size: 15.64px; font-weight: 700; line-height: 1.4; color: #0f172a; overflow-wrap: anywhere; }
  &__hint { max-width: 460px; margin: 4px 0 0; font-size: 14.13px; line-height: 1.45; color: #64748b; }
  &__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 16px; }
  &__btn {
    height: 36px;
    padding: 0 14px;
    border: 1px solid #2563eb;
    border-radius: 9px;
    background: #eff6ff;
    color: #2563eb;
    font-size: 13.635px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s ease;
    &:hover { background: #dbeafe; }
    &:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18); }
  }
}
/* The table's own cell rules must not cut or pad the message */
td:has(> .zd-list-empty) {
  position: static !important;
  height: auto !important;
  max-width: none !important;
  border-bottom: 0 !important;
  overflow: visible !important;
}
</style>
