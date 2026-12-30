<template>
  <div
    class="tab-pane"
    id="inventory-deals-panel"
    aria-labelledby="Customer Deals"
    role="tabpanel"
  >
    <section id="customer-deals" class="dl-page">
      <!-- No deals (or still loading / could not be loaded) -->
      <inventory-tab-empty
        v-if="!deals.length"
        :loading="deals_loading"
        :failed="deals_failed"
        icon="bx-briefcase-alt-2"
        title="No deals yet"
        text="Deals created for this vehicle will show here."
        @retry="getAllInventoryDeals($route.params.id)"
      />
      <div class="dl-card" v-else>
        <table class="dl-table">
          <thead>
            <tr>
              <th scope="col">Customer</th>
              <th scope="col">Deal Type</th>
              <th scope="col">Retail / Wholesale</th>
              <th scope="col">Status</th>
              <th scope="col">Salesperson</th>
              <th scope="col">Deal Date</th>
              <th scope="col"><span class="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody>
            <!-- A click anywhere on the row opens the deal, like the Deals list; a name opens the customer -->
            <tr v-for="deal in sortedDeals" :key="`deal_` + deal.id" @click="openDeal(deal)">
              <td class="dl-customer">
                <div v-for="person in people(deal)" :key="person.key" class="dl-person">
                  <router-link class="dl-name" title="View Customer" :to="{ name: 'customer-update', params: { id: person.id } }" @click.stop>{{ person.name }}</router-link>
                  <span v-if="person.co_buyer" class="dl-tag">Co-Buyer</span>
                  <span v-if="person.contact" class="dl-contact">{{ person.contact }}</span>
                </div>
                <span v-if="!people(deal).length" class="dl-none">No customer</span>
              </td>
              <td data-label="Deal Type">{{ deal.type || "—" }}</td>
              <td data-label="Retail / Wholesale">{{ RtlWh(deal.retail_or_wholesale_flag) }}</td>
              <td data-label="Status"><span class="dl-pill" :class="statusClass(deal.status)">{{ deal.status || "—" }}</span></td>
              <td data-label="Salesperson">{{ $helpers.assigneeName(allUsers, deal.salesperson, "") || "—" }}</td>
              <td data-label="Deal Date">{{ parseDate(deal.date) || "—" }}</td>
              <td class="dl-open">
                <router-link class="dl-view" :to="{ name: 'deal-update', params: { id: deal.id } }" @click.stop>View Deal <i class="bx bx-chevron-right"></i></router-link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
<script>
import InventoryTabEmpty from "./InventoryTabEmpty.vue";
const moment = require("moment");
export default {
  name: "InventoryManageDeal",
  components: { InventoryTabEmpty },
  props: {
    allUsers: { type: Array, default: () => [] },
  },
  data() {
    return {
      deals: [],
      deals_loading: false,
      deals_failed: false,
    };
  },
  computed: {
    // Newest deal first
    sortedDeals() {
      return [...this.deals].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || b.id - a.id);
    },
    updateView() {
      return this.$route.params.id && this.$route.name == "inventory-update";
    },
  },
  methods: {
    openDeal(deal) {
      this.$router.push({ name: "deal-update", params: { id: deal.id } });
    },
    // Same colours as the Deals list
    statusClass(status) {
      const colors = { Open: "is-blue", Delivered: "is-green", Lost: "is-red", Cancelled: "is-red" };
      return colors[status] || "";
    },
    // Buyers of a deal: the primary customer first, then co-buyers
    people(deal) {
      return Object.values(deal.customers || {})
        .filter((customer) => customer && customer.details && customer.details.id)
        .map((customer) => {
          const { id, first_name, last_name, company_name, phone, mobile, email } = customer.details;
          return {
            key: customer.id,
            id,
            name: [first_name, last_name].filter(Boolean).join(" ").trim() || company_name || "Unnamed customer",
            contact: this.phoneFormat(phone || mobile) || email || "",
            co_buyer: customer.customer_type !== "primary_customer",
          };
        })
        .sort((a, b) => a.co_buyer - b.co_buyer);
    },
    phoneFormat(value) {
      const digits = String(value || "").replace(/\D/g, "");
      return digits.length === 10 ? digits.replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2-$3") : String(value || "");
    },
    parseDate(date) {
      if (moment(date).isValid()) {
        return moment(date).format("MMM D, YYYY");
      } else {
        return "";
      }
    },
    RtlWh(flag) {
      return flag == "0" ? "Retail" : "Wholesale";
    },
    getAllInventoryDeals(inventory_id) {
      const vm = this;
      this.deals_loading = true;
      this.deals_failed = false;
      axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/inventory/" +
          inventory_id +
          "/deals",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.deals = data.deals;
          Event.fire("deal_count", this.deals.length);
        })
        .catch(({ response }) => {
          this.deals_failed = true;
          console.log(response);
        })
        .finally(() => {
          this.deals_loading = false;
        });
    },
  },
  created() {
    const vm = this;
    if (vm.updateView) {
      vm.getAllInventoryDeals(this.$route.params.id);
    }
  },
  beforeUnmount() {
    Event.vue.$off("deal_count", null);
  },
};
</script>

<style lang="scss">
/* Inventory — Deals tab: same table look as the Deals list; where it is too narrow for the table every deal is a small card. */
#inventory-deals-panel .dl-page {
  font-family: var(--zd-font-family);
  color: #0f172a;

  .dl-card { container: deals / inline-size; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); overflow: hidden; }
  .dl-table { width: 100%; margin: 0; border-collapse: collapse;
    th { padding: 12px 16px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; font-size: 12.6px; font-weight: 700; letter-spacing: .02em; text-transform: uppercase; color: #0f172a; white-space: nowrap; }
    td { padding: 12px 16px; border-top: 1px solid #eef2f6; vertical-align: middle; font-size: 14.13px; color: #0f172a; white-space: nowrap; }
    tbody tr { cursor: pointer; transition: background .12s ease; }
    tbody tr:first-child td { border-top: 0; }
    tbody tr:hover { background: #f5f8ff; } }

  .dl-customer { white-space: normal !important; }
  .dl-person { display: flex; flex-wrap: wrap; align-items: center; gap: 0 8px; line-height: 1.45; }
  .dl-person + .dl-person { margin-top: 8px; }
  .dl-name { font-size: 14.63px; font-weight: 600; color: #0f172a; text-decoration: none;
    &:hover { color: #2563eb; text-decoration: underline; } }
  .dl-tag { padding: 1px 7px; border-radius: 6px; background: #eef1f5; font-size: 12.12px; font-weight: 600; color: #475569; }
  .dl-contact { flex-basis: 100%; font-size: 13.12px; color: #64748b; }
  .dl-none { color: #64748b; }

  .dl-pill { display: inline-flex; align-items: center; padding: 4px 11px; border-radius: 7px; background: #eef1f5; font-size: 13.62px; font-weight: 600; line-height: 1.2; color: #475569;
    &.is-blue { background: #eff6ff; color: #1d4ed8; }
    &.is-green { background: #e3f6e8; color: #1e8a43; }
    &.is-red { background: #fde6e6; color: #c23434; } }

  .dl-open { width: 1%; text-align: right; }
  .dl-view { display: inline-flex; align-items: center; gap: 2px; height: 34px; padding: 0 8px 0 13px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; font-size: 13.12px; font-weight: 600; color: #1d4ed8; text-decoration: none;
    i { font-size: 18px; }
    &:hover { background: #2563eb; border-color: #2563eb; color: #fff; } }

  @container deals (max-width: 960px) {
    .dl-table, tbody { display: block; }
    thead { display: none; }
    tbody tr { display: grid; grid-template-columns: repeat(5, minmax(0, auto)) auto; align-items: center; gap: 12px 16px; padding: 14px 16px; border-top: 1px solid #e2e8f0;
      &:first-child { border-top: 0; } }
    td { display: block; padding: 0 !important; border: 0 !important; white-space: normal !important;
      &[data-label]::before { content: attr(data-label); display: block; margin-bottom: 2px; font-size: 12.12px; font-weight: 500; color: #64748b; } }
    .dl-customer { grid-column: 1 / -1; }
    .dl-open { width: auto; }
  }
  @container deals (max-width: 640px) {
    tbody tr { grid-template-columns: 1fr 1fr; align-items: start; }
    .dl-open { grid-column: 1 / -1; }
    .dl-view { width: 100%; justify-content: center; }
  }
}
</style>
