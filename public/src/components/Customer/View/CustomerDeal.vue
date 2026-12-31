<template>
  <div
    class="tab-pane"
    id="customer-deals-panel"
    aria-labelledby="Customer Deals"
    role="tabpanel"
  >
    <section id="customer-deals" :class="{ 'is-loading': !loaded }">
      <div class="row match-height cd-page">
        <div class="col-12 col-xs-12">
          <h4 class="cd-title">Customer Deals</h4>
          <div class="cd-card table-responsive">
            <table class="table cd-table">
              <thead>
                <tr>
                  <th scope="col">Inventory Details</th>
                  <th scope="col">Type</th>
                  <th scope="col">Wh/Retail</th>
                  <th scope="col">Status</th>
                  <th scope="col">Date</th>
                  <th scope="col"></th>
                </tr>
              </thead>
              <tbody v-if="!loaded">
                <tr v-for="n in 3" :key="'skel_' + n" class="cd-skel-row">
                  <td><span class="cd-skel" style="width: 70%"></span></td>
                  <td><span class="cd-skel" style="width: 60px"></span></td>
                  <td><span class="cd-skel" style="width: 70px"></span></td>
                  <td><span class="cd-skel" style="width: 76px; height: 24px"></span></td>
                  <td><span class="cd-skel" style="width: 90px"></span></td>
                  <td class="cd-actions"><span class="cd-skel" style="width: 34px; height: 34px"></span></td>
                </tr>
              </tbody>
              <tbody v-else>
                <tr v-for="deal in deals" :key="`deal_` + deal.id">
                  <td v-html="inventoryDetails(deal)"></td>
                  <td>{{deal.type}}</td>
                  <td>{{RtlWh(deal.retail_or_wholesale_flag)}}</td>
                  <td v-html="switchStatus(deal.status)"></td>
                  <td>{{ parseDate(deal.date) }}</td>
                  <td class="cd-actions">
                  <span v-show="hasInventories(deal)">
                    <span v-for="inventory in deal.inventories" :key="`inventory` + inventory.id">
                      <span v-if="inventoryHasDetails(inventory)">
                        <router-link 
                        tag="i"
                        title="View Inventory"
                        style="cursor: pointer; display:inline-block;"
                        :to="{ name: 'inventory-update', params:  {id : inventory.details.inventory_id}}"
                        exact
                        class="bx bx-car cd-act" >
                        </router-link>
                      </span>
                    </span>

                  </span>
                  <router-link 
                  tag="i"
                  style="cursor: pointer; display:inline-block;"
                  title="View Deal"
                  :to="{ name: 'deal-update', params: { id: deal.id } }"
                  exact
                  class="bx bxs-briefcase-alt-2 cd-act cd-act--primary" >
                  </router-link>
                  </td>
                </tr>
              </tbody>
            </table>
            <div class="cd-empty" v-if="loaded && (!deals || deals.length === 0)">
              <i class="bx bx-purchase-tag-alt"></i>
              <p>No deals for this customer yet.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
const moment = require("moment");
export default {
  name: "CustomerDeal",
  data() {
    return {
      deals: [],
      loaded: false,
    };
  },
  computed: {
    updateView() {
      return this.$route.params.id && this.$route.name == "customer-update";
    },
  },
  methods: {
    switchStatus(status){
      switch (status) {
        case 'Delivered':
          return `<span class='badge badge-light-success'>${status}</span>`;
          break;
        case 'Open':
          return `<span class='badge badge-light-primary'>${status}</span>`;
          break;
        case 'Lost':
          return `<span class='badge badge-light-danger'>${status}</span>`;
          break;
      
        default:
          return `<span class='badge badge-light-secondary'>${status}</span>`;
          break;
      }
    },
    inventoryHasDetails(inventory){
      if(inventory.hasOwnProperty('details') && inventory['details']){ 
         return inventory.details.hasOwnProperty('inventory_id');
      }
      return false;
    },
    hasInventories(deal){
      return deal.hasOwnProperty('inventories') && deal['inventories'];
    },
    inventoryDetails(deal){
      let markup = ``;
      try {

      if(deal.hasOwnProperty('inventories')){
        for (const key in deal['inventories']) {
          let element = deal['inventories'][key];
          
          if(element.hasOwnProperty('details')){
             let inventory = element['details'];
             markup += `<h6 class="cd-veh">${inventory['year']} ${inventory['make']} ${inventory['model']} </h6>
             <i style="position:relative;top:0.1em;" class="bx-info-circle bx" title="VIN \n${inventory['vin']} \nStock No \n${inventory['stock_no']}"></i>`;
          }

        }

      }
        
      } catch (error) {
        
      }
      
      return markup;
    },
    inventoryRouting(){
      console.log('hello world');
    },
    parseDate(date) {
      if (moment(date).isValid()) {
        return moment(date).format("MM/DD/YYYY");
      } else {
        return "";
      }
    },
    RtlWh(flag) {
      return flag == "0" ? "Retail" : "Wholesale";
    },
    getAllCustomerDeals(customer_id) {
      const vm = this;
      axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/customers/" +
          customer_id +
          "/deals",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.deals = data.deals;
          this.loaded = true;
          Event.fire("deal_count", this.deals.length);
        })
        .catch(({ response }) => {
          this.loaded = true;
          console.log(response);
        });
    },
  },
  created() {
    const vm = this;
    if (vm.updateView) {
      vm.getAllCustomerDeals(this.$route.params.id);
    }
  },
  beforeUnmount() {
    Event.vue.$off("deal_count", null);
  }
};
</script>

<style lang="scss">
@import "../../../styles/skeleton";

/* Deals tab: same card + table look as the Customers / Leads lists */
#customer-deals-panel {
  min-height: calc(100vh - 230px); padding: 12px 16px 90px; background: #f5f7fb; font-family: var(--zd-font-family); font-size: 14.13px;
  .cd-page { margin: 0; > [class*="col-"] { padding: 0; } }
  .cd-title { margin: 0 0 12px; font-size: 17.16px; font-weight: 700; color: #0f172a; letter-spacing: -0.01em; }
  .cd-card { background: #fff; border: 1px solid #e6eaf0; border-radius: 14px; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); overflow: hidden; }
  .cd-table { margin: 0; width: 100%;
    thead th { padding: 12px 16px; background: #f8fafc; border: 0; border-bottom: 1px solid #e6eaf0; font-size: 12.6px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: #64748b; white-space: nowrap; }
    tbody td { padding: 14px 16px; border: 0; border-bottom: 1px solid #eef2f6; vertical-align: middle; color: #1f2937; font-size: 14.13px; }
    tbody tr:last-child td { border-bottom: 0; }
    tbody tr:hover td { background: #fafbfd; }
  }
  .cd-veh { display: inline; margin: 0 6px 0 0; font-size: 14.63px; font-weight: 600; color: #0f172a; }
  .cd-table .bx-info-circle { color: #94a3b8; cursor: help; }
  .badge { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 6px; font-size: 13.12px; font-weight: 600; }
  .badge-light-success { background: #e3f6e8; color: #1e8a43; }
  .badge-light-primary { background: #eff6ff; color: #1d4ed8; }
  .badge-light-danger { background: #fde6e6; color: #c23434; }
  .badge-light-secondary { background: #f1f5f9; color: #475569; }
  .cd-actions { text-align: right; white-space: nowrap; }
  .cd-act { width: 34px; height: 34px; margin-left: 6px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; color: #334155; display: inline-flex !important; align-items: center; justify-content: center; font-size: 18px; text-decoration: none; cursor: pointer;
    &:hover { background: #f8fafc; color: #0f172a; }
    &--primary { color: #2563eb; border-color: #cfe0ff; background: #f3f8ff; &:hover { background: #e6efff; color: #1d4ed8; } }
  }
  .cd-skel { display: inline-block; height: 16px; border-radius: 6px; vertical-align: middle; background: linear-gradient(90deg, #eef2f7 25%, #f8fafc 37%, #eef2f7 63%); background-size: 400% 100%; animation: cd-shimmer 1.3s ease infinite; }
  .is-loading { .cd-title { @include skel-text; } .cd-table th { @include skel-th; } }
  .cd-skel-row:hover td { background: transparent; }
  .cd-empty { padding: 36px 16px; text-align: center; color: #94a3b8; i { font-size: 34px; display: block; margin-bottom: 6px; } p { margin: 0; font-size: 14.13px; } }
  @media (max-width: 767.98px) { padding: 10px 10px 90px; }
}
@keyframes cd-shimmer { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }
</style>
