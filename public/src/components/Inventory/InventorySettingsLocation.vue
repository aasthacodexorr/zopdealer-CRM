<template>
  <div
    role="tabpanel"
    class="tab-pane"
    id="locations-setting"
    aria-labelledby="ivs-tab-locations"
  >
    <div class="ivs-head">
      <div>
        <h2 class="ivs-title">Locations</h2>
        <p class="ivs-sub">Your dealership locations.</p>
      </div>
      <!-- Button trigger modal -->
      <button type="button" class="btn btn-primary ivs-head-btn" data-toggle="modal" data-target="#locationModel">
        <i class="bx bx-plus"></i>Add Location
      </button>
    </div>

    <!-- Modal: same look as the Disclosure Templates popup (dt-* styles in InventoryDisclosureTemplate.vue) -->
    <div class="modal fade dt-modal" id="locationModel" tabindex="-1" role="dialog" aria-labelledby="locationModelLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="dt-header">
            <div class="dt-heading">
              <h5 class="dt-title" id="locationModelLabel">{{ title }}</h5>
              <p class="dt-subtitle">Address, contact and website details of this location.</p>
            </div>
            <div class="dt-header-actions">
              <button type="button" id="locationModalClose" class="dt-close" data-dismiss="modal" aria-label="Close">
                <i class="bx bx-x"></i>
              </button>
            </div>
          </div>
          <form class="dt-body" @submit.prevent>
            <div class="dt-form">
              <h6 class="ivs-ftitle">Location Details</h6>
              <div class="ivs-fgrid">
                <div class="ivs-f ivs-f--2">
                  <label class="dt-label" for="location_name">Nick Name (Used For Reference)</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('name') }"
                    id="location_name"
                    placeholder="Name"
                    v-model="form.name"
                    :title="errors.name"
                    @keyup="delete errors.name"
                    :disabled="action === 'Update'"
                  />
                  <small class="dt-error" v-if="errors.name">{{ errors.name }}</small>
                </div>
                <div class="ivs-f ivs-f--2">
                  <label class="dt-label" for="location_business_name">Business Name</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('business_name') }"
                    id="location_business_name"
                    placeholder="Business Name"
                    v-model="form.business_name"
                    :title="errors.business_name"
                    @keyup="delete errors.business_name"
                  />
                  <small class="dt-error" v-if="errors.business_name">{{ errors.business_name }}</small>
                </div>
              </div>
            </div>
            <div class="dt-form">
              <h6 class="ivs-ftitle">Address</h6>
              <div class="ivs-fgrid">
                <div class="ivs-f ivs-f--4">
                  <label class="dt-label" for="street">Street</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('street') }"
                    id="street"
                    placeholder="1234 Main St"
                    v-model="form.street"
                    :title="errors.street"
                    @keyup="delete errors.street"
                  />
                  <small class="dt-error" v-if="errors.street">{{ errors.street }}</small>
                </div>
                <div class="ivs-f">
                  <label class="dt-label" for="city">City</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('city') }"
                    id="city"
                    placeholder="City"
                    v-model="form.city"
                    :title="errors.city"
                    @keyup="delete errors.city"
                  />
                  <small class="dt-error" v-if="errors.city">{{ errors.city }}</small>
                </div>
                <div class="ivs-f">
                  <label class="dt-label" for="state">Province / State</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('state') }"
                    id="state"
                    placeholder="Province / State"
                    v-model="form.state"
                    :title="errors.state"
                    @keyup="delete errors.state"
                  />
                  <small class="dt-error" v-if="errors.state">{{ errors.state }}</small>
                </div>
                <div class="ivs-f">
                  <label class="dt-label" for="zipcode">Postal Code / ZIP</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('zipcode') }"
                    id="zipcode"
                    placeholder="Postal Code / ZIP"
                    v-model="form.zipcode"
                    :title="errors.zipcode"
                    @keyup="delete errors.zipcode"
                  />
                  <small class="dt-error" v-if="errors.zipcode">{{ errors.zipcode }}</small>
                </div>
                <div class="ivs-f">
                  <label class="dt-label" for="country">Country (CA or USA)</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('country') }"
                    id="country"
                    placeholder="Country"
                    v-model="form.country"
                    :title="errors.country"
                    @keyup="delete errors.country"
                  />
                  <small class="dt-error" v-if="errors.country">{{ errors.country }}</small>
                </div>
              </div>
            </div>
            <div class="dt-form">
              <h6 class="ivs-ftitle">Contact</h6>
              <div class="ivs-fgrid ivs-fgrid--3">
                <div class="ivs-f">
                  <label class="dt-label" for="phone">Phone</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('phone') }"
                    id="phone"
                    placeholder="9XXXXXXXXXX"
                    v-model="form.phone"
                    :title="errors.phone"
                    @keyup="delete errors.phone"
                  />
                  <small class="dt-error" v-if="errors.phone">{{ errors.phone }}</small>
                </div>
                <div class="ivs-f">
                  <label class="dt-label" for="email">Email</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('email') }"
                    id="email"
                    placeholder="support@example.com"
                    v-model="form.email"
                    :title="errors.email"
                    @keyup="delete errors.email"
                  />
                  <small class="dt-error" v-if="errors.email">{{ errors.email }}</small>
                </div>
                <div class="ivs-f">
                  <label class="dt-label" for="fax">Fax</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('fax') }"
                    id="fax"
                    placeholder="9XXXXXXXXXX"
                    v-model="form.fax"
                    :title="errors.fax"
                    @keyup="delete errors.fax"
                  />
                  <small class="dt-error" v-if="errors.fax">{{ errors.fax }}</small>
                </div>
              </div>
            </div>
            <div class="dt-form">
              <h6 class="ivs-ftitle">Registration &amp; Tax</h6>
              <div class="ivs-fgrid ivs-fgrid--3">
                <div class="ivs-f">
                  <label class="dt-label" for="dealer_registration_number">Dealer Registration #</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('dealer_registration_number') }"
                    id="dealer_registration_number"
                    placeholder="Dealer Registration"
                    v-model="form.dealer_registration_number"
                    :title="errors.dealer_registration_number"
                    @keyup="delete errors.dealer_registration_number"
                  />
                  <small class="dt-error" v-if="errors.dealer_registration_number">{{ errors.dealer_registration_number }}</small>
                </div>
                <div class="ivs-f">
                  <label class="dt-label" for="tax_number">Tax #</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('tax_number') }"
                    id="tax_number"
                    placeholder="Tax Number"
                    v-model="form.tax_number"
                    :title="errors.tax_number"
                    @keyup="delete errors.tax_number"
                  />
                  <small class="dt-error" v-if="errors.tax_number">{{ errors.tax_number }}</small>
                </div>
                <div class="ivs-f">
                  <label class="dt-label" for="rin_number">RIN #</label>
                  <input
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('rin_number') }"
                    id="rin_number"
                    placeholder="RIN Number"
                    v-model="form.rin_number"
                    :title="errors.rin_number"
                    @keyup="delete errors.rin_number"
                  />
                  <small class="dt-error" v-if="errors.rin_number">{{ errors.rin_number }}</small>
                </div>
              </div>
              <div class="ivs-switch">
                <div>
                  <label class="dt-label" for="default_switch">Default</label>
                  <p class="dt-hint">Use this as the default location.</p>
                </div>
                <div class="custom-control custom-switch">
                  <input
                    type="checkbox"
                    class="custom-control-input"
                    id="default_switch"
                    name="Default"
                    v-model="form.default"
                    :true-value="'1'"
                    :false-value="'0'"
                  />
                  <label class="custom-control-label" for="default_switch"></label>
                </div>
              </div>
            </div>
            <div class="dt-form">
              <h6 class="ivs-ftitle">Phaeton Settings</h6>
              <div class="ivs-switch ivs-switch--first">
                <div>
                  <label class="dt-label" for="show_on_website_switch">Show On Website</label>
                  <p class="dt-hint">Show this location on your website.</p>
                </div>
                <div class="custom-control custom-switch">
                  <input
                    type="checkbox"
                    class="custom-control-input"
                    id="show_on_website_switch"
                    name="show_on_website"
                    v-model="form.show_on_website"
                    :true-value="'1'"
                    :false-value="'0'"
                  />
                  <label class="custom-control-label" for="show_on_website_switch"></label>
                </div>
              </div>
              <div class="ivs-fgrid">
                <div class="ivs-f ivs-f--4">
                  <label class="dt-label" for="address_bar">Address Bar Map URL</label>
                  <textarea
                    rows="2"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('address_bar') }"
                    id="address_bar"
                    placeholder="Address Bar Map URL"
                    v-model="form.address_bar"
                    :title="errors.address_bar"
                    @keyup="delete errors.address_bar"
                  ></textarea>
                  <small class="dt-error" v-if="errors.address_bar">{{ errors.address_bar }}</small>
                </div>
                <div class="ivs-f ivs-f--4">
                  <label class="dt-label" for="address_map_url">Address Map Iframe URL</label>
                  <textarea
                    rows="2"
                    class="form-control"
                    :class="{ 'is-invalid': errors.hasOwnProperty('address_map_url') }"
                    id="address_map_url"
                    placeholder="Address Map Iframe URL"
                    v-model="form.address_map_url"
                    :title="errors.address_map_url"
                    @keyup="delete errors.address_map_url"
                  ></textarea>
                  <small class="dt-error" v-if="errors.address_map_url">{{ errors.address_map_url }}</small>
                </div>
              </div>
            </div>
          </form>
          <div class="dt-footer">
            <button type="button" class="dt-btn dt-btn--ghost" data-dismiss="modal">Close</button>
            <button type="button" class="dt-btn dt-btn--primary" @click.prevent="saveLocation">{{ action }}</button>
          </div>
        </div>
      </div>
    </div>

    <div class="ivs-scroll">
      <div class="ivs-card">
        <div class="ivs-table-wrap">
            <table id="table-extended-locations" class="ivs-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Street</th>
                  <th>City</th>
                  <th>Status</th>
                  <th class="ivs-col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="location in locations"
                  :key="`location` + location.id"
                >
                  <td>
                    <span class="ivs-strong">{{ location.name }}</span>
                    <span v-if="location.default == '1'" class="ivs-pill ivs-pill--default">Default</span>
                  </td>
                  <td>{{ location.street }}</td>
                  <td>{{ location.city }}</td>
                  <td>
                    <span class="ivs-pill" :class="location.status == '1' ? 'ivs-pill--on' : 'ivs-pill--off'">{{
                      location.status == "1" ? "Enabled" : "Disabled"
                    }}</span>
                  </td>
                  <td class="ivs-col-actions">
                    <div class="dropdown">
                      <span
                        class="bx bx-dots-vertical-rounded font-medium-3 dropdown-toggle nav-hide-arrow cursor-pointer"
                        data-toggle="dropdown"
                        aria-haspopup="true"
                        aria-expanded="false"
                        role="menu"
                      ></span>
                      <div
                        class="dropdown-menu dropdown-menu-right"
                        x-placement="bottom-end"
                        style="
                          position: absolute;
                          will-change: transform;
                          top: 0px;
                          left: 0px;
                          transform: translate3d(19px, 19px, 0px);
                        "
                      >
                        <a
                          v-show="location.status == '1'"
                          class="dropdown-item"
                          style="cursor: pointer"
                          @click.prevent="changeDefault(location.id)"
                          >Make Default</a
                        >
                        <a
                          class="dropdown-item"
                          style="cursor: pointer"
                          @click="editLocation(location.id)"
                        >
                          Update
                        </a>
                        <a
                          class="dropdown-item"
                          style="cursor: pointer"
                          @click.prevent="changeActivation(location.id, '1')"
                          >Enabled</a
                        >
                        <a
                          v-show="location.default != '1'"
                          class="dropdown-item"
                          style="cursor: pointer"
                          @click.prevent="changeActivation(location.id, '0')"
                          >Disabled</a
                        >
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
        </div>
            <div
              class="dataTables_paginate paging_simple_numbers text-right"
              id="table-extended-transactions_paginate"
            >
              <ul class="pagination">
                <li
                  style="cursor: pointer; padding-right: 0.2em"
                  class="paginate_button page-item previous"
                  @click="paginationWithUrl(pager.previous)"
                  :class="{ disabled: pager.previous == null }"
                  id="table-extended-transactions_previous"
                >
                  <a
                    aria-controls="table-extended-transactions"
                    data-dt-idx="0"
                    tabindex="0"
                    class="page-link"
                    >&lt;</a
                  >
                </li>
                <li
                  style="cursor: pointer; padding-right: 0.2em"
                  class="paginate_button page-item"
                  :class="{ active: n === page }"
                  v-for="n in pager.pageCount"
                  v-show="n >= page - 2 && n <= page + 2"
                  :key="'nav_id' + n"
                >
                  <a
                    aria-controls="table-extended-transactions"
                    @click="pagination(n)"
                    :data-dt-idx="n"
                    tabindex="0"
                    class="page-link"
                    >{{ n }}</a
                  >
                </li>
                <li
                  style="cursor: pointer; padding-right: 0.2em"
                  class="paginate_button page-item next"
                  :class="{ disabled: pager.next == null }"
                  id="table-extended-transactions_next"
                >
                  <a
                    aria-controls="table-extended-transactions"
                    @click="paginationWithUrl(pager.next)"
                    data-dt-idx="3"
                    tabindex="0"
                    class="page-link"
                    >&gt;</a
                  >
                </li>
              </ul>
            </div>
      </div>
    </div>
  </div>
</template>
<script>
import Toast from "../../library/Toast";

export default {
  name: "InventorySettingsLocation",
  data() {
    return {
      form: {
        name: "",
        business_name: "",
        street: "",
        city: "",
        state: "",
        zipcode: "",
        country: "",
        phone: "",
        email: "",
        fax: "",
        dealer_registration_number: "",
        tax_number: "",
        rin_number: "",
        default: "1",
        show_on_website: "1",
        address_bar: "",
        address_map_url: "",
      },
      location_id: null,
      title: "Add New Location",
      action: "Create",
      errors: [],
      locations: [],
      pager: {},

      page: 1,
    };
  },
  methods: {
    saveLocation() {
      const vm = this;
      let formData = new FormData();
      for (const key in this.form) {
        if (this.form.hasOwnProperty(key)) {
          formData.append(key, this.form[key]);
        }
      }

      let request_url = window.location.origin;
      let update_request = !isNaN(this.location_id) && this.location_id != null;

      request_url = update_request
        ? `${request_url}/api/business/location/update/${this.location_id}`
        : `${request_url}/api/business/location/create`;

      let request_message = update_request
        ? `Updating location details ...`
        : `Adding new location details ...`;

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
          this.resetForm();
          document.getElementById("locationModalClose").click();

          toast.success(data.success);
          toast.close();

          vm.pagination(1);
        })
        .catch((error) => {
          vm.$data.errors = error.response.data;

          let error_message = `There were some errors while submitting form.`;
          toast.fail(error_message);
          toast.close();
        });
    },
    editLocation(id) {
      const vm = this;
      let url = `${window.location.origin}/api/business/location/show/${id}`;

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

          this.location_id = data.id;
          this.action = "Update";
          this.title = "Update Location";

          jQuery("#locationModel").modal("show");
        })
        .catch(({ error }) => {
          let error_message = `Error in fetching location.`;
          const toast = new Toast("");
          toast.fire();
          toast.fail(error_message);
          toast.close();
        });
    },
    resetForm() {
      for (const key in this.form) {
        if (this.form.hasOwnProperty(key)) {
          this.form[key] = "";
        }
      }

      this.form.default = "1";
      this.form.show_on_website = "1";

      this.action = "Create";
      this.title = "Add New Location";
      this.errors = [];
    },
    locationsListing() {
      let request_url = window.location.origin + "/api/business/location";
      axios({
        method: "get",
        url: request_url,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      }).then(({ data }) => {
        this.locations = data.location_listing;
        this.pager = data.pager;
        this.pager.next =
          this.pager.next == null
            ? null
            : "/api" + this.pager.next.split("api")[1];
      });
    },
    pagination(n) {
      const vm = this;
      let url = window.location.origin;
      url += `/api/business/location?page=`;
      url += n;

      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        this.locations = response.data.location_listing;
        this.pager = response.data.pager;
        this.page = this.pager.currentPage;
        this.pager.next =
          this.pager.next == null
            ? null
            : "/api" + this.pager.next.split("api")[1];
        this.pager.previous =
          this.pager.previous == null
            ? null
            : "/api" + this.pager.previous.split("api")[1];
      });
    },
    paginationWithUrl(url) {
      const vm = this;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        this.locations = response.data.location_listing;
        this.pager = response.data.pager;
        this.page = this.pager.currentPage;
        this.pager.next =
          this.pager.next == null
            ? null
            : "/api" + this.pager.next.split("api")[1];
        this.pager.previous =
          this.pager.previous == null
            ? null
            : "/api" + this.pager.previous.split("api")[1];
      });
    },
    changeActivation(id, activation) {
      const vm = this;
      let url = window.location.origin;
      url += `/api/business/location/active/`;
      url += id;
      let formData = new FormData();
      formData.append("status", activation);

      let message = "Changing status for location...";
      const toast = new Toast(message);
      toast.fire();
      axios({
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      })
        .then(({ data }) => {
          let success_message = `Status changed for location.`;
          toast.success(success_message);
          toast.close();

          this.pagination(this.page);
        })
        .catch(({ error }) => {
          toast.success(`There was error in changing the status of location.`);
          toast.close();
        });
    },
    changeDefault(id) {
      const vm = this;
      let url = window.location.origin;
      url += `/api/business/location/default/`;
      url += id;
      let formData = new FormData();
      formData.append("default", 1);

      let message = "Changing default location...";
      const toast = new Toast(message);
      toast.fire();
      axios({
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      })
        .then(({ data }) => {
          let success_message = `Default location changed.`;
          toast.success(success_message);
          toast.close();

          this.pagination(this.page);
        })
        .catch(({ error }) => {
          toast.success(`There was error in changing the default location.`);
          toast.close();
        });
    },
    deleteLocation(id) {
      const vm = this;
      let url = window.location.origin;
      url += `/api/business/location/delete/`;
      url += id;

      let message = "Deleting location...";
      const toast = new Toast(message);
      toast.fire();

      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      })
        .then(({ data }) => {
          let success_message = `Location Has Been Deleted.`;
          toast.success(success_message);
          toast.close();

          if (this.page == 1) {
            this.pagination(this.page);
          } else if (this.page > 1) {
            if (this.locations.length == 1) {
              this.pagination(this.page - 1);
            } else {
              this.pagination(this.page);
            }
          }
          //this.pagination(this.page);
        })
        .catch(({ error }) => {
          let error_message = `Error in deleting location`;
          toast.fail(error_message);
          toast.close();
        });
    },
  },
  mounted() {
    this.locationsListing();

    const vm = this;
    jQuery("#locationModel").on("hidden.bs.modal", function () {
      vm.resetForm();
    });
  },
  beforeUnmount() {
    console.log("Destroy called");
  },
};
</script>
