<template>
  <!-- BEGIN: Content-->
  <div id="add_custom_view">
    <div class="app-content content zd-cv-page">
      <div class="content-overlay"></div>
      <div class="zd-cv-shell">
        <!-- Header: common back arrow + title (like the inventory detail page) -->
        <div class="zd-cv-header">
          <back-arrow-link :to="{ name: 'inventory-list' }" label="Back To Inventory"></back-arrow-link>
          <h2 class="zd-cv-header__title">{{ updateView ? "Edit View" : "Create View" }}</h2>
        </div>
        <div class="content-body zd-cv-body" v-show="submit_button">
          <!-- form layout section start -->
          <form class="webapp-form">
            <div class="card shadow-none mb-0 zd-cv-card">
              <div class="card-header border-line-bottom-title">
                <h4 class="card-title">Name<sup class="text-danger">*</sup></h4>
              </div>
              <div class="row zd-cv-name-row">
                <div class="col-md-7 form-group">
                  <fieldset>
                    <div class="input-group">
                      <input
                        type="text"
                        id="Vin-Number"
                        class="form-control ml-1 mr-1"
                        name=""
                        v-model="form.header"
                        placeholder="Name"
                        :class="{
                          'is-invalid': errors.hasOwnProperty('header'),
                        }"
                        @keyup="delete errors.header"
                        :title="errors.header"
                        required
                      />
                      <div class="checkbox" style="margin-top: 6px">
                        <input
                          type="checkbox"
                          class="checkbox-input"
                          id="checkbox1"
                          v-model="form.default"
                          :true-value="'1'"
                          :false-value="'0'"
                        />
                        <label for="checkbox1">Mark as Favorite</label>
                      </div>
                    </div>
                  </fieldset>
                </div>
              </div>
            </div>
            <div class="card shadow-none mt-1 mb-0 zd-cv-card">
              <div class="card-header border-line-bottom-title">
                <h4 class="card-title">Define the criteria ( if any )</h4>
              </div>
              <div class="card-content">
                <div class="card-body pt-0 pb-0">
                  <div class="contact-repeater">
                    <div class="m-width-s mb-0 pb-0 border-0">
                      <div class="row">
                        <!-- Each Row of Query : OPEN-->
                        <div
                          class="col-12 col-md-12"
                          v-for="n in query_rows"
                          :key="`current_row_${n}`"
                        >
                          <div class="row">
                            <div
                              v-if="n > 1"
                              class="col-md-2 col-12 form-group d-flex align-items-center pr-0"
                            >
                              <v-select
                                placeholder="Join"
                                :options="['AND', 'OR']"
                                v-model="form.query[n - 1].join"
                                style="width: 100%"
                              />
                            </div>

                            <div
                              class="col-md-4 col-12 form-group d-flex align-items-center pr-0"
                            >
                              <v-select
                                placeholder="Attribute"
                                :options="map_columns"
                                @input="changeQueryDetails(n - 1)"
                                v-model="form.query[n - 1].header"
                                style="width: 100%"
                                :reduce="(map_columns) => map_columns.header"
                                label="header"
                              />
                            </div>
                            <div class="col-md-4 col-12 form-group">
                              <v-select
                                placeholder="Comparator"
                                :options="map_comparator[n - 1]"
                                v-model="form.query[n - 1].comparator"
                                style="width: 100%"
                              />
                            </div>
                          </div>

                          <div class="row">
                            <div
                              class="col-md-4 col-12 form-group pl-0 pr-0 multi-select-component"
                              v-show="
                                showTypeComparatorElement(
                                  form.query[n - 1].type,
                                  ['Multi Select'],
                                  form.query[n - 1].comparator
                                )
                              "
                            >
                              <v-select
                                multiple
                                placeholder="Multi Select"
                                :options="map_value_1[n - 1]"
                                v-model="form.query[n - 1].value_1"
                                style="width: 100%"
                              />
                            </div>
                            <div
                              class="col-md-4 col-12 form-group pl-0 pr-0"
                              v-show="
                                showTypeComparatorElement(
                                  form.query[n - 1].type,
                                  ['Single Select'],
                                  form.query[n - 1].comparator
                                )
                              "
                            >
                              <v-select
                                placeholder="Single Select"
                                :options="map_value_1[n - 1]"
                                :reduce="(each) => each.value"
                                v-model="form.query[n - 1].value_1"
                                style="width: 100%"
                              />
                            </div>
                            <div
                              class="col-md-4 col-12 form-group pl-0 pr-0"
                              v-if="
                                form.query[n - 1].type == 'Date Comparision' &&
                                form.query[n - 1].comparator != ''
                              "
                            >
                              <date-picker
                                v-model="form.query[n - 1].value_1"
                                :format="'MM/DD/YYYY'"
                                :value-type="'MM/DD/YYYY'"
                              ></date-picker>
                            </div>
                            <div
                              class="col-md-11 col-12 form-group pl-0 pr-0"
                              v-else-if="
                                (form.query[n - 1].type ==
                                  'Numeric Comparision' ||
                                  form.query[n - 1].type ==
                                    'Relative Time Period Comparision') &&
                                form.query[n - 1].comparator != ''
                              "
                            >
                              <input
                                type="number"
                                style="width: 33.33%; display: inline-block"
                                min="0"
                                class="form-control mr-1"
                                name=""
                                v-model="form.query[n - 1].value_1"
                                placeholder="Value 1"
                                required
                              />
                              <input
                                type="number"
                                style="width: 33.33%; display: inline-block"
                                min="0"
                                class="form-control mr-1"
                                v-show="
                                  form.query[n - 1].comparator == 'between'
                                "
                                name=""
                                v-model="form.query[n - 1].value_2"
                                placeholder="Value 2"
                                required
                              />
                            </div>
                            <div
                              class="col-md-4 col-12 form-group pl-0 pr-0"
                              v-show="
                                !showTypeComparatorElement(
                                  form.query[n - 1].type,
                                  [
                                    'Multi Select',
                                    'Single Select',
                                    'Date Comparision',
                                    'Numeric Comparision',
                                    'Relative Time Period Comparision',
                                  ],
                                  form.query[n - 1].comparator
                                )
                              "
                            ></div>

                            <div
                              class="col-md-7 col-12 form-group"
                              v-if="
                                !(
                                  form.query[n - 1].type ==
                                    'Numeric Comparision' &&
                                  form.query[n - 1].comparator != ''
                                )
                              "
                            ></div>
                            <div class="col-md-1 col-12 form-group">
                              <button
                                class="btn btn-icon btn-danger"
                                type="button"
                                @click="removeRow(n - 1)"
                              >
                                <i class="bx bx-x"></i>
                              </button>
                            </div>
                          </div>
                        </div>
                        <!-- Each Row of Query : CLOSE -->
                        <div class="col-12 col-md-12">
                          <button
                            class="btn btn-icon btn-primary"
                            type="button"
                            @click="addNewRow"
                          >
                            <i class="bx bx-plus"></i> Add criteria
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="card shadow-none mt-1 mb-0 zd-cv-card">
              <div class="card-header border-line-bottom-title">
                <h4 class="card-title">Choose Columns</h4>
              </div>
              <div class="card-content">
                <div class="card-body pt-0 pb-0">
                  <div class="contact-repeater">
                    <div class="m-width-s mb-0 pb-0 border-0">
                      <div class="row">
                        <!-- Draggable List : OPEN -->
                        <draggable
                          tag="transition-group"
                          :component-data="{
                            tag: 'ul',
                            type: 'transition',
                            name: 'flip-list'
                          }"
                          v-model="form.view"
                          style="width: 100%"
                          v-bind="dragOptions"
                          @start="isDragging = true"
                          @end="isDragging = false"
                          class="list-group"
                          handle=".handle"
                          item-key="header"
                        >
                          <template #item="{ element, index }">
                            <li class="list-group-item">
                              <span
                                style="cursor: pointer"
                                class="bx bx-grid-vertical pr-1 handle"
                              ></span>
                              <div class="checkbox">
                                <input
                                  type="checkbox"
                                  v-model="element.visibility"
                                  class="checkbox-input"
                                  value="photodrag"
                                  :id="'dragging_' + index"
                                  :true-value="'1'"
                                  :false-value="'0'"
                                />
                                <label :for="'dragging_' + index">{{
                                  element.header
                                }}</label>
                              </div>
                            </li>
                          </template>
                        </draggable>
                        <!-- Draggable List : CLOSE -->
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- form layout section end -->
          </form>
        </div>

        <!-- Save at the bottom (like the inventory detail page) -->
        <div class="zd-cv-savebar">
          <router-link :to="{ name: 'inventory-list' }" class="btn btn-light-secondary">Cancel</router-link>
          <button
            type="submit"
            @click="save()"
            :disabled="!submit_button"
            class="btn btn-primary"
          >
            Save
          </button>
        </div>
      </div>
    </div>
    <!-- END: Content-->
  </div>
</template>
<script>
import draggable from "vuedraggable";
import vSelect from "vue-select";
import DatePicker from "./Common/DatePickerAdapter.vue";
import BackArrowLink from "./Common/BackArrowLink.vue";
import "vue-datepicker-next/index.css";
import Toast from "../library/Toast";
import { mapGetters, mapActions } from "vuex";

export default {
  name: "AddCustomView",
  components: {
    "v-select": vSelect,
    draggable,
    DatePicker,
    BackArrowLink,
  },
  data() {
    return {
      errors: [],
      submit_button: false,
      locations: [],
      query_rows: 0,
      map_columns: [],
      map_comparator: [],
      map_value_1: [],
      form: {
        default: "0",
        header: "",
        query: [],
        view: [
          {
            header: "PRICE",
            column: "price",
            component: "currency",
            visibility: "1",
          },
          {
            header: "SPECIAL PRICE",
            column: "special_price",
            component: "currency",
            visibility: "1",
          },
          {
            header: "EXT COLOR",
            column: "exterior_color",
            component: "text",
            visibility: "1",
          },
          {
            header: "ODOMETER",
            column: "odometer",
            component: "distance",
            visibility: "1",
          },
          {
            header: "FEATURED",
            column: "feature_listing",
            component: "text",
            visibility: "1",
          },
          {
            header: "TRANSMISSION",
            column: "transmission",
            component: "text",
            visibility: "1",
          },
          {
            header: "BODY TYPE",
            column: "body_type",
            component: "text",
            visibility: "1",
          },
          {
            header: "STATUS",
            column: "status",
            component: "badge",
            visibility: "1",
          },
          {
            header: "TYPE",
            column: "vehicle_type",
            component: "text",
            visibility: "1",
          },
          {
            header: "CREATION DATE",
            column: "created_at",
            component: "date",
            visibility: "1",
          },
          {
            header: "MODIFIED DATE",
            column: "updated_at",
            component: "date",
            visibility: "1",
          },
        ],
      },
    };
  },
  computed: {
    ...mapGetters("baseView", ["getDefaultComparatorMapping"]),
    ...mapGetters("inventoryView", [
      "getStatuses",
      "getSubStatues",
      "getVehicleTypes",
      "getAvailableValueMapper",
      "getMapColumns",
      "getViewId",
      "getSearch",
      "getFilterState",
    ]),
    dragOptions() {
      return {
        animation: 0,
        group: "description",
        disabled: false,
        ghostClass: "ghost",
      };
    },
    updateView() {
      return (
        this.$route.params.id && this.$route.name == "inventory-view-update"
      );
    },
  },
  methods: {
    ...mapActions("inventoryView", ["commitOnlyEntities", "commitLoadState"]),
    showTypeComparatorElement(
      current_element_type = "",
      all_element_types = [],
      comparator = ""
    ) {
      return (
        all_element_types.includes(current_element_type) && comparator != ""
      );
    },
    async getSmartView(id) {
      let request_url = `${window.location.origin}/api/business/inventories/views/show/${id}`;

      await axios({
        method: "get",
        url: request_url,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.form["header"] = data["header"];
          this.form["default"] = data["default"];
          this.form["view"] = JSON.parse(data["view"]);
          this.form["query"] = JSON.parse(data["query"]);

          this.form.query =
            this.form.query.length < 1
              ? [
                  {
                    header: "",
                    column: "",
                    join: "AND",
                    comparator: "",
                    type: "",
                    value_1: "",
                    value_2: "",
                  },
                ]
              : this.form.query;

          this.query_rows = this.form.query.length;

          for (const key in this.form.query) {
            this.changeQueryAvailableValues(key);
          }
        })
        .catch((response) => {
          console.log(response);
          let error = "There were some errors in retrieving the view";
          const toast = new Toast(error);
          toast.fire();
          toast.fail(error);
          toast.close();
        });
    },
    async getLocations() {
      let request_url =
        window.location.origin + "/api/business/location/active";
      await axios({
        method: "get",
        url: request_url,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      }).then(({ data }) => {
        this.locations = data.locations.map((location) => location.name);
      });
    },
    save() {
      const vm = this;
      this.submit_button = false;

      let formData = new FormData();
      for (const key in this.form) {
        if (this.form.hasOwnProperty(key) && key != "query" && key != "view") {
          formData.append(key, this.form[key]);
        }
      }

      formData.append("view", JSON.stringify(this.form["view"]));
      formData.append("query", JSON.stringify(this.form["query"]));

      let request_url = this.updateView
        ? `${window.location.origin}/api/business/inventories/views/update/${this.$route.params.id}`
        : `${window.location.origin}/api/business/inventories/views/create`;

      let message = this.updateView
        ? "Updating inventory view ..."
        : "Creating new inventory view ...";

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
        .then((response) => {

          let success_message = this.updateView
            ? "View has been updated."
            : "New view created successfully.";

          toast.success(success_message);
          toast.close();

          vm.$data.submit_button = true;

          let is_searched = vm.getSearch || vm.getFilterState;

          if (vm.updateView) {
            if (vm.$route.params.id == vm.getViewId && !is_searched) {
              vm.commitLoadState(false);
            }
          }

          setTimeout(() => {
            vm.$router.push({ name: "inventory-list" });
          }, 500);
        })
        .catch(function (error) {
          // handle error
          let error_message = "There were some errors while submitting form.";
          vm.$data.errors = error.response.data;
          toast.fail(error_message);
          toast.close();

          vm.$data.submit_button = true;
        });
    },
    removeRow(current_row) {
      this.form.query.splice(current_row, 1);
      this.map_comparator.splice(current_row, 1);
      this.map_value_1.splice(current_row, 1);
      this.query_rows -= 1;
    },
    addNewRow() {
      this.map_comparator.push([]);
      this.map_value_1.push([]);
      this.form.query.push({
        header: "",
        column: "",
        join: "AND",
        comparator: "",
        type: "",
        value_1: "",
        value_2: "",
      });
      this.query_rows += 1;
    },
    changeQueryDetails(i, reset_query = true) {
      //fetch the row for which the input has changed.
      //once fetched changed the column_name, comparator in the corresponding object.
      let query_row = this.form.query[i];
      query_row.column = this.map_columns.filter(
        (x) => x.header == query_row.header
      )[0].column;
      query_row.type = this.map_columns.filter(
        (x) => x.header == query_row.header
      )[0].type;

      if (reset_query) {
        query_row.value_1 = "";
        query_row.comparator = "";
        query_row.value_2 = "";
      }

      this.map_value_1[i] = [];

      const default_mapper = this.getDefaultComparatorMapping.filter(
        (map) => map.type === query_row.type
      );

      if (default_mapper.length > 0) {
        this.map_comparator[i] = default_mapper[0]["comparator"];
      }

      const available_value_mapper = [
        {
          header: "Location",
          values: this.locations,
        },
        ...this.getAvailableValueMapper,
      ].filter((map) => map.header === query_row.header);

      if (available_value_mapper.length > 0) {
        this.map_value_1[i] = available_value_mapper[0]["values"];
      }
    },
    changeQueryAvailableValues(i) {
      this.changeQueryDetails(i, false);
    },
  },
  async created() {},
  async mounted() {
    await this.getLocations();
    this.map_columns = this.getMapColumns;
    if (this.updateView) {
      await this.getSmartView(this.$route.params.id);
    }
    this.submit_button = true;
  },
};
</script>
<style lang="scss">
@import "vue-select/src/scss/vue-select.scss";
#add_custom_view .v-select > div {
  height: 2.2em;
}

#add_custom_view .vs__selected {
  font-size: 1rem;
  padding-left: 1em;
  align-items: normal;
}

#add_custom_view .webapp-form .form-group .vdpComponent input {
  padding-left: 2.2em !important;
  line-height: 1.4;
  color: #475f7b;
  background-color: #ffffff;
  background-clip: padding-box;
  border: 1px solid #dfe3e7;
  border-radius: 0.267rem;
}

#add_custom_view .vdpArrowPrev:after {
  border-right-color: green;
}

#add_custom_view .vdpArrowNext:after {
  border-left-color: green;
}

#add_custom_view .vdpCell.selectable:hover .vdpCellContent,
#add_custom_view .vdpCell.selected .vdpCellContent {
  background: green;
}

#add_custom_view .vdpCell.today {
  color: green;
}

#add_custom_view .vdpTimeUnit > input:hover,
#add_custom_view .vdpTimeUnit > input:focus {
  border-bottom-color: green;
}

#add_custom_view .multi-select-component .v-select > div {
  height: auto;
}
.multi-select-component .vs__selected {
  background-color: #5a8dee !important;
  border-color: transparent !important;
  color: #ffffff !important;
  padding: 0.2rem 0.6rem 0.2rem 0.6rem !important;
  height: 2em;
}
.multi-select-component .vs__deselect {
  fill: white;
}
.multi-select-component .vs__dropdown-option--selected {
  color: #727e8c;
  background: #ddd;
}
.multi-select-component .vs__dropdown-menu {
  height: 200px;
}

/* ==========================================================================
   Inventory custom view page (Save as New View / Edit Current View): same look as the inventory detail page.
   Only the look changes; fields, criteria, columns and saving work as before.
   ========================================================================== */
#add_custom_view {
  font-size: 14px;
  color: #0f172a;

  &,
  *:not(.bx):not([class^="bx"]):not([class*=" bx"]) {
    font-family: var(--zd-font-family) !important;
  }

  /* Right below the 45px top bar */
  .zd-cv-page {
    padding: 46px 0 0 !important;
    min-height: 100vh;
    background: #f8fafc;
  }

  .zd-cv-shell {
    display: flex;
    flex-direction: column;
    min-height: calc(100vh - 46px);
  }

  .zd-cv-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;

    &__title {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      line-height: 1.3;
      color: #0f172a;
    }
  }

  .zd-cv-body {
    flex: 1 1 auto;
    padding: 12px;
  }

  /* White cards with a 15px title and a thin line under it (like Vehicle Information) */
  .zd-cv-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    margin: 0 0 12px !important;

    > .card-header.border-line-bottom-title {
      margin: 0 !important;
      padding: 10px 16px !important;
      background: transparent !important;
      border-bottom: 1px solid #f1f5f9 !important;
      border-radius: 10px 10px 0 0;

      .card-title {
        margin: 0;
        font-size: 15px !important;
        font-weight: 600 !important;
        color: #0f172a !important;
        text-transform: none;
        letter-spacing: normal;
      }
    }

    .card-body {
      padding: 12px 16px !important;
    }

    .m-width-s .row {
      padding-top: 0;
    }
  }

  /* Name + Mark as Favorite on one line */
  .zd-cv-name-row {
    margin: 0;
    padding: 12px 16px;

    > .form-group {
      margin: 0;
      padding: 0;
    }

    .input-group {
      flex-wrap: nowrap;
      align-items: center;
      gap: 16px;
    }

    .form-control {
      flex: 1 1 auto;
      height: 36px;
      margin: 0 !important;
      border-radius: 6px !important;
    }

    .checkbox {
      margin-top: 0 !important;
      white-space: nowrap;
    }
  }

  /* Criteria dropdowns: 36px */
  .v-select > div {
    min-height: 36px;
    height: auto;
    border-radius: 6px;
  }

  /* Buttons: 32px, like Create Deal */
  .btn:not(.btn-link) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 32px !important;
    padding: 0 12px !important;
    border-radius: 6px !important;
    font-size: 14px !important;
    font-weight: 500 !important;
    line-height: 1 !important;
    box-shadow: none !important;

    i {
      font-size: 16px !important;
      margin: 0 !important;
      top: 0 !important;
    }
  }

  /* Remove criteria (x): 32px square */
  .btn.btn-icon.btn-danger {
    width: 32px;
    padding: 0 !important;
  }

  .btn-primary {
    background: #2563eb !important;
    border: 1px solid #2563eb !important;
    color: #ffffff !important;

    &:hover:not(:disabled) {
      background: #1d4ed8 !important;
      border-color: #1d4ed8 !important;
    }
  }

  .btn-light-secondary {
    background: #f5f5fa !important;
    border: 1px solid #d9d9e6 !important;
    color: #1f2937 !important;

    &:hover {
      background: #ebebf3 !important;
      color: #0f172a !important;
    }
  }

  /* Choose Columns: compact rows (40px), handle + checkbox + name on one line */
  .list-group {
    max-width: 640px;
  }

  .list-group-item {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 6px 12px;
    border-color: #e2e8f0;

    .handle {
      padding: 0 !important;
      font-size: 18px;
      color: #94a3b8;
      cursor: grab !important;
    }

    .checkbox label {
      font-size: 14px;
      color: #334155;
    }
  }

  /* Save at the bottom: pushed down when the page is short, sticks to the bottom while scrolling */
  .zd-cv-savebar {
    position: sticky;
    bottom: 0;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    margin-top: auto;
    min-height: 56px;
    padding: 10px 16px;
    background: #ffffff;
    border-top: 1px solid #e2e8f0;
    box-shadow: 0 -4px 12px rgba(15, 23, 42, 0.05);
  }
}
</style>
