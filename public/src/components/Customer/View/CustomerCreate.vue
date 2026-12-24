<template>
  <div
    class="tab-pane active"
    id="customer-create-panel"
    aria-labelledby="information-tab"
    role="tabpanel"
  >
    <!-- form layout section start -->
    <section id="customer-create-section" class="cu-page" :class="{ 'is-loading': showSkeleton }">
      <div class="row match-height">
        <div class="col-md-12 col-12">
          <div class="card shadow-none mb-0">
            <div class="card-content">
              <div class="card-body">
                <form class="form form-horizontal webapp-form">
                  <div class="form-body">
                    <div class="row">
                      <div class="col-md-12 col-12">
                        <div class="m-width-s cu-card">
                          <div class="cu-head"><span class="cu-ico cu-ico--blue"><i class="bx bx-user-circle"></i></span><h5>Customer Type</h5><p>Individual or company, and who looks after this customer.</p></div>
                          <div class="row">
                            <div
                              class="col-xs-12 col-md-12 alert alert-danger"
                              v-show="show_alert"
                            >
                              You have changed the customer type. Please save
                              the changes on this form, to enable any changes on
                              the Credit Application for this customer.
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label>Customer is Individual or Company</label>
                              <div class="custom-control custom-switch">
                                <input
                                  type="checkbox"
                                  id="switchForIndividualOrCompany"
                                  v-model="form.customer_type"
                                  name="purchase_from_flag"
                                  true-value="1"
                                  false-value="0"
                                  checked="checked"
                                  class="custom-control-input"
                                />
                                <label
                                  for="switchForIndividualOrCompany"
                                  class="custom-control-label"
                                >
                                  <span class="switch-icon-left">CMP</span>
                                  <span class="switch-icon-right">IND</span>
                                </label>
                              </div>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label for="assignee">Assignee </label>
                              <zd-select
                                id="assignee"
                                v-model="form.assignee"
                                placeholder="-- Select Assignee --"
                                :options="assigneeOptions"
                              ></zd-select>

                              <small
                                id="assignee-error"
                                class="form-text invalid-feedback"
                              ></small>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- Customer Section : START -->
                      <div
                        class="col-md-12 col-12"
                        v-show="parseInt(form.customer_type) == 0"
                      >
                        <div class="m-width-s cu-card">
                          <div class="cu-head"><span class="cu-ico cu-ico--purple"><i class="bx bx-user"></i></span><h5>Personal Details</h5><p>Name, date of birth and ID.</p></div>
                          <div class="row">
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">First Name <span class="cu-req">*</span></label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.first_name"
                                  class="form-control"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('first_name'),
                                  }"
                                  @keyup="delete errors.first_name"
                                  :title="errors.first_name"
                                />
                                <div class="form-control-position">
                                  <i class="bx bxs-user font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Last Name</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.last_name"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('last_name'),
                                  }"
                                  @keyup="delete errors.last_name"
                                  :title="errors.last_name"
                                  class="form-control"
                                />
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Date of birth</label>
                              <fieldset class="has-icon-left">
                                <date-picker
                                  placeholder="MM/DD/YYYY"
                                  v-model="form.date_of_birth"
                                  :format="'MM/DD/YYYY'"
                                  :value-type="'MM/DD/YYYY'"
                                  id="date_of_birth"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('date_of_birth'),
                                  }"
                                  @keyup="delete errors.date_of_birth"
                                  :title="errors.date_of_birth"
                                >
                                </date-picker>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label>DL or RIN?</label>
                              <div class="custom-control custom-switch">
                                <input
                                  type="checkbox"
                                  id="switchForDLorRIN"
                                  v-model="form.rin_or_dl_flag"
                                  name="purchase_from_flag"
                                  true-value="1"
                                  false-value="0"
                                  class="custom-control-input"
                                />
                                <label
                                  for="switchForDLorRIN"
                                  class="custom-control-label"
                                >
                                  <span class="switch-icon-left">DL</span>
                                  <span class="switch-icon-right">RIN</span>
                                </label>
                              </div>
                            </div>
                            <div
                              class="col-md-4 col-xs-12 form-group"
                              v-show="parseInt(form.rin_or_dl_flag) == 1"
                            >
                              <label class="cu-label">Driving License</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.driver_licence"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('driver_licence'),
                                  }"
                                  @keyup="delete errors.driver_licence"
                                  :title="errors.driver_licence"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-id-card font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div
                              class="col-md-4 col-xs-12 form-group"
                              v-show="parseInt(form.rin_or_dl_flag) == 1"
                            >
                              <label class="cu-label">DL Expiry Date</label>
                              <fieldset class="has-icon-left">
                                <date-picker
                                  placeholder="MM/DD/YYYY"
                                  v-model="form.driver_licence_expiry_date"
                                  :format="'MM/DD/YYYY'"
                                  :value-type="'MM/DD/YYYY'"
                                  id="driver_licence_expiry_date"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'driver_licence_expiry_date'
                                    ),
                                  }"
                                  @change="
                                    delete errors.driver_licence_expiry_date
                                  "
                                  :title="errors.driver_licence_expiry_date"
                                >
                                </date-picker>
                              </fieldset>
                            </div>
                            <div
                              class="col-md-4 col-xs-12 form-group"
                              v-show="parseInt(form.rin_or_dl_flag) == 0"
                            >
                              <label class="cu-label">RIN</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.rin"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty('rin'),
                                  }"
                                  @keyup="delete errors.rin"
                                  :title="errors.rin"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-id-card font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- Customer Section : END -->
                      <!-- Company Section : START -->
                      <div
                        class="col-md-12 col-12"
                        v-show="parseInt(form.customer_type) == 1"
                      >
                        <div class="m-width-s cu-card">
                          <div class="cu-head"><span class="cu-ico cu-ico--teal"><i class="bx bx-buildings"></i></span><h5>Company Details</h5><p>Company name, registration and contact person.</p></div>
                          <div class="row">
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Company Name</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.company_name"
                                  class="form-control"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('company_name'),
                                  }"
                                  @keyup="delete errors.company_name"
                                  :title="errors.company_name"
                                />
                                <div class="form-control-position">
                                  <i class="bx bxs-factory font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">MVDA #</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.mvda"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty('mvda'),
                                  }"
                                  @keyup="delete errors.mvda"
                                  :title="errors.mvda"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i
                                    class="bx bxs-spreadsheet font-medium-3"
                                  ></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Year End</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.year_end"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('year_end'),
                                  }"
                                  @keyup="delete errors.year_end"
                                  :title="errors.year_end"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-calendar font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">RIN</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.rin"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty('rin'),
                                  }"
                                  @keyup="delete errors.rin"
                                  :title="errors.rin"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-id-card font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Tax #</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.tax_number"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('tax_number'),
                                  }"
                                  @keyup="delete errors.tax_number"
                                  :title="errors.tax_number"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i
                                    class="bx bxs-spreadsheet font-medium-3"
                                  ></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Salesreport Reg #</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.sales_person_registration"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'sales_person_registration'
                                    ),
                                  }"
                                  @change="
                                    delete errors.sales_person_registration
                                  "
                                  :title="errors.sales_person_registration"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bxs-report font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Contact First Name <span class="cu-req">*</span></label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.first_name"
                                  class="form-control"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('first_name'),
                                  }"
                                  @keyup="delete errors.first_name"
                                  :title="errors.first_name"
                                />
                                <div class="form-control-position">
                                  <i class="bx bxs-user font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Contact Last Name</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.last_name"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('last_name'),
                                  }"
                                  @keyup="delete errors.last_name"
                                  :title="errors.last_name"
                                  class="form-control"
                                />
                                <!-- <div class="form-control-position">
                                  <i class="bx bxs-user font-medium-3"></i>
                                </div> -->
                              </fieldset>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- Company Section : END -->
                      <!-- Common Section : START -->
                      <div class="col-md-12 col-12">
                        <div class="m-width-s cu-card">
                          <div class="cu-head"><span class="cu-ico cu-ico--amber"><i class="bx bx-map"></i></span><h5>Address & Contact</h5><p>Where the customer lives and how to reach them.</p></div>
                          <div class="row">
                            <div class="col-md-12 col-xs-12 form-group">
                              <label class="cu-label">Search address</label>
                              <suggest-location
                                :elementId="'default'"
                              ></suggest-location>
                            </div>
                            <div class="col-md-6 col-xs-12 form-group">
                              <label class="cu-label">Street Address</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.street_address"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('street_address'),
                                  }"
                                  @keyup="delete errors.street_address"
                                  :title="errors.street_address"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-directions font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-6 col-xs-12 form-group">
                              <label class="cu-label">APT No / Suite</label>
                              <fieldset>
                                <input
                                  type="text"
                                  v-model="form.apt"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty('apt'),
                                  }"
                                  @keyup="delete errors.apt"
                                  :title="errors.apt"
                                  class="form-control"
                                />
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <label class="cu-label">City</label>
                              <fieldset>
                                <input
                                  type="text"
                                  v-model="form.city"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty('city'),
                                  }"
                                  @keyup="delete errors.city"
                                  :title="errors.city"
                                  class="form-control"
                                />
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <label class="cu-label">Province / State</label>
                              <fieldset>
                                <input
                                  type="text"
                                  v-model="form.province"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('province'),
                                  }"
                                  @keyup="delete errors.province"
                                  :title="errors.province"
                                  class="form-control"
                                />
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <label class="cu-label">Country</label>
                              <fieldset>
                                <input
                                  type="text"
                                  v-model="form.country"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('country'),
                                  }"
                                  @keyup="delete errors.country"
                                  :title="errors.country"
                                  class="form-control"
                                />
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <label class="cu-label">Postal Code / ZIP</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.postal_code"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('postal_code'),
                                  }"
                                  @keyup="delete errors.postal_code"
                                  :title="errors.postal_code"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bxs-map font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Phone</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="tel"
                                  id="phone"
                                  v-model="form.phone"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('phone'),
                                  }"
                                  @keyup="delete errors.phone"
                                  :title="errors.phone"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-phone font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Mobile</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  id="mobile"
                                  v-model="form.mobile"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('mobile'),
                                  }"
                                  @keyup="delete errors.mobile"
                                  :title="errors.mobile"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bxs-mobile font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Fax</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="email"
                                  v-model="form.fax"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty('fax'),
                                  }"
                                  @keyup="delete errors.fax"
                                  :title="errors.fax"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-printer font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <label class="cu-label">Email</label>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  v-model="form.email"
                                  :class="{
                                    'is-invalid':
                                      errors.hasOwnProperty('email'),
                                  }"
                                  @keyup="delete errors.email"
                                  :title="errors.email"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bxs-envelope font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- Common Section : END -->
                      <!-- Additional Information : START -->
                      <div class="col-md-12 col-12">
                        <div class="m-width-s cu-card">
                          <div class="cu-head"><span class="cu-ico cu-ico--green"><i class="bx bx-note"></i></span><h5>Additional Information</h5><p>Anything else worth remembering.</p></div>
                          <div class="row">
                            <!-- additional_information : START -->
                            <div class="col-xs-12 col-md-12">
                              <div class="form-group">
                              <fieldset class="" style="position: relative">
                                  <textarea
                                    id="additional_information"
                                    type="text"
                                    placeholder="Additional Information"
                                    v-model="form.additional_information"
                                    class="form-control"
                                    :class="{
                                      'is-invalid': errors.hasOwnProperty(
                                        'additional_information'
                                      ),
                                    }"
                                    @keyup="
                                      delete errors.additional_information
                                    "
                                    :title="errors.additional_information"
                                  ></textarea>
                                  <!-- <div class="form-control-position">
                                  <i class="bx bx-calendar font-medium-3"></i>
                                </div> -->
                                </fieldset>
                                <small
                                  id="additional_information-error"
                                  class="form-text invalid-feedback"
                                  >{{ errors.additional_information }}</small
                                >
                              </div>
                            </div>
                            <!-- additional_information : END -->
                          </div>
                        </div>
                      </div>
                      <!-- Additional Information : END -->
                    </div>

                    <!-- row : end -->
                    <div class="m-width-s cu-card cu-card--more" v-if="hasOtherData">
                    <div class="cu-head"><span class="cu-ico cu-ico--gray"><i class="bx bx-info-circle"></i></span><h5>More Information</h5><p>Extra details that came in with the lead.</p></div>
                    <!-- row : start -->

                    <!-- other Information : START -->
                    <div class="row">
                      <template v-for="(each_data, index) in form.other_data">
                        <div
                          class="col-12 col-md-4"
                          v-if="each_data != null && each_data != ''"
                          :key="'other_data_' + index"
                        >
                          <div
                            class="font-small-3 col-12 text-capitalize text-bold-600 font-small-3 m-1 border-bottom p-0"
                          >
                            {{ formatHeader(index) }}
                          </div>
                          <div class="col-12">{{ each_data }}</div>
                        </div>
                      </template>
                    </div>
                    <!-- Other Information : END -->
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
<script>
import ZdSelect from "../../Common/ZdSelect.vue";
import Toast from "../../../library/Toast";
import DatePicker from "../../Common/DatePickerAdapter.vue";
import "vue-datepicker-next/index.css";
import Inputmask from "inputmask";
import SuggestLocation from "../../WebComponents/SuggestLocation.vue";

export default {
  props: {
    allUsers: { required: true },
    app_metadata: { required: true },
  },
  name: "CustomerCreate",
  watch: {
    "form.customer_type": function (newVal, oldVal) {
      if (
        newVal != oldVal &&
        this.$route.params.id &&
        this.$route.name == "customer-update"
      ) {
        Event.fire("change_customer", newVal);
        if (!this.loading) {
          this.show_alert = true;

          if (parseInt(this.form.customer_type) == 1) {
            this.form.driver_licence = "";
            this.form.rin_or_dl_flag = "0";
          } else {
            this.form.rin_or_dl_flag = "1";
            this.form.rin = "";
            this.$nextTick(() => {
              const dl = document.getElementById("driver_licence_expiry_date");
              const dob = document.getElementById("date_of_birth");
              if (dl && dl.firstElementChild) dl.firstElementChild.placeholder = "DL Expiry Date";
              if (dob && dob.firstElementChild) dob.firstElementChild.placeholder = "Date Of Birth";
            });
          }
        }
      }
    },
    "form.rin_or_dl_flag": function (newVal, oldVal) {
      if (parseInt(newVal) == 1) {
        this.$nextTick(() => {
          document.getElementById(
            "driver_licence_expiry_date"
          ).firstElementChild.placeholder = "DL Expiry Date";
        });
      }
    },
  },
  components: {
    "zd-select": ZdSelect,
    DatePicker,
    Inputmask,
    SuggestLocation,
  },
  data() {
    return {
      show_alert: false,
      loading: true,
      errors: [],
      form: {
        first_name: "",
        last_name: "",
        customer_type: 0,
        company_name: "",
        rin: "",
        tax_number: "",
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
        driver_licence: "",
        rin_or_dl_flag: "1",
        driver_licence_expiry_date: "",
        date_of_birth: "",
        mvda: "",
        year_end: "",
        sales_person_registration: "",
        additional_information: "",
        other_data: [],
        is_encrypted: 0,
        assignee: "",
      },
    };
  },
  computed: {
    assigneeOptions() {
      return (this.allUsers || []).map((u) => ({ value: u.user_id, label: u.name }));
    },
    /** the "More Information" card only shows when the lead brought some extra details */
    hasOtherData() {
      const data = this.form.other_data;
      if (!data || typeof data !== "object") return false;
      return Object.keys(data).some((key) => data[key] != null && data[key] !== "");
    },
    /** shimmer placeholders while an existing customer is being fetched */
    showSkeleton() {
      return !!this.loading && !!this.$route.params.id && this.$route.name == "customer-update";
    },
  },
  methods: {
    formatHeader(text) {
      return text.replace(/_/g, " ");
    },
    async getCustomer(id) {
      const vm = this;
      await axios({
        method: "get",
        url: window.location.origin + "/api/business/customers/show/" + id,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          // some servers prepend PHP warnings to the JSON: pull the JSON object out of the text
          if (typeof data === "string") {
            const start = data.indexOf("{");
            const end = data.lastIndexOf("}");
            try {
              data = JSON.parse(data.slice(start, end + 1));
            } catch (e) {
              console.error("Customer response is not valid JSON", data);
              data = {};
            }
          }

          // 1. fill every field that exists on the form
          Object.keys(this.form).forEach((key) => {
            if (data[key] !== undefined && data[key] !== null) {
              this.form[key] = data[key];
            }
          });

          if (data.assignee == null) {
            this.form["assignee"] = "";
          }

          // 2. dates are shown as MM/DD/YYYY
          const toUsDate = (value) => {
            const m = moment(value);
            return value && m.isValid() ? m.format("MM/DD/YYYY") : "";
          };
          this.form.driver_licence_expiry_date = toUsDate(
            data.driver_licence_expiry_date
          );
          this.form.date_of_birth = toUsDate(data.date_of_birth);

          // 3. extra lead details shown under "More Information"
          try {
            this.form.other_data = JSON.parse(data.other_data) || [];
          } catch (e) {
            this.form.other_data = [];
          }

          Event.fire("customer_load", true);
          this.show_alert = false;

          Event.fire("get_customer_phone", data.mobile);
          Event.fire("get_customer_email", data.email);
          Event.fire("customer_header", {
            first_name: data.first_name,
            last_name: data.last_name,
            company_name: data.company_name,
            customer_type: data.customer_type,
            city: data.city,
            phone: data.phone,
            mobile: data.mobile,
            email: data.email,
          });

          setTimeout(() => {
            vm.loading = false;
          }, 10);
        })
        .catch((e) => {
          vm.loading = false;
          Event.fire("customer_header", {});
          console.error("Could not load the customer", e);
          let error =
            "There were some errors in retrieving the customer details.";
          const toast = new Toast(error);
          toast.fire();
          toast.fail(error);
          toast.close();
        });
    },
    async save() {
      const vm = this;
      //create data
      let formData = new FormData();
      for (const key in this.form) {
        if (this.form.hasOwnProperty(key) && this.form[key] != null) {
          if (key !== "other_data") {
            formData.append(key, this.form[key]);
          }
        }
      }

      console.log(Object.keys(this.form.other_data).length);

      if (typeof this.form.other_data === "object" && this.form.other_data) {
        if (Object.keys(this.form.other_data).length > 0) {
          formData.append("other_data", JSON.stringify(this.form.other_data));
        }
      }

      let request_url = window.location.origin;
      let update_request =
        this.$route.params.id && this.$route.name == "customer-update";

      //success message setting
      let success_message = update_request
        ? `Customer details has been updated.`
        : `Customer details has been created.`;

      //api setting
      request_url = update_request
        ? `${request_url}/api/business/customers/update/${this.$route.params.id}`
        : `${request_url}/api/business/customers/create`;

      //message during request
      let request_message = update_request
        ? `Updating customer details ...`
        : `Creating new customer ...`;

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
          toast.success(data.success);
          toast.close();
          vm.show_alert = false;

          Event.fire("get_customer_phone", vm.form.mobile);
          Event.fire("get_customer_email", vm.form.email);
          Event.fire("customer_header", {
            first_name: vm.form.first_name,
            last_name: vm.form.last_name,
            company_name: vm.form.company_name,
            customer_type: vm.form.customer_type,
            city: vm.form.city,
            phone: vm.form.phone,
            mobile: vm.form.mobile,
            email: vm.form.email,
          });

          setTimeout(function () {
            Event.fire("save_complete", data);
          }, 500);
        })
        .catch(function (error) {
          let update_request =
            vm.$route.params.id && vm.$route.name == "customer-update";
          let error_message = update_request
            ? "There were errors while updating the customer details."
            : "There were some errors while creating new customer.";

          vm.$data.errors = error.response.data;

          toast.fail(error_message);
          toast.close();
          Event.fire("save_complete", null);
        });
    },
  },
  async created() {
    if (this.$route.params.id && this.$route.name == "customer-update") {
      await this.getCustomer(this.$route.params.id);
    } else {
      this.form.assignee = this.app_metadata.id;
    }
  },
  mounted() {
    const vm = this;
    // the date pickers already get their placeholder from the `placeholder` prop; this only tops it up when the inner input exists
    const setDatePlaceholders = () => {
      const dl = document.getElementById("driver_licence_expiry_date");
      const dob = document.getElementById("date_of_birth");
      if (dl && dl.firstElementChild) dl.firstElementChild.placeholder = "DL Expiry Date";
      if (dob && dob.firstElementChild) dob.firstElementChild.placeholder = "Date Of Birth";
    };
    setDatePlaceholders();
    window.addEventListener("load", setDatePlaceholders);

    Inputmask({
      mask: "(999) 999-9999",
      autoUnmask: true,
      onBeforePaste: function (pastedValue, opts) {
        pastedValue = pastedValue.toLowerCase();
        return pastedValue.replace(/\D/g, "");
      },
    }).mask(document.getElementById("phone"));

    Inputmask({
      mask: "(999) 999-9999",
      autoUnmask: true,
      onBeforePaste: function (pastedValue, opts) {
        pastedValue = pastedValue.toLowerCase();
        return pastedValue.replace(/\D/g, "");
      },
    }).mask(document.getElementById("mobile"));

    Event.listen("save_customer", (data) => {
      vm.save();
    });

    Event.listen("autopopulate_location_default", (data) => {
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
    Event.vue.$off("save_complete", null);
    Event.vue.$off("autopopulate_location_default", null);
    Event.vue.$off("change_customer", null);
    Event.vue.$off("get_customer_phone", null);
    Event.vue.$off("get_customer_email", null);
  },
};
</script>
<style lang="scss">
#customer-create-panel .vdpComponent input {
  padding-left: 2.2em !important;
  line-height: 1.4;
  color: #777;
  background-color: #ffffff !important;
  background-clip: padding-box;
  border: 1px solid #dfe3e7;
  border-radius: 0.267rem;
}

input:read-only {
  background: #eee !important;
}

/* ===== Customer details form: same look as Create Lead / Deals (cards with icon headers, labels above 38px fields) ===== */
#customer-create-section.cu-page {
  --cu-border: #e6eaf0;
  --cu-primary: #5a8dee;
  padding: 12px 16px 90px;
  background: #f5f7fb;
  font-family: var(--zd-font-family);
  font-size: 14.13px;

  /* the bootstrap row pulls itself 15px outward: cancel it so the cards sit exactly 16px from the edges, like the header */
  .row.match-height { margin: 0; }
  .row.match-height > [class*="col-"] { padding: 0; }
  .card.shadow-none { background: transparent; border: 0; }
  .card-body { padding: 0; }
  .form-body > .row { margin: 0; }
  .form-body > .row > [class*="col-"] { padding: 0; }

  .cu-card {
    max-width: none; margin: 0 0 12px; padding: 0 0 6px;
    background: #fff; border: 1px solid var(--cu-border); border-radius: 14px; box-shadow: 0 1px 2px rgba(15, 23, 42, .04);
    > .row { max-width: none; margin: 0 10px; padding-top: 14px;
      > [class*="col-"] { padding: 0 8px; } }
    > .alert { margin: 12px 18px 0; }
  }
  .cu-head {
    display: flex; align-items: center; gap: 10px; padding: 10px 18px; border-bottom: 1px solid var(--cu-border);
    h5 { margin: 0; font-size: 15.64px; font-weight: 600; color: #1f2937; white-space: nowrap; }
    p { margin: 0; font-size: 13.62px; color: #8a94a6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  }
  .cu-ico { width: 30px; height: 30px; flex-shrink: 0; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; font-size: 18px;
    &--blue { background: #e6efff; color: #2f62d6; } &--purple { background: #efe8ff; color: #6b46c1; }
    &--teal { background: #def6f3; color: #11806f; } &--amber { background: #fff3d1; color: #a26a00; }
    &--green { background: #e0f6e7; color: #1e8a43; } &--gray { background: #eef1f5; color: #475569; } }

  .cu-label, .cu-card label:not(.custom-control-label):not(.form-check-label) { display: block; font-size: 14.12px; font-weight: 500; letter-spacing: 0; text-transform: none; color: #4b5563; margin: 0 0 5px; }
  .cu-req { color: #c23434; }
  .form-group { margin-bottom: 14px; }

  .cu-card input:not([type="checkbox"]):not([type="radio"]):not(.mx-input),
  .cu-card select, .cu-card .custom-select {
    height: 38px; border: 1px solid var(--cu-border); border-radius: 9px; font-size: 14.63px; color: #1f2937; background-color: #fff; box-shadow: none; box-sizing: border-box;
  }
  /* custom chevron (no native appearance) so the list opens below the field, like the other pages */
  .cu-card select, .cu-card .custom-select {
    appearance: none; -webkit-appearance: none; padding-right: 36px;
    background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%2364748b' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right 14px center;
  }
  .cu-card .zd-sel-btn { height: 38px; border: 1px solid var(--cu-border); border-radius: 9px; font-size: 14.63px; }
  .cu-card textarea { min-height: 90px; border: 1px solid var(--cu-border); border-radius: 9px; font-size: 14.63px; box-shadow: none; }
  .cu-card input:focus, .cu-card select:focus, .cu-card textarea:focus { border-color: var(--cu-primary); box-shadow: 0 0 0 3px rgba(90, 141, 238, .15); outline: 0; }
  .cu-card input.is-invalid, .cu-card .is-invalid { border-color: #ef4444; }
  .cu-card fieldset { position: relative; }
  .cu-card .mx-datepicker { width: 100%; }
  .cu-card .mx-input { height: 38px !important; border: 1px solid var(--cu-border) !important; border-radius: 9px !important; font-size: 14.63px; box-shadow: none !important; }
  .cu-card .v-select { margin-bottom: 14px; font-size: 14.63px; }
  .cu-card .v-select .vs__dropdown-toggle, .cu-card .vs__dropdown-toggle { min-height: 38px; border: 1px solid var(--cu-border); border-radius: 9px; }
  .cu-card .custom-switch { min-height: 38px; display: flex; align-items: center; }

  .cu-card--more .col-12 { font-size: 14.13px; color: #334155; }
  .cu-card--more .row { padding-bottom: 8px; }

  @media (max-width: 767.98px) { padding: 10px 10px 90px; .cu-head p { display: none; } }
}

/* shimmer while the customer is loading */
#customer-create-section.cu-page.is-loading {
  .cu-card input, .cu-card select, .cu-card textarea, .cu-card .mx-input, .cu-card .custom-switch, .cu-card .vs__dropdown-toggle, .cu-card .custom-select, .cu-card .zd-sel-btn {
    color: transparent !important;
    border-color: transparent !important;
    background: linear-gradient(90deg, #eef2f7 25%, #f8fafc 37%, #eef2f7 63%) !important;
    background-size: 400% 100% !important;
    animation: cu-shimmer 1.3s ease infinite;
    pointer-events: none;
    border-radius: 9px;
  }
  .cu-card .custom-switch { width: 56px; height: 28px; min-height: 0; margin-top: 4px; }
  .cu-card .custom-switch * { visibility: hidden; }
  .cu-card .form-control-position, .cu-card .mx-icon-calendar { visibility: hidden; }
  .cu-card .mx-input::placeholder, .cu-card input::placeholder { color: transparent; }
}
@keyframes cu-shimmer { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }
</style>
