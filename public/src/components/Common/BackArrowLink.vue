<template>
  <!--
    Common back arrow (thin outline arrow, like Zoho CRM). Used on the inventory detail page and the custom view page.
    Usage: <back-arrow-link :to="{ name: 'inventory-list' }" label="Back To Inventory" />
    Extra classes (e.g. for placing it in a grid) can be added on the tag.
  -->
  <router-link :to="to" class="zd-back-arrow" :title="label" :aria-label="label">
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M20 12H4" />
      <path d="M10 6l-6 6 6 6" />
    </svg>
  </router-link>
</template>

<script>
export default {
  name: "BackArrowLink",
  props: {
    to: { type: [String, Object], required: true },
    label: { type: String, default: "Back" },
  },
};
</script>

<style lang="scss">
.zd-back-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  color: #374151;
  text-decoration: none;

  svg {
    display: block;
    flex-shrink: 0;
  }

  &:hover,
  &:focus {
    color: #0f172a;
    text-decoration: none;
  }
}
</style>
