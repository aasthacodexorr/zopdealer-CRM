<template>
  <div class="zd-dw-wrap">
    <!-- Edge button: hover opens the panel, moving away closes it -->
    <button
      v-if="!isOpen"
      type="button"
      class="zd-dw-toggle"
      title="Open Deal Workflow"
      @mouseenter="openPanel"
      @mouseleave="scheduleClose"
      @click="isOpen = true"
    >
      <i class="bx bx-chevron-left"></i>
    </button>

    <div v-if="isOpen" class="zd-dw-backdrop" @click="isOpen = false"></div>

    <aside v-if="isOpen" class="zd-dw-panel" @mouseenter="cancelClose" @mouseleave="scheduleClose">
      <header class="zd-dw-head">
        <h3>Deal Workflow</h3>
        <button type="button" class="zd-dw-x" title="Close" @click="isOpen = false"><i class="bx bx-x"></i></button>
      </header>

      <div class="zd-dw-scroll">
        <!-- vehicle / deal summary -->
        <div class="zd-dw-deal">
          <span class="zd-dw-car"><i class="bx bx-car"></i></span>
          <div class="zd-dw-deal-text">
            <b>{{ title }}</b>
            <span>{{ dealLabel }} <i class="zd-dw-dot-sep"></i> <em>{{ status }}</em></span>
          </div>
          <span class="zd-dw-pill" :class="statusClass">{{ status }}</span>
        </div>

        <!-- stages -->
        <section class="zd-dw-stage" v-for="st in stages" :key="st.key">
          <button type="button" class="zd-dw-stage-head" @click="st.open = !st.open">
            <span class="zd-dw-stage-ico" :class="['ico-' + st.key, { 'is-done': stageDone(st) }]"><i class="bx" :class="stageDone(st) ? 'bx-check' : st.icon"></i></span>
            <span class="zd-dw-stage-title">{{ st.title }}</span>
            <span class="zd-dw-stage-count" :class="{ 'is-done': stageDone(st) }">{{ doneCount(st) }}/{{ st.items.length }}</span>
            <i class="bx zd-dw-chev" :class="st.open ? 'bx-chevron-up' : 'bx-chevron-down'"></i>
          </button>
          <ul class="zd-dw-items" v-show="st.open">
            <li v-for="it in st.items" :key="it.label" class="zd-dw-item" :class="{ 'is-done': it.done }">
              <span class="zd-dw-check" :class="{ on: it.done }" @click="it.done = !it.done"><i v-if="it.done" class="bx bx-check"></i></span>
              <div class="zd-dw-main">
                <span class="zd-dw-name">{{ it.label }}</span>
                <span class="zd-dw-meta" v-if="it.done">{{ it.who }}<i></i>{{ it.when }}</span>
              </div>
              <span class="zd-dw-doc" v-if="it.done && it.docs"><i class="bx bx-file"></i>{{ it.docs }}</span>
              <span class="zd-dw-due" :class="it.optional ? 'is-opt' : ''" v-else-if="!it.done">{{ it.optional ? "Optional" : it.due }}</span>
            </li>
          </ul>
        </section>
      </div>

      <footer class="zd-dw-foot">
        <span class="zd-dw-warn"><i class="bx bx-error"></i>Outstanding Requirements ({{ outstanding }})</span>
        <a class="zd-dw-viewall" @click.prevent="viewAll">View All</a>
      </footer>
    </aside>
  </div>
</template>

<script>
export default {
  name: "DealWorkflowSidebar",
  props: {
    title: { type: String, default: "Deal" },
    status: { type: String, default: "Open" },
    dealType: { type: String, default: "Cash" },
    wholesale: { type: Boolean, default: false },
  },
  data() {
    return {
      isOpen: false,
      closeTimer: null,
      // PREVIEW data: the deal has no workflow records yet, so these rows are static examples
      stages: [
        {
          key: "confirm", title: "Deal Confirmation", icon: "bx-check-circle", open: true,
          items: [
            { label: "Deal Signed", done: true, who: "Vivek Dhiman", when: "Dec 14, 10:24 AM", docs: 1 },
            { label: "Manager Approved", done: true, who: "Gurtaj Boparai", when: "Dec 14, 10:36 AM", docs: 1 },
            { label: "Deposit Received", done: true, who: "Vivek Dhiman", when: "Dec 14, 10:40 AM", docs: 1 },
            { label: "Deal Booked", done: true, who: "Vivek Dhiman", when: "Dec 14, 10:52 AM", docs: 1 },
          ],
        },
        {
          key: "finance", title: "Finance & Payment", icon: "bx-circle", open: true,
          items: [
            { label: "Finance Approved", done: true, who: "Northlake Financial", when: "Dec 14, 1:21 PM", docs: 1 },
            { label: "Lender Documents Signed", done: true, who: "Oleg Grubyy", when: "Dec 14, 1:37 PM", docs: 2 },
            { label: "Funding Submitted", done: false, due: "Due: Dec 17" },
            { label: "Payment Received", done: false, due: "Due: Before Delivery" },
          ],
        },
        {
          key: "prep", title: "Delivery Preparation", icon: "bx-circle", open: true,
          items: [
            { label: "Insurance Received", done: true, who: "Vivek Dhiman", when: "Dec 15, 9:14 AM", docs: 1 },
            { label: "Safety Completed", done: false, due: "Due: Dec 18" },
            { label: "Repairs Completed", done: false, optional: true },
            { label: "Detailing Completed", done: false, due: "Due: Dec 18" },
            { label: "Vehicle Ready", done: false, due: "Due: Dec 18" },
          ],
        },
        {
          key: "reg", title: "Registration & Delivery", icon: "bx-time-five", open: true,
          items: [
            { label: "MTO Documents Completed", done: true, who: "Admin Team", when: "Dec 15, 2:10 PM", docs: 1 },
            { label: "Ownership Transferred", done: false, due: "Due: Dec 19" },
            { label: "Plates Ready", done: false, due: "Due: Dec 19" },
            { label: "Delivery Appointment Booked", done: false, due: "Due: Dec 18" },
            { label: "Vehicle Delivered", done: false, due: "Due: Dec 20" },
          ],
        },
        {
          key: "closing", title: "Deal Closing", icon: "bx-lock-alt", open: true,
          items: [
            { label: "Commissions Approved", done: false, due: "Due: After Delivery" },
            { label: "Commissions Paid", done: false, due: "Due: After Funding" },
            { label: "Deal Jacket Completed", done: false, due: "Due: After Delivery" },
            { label: "Deal Closed", done: false, due: "Due: After All Requirements" },
          ],
        },
      ],
    };
  },
  computed: {
    dealLabel() {
      return (this.wholesale ? "Wholesale " : "Retail ") + (this.dealType === "Financed" ? "Finance" : this.dealType || "");
    },
    statusClass() {
      const s = String(this.status || "").toLowerCase();
      if (s === "delivered") return "is-green";
      if (s === "lost" || s === "cancelled") return "is-red";
      return "is-blue";
    },
    outstanding() {
      return this.stages.reduce((n, st) => n + st.items.filter((i) => !i.done && !i.optional).length, 0);
    },
  },
  methods: {
    doneCount(st) {
      return st.items.filter((i) => i.done).length;
    },
    stageDone(st) {
      return st.items.length > 0 && this.doneCount(st) === st.items.length;
    },
    openPanel() {
      this.cancelClose();
      this.isOpen = true;
    },
    cancelClose() {
      clearTimeout(this.closeTimer);
    },
    scheduleClose() {
      if (!this.isOpen) return;
      clearTimeout(this.closeTimer);
      // short delay so the cursor can travel between the edge tab and the panel
      this.closeTimer = setTimeout(() => {
        if (document.body.classList.contains("modal-open")) return;
        this.isOpen = false;
      }, 300);
    },
    viewAll() {
      const el = document.getElementById("deal-delivery-checklist-tab");
      if (el) el.click();
      this.isOpen = false;
    },
  },
  beforeUnmount() {
    clearTimeout(this.closeTimer);
  },
};
</script>

<style lang="scss">
.zd-dw-wrap {
  font-family: var(--zd-font-family);
  font-size: 14.13px;
  color: #0f172a;
}
.zd-dw-toggle {
  position: fixed;
  right: 10px;
  top: 260px;
  width: 30px;
  height: 52px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #fff;
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21.2px;
  cursor: pointer;
  z-index: 1040;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
  &:hover { background: #f1f5f9; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18); }
}
.zd-dw-backdrop {
  position: fixed;
  top: 46px;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1038;
  background: rgba(15, 23, 42, 0.42);
}
.zd-dw-panel {
  position: fixed;
  top: 46px;
  right: 0;
  bottom: 0;
  width: 420px;
  max-width: calc(100vw - 40px);
  z-index: 1039;
  background: #fff;
  border-radius: 16px 0 0 16px;
  box-shadow: -10px 0 32px rgba(15, 23, 42, 0.2);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.zd-dw-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  h3 { margin: 0; flex: 1; font-size: 18px; font-weight: 700; color: #0f172a; }
  .zd-dw-head-ico { color: #2563eb; font-size: 22px; display: inline-flex; }
  .zd-dw-x { border: 0; background: transparent; font-size: 24px; cursor: pointer; color: #0f172a; display: inline-flex; padding: 0; }
}
.zd-dw-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 0 18px 12px;
}
.zd-dw-deal {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 2px;
  border-bottom: 1px solid #e2e8f0;
  .zd-dw-car { width: 56px; height: 36px; border-radius: 8px; background: #f1f5f9; color: #475569; display: inline-flex; align-items: center; justify-content: center; font-size: 26px; flex-shrink: 0; }
  .zd-dw-deal-text { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.35;
    b { font-size: 13.12px; font-weight: 700; }
    span { font-size: 12px; color: #2563eb; font-weight: 500; em { font-style: normal; } } }
  .zd-dw-dot-sep { display: inline-block; width: 4px; height: 4px; border-radius: 50%; background: #2563eb; margin: 0 6px 2px; }
}
.zd-dw-pill {
  padding: 4px 14px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #e0ecff; color: #1d4ed8;
  &.is-green { background: #e3f6e8; color: #1e8a43; }
  &.is-red { background: #fde8e8; color: #c62828; }
}
/* each stage is separated by a divider line */
.zd-dw-stage {
  padding: 14px 0 10px;
  border-bottom: 1px solid #e2e8f0;
  &:last-of-type { border-bottom: 0; }
}
.zd-dw-stage-head {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border: 0;
  border-radius: 10px;
  background: #f1f5fb;
  cursor: pointer;
  text-align: left;
  .zd-dw-stage-ico { width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: #2563eb; font-size: 22px; flex-shrink: 0;
    &.is-done { background: #22a05a; color: #fff; font-size: 16px; }
    &.ico-closing { border-radius: 6px; border: 1.5px solid #2563eb; font-size: 15px; width: 22px; height: 22px; } }
  .zd-dw-stage-title { font-weight: 700; font-size: 14.13px; }
  .zd-dw-stage-count { padding: 1px 9px; border-radius: 999px; background: #dfe9ff; color: #1d4ed8; font-size: 12px; font-weight: 700;
    &.is-done { background: #d9f2df; color: #1e8a43; } }
  .zd-dw-chev { margin-left: auto; font-size: 22px; color: #2563eb; }
}
.zd-dw-items { list-style: none; margin: 8px 0 0; padding: 0 6px; }
.zd-dw-item {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) auto;
  align-items: center;
  gap: 4px 10px;
  padding: 8px 0;
  border-bottom: 1px solid #f1f5f9;
  &:last-child { border-bottom: 0; }
  .zd-dw-check { width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid #94a3b8; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; color: #fff; font-size: 14px;
    &.on { background: #22a05a; border-color: #22a05a; } }
  .zd-dw-main { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
  .zd-dw-name { font-weight: 600; font-size: 13.12px; line-height: 1.3; }
  .zd-dw-meta { font-size: 12px; color: #64748b; display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap;
    i { width: 3px; height: 3px; border-radius: 50%; background: #94a3b8; display: inline-block; } }
  .zd-dw-due { white-space: nowrap; font-size: 11.5px; font-weight: 600; padding: 3px 10px; border-radius: 999px; background: #fff0d9; border: 1px solid #fbd9a8; color: #c2570c;
    &.is-opt { background: #eef1f5; border-color: #e2e8f0; color: #64748b; } }
  .zd-dw-doc { color: #2563eb; display: inline-flex; align-items: center; gap: 3px; font-weight: 600; font-size: 13px; i { font-size: 18px; } }
}
.zd-dw-foot {
  flex: 0 0 auto;
  margin: 8px 18px 16px;
  padding: 12px 16px;
  border-radius: 10px;
  background: #fff3df;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .zd-dw-warn { font-weight: 700; display: inline-flex; align-items: center; gap: 6px; i { color: #f59e0b; font-size: 18px; } }
  .zd-dw-viewall { color: #2563eb; font-weight: 600; cursor: pointer; }
}
@media (max-width: 767.98px) {
  .zd-dw-toggle { top: 220px; }
}
</style>
