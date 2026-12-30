<template>
  <!-- Search box of a list page. It shows in the top header, just before the header icons
       (slot #zd-header-tools in Layout/Header.vue). Phones: it stays in the page as a full-width row on top.
       Used by: Inventory, Leads, Deals, Customers, Vendors, Test Drives, Test Drive Customers, DVI.
         <header-search v-model="searchString" wait="600ms" :loading="isTableLoading"
           placeholder="Search ..." @search="searchAction" @clear="clearSearch"></header-search>
       @search: the typed text, after the "wait" time. @clear: the x button. -->
  <teleport to="#zd-header-tools" defer :disabled="isPhone">
    <div class="zd-hsearch" :class="{ 'is-inpage': isPhone }">
      <div class="zd-hsearch__box" :title="disabled ? disabledTitle : null">
        <i class="bx zd-hsearch__icon" :class="loading ? 'bx-loader-alt bx-spin is-loading' : 'bx-search'"></i>
        <input
          type="text"
          id="searchText"
          class="zd-hsearch__input"
          v-debounce:[wait]="onSearch"
          v-model="text"
          @keydown.enter.prevent
          :placeholder="placeholder"
          :aria-label="placeholder"
          :disabled="disabled"
          autocomplete="off"
        />
        <button
          v-if="text && !disabled"
          type="button"
          class="zd-hsearch__clear"
          title="Clear search"
          @click="$emit('clear')"
        >
          <i class="bx bx-x"></i>
        </button>
      </div>
    </div>
  </teleport>
</template>

<script>
const PHONE = "(max-width: 576px)";

export default {
  name: "HeaderSearch",
  props: {
    modelValue: { type: String, default: "" },
    placeholder: { type: String, default: "Search..." },
    wait: { type: String, default: "600ms" },
    loading: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    disabledTitle: { type: String, default: "" },
  },
  emits: ["update:modelValue", "search", "clear"],
  data() {
    return {
      isPhone: window.matchMedia ? window.matchMedia(PHONE).matches : window.innerWidth <= 576,
    };
  },
  computed: {
    text: {
      get() {
        return this.modelValue;
      },
      set(value) {
        this.$emit("update:modelValue", value);
      },
    },
  },
  methods: {
    onSearch(value) {
      this.$emit("search", value);
    },
  },
  mounted() {
    if (!window.matchMedia) return;
    this.phoneMedia = window.matchMedia(PHONE);
    this.onPhoneChange = (e) => {
      this.isPhone = e.matches;
    };
    this.phoneMedia.addEventListener("change", this.onPhoneChange);
  },
  beforeUnmount() {
    if (this.phoneMedia) this.phoneMedia.removeEventListener("change", this.onPhoneChange);
  },
};
</script>

<style lang="scss">
/* On the right, just before the header icons.
   (For the left side, beside the title, change flex-end to flex-start.) */
.zd-hsearch {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  font-family: var(--zd-font-family);

  &__box {
    position: relative;
    flex: 0 1 380px;
    min-width: 160px;
    display: flex;
    align-items: center;
  }

  &__icon {
    position: absolute;
    left: 12px;
    font-size: 17.17px;
    color: #94a3b8;
    pointer-events: none;

    &.is-loading { color: #2563eb; }
  }

  /* Soft grey field, turns white with the blue ring while typing */
  &__input {
    width: 100%;
    height: 34px;
    padding: 0 34px 0 38px;
    border: 1px solid #e2e8f0;
    border-radius: 9px;
    background: #f5f7fb;
    color: #1e293b;
    font-size: 13.635px;
    outline: none;
    text-overflow: ellipsis;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;

    &::placeholder { color: #94a3b8; }
    &:hover { border-color: #cbd5e1; }
    &:focus { background: #ffffff; border-color: #2563eb; box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1); }
    &:disabled { border-color: #e2e8f0; cursor: not-allowed; opacity: 0.6; }
  }

  &__clear {
    position: absolute;
    right: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 0;
    background: none;
    color: #94a3b8;
    font-size: 18.18px;
    cursor: pointer;

    &:hover { color: #475569; }
  }

  /* Phones: a row on top of the page that stays there while scrolling.
     --zd-hsearch-gutter: the page's own side padding, so the row reaches both screen edges */
  &.is-inpage {
    position: sticky;
    top: 45px;
    z-index: 70;
    flex: 0 0 auto;
    margin: 0 calc(-1 * var(--zd-hsearch-gutter, 0.75rem)) 10px;
    padding: 8px var(--zd-hsearch-gutter, 0.75rem);
    background: #f5f7fb;

    .zd-hsearch__box { flex: 1 1 auto; min-width: 0; }
    .zd-hsearch__input { height: 38px; background: #ffffff; font-size: 14.14px; }
  }
}

/* Phones: the theme's overflow: hidden on the page would stop the search row from staying on top */
@media (max-width: 576px) {
  html body .app-content:has(.zd-hsearch.is-inpage) { overflow-x: clip; overflow-y: visible; }
}

/* Tablet: the search shrinks so the header icons stay on one line */
@media (max-width: 991px) {
  .zd-hsearch__box { flex: 1 1 auto; min-width: 90px; }
}
</style>
