<template>
  <teleport to="body">
    <div v-if="open" class="zd-inv-action-menu" :style="menuStyle" @click.stop>
      <button type="button" class="zd-inv-action-item" @click="$emit('select', 'open')">
        <i class="bx bx-edit-alt"></i><span>Open Details</span>
      </button>
      <button type="button" class="zd-inv-action-item" @click="$emit('select', 'new-tab')">
        <i class="bx bx-link-external"></i><span>Open in New Tab</span>
      </button>
      <button type="button" class="zd-inv-action-item" @click="$emit('select', 'preview')">
        <i class="bx bx-search-alt"></i><span>Quick Preview</span>
      </button>
      <div class="zd-inv-action-divider"></div>
      <button type="button" class="zd-inv-action-item" @click="$emit('select', 'website')">
        <i class="bx bx-globe"></i><span>View on Website</span>
      </button>
      <button type="button" class="zd-inv-action-item" @click="$emit('select', 'sticker')">
        <i class="bx bx-file"></i><span>Window Sticker</span>
      </button>
      <button type="button" class="zd-inv-action-item" @click="$emit('select', 'leads')">
        <i class="bx bx-user-voice"></i><span>View Leads</span>
      </button>
    </div>
  </teleport>
</template>

<script>
export default {
  name: "InventoryActionMenu",
  props: {
    open: { type: Boolean, default: false },
    menuStyle: { type: Object, default: () => ({}) },
  },
  emits: ["select"],
};
</script>

<style lang="scss">
.zd-inv-action-menu {
  position: fixed;
  z-index: 2000;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
  padding: 6px;

  .zd-inv-action-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 8px 10px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #334155;
    font-size: 13.13px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;

    i {
      font-size: 16.16px;
      color: #64748b;
    }

    &:hover {
      background: #f1f5f9;
      color: #0f172a;

      i {
        color: #2563eb;
      }
    }
  }

  .zd-inv-action-divider {
    height: 1px;
    margin: 4px 2px;
    background: #f1f5f9;
  }
}
</style>
