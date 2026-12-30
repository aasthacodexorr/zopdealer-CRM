<template>
  <div class="lv-card lv-trade">
    <div class="lv-card-header">
      <h4 class="lv-card-title">Trade In</h4>
      <button type="button" class="lv-soft-btn" :disabled="disabled" @click="openPopup">
        <i class="bx" :class="hasTrade ? 'bxs-pencil' : 'bx-plus'"></i>{{ hasTrade ? "Edit Trade" : "Add Trade" }}
      </button>
    </div>

    <!-- The customer's car -->
    <div v-if="hasTrade" class="lt-card">
      <h3 class="lv-vehicle-title">{{ title }}</h3>
      <p class="lv-vehicle-trim" v-if="value.trim">{{ value.trim }}</p>
      <p class="lt-vin" v-if="value.vin">VIN: <b>{{ value.vin }}</b></p>
      <div class="lt-rows">
        <div v-for="row in cardRows" :key="row.label" :class="{ 'is-total': row.total }">
          <span>{{ row.label }}</span><b>{{ row.value }}</b>
        </div>
      </div>
    </div>
    <div v-else class="lv-trade-empty">
      <i class="bx bx-car"></i>
      <span>No trade-in added</span>
    </div>

    <!-- Add / edit popup: the same fields as the Trade In tab of a deal -->
    <teleport to="body">
      <div v-if="open" class="lt-overlay" @keydown.esc="closePopup">
        <form class="lt-popup" role="dialog" aria-modal="true" aria-labelledby="lead-trade-title" novalidate @submit.prevent="save">
          <div class="lt-head">
            <div>
              <h3 id="lead-trade-title">{{ hasTrade ? "Edit Trade In" : "Add Trade In" }}</h3>
              <p>The car this customer wants to trade in.</p>
            </div>
            <button type="button" class="lt-close" aria-label="Close" @click="closePopup"><i class="bx bx-x"></i></button>
          </div>

          <div class="lt-body">
            <section v-for="group in groups" :key="group.title">
              <h4>{{ group.title }}</h4>
              <div class="lt-grid">
                <div v-for="field in group.fields" :key="field.name" class="lt-field" :class="field.size">
                  <label :for="'trade-' + field.name">{{ field.label }} <b v-if="field.required">*</b></label>
                  <zd-select
                    v-if="field.options"
                    :id="'trade-' + field.name"
                    placeholder="Select"
                    :options="optionsOf(field)"
                    :model-value="draft[field.name]"
                    @update:modelValue="draft[field.name] = $event"
                  ></zd-select>
                  <div v-else class="lt-control">
                    <span v-if="field.money" class="lt-dollar">$</span>
                    <input
                      :id="'trade-' + field.name"
                      :ref="'trade-' + field.name"
                      type="text"
                      :inputmode="field.money || field.digits ? 'decimal' : 'text'"
                      :placeholder="field.money ? '0.00' : field.label"
                      :class="{ 'is-invalid': errors[field.name], 'is-money': field.money }"
                      v-model="draft[field.name]"
                      @input="errors[field.name] = ''"
                    />
                    <button v-if="field.name === 'vin'" type="button" class="btn btn-primary lt-decode" :disabled="decoding || !draft.vin.trim()" @click="decode">{{ decoding ? "Decoding..." : "Decode" }}</button>
                  </div>
                  <small v-if="errors[field.name]">{{ errors[field.name] }}</small>
                </div>
                <div v-if="group.title === 'Trade Value'" class="lt-field">
                  <label>Trade Equity</label>
                  <div class="lt-equity">{{ money(equity(draft)) }}</div>
                </div>
              </div>
            </section>
          </div>

          <div class="lt-foot">
            <button v-if="hasTrade" type="button" class="lt-remove" :disabled="saving" @click="remove"><i class="bx bx-trash"></i>Remove</button>
            <button type="button" class="btn btn-secondary" :disabled="saving" @click="closePopup">Cancel</button>
            <button type="submit" class="btn btn-primary" :disabled="saving">{{ saving ? "Saving..." : "Save" }}</button>
          </div>
        </form>
      </div>
    </teleport>
    <confirm-dialog ref="confirmDialog" />
    <v-i-n-decoder elementId="lead_trade"></v-i-n-decoder>
  </div>
</template>

<script>
import ZdSelect from "../../../Common/ZdSelect.vue";
import ConfirmDialog from "../../../Common/ConfirmDialog.vue";
import VINDecoder from "../../../WebComponents/VINDecoder.vue";

const number = (text) => {
  const value = parseFloat(String(text || "").replace(/[$,\s]/g, ""));
  return isNaN(value) ? 0 : value;
};

/* Trade In card of a lead with its Add / Edit popup.
   "value" is the saved car (names as in TRADE_FIELDS of leadFields.js); "saveTrade" stores it and resolves true when saved. */
export default {
  name: "LeadTradeIn",
  components: { ZdSelect, ConfirmDialog, VINDecoder },
  props: {
    value: { type: Object, required: true },
    disabled: { type: Boolean, default: false },
    saveTrade: { type: Function, required: true },
  },
  data() {
    return {
      open: false,
      saving: false,
      decoding: false,
      draft: {},
      errors: {},
      bodyTypes: [],
    };
  },
  computed: {
    hasTrade() {
      return Object.values(this.value).some((text) => text !== "");
    },
    title() {
      return [this.value.year, this.value.make, this.value.model].filter(Boolean).join(" ") || "Trade-in vehicle";
    },
    cardRows() {
      const v = this.value;
      const rows = [];
      if (v.odometer) {
        const plain = /^\d+$/.test(v.odometer);
        rows.push({ label: "Odometer", value: (plain ? Number(v.odometer).toLocaleString() : v.odometer) + (v.km_miles ? " " + v.km_miles : "") });
      }
      if (v.condition) rows.push({ label: "Condition", value: v.condition });
      if (v.exterior_color) rows.push({ label: "Color", value: v.exterior_color });
      if (v.trade_value || v.lien_value) {
        rows.push({ label: "Trade Value", value: this.money(number(v.trade_value)) });
        rows.push({ label: "Lien Value", value: this.money(number(v.lien_value)) });
        rows.push({ label: "Trade Equity", value: this.money(this.equity(v)), total: true });
      }
      return rows;
    },
    groups() {
      return [
        {
          title: "Vehicle",
          fields: [
            { name: "vin", label: "VIN", size: "is-wide" },
            { name: "year", label: "Year", required: true },
            { name: "make", label: "Make", required: true },
            { name: "model", label: "Model", required: true },
            { name: "trim", label: "Trim" },
            { name: "odometer", label: "Odometer", digits: true },
            { name: "km_miles", label: "Distance Type", options: ["KM", "Miles"] },
            { name: "body_type", label: "Body Type", options: this.bodyTypes },
            { name: "condition", label: "Condition", options: ["Excellent", "Very Good", "Good", "Fair", "Poor"] },
            { name: "exterior_color", label: "Exterior Color" },
            { name: "interior_color", label: "Interior Color" },
          ],
        },
        {
          title: "Trade Value",
          fields: [
            { name: "trade_value", label: "Trade Value", money: true },
            { name: "lien_value", label: "Lien Value", money: true },
            { name: "lien_holder", label: "Lien Holder" },
          ],
        },
      ];
    },
  },
  methods: {
    money(amount) {
      return (amount < 0 ? "-$" : "$") + Math.abs(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    equity(car) {
      return number(car.trade_value) - number(car.lien_value);
    },
    // The saved value stays in the list even when it is not one of ours
    optionsOf(field) {
      const current = this.draft[field.name];
      const options = current && !field.options.includes(current) ? [current, ...field.options] : field.options;
      return current ? [{ value: "", label: "None" }, ...options] : options;
    },
    openPopup() {
      this.draft = { ...this.value };
      if (!this.hasTrade) this.draft.km_miles = "KM";
      this.errors = {};
      this.decoding = false;
      this.open = true;
      if (!this.bodyTypes.length) this.loadBodyTypes();
      this.$nextTick(() => {
        const input = document.getElementById("trade-vin");
        if (input) input.focus();
      });
    },
    closePopup() {
      if (!this.saving) this.open = false;
    },
    loadBodyTypes() {
      axios.get("/json/body_type.json").then(({ data }) => {
        this.bodyTypes = Object.values(data || {}).map(String);
      }).catch(() => {});
    },
    // Fills the car from its VIN: VINDecoder asks the server and answers with an event (see mounted)
    decode() {
      this.decoding = true;
      this.errors.vin = "";
      Event.fire("load_available_trims_for_a_vin_lead_trade", this.draft.vin.trim());
    },
    vinFailed() {
      this.decoding = false;
      this.errors.vin = "Could not find this VIN. Check it, or fill in the car yourself.";
    },
    fillFromVin(data) {
      this.decoding = false;
      if (!this.open || !data) return;
      ["year", "make", "model", "trim", "body_type"].forEach((name) => {
        const found = Array.isArray(data[name]) ? data[name][0] : data[name];
        if (found) {
          this.draft[name] = String(found);
          this.errors[name] = "";
        }
      });
    },
    check() {
      const errors = {};
      this.groups.forEach((group) =>
        group.fields.forEach(({ name, label, required, money, digits }) => {
          const text = (this.draft[name] || "").trim();
          if (required && !text) errors[name] = label + " is required.";
          else if (text && (money || digits) && !/^\d+(\.\d+)?$/.test(text.replace(/[$,\s]/g, ""))) errors[name] = label + " must be a number.";
        })
      );
      if (!errors.year && !/^\d{4}$/.test(this.draft.year.trim())) errors.year = "Enter a 4-digit year.";
      this.errors = errors;
      return !Object.keys(errors).length;
    },
    async save() {
      if (this.saving || !this.check()) return;
      const car = {};
      Object.keys(this.draft).forEach((name) => {
        const text = this.draft[name].trim();
        car[name] = ["odometer", "trade_value", "lien_value"].includes(name) ? text.replace(/[$,\s]/g, "") : text;
      });
      car.vin = car.vin.toUpperCase();
      await this.store(car);
    },
    async remove() {
      const ok = await this.$refs.confirmDialog.open({
        title: "Remove this trade-in?",
        message: `${this.title} will be removed from this lead.`,
        confirmText: "Remove",
      });
      if (!ok) return;
      const empty = {};
      Object.keys(this.value).forEach((name) => (empty[name] = ""));
      await this.store(empty);
    },
    async store(car) {
      this.saving = true;
      const saved = await this.saveTrade(car);
      this.saving = false;
      if (saved) this.open = false;
    },
  },
  mounted() {
    this.offVin = Event.listen("load_available_data_for_a_vin_lead_trade", this.fillFromVin);
    this.offVinFailed = Event.listen("vin_lookup_failed_lead_trade", this.vinFailed);
  },
  beforeUnmount() {
    if (this.offVin) this.offVin();
    if (this.offVinFailed) this.offVinFailed();
  },
};
</script>

<style lang="scss">
/* Card: sits in the lead's Overview tab */
.lt-card {
  padding: 14px 16px 16px;
  .lt-vin {
    margin: 6px 0 0;
    font-size: 13.12px;
    color: #64748b;
    overflow-wrap: anywhere;
    b { font-weight: 600; color: #334155; }
  }
  .lt-rows {
    margin-top: 10px;
    padding-top: 6px;
    border-top: 1px solid #eef2f6;
    > div {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      padding: 4px 0;
      font-size: 14.13px;
      span { color: #64748b; }
      b { font-weight: 600; color: #0f172a; text-align: right; overflow-wrap: anywhere; }
      &.is-total {
        margin-top: 4px;
        padding-top: 8px;
        border-top: 1px solid #eef2f6;
      }
    }
  }
}

/* Popup */
.lt-overlay {
  position: fixed;
  inset: 0;
  z-index: 1060;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.45);
  font-family: var(--zd-font-family);
  color: #0f172a;
}
.lt-popup {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 720px;
  max-height: calc(100vh - 32px);
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
  overflow: hidden;

  .lt-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 20px 14px;
    border-bottom: 1px solid #eef2f6;
    h3 { margin: 0; font-family: inherit; font-size: 17.17px; font-weight: 700; color: #0f172a; }
    p { margin: 2px 0 0; font-family: inherit !important; font-size: 13.615px; color: #64748b; }
  }
  .lt-close {
    display: inline-flex;
    padding: 4px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    font-size: 22px;
    color: #64748b;
    cursor: pointer;
    &:hover { background: #f1f5f9; color: #0f172a; }
  }
  .lt-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    padding: 4px 20px 18px;
    h4 { margin: 14px 0 10px; font-family: inherit; font-size: 15.64px; font-weight: 600; color: #0f172a; }
  }
  .lt-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px 14px;
  }
  .lt-field {
    min-width: 0;
    &.is-wide { grid-column: 1 / -1; }
    label {
      margin: 0 0 4px;
      font-size: 14.12px;
      font-weight: 500;
      text-transform: none;
      letter-spacing: 0;
      color: #4b5563;
      b { color: #ef4444; }
    }
    small { display: block; margin-top: 4px; font-size: 13.12px; color: #c23434; }
  }
  .lt-control {
    position: relative;
    display: flex;
    gap: 8px;
  }
  .lt-dollar {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 14.6px;
    color: #64748b;
  }
  input,
  .zd-sel-btn,
  .lt-equity {
    width: 100%;
    height: 40px;
    padding: 0 12px;
    border: 1px solid #e2e8f0;
    border-radius: 9px;
    background-color: #ffffff;
    font-family: inherit;
    font-size: 14.6px;
    color: #0f172a;
  }
  input {
    min-width: 0;
    transition: border-color 0.15s, box-shadow 0.15s;
    &::placeholder { color: #a3acbb; }
    &:hover { border-color: #cbd5e1; }
    &:focus { outline: 0; border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12); }
    &.is-money { padding-left: 26px; }
    &.is-invalid { border-color: #e05252; }
  }
  .lt-equity {
    display: flex;
    align-items: center;
    background-color: #f8fafc;
    font-weight: 600;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 38px;
    padding: 0 20px;
    border-radius: 8px;
    font-size: 15px;
    font-weight: 600;
  }
  .btn-primary { border-color: #2563eb !important; background: #2563eb !important; color: #ffffff !important; }
  .btn-secondary { border: 1px solid #cbd5e1 !important; background: #ffffff !important; color: #475569 !important; }
  .lt-decode { flex: 0 0 auto; height: 40px; }
  .lt-foot {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    padding: 12px 20px;
    border-top: 1px solid #eef2f6;
  }
  .lt-remove {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-right: auto;
    padding: 0;
    border: 0;
    background: transparent;
    font-size: 14.13px;
    font-weight: 600;
    color: #c23434;
    cursor: pointer;
    i { font-size: 18px; }
    &:hover { text-decoration: underline; }
  }
}
@media (max-width: 767.98px) {
  .lt-popup .lt-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 575.98px) {
  .lt-overlay { padding: 10px; }
  .lt-popup {
    max-height: calc(100vh - 20px);
    .lt-head, .lt-foot { padding-left: 16px; padding-right: 16px; }
    .lt-body { padding: 0 16px 16px; }
  }
}
</style>
