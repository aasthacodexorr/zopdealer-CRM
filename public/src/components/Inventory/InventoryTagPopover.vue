<template>
  <!-- Tag icon: hover shows the counts; click opens a small popup with the internal and external tag names.
       One root element, so the parent's scoped styles (grey / black icon) apply to it. -->
  <span
    ref="trigger"
    role="button"
    tabindex="0"
    :title="open ? '' : tooltip"
    :aria-expanded="open ? 'true' : 'false'"
    @click.stop="toggle"
    @mousedown.stop
    @keydown.enter.prevent.stop="toggle"
  >
    <slot></slot>

    <!-- Rendered in <body> so the table's scroll box cannot cut it -->
    <teleport to="body">
    <div
      v-if="open"
      ref="popover"
      class="zd-tag-popover"
      :style="popoverStyle"
      role="dialog"
      aria-label="Vehicle tags"
      @click.stop
      @mousedown.stop
    >
      <div class="zd-tag-popover__head">
        <span>Tags</span>
        <button type="button" class="zd-tag-popover__close" title="Close" @click="close">
          <i class="bx bx-x"></i>
        </button>
      </div>

      <div v-if="!internal.length && !external.length" class="zd-tag-popover__empty">No tags</div>

      <template v-else>
        <div class="zd-tag-popover__group">
          <div class="zd-tag-popover__label">Internal Tags ({{ internal.length }})</div>
          <div v-if="internal.length" class="zd-tag-popover__chips">
            <span v-for="(tag, i) in internal" :key="'in_' + i" class="zd-tag-chip zd-tag-chip--internal">{{ tag }}</span>
          </div>
          <div v-else class="zd-tag-popover__none">No internal tags</div>
        </div>
        <div class="zd-tag-popover__group">
          <div class="zd-tag-popover__label">External Tags ({{ external.length }})</div>
          <div v-if="external.length" class="zd-tag-popover__chips">
            <span v-for="(tag, i) in external" :key="'ex_' + i" class="zd-tag-chip zd-tag-chip--external">{{ tag }}</span>
          </div>
          <div v-else class="zd-tag-popover__none">No external tags</div>
        </div>
      </template>
    </div>
    </teleport>
  </span>
</template>

<script>
const POPOVER_WIDTH = 260;

export default {
  name: "InventoryTagPopover",
  props: {
    internal: { type: Array, default: () => [] },
    external: { type: Array, default: () => [] },
    tooltip: { type: String, default: "" },
  },
  data() {
    return {
      open: false,
      popoverStyle: {},
    };
  },
  methods: {
    toggle() {
      if (this.open) this.close();
      else this.show();
    },
    show() {
      // Only one tag popup open at a time
      document.dispatchEvent(new CustomEvent("zd-tag-popover-open", { detail: this }));
      this.place();
      this.open = true;
      document.addEventListener("mousedown", this.close);
      document.addEventListener("keydown", this.onKeydown);
      document.addEventListener("zd-tag-popover-open", this.onOtherOpen);
      window.addEventListener("resize", this.close);
      window.addEventListener("scroll", this.close, true);
    },
    close() {
      if (!this.open) return;
      this.open = false;
      document.removeEventListener("mousedown", this.close);
      document.removeEventListener("keydown", this.onKeydown);
      document.removeEventListener("zd-tag-popover-open", this.onOtherOpen);
      window.removeEventListener("resize", this.close);
      window.removeEventListener("scroll", this.close, true);
    },
    onKeydown(e) {
      if (e.key === "Escape") this.close();
    },
    onOtherOpen(e) {
      if (e.detail !== this) this.close();
    },
    // Below the icon, centred on it, kept inside the screen; above the icon if there is no room below
    place() {
      const rect = this.$refs.trigger.getBoundingClientRect();
      const left = Math.min(
        Math.max(8, rect.left + rect.width / 2 - POPOVER_WIDTH / 2),
        window.innerWidth - POPOVER_WIDTH - 8
      );
      const roomBelow = window.innerHeight - rect.bottom;
      const style = { left: left + "px", width: POPOVER_WIDTH + "px" };
      if (roomBelow < 220 && rect.top > roomBelow) {
        style.bottom = window.innerHeight - rect.top + 6 + "px";
      } else {
        style.top = rect.bottom + 6 + "px";
      }
      this.popoverStyle = style;
    },
  },
  beforeUnmount() {
    this.close();
  },
};
</script>

<style lang="scss">
.zd-tag-popover {
  position: fixed;
  z-index: 1060;
  max-height: 320px;
  overflow-y: auto;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.14);
  padding: 10px 12px 12px;
  font-size: 12.625px;
  color: #0f172a;
  cursor: default;
  text-align: left;
  white-space: normal;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13.635px;
    font-weight: 700;
    margin-bottom: 6px;
  }

  &__close {
    border: 0;
    background: transparent;
    padding: 0;
    width: 24px;
    height: 24px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #64748b;
    cursor: pointer;

    i {
      font-size: 18.18px;
    }

    &:hover {
      background: #f1f5f9;
      color: #0f172a;
    }
  }

  &__group + &__group {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid #f1f5f9;
  }

  &__label {
    font-size: 11.615px;
    font-weight: 600;
    color: #64748b;
    margin-bottom: 6px;
  }

  &__chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &__none,
  &__empty {
    color: #94a3b8;
  }
}

/* Full tag name, wrapped if long */
.zd-tag-chip {
  display: inline-block;
  max-width: 100%;
  padding: 3px 9px;
  border-radius: 12px;
  font-size: 12.12px;
  font-weight: 500;
  line-height: 1.35;
  word-break: break-word;

  &--internal {
    background: #eef2ff;
    color: #4338ca;
  }

  &--external {
    background: #ecfdf5;
    color: #047857;
  }
}
</style>
