<template>
  <!--
    "Save Filter" popup of the inventory list: asks for a name (like Zoho CRM). Same frame as Common/ConfirmDialog.vue.
    Usage: <save-filter-dialog ref="saveFilterDialog" /> then this.$refs.saveFilterDialog.open(filters)
  -->
  <teleport to="body">
    <transition name="zd-confirm-fade">
      <div v-if="visible" class="zd-confirm-overlay" @mousedown.self="close" @keydown.esc.stop.prevent="close">
        <form class="zd-confirm zd-savef" role="dialog" aria-modal="true" aria-labelledby="zdSaveFilterTitle" @submit.prevent="save">
          <button type="button" class="zd-confirm__close" title="Close" @click="close"><i class="bx bx-x"></i></button>
          <h5 id="zdSaveFilterTitle" class="zd-confirm__title">Save Filter</h5>
          <label class="zd-savef__label" for="zdSaveFilterName">Filter Name</label>
          <input
            id="zdSaveFilterName"
            ref="input"
            v-model="name"
            type="text"
            class="zd-savef__input"
            :class="{ 'has-error': error }"
            maxlength="60"
            autocomplete="off"
            placeholder="e.g. My Filter"
            @input="error = ''"
          />
          <p v-if="error" class="zd-savef__error">{{ error }}</p>
          <div class="zd-confirm__actions">
            <button type="button" class="zd-confirm__btn zd-confirm__btn--cancel" @click="close">Cancel</button>
            <button type="submit" class="zd-confirm__btn zd-confirm__btn--primary" :disabled="saving">Save</button>
          </div>
        </form>
      </div>
    </transition>
  </teleport>
</template>

<script>
import { mapGetters, mapActions } from "vuex";

export default {
  name: "SaveFilterDialog",
  data() {
    return { visible: false, filters: {}, name: "", error: "", saving: false };
  },
  computed: {
    ...mapGetters("inventoryView", ["getSavedFilters"]),
  },
  methods: {
    ...mapActions("inventoryView", ["createSavedFilter"]),
    // filters = the filled popup values (compactDraft in inventorySavedFilters.js)
    open(filters) {
      this.filters = filters;
      this.name = "";
      this.error = "";
      this.saving = false;
      this.visible = true;
      this.focus();
    },
    close() {
      this.visible = false;
    },
    focus() {
      this.$nextTick(() => this.$refs.input && this.$refs.input.focus());
    },
    save() {
      const name = this.name.trim();
      const taken = this.getSavedFilters.some((item) => String(item.name).trim().toLowerCase() === name.toLowerCase());
      if (!name || taken) {
        this.error = name ? "A filter with this name already exists" : "Please enter a name";
        this.focus();
        return;
      }
      this.saving = true;
      this.createSavedFilter({ name, filters: this.filters })
        .then(() => {
          this.close();
          this.$swal({ showConfirmButton: false, icon: "success", toast: true, timer: 2000, position: "bottom", title: "Filter saved" });
        })
        .catch((err) => {
          console.error("Save filter error:", err);
          this.error = "Could not save the filter. Please try again.";
        })
        .finally(() => {
          this.saving = false;
        });
    },
  },
};
</script>

<style lang="scss">
.zd-savef {
  max-width: 420px;
  margin: 0;
  text-align: left;
  font-family: var(--zd-font-family);

  .zd-confirm__title { margin-bottom: 14px; font-family: inherit; }
  &__label { display: block; margin: 0 0 6px; font-size: 14.12px; font-weight: 500; color: #0f172a; text-transform: none; letter-spacing: 0; }
  &__input {
    width: 100%;
    height: 38px;
    padding: 0 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 14.63px;
    color: #0f172a;
    outline: none;
    &::placeholder { color: #94a3b8; }
    &:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12); }
    &.has-error { border-color: #dc2626; }
  }
  &__error { margin: 6px 0 0; font-size: 12.625px; color: #dc2626; }
}
</style>
