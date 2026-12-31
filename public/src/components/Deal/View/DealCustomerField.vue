<template>
  <!-- One customer of the deal: only the name shows, everything else opens on hover (or click / keyboard focus) -->
  <div class="dcf">
    <div class="dcf-row">
      <span class="dcf-label"><slot>{{ label }}</slot></span>

      <!-- the chosen customer -->
      <div v-if="hasCustomer && !searching" class="dcf-name-wrap" @mouseenter="showInfo" @mouseleave="hideInfo">
        <button type="button" class="dcf-name" :class="{ 'is-open': infoOpen }" :aria-expanded="String(infoOpen)" @click="infoOpen = true" @focus="infoOpen = true" @blur="blurInfo" @keydown.esc="infoOpen = false">
          <span>{{ name || "Customer" }}</span>
          <i class="bx bx-info-circle"></i>
        </button>
        <div v-if="infoOpen" class="dcf-info" ref="info">
          <strong>{{ name }}</strong>
          <em>{{ isCompany ? "Company" : "Individual" }}</em>
          <dl>
            <div v-for="line in details" :key="line.label">
              <dt>{{ line.label }}</dt>
              <dd><a v-if="line.href" :href="line.href">{{ line.value }}</a><template v-else>{{ line.value }}</template></dd>
            </div>
          </dl>
          <p v-if="!details.length">No other details saved.</p>
        </div>
      </div>

      <!-- search -->
      <div v-else class="dcf-search" ref="search">
        <i class="bx bx-search"></i>
        <input
          ref="input"
          type="text"
          autocomplete="off"
          placeholder="Type a name"
          :disabled="disabled || saving"
          :value="query"
          @focus="openList"
          @input="type($event.target.value)"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
          @keydown.enter.prevent="results[active] && choose(results[active])"
          @keydown.esc="cancel"
        />
        <button v-if="hasCustomer || cancellable" type="button" class="dcf-x" title="Cancel" @click="cancel"><i class="bx bx-x"></i></button>
        <div v-if="listOpen" class="dcf-list">
          <ul>
            <li v-if="loading" class="dcf-msg">Searching...</li>
            <li v-else-if="failed" class="dcf-msg">Could not load customers. <a href="#" @click.prevent="fetchCustomers">Try again</a></li>
            <li v-else-if="!results.length" class="dcf-msg">No customer found.</li>
            <template v-else>
              <li v-for="(c, i) in results" :key="c.id" class="dcf-opt" :class="{ on: i === active, taken: isTaken(c) }" :title="hint(c)" @mouseenter="active = i" @mousedown.prevent="choose(c)">
                <span>{{ nameOf(c) }}</span><small>{{ isTaken(c) ? "Already on this deal" : phone(c.mobile || c.phone) }}</small>
              </li>
            </template>
          </ul>
          <!-- new tab: the deal stays open here -->
          <router-link :to="{ name: 'customer-create' }" target="_blank" class="dcf-new" @mousedown.prevent><i class="bx bx-plus"></i> Add New Customer</router-link>
        </div>
      </div>
    </div>

    <div v-if="hasCustomer && !searching" class="dcf-actions">
      <template v-if="!disabled">
        <router-link :to="{ name: 'customer-update', params: { id: customerId } }" target="_blank" class="dcf-btn" title="Edit this customer in a new tab" @click="$emit('edit')">Edit</router-link>
        <button type="button" class="dcf-btn" :disabled="saving" @click="change">Change</button>
        <button type="button" class="dcf-btn dcf-btn--del" :disabled="saving" @click="$emit('remove')">Remove</button>
      </template>
    </div>
  </div>
</template>

<script>
export default {
  name: "DealCustomerField",
  props: {
    label: { type: String, required: true },
    customer: { type: Object, default: () => ({}) },
    customerId: { default: null }, // the customer saved on the deal; null = none yet
    takenId: { default: null }, // the deal's other customer: cannot be chosen twice
    disabled: { type: Boolean, default: false },
    saving: { type: Boolean, default: false },
    cancellable: { type: Boolean, default: false }, // an empty field that can be closed again (co-applicant)
    autofocus: { type: Boolean, default: false },
  },
  emits: ["choose", "remove", "edit", "cancel"],
  data() {
    return { infoOpen: false, searching: false, listOpen: false, query: "", results: [], active: 0, loading: false, failed: false };
  },
  computed: {
    hasCustomer() {
      return this.customerId !== null && this.customerId !== undefined && this.customerId !== "";
    },
    isCompany() {
      return String(this.customer.customer_type) === "1" || (!this.customer.first_name && !!this.customer.company_name);
    },
    name() {
      return this.nameOf(this.customer);
    },
    details() {
      const c = this.customer;
      const phones = [];
      [["Phone", c.phone], ["Mobile", c.mobile], ["Home", c.home_phone], ["Work", c.work_phone]].forEach(([label, value]) => {
        const digits = String(value || "").replace(/\D/g, "");
        if (digits && !phones.some((p) => p.digits === digits)) phones.push({ label, digits, value: this.phone(value), href: "tel:" + digits });
      });
      const address = [c.street_address, c.apt, c.city, c.province, c.postal_code].filter(Boolean).join(", ");
      // same rule as the customer page: flag 0 = RIN, otherwise driving licence
      const isRin = String(c.rin_or_dl_flag) === "0";
      const number = String((isRin ? c.rin : c.driver_licence) || "").trim();
      const licence = number && number !== "null" ? { label: isRin ? "RIN" : "DL", value: number } : null;
      return [
        ...(c.company_name && !this.isCompany ? [{ label: "Company", value: c.company_name }] : []),
        ...phones,
        ...(c.email ? [{ label: "Email", value: c.email, href: "mailto:" + c.email }] : []),
        ...(address ? [{ label: "Address", value: address }] : []),
        ...(licence ? [licence] : []),
      ];
    },
  },
  watch: {
    customerId() {
      this.reset(); // saved or removed
    },
    saving(now) {
      if (!now) this.query = ""; // not saved: do not leave the name in the box as if it was
    },
  },
  methods: {
    isTaken(c) {
      return this.takenId !== null && this.takenId !== undefined && String(c.id) === String(this.takenId);
    },
    nameOf(c) {
      return [c.first_name, c.last_name].filter(Boolean).join(" ").trim() || c.company_name || "";
    },
    phone(value) {
      let d = String(value || "").replace(/\D/g, "");
      if (d.length === 11 && d[0] === "1") d = d.substring(1);
      return d.length === 10 ? `(${d.substring(0, 3)}) ${d.substring(3, 6)}-${d.substring(6)}` : String(value || "").trim();
    },
    hint(c) {
      return [this.nameOf(c), c.company_name, this.phone(c.mobile || c.phone), c.email].filter((v, i, all) => v && all.indexOf(v) === i).join("\n");
    },
    showInfo() {
      clearTimeout(this._infoTimer);
      this.infoOpen = true;
    },
    hideInfo() {
      this._infoTimer = setTimeout(() => (this.infoOpen = false), 150);
    },
    blurInfo(e) {
      if (!this.$refs.info || !this.$refs.info.contains(e.relatedTarget)) this.infoOpen = false; // not while tabbing to its links
    },
    change() {
      this.searching = true;
      this.$nextTick(() => this.$refs.input && this.$refs.input.focus());
    },
    openList() {
      if (this.listOpen) return;
      this.listOpen = true;
      this.fetchCustomers();
    },
    type(value) {
      this.query = value;
      this.listOpen = true;
      this.loading = true;
      clearTimeout(this._typeTimer);
      this._typeTimer = setTimeout(this.fetchCustomers, 300);
    },
    async fetchCustomers() {
      const ticket = (this._ticket = (this._ticket || 0) + 1); // a slow old answer must not replace a newer one
      this.loading = true;
      this.failed = false;
      try {
        const { data } = await axios({
          method: "get",
          url: window.location.origin + "/api/business/customers",
          params: this.query.trim() ? { items: 30, search: this.query.trim() } : { items: 30 },
          headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        });
        if (ticket !== this._ticket) return;
        this.results = ((data && data.customer_listing) || []).filter((c) => c.id && this.nameOf(c));
        this.active = 0;
      } catch (e) {
        if (ticket !== this._ticket) return;
        this.results = [];
        this.failed = true;
      }
      this.loading = false;
    },
    move(step) {
      if (!this.results.length) return;
      this.active = (this.active + step + this.results.length) % this.results.length;
      this.$nextTick(() => {
        const row = this.$refs.search && this.$refs.search.querySelector(".dcf-opt.on");
        if (row) row.scrollIntoView({ block: "nearest" });
      });
    },
    choose(c) {
      if (this.isTaken(c)) return;
      this.listOpen = false;
      this.query = this.nameOf(c);
      if (String(c.id) === String(this.customerId)) return this.cancel();
      this.$emit("choose", c);
    },
    cancel() {
      this.reset();
      this.$emit("cancel");
    },
    reset() {
      clearTimeout(this._typeTimer);
      this._ticket = (this._ticket || 0) + 1;
      this.searching = false;
      this.listOpen = false;
      this.loading = false;
      this.infoOpen = false;
      this.query = "";
      if (this.$refs.input) this.$refs.input.blur();
    },
    outside(e) {
      if (!this.$refs.search || this.$refs.search.contains(e.target)) return;
      if (this.searching || (this.cancellable && !this.query)) this.listOpen && this.cancel();
      else this.listOpen = false;
    },
  },
  mounted() {
    document.addEventListener("mousedown", this.outside);
    if (this.autofocus && this.$refs.input) this.$refs.input.focus();
  },
  beforeUnmount() {
    document.removeEventListener("mousedown", this.outside);
    clearTimeout(this._typeTimer);
    clearTimeout(this._infoTimer);
  },
};
</script>

<style lang="scss">
.dcf {
  display: flex; flex-direction: column; gap: 8px; font-size: 14.13px; color: #0f172a;
  .dcf-row { display: grid; grid-template-columns: 78px minmax(0, 1fr); align-items: center; gap: 8px; }
  .dcf-label { font-size: 13.12px; color: #334155; }
  .dcf-name-wrap, .dcf-search { position: relative; min-width: 0; }
  .dcf-name {
    width: 100%; height: 36px; padding: 0 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px;
    border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; font: inherit; font-weight: 600; color: inherit; text-align: left; cursor: pointer;
    span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    i { font-size: 18px; color: #64748b; flex: 0 0 auto; }
    &:hover, &.is-open, &:focus { border-color: #2563eb; outline: 0; i { color: #2563eb; } }
  }
  .dcf-info {
    position: absolute; top: calc(100% + 6px); left: 0; z-index: 70; width: 290px; max-width: calc(100vw - 60px); padding: 14px;
    background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; box-shadow: 0 10px 28px rgba(15, 23, 42, 0.16);
    &::before { content: ""; position: absolute; left: 0; right: 0; top: -8px; height: 8px; } /* keeps it open on the way down */
    strong { display: block; font-size: 15.15px; font-weight: 700; overflow-wrap: anywhere; }
    em { font-style: normal; font-size: 13.12px; color: #475569; }
    dl { margin: 10px 0 0; display: flex; flex-direction: column; gap: 7px; }
    dl > div { display: grid; grid-template-columns: 66px minmax(0, 1fr); gap: 8px; }
    dt { font-weight: 500; font-size: 13.12px; color: #475569; }
    dd { margin: 0; font-size: 14.13px; font-weight: 500; overflow-wrap: anywhere; }
    a { color: #2563eb; text-decoration: none; &:hover { text-decoration: underline; } }
    p { margin: 10px 0 0; font-family: inherit; font-size: 13.12px; color: #475569; }
  }
  .dcf-search {
    > i { position: absolute; left: 10px; top: 9px; font-size: 18px; color: #64748b; pointer-events: none; }
    input {
      width: 100%; height: 36px; padding: 0 32px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; font: inherit; color: inherit; outline: 0;
      &:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12); }
      &:disabled { background: #f8fafc; }
      &::placeholder { color: #64748b; }
    }
  }
  .dcf-x { position: absolute; right: 4px; top: 4px; width: 28px; height: 28px; border: 0; background: transparent; color: #475569; font-size: 20px; line-height: 1; cursor: pointer; }
  .dcf-list {
    position: absolute; top: calc(100% + 6px); left: 0; right: 0; min-width: 230px; z-index: 70; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px;
    box-shadow: 0 10px 28px rgba(15, 23, 42, 0.16); overflow: hidden;
    ul { margin: 0; padding: 6px; list-style: none; max-height: 240px; overflow-y: auto; }
    .dcf-msg { padding: 9px 10px; color: #475569; a { color: #2563eb; font-weight: 600; } }
  }
  .dcf-opt {
    display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 10px; padding: 8px 10px; border-radius: 7px; cursor: pointer;
    span { font-weight: 500; overflow-wrap: anywhere; } small { color: #475569; font-size: 13.12px; white-space: nowrap; }
    &.on { background: #eaf1ff; }
    &.taken { background: transparent; cursor: default; span { color: #64748b; } }
  }
  .dcf-new { display: flex; align-items: center; gap: 5px; padding: 10px 14px; border-top: 1px solid #e2e8f0; color: #1d4ed8; font-weight: 600; text-decoration: none; &:hover { background: #f1f5f9; color: #1d4ed8; } }
  .dcf-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 6px; padding-left: 86px; }
  .dcf-btn {
    height: 28px; padding: 0 11px; display: inline-flex; align-items: center; border: 1px solid #d9d9e6; border-radius: 6px; background: #f5f5fa; color: #0f172a;
    font: inherit; font-size: 13.12px; font-weight: 600; text-decoration: none; cursor: pointer;
    &:hover { background: #ebebf5; color: #0f172a; }
    &:disabled { opacity: .6; cursor: default; }
    &.dcf-btn--del:hover { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
  }
}
</style>
