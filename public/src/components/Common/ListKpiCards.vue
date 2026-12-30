<template>
  <!-- Number cards on top of a list page (same look as Leads and Deals, styles in LeadResponseList.vue).
       cards: [{ label, value, icon: "bx-car", color: "blue" | "green" | "purple" | "orange" | "red", hint }]
       Used by: Customers, Vendors, Test Drives, Test Drive Customers, DVI. -->
  <div class="lr-kpi-strip">
    <div
      v-for="(card, index) in cards"
      :key="card.label"
      class="lr-kpi-item"
      :class="{ 'is-active': index === 0 }"
      :title="card.hint || null"
    >
      <span class="lr-kpi-icon" :class="`lr-kpi-icon--${card.color}`"><i class="bx" :class="card.icon"></i></span>
      <div class="lr-kpi-text">
        <div class="lr-kpi-value">{{ card.value }}</div>
        <div class="lr-kpi-label">{{ card.label }}</div>
      </div>
      <i v-if="index === 0" class="bx bx-chevron-right lr-kpi-chevron"></i>
    </div>
  </div>
</template>

<script>
export default {
  name: "ListKpiCards",
  props: {
    cards: { type: Array, required: true },
  },
};
</script>
