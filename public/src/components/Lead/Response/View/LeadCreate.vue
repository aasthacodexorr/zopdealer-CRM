<template>
  <div
    class="tab-pane active"
    id="lead-create"
    aria-labelledby="lead-create"
    role="tabpanel"
  >
    <!-- form layout section start -->
    <section id="lead-create-main" class="lc-page">

      <div class="lc-layout">
        <form class="needs-validation lc-form" @submit.prevent>
          <!-- Contact information : START -->
          <div class="lc-card lc-area-contact">
            <div class="lc-card-header">
              <div>
                <h4 class="lc-card-title">Contact Information</h4>
                <p class="lc-card-hint">How your team will reach this lead.</p>
              </div>
            </div>
            <div class="lc-grid">
              <!-- first name -->
              <div class="lc-field">
                <label class="lc-label" for="first-name"
                  >First Name <span class="lc-required">*</span></label
                >
                <div class="lc-input-icon">
                  <i class="bx bx-user"></i>
                  <input
                    type="text"
                    class="form-control"
                    id="first-name"
                    name="first_name"
                    v-model="form.first_name"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('first_name'),
                    }"
                    @keyup="delete errors.first_name"
                    :title="errors.first_name"
                    aria-describedby="FirstName"
                    placeholder="First Name"
                  />
                </div>
                <small id="first-name-error" class="lc-error" v-if="errors.first_name">{{
                  errors.first_name
                }}</small>
              </div>
              <!-- end : first name -->

              <!-- last name -->
              <div class="lc-field">
                <label class="lc-label" for="last-name">Last Name</label>
                <div class="lc-input-icon">
                  <i class="bx bx-user"></i>
                  <input
                    type="text"
                    class="form-control"
                    id="last-name"
                    name="last_name"
                    v-model="form.last_name"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('last_name'),
                    }"
                    @keyup="delete errors.last_name"
                    :title="errors.last_name"
                    aria-describedby="Last Name"
                    placeholder="Last Name"
                  />
                </div>
                <small id="last-name-error" class="lc-error" v-if="errors.last_name">{{
                  errors.last_name
                }}</small>
              </div>
              <!-- end : last name -->

              <!-- email -->
              <div class="lc-field">
                <label class="lc-label" for="email"
                  >Email <span class="lc-required">*</span></label
                >
                <div class="lc-input-icon">
                  <i class="bx bx-envelope"></i>
                  <input
                    type="email"
                    class="form-control"
                    id="email"
                    name="email"
                    v-model="form.email"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('email'),
                    }"
                    @keyup="delete errors.email"
                    :title="errors.email"
                    aria-describedby="Email"
                    placeholder="name@example.com"
                  />
                </div>
                <small id="email-error" class="lc-error" v-if="errors.email">{{
                  errors.email
                }}</small>
              </div>
              <!-- end : email -->

              <!-- phone -->
              <div class="lc-field">
                <label class="lc-label" for="phone"
                  >Mobile <span class="lc-required">*</span></label
                >
                <div class="lc-input-icon">
                  <i class="bx bx-mobile-alt"></i>
                  <input
                    data-inputmask="'mask': '(999) 999-9999'"
                    data-inputmask-clearmaskonlostfocus="true"
                    type="tel"
                    class="form-control"
                    id="phone"
                    name="phone"
                    v-model="form.phone"
                    :class="{
                      'is-invalid': errors.hasOwnProperty('phone'),
                    }"
                    @keyup="delete errors.phone"
                    :title="errors.phone"
                    aria-describedby="Phone"
                    placeholder="Mobile"
                  />
                </div>
                <small id="phone-error" class="lc-error" v-if="errors.phone">{{
                  errors.phone
                }}</small>
              </div>
              <!-- end : phone -->
            </div>
          </div>
          <!-- Contact information : END -->

          <!-- Lead details : START -->
          <div class="lc-card lc-area-lead">
            <div class="lc-card-header">
              <div>
                <h4 class="lc-card-title">Lead Details</h4>
                <p class="lc-card-hint">Where the lead came from and who owns it.</p>
              </div>
            </div>
            <div class="lc-grid lc-grid-lead">
              <!-- source -->
              <div class="lc-field">
                <label class="lc-label" for="source">Source</label>
                <v-select
                  id="lead-source"
                  placeholder="Source"
                  taggable
                  v-model="form.source"
                  clearable
                  :options="getLeadSources"
                >
                </v-select>
                <small id="source-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : source -->

              <!-- status -->
              <div class="lc-field">
                <label class="lc-label" for="status">Status</label>
                <v-select
                  id="lead-status"
                  placeholder="Status"
                  taggable
                  v-model="form.status"
                  clearable
                  :options="getLeadStatuses"
                >
                </v-select>
                <small id="status-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : status -->

              <!-- assignee -->
              <div class="lc-field lc-field-assignee">
                <label class="lc-label" for="assignee">Assignee</label>
                <select
                  id="assignee"
                  class="custom-select"
                  name="assignee"
                  v-model="form.assignee"
                >
                  <option disabled value="">-- Select Assignee --</option>
                  <option
                    :value="user.user_id"
                    v-for="user in allUsers"
                    :key="user.user_id + '_assignee'"
                    v-text="user.name"
                  ></option>
                </select>
                <small id="assignee-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : assignee -->
            </div>
          </div>
          <!-- Lead details : END -->

          <!-- Vehicle of interest : START (search on top, the picked vehicle below it) -->
          <div class="lc-card lc-area-vehicle">
            <div class="lc-card-header">
              <div>
                <h4 class="lc-card-title">Vehicle of Interest</h4>
                <p class="lc-card-hint">The vehicle this lead is asking about.</p>
              </div>
            </div>
            <div class="lc-vehicle-body">
              <div class="lc-field">
                <label class="lc-label" for="inventories">In-stock vehicle</label>
                <v-select
                  id="inventories"
                  placeholder="Search by year, make, model, stock # or VIN"
                  label="label"
                  v-model="form.inventory_id"
                  :reduce="(vehicle) => vehicle.inventory_id"
                  clearable
                  :options="createIndexForInventories"
                >
                </v-select>
                <small id="inventory_id-error" class="form-text invalid-feedback"></small>
              </div>

              <div v-if="hasVehicle" class="lc-vehicle">
                <div class="lc-vehicle-main">
                  <router-link
                    class="lc-photo"
                    :class="{ 'is-placeholder': !website.image_url }"
                    :to="{ name: 'inventory-update', params: { id: form.inventory_id } }"
                    exact
                    title="Open vehicle in inventory"
                  >
                    <i class="bx bx-car lc-photo-fallback"></i>
                    <img
                      :key="imageUrl"
                      :src="imageUrl"
                      :alt="vehicleTitle"
                      @error="$event.target.style.display = 'none'"
                    />
                  </router-link>
                  <div class="lc-vehicle-info">
                    <h3 class="lc-vehicle-title">{{ vehicleTitle }}</h3>
                    <p class="lc-vehicle-trim" v-if="website.trim">{{ website.trim }}</p>
                    <p class="lc-vehicle-id">Stock #: <b>{{ website.stock_no || "—" }}</b></p>
                    <p class="lc-vehicle-id">VIN: <b class="lc-mono">{{ website.vin || "—" }}</b></p>
                  </div>
                </div>
                <div class="lc-specs">
                  <div class="lc-spec"><span>Year</span><b>{{ website.year || "—" }}</b></div>
                  <div class="lc-spec"><span>Make</span><b :title="website.make">{{ website.make || "—" }}</b></div>
                  <div class="lc-spec"><span>Model</span><b :title="website.model">{{ website.model || "—" }}</b></div>
                  <div class="lc-spec"><span>Odometer</span><b>{{ website.odometer || "—" }}</b></div>
                </div>
              </div>
              <div v-else class="lc-empty">
                <template v-if="vehicleLoading">
                  <i class="bx bx-loader-alt bx-spin"></i>
                  <p class="lc-empty-title">Loading vehicle...</p>
                </template>
                <template v-else>
                  <i class="bx bx-car"></i>
                  <p class="lc-empty-title">No vehicle selected</p>
                  <p class="lc-empty-text">Search above to link a vehicle to this lead.</p>
                </template>
              </div>
            </div>
          </div>
          <!-- Vehicle of interest : END -->

          <!-- Address : START -->
          <div class="lc-card lc-area-full">
            <div class="lc-card-header">
              <div>
                <h4 class="lc-card-title">More Details</h4>
                <p class="lc-card-hint">Additional phone numbers and address.</p>
              </div>
            </div>
            <div class="lc-grid lc-grid-3">
              <!-- home phone -->
              <div class="lc-field">
                <label class="lc-label" for="home_phone">Home Phone</label>
                <div class="lc-input-icon">
                  <i class="bx bx-phone"></i>
                  <input
                    data-inputmask="'mask': '(999) 999-9999'"
                    data-inputmask-clearmaskonlostfocus="true"
                    type="tel"
                    class="form-control"
                    id="home_phone"
                    name="home_phone"
                    aria-describedby="Home Phone"
                    placeholder="Home Phone"
                    v-model="form.home_phone"
                  />
                </div>
                <small id="home-phone-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : home phone -->

              <!-- work phone -->
              <div class="lc-field">
                <label class="lc-label" for="work_phone">Work Phone</label>
                <div class="lc-input-icon">
                  <i class="bx bx-briefcase"></i>
                  <input
                    data-inputmask="'mask': '(999) 999-9999'"
                    data-inputmask-clearmaskonlostfocus="true"
                    type="tel"
                    class="form-control"
                    id="work_phone"
                    name="work_phone"
                    aria-describedby="Work Phone"
                    placeholder="Work Phone"
                    v-model="form.work_phone"
                  />
                </div>
                <small id="work-phone-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : work phone -->

              <div class="lc-field lc-location">
                <label class="lc-label" title="Pick a result to fill in the address fields">Find address</label>
                <suggest-location :elementId="`lead_address`" />
              </div>

              <!-- address 1 -->
              <div class="lc-field">
                <label class="lc-label" for="address_1">Address 1</label>
                <textarea
                  type="text"
                  class="form-control lc-textarea"
                  id="address_1"
                  name="address_1"
                  aria-describedby="Address 1"
                  placeholder="Street address"
                  rows="1"
                  v-model="form.address_1"
                ></textarea>
                <small id="address_1-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : address 1 -->

              <!-- address 2 -->
              <div class="lc-field">
                <label class="lc-label" for="address_2">Address 2</label>
                <textarea
                  type="text"
                  class="form-control lc-textarea"
                  id="address_2"
                  name="address_2"
                  aria-describedby="Address 2"
                  placeholder="Apt, suite, unit (optional)"
                  rows="1"
                  v-model="form.address_2"
                ></textarea>
                <small id="address_2-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : address 2 -->

              <!-- city -->
              <div class="lc-field">
                <label class="lc-label" for="city">City</label>
                <input
                  type="text"
                  class="form-control"
                  id="city"
                  name="city"
                  aria-describedby="City"
                  placeholder="City"
                  v-model="form.city"
                />
                <small id="city-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : city -->

              <!-- province -->
              <div class="lc-field">
                <label class="lc-label" for="province">Province / State</label>
                <input
                  type="text"
                  class="form-control"
                  id="province"
                  name="province"
                  aria-describedby="province"
                  placeholder="Province / State"
                  v-model="form.province"
                />
                <small id="province-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : province -->

              <!-- postal_code -->
              <div class="lc-field">
                <label class="lc-label" for="postal_code">Postal Code / ZIP</label>
                <input
                  type="text"
                  class="form-control"
                  id="postal_code"
                  name="postal_code"
                  aria-describedby="postal_code"
                  placeholder="Postal Code / ZIP"
                  v-model="form.postal_code"
                />
                <small id="postal_code-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : postal_code -->

              <!-- country -->
              <div class="lc-field">
                <label class="lc-label" for="country">Country</label>
                <input
                  type="text"
                  class="form-control"
                  id="country"
                  name="country"
                  aria-describedby="country"
                  placeholder="Country"
                  v-model="form.country"
                />
                <small id="country-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : country -->
            </div>
          </div>
          <!-- Address : END -->

          <!-- Personal : START -->
          <div class="lc-card lc-area-full">
            <div class="lc-card-header">
              <div>
                <h4 class="lc-card-title">Personal Details</h4>
                <p class="lc-card-hint">Optional details used for paperwork and test drives.</p>
              </div>
            </div>
            <div class="lc-grid lc-grid-4">
              <!-- birthdate -->
              <div class="lc-field">
                <label class="lc-label" for="birthdate">Birth Date</label>
                <input
                  type="date"
                  class="form-control"
                  id="birthdate"
                  name="birthdate"
                  aria-describedby="birthdate"
                  placeholder="Birth Date"
                  v-model="form.birthdate"
                />
                <small id="birthdate-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : birthdate -->

              <!-- gender -->
              <div class="lc-field">
                <label class="lc-label" for="gender">Gender</label>
                <select
                  id="gender"
                  class="custom-select"
                  v-model="form.gender"
                  name="gender"
                >
                  <option selected value="Prefer Not To Say / Other">
                    Prefer Not To Say / Other
                  </option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                <small id="gender-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : gender -->

              <!-- driving_licence -->
              <div class="lc-field">
                <label class="lc-label" for="driving_licence">Driving Licence</label>
                <div class="lc-input-icon">
                  <i class="bx bx-id-card"></i>
                  <input
                    type="text"
                    class="form-control"
                    id="driving_licence"
                    name="driving_licence"
                    aria-describedby="driving_licence"
                    placeholder="Driving Licence"
                    v-model="form.driving_licence"
                  />
                </div>
                <small id="driving_licence-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : driving_licence -->

              <!-- driving_licence_expiry_date -->
              <div class="lc-field">
                <label class="lc-label" for="driving_licence_expiry_date"
                  >Driving Licence Expiry Date</label
                >
                <input
                  type="date"
                  class="form-control"
                  id="driving_licence_expiry_date"
                  name="driving_licence_expiry_date"
                  aria-describedby="driving_licence_expiry_date"
                  placeholder="DL Expiry Date"
                  v-model="form.driving_licence_expiry_date"
                />
                <small
                  id="driving_licence_expiry_date-error"
                  class="form-text invalid-feedback"
                ></small>
              </div>
              <!-- end : driving_licence_expiry_date -->
            </div>
          </div>
          <!-- Personal : END -->

          <!-- Comments : START -->
          <div class="lc-card lc-area-full">
            <div class="lc-card-header">
              <div>
                <h4 class="lc-card-title">Lead Comments</h4>
                <p class="lc-card-hint">Anything the customer mentioned or your team should know.</p>
              </div>
            </div>
            <div class="lc-body">
              <!-- lead comments -->
              <div class="lc-field mb-0">
                <textarea
                  type="text"
                  class="form-control lc-textarea"
                  id="lead_comments"
                  name="lead_comments"
                  rows="2"
                  v-model="form.lead_comments"
                  aria-describedby="Lead Comments"
                  placeholder="Lead Comments"
                ></textarea>
                <small id="lead_comments-error" class="form-text invalid-feedback"></small>
              </div>
              <!-- end : lead comments -->
            </div>
          </div>
          <!-- Comments : END -->
        </form>

      </div>
    </section>
  </div>
</template>
<script>
import Inputmask from "inputmask";
import { mapGetters, mapActions } from "vuex";
import vSelect from "vue-select";
import Toast from "../../../../library/Toast";
import SuggestLocation from "../../../WebComponents/SuggestLocation.vue";

export default {
  props: {
    id: { required: false },
    allUsers: { required: true },
    app_metadata: { required: true },
  },
  name: "LeadCreate",
  data() {
    return {
      errors: [],
      inventories: [],
      vehicleLoading: false,
      website: {
        id: "", // inventory id of the vehicle shown in the card
        placeholder: "",
        image_url: "",
        vin: "",
        year: "",
        make: "",
        model: "",
        trim: "",
        stock_no: "",
        odometer: "",
      },
      form: {
        first_name: "",
        last_name: "",
        phone: "",
        email: "",
        inventory_id: "",
        source: "Walk-in",
        status: "New",
        stock_no: "",
        assignee: "",
        home_phone: null,
        work_phone: null,
        address_1: null,
        address_2: null,
        city: null,
        province: null,
        postal_code: null,
        country: null,
        birthdate: null,
        driving_licence: null,
        driving_licence_expiry_date: null,
        gender: "Prefer Not To Say / Other",
        lead_comments: null,
        form_id: 1,
      },
    };
  },
  components: {
    "v-select": vSelect,
    Inputmask,
    SuggestLocation,
  },
  watch: {
    // A vehicle was picked: show its details. Cleared: remove it from the lead
    "form.inventory_id"(id) {
      if (id) {
        this.getInventory(id);
        this.getImage(id);
      } else {
        this.form.inventory_id = "";
        this.form.stock_no = "";
      }
    },
  },
  methods: {
    ...mapActions("leadResponse", ["getLeadConfigurations"]),
    getPlaceholder() {
      axios({
        method: "get",
        url: window.location.origin + "/api/website/image/placeholder",
      }).then(({ data }) => {
        this.website.placeholder = data.image_url;
      });
    },
    getInventory(inventory_id) {
      this.vehicleLoading = true;
      axios({
        method: "get",
        url:
          window.location.origin +
          "/api/website/inventory/show/" +
          inventory_id,
      }).then(({ data }) => {
        if (String(this.form.inventory_id) !== String(inventory_id)) return; // another vehicle was picked meanwhile
        this.website.id = inventory_id;
        this.website.vin = data.vin;
        this.website.year = data.year;
        this.website.make = data.make;
        this.website.model = data.model;
        this.website.trim = data.trim;
        this.website.stock_no = data.stock_no;
        this.website.odometer = data.odometer ? `${data.odometer} ${data.km_miles || ""}` : "";
        this.form.stock_no = data.stock_no;
      }).finally(() => {
        this.vehicleLoading = false;
      });
    },
    getImage(inventory_id) {
      axios({
        method: "get",
        url:
          window.location.origin +
          "/api/website/inventory/images/" +
          inventory_id,
      }).then(({ data }) => {
        if (String(this.form.inventory_id) !== String(inventory_id)) return;
        if (data.hasOwnProperty("gallery")) {
          if (data["gallery"].length > 0) {
            this.website.image_url = data["gallery"][0]["image_url"];
          } else {
            this.website.image_url = "";
          }
        }
      });
    },
    getAllInventoriesInStock() {
      axios({
        method: "get",
        url:
          window.location.origin +
          "/api/website/inventory?zm_status[]=instock&paginate=false&column=year&order=DESC",
      }).then(({ data }) => {
        this.inventories = data.inventory;
      });
    },
  },
  computed: {
    ...mapGetters("leadResponse", ["getLeadSources", "getLeadStatuses"]),
    createIndexForInventories() {
      if (this.inventories.length > 0) {
        for (var index in this.inventories) {
          // this.inventories[index].label = "Hello World";
          let label =
            this.inventories[index].year != "" &&
            this.inventories[index].year != null
              ? `${this.inventories[index].year} `
              : "";

          label +=
            this.inventories[index].make != "" &&
            this.inventories[index].make != null
              ? `${this.inventories[index].make} `
              : "";

          label +=
            this.inventories[index].model != "" &&
            this.inventories[index].model != null
              ? `${this.inventories[index].model} `
              : "";

          label +=
            this.inventories[index].stock_no != "" &&
            this.inventories[index].stock_no != null
              ? `< ${this.inventories[index].stock_no} >`
              : "";

          label +=
            this.inventories[index].vin != "" &&
            this.inventories[index].vin != null
              ? `< ${this.inventories[index].vin} >`
              : "";

          this.inventories[index].label = label;
        }

        this.$forceUpdate();
      }
      return this.inventories;
    },
    imageUrl() {
      let image_url =
        this.website.image_url == ""
          ? this.website.placeholder
          : this.website.image_url;

      return this.$helpers.parseAbsoluteOrRelativeUrl(
        window.global.cdn,
        image_url
      );
    },
    hasVehicle() {
      return Boolean(this.form.inventory_id) && String(this.website.id) === String(this.form.inventory_id);
    },
    vehicleTitle() {
      const { year, make, model } = this.website;
      return [year, make, model].filter(Boolean).join(" ");
    },
  },
  created() {
    this.getLeadConfigurations();
  },
  mounted() {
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
    }).mask(document.getElementById("home_phone"));
    Inputmask({
      mask: "(999) 999-9999",
      autoUnmask: true,
      onBeforePaste: function (pastedValue, opts) {
        pastedValue = pastedValue.toLowerCase();
        return pastedValue.replace(/\D/g, "");
      },
    }).mask(document.getElementById("work_phone"));
    this.getPlaceholder();
    this.getAllInventoriesInStock();

    const vm = this;
    Event.listen("save_lead", (data) => {
      let formData = new FormData();
      for (const key in this.form) {
        if (this.form.hasOwnProperty(key) && this.form[key] != null) {
          formData.append(key, this.form[key]);
        }
      }

      const request_url = `${window.location.origin}/api/business/leads/responses/create`;
      const success_message = `Lead created successfully`;
      const message = `Creating lead ...`;

      const toast = new Toast(message);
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
          toast.success(success_message);
          toast.close();

          setTimeout(function () {
            Event.fire("save_complete", data);
          }, 500);
        })
        .catch(function (error) {
          vm.$data.errors = error.response.data.errors;
          let error_message = "There were some errors while submitting form.";

          toast.fail(error_message);
          toast.close();

          setTimeout(function () {
            Event.fire("save_complete", null);
          }, 2000);
        });
    });

    this.form.assignee = this.app_metadata.id;

    Event.listen("autopopulate_location_lead_address", (data) => {
      if (data.hasOwnProperty("place")) {
        vm.$data.form.country = data.place.country;
        vm.$data.form.postal_code = data.place.postal_code;
        vm.$data.form.province = data.place.province;
        vm.$data.form.city = data.place.city;

        if (data.place.street !== "") {
          vm.$data.form.address_1 = `${data.place.street_number} ${data.place.street}`;
        } else {
          vm.$data.form.address_1 = data.place.street;
        }
      }
    });
  },
  beforeUnmount() {
    Event.vue.$off("save_complete", null);
    Event.vue.$off("save_lead", null);
    Event.vue.$off("autopopulate_location_lead_address", null);
  },
};
</script>

<style lang="scss">
/* ==========================================================================
   Create Lead form. Scoped to #lead-create.
   ========================================================================== */
#lead-create {
  /* top gap 10px (same as Deals list / Create Deal); sides keep the page area's 20px */
  padding-top: 0.625rem !important;
  --lc-border: #e6eaf0;
  --lc-surface: #ffffff;
  --lc-bg: #f6f8fb;
  --lc-text: #1f2937;
  --lc-text-2: #4b5563;
  --lc-muted: #8a94a6;
  --lc-primary: #5a8dee;
  --lc-primary-soft: #eef4ff;
  --lc-chevron: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");

  .lc-page {
    /* the page area already adds 1.25rem at the sides and 1.15rem on top: same gutters as the Deals list */
    padding: 0;
    background: var(--lc-bg);
    min-height: 100%;
    color: var(--lc-text);
  }

  .lc-required {
    color: #c23434;
  }

  /* Layout: contact and lead details on the left, the vehicle on the right, the other cards below */
  .lc-form {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
    grid-template-rows: auto 1fr;
    gap: 14px;
    min-width: 0;
  }
  .lc-area-contact { grid-column: 1; grid-row: 1; }
  .lc-area-lead { grid-column: 1; grid-row: 2; }
  .lc-area-vehicle { grid-column: 2; grid-row: 1 / span 2; }
  .lc-area-full { grid-column: 1 / -1; }

  /* Cards */
  .lc-card {
    background: var(--lc-surface);
    border: 1px solid var(--lc-border);
    border-radius: 14px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    min-width: 0;
  }
  /* Single-line card header: icon · title · hint */
  .lc-card-header {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.65rem 1.1rem;
    border-bottom: 1px solid var(--lc-border);
    > div {
      display: flex;
      align-items: baseline;
      gap: 0.6rem;
      min-width: 0;
    }
  }
  .lc-card-title {
    margin: 0;
    font-size: 15.635px;
    font-weight: 600;
    color: var(--lc-text);
    white-space: nowrap;
  }
  .lc-card-hint {
    margin: 0;
    font-size: 13.615px;
    color: var(--lc-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .lc-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 0.85rem;
    padding: 0.85rem 1.1rem 0.1rem;
  }
  .lc-grid-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .lc-grid-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .lc-grid-lead {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .lc-body {
    padding: 0.85rem 1.1rem;
  }
  /* Fields */
  .lc-field {
    margin-bottom: 0.75rem;
    min-width: 0;
  }
  .lc-label {
    display: block;
    margin-bottom: 0.25rem;
    font-size: 14.12px;
    font-weight: 500;
    color: var(--lc-text-2);
    text-transform: none;
    letter-spacing: 0;
  }
  .lc-help {
    display: block;
    margin-top: 0.3rem;
    font-size: 0.8505rem;
    color: var(--lc-muted);
  }
  .lc-error {
    display: block;
    margin-top: 0.3rem;
    font-size: 0.8705rem;
    color: #c23434;
  }
  .form-control,
  .custom-select {
    height: 38px;
    border: 1px solid var(--lc-border);
    border-radius: 9px;
    background-color: var(--lc-surface);
    font-size: 14.625px;
    color: var(--lc-text);
    box-shadow: none;
    transition: border-color 0.15s, box-shadow 0.15s;
    &::placeholder {
      color: #a3acbb;
    }
    &:hover {
      border-color: #d6dce5;
    }
    &:focus {
      border-color: var(--lc-primary);
      box-shadow: 0 0 0 3px rgba(90, 141, 238, 0.15);
    }
    &.is-invalid {
      border-color: #e05252;
      background-image: none;
      padding-right: 0.9rem;
    }
  }
  /* one thin arrow on every dropdown */
  .custom-select {
    background: var(--lc-surface) var(--lc-chevron) no-repeat right 11px center / 15px;
  }
  .lc-textarea {
    height: auto;
    min-height: 38px;
    padding: 0.45rem 0.8rem;
    line-height: 1.5;
    resize: vertical;
  }
  .lc-input-icon {
    position: relative;
    > i {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 1.1735rem;
      color: var(--lc-muted);
      pointer-events: none;
      z-index: 1;
    }
    .form-control,
    .custom-select {
      padding-left: 2.4rem;
    }
  }

  /* v-select (source, status, inventory, location search) */
  .v-select {
    .vs__dropdown-toggle {
      height: 38px;
      min-height: 38px;
      padding: 0 0.35rem;
      border: 1px solid var(--lc-border);
      border-radius: 9px;
      background: var(--lc-surface);
      flex-wrap: nowrap;
      align-items: center;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .vs__selected-options {
      flex-wrap: nowrap;
      min-width: 0;
      overflow: hidden;
      align-items: center;
    }
    .vs__actions {
      flex-shrink: 0;
    }
    &:hover .vs__dropdown-toggle {
      border-color: #cbd5e1;
    }
    &.vs--open .vs__dropdown-toggle {
      border-color: #2563eb;
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
    }
    .vs__search,
    .vs__selected {
      font-size: 14.625px;
      color: var(--lc-text);
      margin-top: 0;
    }
    .vs__selected {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
      display: block;
    }
    .vs__search::placeholder {
      color: #a3acbb;
    }
    .vs__dropdown-menu {
      border: 1px solid var(--lc-border);
      border-radius: 10px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
      margin-top: 4px;
      padding: 0.3rem 0;
    }
    .vs__dropdown-option {
      padding: 0.5rem 0.9rem;
      white-space: normal;
    }
    .vs__dropdown-option--highlight {
      background: var(--lc-primary-soft);
      color: var(--lc-primary);
    }
    .vs__actions {
      align-items: center;
      padding: 0 5px 0 0;
    }
    .vs__clear {
      display: inline-flex;
      align-items: center;
      fill: #64748b;
      transform: scale(0.8);
    }
    .vs__clear[style*="display: none"] {
      display: none !important;
    }
    .vs__open-indicator {
      width: 15px;
      height: 15px;
      background: var(--lc-chevron) no-repeat center / 15px;
      path {
        fill: none;
      }
    }
  }
  .lc-location .form-group,
  .lc-location > div {
    margin-bottom: 0;
  }

  /* Vehicle of interest */
  .lc-area-vehicle {
    display: flex;
    flex-direction: column;
  }
  .lc-vehicle-body {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    padding: 0.85rem 1.1rem 1.1rem;
  }
  .lc-vehicle-main {
    display: flex;
    gap: 14px;
  }
  .lc-photo {
    position: relative;
    flex: 0 0 176px;
    align-self: flex-start;
    aspect-ratio: 16 / 11;
    border-radius: 10px;
    background: #f1f4f8;
    overflow: hidden;
    img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    /* no photo yet: show the dealer's "no photo" picture whole, not cropped */
    &.is-placeholder {
      background: #ffffff;
      border: 1px solid var(--lc-border);
    }
    &.is-placeholder img {
      padding: 6px;
      object-fit: contain;
    }
  }
  .lc-photo-fallback {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2.6rem;
    color: #cbd5e1;
  }
  .lc-vehicle-info {
    min-width: 0;
  }
  .lc-vehicle-title {
    margin: 0;
    font-family: inherit;
    font-size: 17.17px;
    font-weight: 700;
    line-height: 1.3;
    color: #0f172a;
    overflow-wrap: anywhere;
  }
  .lc-vehicle-trim {
    margin: 2px 0 0;
    font-size: 14.13px;
    color: #64748b;
  }
  .lc-vehicle-id {
    margin: 6px 0 0;
    font-size: 13.615px;
    color: #64748b;
    overflow-wrap: anywhere;
    b {
      font-weight: 600;
      color: var(--lc-text);
    }
  }
  .lc-specs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
    margin-top: 14px;
  }
  .lc-spec {
    min-width: 0;
    padding: 8px 10px;
    border-radius: 9px;
    background: var(--lc-bg);
    span,
    b {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    span {
      font-size: 12.62px;
      color: #64748b;
    }
    b {
      font-size: 14.13px;
      font-weight: 600;
      color: var(--lc-text);
    }
  }
  .lc-mono {
    font-variant-numeric: tabular-nums;
  }
  .lc-empty {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 150px;
    padding: 18px;
    border: 1px dashed #cbd5e1;
    border-radius: 12px;
    text-align: center;
    > i {
      margin-bottom: 8px;
      font-size: 32px;
      color: #94a3b8;
    }
  }
  .lc-empty-title {
    margin: 0;
    font-size: 14.625px;
    font-weight: 600;
    color: var(--lc-text);
  }
  .lc-empty-text {
    margin: 2px 0 0;
    font-size: 13.615px;
    color: #64748b;
  }

  @media (max-width: 1399.98px) {
    .lc-grid-4 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .lc-grid-lead {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .lc-field-assignee {
      grid-column: 1 / -1;
    }
  }
  /* Tablet: one card below the other */
  @media (max-width: 1199.98px) {
    .lc-form {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: none;
    }
    .lc-area-contact,
    .lc-area-lead,
    .lc-area-vehicle {
      grid-column: 1;
      grid-row: auto;
    }
    .lc-card-hint {
      display: none;
    }
    .lc-grid-lead {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .lc-field-assignee {
      grid-column: auto;
    }
  }
  @media (max-width: 767.98px) {
    .lc-grid-3,
    .lc-grid-4 {
      grid-template-columns: 1fr;
    }
  }
  @media (max-width: 576px) {
    .lc-grid,
    .lc-grid-lead {
      grid-template-columns: 1fr;
    }
    .lc-vehicle-main {
      flex-direction: column;
    }
    .lc-photo {
      flex: none;
      width: 100%;
    }
    .lc-specs {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
}
</style>
