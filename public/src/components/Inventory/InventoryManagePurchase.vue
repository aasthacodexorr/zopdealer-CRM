<template>
  <div
    class="tab-pane"
    id="inventory-purchase-panel"
    aria-labelledby="Inventory Purchase Panel"
    role="tabpanel"
  >
    <!-- form layout section start -->
    <section id="purchase-initial-section" class="pu-page">
      <div class="row match-height">
        <div class="col-md-12 col-12">
          <div class="card shadow-none mb-0">
            <div class="card-content">
              <div class="card-body pt-0">
                <form class="form form-horizontal webapp-form">
                  <div class="form-body">
                    <div class="row">
                      <div class="col-md-12 col-12 pu-slot pu-slot--basics">
                        <div class="m-width-s pu-card pu-card--basics">
                          <div class="row align-items-center">
                            <div class="col-md-3">
                              <label>Purchased On</label>
                            </div>
                            <div class="col-md-3 form-group">
                              <fieldset class="has-icon-left">
                                <date-picker
                                  v-model="form.purchase_date"
                                  :format="'MM/DD/YYYY'"
                                  :value-type="'MM/DD/YYYY'"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'purchase_date',
                                    ),
                                  }"
                                  @change="delete errors.purchase_date"
                                  :title="errors.purchase_date"
                                  :clearable="false"
                                ></date-picker>
                              </fieldset>
                            </div>
                            <div
                              class="col-md-6 form-group d-flex align-items-center"
                              v-show="inventory_purchase_id"
                            >
                              <a
                                :href="parseAttachmentUrl(form.url)"
                                class="btn btn-secondary p-50 text-uppercase"
                                target="_blank"
                                v-show="showAttachment(form.url)"
                                rel="noopener noreferrer"
                                style="
                                  padding-right: 0.8em;
                                  padding-left: 0.8em;
                                  cursor: pointer;
                                "
                              >
                                <i class="bx bx-file"></i> View File
                              </a>
                              <button
                                @click.prevent="
                                  deleteAttachmentConfirmation(form.url)
                                "
                                class="btn btn-danger text-uppercase"
                                target="_blank"
                                v-show="showAttachment(form.url)"
                                rel="noopener noreferrer"
                                style="
                                  padding-right: 0.8em;
                                  padding-left: 0.8em;
                                  cursor: pointer;
                                "
                              >
                                <i class="bx bx-trash-alt"></i>
                              </button>
                              <label
                                class="btn btn-secondary p-50 text-uppercase"
                                v-show="!showAttachment(form.url)"
                                :for="
                                  `inventory_expense_attachment_${inventory_purchase_id}`
                                "
                                style="
                                  padding-right: 0.8em;
                                  padding-left: 0.8em;
                                  cursor: pointer;
                                  color: #fff;
                                "
                              >
                                Upload File
                              </label>
                              <input
                                :id="
                                  `inventory_expense_attachment_${inventory_purchase_id}`
                                "
                                class="d-none"
                                type="file"
                                ref="attachment"
                                @change="
                                  savePurchaseAttachment(
                                    $event,
                                    inventory_purchase_id,
                                  )
                                "
                              />
                            </div>
                            <div class="w-100"></div>
                            <div class="col-md-3">
                              <label for="purchased_by">Purchased By</label>
                            </div>
                            <div class="col-md-3 form-group pu-by">
                              <!-- Dealership users; the user id is saved in purchased_by -->
                              <select
                                id="purchased_by"
                                class="custom-select"
                                :class="{
                                  'is-invalid': errors.hasOwnProperty(
                                    'purchased_by',
                                  ),
                                }"
                                v-model="form.purchased_by"
                                @change="delete errors.purchased_by"
                                :title="errors.purchased_by"
                              >
                                <option value="" disabled>-- Select Purchaser --</option>
                                <option
                                  v-for="user in allUsers"
                                  :key="user.user_id"
                                  :value="String(user.user_id)"
                                >
                                  {{ user.name }}
                                </option>
                              </select>
                            </div>

                            <div class="col-md-3">
                              <label>Plate No</label>
                            </div>
                            <div class="col-md-3 form-group">
                              <fieldset>
                                <input
                                  type="text"
                                  placeholder="Plate No"
                                  v-model="form.plate_number"
                                  class="form-control"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'plate_number',
                                    ),
                                  }"
                                  @change="delete errors.plate_number"
                                  :title="errors.plate_number"
                                />
                              </fieldset>
                            </div>
                            <div class="col-md-3">
                              <label>No of Keys</label>
                            </div>
                            <div class="col-md-3 form-group">
                              <fieldset>
                                <input
                                  type="text"
                                  placeholder="Key Count"
                                  v-model="form.key_count"
                                  class="form-control"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'key_count',
                                    ),
                                  }"
                                  @change="delete errors.key_count"
                                  :title="errors.key_count"
                                />
                              </fieldset>
                            </div>
                            <div class="col-md-3">
                              <label>Bought from Public or Company?</label>
                            </div>
                            <div class="col-md-9 form-group">
                              <div class="custom-control custom-switch">
                                <input
                                  type="checkbox"
                                  id="switchForPubOrCompanyFlag"
                                  v-model="form.purchase_from_flag"
                                  name="purchase_from_flag"
                                  true-value="1"
                                  false-value="0"
                                  checked="checked"
                                  class="custom-control-input"
                                />
                                <label
                                  for="switchForPubOrCompanyFlag"
                                  class="custom-control-label"
                                >
                                  <span class="switch-icon-left">COMP</span>
                                  <span class="switch-icon-right">PUB</span>
                                </label>
                              </div>
                            </div>
                            <div class="col-md-12 col-12">
                              <p class="alert alert-light mb-0 pu-info">
                                Vendor information in the section below doesn't
                                affect the Vendor information saved in Vendor
                                module.
                              </p>
                            </div>
                            <div class="col-12 pu-vendor-inline">
                              <div class="pu-vendor-row">
                            <div class="pu-vendor-select form-group">
                              <v-select
                                append-to-body
                                placeholder="Vendors List"
                                label="company_name"
                                :reduce="(company_name) => company_name.id"
                                v-model="selected_company"
                                clearable
                                :options="allVendors"
                              ></v-select>
                            </div>
                            <div class="pu-vendor-actions">
                              <router-link
                                tag="button"
                                :to="{ name: 'vendor-create' }"
                                class="btn btn-info"
                                exact
                              >
                                Add New Vendor
                              </router-link>
                              <button
                                @click="resetFormValues"
                                type="button"
                                class="btn btn-secondary"
                              >
                                Reset Vendor Details
                              </button>
                            </div>
                          </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div class="col-md-12 col-12 pu-slot pu-slot--seller">
                        <div class="m-width-s pu-card pu-card--seller">
                          <div class="row">
                            <h3 class="col-12 pu-card-title">
                              Who did you purchase this vehicle from ?
                            </h3>
                            <h5
                              class="col-12 text-danger pu-private"
                              style="font-size: 0.8em"
                            >
                              Note : This information is visible only to the
                              owner and managers. It is not shared with public
                              nor with staff.
                            </h5>
                            <div class="w-100"></div>
                            <div
                              :class="parseInt(form.purchase_from_flag) == 1 ? 'col-md-6 col-12 form-group' : 'col-md-12 col-12 form-group'"
                            >
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="Company Name"
                                  v-model="form.company_name"
                                  class="form-control"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'company_name',
                                    ),
                                  }"
                                  @change="delete errors.company_name"
                                  :title="errors.company_name"
                                />
                                <div class="form-control-position">
                                  <i class="bx bxs-factory font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div
                              class="col-md-6 col-12 form-group"
                              v-if="parseInt(form.purchase_from_flag) == 1"
                            >
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="MVDA #"
                                  v-model="form.mvda"
                                  class="form-control"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty('mvda'),
                                  }"
                                  @change="delete errors.mvda"
                                  :title="errors.mvda"
                                />
                                <div class="form-control-position">
                                  <i
                                    class="bx bxs-spreadsheet font-medium-3"
                                  ></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="w-100"></div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="First Name *"
                                  v-model="form.first_name"
                                  class="form-control"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'first_name',
                                    ),
                                  }"
                                  @change="delete errors.first_name"
                                  :title="errors.first_name"
                                />
                                <div class="form-control-position">
                                  <i class="bx bxs-user font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-4 col-xs-12 form-group">
                              <fieldset>
                                <input
                                  type="text"
                                  placeholder="Last Name"
                                  v-model="form.last_name"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'last_name',
                                    ),
                                  }"
                                  @change="delete errors.last_name"
                                  :title="errors.last_name"
                                  class="form-control"
                                />
                                <!-- <div class="form-control-position">
                                  <i class="bx bxs-user font-medium-3"></i>
                                </div> -->
                              </fieldset>
                            </div>
                            <div
                              class="col-md-4 col-xs-12 form-group"
                              v-if="parseInt(form.purchase_from_flag) == 1"
                            >
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="Salesperson Reg #"
                                  v-model="form.sales_person_registration"
                                  class="form-control"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'sales_person_registration',
                                    ),
                                  }"
                                  @change="
                                    delete errors.sales_person_registration
                                  "
                                  :title="errors.sales_person_registration"
                                />
                                <div class="form-control-position">
                                  <i
                                    class="bx bxs-spreadsheet font-medium-3"
                                  ></i>
                                </div>
                              </fieldset>
                            </div>
                            <!-- show option if public -->
                            <div
                              class="col-md-2"
                              v-show="parseInt(form.purchase_from_flag) == 0"
                            >
                              <label>DL or RIN</label>
                            </div>
                            <!-- show option if public -->
                            <div
                              class="col-md-2 form-group"
                              v-show="parseInt(form.purchase_from_flag) == 0"
                            >
                              <div class="custom-control custom-switch">
                                <input
                                  type="checkbox"
                                  id="dlOrRlSwitch"
                                  v-model="form.rin_or_dl_flag"
                                  name="rin_or_dl_flag"
                                  true-value="1"
                                  false-value="0"
                                  checked="checked"
                                  class="custom-control-input"
                                />
                                <label
                                  for="dlOrRlSwitch"
                                  class="custom-control-label"
                                >
                                  <span class="switch-icon-left">DL</span>
                                  <span class="switch-icon-right">RIN</span>
                                </label>
                              </div>
                            </div>
                            <div
                              class="col-md-6 col-xs-12 form-group"
                              v-if="parseInt(form.rin_or_dl_flag) == 1"
                            >
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="Driving License"
                                  v-model="form.driver_licence"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'driver_licence',
                                    ),
                                  }"
                                  @change="delete errors.driver_licence"
                                  :title="errors.driver_licence"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-id-card font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-6 col-xs-12 form-group" v-else>
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="RIN"
                                  v-model="form.rin"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty('rin'),
                                  }"
                                  @change="delete errors.rin"
                                  :title="errors.rin"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-id-card font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>

                            <div class="col-md-6 col-xs-12 form-group">
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="TAX"
                                  v-model="form.tax_number"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'tax_number',
                                    ),
                                  }"
                                  @change="delete errors.tax_number"
                                  :title="errors.tax_number"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-hash font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-6 col-xs-12 form-group">
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="Street Address"
                                  v-model="form.street_address"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'street_address',
                                    ),
                                  }"
                                  @change="delete errors.street_address"
                                  :title="errors.street_address"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-directions font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-6 col-xs-12 form-group">
                              <fieldset>
                                <input
                                  type="text"
                                  placeholder="APT No / Suite"
                                  v-model="form.apt"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty('apt'),
                                  }"
                                  @change="delete errors.apt"
                                  :title="errors.apt"
                                  class="form-control"
                                />
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <fieldset>
                                <input
                                  type="text"
                                  placeholder="City"
                                  v-model="form.city"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty('city'),
                                  }"
                                  @change="delete errors.city"
                                  :title="errors.city"
                                  class="form-control"
                                />
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <fieldset>
                                <input
                                  type="text"
                                  placeholder="Province"
                                  v-model="form.province"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'province',
                                    ),
                                  }"
                                  @change="delete errors.province"
                                  :title="errors.province"
                                  class="form-control"
                                />
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <fieldset>
                                <input
                                  type="text"
                                  placeholder="Country"
                                  v-model="form.country"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'country',
                                    ),
                                  }"
                                  @change="delete errors.country"
                                  :title="errors.country"
                                  class="form-control"
                                />
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="Postal Code"
                                  v-model="form.postal_code"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'postal_code',
                                    ),
                                  }"
                                  @change="delete errors.postal_code"
                                  :title="errors.postal_code"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bxs-map font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="Phone"
                                  v-model="form.phone"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'phone',
                                    ),
                                  }"
                                  @change="delete errors.phone"
                                  :title="errors.phone"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-phone font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="Mobile"
                                  v-model="form.mobile"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'mobile',
                                    ),
                                  }"
                                  @change="delete errors.mobile"
                                  :title="errors.mobile"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bxs-mobile font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="Fax"
                                  v-model="form.fax"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty('fax'),
                                  }"
                                  @change="delete errors.fax"
                                  :title="errors.fax"
                                  class="form-control"
                                />
                                <div class="form-control-position">
                                  <i class="bx bx-printer font-medium-3"></i>
                                </div>
                              </fieldset>
                            </div>
                            <div class="col-md-3 col-xs-12 form-group">
                              <fieldset class="has-icon-left">
                                <input
                                  type="text"
                                  placeholder="Email"
                                  v-model="form.email"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'email',
                                    ),
                                  }"
                                  @change="delete errors.email"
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
                      <!-- section for taxes : START -->
                      <div class="col-md-12 col-12 pu-slot pu-slot--pricing">
                        <div class="m-width-s pu-card pu-card--pricing">
                          <div class="row">
                            <h3 class="col-12 pu-card-title pu-title-ico">
                              <i class="bx bx-purchase-tag-alt"></i> Purchase Price
                            </h3>
                            <div class="col-md-3">
                              <div class="col-xs-12">
                                <label for="price">Purchase Price</label>
                              </div>
                              <div
                                class="col-xs-12 form-group"
                                style="position: relative"
                              >
                                <fieldset class="has-icon-left">
                                  <input
                                    type="text"
                                    placeholder="Purchase Price"
                                    class="form-control"
                                    id="price"
                                    v-model="form.price"
                                    :class="{
                                      'is-invalid': errors.hasOwnProperty(
                                        'price',
                                      ),
                                    }"
                                    @change="delete errors.price"
                                    :title="errors.price"
                                  />
                                  <div class="form-control-position">
                                    <i
                                      class="bx bxs-dollar-circle font-medium-3"
                                    ></i>
                                  </div>
                                </fieldset>
                              </div>
                            </div>
                            <div class="col-md-3">
                              <div class="col-xs-12">
                                <label for="discount">Discount</label>
                              </div>
                              <div
                                class="col-xs-12 form-group"
                                style="position: relative"
                              >
                                <fieldset class="has-icon-left">
                                  <input
                                    type="text"
                                    placeholder="Discount Price"
                                    class="form-control"
                                    id="discount"
                                    v-model="form.discount"
                                    :class="{
                                      'is-invalid': errors.hasOwnProperty(
                                        'discount',
                                      ),
                                    }"
                                    @change="delete errors.discount"
                                    :title="errors.discount"
                                  />
                                  <div class="form-control-position">
                                    <i
                                      class="bx bxs-discount font-medium-3"
                                    ></i>
                                  </div>
                                </fieldset>
                              </div>
                            </div>
                            <div class="col-md-3">
                              <div class="col-xs-12">
                                <label for="tax_type">Tax Type</label>
                              </div>
                              <div
                                class="col-xs-12 form-group"
                                style="position: relative"
                              >
                                <select
                                  id="tax_type"
                                  class="custom-select"
                                  v-model="form.tax_type"
                                  name="tax_type"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'tax_type',
                                    ),
                                  }"
                                  @change="delete errors.tax_type"
                                  :title="errors.tax_type"
                                >
                                  <option value="" selected disabled>
                                    Tax Type
                                  </option>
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
                            </div>
                            <!-- secondary tax type : START -->
                            <div class="col-md-3">
                              <div class="col-xs-12">
                                <label for="tax_type_secondary">Tax Type</label>
                              </div>
                              <div
                                class="col-xs-12 form-group"
                                style="position: relative"
                              >
                                <select
                                  id="tax_type_secondary"
                                  class="custom-select"
                                  v-model="form.tax_type_secondary"
                                  :disabled="!enableTaxEditing"
                                  name="tax_type_secondary"
                                  :class="{
                                    'is-invalid': errors.hasOwnProperty(
                                      'tax_type_secondary',
                                    ),
                                  }"
                                  @change="delete errors.tax_type_secondary"
                                  :title="errors.tax_type_secondary"
                                >
                                  <option value="" selected>Tax Type</option>
                                  <option
                                    :value="tax.name"
                                    v-for="tax in businessTaxSettings"
                                    :key="tax.name"
                                  >
                                    {{ tax.name }}
                                  </option>
                                </select>
                              </div>
                            </div>
                            <!-- secondary tax type : END -->
                            <div class="col-md-3">
                              <div class="col-xs-12">
                                <label for="tax_amount_total">Tax Amount</label>
                              </div>
                              <div
                                class="col-xs-12 form-group"
                                style="position: relative"
                              >
                                <fieldset class="has-icon-left">
                                  <input
                                    type="text"
                                    placeholder="Tax Amount"
                                    class="form-control"
                                    id="tax_amount_total"
                                    v-model="form.tax_amount_total"
                                    :readonly="enableTaxEditing"
                                    :class="{
                                      'is-invalid': errors.hasOwnProperty(
                                        'tax_amount_total',
                                      ),
                                    }"
                                    @change="delete errors.tax_amount_total"
                                    :title="errors.tax_amount_total"
                                  />
                                  <div class="form-control-position">
                                    <i
                                      class="bx bxs-dollar-circle font-medium-3"
                                    ></i>
                                  </div>
                                </fieldset>
                              </div>
                            </div>
                            <!--Total Amount : START -->
                            <div class="col-md-3">
                              <div class="col-xs-12">
                                <label for="total_purchase_amount"
                                  >Total Amount</label
                                >
                              </div>
                              <div
                                class="col-xs-12 form-group"
                                style="position: relative"
                              >
                                <fieldset class="has-icon-left">
                                  <input
                                    type="text"
                                    placeholder="Total Amount"
                                    class="form-control"
                                    id="total_purchase_amount"
                                    v-model="sub_total"
                                    disabled
                                  />
                                  <div class="form-control-position">
                                    <i
                                      class="bx bxs-dollar-circle font-medium-3"
                                    ></i>
                                  </div>
                                </fieldset>
                              </div>
                            </div>
                            <!--Total Amount : END-->
                          </div>
                        </div>
                      </div>
                      <!-- section for taxes : END -->
                      <!-- additional information about transfer : START -->
                      <!-- section for taxes : START -->
                      <div class="col-md-12 col-12 pu-slot pu-slot--status">
                        <div class="m-width-s pu-card pu-card--status">
                          <h3 class="pu-card-title pu-title-ico pu-status-title">
                            <i class="bx bx-layer"></i> Ownership &amp; Liens
                          </h3>
                          <div class="pu-steps">
                            <div class="pu-step" :class="{ 'is-done': form.has_been_paid_for == '1' }">
                              <button
                                type="button"
                                class="pu-dot"
                                :title="form.has_been_paid_for == '1' ? 'Click to mark as not done' : 'Not done'"
                                @click.prevent="form.has_been_paid_for = form.has_been_paid_for == '1' ? '0' : '1'"
                              ><i class="bx bx-check"></i></button>
                              <div class="pu-step-main">
                                <div class="pu-step-title">Has Been Paid For?</div>
                                <div class="pu-step-sub" v-if="form.has_been_paid_for == '1'">
                                <div class="pu-datewrap">
                                  <span class="pu-date-text">{{ fmtDate(form.payment_date) }}</span>
                                  <date-picker
                                  v-model="form.payment_date"
                                  :format="'MM/DD/YYYY'"
                                  :value-type="'MM/DD/YYYY'"
                                  :class="{ 'is-invalid': errors.hasOwnProperty('payment_date') }"
                                  @change="delete errors.payment_date"
                                  :title="errors.payment_date"
                                ></date-picker>
                                </div>
                              </div>
                                
                              </div>
                              <div class="pu-step-side">
                                <template v-if="form.has_been_paid_for == '1'">
                                  <div class="pu-doc">
                                <a
                                  v-if="showAttachment(form.purchase_receipt_url)"
                                  :href="parseAttachmentUrl(form.purchase_receipt_url)"
                                  class="pu-ibtn"
                                  title="View file"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                ><i class="bx bx-file"></i></a>
                                <button
                                  v-if="showAttachment(form.purchase_receipt_url)"
                                  type="button"
                                  class="pu-ibtn pu-ibtn--danger"
                                  title="Delete file"
                                  @click.prevent="deleteAttachmentConfirmation(form.purchase_receipt_url)"
                                ><i class="bx bx-trash-alt"></i></button>
                                <label
                                  v-else
                                  class="pu-ibtn"
                                  title="Upload file"
                                  :for="`inventory_expense_attachment_purchase_receipt_url`"
                                ><i class="bx bx-upload"></i></label>
                                <input
                                  :id="`inventory_expense_attachment_purchase_receipt_url`"
                                  class="d-none"
                                  type="file"
                                  ref="attachment"
                                  @change="savePurchaseAttachment($event, inventory_purchase_id, 'PURCHASE_RECEIPT')"
                                />
                              </div>
                                </template>
                                <button
                                  v-else
                                  type="button"
                                  class="pu-mark"
                                  @click.prevent="markStepComplete('has_been_paid_for', 'payment_date')"
                                >Mark Complete</button>
                              </div>
                            </div>
                            <div class="pu-step" :class="{ 'is-done': form.has_title_been_received == '1' }">
                              <button
                                type="button"
                                class="pu-dot"
                                :title="form.has_title_been_received == '1' ? 'Click to mark as not done' : 'Not done'"
                                @click.prevent="form.has_title_been_received = form.has_title_been_received == '1' ? '0' : '1'"
                              ><i class="bx bx-check"></i></button>
                              <div class="pu-step-main">
                                <div class="pu-step-title">Title Received?</div>
                                <div class="pu-step-sub" v-if="form.has_title_been_received == '1'">
                                <div class="pu-datewrap">
                                  <span class="pu-date-text">{{ fmtDate(form.title_received_date) }}</span>
                                  <date-picker
                                  v-model="form.title_received_date"
                                  :format="'MM/DD/YYYY'"
                                  :value-type="'MM/DD/YYYY'"
                                  :class="{ 'is-invalid': errors.hasOwnProperty('title_received_date') }"
                                  @change="delete errors.title_received_date"
                                  :title="errors.title_received_date"
                                ></date-picker>
                                </div>
                              </div>
                                
                              </div>
                              <div class="pu-step-side">
                                <template v-if="form.has_title_been_received == '1'">
                                  <div class="pu-doc">
                                <a
                                  v-if="showAttachment(form.ownership_title_url)"
                                  :href="parseAttachmentUrl(form.ownership_title_url)"
                                  class="pu-ibtn"
                                  title="View file"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                ><i class="bx bx-file"></i></a>
                                <button
                                  v-if="showAttachment(form.ownership_title_url)"
                                  type="button"
                                  class="pu-ibtn pu-ibtn--danger"
                                  title="Delete file"
                                  @click.prevent="deleteAttachmentConfirmation(form.ownership_title_url)"
                                ><i class="bx bx-trash-alt"></i></button>
                                <label
                                  v-else
                                  class="pu-ibtn"
                                  title="Upload file"
                                  :for="`inventory_expense_attachment_ownership_title_url`"
                                ><i class="bx bx-upload"></i></label>
                                <input
                                  :id="`inventory_expense_attachment_ownership_title_url`"
                                  class="d-none"
                                  type="file"
                                  ref="attachment"
                                  @change="savePurchaseAttachment($event, inventory_purchase_id, 'OWNERSHIP_TITLE')"
                                />
                              </div>
                                </template>
                                <button
                                  v-else
                                  type="button"
                                  class="pu-mark"
                                  @click.prevent="markStepComplete('has_title_been_received', 'title_received_date')"
                                >Mark Complete</button>
                              </div>
                            </div>
                            <div class="pu-step" :class="{ 'is-done': form.has_title_been_transferred == '1' }">
                              <button
                                type="button"
                                class="pu-dot"
                                :title="form.has_title_been_transferred == '1' ? 'Click to mark as not done' : 'Not done'"
                                @click.prevent="form.has_title_been_transferred = form.has_title_been_transferred == '1' ? '0' : '1'"
                              ><i class="bx bx-check"></i></button>
                              <div class="pu-step-main">
                                <div class="pu-step-title">Title Transferred?</div>
                                <div class="pu-step-sub" v-if="form.has_title_been_transferred == '1'">
                                <div class="pu-datewrap">
                                  <span class="pu-date-text">{{ fmtDate(form.title_transfer_date) }}</span>
                                  <date-picker
                                  v-model="form.title_transfer_date"
                                  :format="'MM/DD/YYYY'"
                                  :value-type="'MM/DD/YYYY'"
                                  :class="{ 'is-invalid': errors.hasOwnProperty('title_transfer_date') }"
                                  @change="delete errors.title_transfer_date"
                                  :title="errors.title_transfer_date"
                                ></date-picker>
                                </div>
                              </div>
                                <input
                                  v-if="form.has_title_been_transferred == '1'"
                                  type="text"
                                  placeholder="Permit Number"
                                  v-model="form.permit_number"
                                  :class="{ 'is-invalid': errors.hasOwnProperty('permit_number') }"
                                  @change="delete errors.permit_number"
                                  :title="errors.permit_number"
                                  class="form-control pu-mini"
                                />
                              </div>
                              <div class="pu-step-side">
                                <template v-if="form.has_title_been_transferred == '1'">
                                  <div class="pu-doc">
                                <a
                                  v-if="showAttachment(form.title_transfer_proof_url)"
                                  :href="parseAttachmentUrl(form.title_transfer_proof_url)"
                                  class="pu-ibtn"
                                  title="View file"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                ><i class="bx bx-file"></i></a>
                                <button
                                  v-if="showAttachment(form.title_transfer_proof_url)"
                                  type="button"
                                  class="pu-ibtn pu-ibtn--danger"
                                  title="Delete file"
                                  @click.prevent="deleteAttachmentConfirmation(form.title_transfer_proof_url)"
                                ><i class="bx bx-trash-alt"></i></button>
                                <label
                                  v-else
                                  class="pu-ibtn"
                                  title="Upload file"
                                  :for="`inventory_expense_attachment_title_transfer_proof_url`"
                                ><i class="bx bx-upload"></i></label>
                                <input
                                  :id="`inventory_expense_attachment_title_transfer_proof_url`"
                                  class="d-none"
                                  type="file"
                                  ref="attachment"
                                  @change="savePurchaseAttachment($event, inventory_purchase_id, 'TITLE_TRANSFER_PROOF')"
                                />
                              </div>
                                </template>
                                <button
                                  v-else
                                  type="button"
                                  class="pu-mark"
                                  @click.prevent="markStepComplete('has_title_been_transferred', 'title_transfer_date')"
                                >Mark Complete</button>
                              </div>
                            </div>
                            <div class="pu-step pu-step--select" :class="{ 'is-done': form.has_lien == '1' || form.has_lien == '2' }">
                              <span class="pu-dot pu-dot--static"><i class="bx bx-check"></i></span>
                              <div class="pu-step-main">
                                <div class="pu-step-title">Has Lien?</div>
                                <div class="pu-step-sub" v-if="form.has_lien == '1'">
                                  <input
                                    type="text"
                                    placeholder="Lien Amount"
                                    v-model="form.lien_amount"
                                    :class="{ 'is-invalid': errors.hasOwnProperty('lien_amount') }"
                                    @change="delete errors.lien_amount"
                                    :title="errors.lien_amount"
                                    class="form-control pu-mini"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Lien Holder Name"
                                    v-model="form.lien_holder_name"
                                    :class="{ 'is-invalid': errors.hasOwnProperty('lien_holder_name') }"
                                    @change="delete errors.lien_holder_name"
                                    :title="errors.lien_holder_name"
                                    class="form-control pu-mini"
                                  />
                                </div>
                              </div>
                              <div class="pu-step-side">
                                <select
                                  id="has_lien"
                                  class="custom-select pu-select"
                                  v-model="form.has_lien"
                                  name="has_lien"
                                  :class="{ 'is-invalid': errors.hasOwnProperty('has_lien') }"
                                  @change="delete errors.has_lien"
                                  :title="errors.has_lien"
                                >
                                  <option value="0">Not Selected</option>
                                  <option value="2">No</option>
                                  <option value="1">Yes</option>
                                </select>
                              </div>
                            </div>
                            <div class="pu-step" :class="{ 'is-done': form.lien_has_been_paid == '1' }">
                              <button
                                type="button"
                                class="pu-dot"
                                :title="form.lien_has_been_paid == '1' ? 'Click to mark as not done' : 'Not done'"
                                @click.prevent="form.lien_has_been_paid = form.lien_has_been_paid == '1' ? '0' : '1'"
                              ><i class="bx bx-check"></i></button>
                              <div class="pu-step-main">
                                <div class="pu-step-title">Lien Paid?</div>
                                <div class="pu-step-sub" v-if="form.lien_has_been_paid == '1'">
                                <div class="pu-datewrap">
                                  <span class="pu-date-text">{{ fmtDate(form.lien_paid_date) }}</span>
                                  <date-picker
                                  v-model="form.lien_paid_date"
                                  :format="'MM/DD/YYYY'"
                                  :value-type="'MM/DD/YYYY'"
                                  :class="{ 'is-invalid': errors.hasOwnProperty('lien_paid_date') }"
                                  @change="delete errors.lien_paid_date"
                                  :title="errors.lien_paid_date"
                                ></date-picker>
                                </div>
                              </div>
                                
                              </div>
                              <div class="pu-step-side">
                                <template v-if="form.lien_has_been_paid == '1'">
                                  <div class="pu-doc">
                                <a
                                  v-if="showAttachment(form.lien_paid_proof_url)"
                                  :href="parseAttachmentUrl(form.lien_paid_proof_url)"
                                  class="pu-ibtn"
                                  title="View file"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                ><i class="bx bx-file"></i></a>
                                <button
                                  v-if="showAttachment(form.lien_paid_proof_url)"
                                  type="button"
                                  class="pu-ibtn pu-ibtn--danger"
                                  title="Delete file"
                                  @click.prevent="deleteAttachmentConfirmation(form.lien_paid_proof_url)"
                                ><i class="bx bx-trash-alt"></i></button>
                                <label
                                  v-else
                                  class="pu-ibtn"
                                  title="Upload file"
                                  :for="`inventory_expense_attachment_lien_paid_proof_url`"
                                ><i class="bx bx-upload"></i></label>
                                <input
                                  :id="`inventory_expense_attachment_lien_paid_proof_url`"
                                  class="d-none"
                                  type="file"
                                  ref="attachment"
                                  @change="savePurchaseAttachment($event, inventory_purchase_id, 'LIEN_PAID_PROOF')"
                                />
                              </div>
                                </template>
                                <button
                                  v-else
                                  type="button"
                                  class="pu-mark"
                                  @click.prevent="markStepComplete('lien_has_been_paid', 'lien_paid_date')"
                                >Mark Complete</button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- additional information about transfer : END -->
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <!-- Initial Section END -->
  </div>
</template>
<script>
import DatePicker from "../Common/DatePickerAdapter.vue";
import "vue-datepicker-next/index.css";
import vSelect from "vue-select";
import { mapGetters, mapActions } from "vuex";

import Toast from "../../library/Toast";

export default {
  name: "InventoryManagePurchase",
  components: {
    "v-select": vSelect,
    DatePicker,
  },
  watch: {
    // Tells the page whether Purchase has unsaved changes
    purchaseStateText(text) {
      if (this.purchase_snapshot === null) return;
      Event.fire("inventory_tab_dirty", { tab: "purchase", dirty: text !== this.purchase_snapshot });
    },
    businessTaxSettings: function(newVal, oldVal) {
      if (this.load == true && this.inventory_purchase_id == null) {
        let selected_tax = this.businessTaxSettings.filter(
          (tax) => tax.default == "1",
        );

        console.log(selected_tax);
        if (selected_tax.length > 0) {
          this.form.tax_type = selected_tax[0].name;

          if (selected_tax.length > 1) {
            this.form.tax_type_secondary = selected_tax[1].name;
          }
          // Default taxes are not a change by the user
          if (this.purchase_snapshot !== null) this.markPurchaseSaved();
        }
      }

      this.load = false;
    },
    listenToCalculatorChanges: function(newVal, oldVal) {
      Event.fire("change_inventory_purchase", this.form);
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
    "form.purchase_from_flag": function(newVal, oldVal) {
      if (parseInt(newVal) == 1) {
        this.form.rin_or_dl_flag = 0;
        this.form.driver_licence = "";
      } else if (parseInt(newVal) == 0) {
        this.form.rin_or_dl_flag = 1;
        this.form.rin = "";
      }
    },
    selected_company: function(newVal, oldVal) {
      if (newVal != oldVal) {
        if (!isNaN(newVal) && newVal != "null") {
          this.getVendor(newVal);
        }
      }
    },
  },
  data() {
    return {
      // Saved state for the Save button (enabled only after a change)
      purchase_snapshot: null,
      errors: [],
      selected_company: "",
      inventory_purchase_data_available: false,
      inventory_purchase_id: null,
      load: true,
      form: {
        purchase_date: "",
        purchase_from_flag: 1,
        company_name: "",
        first_name: "",
        last_name: "",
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
        plate_number: "",
        key_count: "",
        rin_or_dl_flag: 0,
        tax_override_flag: 0,
        price: 0,
        discount: 0,
        tax_amount: 0,
        tax_percentage: 0,
        tax_type: "",
        tax_type_secondary: "",
        tax_amount_secondary: 0,
        tax_percentage_secondary: 0,
        tax_amount_total: 0,
        mvda: "",
        sales_person_registration: "",
        url: "",
        has_been_paid_for: 0,
        has_title_been_received: 0,
        has_title_been_transferred: 0,
        payment_date: null,
        title_transfer_date: null,
        title_received_date: null,
        has_lien: 0,
        lien_amount: 0,
        lien_holder_name: "",
        lien_has_been_paid: 0,
        lien_paid_date: null,
        purchase_receipt_url: "",
        ownership_title_url: "",
        title_transfer_proof_url: "",
        lien_paid_proof_url: "",
        permit_number: "",
        purchased_by: ""
      },
      sub_total: 0,
    };
  },
  computed: {
    ...mapGetters("configuration", ["businessTaxSettings"]),
    ...mapGetters("vendor", ["allVendors"]),
    ...mapGetters("users", ["allUsers"]),
    // Form values without the attachment links (attachments are saved straight away)
    purchaseStateText() {
      const skip = ["url", "purchase_receipt_url", "ownership_title_url", "title_transfer_proof_url", "lien_paid_proof_url"];
      const copy = {};
      Object.keys(this.form || {}).forEach((key) => {
        if (!skip.includes(key)) copy[key] = this.form[key];
      });
      return JSON.stringify(copy);
    },
    updateView() {
      return this.$route.params.id && this.$route.name == "inventory-update";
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
    listenToCalculatorChanges() {
      return (
        parseFloat(this.form.price) +
        parseFloat(this.form.discount) +
        parseFloat(this.form.tax_percentage) +
        parseFloat(this.form.tax_amount)
      );
    },
    calculateSubTotal: {
      get: function() {
        let price =
          !isNaN(this.form.price) && this.form.price != ""
            ? this.form.price
            : 0;
        this.form.price = price;

        price = parseFloat(price);
        let quantity = 1;
        this.form.quantity = quantity;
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

        this.sub_total = sub_total;
      },
    },
  },
  methods: {
    // Current values become the saved state (after the values and calculations have settled)
    markPurchaseSaved() {
      this.$nextTick(() => {
        setTimeout(() => {
          this.purchase_snapshot = this.purchaseStateText;
          Event.fire("inventory_tab_dirty", { tab: "purchase", dirty: false });
        }, 300);
      });
    },
    ...mapActions("configuration", ["getBusinessTaxSettings"]),
    ...mapActions("vendor", ["getAllVendors"]),
    ...mapActions("users", ["getAllUsers"]),
    // Ownership & Liens: "Mark Complete" turns the step on and stamps today's date when none is set
    fmtDate(value) {
      const m = moment(value, "MM/DD/YYYY", true);
      return m.isValid() ? m.format("MMM D, YYYY") : value || "";
    },
    markStepComplete(flag, date_field) {
      this.form[flag] = "1";
      if (date_field && !this.form[date_field]) {
        this.form[date_field] = moment(new Date()).format("MM/DD/YYYY");
      }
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
    async savePurchaseAttachment(event, id, sub_module = "PURCHASE") {
      const vm = this;
      let attachment = event.target.files[0];

      let formData = new FormData();
      formData.append("module", "INVENTORY");
      formData.append("sub_module", sub_module);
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
            vm.getInventoryPurchaseData(vm.$route.params.id, true);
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
    async deletePurchaseAttachment(url) {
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
            vm.getInventoryPurchaseData(vm.$route.params.id, true);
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
      const vm = this;
      await this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Cancel",
        confirmButtonText: "Confirm",
        toast: false,
        position: "center",
        text: "Please confirm if you want to delete the attachment.",
      }).then((result) => {
        console.log(result);
        if (result.isDismissed) {
        } else if (result.isConfirmed) {
          (async () => {
            await vm.deletePurchaseAttachment(url);
          })();
        }
      });
    },
    resetFormValues() {
      this.form.company_name = "";
      this.form.first_name = "";
      this.form.last_name = "";
      this.form.rin = "";
      this.form.tax_number = "";
      this.form.street_address = "";
      this.form.apt = "";
      this.form.city = "";
      this.form.province = "";
      this.form.postal_code = "";
      this.form.country = "";
      this.form.phone = "";
      this.form.fax = "";
      this.form.mobile = "";
      this.form.email = "";
      this.form.driver_licence = "";
      this.form.mvda = "";
      this.form.sales_person_registration = "";
      this.selected_company = "";
      this.errors = [];
      this.form.has_been_paid_for = this.form.has_title_been_received = this.form.has_title_been_transferred = 0;
      this.form.payment_date = this.form.title_transfer_date = this.form.title_received_date = null;
      this.form.has_lien = this.form.lien_amount = this.form.lien_has_been_paid = 0;
      this.form.lien_holder_name = "";
      this.form.permit_number = "";
      this.form.lien_paid_date = null;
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
          this.errors = [];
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
          vm.resetFormValues();
        });
    },
    getInventoryPurchaseData(inventory_id, only_file_attributes = false) {
      const vm = this;
      axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/inventory/" +
          inventory_id +
          "/purchase",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          if (data["id"] != null) {
            this.inventory_purchase_data_available = true;
          }

          for (const key in this.form) {
            if (only_file_attributes) {
              if (
                ![
                  "url",
                  "purchase_receipt_url",
                  "ownership_title_url",
                  "title_transfer_proof_url",
                  "lien_paid_proof_url",
                ].includes(key)
              ) {
                continue;
              }
            }
            if (this.form.hasOwnProperty(key) && data.hasOwnProperty(key)) {
              this.form[key] = data[key];
            }
          }

          if (only_file_attributes) {
            return;
          }

          // Nobody chosen yet = the "-- Select Purchaser --" option
          if (!only_file_attributes) {
            const purchaser = data.purchased_by;
            this.form.purchased_by = purchaser && purchaser != "null" && purchaser != "0" ? String(purchaser) : "";
          }

          let purchase_date = moment(data.purchase_date);

          this.form.purchase_date = purchase_date.isValid()
            ? purchase_date.format("MM/DD/YYYY")
            : moment(new Date()).format("MM/DD/YYYY");

          let payment_date = moment(data.payment_date);

          this.form.payment_date = payment_date.isValid()
            ? payment_date.format("MM/DD/YYYY")
            : null;

          let title_transfer_date = moment(data.title_transfer_date);

          this.form.title_transfer_date = title_transfer_date.isValid()
            ? title_transfer_date.format("MM/DD/YYYY")
            : null;

          let title_received_date = moment(data.title_received_date);

          this.form.title_received_date = title_received_date.isValid()
            ? title_received_date.format("MM/DD/YYYY")
            : null;

          let lien_paid_date = moment(data.lien_paid_date);

          this.form.lien_paid_date = lien_paid_date.isValid()
            ? lien_paid_date.format("MM/DD/YYYY")
            : null;

          this.inventory_purchase_id = data["id"];
          this.markPurchaseSaved();
        })
        .catch(({ response }) => {
          console.log(response);
          if (!only_file_attributes) this.markPurchaseSaved();
        });
    },
    saveInventoryPurchaseData() {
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
        !isNaN(this.inventory_purchase_id) &&
        this.inventory_purchase_id != null;

      //success message setting
      let success_message = update_request
        ? `Inventory purchase details updated.`
        : `Inventory purchase details added.`;

      //api setting
      request_url = update_request
        ? `${request_url}/api/business/inventory/${this.$route.params.id}/purchase/update/${this.inventory_purchase_id}`
        : `${request_url}/api/business/inventory/${this.$route.params.id}/purchase`;

      //message during request
      let request_message = update_request
        ? `Updating inventory purchase details ...`
        : `Adding new inventory purchase details ...`;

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
          vm.getInventoryPurchaseData(vm.$route.params.id);

          setTimeout(function() {
            Event.fire("save_complete", data);
          }, 2000);
        })
        .catch(function(error) {
          let update_request =
            !isNaN(vm.inventory_purchase_id) &&
            vm.inventory_purchase_id != null;

          let error_message = update_request
            ? "There were errors while updating the inventory purchase details."
            : "There were some errors while adding inventory purchase details.";

          vm.$data.errors = error.response.data;

          toast.fail(error_message);
          toast.close();

          setTimeout(function() {
            Event.fire("save_complete", null);
          }, 2000);
        });
    },
  },
  created() {
    const vm = this;
    this.form.purchase_date = moment(new Date()).format("MM/DD/YYYY");
    this.getBusinessTaxSettings();
    this.getAllVendors();
    this.getAllUsers();

    if (vm.updateView) {
      vm.getInventoryPurchaseData(this.$route.params.id);
    }
  },
  mounted() {
    const vm = this;

    Event.listen("save_inventory_purchase", (data) => {
      vm.saveInventoryPurchaseData();
      vm.$helpers.gTagClickEvent(
        vm,
        "zd_action",
        "inventory",
        "purchase",
        "save",
      );
    });
  },
  beforeUnmount() {
    Event.vue.$off("save_complete", null);
  },
};
</script>
<style lang="scss">
#purchase-initial-section .vdpComponent input {
  padding-left: 2.2em !important;
  line-height: 1.4;
  color: #475f7b;
  background-color: #ffffff;
  background-clip: padding-box;
  border: 1px solid #dfe3e7;
  border-radius: 0.267rem;
}

input:read-only {
  background: #eee !important;
}

/* ==========================================================================
   Inventory — Purchase tab redesign (look only; markup/fields unchanged).
   ========================================================================== */
#purchase-initial-section.pu-page {
  padding: 8px 20px 96px;
  color: #0f172a;

  > .row > [class*="col-"] > .card,
  > .row > [class*="col-"] > .card > .card-content > .card-body {
    background: transparent;
    padding-left: 0;
    padding-right: 0;
  }

  /* each existing block becomes a card */
  .pu-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 18px 20px 6px;
    margin-bottom: 16px;
    max-width: none;
    > .row { margin-left: -8px; margin-right: -8px; }
    > .row > [class*="col-"] { padding-left: 8px; padding-right: 8px; }
  }
  .pu-card--vendor {
    padding: 16px 20px;
    .pu-vendor-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      width: 100%;
    }
    .pu-vendor-select {
      flex: 0 1 300px;
      width: 100%;
      max-width: 300px;
      min-width: 220px;
      margin-bottom: 0;
    }
    .pu-vendor-actions {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      flex-shrink: 0;
    }
  }
  .pu-card--basics .vdpComponent {
    display: block;
    width: 100%;
    input { width: 100%; }
  }
  .pu-card--basics label.btn-secondary {
    margin-bottom: 0;
  }
  .pu-card--pricing,
  .pu-card--status { padding-top: 16px; }

  .pu-card-title {
    width: 100%;
    margin: 0 0 4px;
    padding: 0 8px;
    font-size: 17.16px;
    font-weight: 600;
    color: #0f172a;
  }

  /* labels */
  label:not(.custom-control-label):not(.btn) {
    font-size: 13.12px;
    font-weight: 500;
    color: #475569;
    text-transform: none;
    letter-spacing: 0;
    margin-bottom: 6px;
  }
  .pu-card--basics > .row > .col-md-4 > label,
  .pu-card--basics > .row > .col-md-3 > label,
  .pu-card--status > .row > .col-md-4 > label,
  .pu-card--status > .row > .col-md-3 > label,
  .pu-card--seller > .row > .col-md-2 > label {
    font-size: 14.13px;
    color: #1e293b;
    line-height: 38px;
    margin: 0;
  }

  /* inputs / selects */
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
    &.is-invalid { border-color: #ef4444; }
    &:disabled { background: #f8fafc; }
  }
  /* Icon in the middle of the field (the theme pushes it 3px down) */
  .has-icon-left .form-control-position {
    top: 0;
    height: 38px;
    line-height: 38px;
    color: #94a3b8;
  }
  .has-icon-left .form-control-position i { top: 0; line-height: 38px; }

  /* total amount stands out */
  #total_purchase_amount {
    font-weight: 600;
    color: #1d4ed8;
    background: #eff6ff !important;
    border-color: #bfdbfe;
  }
  .pu-card--pricing label[for="total_purchase_amount"] { color: #1d4ed8; }

  /* vendor picker */
  .v-select .vs__dropdown-toggle {
    min-height: 38px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
  }

  /* toggles */
  .custom-switch { min-height: 38px; display: flex; align-items: center; }

  /* buttons (existing inline padding kept, look refreshed) */
  .btn {
    height: 38px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    border-radius: 8px;
    font-size: 14.13px;
    font-weight: 500;
    text-transform: none !important;
    letter-spacing: 0;
    box-shadow: none !important;
    vertical-align: middle !important;
    i { position: static; top: 0; font-size: 17.16px; }
  }
  .btn-secondary {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    color: #334155 !important;
    &:hover { background: #f8fafc !important; border-color: #cbd5e1 !important; }
  }
  label.btn-secondary {
    border-style: dashed !important;
    color: #2563eb !important;
    &::before {
      font-family: "boxicons";
      content: "\eb01";
      font-size: 17.16px;
    }
    &:hover { background: #eff6ff !important; border-color: #93c5fd !important; }
  }
  .btn-danger {
    width: 38px;
    padding: 0 !important;
    margin-left: 4px;
    background: #ffffff !important;
    border: 1px solid #fecaca !important;
    color: #dc2626 !important;
    &:hover { background: #fef2f2 !important; }
  }
  .btn-info {
    background: #2563eb !important;
    border: 1px solid #2563eb !important;
    color: #ffffff !important;
    &:hover { background: #1d4ed8 !important; }
  }

  /* notices */
  .pu-info {
    display: flex;
    align-items: center;
    width: 100%;
    gap: 8px;
    margin: 4px 0 12px !important;
    padding: 10px 14px;
    border: 1px solid #bfdbfe;
    border-radius: 10px;
    background: #eff6ff !important;
    color: #1e40af !important;
    font-size: 14.13px;
    opacity: 1;
    &::before {
      font-family: "boxicons";
      content: "\eabf";
      font-size: 18.17px;
    }
  }
  .pu-private {
    width: 100%;
    margin: 0 8px 14px;
    padding: 0;
    font-size: 13.12px !important;
    font-weight: 500;
    color: #b91c1c !important;
  }

  /* status block: each question row separated */
  .pu-card--status > .row > .w-100 {
    height: 1px;
    margin: 4px 8px 14px;
    background: #f1f5f9;
  }
}

/* ===== Purchase tab: new layout (left forms | right Ownership & Liens) ===== */
#purchase-initial-section.pu-page {
  .form-body > .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 350px;
    gap: 14px;
    margin: 0;
    align-items: start;
    > .pu-slot { width: auto; max-width: none; padding: 0; flex: none; min-width: 0; }
    .pu-card { margin-bottom: 0; }
  }
  .pu-slot--basics,
  .pu-slot--vendor { grid-column: 1 / 3; }
  .pu-slot--seller { grid-column: 1; }
  .pu-slot--pricing { grid-column: 2; }
  .pu-slot--status { grid-column: 3; grid-row: 1 / span 3; position: sticky; top: 8px; }

  @media (max-width: 1299.98px) {
    .form-body > .row { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
    .pu-slot--status { grid-column: 1 / 3; grid-row: auto; position: static; }
  }
  @media (max-width: 899.98px) {
    .form-body > .row { grid-template-columns: minmax(0, 1fr); }
    .pu-slot--basics, .pu-slot--vendor, .pu-slot--seller, .pu-slot--pricing, .pu-slot--status { grid-column: 1; }
  }

  /* Seller card: two columns of fields */
  .pu-card--seller > .row {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 12px; margin: 0;
    > [class*="col-"] { width: auto; max-width: none; flex: none; padding: 0; min-width: 0; }
    > .w-100 { display: none; }
    > .pu-card-title, > .pu-private { grid-column: 1 / -1; }
    > .col-md-12 { grid-column: 1 / -1; }
  }

  /* Purchase Price card: two columns, total across both */
  .pu-card--pricing > .row {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 14px; margin: 0;
    > [class*="col-"] { width: auto; max-width: none; flex: none; padding: 0; min-width: 0; }
    > .pu-card-title { grid-column: 1 / -1; }
  }
  .pu-title-ico { display: flex; align-items: center; gap: 10px; padding: 0 !important; margin-bottom: 10px !important;
    i { font-size: 24px; color: #334155; } }

  /* Ownership & Liens timeline */
  .pu-card--status { padding: 16px 18px; }
  .pu-steps { position: relative; display: flex; flex-direction: column; }
  .pu-step { position: relative; display: grid; grid-template-columns: 29px minmax(0, 1fr) auto; gap: 12px; align-items: start; padding: 10px 0 14px;
    &:not(:last-child)::before { content: ""; position: absolute; left: 14px; top: 35px; bottom: -6px; width: 2px; background: #dbe3ec; }
    &.is-done:not(:last-child)::before { background: #22c55e; } }
  .pu-dot { width: 29px; height: 29px; border-radius: 50%; border: 2px solid #cbd5e1; background: #fff; color: transparent; display: inline-flex; align-items: center; justify-content: center; padding: 0; cursor: pointer; font-size: 18px; z-index: 1;
    &--static { cursor: default; } }
  .pu-step.is-done .pu-dot { background: #22c55e; border-color: #22c55e; color: #fff; }
  .pu-step-title { font-weight: 700; font-size: 14.13px; line-height: 29px; color: #0f172a; }
  .pu-step-sub { display: flex; flex-direction: column; gap: 6px; margin-top: 2px; }
  .pu-step-side { display: flex; align-items: center; min-height: 29px; gap: 6px; }
  .pu-doc { display: inline-flex; gap: 6px; }
  .pu-ibtn { width: 38px; height: 38px; border: 1px solid #e2e8f0; border-radius: 10px; background: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 20px; color: #1e293b; cursor: pointer; margin: 0; padding: 0; box-shadow: 0 1px 2px rgba(15, 23, 42, .05);
    &:hover { background: #f1f5f9; }
    &--danger { color: #dc2626; } }
  .pu-mark { height: 36px; padding: 0 14px; border: 1.5px solid #3b82f6; border-radius: 8px; background: #fff; color: #1d4ed8; font-weight: 600; font-size: 13.12px; cursor: pointer; white-space: nowrap;
    &:hover { background: #eff6ff; } }
  .pu-select { height: 34px; min-width: 88px; padding: 0 28px 0 12px; border-radius: 8px; font-weight: 600; background-color: #f1f5f9; border: 1px solid #e2e8f0; }
  .pu-mini { height: 36px; border-radius: 8px; font-size: 13.12px; }
  .pu-step-sub .vdpComponent, .pu-step-sub .mx-datepicker { width: 100%; }
}

/* ===== Purchase basics + vendor as ONE compact card ===== */
#purchase-initial-section.pu-page {
  .pu-slot--basics { grid-column: 1 / 3; }
  .pu-card--basics { padding: 14px 18px 16px; }
  .pu-card--basics > .row {
    display: flex; flex-wrap: wrap; align-items: center; gap: 12px 14px; margin: 0;
    > [class*="col-"] { width: auto; max-width: none; flex: 0 0 auto; padding: 0; margin: 0; }
    > .w-100 { flex: 0 0 100%; width: 100%; height: 0; margin: -4px 0 0; }
    > .form-group { margin-bottom: 0; }
    label:not(.custom-control-label):not(.btn) { margin: 0; white-space: nowrap; font-size: 13.12px; font-weight: 700; }
    /* row 1: Purchased On | date | View File | delete */
    > :nth-child(1) { flex: 0 0 110px; }
    > :nth-child(2) { flex: 0 0 240px; }
    > :nth-child(3) { flex: 1 1 auto; }
    /* row 2: Plate No | input | No of Keys | input | Bought from... | switch */
    > :nth-child(7) { flex: 0 0 110px; }
    > :nth-child(8) { flex: 0 0 150px; }
    > :nth-child(9) { flex: 0 0 auto; }
    > :nth-child(10) { flex: 0 0 130px; }
    > :nth-child(11) { flex: 0 0 auto; padding-left: 18px; border-left: 1px solid #dbe3ec; max-width: 150px; line-height: 1.25; }
    > :nth-child(11) label { white-space: normal; }
    > :nth-child(12) { flex: 0 0 auto; }
    /* the info bar and the vendor row take the full width */
    > :nth-child(13) { flex: 0 0 100%; }
  }
  .pu-card--basics .pu-info { background: #e8edf5; border: 1px solid #d5dce8; color: #334155; border-radius: 8px; padding: 9px 14px; font-size: 13.12px; box-shadow: none; }
  .pu-card--basics .form-control { height: 38px; }
  .pu-vendor-inline { flex: 0 0 100%; width: 100%; }
  .pu-vendor-inline .pu-vendor-row { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; }
  .pu-vendor-inline .pu-vendor-select { flex: 0 1 300px; max-width: 300px; min-width: 220px; margin: 0; }
  .pu-vendor-inline .pu-vendor-actions { display: inline-flex; gap: 10px; align-items: center; }
}

/* ===== Purchase basics: robust one-line rows (overrides above) ===== */
#purchase-initial-section.pu-page .pu-card--basics > .row {
  display: flex !important; flex-wrap: wrap !important; align-items: center !important; gap: 12px 14px !important;
  > [class*="col-"], > div { max-width: none !important; width: auto !important; padding: 0 !important; margin: 0 !important; }
  > .w-100 { flex: 0 0 100% !important; width: 100% !important; height: 0 !important; margin: -6px 0 0 !important; }
  /* row 1 */
  > :nth-child(1) { flex: 0 0 104px !important; }
  > :nth-child(2) { flex: 0 1 240px !important; min-width: 170px !important; }
  > :nth-child(3) { flex: 0 0 auto !important; display: flex; align-items: center; gap: 8px; }
  /* row 2 */
  > :nth-child(7) { flex: 0 0 104px !important; }
  > :nth-child(8) { flex: 0 1 150px !important; min-width: 100px !important; }
  > :nth-child(9) { flex: 0 0 auto !important; }
  > :nth-child(10) { flex: 0 1 140px !important; min-width: 96px !important; }
  > :nth-child(11) { flex: 0 1 150px !important; min-width: 110px !important; padding-left: 16px !important; border-left: 1px solid #dbe3ec; line-height: 1.25; }
  > :nth-child(12) { flex: 0 0 auto !important; }
  > :nth-child(13), > .pu-vendor-inline { flex: 0 0 100% !important; width: 100% !important; }
  > :nth-child(11) label { white-space: normal !important; }
  label:not(.custom-control-label):not(.btn) { white-space: nowrap; }
  > .form-group { margin-bottom: 0 !important; }
  fieldset, .vdpComponent, .mx-datepicker { width: 100% !important; margin-bottom: 0 !important; }
  .form-control { width: 100% !important; min-width: 0 !important; }
  .pu-vendor-inline .pu-vendor-row { display: flex !important; flex-wrap: wrap; align-items: center; gap: 12px; }
  .pu-vendor-inline .pu-vendor-select { flex: 0 1 300px !important; min-width: 180px !important; width: auto !important; }
  .pu-vendor-inline .pu-vendor-actions { flex: 0 0 auto !important; display: inline-flex !important; gap: 10px; }
}

/* Purchased On: View File (dark) and delete (red) buttons */
#purchase-initial-section.pu-page .pu-card--basics > .row > :nth-child(3) {
  a.btn.btn-secondary, label.btn.btn-secondary {
    display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 16px !important;
    background: #334155 !important; border: 1px solid #334155 !important; color: #ffffff !important;
    border-radius: 8px; font-weight: 600; font-size: 13.12px; text-transform: none !important; box-shadow: none;
    i { font-size: 17px; }
    &:hover { background: #1e293b !important; border-color: #1e293b !important; }
  }
  button.btn.btn-danger {
    display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; padding: 0 !important;
    background: #ef4444 !important; border: 1px solid #ef4444 !important; color: #ffffff !important;
    border-radius: 8px; box-shadow: none;
    i { font-size: 18px; color: #ffffff; }
    &:hover { background: #dc2626 !important; border-color: #dc2626 !important; }
  }
}

/* Purchase basics + vendor: every control is 38px tall */
#purchase-initial-section.pu-page .pu-card--basics > .row {
  .form-control,
  .vdpComponent input,
  .mx-datepicker input,
  .mx-input,
  input[type="text"],
  input[type="tel"] { height: 38px !important; min-height: 38px !important; box-sizing: border-box; padding-top: 0 !important; padding-bottom: 0 !important; line-height: 36px !important; }
  .vdpComponent, .mx-datepicker { height: 38px; }
  .pu-vendor-select .vs__dropdown-toggle { height: 38px !important; min-height: 38px !important; padding: 0 !important; align-items: center; }
  .pu-vendor-select .vs__selected-options, .pu-vendor-select .vs__search { padding-top: 0; padding-bottom: 0; margin: 0; }
  .pu-vendor-select .vs__search { height: 36px; line-height: 36px; }
  .pu-vendor-select, .pu-vendor-select .v-select { height: 38px; margin: 0 !important; }
  .pu-vendor-actions .btn, .pu-vendor-actions a.btn { height: 38px !important; display: inline-flex; align-items: center; padding: 0 16px !important; font-size: 13.12px; font-weight: 600; }
  > :nth-child(11) { flex: 0 1 210px !important; }
  > :nth-child(11) label { font-size: 13.12px; line-height: 1.25; }
}

/* Row 2 fits on one line: toggle sits at the far right end, next to its label */
#purchase-initial-section.pu-page .pu-card--basics > .row {
  > :nth-child(7) { flex: 0 0 96px !important; }
  > :nth-child(8) { flex: 0 1 130px !important; min-width: 90px !important; }
  > :nth-child(10) { flex: 0 1 120px !important; min-width: 90px !important; }
  > :nth-child(11) { flex: 0 1 175px !important; min-width: 120px !important; }
  > :nth-child(12) { flex: 0 0 auto !important; margin-left: auto !important; display: flex; align-items: center; }
  > :nth-child(12) .custom-control { margin: 0; }
}

/* Row 2 (Purchased By | Plate No | No of Keys | Bought from...) stays on ONE line: items shrink */
#purchase-initial-section.pu-page .pu-card--basics > .row {
  > :nth-child(5) { flex: 0 0 auto !important; min-width: 0 !important; }
  > :nth-child(6) { flex: 1 1 170px !important; min-width: 120px !important; max-width: 230px !important; }
  > :nth-child(7) { flex: 0 0 auto !important; }
  > :nth-child(8) { flex: 1 1 120px !important; min-width: 80px !important; max-width: 160px !important; }
  > :nth-child(9) { flex: 0 0 auto !important; }
  > :nth-child(10) { flex: 1 1 110px !important; min-width: 80px !important; max-width: 150px !important; }
  > :nth-child(11) { flex: 0 1 165px !important; min-width: 100px !important; }
  > :nth-child(12) { flex: 0 0 auto !important; margin-left: auto !important; }
  > :nth-child(13) { flex: 0 0 100% !important; width: 100% !important; }
  .pu-by .custom-select { height: 38px; border-radius: 10px; border: 1px solid #cbd5e1; font-size: 13.5px; padding: 0 28px 0 12px; }
  > :nth-child(1) { flex: 0 0 auto !important; }
  > :nth-child(5) { flex: 0 0 auto !important; }
}

/* Bought from Public or Company?: no divider, toggle right beside the label */
#purchase-initial-section.pu-page .pu-card--basics > .row {
  > :nth-child(11) { border-left: 0 !important; padding-left: 0 !important; flex: 0 0 auto !important; max-width: none !important; }
  > :nth-child(11) label { white-space: nowrap !important; }
  > :nth-child(12) { margin-left: 0 !important; flex: 0 0 auto !important; }
}

/* Timeline circles: no blue focus ring; completed ones keep a green border */
#purchase-initial-section.pu-page .pu-dot,
#purchase-initial-section.pu-page .pu-dot:focus,
#purchase-initial-section.pu-page .pu-dot:focus-visible,
#purchase-initial-section.pu-page .pu-dot:active { outline: none !important; box-shadow: none !important; }
#purchase-initial-section.pu-page .pu-step.is-done .pu-dot,
#purchase-initial-section.pu-page .pu-step.is-done .pu-dot:focus,
#purchase-initial-section.pu-page .pu-step.is-done .pu-dot:active { border: 2px solid #22c55e !important; background: #22c55e !important; }

/* Ownership & Liens: compact rows (date as text, one doc icon, thin dividers) */
#purchase-initial-section.pu-page {
  .pu-step { padding: 9px 0 10px; border-bottom: 1px solid #eef2f6;
    &:last-child { border-bottom: 0; }
    &::before { top: 33px !important; } }
  .pu-step-title { font-size: 13.5px; line-height: 29px; }
  .pu-step-sub { margin-top: -4px; gap: 4px; }
  .pu-datewrap { position: relative; display: inline-block; font-size: 12.11px; color: #475569; line-height: 1.2; }
  .pu-date-text { display: inline-block; cursor: pointer; }
  .pu-datewrap .vdpComponent, .pu-datewrap .mx-datepicker, .pu-datewrap > div:not(.pu-date-text), .pu-datewrap fieldset {
    position: absolute !important; left: 0; top: 0; width: 100% !important; height: 100% !important; opacity: 0; margin: 0 !important; }
  .pu-datewrap input { width: 100% !important; height: 100% !important; cursor: pointer; }
  .pu-ibtn { width: 34px; height: 34px; font-size: 18px; border-radius: 9px; }
  .pu-ibtn--danger { display: none; }
  .pu-step:hover .pu-ibtn--danger { display: inline-flex; }
}

/* Divider lines start after the timeline column so they never touch the green line */
#purchase-initial-section.pu-page .pu-step { border-bottom: 0 !important; }
#purchase-initial-section.pu-page .pu-step:not(:last-child)::after { content: ""; position: absolute; left: 43px; right: 0; bottom: 0; height: 1px; background: #eef2f6; }

/* Same side space as the other tabs: the tab wrapper already adds 16px inside the card-body, so the
   Purchase cards start at the same left / right edge as General (the grid sits flush in the wrapper). */
#purchase-initial-section.pu-page > .row > [class*="col-"],
#purchase-initial-section.pu-page > .row > [class*="col-"] > .card > .card-content > .card-body {
  padding-left: 0 !important;
  padding-right: 0 !important;
}
#purchase-initial-section.pu-page > .row { margin-left: 0 !important; margin-right: 0 !important; }

/* Ownership & Liens stays in view while the left side scrolls: nothing above it may clip (overflow) */
#purchase-initial-section.pu-page,
#purchase-initial-section.pu-page .card,
#purchase-initial-section.pu-page .card-content,
#purchase-initial-section.pu-page .card-body,
#purchase-initial-section.pu-page form,
#purchase-initial-section.pu-page .form-body,
#purchase-initial-section.pu-page .form-body > .row,
#purchase-initial-section.pu-page > .row,
#purchase-initial-section.pu-page > .row > [class*="col-"] { overflow: visible !important; }
#purchase-initial-section.pu-page .pu-slot--status { align-self: start; position: sticky !important; top: 8px; z-index: 3; }
@media (max-width: 1299.98px) {
  #purchase-initial-section.pu-page .pu-slot--status { position: static !important; }
}

/* Purchase Price is short: it stays in view while the (taller) seller card scrolls */
#purchase-initial-section.pu-page .pu-slot--pricing { align-self: start; position: sticky !important; top: 8px; z-index: 3; }
@media (max-width: 899.98px) {
  #purchase-initial-section.pu-page .pu-slot--pricing { position: static !important; }
}
</style>
