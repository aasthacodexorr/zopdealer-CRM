<template>
  <!-- What an inventory tab shows when it has no data: loading, "could not be loaded", or the empty message -->
  <div v-if="loading" class="zd-tab-empty zd-tab-empty--loading" aria-busy="true" aria-label="Loading">
    <span v-for="n in 4" :key="'te_sk_' + n" class="zd-tab-empty__sk"></span>
  </div>
  <div v-else-if="failed" class="zd-tab-empty" role="alert">
    <span class="zd-tab-empty__icon zd-tab-empty__icon--failed"><i class="bx bx-error-circle"></i></span>
    <h6>Could not load this section</h6>
    <p>Check your connection and try again.</p>
    <button type="button" @click="$emit('retry')">Try again</button>
  </div>
  <div v-else class="zd-tab-empty">
    <span class="zd-tab-empty__icon"><i class="bx" :class="icon"></i></span>
    <h6>{{ title }}</h6>
    <p v-if="text">{{ text }}</p>
  </div>
</template>
<script>
export default {
  name: "InventoryTabEmpty",
  emits: ["retry"],
  props: {
    loading: { type: Boolean, default: false },
    failed: { type: Boolean, default: false },
    icon: { type: String, default: "bx-file-blank" },
    title: { type: String, required: true },
    text: { type: String, default: "" },
  },
};
</script>
<style lang="scss">
.zd-tab-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 260px;
  padding: 32px 20px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
  font-family: var(--zd-font-family);
  text-align: center;

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    margin-bottom: 14px;
    border-radius: 16px;
    background: #eff6ff;
    color: #2563eb;
    .bx { font-size: 28px; }
    &--failed { background: #fef2f2; color: #dc2626; }
  }
  h6 { margin: 0; font-family: inherit; font-size: 15.64px; font-weight: 600; line-height: 1.4; color: #0f172a; }
  p { max-width: 560px; margin: 4px 0 0; font-family: inherit; font-size: 14.13px; line-height: 1.5; color: #64748b; }
  button {
    height: 34px;
    margin-top: 14px;
    padding: 0 14px;
    border: 1px solid #d9d9e6;
    border-radius: 8px;
    background: #f5f5fa;
    font-size: 14.13px;
    font-weight: 500;
    color: #1f2937;
    cursor: pointer;
    &:hover { background: #ebebf3; }
  }

  &--loading { align-items: stretch; justify-content: flex-start; gap: 18px; padding: 24px 20px; }
  &__sk {
    height: 14px;
    border-radius: 6px;
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 37%, #f1f5f9 63%);
    background-size: 400% 100%;
    animation: zd-vdt-shimmer 1.4s ease infinite;
    &:first-child { width: 30%; }
    &:last-child { width: 65%; }
  }
}
/* Notes: a small message under the note form, no extra box */
#inventory-notes, #deal-note-panel, #lead-view-notes, #customer-notes {
  .zd-tab-empty { min-height: 0; padding: 20px; border: 0; background: transparent; }
}
/* Inside a card or a table: the card already has the border */
.zd-tab-empty.is-plain { min-height: 0; border: 0; border-radius: 0; background: transparent; }
</style>
