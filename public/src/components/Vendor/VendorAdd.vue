<template>
  <div v-if="tenantApp && isAuthorized" class="vd-root">
    <div class="app-content content fixed-height-block" style="overflow: visible">
      <div class="vd-bar">
        <router-link title="Back To List" :to="{ name: 'vendor-list' }" class="vd-back" exact>
          <i class="bx bx-arrow-back"></i>
        </router-link>
        <div class="vd-title">
          <h2>{{ updateView ? "Update Vendor" : "Add Vendor" }}</h2>
          <p>{{ updateView ? "Edit the vendor's details and save your changes." : "Enter the vendor's details." }}</p>
        </div>
      </div>
    </div>
    <div class="app-content content">
      <div class="content-overlay"></div>
      <div class="content-body mb-3">
        <section id="vendor-add-section" class="vd-page">
          <form class="form form-vertical" @submit.prevent>
          <div class="vd-card">
            <div class="vd-head">
              <span class="vd-ico vd-ico--blue"><i class="bx bx-buildings"></i></span>
              <h5>Vendor</h5>
              <p>Company and contact person</p>
            </div>
            <div class="row vd-body">
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label" for="company_name">Company Name <span class="vd-req">*</span></label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('company_name') }"
                    id="company_name"
                    :title="errors.company_name"
                    placeholder="Company Name"
                    v-model="form.company_name"
                    @keyup="delete errors.company_name"
                  />
                  <small class="vd-err" v-if="errors.company_name">{{ errors.company_name }}</small>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label" for="first_name">First Name <span class="vd-req">*</span></label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('first_name') }"
                    id="first_name"
                    :title="errors.first_name"
                    placeholder="First Name"
                    v-model="form.first_name"
                    @keyup="delete errors.first_name"
                  />
                  <small class="vd-err" v-if="errors.first_name">{{ errors.first_name }}</small>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label" for="last_name">Last Name</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('last_name') }"
                    id="last_name"
                    :title="errors.last_name"
                    placeholder="Last Name"
                    v-model="form.last_name"
                    @keyup="delete errors.last_name"
                  />
                  <small class="vd-err" v-if="errors.last_name">{{ errors.last_name }}</small>
                </div>
            </div>
          </div>
          <div class="vd-card">
            <div class="vd-head">
              <span class="vd-ico vd-ico--purple"><i class="bx bx-id-card"></i></span>
              <h5>Registration</h5>
              <p>Tax and dealer registration numbers</p>
            </div>
            <div class="row vd-body">
                <div class="col-md-3 col-12 form-group">
                  <label class="vd-label" for="rin">RIN</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('rin') }"
                    id="rin"
                    :title="errors.rin"
                    placeholder="RIN"
                    v-model="form.rin"
                    @keyup="delete errors.rin"
                  />
                  <small class="vd-err" v-if="errors.rin">{{ errors.rin }}</small>
                </div>
                <div class="col-md-3 col-12 form-group">
                  <label class="vd-label" for="tax_number">TAX #</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('tax_number') }"
                    id="tax_number"
                    :title="errors.tax_number"
                    placeholder="TAX #"
                    v-model="form.tax_number"
                    @keyup="delete errors.tax_number"
                  />
                  <small class="vd-err" v-if="errors.tax_number">{{ errors.tax_number }}</small>
                </div>
                <div class="col-md-3 col-12 form-group">
                  <label class="vd-label" for="mvda">MVDA #</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('mvda') }"
                    id="mvda"
                    :title="errors.mvda"
                    placeholder="MVDA #"
                    v-model="form.mvda"
                    @keyup="delete errors.mvda"
                  />
                  <small class="vd-err" v-if="errors.mvda">{{ errors.mvda }}</small>
                </div>
                <div class="col-md-3 col-12 form-group">
                  <label class="vd-label" for="sales_person_registration">Salesperson Reg #</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('sales_person_registration') }"
                    id="sales_person_registration"
                    :title="errors.sales_person_registration"
                    placeholder="Salesperson Reg #"
                    v-model="form.sales_person_registration"
                    @keyup="delete errors.sales_person_registration"
                  />
                  <small class="vd-err" v-if="errors.sales_person_registration">{{ errors.sales_person_registration }}</small>
                </div>
            </div>
          </div>
          <div class="vd-card">
            <div class="vd-head">
              <span class="vd-ico vd-ico--amber"><i class="bx bx-map"></i></span>
              <h5>Address</h5>
              <p>Where the vendor is located</p>
            </div>
            <div class="row vd-body">
                <div class="col-12 form-group">
                  <label class="vd-label">Search address</label>
                  <suggest-location :elementId="'default'"></suggest-location>
                </div>
                <div class="col-md-6 col-12 form-group">
                  <label class="vd-label" for="street_address">Street Address</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('street_address') }"
                    id="street_address"
                    :title="errors.street_address"
                    placeholder="Street Address"
                    v-model="form.street_address"
                    @keyup="delete errors.street_address"
                  />
                  <small class="vd-err" v-if="errors.street_address">{{ errors.street_address }}</small>
                </div>
                <div class="col-md-6 col-12 form-group">
                  <label class="vd-label" for="apt">APT No / Suite</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('apt') }"
                    id="apt"
                    :title="errors.apt"
                    placeholder="APT No / Suite"
                    v-model="form.apt"
                    @keyup="delete errors.apt"
                  />
                  <small class="vd-err" v-if="errors.apt">{{ errors.apt }}</small>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label" for="city">City</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('city') }"
                    id="city"
                    :title="errors.city"
                    placeholder="City"
                    v-model="form.city"
                    @keyup="delete errors.city"
                  />
                  <small class="vd-err" v-if="errors.city">{{ errors.city }}</small>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label" for="province">Province / State</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('province') }"
                    id="province"
                    :title="errors.province"
                    placeholder="Province / State"
                    v-model="form.province"
                    @keyup="delete errors.province"
                  />
                  <small class="vd-err" v-if="errors.province">{{ errors.province }}</small>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label" for="country">Country</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('country') }"
                    id="country"
                    :title="errors.country"
                    placeholder="Country"
                    v-model="form.country"
                    @keyup="delete errors.country"
                  />
                  <small class="vd-err" v-if="errors.country">{{ errors.country }}</small>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label" for="postal_code">Postal Code / ZIP</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('postal_code') }"
                    id="postal_code"
                    :title="errors.postal_code"
                    placeholder="Postal Code / ZIP"
                    v-model="form.postal_code"
                    @keyup="delete errors.postal_code"
                  />
                  <small class="vd-err" v-if="errors.postal_code">{{ errors.postal_code }}</small>
                </div>
            </div>
          </div>
          <div class="vd-card">
            <div class="vd-head">
              <span class="vd-ico vd-ico--teal"><i class="bx bx-phone-call"></i></span>
              <h5>Contact Details</h5>
              <p>How to reach the vendor</p>
            </div>
            <div class="row vd-body">
                <div class="col-md-3 col-12 form-group">
                  <label class="vd-label" for="phone">Phone</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('phone') }"
                    id="phone"
                    :title="errors.phone"
                    placeholder="Phone"
                    v-model="form.phone"
                    @keyup="delete errors.phone"
                  />
                  <small class="vd-err" v-if="errors.phone">{{ errors.phone }}</small>
                </div>
                <div class="col-md-3 col-12 form-group">
                  <label class="vd-label" for="mobile">Mobile</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('mobile') }"
                    id="mobile"
                    :title="errors.mobile"
                    placeholder="Mobile"
                    v-model="form.mobile"
                    @keyup="delete errors.mobile"
                  />
                  <small class="vd-err" v-if="errors.mobile">{{ errors.mobile }}</small>
                </div>
                <div class="col-md-3 col-12 form-group">
                  <label class="vd-label" for="fax">Fax</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('fax') }"
                    id="fax"
                    :title="errors.fax"
                    placeholder="Fax"
                    v-model="form.fax"
                    @keyup="delete errors.fax"
                  />
                  <small class="vd-err" v-if="errors.fax">{{ errors.fax }}</small>
                </div>
                <div class="col-md-3 col-12 form-group">
                  <label class="vd-label" for="email">Email</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('email') }"
                    id="email"
                    :title="errors.email"
                    placeholder="Email"
                    v-model="form.email"
                    @keyup="delete errors.email"
                  />
                  <small class="vd-err" v-if="errors.email">{{ errors.email }}</small>
                </div>
            </div>
          </div>
          <div class="vd-card">
            <div class="vd-head">
              <span class="vd-ico vd-ico--gray"><i class="bx bx-note"></i></span>
              <h5>Additional Information</h5>
              <p>Notes about this vendor</p>
            </div>
            <div class="row vd-body">
                <div class="col-12 form-group">
                  <label class="vd-label" for="additional_information">Additional Information</label>
                  <textarea
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('additional_information') }"
                    id="additional_information"
                    rows="4"
                    placeholder="Additional Information"
                    v-model="form.additional_information"
                    @keyup="delete errors.additional_information"
                  ></textarea>
                  <small class="vd-err" v-if="errors.additional_information">{{ errors.additional_information }}</small>
                </div>
            </div>
          </div>
          </form>
        </section>
      </div>
    </div>

    <ul class="nav nav-tabs p-50 custom-footer-fixed-action-bar" role="tablist">
      <button
        v-if="updateView"
        class="btn btn-primary text-bold-700"
        style="cursor: pointer"
        title="Convert To Customer"
        @click.prevent="convertVendorToCustomer"
      >
        <i class="bx bx-transfer"></i> Convert
      </button>
      <button type="submit" class="btn btn-primary ml-4 mr-1" @click.prevent="save()">Save</button>
    </ul>
  </div>
</template>
<script>
import axios from "axios";
import Toast from "../../library/Toast";
import { mapGetters, mapActions } from "vuex";
import SuggestLocation from "../WebComponents/SuggestLocation.vue";

export default {
  name: "VendorAdd",
  props: ["application", "app_metadata"],
  data() {
    return {
      title: "Create Vendor",
      button_title: "Create",
      errors: [],
      form: {
        company_name: "",
        first_name: "",
        last_name: "",
        rin: "",
        tax_number: "",
        mvda: "",
        sales_person_registration: "",
        street_address: "",
        apt: "",
        city: "",
        province: "",
        postal_code: "",
        country: "",
        phone: "",
        fax: "",
        mobile: "",
        email: "",
        additional_information: "",
      },
    };
  },
  components: {
    SuggestLocation,
  },
  computed: {
    ...mapGetters("vendorView", [
      "list",
      "getViewId",
      "getViewTitle",
      "getEntities",
      "getPager",
      "getSortColumn",
      "getLoadState",
      "getEntitiesCount",
      "getCurrentPage",
      "getCurrentEntity",
      "getSearchString",
      "getSearch",
    ]),
    tenantApp() {
      return this.application == "tenant";
    },
    updateView() {
      return this.$route.name == "vendor-update" && this.$route.params.id;
    },
    mainApp() {
      return this.application == "main";
    },
    isAuthorized() {
      return this.$helpers.isAuthorized(this.app_metadata.role);
    },
  },
  methods: {
    ...mapActions("vendorView", ["commitOnlyEntities", "commitCurrentEntity", "commitLoadState"]),
    convertVendorToCustomer() {
      const vm = this;
      axios({
        method: "get",
        url: window.location.origin + `/api/business/vendors/convert/${this.$route.params.id}/customers`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          vm.$router.push({ name: "customer-update", params: { id: data.customer_id } });
        })
        .catch(({ response }) => {
          let error = "There were some errors in converting the vendor to customer.";
          const toast = new Toast(error);
          toast.fire();
          toast.fail(error);
          toast.close();
        });
    },
    getVendor(id) {
      const vm = this;
      axios({
        method: "get",
        url: window.location.origin + "/api/business/vendors/show/" + id,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          for (const key in this.form) {
            if (this.form.hasOwnProperty(key) && data.hasOwnProperty(key)) {
              this.form[key] = data[key];
            }
          }
        })
        .catch(({ response }) => {
          let error = "There were some errors in retrieving the vendor";
          const toast = new Toast(error);
          toast.fire();
          toast.fail(error);
          toast.close();
        });
    },
    save() {
      const vm = this;
      //create data
      let formData = new FormData();
      for (const key in this.form) {
        if (this.form.hasOwnProperty(key) && this.form[key] != null) {
          formData.append(key, this.form[key]);
        }
      }

      let request_url = window.location.origin;
      const update_request = this.$route.params.id && this.$route.name == "vendor-update";

      //api setting
      request_url = update_request
        ? `${request_url}/api/business/vendors/update/${this.$route.params.id}`
        : `${request_url}/api/business/vendors/create`;

      //message during request
      let request_message = update_request ? "Updating Vendor ..." : "Creating New Vendor ...";

      const toast = new Toast(request_message);
      toast.fire();

      axios({
        method: "post",
        url: request_url,
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
        .then(({ data }) => {
          toast.success(data.success);
          toast.close();
          this.commitOnlyEntities();

          setTimeout(() => {
            vm.$router.back();
          }, 500);
        })
        .catch(function (error) {
          const update_request = vm.$route.params.id && vm.$route.name == "vendor-update";
          let error_message = update_request
            ? "There were errors while updating the vendor."
            : "There were some errors while creating new vendor.";
          vm.$data.errors = (error.response && error.response.data) || {};
          toast.fail(error_message);
          toast.close();
        });
    },
  },
  mounted() {
    const vm = this;
    // the list highlights this row when the user comes back to it
    if (this.$route.params.id) {
      try {
        sessionStorage.setItem("zd_vendor_last_viewed", String(this.$route.params.id));
      } catch (e) {}
    }
    if (this.updateView) {
      this.button_title = "Edit";
      this.title = "Update Vendor";
      this.getVendor(this.$route.params.id);
      this.commitCurrentEntity(this.$route.params.id);
    }

    Event.listen("autopopulate_location_default", function (data) {
      if (data.hasOwnProperty("place")) {
        vm.$data.form.country = data.place.country;
        vm.$data.form.postal_code = data.place.postal_code;
        vm.$data.form.province = data.place.province;
        vm.$data.form.city = data.place.city;
        vm.$data.form.apt = "";
        if (data.place.street !== "") {
          vm.$data.form.street_address = `${data.place.street_number} ${data.place.street}`;
        } else {
          vm.$data.form.street_address = data.place.street;
        }
      }
    });
  },
  beforeUnmount() {
    Event.vue.$off("autopopulate_location_default", null);
  },
};
</script>

<style lang="scss">
/* Vendor add / edit form: same card look as the Customer details form (logic lives in <script>) */
.vd-root {
  --vd-border: #e6eaf0;
  --vd-primary: #5a8dee;
  background: #f5f7fb;
  min-height: 100vh;
  font-family: var(--zd-font-family);
  font-size: 14.13px;

  .vd-bar { display: flex; align-items: center; gap: 14px; padding: 12px 16px; background: #fff; border-bottom: 1px solid var(--vd-border); margin: -1px 0 0; }
  .vd-back { width: 38px; height: 38px; flex: none; display: inline-flex; align-items: center; justify-content: center; border: 1px solid var(--vd-border); border-radius: 10px; background: #fff; color: #475569; font-size: 20px; &:hover { background: #f1f5f9; color: #1f2937; } }
  .vd-title h2 { margin: 0; font-size: 18px; font-weight: 700; color: #0f172a; line-height: 1.3; }
  .vd-title p { margin: 2px 0 0; font-size: 13px; color: #64748b; }

  .vd-page { padding: 12px 16px 90px; }
  .vd-card { margin: 0 0 12px; padding: 0 0 6px; background: #fff; border: 1px solid var(--vd-border); border-radius: 14px; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); }
  .vd-head { display: flex; align-items: center; gap: 10px; padding: 10px 18px; border-bottom: 1px solid var(--vd-border);
    h5 { margin: 0; font-size: 15.64px; font-weight: 600; color: #1f2937; white-space: nowrap; }
    p { margin: 0; font-size: 13.62px; color: #8a94a6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } }
  .vd-ico { width: 30px; height: 30px; flex-shrink: 0; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; font-size: 18px;
    &--blue { background: #e6efff; color: #2f62d6; } &--purple { background: #efe8ff; color: #6b46c1; }
    &--teal { background: #def6f3; color: #11806f; } &--amber { background: #fff3d1; color: #a26a00; }
    &--gray { background: #eef1f5; color: #475569; } }
  .vd-body { margin: 0 10px; padding-top: 14px; > [class*="col-"] { padding: 0 8px; } }

  .vd-label { display: block; font-size: 14.12px; font-weight: 500; letter-spacing: 0; text-transform: none; color: #4b5563; margin: 0 0 5px; }
  .vd-req { color: #c23434; }
  .form-group { margin-bottom: 14px; }
  .vd-card input.form-control { height: 38px; border: 1px solid var(--vd-border); border-radius: 9px; font-size: 14.63px; color: #1f2937; box-shadow: none; }
  .vd-card textarea.form-control { min-height: 90px; border: 1px solid var(--vd-border); border-radius: 9px; font-size: 14.63px; box-shadow: none; }
  .vd-card .form-control:focus { border-color: var(--vd-primary); box-shadow: 0 0 0 3px rgba(90, 141, 238, .15); outline: 0; }
  .vd-card .form-control.is-invalid { border-color: #ef4444; }
  .vd-err { display: block; margin-top: 4px; font-size: 12.5px; color: #dc2626; }
  .vd-card .v-select { margin-bottom: 0; font-size: 14.63px; }
  .vd-card .vs__dropdown-toggle { min-height: 38px; border: 1px solid var(--vd-border); border-radius: 9px; }

  /* Status pills, same colours as the lists (.lr-pill in LeadResponseList.vue); used by the DVI and Test Drive detail pages */
  .lr-pill { display: inline-flex; align-items: center; padding: 0.3rem 0.7rem; border-radius: 7px; font-size: 14.13px; font-weight: 500; line-height: 1.2; white-space: nowrap; background: #eef1f5; color: #5b6575;
    &--blue { background: #eff6ff; color: #1d4ed8; } &--green { background: #e3f6e8; color: #1e8a43; }
    &--amber { background: #fff3d1; color: #a26a00; } &--red { background: #fde6e6; color: #c23434; } }

  @media (max-width: 767.98px) { .vd-bar { padding: 10px; } .vd-page { padding: 10px 10px 90px; } .vd-head p { display: none; } }
}
</style>
