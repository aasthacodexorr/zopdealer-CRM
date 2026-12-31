<template>
  <!-- Popup to add or change the vehicle of a deal. It only picks: the parent (DealOverview) saves. -->
  <div class="zd-ti-overlay" @mousedown.self="close" @keydown.esc="close">
    <div class="zd-ti-dialog vp" role="dialog" aria-modal="true" :aria-label="title">
      <div class="zd-ti-head">
        <h4>{{ title }}</h4>
        <button type="button" class="zd-ti-x" title="Close" :disabled="saving" @click="close"><i class="bx bx-x"></i></button>
      </div>

      <div class="vp-search">
        <i class="bx bx-search"></i>
        <input ref="search" v-model="search" type="text" placeholder="Search by year, make, model, stock no or VIN" aria-label="Search vehicles" />
      </div>

      <div class="vp-list" role="listbox" aria-label="In-stock vehicles">
        <p v-if="loading" class="vp-empty">Loading vehicles...</p>
        <p v-else-if="!matches.length" class="vp-empty">{{ search.trim() ? "No in-stock vehicle matches your search." : "No in-stock vehicles found." }}</p>
        <template v-else>
          <button
            v-for="v in matches.slice(0, limit)"
            :key="v.stock_no"
            type="button"
            role="option"
            class="vp-row"
            :class="{ 'is-on': isPicked(v) }"
            :aria-selected="isPicked(v)"
            :disabled="saving || v.stock_no === currentStock"
            @click="pick(v, $event.currentTarget)"
          >
            <span class="vp-dot"><i v-if="isPicked(v)" class="bx bx-check"></i></span>
            <span class="vp-main">
              <strong>{{ [v.year, v.make, v.model, v.trim].filter((x) => x && x !== "null").join(" ") || "Unnamed vehicle" }}</strong>
              <small>{{ facts(v) }}</small>
            </span>
            <span v-if="v.stock_no === currentStock" class="vp-tag">In this deal</span>
            <span v-else class="vp-price">{{ price(v) ? money(price(v)) : "—" }}</span>
          </button>
          <p v-if="matches.length > limit" class="vp-more">Showing {{ limit }} of {{ matches.length }}. Type to find the rest.</p>
        </template>
      </div>

      <div v-if="picked" class="vp-notes">
        <label v-if="price(picked)">
          <input v-model="usePrice" type="checkbox" :disabled="saving" />
          <span>Set the selling price to {{ money(price(picked)) }} <small>(now {{ money(currentPrice) }})</small></span>
        </label>
        <p>The deal's disclosures, brand and certified status will be taken from this vehicle.</p>
      </div>

      <div class="zd-ti-foot">
        <button type="button" class="btn btn-outline-secondary" :disabled="saving" @click="close">Cancel</button>
        <button type="button" class="btn btn-primary" :disabled="!picked || saving" @click="save">{{ saving ? "Saving..." : title }}</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "DealVehiclePicker",
  props: {
    vehicles: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    saving: { type: Boolean, default: false },
    currentStock: { type: String, default: "" },
    currentPrice: { default: 0 },
  },
  emits: ["close", "save"],
  data() {
    return { search: "", picked: null, usePrice: true, limit: 50 };
  },
  computed: {
    title() {
      return this.currentStock ? "Change Vehicle" : "Add Vehicle";
    },
    // Every typed word must be found somewhere in the vehicle. A deal keeps its vehicle by stock number, so one is needed.
    matches() {
      const words = this.search.toLowerCase().split(/\s+/).filter(Boolean);
      return this.vehicles.filter((v) => {
        if (!v.stock_no) return false;
        const text = [v.year, v.make, v.model, v.trim, v.stock_no, v.vin].filter(Boolean).join(" ").toLowerCase();
        return words.every((word) => text.includes(word));
      });
    },
  },
  methods: {
    // The note below the list appears with the first pick and makes the list shorter: keep the picked row in view
    pick(v, row) {
      this.picked = v;
      this.$nextTick(() => row.scrollIntoView({ block: "nearest" }));
    },
    isPicked(v) {
      return !!this.picked && this.picked.stock_no === v.stock_no;
    },
    // Same rule as the deal form: the special price when it is switched on
    price(v) {
      return parseFloat(String(v.special_price_on) === "1" ? v.special_price : v.price) || 0;
    },
    money(value) {
      return "$" + (parseFloat(value) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    facts(v) {
      const odometer = Number(v.odometer) ? `${Number(v.odometer).toLocaleString()} ${v.km_miles || ""}`.trim() : "";
      return [v.stock_no, v.vin, v.exterior_color, odometer].filter((x) => x && x !== "null").join("  •  "); // some old records hold the word "null"
    },
    close() {
      if (!this.saving) this.$emit("close");
    },
    save() {
      const price = this.price(this.picked);
      this.$emit("save", { vehicle: this.picked, price: this.usePrice && price ? price : null });
    },
  },
  mounted() {
    this.$refs.search.focus();
  },
};
</script>

<style lang="scss">
.zd-ti-overlay .zd-ti-dialog.vp { max-width: 680px; height: min(640px, 92vh); font-family: var(--zd-font-family); color: #0f172a;
  /* one left / right edge (24px) for the title, search, rows, note and buttons */
  .zd-ti-head { padding: 16px 24px; h4 { margin: 0; line-height: 1.4; } }
  .zd-ti-x { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; margin-right: -7px; padding: 0; border-radius: 8px; font-size: 24px;
    &:hover { background: #f1f5f9; color: #0f172a; } }
  .zd-ti-foot { padding: 14px 24px; .btn { margin: 0; } }
  .vp-search { flex: none; display: flex; align-items: center; gap: 10px; height: 42px; margin: 16px 24px; padding: 0 14px; border: 1px solid #e2e8f0; border-radius: 8px;
    &:focus-within { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, .12); }
    i { font-size: 18px; color: #64748b; }
    input { flex: 1; min-width: 0; padding: 0; border: 0; outline: 0; background: transparent; font-family: inherit; font-size: 14.63px; color: #0f172a; }
    input::placeholder { color: #94a3b8; } }
  .vp-list { flex: 1; min-height: 0; overflow-y: auto; padding: 16px 24px; scroll-padding: 16px; border-top: 1px solid #e2e8f0; }
  .vp-row { display: flex; align-items: center; gap: 14px; width: 100%; padding: 12px 14px; border: 1px solid #e2e8f0; border-radius: 10px; background: #fff; font-family: inherit; text-align: left; color: #0f172a; cursor: pointer;
    + .vp-row { margin-top: 8px; }
    &:hover:not(:disabled) { background: #f8fafc; }
    &:focus-visible { outline: 0; border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, .12); }
    &:disabled { background: #f8fafc; cursor: default; }
    &.is-on { border-color: #2563eb; background: #eff6ff !important; } }
  .vp-dot { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border: 2px solid #cbd5e1; border-radius: 50%; background: #fff; color: #fff; font-size: 15px; }
  .is-on .vp-dot { border-color: #2563eb; background: #2563eb; }
  .vp-main { flex: 1; min-width: 0;
    strong { display: block; font-size: 14.63px; font-weight: 600; line-height: 1.4; }
    small { display: block; margin-top: 3px; font-size: 13.12px; line-height: 1.45; color: #64748b; overflow-wrap: anywhere; } }
  .vp-price { flex: none; font-size: 14.63px; font-weight: 600; }
  .vp-tag { flex: none; padding: 3px 9px; border-radius: 6px; background: #e2e8f0; font-size: 12.6px; font-weight: 600; color: #475569; }
  .vp-empty, .vp-more { margin: 0; padding: 28px 0; font-family: inherit; font-size: 14.13px; text-align: center; color: #64748b; }
  .vp-more { padding: 14px 0 0; }
  .vp-notes { flex: none; padding: 14px 24px; border-top: 1px solid #e2e8f0; background: #f8fafc;
    label { display: flex; align-items: center; gap: 10px; margin: 0 0 6px; font-size: 14.13px; font-weight: 600; line-height: 1.4; letter-spacing: 0; text-transform: none; color: #0f172a; cursor: pointer; }
    input { flex: none; width: 16px; height: 16px; margin: 0; accent-color: #2563eb; }
    small { font-size: 13.12px; font-weight: 400; color: #64748b; }
    p { margin: 0; font-family: inherit; font-size: 13.12px; line-height: 1.45; color: #475569; }
    label + p { padding-left: 26px; } }
  @media (max-width: 575.98px) {
    .zd-ti-head, .zd-ti-foot, .vp-list, .vp-notes { padding-left: 16px; padding-right: 16px; }
    .vp-search { margin-left: 16px; margin-right: 16px; } }
}
</style>
