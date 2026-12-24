<template>
  <div
    class="tab-pane"
    id="customer-insurance-panel"
    aria-labelledby="Customer Insurance"
    role="tabpanel"
  >
    <section id="customer-insurance">
      <div class="row match-height">
        <div class="col-12 col-xs-12">
          <div class="card">
            <div class="card-content">
              <div class="card-body pb-1 mx-25">
                <h4 class="card-title col-12">
                  Customer Insurance
                </h4>
                <!-- insurance_company_name : START -->
                <div class="m-width-s">
                  <div class="card-header border-line-bottom-title">
                    <h5 class="card-title"><span class="ca-ico ca-ico--blue"><i class="bx bx-shield"></i></span><span>Policy Details</span></h5>
                  </div>
                  <div class="row">
                    <h5 class="col-12 ca-note">
                      Note : This is displayed on paperwork.
                    </h5>
                    <div class="col-xs-12 col-md-4">
                      <div class="form-group">
                        <label for="insurance_company_name"
                          >Insurance Company</label
                        >
                        <fieldset
                          class="has-icon-left"
                          style="position:relative;"
                        >
                          <input
                            id="insurance_company_name"
                            type="text"
                            placeholder="Insurance Company"
                            v-model="form.company_name"
                            class="form-control"
                            :class="{
                              'is-invalid': errors.hasOwnProperty(
                                'company_name'
                              ),
                            }"
                            @keyup="delete errors.company_name"
                            :title="errors.company_name"
                          />
                          <div class="form-control-position">
                            <i class="bx bxs-factory font-medium-3"></i>
                          </div>
                        </fieldset>
                        <small
                          id="insurance_company_name-error"
                          class="form-text invalid-feedback"
                          >{{ errors.company_name }}</small
                        >
                      </div>
                    </div>
                    <!-- insurance_company_name : END -->

                    <!-- insurance_agent_name : START -->
                    <div class="col-xs-12 col-md-4">
                      <div class="form-group">
                        <label for="insurance_agent_name"
                          >Insurance Agent</label
                        >
                        <fieldset
                          class="has-icon-left"
                          style="position:relative;"
                        >
                          <input
                            id="insurance_agent_name"
                            type="text"
                            placeholder="Insurance Agent"
                            v-model="form.agent_name"
                            class="form-control"
                            :class="{
                              'is-invalid': errors.hasOwnProperty('agent_name'),
                            }"
                            @keyup="delete errors.agent_name"
                            :title="errors.agent_name"
                          />
                          <div class="form-control-position">
                            <i class="bx bxs-factory font-medium-3"></i>
                          </div>
                        </fieldset>
                        <small
                          id="insurance_agent_name-error"
                          class="form-text invalid-feedback"
                          >{{ errors.agent_name }}</small
                        >
                      </div>
                    </div>
                    <!-- insurance_agent_name : END -->
                    <div class="w-100"></div>

                    <!-- insurance_policy_number : START -->
                    <div class="col-xs-12 col-md-4">
                      <div class="form-group">
                        <label for="insurance_policy_number"
                          >Policy Number</label
                        >
                        <fieldset
                          class="has-icon-left"
                          style="position:relative;"
                        >
                          <input
                            id="insurance_policy_number"
                            type="text"
                            placeholder="Policy Number"
                            v-model="form.policy_number"
                            class="form-control"
                            :class="{
                              'is-invalid': errors.hasOwnProperty(
                                'policy_number'
                              ),
                            }"
                            @keyup="delete errors.policy_number"
                            :title="errors.policy_number"
                          />
                          <div class="form-control-position">
                            <i class="bx bxs-factory font-medium-3"></i>
                          </div>
                        </fieldset>
                        <small
                          id="insurance_policy_number-error"
                          class="form-text invalid-feedback"
                          >{{ errors.policy_number }}</small
                        >
                      </div>
                    </div>
                    <!-- insurance_policy_number : END -->

                    <!-- policy expiry date : START -->
                    <div class="col-md-4 col-xs-12">
                      <div class="form-group">
                        <label for="policy_expiry_date"
                          >Policy Expiry Date</label
                        >
                        <fieldset
                          class="has-icon-left"
                          style="position:relative;"
                        >
                          <date-picker
                            placeholder="Policy Expiry Date"
                            v-model="form.policy_expiry_date"
                            :format="'MM/DD/YYYY'"
                            :value-type="'MM/DD/YYYY'"
                            id="policy_expiry_date"
                            :class="{
                              'is-invalid': errors.hasOwnProperty(
                                'policy_expiry_date'
                              ),
                            }"
                            @change="delete errors.policy_expiry_date"
                            :title="errors.policy_expiry_date"
                          >
                          </date-picker>
                        </fieldset>
                        <small
                          id="policy_expiry_date-error"
                          class="form-text invalid-feedback"
                          >{{ errors.policy_expiry_date }}</small
                        >
                      </div>
                    </div>
                    <!-- policy expiry date : END -->
                    <div class="w-100"></div>

                    <!-- policy_phone : START -->
                    <div class="col-xs-12 col-md-4">
                      <div class="form-group">
                        <label for="policy_phone">Phone</label>
                        <fieldset class="" style="position:relative;">
                          <input
                            id="policy_phone"
                            type="tel"
                            placeholder="Phone"
                            v-model="form.phone"
                            class="form-control"
                            :class="{
                              'is-invalid': errors.hasOwnProperty('phone'),
                            }"
                            @keyup="delete errors.phone"
                            :title="errors.phone"
                          />
                          <!-- <div class="form-control-position">
                                  <i class="bx font-medium-3"></i>
                                </div> -->
                        </fieldset>
                        <small
                          id="policy_phone-error"
                          class="form-text invalid-feedback"
                          >{{ errors.phone }}</small
                        >
                      </div>
                    </div>
                    <!-- policy_phone : END -->

                    <!-- policy_phone_ext : START -->
                    <div class="col-xs-12 col-md-4">
                      <div class="form-group">
                        <label for="policy_phone_ext">Phone Ext</label>
                        <fieldset class="" style="position:relative;">
                          <input
                            id="policy_phone_ext"
                            type="tel"
                            placeholder="Phone Ext"
                            v-model="form.phone_ext"
                            class="form-control"
                            :class="{
                              'is-invalid': errors.hasOwnProperty('phone_ext'),
                            }"
                            @keyup="delete errors.phone_ext"
                            :title="errors.phone_ext"
                          />
                          <!-- <div class="form-control-position">
                                  <i class="bx font-medium-3"></i>
                                </div> -->
                        </fieldset>
                        <small
                          id="policy_phone_ext-error"
                          class="form-text invalid-feedback"
                          >{{ errors.phone_ext }}</small
                        >
                      </div>
                    </div>
                    <!-- policy_phone_ext : END -->
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
<script>
import Toast from "../../../library/Toast";
import DatePicker from "../../Common/DatePickerAdapter.vue";
import "vue-datepicker-next/index.css";
import Inputmask from "inputmask";

export default {
  name: "CustomerInsurance",
  components: {
    DatePicker,
    Inputmask,
  },
  data() {
    return {
      errors: [],
      customer_insurance_id: null,
      form: {
        company_name: "",
        agent_name: "",
        policy_number: "",
        policy_expiry_date: "",
        phone: "",
        phone_ext: "",
      },
    };
  },
  computed: {
    updateView() {
      return this.$route.params.id && this.$route.name == "customer-update";
    },
  },
  methods: {
    getCustomerInsuranceDetails(customer_id) {
      const vm = this;
      axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/customers/" +
          customer_id +
          "/insurance",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          //this.form = data;

          for (const key in this.form) {
            if (this.form.hasOwnProperty(key) && data.hasOwnProperty(key)) {
              this.form[key] = data[key];
            }
          }

          let policy_expiry_date = moment(data.policy_expiry_date);

          this.form.policy_expiry_date = policy_expiry_date.isValid()
            ? policy_expiry_date.format("MM/DD/YYYY")
            : "";

          this.customer_insurance_id = data["id"];
        })
        .catch(({ response }) => {
          console.log(response);
        });
    },
    save() {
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
        !isNaN(this.customer_insurance_id) &&
        this.customer_insurance_id != null;

      //success message setting
      let success_message = update_request
        ? `Customer insurance details updated.`
        : `Customer insurance details added.`;

      //api setting
      request_url = update_request
        ? `${request_url}/api/business/customers/${this.$route.params.id}/insurance/update/${this.customer_insurance_id}`
        : `${request_url}/api/business/customers/${this.$route.params.id}/insurance`;

      //message during request
      let request_message = update_request
        ? `Updating customer insurance details ...`
        : `Adding new customer insurance details ...`;

      const toast = new Toast(request_message);
      toast.fire();

      axios({
        method: "post",
        url: request_url,
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
          // 'X-Requested-With' : 'XMLHttpRequest',
        },
      })
        .then(({ data }) => {
          toast.success(data.success);
          toast.close();
          vm.getCustomerInsuranceDetails(vm.$route.params.id);

          setTimeout(function() {
            Event.fire("save_customer_insurance_complete", data);
          }, 2000);
        })
        .catch(function(error) {
          let update_request =
            !isNaN(vm.customer_insurance_id) &&
            vm.customer_insurance_id != null;

          let error_message = update_request
            ? "There were errors while updating the customer insurance details."
            : "There were some errors while adding customer insurance details.";

          vm.$data.errors = error.response.data;

          toast.fail(error_message);
          toast.close();

          setTimeout(function() {
            Event.fire("save_customer_insurance_complete", null);
          }, 2000);
        });
    },
  },
  created() {
    const vm = this;
    if (vm.updateView) {
      vm.getCustomerInsuranceDetails(this.$route.params.id);
    }
  },
  mounted() {
    const vm = this;

    Event.listen("save_customer_insurance", (data) => {
      vm.save();
    });

    window.addEventListener("load", () => {
      document.getElementById(
        "policy_expiry_date"
      ).firstElementChild.placeholder = "Policy Expiry Date";
    });

    Inputmask({
      mask: "(999) 999-9999",
      autoUnmask: true,
      onBeforePaste: function(pastedValue, opts) {
        pastedValue = pastedValue.toLowerCase();
        return pastedValue.replace(/\D/g, "");
      },
    }).mask(document.getElementById("policy_phone"));
  },
  beforeUnmount() {
    Event.vue.$off("save_customer_insurance_complete", null);
  },
};
</script>

<style lang="scss">
/* Insurance tab: same card look as the Details tab / Create Lead (presentation only) */
#customer-insurance-panel {
  min-height: calc(100vh - 230px);
  --ca-border: #e6eaf0;
  --ca-primary: #5a8dee;
  padding: 12px 16px 90px;
  background: #f5f7fb;
  font-family: var(--zd-font-family);
  font-size: 14.13px;

  .row.match-height { margin: 0; > [class*="col-"] { padding: 0; } }
  .card { background: transparent; border: 0; box-shadow: none; margin: 0; }
  .card-body { padding: 0 !important; margin: 0 !important; }
  h4.card-title {
    margin: 0 0 12px; padding: 0; font-size: 17.16px; font-weight: 700; color: #0f172a; letter-spacing: -0.01em; text-transform: none;
  }
  .m-width-s {
    max-width: none; margin: 0 0 12px; padding: 0 0 6px;
    background: #fff; border: 1px solid var(--ca-border); border-radius: 14px; box-shadow: 0 1px 2px rgba(15, 23, 42, .04);
    > .row { margin: 0 10px; padding-top: 14px; > [class*="col-"] { padding: 0 8px; } }
  }
  .m-width-s > .card-header.border-line-bottom-title {
    display: flex; align-items: center; padding: 10px 18px; margin: 0; background: transparent; border: 0; border-bottom: 1px solid var(--ca-border); border-radius: 14px 14px 0 0;
    .card-title { display: flex; align-items: center; gap: 10px; margin: 0; font-size: 15.64px; font-weight: 600; color: #1f2937; text-transform: none; letter-spacing: 0; }
  }
  .ca-ico { width: 30px; height: 30px; flex-shrink: 0; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; font-size: 18px;
    &--blue { background: #e6efff; color: #2f62d6; } &--purple { background: #efe8ff; color: #6b46c1; }
    &--teal { background: #def6f3; color: #11806f; } &--amber { background: #fff3d1; color: #a26a00; }
    &--green { background: #e0f6e7; color: #1e8a43; } &--gray { background: #eef1f5; color: #475569; } }
  hr { border-top: 1px solid var(--ca-border); margin: 4px 0 12px; }
  /* the template forces a line break after almost every field; drop them so fields flow 3 per row */
  .m-width-s > .row > .w-100 { display: none; }
  /* 12-column grid: every col-md-N keeps its width, rows fill the card and gaps are even */
  .m-width-s > .row { max-width: none; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: 16px; row-gap: 0; align-items: start; margin: 0 18px; padding-top: 16px; }
  .m-width-s > .row > [class*="col-"] { width: auto; max-width: none; flex: none; padding: 0; grid-column: span 12; }
  @each $n in 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 {
    .m-width-s > .row > .col-md-#{$n} { grid-column: span $n; }
  }
  @media (max-width: 767.98px) { .m-width-s > .row > [class*="col-md-"] { grid-column: span 12; } }
  .form-group { margin-bottom: 16px; }
  fieldset { margin: 0; }
  /* location search (vue-select) */
  .v-select { margin-bottom: 16px; font-size: 14.63px; }
  .v-select .vs__dropdown-toggle { min-height: 38px; height: 38px; padding: 0 6px; border: 1px solid var(--ca-border); border-radius: 9px; background: #fff; }
  .v-select .vs__selected, .v-select .vs__search { font-size: 14.63px; margin-top: 0; }
  .v-select.vs--open .vs__dropdown-toggle { border-color: var(--ca-primary); box-shadow: 0 0 0 3px rgba(90, 141, 238, .15); }

  label { display: block; font-size: 14.12px; font-weight: 500; letter-spacing: 0; text-transform: none; color: #4b5563; margin: 0 0 5px; }
  .custom-control-label, .form-check-label { display: inline-block; margin: 0; }
  .form-control, input.form-control:not([type="checkbox"]):not([type="radio"]) {
    height: 38px; border: 1px solid var(--ca-border); border-radius: 9px; font-size: 14.63px; color: #1f2937; background-color: #fff; box-shadow: none;
  }
  textarea.form-control { height: auto; min-height: 90px; }
  .form-control:focus { border-color: var(--ca-primary); box-shadow: 0 0 0 3px rgba(90, 141, 238, .15); outline: 0; }
  .form-control.is-invalid { border-color: #ef4444; }
  .mx-datepicker { width: 100%; }
  .mx-input { height: 38px !important; border: 1px solid var(--ca-border) !important; border-radius: 9px !important; font-size: 14.63px; box-shadow: none !important; }
  .zd-sel-btn { height: 38px; border: 1px solid var(--ca-border); border-radius: 9px; font-size: 14.63px; }
  @media (max-width: 767.98px) { padding: 10px 10px 90px; }
}
#customer-insurance-panel .m-width-s > .row > .ca-note { grid-column: span 12; margin: 0 0 14px; padding: 10px 16px !important; border-radius: 9px; background: #fff3d1; color: #8a5a00; font-size: 13.62px; font-weight: 500; line-height: 1.4; }
</style>
