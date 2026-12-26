<template>
  <!-- BEGIN: Content-->
  <div id="add_dvi_custom_view" class="vd-root">
    <div class="app-content content fixed-height-block" style="overflow: visible">
      <div class="vd-bar">
        <router-link title="Back To List" :to="{ name: 'dvi' }" class="vd-back" exact>
          <i class="bx bx-arrow-back"></i>
        </router-link>
        <div class="vd-title">
          <h2>{{ updateView ? "Edit DVI View" : "New DVI View" }}</h2>
          <p>Choose which DVIs and columns this view shows.</p>
        </div>
        <div class="dvc-actions">
          <router-link :to="{ name: 'dvi' }" class="btn btn-light-secondary" exact>Cancel</router-link>
          <button type="submit" @click="save()" :disabled="!submit_button" class="btn btn-primary">Save</button>
        </div>
      </div>
    </div>
    <div class="app-content content">
      <div class="content-overlay"></div>
      <div class="vd-page">
        <div class="content-body" v-show="submit_button">
          <!-- form layout section start -->
          <form class="webapp-form">
            <div class="vd-card">
              <div class="vd-head">
                <span class="vd-ico vd-ico--blue"><i class="bx bx-rename"></i></span>
                <h5>Name <span class="vd-req">*</span></h5>
              </div>
              <div class="row vd-body">
                <div class="col-md-7 form-group">
                  <fieldset>
                    <div class="input-group">
                      <input
                        type="text"
                        id="lead-header-id"
                        class="form-control mr-1"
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
            <div class="vd-card">
              <div class="vd-head">
                <span class="vd-ico vd-ico--amber"><i class="bx bx-filter-alt"></i></span>
                <h5>Define the Criteria (if any)</h5>
              </div>
              <div class="card-content">
                <div class="card-body">
                  <div class="contact-repeater">
                    <div class="m-width-s mb-0 pb-0 border-0">
                      <div class="row">
                        <!-- Each Row of Query : OPEN-->
                        <div
                          class="col-12 dvc-rule"
                          v-for="n in query_rows"
                          :key="form.query[n - 1].header + n"
                        >
                          <div class="row">
                            <div
                              v-if="n > 1"
                              class="col-md-2 col-12 form-group"
                            >
                              <v-select
                                placeholder="Join"
                                :options="['AND', 'OR']"
                                v-model="form.query[n - 1].join"
                                style="width: 100%"
                              />
                            </div>

                            <div
                              class="col-md-4 col-12 form-group"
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
                            <div class="col-md-1 col-12 form-group dvc-remove">
                              <button type="button" class="dvc-remove-btn" title="Remove criteria" @click="removeRow(n - 1)">
                                <i class="bx bx-trash"></i>
                              </button>
                            </div>
                          </div>

                          <div class="row">
                            <div
                              class="col-md-4 col-12 form-group multi-select-component"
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
                                taggable
                                placeholder="Multi Select"
                                :options="map_value_1[n - 1]"
                                v-model="form.query[n - 1].value_1"
                                style="width: 100%"
                              />
                            </div>
                            <div
                              class="col-md-4 col-12 form-group"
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
                              class="col-md-4 col-12 form-group"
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
                              class="col-md-11 col-12 form-group"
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
                          </div>
                        </div>
                        <!-- Each Row of Query : CLOSE -->
                        <div class="col-12 col-md-12">
                          <button
                            class="btn btn-light-primary dvc-add"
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
            <div class="vd-card">
              <div class="vd-head">
                <span class="vd-ico vd-ico--purple"><i class="bx bx-columns"></i></span>
                <h5>Choose Columns</h5>
              </div>
              <div class="card-content">
                <div class="card-body">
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
      </div>
    </div>
    <!-- END: Content-->
  </div>
</template>
<script>
import draggable from "vuedraggable";
import vSelect from "vue-select";
import DatePicker from "../Common/DatePickerAdapter.vue";
import "vue-datepicker-next/index.css";
import { mapGetters, mapActions } from "vuex";
import Toast from "../../library/Toast";

export default {
  name: "DVIAddCustomView",
  components: {
    "v-select": vSelect,
    draggable,
    DatePicker,
  },
  data() {
    return {
      errors: [],
      submit_button: false,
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
            header: "YEAR",
            column: "year",
            component: "text",
            visibility: "1",
          },
          {
            header: "MAKE",
            column: "make",
            component: "text",
            visibility: "1",
          },
          {
            header: "MODEL",
            column: "model",
            component: "text",
            visibility: "1",
          },
          {
            header: "VIN",
            column: "vin",
            component: "text",
            visibility: "1",
          },
          {
            header: "STOCK NO",
            column: "stock_no",
            component: "text",
            visibility: "1",
          },
          {
            header: "TITLE",
            column: "title",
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
            header: "STATUS",
            column: "status",
            component: "badge",
            visibility: "1",
          },
          {
            header: "ASSIGNEE",
            column: "assignee",
            component: "user",
            visibility: "1",
          },
          {
            header: "ISSUES",
            column: "issues_count",
            component: "number",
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
    ...mapGetters("dVI", ["getStatuses"]),
    ...mapGetters("users", ["allUsers"]),
    ...mapGetters("dVIView", [
      "getAvailableValueMapper",
      "getMapColumns",
      "getViewId",
    ]),
    dragOptions() {
      return {
        animation: 0,
        group: "description",
        disabled: false,
        ghostClass: "ghost",
      };
    },
    users() {
      return this.allUsers.map((user) => {
        return { label: user.name, value: user.user_id };
      });
    },
    updateView() {
      return this.$route.params.id && this.$route.name == "dvi-view-update";
    },
  },
  methods: {
    ...mapActions("users", ["getAllUsers"]),
    ...mapActions("dVIView", ["commitOnlyEntities", "commitLoadState"]),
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
      let request_url = `${window.location.origin}/api/business/dvi/views/show/${id}`;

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
          let error = "There were some errors in retrieving the view";
          const toast = new Toast(error);
          toast.fire();
          toast.fail(error);
          toast.close();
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
        ? `${window.location.origin}/api/business/dvi/views/update/${this.$route.params.id}`
        : `${window.location.origin}/api/business/dvi/views/create`;

      let message = this.updateView
        ? "Updating DVI view ..."
        : "Creating new DVI view ...";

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

          vm.$data.submit_button = true;

          toast.success(success_message);
          toast.close();

          if (vm.updateView) {
            if (vm.$route.params.id == vm.getViewId) {
              vm.commitLoadState(false);
            }
          }

          setTimeout(() => {
            vm.$router.push({ name: "dvi" });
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
          header: "Assignee",
          values: this.users,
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
  async created() {
    await this.getAllUsers();
    this.map_columns = this.getMapColumns;
    this.submit_button = true;
  },
  async mounted() {
    if (this.updateView) {
      await this.getSmartView(this.$route.params.id);
    }
  },
};
</script>
<style lang="scss">
@import "vue-select/src/scss/vue-select.scss";
#add_dvi_custom_view .v-select > div {
  height: 2.2em;
}

#add_dvi_custom_view .vs__selected {
  font-size: 1rem;
  padding-left: 1em;
  align-items: normal;
}

#add_dvi_custom_view .webapp-form .form-group .vdpComponent input {
  padding-left: 2.2em !important;
  line-height: 1.4;
  color: #475f7b;
  background-color: #ffffff;
  background-clip: padding-box;
  border: 1px solid #dfe3e7;
  border-radius: 0.267rem;
}

#add_dvi_custom_view .vdpArrowPrev:after {
  border-right-color: green;
}

#add_dvi_custom_view .vdpArrowNext:after {
  border-left-color: green;
}

#add_dvi_custom_view .vdpCell.selectable:hover .vdpCellContent,
#add_dvi_custom_view .vdpCell.selected .vdpCellContent {
  background: green;
}

#add_dvi_custom_view .vdpCell.today {
  color: green;
}

#add_dvi_custom_view .vdpTimeUnit > input:hover,
#add_dvi_custom_view .vdpTimeUnit > input:focus {
  border-bottom-color: green;
}

#add_dvi_custom_view .multi-select-component .v-select > div {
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

/* Page, cards and fields come from .vd-root (VendorAdd.vue) */
#add_dvi_custom_view {
  .dvc-actions { margin-left: auto; display: flex; gap: 8px; }
  .dvc-actions .btn { height: 36px; display: inline-flex; align-items: center; border-radius: 9px; font-size: 13.635px; font-weight: 600; }
  .vd-card .card-body { padding: 14px 18px 8px; }
  .dvc-rule { margin: 0 15px 10px; padding: 12px 12px 0; width: auto; max-width: none; flex: 1 0 calc(100% - 30px); background: #f8fafc; border: 1px solid var(--vd-border); border-radius: 10px; }
  .dvc-rule .form-group { margin-bottom: 12px; }
  .dvc-rule .v-select > div { height: auto; background: #fff; }
  .vs__dropdown-toggle { align-items: center; }
  .vs__selected { padding-left: 4px; font-size: 14.63px; align-items: center; }
  .m-width-s { max-width: none; width: 100%; }
  .dvc-rule > .row { margin: 0 -6px; > [class*="col-"] { padding: 0 6px; } }
  .dvc-remove-btn { width: 38px; height: 38px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid var(--vd-border); border-radius: 9px; background: #fff; color: #c23434; font-size: 17px; cursor: pointer; &:hover { background: #fde6e6; } }
  .dvc-add { height: 36px; display: inline-flex; align-items: center; gap: 4px; margin-bottom: 6px; border-radius: 9px; font-size: 13.635px; font-weight: 600; i { position: static; top: 0; } }
  .vd-card .list-group { padding: 0 14px 6px; }
  .vd-card .list-group-item { display: flex; align-items: center; padding: 8px 10px; border: 0; border-bottom: 1px solid #f1f5f9; background: transparent; }
  .vd-card .list-group-item:last-child { border-bottom: 0; }
  .vd-card .list-group-item .handle { color: #b4bccb; font-size: 18px; }
}
</style>
