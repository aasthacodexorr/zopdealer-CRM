<template>
  <VueSelect
    ref="innerSelect"
    v-bind="$attrs"
    :model-value="currentValue"
    @update:modelValue="onUpdate"
    @open="onMenuOpen"
    @close="onMenuClose"
  >
    <template v-if="$slots.option" #option="slotProps">
      <slot name="option" v-bind="slotProps"></slot>
    </template>
    <template v-if="$slots['selected-option']" #selected-option="slotProps">
      <slot name="selected-option" v-bind="slotProps"></slot>
    </template>
    <template v-if="$slots['selected-option-container']" #selected-option-container="slotProps">
      <slot name="selected-option-container" v-bind="slotProps"></slot>
    </template>
    <template v-if="$slots['no-options']" #no-options="slotProps">
      <slot name="no-options" v-bind="slotProps"></slot>
    </template>
    <template v-if="$slots['open-indicator']" #open-indicator="slotProps">
      <slot name="open-indicator" v-bind="slotProps"></slot>
    </template>
    <template v-if="$slots.spinner" #spinner="slotProps">
      <slot name="spinner" v-bind="slotProps"></slot>
    </template>
    <template v-if="$slots.header" #header="slotProps">
      <slot name="header" v-bind="slotProps"></slot>
    </template>
    <template v-if="$slots.footer" #footer="slotProps">
      <slot name="footer" v-bind="slotProps"></slot>
    </template>
    <template v-if="$slots.search" #search="slotProps">
      <slot name="search" v-bind="slotProps"></slot>
    </template>
    <template v-if="$slots['list-header']" #list-header="slotProps">
      <slot name="list-header" v-bind="slotProps"></slot>
    </template>
    <template v-if="$slots['list-footer']" #list-footer="slotProps">
      <slot name="list-footer" v-bind="slotProps"></slot>
    </template>
  </VueSelect>
</template>

<script>
import VueSelect from "vue-select-original";

export default {
  name: "VSelectAdapter",
  inheritAttrs: false,
  compatConfig: {
    MODE: 3,
  },
  components: {
    VueSelect,
  },
  props: {
    modelValue: {
      required: false,
    },
    value: {
      required: false,
    },
  },
  emits: ["update:modelValue", "input", "change"],
  computed: {
    currentValue() {
      if (this.modelValue !== undefined) {
        return this.modelValue;
      }
      return this.value;
    },
  },
  beforeUnmount() {
    this.onMenuClose();
  },
  methods: {
    /**
     * With append-to-body the list is moved to <body> and vue-select positions it only once, when it opens.
     * While the list is open we keep it glued under the field when the page (or any scroll area) scrolls,
     * and close it if the field scrolls out of view.
     */
    onMenuOpen() {
      const inner = this.$refs.innerSelect;
      if (!inner || !inner.appendToBody || this._scrollHandler) return;
      this._scrollHandler = (event) => {
        const menu = inner.$refs.dropdownMenu;
        const toggle = inner.$refs.toggle;
        if (!menu || !toggle) return;
        // scrolling inside the list itself must not move it
        if (event && event.target && event.target.nodeType === 1 && menu.contains(event.target)) return;
        const rect = toggle.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) {
          inner.open = false;
          return;
        }
        menu.style.top = (window.scrollY || window.pageYOffset) + rect.bottom + "px";
        menu.style.left = (window.scrollX || window.pageXOffset) + rect.left + "px";
        menu.style.width = rect.width + "px";
      };
      window.addEventListener("scroll", this._scrollHandler, true);
      window.addEventListener("resize", this._scrollHandler);
    },
    onMenuClose() {
      if (!this._scrollHandler) return;
      window.removeEventListener("scroll", this._scrollHandler, true);
      window.removeEventListener("resize", this._scrollHandler);
      this._scrollHandler = null;
    },
    onUpdate(val) {
      this.$emit("update:modelValue", val);
      this.$emit("input", val);
      this.$emit("change", val);
    },
    clearSelection() {
      if (this.$refs.innerSelect && typeof this.$refs.innerSelect.clearSelection === "function") {
        return this.$refs.innerSelect.clearSelection();
      }
    },
  },
};
</script>
