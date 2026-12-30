<template>
  <!-- Filters of a list page: Filters button, Save Filter button and the popup with Saved Filters.
       Same design as the Inventory popup (Inventory/InventoryFilterModal.vue), styles in filterPopup.scss.
         <list-filters page="leads" :fields="filterFields" :filters="getFilters" :on="getFilterState"
           @set="commitFilters" @apply="filterLeads" @remove="resetFilters"></list-filters>
       page     saved filters are kept per page (library/savedFilters.js)
       fields   the filters of the page:
                { key: "status", label: "Status", options: ["New"] }                 dropdown
                { ..., options: [{ value, label }] }                                 value and shown text differ
                { ..., options: users, value: "user_id", text: "name" }              names of those two properties
                { ..., options: ["in_progress"], text: (value) => "In Progress" }    text made by a function
                { key: "type", label: "Type", options: [...], buttons: true }        All + one button per option
                { key: "date", label: "Lead Date", type: "date" }                    date_start + date_end
                { key: "amount", label: "Amount", type: "money" }                    amount_start + amount_end
       filters  the page's filter values, on = they are applied to the list
       @set { name, value } stores one value; then @apply filters the list, or @remove shows the whole list -->
  <filters-button :applied="applied" @remove="removeAll"></filters-button>
  <button v-if="canSave" type="button" class="btn-save-filter" @click="$refs.saveFilterDialog.open(compactDraft(current))">Save Filter</button>
  <save-filter-dialog ref="saveFilterDialog" :saved="savedFilters" :create="createSaved"></save-filter-dialog>

  <teleport to="body">
    <div
      id="filters"
      ref="popup"
      class="modal fade text-left zd-list-popup"
      tabindex="-1"
      role="dialog"
      aria-labelledby="listFiltersTitle"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered zd-filter-dialog" :class="'is-' + size" role="document">
        <div class="modal-content">
          <!-- Header -->
          <div class="zd-filter-header">
            <h4 class="zd-filter-title" id="listFiltersTitle">Filters</h4>
            <div class="zd-header-actions">
              <div ref="savedMenu" class="zd-saved">
                <button
                  type="button"
                  class="zd-saved-btn"
                  :class="{ 'is-applied': appliedSaved, 'is-open': savedOpen }"
                  :disabled="nameMode !== 'normal'"
                  :title="nameMode !== 'normal' ? 'Finish or cancel saving first' : ''"
                  @click="toggleSavedMenu"
                >
                  <i class="bx" :class="appliedSaved ? 'bxs-bookmark' : 'bx-bookmark'"></i>
                  <span class="zd-saved-btn-label">{{ appliedSaved ? appliedSaved.name : "Saved Filters" }}</span>
                  <span v-if="!appliedSaved && savedFilters.length" class="zd-saved-count">{{ savedFilters.length }}</span>
                  <i class="bx bx-chevron-down zd-saved-chevron"></i>
                </button>

                <div v-if="savedOpen" class="zd-saved-panel">
                  <div v-if="savedFilters.length" class="zd-saved-search">
                    <i class="bx bx-search"></i>
                    <input v-model="savedSearch" type="text" placeholder="Search saved filters" @keydown.esc.stop.prevent="savedOpen = false" />
                  </div>
                  <div class="zd-saved-list">
                    <div v-if="!savedFilters.length" class="zd-saved-empty">
                      <i class="bx bx-bookmark"></i>
                      <div class="zd-saved-empty-title">No saved filters yet</div>
                      <div class="zd-saved-empty-text">Choose filters and click Save Filter to save them for later.</div>
                    </div>
                    <div v-else-if="!foundSaved.length" class="zd-saved-empty is-small">No saved filters match your search</div>
                    <div
                      v-for="item in foundSaved"
                      :key="item.id"
                      class="zd-saved-row"
                      :class="{ 'is-applied': item === appliedSaved }"
                      title="Apply this filter"
                      @click="applySaved(item)"
                    >
                      <i class="bx zd-saved-row-icon" :class="item === appliedSaved ? 'bx-check' : 'bx-bookmark'"></i>
                      <div class="zd-saved-info">
                        <div class="zd-saved-name">{{ item.name }}</div>
                        <div class="zd-saved-meta">{{ countLabel(item.filters) }} · Created {{ dateLabel(item.created_at) }}</div>
                      </div>
                      <div class="zd-saved-actions" @click.stop>
                        <button type="button" class="zd-icon-btn" title="Edit filter" @click="startNaming(item)"><i class="bx bx-pencil"></i></button>
                        <button type="button" class="zd-icon-btn is-danger" title="Delete" @click="deleteSaved(item)"><i class="bx bx-trash"></i></button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <button type="button" class="zd-filter-close" data-dismiss="modal" aria-label="Close"><i class="bx bx-x"></i></button>
            </div>
          </div>

          <!-- Save / Edit mode: the filter's name; the fields below still work as usual -->
          <div v-if="nameMode !== 'normal'" class="zd-name-bar">
            <label for="listFilterName" class="zd-name-label">
              <i class="bx" :class="editing ? 'bx-edit-alt' : 'bx-bookmark'"></i>
              {{ editing ? "Edit Filter" : "Save Filter" }}
            </label>
            <div class="zd-name-field">
              <input
                id="listFilterName"
                ref="nameInput"
                v-model="name"
                type="text"
                class="zd-input"
                :class="{ 'has-error': nameError }"
                maxlength="60"
                placeholder="Filter Name, e.g. My Filter"
                @input="nameError = ''"
                @keydown.enter.prevent="saveName"
                @keydown.esc.stop.prevent="cancelNaming"
              />
              <div v-if="nameError" class="zd-field-error">{{ nameError }}</div>
            </div>
          </div>

          <!-- Fields -->
          <div class="zd-filter-body">
            <div class="zd-pane zd-pane-inventory">
              <div v-for="(row, index) in rows" :key="index" class="zd-grid" :class="row.class">
                <div
                  v-for="(field, position) in row.fields"
                  :key="field.key"
                  class="zd-field"
                  :class="{ 'zd-span-2': row.stretchLast && position === row.fields.length - 1 }"
                >
                  <label>{{ field.label }}</label>

                  <!-- From / To dates (kept as MM/DD/YYYY) -->
                  <div v-if="field.type === 'date'" class="zd-range">
                    <template v-for="(name, part) in keysOf(field)" :key="name">
                      <span v-if="part" class="zd-range-sep">—</span>
                      <div class="zd-date" :class="{ 'is-empty': !draft[name] }">
                        <i class="bx bx-calendar"></i>
                        <input
                          type="date"
                          class="zd-input"
                          :aria-label="field.label + (part ? ' to' : ' from')"
                          :value="toInputDate(draft[name])"
                          @input="draft[name] = fromInputDate($event.target.value)"
                        />
                        <span class="zd-date-placeholder">{{ part ? "To Date" : "From Date" }}</span>
                      </div>
                    </template>
                  </div>

                  <!-- Min / Max amount -->
                  <div v-else-if="field.type === 'money'" class="zd-range">
                    <template v-for="(name, part) in keysOf(field)" :key="name">
                      <span v-if="part" class="zd-range-sep">—</span>
                      <div class="zd-money">
                        <span>$</span>
                        <input v-model.trim="draft[name]" type="number" min="0" class="zd-input" :placeholder="part ? 'Max' : 'Min'" />
                      </div>
                    </template>
                  </div>

                  <!-- One choice of a few -->
                  <div v-else-if="field.buttons" class="zd-segment">
                    <button type="button" :class="{ active: draft[field.key] === '' }" @click="draft[field.key] = ''">All</button>
                    <button
                      v-for="option in optionsOf(field)"
                      :key="option.value"
                      type="button"
                      :class="{ active: draft[field.key] === option.value }"
                      @click="draft[field.key] = option.value"
                    >
                      {{ option.label }}
                    </button>
                  </div>

                  <v-select
                    v-else
                    append-to-body
                    :calculate-position="positionDropdown"
                    :model-value="draft[field.key] || null"
                    :options="optionsOf(field)"
                    :reduce="(option) => option.value"
                    :placeholder="field.placeholder || 'All'"
                    @update:modelValue="draft[field.key] = $event || ''"
                  ></v-select>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="zd-filter-footer" :class="{ 'is-naming': nameMode !== 'normal' }">
            <span class="zd-selected-count">
              <template v-if="editing">Editing: {{ editing.name }} · </template>
              <template v-else-if="nameMode === 'save'">Saving new filter · </template>
              {{ countLabel(draft) }} selected
            </span>
            <div v-if="nameMode !== 'normal'" class="zd-footer-actions">
              <button type="button" class="zd-btn zd-btn-outline" @click="cancelNaming">Cancel</button>
              <button type="button" class="zd-btn zd-btn-primary" @click="saveName">{{ editing ? "Update Filter" : "Save" }}</button>
            </div>
            <div v-else class="zd-footer-actions">
              <button type="button" class="zd-link-btn" :disabled="!count(draft)" @click="draft = emptyDraft()">Reset All</button>
              <button type="button" class="zd-btn zd-btn-outline zd-btn-save-filter" :disabled="!count(draft)" @click="startNaming(null)">
                <i class="bx bx-bookmark"></i> Save Filter
              </button>
              <button type="button" class="zd-btn zd-btn-primary" data-dismiss="modal" @click="apply">Apply Filters</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </teleport>
  <confirm-dialog ref="confirmDialog"></confirm-dialog>
</template>

<script>
import vSelect from "vue-select";
import FiltersButton from "./FiltersButton.vue";
import SaveFilterDialog from "./SaveFilterDialog.vue";
import ConfirmDialog from "./ConfirmDialog.vue";
import positionDropdown from "../../library/dropdownPosition";
import {
  readSavedFilters, addSavedFilter, changeSavedFilter, removeSavedFilter, hasValue, compactDraft, sameFilters,
} from "../../library/savedFilters";

export default {
  name: "ListFilters",
  components: { "v-select": vSelect, FiltersButton, SaveFilterDialog, ConfirmDialog },
  props: {
    page: { type: String, required: true },
    fields: { type: Array, required: true },
    filters: { type: Object, required: true },
    on: { type: Boolean, default: false },
  },
  emits: ["set", "apply", "remove"],
  data() {
    return {
      // Values of the popup; the list changes only with Apply Filters
      draft: {},
      savedFilters: readSavedFilters(this.page),
      savedOpen: false,
      savedSearch: "",
      // "normal" | "save" (new saved filter) | "edit" (a saved filter opened in the popup)
      nameMode: "normal",
      editing: null,
      name: "",
      nameError: "",
      draftBeforeEdit: null,
    };
  },
  computed: {
    ranges() {
      return this.fields.filter((field) => field.type);
    },
    choices() {
      return this.fields.filter((field) => !field.type);
    },
    size() {
      if (this.choices.length > 4) return "large";
      return this.fields.length > 2 ? "medium" : "small";
    },
    // Two per line; many filters: choices three per line, a line, then the ranges two per line
    rows() {
      const pairs = (fields) => ({ fields, class: "zd-grid-2", stretchLast: fields.length % 2 === 1 });
      if (this.size !== "large") return [pairs([...this.choices, ...this.ranges])];
      const choices = { fields: this.choices, class: ["zd-grid-3", { "zd-grid-line": this.ranges.length }] };
      return this.ranges.length ? [choices, pairs(this.ranges)] : [choices];
    },
    // The page's values of these fields
    current() {
      const values = this.emptyDraft();
      Object.keys(values).forEach((key) => {
        if (hasValue(this.filters[key])) values[key] = String(this.filters[key]);
      });
      return values;
    },
    // Filters that are on, for the tooltip of the Filters button: [{ label, value }]
    applied() {
      if (!this.on) return [];
      return this.fields.filter((field) => this.isFilled(field, this.current)).map((field) => ({ label: field.label, value: this.textOf(field) }));
    },
    appliedSaved() {
      if (!this.applied.length) return null;
      return this.savedFilters.find((item) => sameFilters(item.filters, compactDraft(this.current))) || null;
    },
    // Save Filter button: filters are on, and no saved filter has exactly these values
    canSave() {
      return this.applied.length > 0 && !this.appliedSaved;
    },
    foundSaved() {
      const search = this.savedSearch.trim().toLowerCase();
      return this.savedFilters.filter((item) => String(item.name).toLowerCase().includes(search));
    },
  },
  created() {
    this.draft = this.emptyDraft();
  },
  mounted() {
    // Every opening starts from the filters of the page
    window.$(this.$refs.popup).on("show.bs.modal", this.onOpen);
    document.addEventListener("mousedown", this.onDocumentMouseDown);
  },
  beforeUnmount() {
    // Without "fade" the popup and its grey background go away at once when the page changes
    window.$(this.$refs.popup).off("show.bs.modal", this.onOpen).removeClass("fade").modal("hide");
    document.removeEventListener("mousedown", this.onDocumentMouseDown);
  },
  methods: {
    compactDraft,
    positionDropdown,
    keysOf(field) {
      return field.type ? [field.key + "_start", field.key + "_end"] : [field.key];
    },
    emptyDraft() {
      const draft = {};
      this.fields.forEach((field) => this.keysOf(field).forEach((key) => (draft[key] = "")));
      return draft;
    },
    optionsOf(field) {
      const value = (option) => (option && typeof option === "object" ? option[field.value || "value"] : option);
      const label = (option) => {
        if (typeof field.text === "function") return field.text(value(option));
        return option && typeof option === "object" ? option[field.text || "label"] : option;
      };
      return (field.options || []).map((option) => ({ value: String(value(option)), label: String(label(option)) }));
    },
    isFilled(field, values) {
      return this.keysOf(field).some((key) => hasValue(values[key]));
    },
    // Number of filters (a from / to pair counts as one)
    count(values) {
      return this.fields.filter((field) => this.isFilled(field, values || {})).length;
    },
    countLabel(values) {
      const count = this.count(values);
      return count + (count === 1 ? " filter" : " filters");
    },
    textOf(field) {
      const [from, to] = this.keysOf(field).map((key) => this.current[key]);
      if (!field.type) {
        const option = this.optionsOf(field).find((one) => one.value === from);
        if (option) return option.label;
        return field.value ? "Selected" : from; // the users are not loaded yet
      }
      const text = (value) => (field.type === "money" ? "$" + value : value);
      if (from && to) return `${text(from)} – ${text(to)}`;
      return from ? `from ${text(from)}` : `up to ${text(to)}`;
    },
    // "12/30/2026" <-> "2026-12-30"
    toInputDate(date) {
      const [month, day, year] = String(date || "").split("/");
      return year ? `${year}-${month}-${day}` : "";
    },
    fromInputDate(date) {
      const [year, month, day] = date.split("-");
      return day ? `${month}/${day}/${year}` : "";
    },
    onOpen(event) {
      if (event.target !== this.$refs.popup) return;
      // Nothing applied: starts empty (the Lead and Inventory reports keep unused dates in their store)
      this.draft = this.on ? { ...this.current } : this.emptyDraft();
      this.savedFilters = readSavedFilters(this.page);
      this.savedOpen = false;
      this.stopNaming();
    },
    apply() {
      Object.keys(this.draft).forEach((name) => this.$emit("set", { name, value: this.draft[name] }));
      if (this.count(this.draft)) this.$emit("apply");
      else if (this.on) this.$emit("remove");
    },
    // Cross on the Filters button
    removeAll() {
      Object.keys(this.current).forEach((name) => this.$emit("set", { name, value: "" }));
      this.$emit("remove");
    },

    // ---------------- Saved filters ----------------
    createSaved(filter) {
      this.savedFilters = addSavedFilter(this.page, filter);
    },
    toggleSavedMenu() {
      this.savedOpen = !this.savedOpen;
      this.savedSearch = "";
    },
    onDocumentMouseDown(event) {
      if (this.savedOpen && this.$refs.savedMenu && !this.$refs.savedMenu.contains(event.target)) this.savedOpen = false;
    },
    dateLabel(iso) {
      const date = new Date(iso);
      return isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    },
    applySaved(item) {
      this.draft = { ...this.emptyDraft(), ...item.filters };
      this.savedOpen = false;
      this.apply();
      window.$(this.$refs.popup).modal("hide");
    },
    // Save the chosen filters with a name, or open a saved filter (item) to change its name and values
    startNaming(item) {
      this.savedOpen = false;
      this.nameMode = item ? "edit" : "save";
      this.editing = item;
      this.name = item ? item.name : "";
      this.nameError = "";
      if (item) {
        this.draftBeforeEdit = { ...this.draft };
        this.draft = { ...this.emptyDraft(), ...item.filters };
      }
      this.focusName();
    },
    // Cancel: after an edit the popup shows the filters it had before
    cancelNaming() {
      if (this.draftBeforeEdit) this.draft = this.draftBeforeEdit;
      this.stopNaming();
    },
    stopNaming() {
      this.nameMode = "normal";
      this.editing = null;
      this.draftBeforeEdit = null;
      this.nameError = "";
    },
    focusName() {
      this.$nextTick(() => this.$refs.nameInput && this.$refs.nameInput.focus());
    },
    saveName() {
      const name = this.name.trim();
      const taken = this.savedFilters.some((item) => item !== this.editing && String(item.name).trim().toLowerCase() === name.toLowerCase());
      if (!name || taken || !this.count(this.draft)) {
        if (!name) this.nameError = "Please enter a name";
        else this.nameError = taken ? "A filter with this name already exists" : "Select at least one filter to save";
        this.focusName();
        return;
      }
      const filter = { name, filters: compactDraft(this.draft) };
      const edited = Boolean(this.editing);
      try {
        if (edited) this.savedFilters = changeSavedFilter(this.page, this.editing.id, filter);
        else this.createSaved(filter);
        this.stopNaming();
        this.toast(edited ? "Filter updated" : "Filter saved");
      } catch (error) {
        console.error("Save filter error:", error);
        this.nameError = "Could not save the filter. Please try again.";
      }
    },
    async deleteSaved(item) {
      const confirmed = await this.$refs.confirmDialog.open({
        title: "Are you sure?",
        message: `Do you really want to delete the saved filter "${item.name}"? This action cannot be undone.`,
      });
      if (!confirmed) return;
      this.savedFilters = removeSavedFilter(this.page, item.id);
      this.toast("Filter deleted");
    },
    toast(title) {
      this.$swal({ showConfirmButton: false, icon: "success", toast: true, timer: 2000, position: "bottom", title });
    },
  },
};
</script>

<style lang="scss" scoped src="./filterPopup.scss"></style>

<style lang="scss" scoped>
/* A list page has fewer filters than Inventory: the popup is only as wide and as high as they need */
.zd-list-popup {
  font-family: var(--zd-font-family);

  .zd-filter-title { font-family: inherit; }
  .zd-filter-dialog.is-medium { width: 720px; }
  .zd-filter-dialog.is-small { width: 600px; }
  /* The Saved Filters list may be longer than a short popup */
  .modal-content { overflow: visible; }
  .zd-pane-inventory .zd-grid:last-child { margin-bottom: 8px; }
  .zd-segment {
    display: flex;
    button { flex: 1 1 0; min-width: 0; padding: 0 8px; }
  }
  @media (min-width: 577px) {
    .zd-filter-body { height: auto; max-height: calc(100vh - 220px); }
    .modal-content.is-naming .zd-filter-body { height: auto; }
  }
}
</style>

<style lang="scss">
/* Reports, Products, Work Orders, Reviews, Feedbacks: next to the views dropdown */
.list-filters-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  .btn-save-filter { font-family: var(--zd-font-family); }
  /* Not enough room on a tablet: only the icon, and Save Filter is in the popup too */
  @media (max-width: 991.98px) {
    .btn-save-filter,
    .filters-text { display: none; }
  }
}
</style>
