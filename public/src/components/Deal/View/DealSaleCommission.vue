<template>
  <div
    class="tab-pane"
    id="deal-sale-commission-panel"
    aria-labelledby="Deal Sale Commission Panel"
    role="tabpanel"
    v-show="isAuthorized"
  >
    <!-- Deal Sale Commission  form layout section start -->
    <section id="deal-sale-commission-section" class="sc-page">
      <div class="sc-head">
        <p class="sc-private">
          <i class="bx bx-lock-alt"></i>
          Note : This information is visible only to the owner and managers. It is not shared with public nor with staff.
        </p>
        <div class="sc-head-actions">
          <!-- Works out the calculated amounts again from the deal's current figures (saves on the server) -->
          <button
            type="button"
            class="sc-btn"
            :disabled="!deal_sale_commissions.length"
            title="Update the calculated amounts from the current deal figures"
            @click.prevent="recalculateCommissionCalculatedPrice"
          >
            <i class="bx bx-reset"></i> Refresh Calculated Amount
          </button>
          <button type="button" class="sc-btn sc-btn--primary" data-toggle="modal" data-target="#dealSaleCommissionModal">
            <i class="bx bx-list-plus"></i> Add Commission
          </button>
        </div>
      </div>

      <!-- No commissions (or still loading / could not be loaded) -->
      <inventory-tab-empty
        v-if="!deal_sale_commissions.length"
        :loading="commissions_loading"
        :failed="commissions_failed"
        icon="bx-dollar-circle"
        title="No commissions yet"
        text="Use Add Commission to record what each person earns from this deal."
        @retry="getDealSaleCommissions($route.params.id)"
      />
      <template v-else>
        <div class="sc-totals">
          <div class="sc-total"><span>Calculated Amount</span><strong>{{ money(calculateCalculatedAmount) }}</strong></div>
          <div class="sc-total"><span>Paid Amount</span><strong>{{ money(calculatePaidTotal) }}</strong></div>
          <div class="sc-total">
            <span>{{ remainingAmount < 0 ? "Paid Extra" : "Left to Pay" }}</span>
            <strong>{{ money(Math.abs(remainingAmount)) }}</strong>
          </div>
        </div>

        <div class="sc-card">
          <table class="sc-table">
            <thead>
              <tr>
                <th scope="col">User</th>
                <th scope="col">Commission</th>
                <th scope="col">Date</th>
                <th scope="col" class="is-num">Calculated Amount</th>
                <th scope="col" class="is-num">Paid Amount</th>
                <th scope="col">Status</th>
                <th scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="commission in deal_sale_commissions" :key="commission.id">
                <td class="sc-user">
                  <div class="sc-name">{{ currentUser(commission.user) }}</div>
                  <div class="sc-sub">{{ commission.role }}</div>
                </td>
                <td data-label="Commission">{{ rateText(commission) }}</td>
                <td data-label="Date" class="sc-nowrap">{{ formatDate(commission.paid_date) || "—" }}</td>
                <td data-label="Calculated Amount" class="is-num">{{ money(commission.calculated_amount) }}</td>
                <td data-label="Paid Amount" class="is-num sc-strong">{{ money(commission.paid_amount) }}</td>
                <td data-label="Status"><span class="sc-pill" :class="paidStatus(commission).color">{{ paidStatus(commission).label }}</span></td>
                <td class="sc-actions">
                  <button type="button" class="sc-icon-btn" title="Edit Commission" @click.prevent="editDealSaleCommission(commission.id)"><i class="bx bx-edit-alt"></i></button>
                  <button type="button" class="sc-icon-btn is-danger" title="Delete Commission" @click.prevent="deletionWarning(commission)"><i class="bx bx-trash-alt"></i></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </section>
    <!-- Deal Sale Commission  form layout section end -->

    <!-- Modal : START -->
    <div
      class="modal fade zd-sc-modal"
      id="dealSaleCommissionModal"
      tabindex="-1"
      role="dialog"
      aria-labelledby="Deal Sale Commission Modal"
      aria-hidden="true"
    >
      <div class="modal-dialog" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ title }}
            </h5>
            <button
              type="button"
              id="dealSaleCommissionModalClose"
              class="close"
              data-dismiss="modal"
              aria-label="Close"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body">
            <form>
              <div class="form-row">
                <div class="form-group col-md-6">
                  <label for="deal_sale_commission_paid_date">Date</label>
                  <fieldset
                    class="has-icon-left"
                    style="position: relative"
                    id="deal_sale_commission_paid_date"
                  >
                    <date-picker
                      v-model="form.paid_date"
                      :format="'MM/DD/YYYY'"
                      :value-type="'MM/DD/YYYY'"
                      :class="{
                        'is-invalid': errors.hasOwnProperty('paid_date'),
                      }"
                      @change="delete errors.paid_date"
                      :title="errors.paid_date"
                      :clearable="false"
                    ></date-picker>
                  </fieldset>
                </div>
                <div class="form-group col-md-6">
                  <label for="commission_role">Commission Role</label>
                  <select
                    class="custom-select form-control mr-1"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('role'),
                    }"
                    @keyup="delete errors.role"
                    :title="errors.role"
                    v-model="form.role"
                    placeholder="Role"
                    id="commission_role"
                  >
                    <option value="" selected disabled>Select Role Type</option>
                    <option
                      :value="available_role"
                      v-for="available_role in getCommissionRoles"
                      :key="available_role"
                    >
                      {{ available_role }}
                    </option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group col-md-6">
                  <label for="commission_user">User</label>
                  <select
                    class="custom-select form-control mr-1"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('user'),
                    }"
                    @keyup="delete errors.user"
                    :title="errors.user"
                    v-model="form.user"
                    placeholder="User"
                    id="commission_user"
                  >
                    <option value="" selected disabled>Select User</option>
                    <option
                      :value="user.user_id"
                      v-for="user in allUsers"
                      :key="user.user_id + '_user'"
                      v-text="user.name"
                    ></option>
                  </select>
                </div>
                <div class="form-group col-md-6">
                  <label for="commission_type">Commission Type</label>
                  <select
                    class="custom-select form-control mr-1"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('type'),
                    }"
                    @keyup="delete errors.type"
                    :title="errors.type"
                    v-model="form.type"
                    placeholder="Type"
                    id="commission_type"
                  >
                    <option value="" selected disabled>
                      Select Commission Type
                    </option>
                    <option
                      :value="available_type"
                      v-for="available_type in getCommissionTypes"
                      :key="available_type"
                    >
                      {{ available_type }}
                    </option>
                  </select>
                </div>
              </div>

              <div class="form-row" v-show="form.type !== 'Flat'">
                <div class="form-group col-md-12">
                  <label for="percentage">Percentage</label>
                  <input
                    type="text"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('percentage'),
                    }"
                    @keyup="delete errors.percentage"
                    :title="errors.percentage"
                    v-model="form.percentage"
                    placeholder="Percentage"
                    class="form-control"
                    id="percentage"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group col-md-6">
                  <label for="calculated_amount">Calculated Amount</label>
                  <div class="zd-sc-money"><span>$</span>
                  <input
                    type="text"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('calculated_amount'),
                    }"
                    @keyup="delete errors.calculated_amount"
                    :title="errors.calculated_amount"
                    v-model="form.calculated_amount"
                    placeholder="Calculated Amount"
                    class="form-control"
                    id="calculated_amount"
                  />
                  </div>
                </div>
                <div class="form-group col-md-6">
                  <label for="paid_amount">Paid Amount</label>
                  <div class="zd-sc-money"><span>$</span>
                  <input
                    type="text"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('paid_amount'),
                    }"
                    @keyup="delete errors.paid_amount"
                    :title="errors.paid_amount"
                    v-model="form.paid_amount"
                    placeholder="Paid Amount"
                    class="form-control"
                    id="paid_amount"
                  />
                  </div>
                </div>
              </div>
            </form>
          </div>

          <div class="modal-footer">
            <button
              type="button"
              class="btn zd-sc-close"
              data-dismiss="modal"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn zd-sc-save"
              @click.prevent="saveDealSaleCommission"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
    <!-- Modal : END -->
    <confirm-dialog ref="confirmDialog" />
  </div>
</template>
<script>
import DatePicker from "../../Common/DatePickerAdapter.vue";
import "vue-datepicker-next/index.css";
import Toast from "../../../library/Toast";
import ConfirmDialog from "../../Common/ConfirmDialog.vue";
import InventoryTabEmpty from "../../Inventory/InventoryTabEmpty.vue";
import { mapGetters, mapActions } from "vuex";

export default {
  props: {
    id: { required: true },
    allUsers: { required: true },
    app_metadata: { required: true },
    time_zone: String,
  },
  name: "DealSaleCommission",
  data() {
    return {
      title: "Add Commission",
      deal_sale_commission_id: null,
      errors: [],
      deal_sale_commissions: [],
      commissions_loading: false,
      commissions_failed: false,
      complete_deal_breakdown: null,
      form: {
        role: "Rep",
        user: "",
        type: "Flat",
        percentage: 0,
        calculated_amount: 0,
        paid_amount: 0,
        paid_date: "",
      },
    };
  },
  components: {
    DatePicker,
    ConfirmDialog,
    InventoryTabEmpty,
  },
  watch: {
    calculatedAmount: function (newVal, oldVal) {
      console.log("");
    },
    "form.percentage": function (newVal, oldVal) {
      let percentage =
        !isNaN(this.form.percentage) && this.form.percentage != ""
          ? this.form.percentage
          : 0;

      percentage =
        parseFloat(percentage, 10) < 0 || parseFloat(percentage, 10) > 100
          ? 0
          : percentage;
      this.form.percentage = percentage;
    },
    "form.paid_amount": function (newVal, oldVal) {
      let paid_amount =
        !isNaN(this.form.paid_amount) && this.form.paid_amount != ""
          ? this.form.paid_amount
          : 0;

      this.form.paid_amount = paid_amount;
    },
  },
  computed: {
    ...mapGetters("deal", ["getCommissionRoles", "getCommissionTypes"]),
    isAuthorized() {
      return this.$helpers.isAuthorized(this.app_metadata.role);
    },
    calculateCalculatedAmount() {
      return this.deal_sale_commissions.reduce(
        (total, commission) => total + parseFloat(commission.calculated_amount),
        0
      );
    },
    calculatePaidTotal() {
      return this.deal_sale_commissions.reduce(
        (total, commission) => total + parseFloat(commission.paid_amount),
        0
      );
    },
    remainingAmount() {
      return Math.round((this.calculateCalculatedAmount - this.calculatePaidTotal) * 100) / 100;
    },
    calculatedAmount: {
      get: function () {
        if (
          this.form.type !== "Flat" &&
          this.complete_deal_breakdown !== null
        ) {
          let percentage =
            !isNaN(this.form.percentage) && this.form.percentage != ""
              ? parseFloat(this.form.percentage)
              : 0;

          let amount = 0;

          switch (this.form.type) {
            case "Selling Price Percentage":
              amount = parseFloat(
                this.complete_deal_breakdown.deal_selling_price
              );
              break;

            case "Vehicle Profit Percentage":
              amount = parseFloat(this.complete_deal_breakdown.vehicle_profit);
              break;

            case "Deal Profit Percentage":
              amount = parseFloat(
                this.complete_deal_breakdown
                  .deal_profit_cost_exclude_sale_commission
              );
              break;

            case "Additional Income Percentage":
              amount = parseFloat(
                this.complete_deal_breakdown.additional_income_difference
              );
              break;

            case "Backend Income Percentage":
              amount = parseFloat(
                this.complete_deal_breakdown.backend_income_difference
              );
              break;

            default:
              break;
          }

          this.form.calculated_amount = amount * percentage * 0.01;
        }
      },
    },
  },
  methods: {
    resetForm() {
      this.form.role = "Rep";
      this.form.user = "";
      this.form.paid_date = moment(new Date()).format("MM/DD/YYYY");
      this.form.type = "Flat";
      this.form.percentage =
        this.form.calculated_amount =
        this.form.paid_amount =
          0;
      // Forget the commission that was being edited, so the next save adds a new one
      this.title = "Add Commission";
      this.deal_sale_commission_id = null;
      this.errors = [];
    },
    // -367.25 -> "-$367.25"
    money(value) {
      const amount = Number(value) || 0;
      const text = Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return `${amount < 0 ? "-" : ""}$${text}`;
    },
    // "Vehicle Profit Percentage" at 5.00 -> "5% of Vehicle Profit"
    rateText(commission) {
      if (commission.type === "Flat") return "Flat amount";
      return `${Number(commission.percentage) || 0}% of ${String(commission.type || "").replace(/ Percentage$/, "")}`;
    },
    paidStatus(commission) {
      const paid = Number(commission.paid_amount) || 0;
      const calculated = Number(commission.calculated_amount) || 0;
      if (paid <= 0) return { label: "Not Paid", color: "" };
      return paid >= calculated ? { label: "Paid", color: "is-green" } : { label: "Partly Paid", color: "is-amber" };
    },
    currentUser(user_id) {
      return this.$helpers.assigneeName(this.allUsers, user_id);
    },
    formatDate(date) {
      if (moment(date).isValid()) {
        return moment(date).format("MMM D, YYYY");
      } else {
        return "";
      }
    },
    async getDealCompleteBreakDown(deal_id) {
      const vm = this;
      await axios({
        method: "get",
        url:
          window.location.origin + "/api/business/deals/breakdown/" + deal_id,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.complete_deal_breakdown = data;
        })
        .catch(({ response }) => {
          this.complete_deal_breakdown = [];
        });
    },
    async recalculateCommissionCalculatedPrice() {
      const vm = this;

      const toast = new Toast(
        `Recalculating the Sales Commission's calculated amount ...`
      );
      toast.fire();

      await axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/deals/sale-commissions/recalculate/" +
          vm.$route.params.id,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          if (vm.$route.params.id && vm.$route.name == "deal-update") {
            vm.getDealSaleCommissions(vm.$route.params.id);
          }

          toast.success(data.success);
          toast.close();
        })
        .catch(({ response }) => {
          toast.fail(
            `Error in recalculating the Sales Commission's calculated amount.`
          );
          toast.close();
        });
    },
    async getDealSaleCommissions(deal_id) {
      this.commissions_loading = true;
      this.commissions_failed = false;
      await axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/deals/" +
          deal_id +
          "/common/sale-commissions",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.deal_sale_commissions = data;
        })
        .catch(({ response }) => {
          this.deal_sale_commissions = [];
          // 400 / 404 mean there is nothing to show; anything else is a real failure
          this.commissions_failed = !response || ![400, 404].includes(response.status);
        })
        .finally(() => {
          this.commissions_loading = false;
        });
    },
    async editDealSaleCommission(id) {
      const vm = this;
      let url = window.location.origin;
      url += `/api/business/deals/${vm.$route.params.id}/common/sale-commissions/show/`;
      url += id;

      await axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      })
        .then(({ data }) => {
          this.errors = [];
          for (const key in this.form) {
            if (this.form.hasOwnProperty(key) && data.hasOwnProperty(key)) {
              this.form[key] = data[key];
            }
          }

          this.deal_sale_commission_id = data.id;
          this.action = "update";
          this.title = "Update Commission";

          let paid_date = moment(data.paid_date);

          this.form.paid_date = paid_date.isValid()
            ? paid_date.format("MM/DD/YYYY")
            : moment(new Date()).format("MM/DD/YYYY");

          jQuery("#dealSaleCommissionModal").modal("show");
        })
        .catch(({ error }) => {
          let error_message = `Error in fetching sale commission.`;
          const toast = new Toast("");
          toast.fire();
          toast.fail(error_message);
          toast.close();
        });
    },
    async saveDealSaleCommission() {
      const vm = this;
      //create data
      let formData = new FormData();
      for (const key in this.form) {
        if (this.form.hasOwnProperty(key) && this.form[key] != null) {
          formData.append(key, this.form[key]);
        }
      }

      let request_url = window.location.origin;
      let update_request =
        !isNaN(this.deal_sale_commission_id) &&
        this.deal_sale_commission_id != null;

      //success message setting
      let success_message = update_request
        ? `Sale commission updated.`
        : `Sale commission added.`;

      //api setting
      request_url = update_request
        ? `${request_url}/api/business/deals/${this.$route.params.id}/common/sale-commissions/update/${this.deal_sale_commission_id}`
        : `${request_url}/api/business/deals/${this.$route.params.id}/common/sale-commissions/create`;

      //message during request
      let request_message = update_request
        ? `Updating sale commission details ...`
        : `Adding new sale commission details ...`;

      const toast = new Toast(request_message);
      toast.fire();

      await axios({
        method: "post",
        url: request_url,
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
        .then(({ data }) => {
          vm.resetForm();
          document.getElementById("dealSaleCommissionModalClose").click();
          toast.success(data.success);
          toast.close();

          if (vm.$route.params.id && vm.$route.name == "deal-update") {
            vm.getDealSaleCommissions(vm.$route.params.id);
          }
        })
        .catch(function (error) {
          let update_request =
            !isNaN(vm.deal_sale_commission_id) &&
            vm.deal_sale_commission_id != null;

          let error_message = update_request
            ? "There were errors while updating the sale commission details."
            : "There were some errors while adding sale commission details.";

          vm.$data.errors = error.response.data;

          toast.fail(error_message);
          toast.close();
        });

      await this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "deal",
        "sale_commission",
        "save"
      );
    },
    async deletionWarning(commission) {
      const confirmed = await this.$refs.confirmDialog.open({
        title: "Delete this commission?",
        message: `The commission of ${this.currentUser(commission.user)} (${this.money(commission.calculated_amount)}) will be removed from this deal.`,
      });
      if (confirmed) await this.deleteSaleCommission(commission.id);
    },
    async deleteSaleCommission(id) {
      const vm = this;
      let url = window.location.origin;
      url += `/api/business/deals/${vm.$route.params.id}/common/sale-commissions/delete/`;
      url += id;

      let message = "Deleting sale commission...";
      const toast = new Toast(message);
      toast.fire();

      await axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      })
        .then(({ data }) => {
          let success_message = `Sale commission has been deleted.`;
          toast.success(success_message);
          toast.close();

          if (vm.$route.params.id && vm.$route.name == "deal-update") {
            vm.getDealSaleCommissions(vm.$route.params.id);
          }
          //this.pagination(this.page);
        })
        .catch(({ error }) => {
          let error_message = `Error in deleting sale commission.`;
          toast.fail(error_message);
          toast.close();
        });

      await this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "deal",
        "sale_commission",
        "delete"
      );
    },
  },
  async created() {
    this.form.paid_date = moment(new Date()).format("MM/DD/YYYY");

    if (this.$route.params.id && this.$route.name == "deal-update") {
      await this.getDealSaleCommissions(this.$route.params.id);
      await this.getDealCompleteBreakDown(this.$route.params.id);
    }
  },
  async mounted() {
    const vm = this;
    jQuery("#dealSaleCommissionModal").on("hidden.bs.modal", function () {
      vm.resetForm();
    });

    if (this.$route.params.id && this.$route.name == "deal-update") {
      Event.listen("refresh_complete_break_down", (data) => {
        this.getDealCompleteBreakDown(this.$route.params.id);
      });
    }
  },
};
</script>
<style lang="scss">
#deal_sale_commission_paid_date .vdpComponent {
  width: 100%;
}
#deal_sale_commission_paid_date .vdpComponent input {
  display: block;
  width: 100%;
  height: calc(1.4em + 0.94rem + 3.7px);
  padding: 0.47rem 0.8rem;
  padding-right: 0.8rem;
  padding-left: 2.2em !important;
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.4;
  color: #475f7b;
  background-color: #ffffff;
  background-clip: padding-box;
  border: 1px solid #dfe3e7;
  border-radius: 0.267rem;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.small {
  width: 300px;
}

/* ---- Commission tab: same look as the vehicle's Expenses tab; where the table is too tight every commission is a card ---- */
.sc-page { padding: 12px 16px 24px; font-family: var(--zd-font-family); color: #0f172a;
  .sc-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; margin-bottom: 12px; }
  .sc-private { display: inline-flex; align-items: center; gap: 6px; margin: 0; padding: 6px 12px; border-radius: 8px; background: #fef2f2; font-family: inherit; font-size: 13.12px; font-weight: 500; line-height: 1.45; color: #b91c1c;
    i { flex: none; font-size: 16px; } }
  .sc-head-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-left: auto; }
  .sc-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--zd-btn-gap); height: var(--zd-btn-height); padding: 0 var(--zd-btn-padding-x); border: 1px solid var(--zd-btn-secondary-border); border-radius: var(--zd-btn-radius); background: var(--zd-btn-secondary-bg); font-family: inherit; font-size: var(--zd-btn-font-size); font-weight: var(--zd-btn-font-weight); line-height: 1; color: var(--zd-btn-secondary-color); white-space: nowrap; cursor: pointer;
    i { font-size: var(--zd-btn-icon-size); }
    &:hover:not(:disabled) { background: var(--zd-btn-secondary-hover-bg); }
    &:disabled { opacity: .55; cursor: not-allowed; } }
  .sc-btn--primary { background: var(--zd-btn-primary-bg); border-color: var(--zd-btn-primary-border); color: var(--zd-btn-primary-color);
    &:hover:not(:disabled) { background: var(--zd-btn-primary-hover-bg); border-color: var(--zd-btn-primary-hover-border); } }

  .sc-totals { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 12px; }
  .sc-total { padding: 14px 16px; border: 1px solid #e2e8f0; border-radius: 14px; background: #fff; box-shadow: 0 1px 2px rgba(15, 23, 42, .04);
    span { display: block; font-size: 13.12px; font-weight: 500; color: #475569; }
    strong { display: block; margin-top: 2px; font-size: 20px; font-weight: 700; line-height: 1.3; color: #0f172a; } }

  .sc-card { container: commissions / inline-size; border: 1px solid #e2e8f0; border-radius: 14px; background: #fff; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); overflow: hidden; }
  .sc-table { width: 100%; margin: 0; border-collapse: collapse; font-variant-numeric: tabular-nums;
    th { padding: 12px 16px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; font-size: 12.6px; font-weight: 700; letter-spacing: .02em; text-align: left; text-transform: uppercase; color: #0f172a; white-space: nowrap; }
    td { padding: 12px 16px; border-top: 1px solid #eef2f6; vertical-align: middle; font-size: 14.13px; color: #0f172a; }
    tbody tr:first-child td { border-top: 0; }
    tbody tr:hover { background: #f8fafc; }
    .is-num { text-align: right; white-space: nowrap; } }
  .sc-name { font-size: 14.63px; font-weight: 600; line-height: 1.4; }
  .sc-sub { font-size: 13.12px; line-height: 1.45; color: #64748b; }
  .sc-nowrap { white-space: nowrap; }
  .sc-strong { font-weight: 600; }
  .sc-pill { display: inline-flex; padding: 4px 11px; border-radius: 7px; background: #eef1f5; font-size: 13.62px; font-weight: 600; line-height: 1.2; color: #475569; white-space: nowrap;
    &.is-green { background: #e3f6e8; color: #1e8a43; }
    &.is-amber { background: #fef3c7; color: #92400e; } }
  .sc-actions { width: 1%; text-align: right; white-space: nowrap; }
  .sc-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; padding: 0; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; font-size: 17px; color: #0f172a; cursor: pointer;
    + .sc-icon-btn { margin-left: 6px; }
    &:hover { background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }
    &.is-danger:hover { background: #fef2f2; border-color: #fecaca; color: #dc2626; } }

  @container commissions (max-width: 820px) {
    .sc-table, tbody { display: block; }
    thead { display: none; }
    tbody tr { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 16px; padding: 14px 16px; border-top: 1px solid #e2e8f0;
      &:first-child { border-top: 0; } }
    tbody td { display: block; padding: 0 !important; border: 0 !important; text-align: left !important;
      &[data-label]::before { content: attr(data-label); display: block; margin-bottom: 2px; font-size: 12.12px; font-weight: 500; color: #64748b; } }
    .sc-user { grid-column: 1 / -1; grid-row: 1; padding-right: 84px !important; }
    .sc-actions { grid-column: 1 / -1; grid-row: 1; align-self: start; justify-self: end; width: auto; }
  }
  @media (max-width: 575.98px) {
    .sc-head-actions { width: 100%; }
    .sc-btn { flex: 1 1 auto; }
    .sc-totals { grid-template-columns: minmax(0, 1fr); gap: 8px; }
    .sc-total { display: flex; align-items: center; justify-content: space-between; padding: 10px 16px;
      strong { margin: 0; font-size: 16.15px; } }
  }
}

/* ---- Add Sale Commission popup: same look as the other redesigned popups ---- */
.zd-sc-modal .modal-dialog { max-width: 560px; }
.zd-sc-modal .modal-content { border: 0; border-radius: 16px; box-shadow: 0 20px 50px rgba(15, 23, 42, .22); font-family: var(--zd-font-family); overflow: hidden; }
.zd-sc-modal .modal-header { padding: 18px 24px; border-bottom: 1px solid #eef2f6; align-items: center; }
.zd-sc-modal .modal-title { font-size: 18px; font-weight: 700; color: #0f172a; margin: 0; }
.zd-sc-modal .modal-header .close { width: 34px; height: 34px; margin: 0; padding: 0; border-radius: 50%; background: #f1f5f9; opacity: 1; display: inline-flex; align-items: center; justify-content: center; font-size: 22px; line-height: 1; color: #475569; }
.zd-sc-modal .modal-header .close:hover { background: #e2e8f0; color: #0f172a; }
.zd-sc-modal .modal-body { padding: 20px 24px 6px; }
.zd-sc-modal .form-row { margin: 0 -8px; }
.zd-sc-modal .form-row > [class*="col-"] { padding: 0 8px; }
.zd-sc-modal .form-group { margin-bottom: 16px; }
.zd-sc-modal label { font-size: 13.12px; font-weight: 600; color: #334155; margin-bottom: 6px; text-transform: none; letter-spacing: 0; }
.zd-sc-modal .form-control, .zd-sc-modal .custom-select { height: 42px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 14px; font-size: 14.13px; color: #0f172a; background-color: #fff; box-shadow: none; }
.zd-sc-modal .custom-select { padding-right: 34px; }
.zd-sc-modal .form-control, .zd-sc-modal .custom-select { box-sizing: border-box; }
.zd-sc-modal .form-control::placeholder { color: #94a3b8; }
.zd-sc-modal .form-control:focus, .zd-sc-modal .custom-select:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, .14); outline: 0; }
.zd-sc-modal .is-invalid { border-color: #ef4444 !important; }
.zd-sc-modal #deal_sale_commission_paid_date .mx-datepicker { width: 100%; }
.zd-sc-modal #deal_sale_commission_paid_date .mx-input-wrapper { height: 42px; }
.zd-sc-modal #deal_sale_commission_paid_date .mx-input { height: 42px !important; box-sizing: border-box; padding: 0 40px 0 14px !important; border: 1px solid #cbd5e1 !important; border-radius: 10px !important; font-size: 14.13px; color: #0f172a; box-shadow: none !important; }
.zd-sc-modal #deal_sale_commission_paid_date .mx-input:focus { border-color: #2563eb !important; box-shadow: 0 0 0 3px rgba(37, 99, 235, .14) !important; }
.zd-sc-modal #deal_sale_commission_paid_date .mx-icon-calendar { right: 14px; }
.zd-sc-modal .zd-sc-money { position: relative; }
.zd-sc-modal .zd-sc-money > span { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #64748b; font-weight: 600; }
.zd-sc-modal .zd-sc-money .form-control { padding-left: 30px; }
.zd-sc-modal .modal-footer { padding: 14px 24px 20px; border-top: 1px solid #eef2f6; gap: 10px; justify-content: flex-end; }
.zd-sc-modal .zd-sc-close { height: 40px; padding: 0 22px; border-radius: 10px; border: 1px solid #dbe3ec; background: #fff; color: #334155; font-weight: 600; }
.zd-sc-modal .zd-sc-close:hover { background: #f1f5f9; }
.zd-sc-modal .zd-sc-save { height: 40px; padding: 0 26px; border-radius: 10px; border: 0; background: #2563eb; color: #fff; font-weight: 600; }
.zd-sc-modal .zd-sc-save:hover { background: #1d4ed8; }
@media (max-width: 575.98px) { .zd-sc-modal .form-row > [class*="col-"] { flex: 0 0 100%; max-width: 100%; } }
</style>