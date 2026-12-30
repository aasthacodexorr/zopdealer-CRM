<template>
  <div
    class="tab-pane"
    id="expenses-block-list"
    aria-labelledby="information-tab"
    role="tabpanel"
  >
    <!-- Expenses  form layout section start -->
    <section id="expenses" class="ex-page">
      <div class="ex-head">
        <h5 class="ex-private">
          <i class="bx bx-lock-alt"></i>
          Note : This information is visible only to the owner and
          managers. It is not shared with public nor with staff.
        </h5>
        <button
          type="button"
          class="btn btn-primary ex-btn ex-btn-primary"
          data-toggle="modal"
          data-target="#inventoryExpenseCost"
        >
          <i class="bx bx-list-plus"></i>
          Add Expense
        </button>
      </div>

      <!-- No expenses (or still loading / could not be loaded) -->
      <inventory-tab-empty
        v-if="!inventory_costs.length"
        :loading="costs_loading"
        :failed="costs_failed"
        icon="bx-receipt"
        title="No expenses yet"
        text="Use Add Expense to record repairs, parts and other costs for this vehicle."
        @retry="getInventoryExpensesData($route.params.id)"
      />
      <div class="ex-card ex-list" v-else>
        <table class="ex-table">
          <thead>
            <tr>
              <th scope="col">Expense</th>
              <th scope="col">Vendor</th>
              <th scope="col">Date</th>
              <th scope="col" class="is-num">Price</th>
              <th scope="col" class="is-num">Qty</th>
              <th scope="col" class="is-num">Discount</th>
              <th scope="col" class="is-num">Tax</th>
              <th scope="col" class="is-num">Total</th>
              <th scope="col">File</th>
              <th scope="col"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="cost in inventory_costs" :key="cost.id">
              <td class="ex-expense">
                <div class="ex-name">{{ cost.name || "—" }}</div>
                <div v-if="cost.description" class="ex-sub" :title="cost.description">{{ $helpers.truncate(cost.description, 50, "...") }}</div>
                <div v-if="cost.invoice" class="ex-sub">Invoice {{ cost.invoice }}</div>
                <div v-if="cost.payment_reference" class="ex-sub">Payment {{ cost.payment_reference }}</div>
              </td>
              <td data-label="Vendor">{{ cost.vendor_name || "—" }}</td>
              <td data-label="Date" class="ex-nowrap">{{ formatDate(cost.purchase_date) || "—" }}</td>
              <td data-label="Price" class="is-num">{{ money(cost.price) }}</td>
              <td data-label="Qty" class="is-num">{{ cost.quantity }}</td>
              <td data-label="Discount" class="is-num">{{ Number(cost.discount) ? money(cost.discount) : "—" }}</td>
              <td data-label="Tax" class="is-num">
                {{ money(cost.tax_amount_total) }}
                <div v-if="taxNames(cost)" class="ex-sub">{{ taxNames(cost) }}</div>
              </td>
              <td data-label="Total" class="is-num ex-total">{{ money(cost.sub_total) }}</td>
              <td data-label="File" class="ex-nowrap">
                <span v-if="showAttachment(cost.url)" class="ex-file">
                  <a :href="parseAttachmentUrl(cost.url)" class="ex-link" target="_blank" rel="noopener noreferrer">View File</a>
                  <button type="button" class="ex-file-remove" title="Delete File" @click.prevent="deleteAttachmentConfirmation(cost.url)"><i class="bx bx-x"></i></button>
                </span>
                <label v-else class="ex-link" :for="`inventory_expense_attachment_${cost.id}`">Upload File</label>
                <input
                  :id="`inventory_expense_attachment_${cost.id}`"
                  class="d-none"
                  type="file"
                  ref="attachment"
                  @change="saveExpenseAttachment($event, cost.id)"
                />
              </td>
              <td class="ex-actions">
                <button type="button" class="ex-icon-btn" title="Edit Expense" @click.prevent="editExpense(cost.id)"><i class="bx bx-edit-alt"></i></button>
                <button type="button" class="ex-icon-btn is-danger" title="Delete Expense" @click.prevent="deleteExpenseConfirmation(cost)"><i class="bx bx-trash-alt"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Totals -->
      <div class="ex-totals" v-if="showTotal">
        <!-- The ring shows only what adds up to the Total Amount; profit or loss is its own line -->
        <div class="ex-card ex-box">
          <h5 class="ex-title">Cost Breakdown</h5>
          <div class="ex-breakdown">
            <div class="ex-ring">
              <doughnut :chart-data="chartData" :options="chartOptions"></doughnut>
              <div class="ex-ring-center">
                <strong>{{ money(getTotal) }}</strong>
                <span>Total Amount</span>
              </div>
            </div>
            <ul class="ex-legend">
              <li v-for="part in costParts" :key="part.label">
                <i :style="{ background: part.color }"></i>
                <span>{{ part.label }}</span>
                <b>{{ part.percent }}</b>
              </li>
            </ul>
          </div>
          <div class="ex-profit">
            <div>
              <strong>{{ getProfitOrLoss > 0 ? "Profit" : "Loss" }}</strong>
              <span>Selling price {{ money(getSellingPrice) }} minus purchase and expenses, before tax</span>
            </div>
            <b :class="getProfitOrLoss > 0 ? 'is-profit' : 'is-loss'">{{ money(getProfitOrLoss) }}</b>
          </div>
        </div>

        <div class="ex-card ex-box">
          <h5 class="ex-title">Cost Summary</h5>
          <dl class="ex-sum">
            <div><dt>Vehicle Purchase Price</dt><dd>{{ money(vehiclePurchasePrice) }}</dd></div>
            <div><dt>Additional Expenses</dt><dd>{{ money(getTotalPrice) }}</dd></div>
            <div><dt>Discount</dt><dd>{{ money(-getTotalDiscount) }}</dd></div>
            <div class="is-line"><dt>Sub Total</dt><dd>{{ money(getTotalBeforTax) }}</dd></div>
            <div><dt>Total Tax</dt><dd>{{ money(getTotalTax) }}</dd></div>
            <div class="is-grand"><dt>Total Amount</dt><dd>{{ money(getTotal) }}</dd></div>
          </dl>
        </div>
      </div>
    </section>

    <!-- Modal -->
    <div
      class="modal fade ex-modal"
      id="inventoryExpenseCost"
      tabindex="-1"
      role="dialog"
      aria-labelledby="Cost Setting Modal"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ title }}
            </h5>
            <button
              type="button"
              id="inventoryExpenseCostClose"
              class="close"
              data-dismiss="modal"
              aria-label="Close"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body">
            <form>
              <small
                role="alert"
                class="alert alert-light-warning mb-0 fade show d-block"
              >
                For a credit or refund, enter a negative quantity.
              </small>
              <div class="form-row">
                <div class="form-group col-md-6">
                  <label for="expense_purchase_date">Date</label>
                  <fieldset
                    class="has-icon-left"
                    style="position: relative"
                    id="expense_purchase_date"
                  >
                    <date-picker
                      v-model="form.purchase_date"
                      :format="'MM/DD/YYYY'"
                      :value-type="'MM/DD/YYYY'"
                      :class="{
                        'is-invalid': errors.hasOwnProperty('purchase_date'),
                      }"
                      @change="delete errors.purchase_date"
                      :title="errors.purchase_date"
                      :clearable="false"
                    ></date-picker>
                  </fieldset>
                </div>
                <div class="form-group col-md-6">
                  <label for="vendors">Vendor</label>
                  <v-select
                    taggable
                    placeholder="Select Vendor"
                    label="company_name"
                    :reduce="(vendor) => vendor.company_name"
                    v-model="form.vendor_name"
                    clearable
                    :options="allVendors"
                  ></v-select>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group col-md-12">
                  <label for="costs">Search Expense</label>
                  <v-select
                    taggable
                    placeholder="Pick a saved expense to fill this form"
                    label="name"
                    :reduce="(cost) => cost.id"
                    v-model="selected_cost_name"
                    clearable
                    :options="cost_setting_listing"
                  ></v-select>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group col-md-12">
                  <label for="name">Name</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('name'),
                    }"
                    @keyup="delete errors.name"
                    :title="errors.name"
                    v-model="form.name"
                    id="name"
                    placeholder="Name"
                  />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group col-md-6">
                  <label for="invoice">Invoice Reference</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('invoice'),
                    }"
                    @keyup="delete errors.invoice"
                    :title="errors.invoice"
                    v-model="form.invoice"
                    id="invoice"
                    placeholder="Invoice Ref"
                  />
                </div>

                <div class="form-group col-md-6">
                  <label for="payment_reference">Payment Reference</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('payment_reference'),
                    }"
                    @keyup="delete errors.payment_reference"
                    :title="errors.payment_reference"
                    v-model="form.payment_reference"
                    id="payment_reference"
                    placeholder="Payment Ref"
                  />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group col-md-12">
                  <label for="description">Description</label>
                  <textarea
                    type="text"
                    class="form-control"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('description'),
                    }"
                    @keyup="delete errors.description"
                    :title="errors.description"
                    v-model="form.description"
                    id="description"
                    placeholder="Description"
                  ></textarea>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group col-md-4">
                  <label for="price">Price</label>
                  <input
                    type="text"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('price'),
                    }"
                    @keyup="delete errors.price"
                    :title="errors.price"
                    v-model="form.price"
                    placeholder="Price"
                    class="form-control"
                    id="price"
                  />
                </div>
                <div class="form-group col-md-4">
                  <label for="quantity">Quantity</label>
                  <input
                    :class="{
                      'is-invalid': errors.hasOwnProperty('quantity'),
                    }"
                    @keyup="delete errors.quantity"
                    :title="errors.quantity"
                    type="text"
                    v-model="form.quantity"
                    v-integer
                    placeholder="Quantity"
                    class="form-control"
                    id="quantity"
                    inputmode="numeric"
                  />
                </div>
                <div class="form-group col-md-4">
                  <label for="discount">Discount</label>
                  <input
                    type="text"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('discount'),
                    }"
                    @keyup="delete errors.discount"
                    :title="errors.discount"
                    class="form-control"
                    v-model="form.discount"
                    placeholder="Discount"
                    id="discount"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group col-md-4">
                  <label for="tax_type">Tax Type</label>
                  <select
                    class="custom-select form-control mr-1"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('tax_type'),
                    }"
                    @keyup="delete errors.tax_type"
                    :title="errors.tax_type"
                    v-model="form.tax_type"
                    placeholder="Tax Type"
                    id="tax_type"
                  >
                    <option value="" selected disabled>Tax Type</option>
                    <option
                      :value="tax.name"
                      v-for="tax in businessTaxSettings"
                      :key="tax.id"
                    >
                      {{ tax.name }}
                    </option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <!-- secondary tax : START -->
                <div class="form-group col-md-4">
                  <label for="tax_type_secondary">Second Tax Type</label>
                  <select
                    class="custom-select form-control mr-1"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('tax_type_secondary'),
                    }"
                    @keyup="delete errors.tax_type_secondary"
                    :title="errors.tax_type_secondary"
                    v-model="form.tax_type_secondary"
                    :disabled="!enableTaxEditing"
                    placeholder="Tax Type"
                    id="tax_type_secondary"
                  >
                    <option value="" selected>None</option>
                    <option
                      :value="tax.name"
                      v-for="tax in businessTaxSettings"
                      :key="tax.name"
                    >
                      {{ tax.name }}
                    </option>
                  </select>
                </div>
                <!-- secondary tax : END -->
                <div class="form-group col-md-4">
                  <label for="tax_amount_total">Tax Amount</label>
                  <input
                    type="text"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('tax_amount_total'),
                    }"
                    @keyup="delete errors.tax_amount_total"
                    :title="errors.tax_amount_total"
                    v-model="form.tax_amount_total"
                    placeholder="Tax Amount"
                    :readonly="enableTaxEditing"
                    class="form-control"
                    id="tax_amount_total"
                  />
                </div>
                <div class="form-group col-md-12 ex-form-total">
                  <label for="sub_total">Total (including tax)</label>
                  <input
                    readonly
                    type="text"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('sub_total'),
                    }"
                    @keyup="delete errors.sub_total"
                    :title="errors.sub_total"
                    class="form-control"
                    v-model="form.sub_total"
                    placeholder="Sub Total"
                    id="sub_total"
                  />
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              data-dismiss="modal"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-primary"
              @click.prevent="saveInventoryExpenseData"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
    <!-- Modal END -->
    <confirm-dialog ref="confirmDialog" />
    <!-- // Expenses  form layout section end -->
  </div>
</template>
<script>
import DatePicker from "../Common/DatePickerAdapter.vue";
import "vue-datepicker-next/index.css";
import vSelect from "vue-select";
import Toast from "../../library/Toast";
import { mapGetters, mapActions } from "vuex";
import Doughnut from "../Charts/Doughnut";
import InventoryTabEmpty from "./InventoryTabEmpty.vue";
import ConfirmDialog from "../Common/ConfirmDialog.vue";

export default {
  props: {
    purchase_detail: {
      required: false,
    },
    selling_price: {
      required: false,
    },
  },
  name: "InventoryManageExpense",
  components: {
    "v-select": vSelect,
    DatePicker,
    Doughnut,
    InventoryTabEmpty,
    ConfirmDialog,
  },
  data() {
    return {
      errors: [],
      title: "Add New Expense",
      action: "create",
      selected_cost_name: "",
      inventory_expense_id: null,
      load: true,
      cost_setting_listing: [],
      inventory_costs: [],
      costs_loading: false,
      costs_failed: false,
      form: {
        purchase_date: "",
        name: "",
        vendor_name: "",
        description: "",
        invoice: "",
        payment_reference: "",
        price: 0,
        quantity: 1,
        discount: 0,
        tax_type: "",
        tax_percentage: "",
        tax_amount: 0,
        sub_total: 0,
        tax_type_secondary: "",
        tax_percentage_secondary: 0,
        tax_amount_secondary: 0,
        tax_amount_total: 0,
      },
    };
  },
  watch: {
    selected_cost_name: function(newVal, oldVal) {
      if (newVal != oldVal) {
        if (!isNaN(newVal) && newVal != "null") {
          this.getCostSetting(newVal);
        }
      }
    },
    businessTaxSettings: function(newVal, oldVal) {
      if (this.load == true) {
        let selected_tax = this.businessTaxSettings.filter(
          (tax) => tax.default == "1",
        );

        console.log(selected_tax);
        if (selected_tax.length > 0) {
          this.form.tax_type = selected_tax[0].name;
          if (selected_tax.length > 1) {
            this.form.tax_type_secondary = selected_tax[1].name;
          }
        }
      }

      this.load = false;
    },
    calculateSubTotal: function(newVal, oldVal) {
      console.log("hello world");
    },
    "form.tax_type": function(newVal, oldVal) {
      //filter the tax name with corresponding tax rate
      let selected_tax = this.businessTaxSettings.filter(
        (tax) => tax.name == newVal,
      );

      //check for nan if it is a number than set the tax_percentage else set it as empty string
      if (selected_tax.length > 0) {
        if (isNaN(selected_tax[0].value)) {
          this.form.tax_percentage = "";
        } else {
          this.form.tax_percentage = selected_tax[0].value;
        }
      } else {
        this.form.tax_percentage = "";
      }
    },
    "form.tax_type_secondary": function(newVal, oldVal) {
      //filter the tax name with corresponding tax rate
      let selected_tax = this.businessTaxSettings.filter(
        (tax) => tax.name == newVal,
      );

      //check for nan if it is a number than set the tax_percentage else set it as empty string
      if (selected_tax.length > 0) {
        if (isNaN(selected_tax[0].value)) {
          this.form.tax_percentage_secondary = "";
        } else {
          this.form.tax_percentage_secondary = selected_tax[0].value;
        }
      } else {
        this.form.tax_percentage_secondary = "";
      }
    },
  },
  computed: {
    ...mapGetters("configuration", ["businessTaxSettings"]),
    ...mapGetters("vendor", ["allVendors"]),
    getSellingPrice() {
      return !isNaN(this.selling_price) && this.selling_price != ""
        ? parseFloat(this.selling_price)
        : 0;
    },
    getSubTotal() {
      let price = this.inventory_costs.reduce(
        (price, cost) =>
          price + parseFloat(cost.price) * parseInt(cost.quantity, 10),
        0,
      );
      let discount = this.inventory_costs.reduce(
        (discount, cost) => discount + parseFloat(cost.discount),
        0,
      );
      return price - discount;
    },
    getTotalPrice() {
      return this.inventory_costs
        .reduce(
          (price, cost) =>
            price + parseFloat(cost.price) * parseInt(cost.quantity),
          0,
        )
        .toFixed(2);
    },
    getVehiclePurchasePriceAfterDiscount() {
      let vehicle_price = this.purchase_detail.hasOwnProperty("price")
        ? parseFloat(this.purchase_detail.price)
        : 0;
      let discount = this.purchase_detail.hasOwnProperty("discount")
        ? parseFloat(this.purchase_detail.discount)
        : 0;
      return vehicle_price - discount;
    },
    getTotalTax() {
      let total_tax = this.inventory_costs.reduce(
        (tax, cost) => tax + parseFloat(cost.tax_amount_total),
        0,
      );
      let vehicle_tax = 0;
      if (this.purchase_detail.hasOwnProperty("tax_amount")) {
        vehicle_tax =
          !isNaN(this.purchase_detail.tax_amount_total) &&
          this.purchase_detail.tax_amount_total != ""
            ? parseFloat(this.purchase_detail.tax_amount_total)
            : 0;
      }

      total_tax += vehicle_tax;

      return total_tax.toFixed(2);
    },
    getTotalDiscount() {
      let total_discount = this.inventory_costs.reduce(
        (discount, cost) => discount + parseFloat(cost.discount),
        0,
      );
      let vehicle_discount = 0;
      if (this.purchase_detail.hasOwnProperty("discount")) {
        vehicle_discount =
          !isNaN(this.purchase_detail.discount) &&
          this.purchase_detail.discount != ""
            ? parseFloat(this.purchase_detail.discount)
            : 0;
      }

      total_discount += vehicle_discount;

      return total_discount.toFixed(2);
    },
    vehiclePurchasePrice() {
      return this.purchase_detail.hasOwnProperty("price")
        ? parseFloat(this.purchase_detail.price).toFixed(2)
        : 0;
    },
    getTotalBeforTax() {
      let total_price = parseFloat(this.getTotalPrice);
      total_price += parseFloat(this.vehiclePurchasePrice);
      total_price -= parseFloat(this.getTotalDiscount);
      return total_price.toFixed(2);
    },
    getTotal() {
      let total_price = parseFloat(this.getTotalPrice);
      total_price += parseFloat(this.vehiclePurchasePrice);
      total_price += parseFloat(this.getTotalTax);
      total_price -= parseFloat(this.getTotalDiscount);
      return total_price.toFixed(2);
    },
    showTotal() {
      return this.inventory_costs.length > 0 ? true : false;
    },
    calculateSubTotal: {
      get: function() {
        let price =
          !isNaN(this.form.price) && this.form.price != ""
            ? this.form.price
            : 0;
        this.form.price = price;
        price = parseFloat(price);

        let quantity =
          !isNaN(this.form.quantity) && this.form.quantity != ""
            ? parseInt(this.form.quantity)
            : 0;

        let discount =
          !isNaN(this.form.discount) && this.form.discount != ""
            ? this.form.discount
            : 0;
        this.form.discount = discount;
        discount = parseFloat(discount);

        let sub_total = price * quantity;
        sub_total -= discount;

        let tax =
          !isNaN(this.form.tax_percentage) && this.form.tax_percentage != ""
            ? sub_total * parseFloat(this.form.tax_percentage) * 0.01
            : parseFloat(this.form.tax_amount);

        let tax_secondary =
          !isNaN(this.form.tax_percentage_secondary) &&
          this.form.tax_percentage_secondary != ""
            ? sub_total * parseFloat(this.form.tax_percentage_secondary) * 0.01
            : parseFloat(0);

        tax = !isNaN(tax) ? tax : 0;
        this.form.tax_amount = this.$helpers.round(tax, 3);

        tax_secondary = !isNaN(tax_secondary) ? tax_secondary : 0;
        this.form.tax_amount_secondary = this.$helpers.round(tax_secondary, 3);

        tax += tax_secondary;

        if (this.form.tax_type == "Other") {
          this.form.tax_amount = 0;
          this.form.tax_amount_secondary = 0;

          tax =
            !isNaN(this.form.tax_amount_total) &&
            this.form.tax_amount_total != ""
              ? this.form.tax_amount_total
              : 0;

          this.form.tax_amount_total = tax;
        } else {
          this.form.tax_amount_total = this.$helpers.round(tax, 3);
        }

        tax = parseFloat(tax);
        sub_total += tax;

        this.form.sub_total = sub_total;
      },
    },
    enableTaxEditing: {
      // This means amount is valid number, enable readonly mode else not.
      get: function() {
        let flag =
          !isNaN(this.form.tax_percentage) && this.form.tax_percentage != ""
            ? true
            : false;
        if (!flag && !this.load) {
          this.form.tax_type_secondary = "";
        }
        return flag;
      },
    },
    getProfitOrLoss() {
      //Selling Price - Total Subtotal + Purchase Price Discount
      return (
        this.getSellingPrice -
        (this.getSubTotal + this.getVehiclePurchasePriceAfterDiscount)
      );
    },
    // The parts of the Total Amount, for the ring and the list beside it
    costParts() {
      const parts = [
        { label: "Purchase", amount: this.getVehiclePurchasePriceAfterDiscount, color: "#2563eb" },
        { label: "Expenses", amount: this.getSubTotal, color: "#d97706" },
        { label: "Tax", amount: parseFloat(this.getTotalTax), color: "#0d9488" },
      ];
      const total = parts.reduce((sum, part) => sum + Math.max(part.amount || 0, 0), 0);
      return parts.map((part) => {
        const share = total ? (Math.max(part.amount || 0, 0) / total) * 100 : 0;
        return { ...part, percent: `${share.toFixed(1)}%` };
      });
    },
    chartData() {
      return {
        labels: this.costParts.map((part) => part.label),
        datasets: [
          {
            // A credit (negative amount) has no slice
            data: this.costParts.map((part) => Math.max(part.amount || 0, 0)),
            backgroundColor: this.costParts.map((part) => part.color),
            borderColor: "#ffffff",
            borderWidth: 2,
          },
        ],
      };
    },
    chartOptions() {
      return {
        cutout: "74%",
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (item) => ` ${item.label}: ${this.money(this.costParts[item.dataIndex].amount)}` } },
        },
      };
    },
  },
  methods: {
    ...mapActions("configuration", ["getBusinessTaxSettings"]),
    ...mapActions("vendor", ["getAllVendors"]),
    // -367.25 -> "-$367.25"
    money(value) {
      const amount = Number(value) || 0;
      const text = Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return `${amount < 0 ? "-" : ""}$${text}`;
    },
    // "HST 13%" or "GST 5% + PST 7%"
    taxNames(cost) {
      return [
        [cost.tax_type, cost.tax_percentage],
        [cost.tax_type_secondary, cost.tax_percentage_secondary],
      ]
        .filter(([name]) => name)
        .map(([name, rate]) => (Number(rate) ? `${name} ${Number(rate)}%` : name))
        .join(" + ");
    },
    parseAttachmentUrl(url) {
      return this.$helpers.parseAbsoluteOrRelativeUrl(window.global.cdn, url);
    },
    showAttachment(url) {
      try {
        return url.length > 0 ? true : false;
      } catch (error) {
        return false;
      }
    },
    formatDate(date) {
      if (moment(date).isValid()) {
        return moment(date).format("MMM D, YYYY");
      } else {
        return "";
      }
    },
    resetForm() {
      this.form.name = "";
      this.form.vendor_name = "";
      this.form.invoice = "";
      this.form.payment_reference = "";
      this.form.description = "";
      this.inventory_expense_id = null;
      this.form.purchase_date = moment(new Date()).format("MM/DD/YYYY");
      this.form.price = 0;
      this.form.quantity = 1;
      this.form.discount = 0;
      this.form.tax_type = "";
      this.form.tax_percentage = "";

      this.form.tax_type_secondary = "";
      this.form.tax_amount_secondary = 0;
      this.form.tax_percentage_secondary = 0;
      this.form.tax_amount_secondary = 0;

      this.form.tax_amount = 0;
      this.form.sub_total = 0;
      this.action = "create";
      this.title = "Add New Expense";
      this.errors = [];
      this.selected_cost_name = "";

      let selected_tax = this.businessTaxSettings.filter(
        (tax) => tax.default == "1",
      );

      console.log(selected_tax);
      if (selected_tax.length > 0) {
        this.form.tax_type = selected_tax[0].name;
        if (selected_tax.length > 1) {
          this.form.tax_type_secondary = selected_tax[1].name;
        }
      }

      if (selected_tax.length > 0) {
        if (isNaN(selected_tax[0].value)) {
          this.form.tax_percentage = "";
        } else {
          this.form.tax_percentage = selected_tax[0].value;
        }

        if (selected_tax.length > 1) {
          if (isNaN(selected_tax[1].value)) {
            this.form.tax_percentage_secondary = 0;
          } else {
            this.form.tax_percentage_secondary = selected_tax[1].value;
          }
        } else {
          this.form.tax_percentage_secondary = 0;
        }
      } else {
        this.form.tax_percentage = "";
      }
    },
    async saveInventoryExpenseData() {
      //save or update the purchase data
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
        !isNaN(this.inventory_expense_id) && this.inventory_expense_id != null;

      //success message setting
      let success_message = update_request
        ? `Inventory expense updated.`
        : `Inventory expense added.`;

      //api setting
      request_url = update_request
        ? `${request_url}/api/business/inventory/${this.$route.params.id}/costs/update/${this.inventory_expense_id}`
        : `${request_url}/api/business/inventory/${this.$route.params.id}/costs`;

      //message during request
      let request_message = update_request
        ? `Updating inventory expense details ...`
        : `Adding new inventory expense details ...`;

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
          document.getElementById("inventoryExpenseCostClose").click();
          toast.success(data.success);
          toast.close();

          if (vm.$route.params.id && vm.$route.name == "inventory-update") {
            vm.getInventoryExpensesData(vm.$route.params.id);
          }
        })
        .catch(function(error) {
          let update_request =
            !isNaN(vm.inventory_expense_id) && vm.inventory_expense_id != null;

          let error_message = update_request
            ? "There were errors while updating the inventory purchase details."
            : "There were some errors while adding inventory purchase details.";

          vm.$data.errors = error.response.data;

          toast.fail(error_message);
          toast.close();
        });

      await this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "inventory",
        "expense",
        "save",
      );
    },
    async getInventoryExpensesData(inventory_id) {
      const vm = this;
      this.costs_loading = true;
      this.costs_failed = false;
      await axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/inventory/" +
          inventory_id +
          "/costs",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          //this.form = data;
          this.inventory_costs = data;
        })
        .catch(({ response }) => {
          this.inventory_costs = [];
          // The server answers 400 when the vehicle has no expenses; anything else is a real failure
          this.costs_failed = !response || response.status !== 400;
          console.log(response);
        })
        .finally(() => {
          this.costs_loading = false;
        });
    },
    async deleteExpenseConfirmation(cost) {
      const confirmed = await this.$refs.confirmDialog.open({
        title: "Delete this expense?",
        message: `${cost.name || "This expense"} (${this.money(cost.sub_total)}) will be removed from this vehicle.`,
      });
      if (confirmed) await this.deleteExpense(cost.id);
    },
    async deleteExpense(id) {
      const vm = this;
      let url = window.location.origin;
      url += `/api/business/inventory/${vm.$route.params.id}/costs/delete/`;
      url += id;

      let message = "Deleting expense...";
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
          let success_message = `Inventory expense has been deleted.`;
          toast.success(success_message);
          toast.close();

          if (vm.$route.params.id && vm.$route.name == "inventory-update") {
            vm.getInventoryExpensesData(vm.$route.params.id);
          }
          //this.pagination(this.page);
        })
        .catch(({ error }) => {
          let error_message = `Error in deleting inventory expense.`;
          toast.fail(error_message);
          toast.close();
        });

      await this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "inventory",
        "expense",
        "delete",
      );
    },
    editExpense(id) {
      const vm = this;
      let url = window.location.origin;
      url += `/api/business/inventory/${vm.$route.params.id}/costs/show/`;
      url += id;

      axios({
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

          this.inventory_expense_id = data.id;
          this.action = "update";
          this.title = "Update Expense";

          let purchase_date = moment(data.purchase_date);

          this.form.purchase_date = purchase_date.isValid()
            ? purchase_date.format("MM/DD/YYYY")
            : moment(new Date()).format("MM/DD/YYYY");

          jQuery("#inventoryExpenseCost").modal("show");
        })
        .catch(({ error }) => {
          let error_message = `Error in fetching inventory expense.`;
          const toast = new Toast("");
          toast.fire();
          toast.fail(error_message);
          toast.close();
        });
    },
    costSettingListing() {
      let request_url =
        window.location.origin +
        "/api/business/setting/costs?column=name&order=ASC&paginate=false";
      axios({
        method: "get",
        url: request_url,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.cost_setting_listing = data.cost_setting_listing;
        })
        .catch(() => {
          console.log("Some error in fetching the cost settings");
        });
    },
    getCostSetting(id) {
      const vm = this;
      axios({
        method: "get",
        url: window.location.origin + "/api/business/setting/costs/show/" + id,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.errors = [];
          for (const key in this.form) {
            if (this.form.hasOwnProperty(key) && data.hasOwnProperty(key)) {
              this.form[key] = data[key];
            }
          }
        })
        .catch(({ response }) => {
          let error = "There were some errors in retrieving the cost setting";
          console.log(error);
        });
    },
    async saveExpenseAttachment(event, id) {
      const vm = this;
      let attachment = event.target.files[0];

      let formData = new FormData();
      formData.append("module", "INVENTORY");
      formData.append("sub_module", "EXPENSE");
      formData.append("entity_id", id);

      formData.append("attachment", attachment, attachment.name);

      let title = "Saving the attachment..";
      const toast = new Toast(title);
      toast.fire();

      await axios({
        method: "post",
        url: `${window.location.origin}/api/business/attachments/create`,
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
        .then((response) => {
          title = "Attachment has been saved.";
          toast.success(title);
          toast.close();

          if (vm.$route.params.id && vm.$route.name == "inventory-update") {
            vm.getInventoryExpensesData(vm.$route.params.id);
          }
        })
        .catch(function({ response }) {
          // handle error
          let errors = response.data;

          let error_string = ``;

          for (const error_key in errors) {
            error_string += ` ${errors[error_key]}`;
          }
          toast.fail(error_string);
          toast.close();
        });
    },
    async deleteExpenseAttachment(url) {
      const vm = this;

      let formData = new FormData();
      formData.append("url", url);

      let title = "Deleting the attachment..";
      const toast = new Toast(title);
      toast.fire();

      await axios({
        method: "post",
        url: `${window.location.origin}/api/business/attachments/delete`,
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
        .then((response) => {
          title = "Attachment has been deleted.";
          toast.success(title);
          toast.close();

          if (vm.$route.params.id && vm.$route.name == "inventory-update") {
            vm.getInventoryExpensesData(vm.$route.params.id);
          }
        })
        .catch(function({ response }) {
          let errors = response.data;
          let error_string = ``;
          for (const error_key in errors) {
            error_string += ` ${errors[error_key]}`;
          }
          toast.fail(error_string);
          toast.close();
        });
    },
    async deleteAttachmentConfirmation(url) {
      const confirmed = await this.$refs.confirmDialog.open({
        title: "Delete this file?",
        message: "The file will be removed from this expense.",
      });
      if (confirmed) await this.deleteExpenseAttachment(url);
    },
  },
  created() {
    this.form.purchase_date = moment(new Date()).format("MM/DD/YYYY");
    this.getBusinessTaxSettings();
    this.getAllVendors();
    this.costSettingListing();
    if (this.$route.params.id && this.$route.name == "inventory-update") {
      this.getInventoryExpensesData(this.$route.params.id);
    }
  },
  mounted() {
    const vm = this;
    jQuery("#inventoryExpenseCost").on("hidden.bs.modal", function() {
      vm.resetForm();
    });
  },
};
</script>
<style lang="scss">
#expense_purchase_date .vdpComponent {
  width: 100%;
}
#expense_purchase_date .vdpComponent input {
  display: block;
  width: 100%;
  height: calc(1.4em + 0.94rem + 3.7px);
  padding: 0.47rem 0.8rem;
  padding-right: 0.8rem;
  padding-left: 2.2em !important;
  font-size: 1.0725rem;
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
</style>
<style lang="scss">
/* ==========================================================================
   Inventory — Expenses tab redesign (look only).
   ========================================================================== */
#expenses-block-list {
  .ex-page {
    padding: 8px 20px 96px;
    color: #0f172a;
  }
  .ex-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 14px;
  }
  .ex-private {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    padding: 6px 12px;
    border-radius: 999px;
    background: #fef2f2;
    color: #b91c1c;
    font-size: 13.12px;
    font-weight: 500;
    i { font-size: 16.15px; }
  }
  .ex-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 38px;
    padding: 0 16px;
    border-radius: 8px;
    font-size: 14.13px;
    font-weight: 500;
    box-shadow: none !important;
    i { position: static; top: 0; font-size: 19.18px; }
  }
  .ex-btn-primary {
    background: #2563eb !important;
    border-color: #2563eb !important;
    &:hover { background: #1d4ed8 !important; }
  }

  /* Same table look as the Deals tab; where it is too narrow for the table every expense is a small card */
  .ex-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); overflow: hidden; }
  .ex-list { container: expenses / inline-size; }
  .ex-table { width: 100%; margin: 0; border-collapse: collapse; font-variant-numeric: tabular-nums;
    th { padding: 12px 10px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; font-size: 12.6px; font-weight: 700; letter-spacing: .02em; text-transform: uppercase; color: #0f172a; white-space: nowrap; }
    td { padding: 12px 10px; border-top: 1px solid #eef2f6; vertical-align: middle; font-size: 14.13px; color: #0f172a; }
    th:first-child, td:first-child { padding-left: 16px; }
    th:last-child, td:last-child { padding-right: 16px; }
    tbody tr:first-child td { border-top: 0; }
    tbody tr:hover { background: #f8fafc; }
    .is-num { text-align: right; white-space: nowrap; } }
  .ex-nowrap { white-space: nowrap; }
  .ex-name { font-size: 14.63px; font-weight: 600; line-height: 1.4; color: #0f172a; }
  .ex-sub { font-size: 13.12px; line-height: 1.45; color: #64748b; }
  .ex-total { font-weight: 600; }
  .ex-link { margin: 0; font-size: 13.62px; font-weight: 600; letter-spacing: 0; text-transform: none; color: #1d4ed8; cursor: pointer;
    &:hover { text-decoration: underline; } }
  .ex-file { display: inline-flex; align-items: center; gap: 2px; }
  .ex-file-remove { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; padding: 0; border: 0; border-radius: 6px; background: transparent; font-size: 18px; color: #64748b;
    &:hover { background: #fef2f2; color: #dc2626; } }
  .ex-actions { width: 1%; white-space: nowrap; text-align: right; }
  .ex-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; padding: 0; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; font-size: 17px; color: #0f172a; cursor: pointer;
    + .ex-icon-btn { margin-left: 6px; }
    &:hover { background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }
    &.is-danger:hover { background: #fef2f2; border-color: #fecaca; color: #dc2626; } }

  .ex-totals { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 16px; }
  .ex-box { display: flex; flex-direction: column; padding: 16px; }
  .ex-title { margin: 0 0 14px; font-size: 15.64px; font-weight: 600; color: #0f172a; }
  .ex-breakdown { display: flex; flex: 1; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px 36px; }
  .ex-ring { position: relative; flex: none; width: 180px; height: 180px; }
  .ex-ring-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none;
    strong { font-size: 17.66px; font-weight: 700; line-height: 1.3; color: #0f172a; }
    span { font-size: 12.6px; color: #64748b; } }
  .ex-legend { flex: 1 1 180px; max-width: 260px; margin: 0; padding: 0; list-style: none;
    li { display: flex; align-items: center; gap: 10px; padding: 8px 0; font-size: 14.13px; color: #0f172a; }
    li + li { border-top: 1px solid #eef2f6; }
    i { flex: none; width: 10px; height: 10px; border-radius: 3px; }
    b { margin-left: auto; font-weight: 600; } }
  .ex-profit { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 14px; padding-top: 12px; border-top: 1px solid #e2e8f0;
    strong { display: block; font-size: 14.63px; font-weight: 600; color: #0f172a; }
    span { font-size: 13.12px; color: #64748b; }
    b { font-size: 16.15px; font-weight: 700; white-space: nowrap; }
    .is-profit { color: #1e8a43; }
    .is-loss { color: #c23434; } }
  .ex-sum { margin: 0; font-variant-numeric: tabular-nums;
    > div { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding: 8px 0; }
    dt { font-size: 14.13px; font-weight: 500; color: #0f172a; }
    dd { margin: 0; font-size: 14.63px; font-weight: 600; color: #0f172a; white-space: nowrap; }
    .is-line { margin-top: 4px; padding-top: 12px; border-top: 1px solid #e2e8f0; }
    .is-grand { margin-top: 8px; padding: 12px 14px; border-radius: 10px; background: #eff6ff;
      dt { font-weight: 600; }
      dd { font-size: 18.67px; font-weight: 700; color: #1d4ed8; } } }

  @container expenses (max-width: 980px) {
    .ex-table, tbody { display: block; }
    thead { display: none; }
    tbody tr { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px 16px; padding: 14px 16px; border-top: 1px solid #e2e8f0;
      &:first-child { border-top: 0; } }
    tbody td { display: block; width: auto; padding: 0 !important; border: 0 !important; text-align: left !important;
      &[data-label]::before { content: attr(data-label); display: block; margin-bottom: 2px; font-size: 12.12px; font-weight: 500; color: #64748b; } }
    .ex-expense { grid-column: 1 / 4; }
    .ex-actions { grid-column: 4; grid-row: 1; width: auto; text-align: right !important; }
  }
  @container expenses (max-width: 600px) {
    tbody tr { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ex-expense { grid-column: 1 / -1; grid-row: 1; padding-right: 84px !important; }
    .ex-actions { grid-column: 1 / -1; align-self: start; justify-self: end; }
  }
  @media (max-width: 991px) {
    .ex-totals { grid-template-columns: minmax(0, 1fr); }
  }

  /* ---------- Add / Edit expense modal ---------- */
  .ex-modal {
    .modal-dialog { max-width: 620px; }
    .modal-content {
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.18);
      overflow: hidden;
    }
    .modal-header {
      align-items: center;
      padding: 16px 22px;
      border-bottom: 1px solid #e2e8f0;
      background: #ffffff;
    }
    .modal-title {
      font-size: 19.18px;
      font-weight: 600;
      color: #0f172a;
    }
    .close {
      margin: 0;
      padding: 0;
      width: 34px;
      height: 34px;
      border-radius: 8px;
      opacity: 1;
      color: #64748b;
      text-shadow: none;
      box-shadow: none;
      transform: none;
      background: transparent;
      &:hover { background: #f1f5f9; color: #0f172a; }
    }
    .modal-body { padding: 18px 22px 6px; }
    .alert-light-warning {
      margin-bottom: 14px !important;
      padding: 8px 12px;
      border: 1px solid #bfdbfe !important;
      border-radius: 8px;
      background: #eff6ff !important;
      font-size: 13.12px;
      color: #0f172a !important;
    }
    label {
      font-size: 14.12px;
      font-weight: 600;
      color: #0f172a;
      text-transform: none;
      letter-spacing: 0;
      margin-bottom: 6px;
    }
    .form-control,
    .custom-select {
      height: 38px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 14.13px;
      color: #0f172a;
      box-shadow: none;
      &:focus {
        border-color: #2563eb;
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
      }
    }
    #expense_purchase_date .mx-datepicker { width: 100%; }
    #expense_purchase_date .mx-input { height: 38px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14.13px; color: #0f172a; box-shadow: none; }
    .form-control::placeholder { color: #94a3b8; }
    textarea.form-control { height: auto; min-height: 64px; }
    .form-group { margin-bottom: 14px; }
    #sub_total {
      font-weight: 600;
      color: #1d4ed8;
      background: #eff6ff !important;
      border-color: #bfdbfe;
    }
    .v-select .vs__dropdown-toggle {
      min-height: 38px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
    }
    .modal-footer {
      padding: 14px 22px;
      border-top: 1px solid #e2e8f0;
      gap: 8px;
      .btn {
        height: 38px;
        padding: 0 18px;
        border-radius: 8px;
        font-weight: 500;
        box-shadow: none !important;
        margin: 0;
      }
      .btn-secondary {
        background: #ffffff !important;
        border: 1px solid #e2e8f0 !important;
        color: #334155 !important;
      }
      .btn-primary {
        background: #2563eb !important;
        border-color: #2563eb !important;
      }
    }
  }
  #expense_purchase_date .vdpComponent input {
    height: 38px;
    border-color: #e2e8f0;
    border-radius: 8px;
    font-size: 14.13px;
  }
}
</style>

