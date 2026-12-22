<template>
  <div class="zd-sel" :class="{ 'is-open': open, 'is-disabled': disabled }" ref="root">
    <button type="button" class="zd-sel-btn" :id="id" :disabled="disabled" @click="toggle" @keydown.esc="open = false">
      <span class="zd-sel-val" :class="{ 'is-placeholder': !hasValue }">{{ hasValue ? selectedLabel : placeholder }}</span>
      <i class="bx bx-chevron-down"></i>
    </button>
    <ul v-if="open" class="zd-sel-menu">
      <li
        v-for="o in normalized"
        :key="String(o.value)"
        :class="{ sel: String(o.value) === String(current), 'is-off': o.disabled }"
        @click="pick(o)"
      >
        <i class="bx bx-check"></i>{{ o.label }}
      </li>
      <li v-if="!normalized.length" class="zd-sel-empty">No options</li>
    </ul>
  </div>
</template>

<script>
/* Dropdown that always opens below its field (native selects open over the field on macOS). */
export default {
  name: "ZdSelect",
  inheritAttrs: false,
  compatConfig: { MODE: 3 },
  props: {
    modelValue: { required: false },
    value: { required: false },
    options: { type: Array, default: () => [] }, // values or { value, label, disabled }
    placeholder: { type: String, default: "-- Select --" },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: null },
  },
  emits: ["update:modelValue", "input", "change"],
  data() {
    return { open: false };
  },
  computed: {
    current() {
      return this.modelValue !== undefined ? this.modelValue : this.value;
    },
    normalized() {
      return (this.options || []).map((o) =>
        o !== null && typeof o === "object" ? { value: o.value, label: o.label != null ? o.label : o.value, disabled: !!o.disabled } : { value: o, label: o }
      );
    },
    hasValue() {
      return this.current !== "" && this.current !== null && this.current !== undefined;
    },
    selectedLabel() {
      const m = this.normalized.find((o) => String(o.value) === String(this.current));
      return m ? m.label : this.current;
    },
  },
  methods: {
    toggle() {
      if (!this.disabled) this.open = !this.open;
    },
    pick(o) {
      if (o.disabled) return;
      this.open = false;
      this.$emit("update:modelValue", o.value);
      this.$emit("input", o.value);
      this.$emit("change", o.value);
    },
    outside(e) {
      if (this.$refs.root && !this.$refs.root.contains(e.target)) this.open = false;
    },
  },
  mounted() {
    document.addEventListener("click", this.outside);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.outside);
  },
};
</script>

<style lang="scss">
.zd-sel { position: relative; width: 100%; }
.zd-sel-btn {
  width: 100%;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  color: #0f172a;
  font-size: 14.13px;
  text-align: left;
  cursor: pointer;
  transition: border-color .12s, box-shadow .12s;
  .zd-sel-val { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; &.is-placeholder { color: #94a3b8; } }
  i { font-size: 20px; color: #64748b; transition: transform .15s; }
  &:focus { outline: 0; border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12); }
  &:disabled { background: #f8fafc; color: #94a3b8; cursor: not-allowed; }
}
.zd-sel.is-open .zd-sel-btn { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12); i { transform: rotate(180deg); } }
.zd-sel-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  max-height: 260px;
  overflow-y: auto;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.16);
  z-index: 1060;
  li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 7px;
    font-size: 14.13px;
    cursor: pointer;
    i { font-size: 18px; color: transparent; }
    &:hover { background: #f1f5f9; }
    &.sel { background: #eaf1ff; color: #1d4ed8; i { color: #1d4ed8; } }
    &.is-off { color: #cbd5e1; cursor: not-allowed; }
  }
  .zd-sel-empty { color: #94a3b8; cursor: default; &:hover { background: transparent; } }
}
</style>
