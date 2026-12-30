<template>
  <div
    class="tab-pane"
    id="inventory-vehicle-inspection-panel"
    aria-labelledby="Inventory Vehicle Inspection"
    role="tabpanel"
  >
    <section id="vehicle-inspection-panel" class="wi-page">
      <form class="form form-horizontal webapp-form">
        <h5
          v-if="show_vehicle_inspection_report_notice == '1'"
          class="wi-notice"
        >
          <i class="bx bx-info-circle"></i>
          <strong
            >NOTE: To enable the vehicle inspection report on the
            website contact ZOP Support.</strong
          >
        </h5>

        <!-- No report (or still loading / could not be loaded) -->
        <inventory-tab-empty
          v-if="vehicle_inspection_report === null"
          :loading="report_loading"
          :failed="report_failed"
          icon="bx-globe"
          title="No web inspection report"
          text="The web inspection report has not been set up yet."
          @retry="loadReport"
        />

        <!-- Report header -->
        <div class="wi-card wi-report" v-else>
          <div class="wi-report-top">
            <div class="wi-report-text">
              <h5 class="wi-report-title" v-if="vehicle_inspection_report !== null">
                <input
                  v-if="isEditing(-1, -1)"
                  v-model="vehicle_inspection_report.title"
                  type="text"
                  class="form-control wi-input"
                />
                <span v-else>
                  {{ vehicle_inspection_report.title }}
                </span>
              </h5>
              <div class="wi-report-desc" v-if="vehicle_inspection_report !== null">
                <textarea
                  v-if="isEditing(-1, -1)"
                  v-model="vehicle_inspection_report.description"
                  class="form-control wi-input wi-textarea"
                ></textarea>
                <span v-else>
                  {{ vehicle_inspection_report.description }}
                </span>
              </div>
            </div>
            <div class="wi-report-actions">
              <button v-if="!isEditing(-1, -1)" type="button" class="wi-btn" title="Edit Title & Description" @click="startEdit(-1, -1)">
                <i class="bx bx-edit-alt"></i> Edit
              </button>
              <button v-else type="button" class="wi-btn" @click="cancelEdit">Cancel</button>
              <button type="button" class="wi-btn" title="Reset Inspection Report" @click="confirmResetAction">
                <i class="bx bx-reset"></i> Reset
              </button>
              <button type="button" class="wi-btn wi-btn--primary" title="Save Details" @click="saveEdit">Save</button>
            </div>
          </div>

          <div class="wi-meta" v-if="vehicle_inspection_report !== null">
            <!-- Inspected By : START -->
            <div class="wi-meta-item">
              <label class="wi-label" for="inspected_by_id">Inspected By</label>
              <select
                id="inspected_by_id"
                class="custom-select wi-select"
                name="inspected_by"
                v-model="vehicle_inspection_report.inspected_by"
              >
                <option disabled value="">
                  -- Inspected By --
                </option>
                <option
                  :value="user.user_id"
                  v-for="user in allUsers"
                  :key="user.user_id + '_inspected_by'"
                  v-text="user.name"
                ></option>
              </select>
            </div>
            <!-- Inspected By : END -->
            <!-- Inspected DateTime : START -->
            <div class="wi-meta-item">
              <label class="wi-label" for="start_date">Inspection Date</label>
              <fieldset class="has-icon-left wi-date">
                <date-picker
                  placeholder="Inspection Date"
                  v-model="vehicle_inspection_report.inspected_datetime"
                  type="datetime"
                  :format="'MM/DD/YYYY HH:mm'"
                  :value-type="'MM/DD/YYYY HH:mm'"
                  :minute-step="5"
                  id="inspected_datetime"
                >
                </date-picker>
              </fieldset>
            </div>
            <!-- Inspected DateTime : END -->
            <div class="wi-meta-item">
              <label class="wi-label">Show Inspection Report On Website</label>
              <div class="custom-control custom-switch wi-switch">
                <input
                  type="checkbox"
                  class="custom-control-input"
                  id="vehicleInspectionReportVisibility"
                  name="Visibility"
                  v-model="vehicle_inspection_report.visibility"
                  :true-value="'1'"
                  :false-value="'0'"
                  @change="triggerSaveWebInspectionData()"
                  checked
                />
                <label
                  class="custom-control-label"
                  for="vehicleInspectionReportVisibility"
                >
                  <span class="switch-icon-left"> ON</span>
                  <span class="switch-icon-right">OFF</span>
                </label>
              </div>
            </div>
          </div>
          <div class="wi-stamp">
            <span>The answers below save by themselves. Press Save after changing the inspector, date or text.</span>
            <span v-if="created_at !== null">Created {{ created_at }} · Updated {{ updated_at }}</span>
          </div>
        </div>

        <!-- Sections: same boxes as Internal Inspection (question on top, answer below) -->
        <div v-if="vehicle_inspection_report !== null" class="dcx">
          <div class="dcx-sec" v-for="(section, main_index) in vehicle_inspection_report.sections" :key="section.name">
            <div class="dcx-sec-head wi-sec-head">
              <h5 class="dcx-sec-title">{{ pretty(section.name) }}</h5>
              <!-- How many of each answer -->
              <div class="wi-counts">
                <span v-for="status in statuses" :key="status.value" :class="status.color">
                  <b>{{ countOf(section, status.value) }}</b> {{ status.label }}
                </span>
              </div>
            </div>
            <div class="dcx-grid">
              <div
                class="dcx-tile wi-tile"
                :class="{ 'is-hidden': item.visibility != '1' }"
                v-for="(item, index) in section.list"
                :key="`section_` + main_index + `_` + index"
              >
                <!-- Editing the question and its note -->
                <template v-if="isEditing(main_index, index)">
                  <input class="dcx-input" placeholder="Title" v-model="item.title" />
                  <textarea class="dcx-textarea" rows="2" placeholder="Additional Details..." v-model="item.description"></textarea>
                  <div class="wi-edit-actions">
                    <button type="button" class="wi-btn wi-btn--sm" @click="cancelEdit">Cancel</button>
                    <button type="button" class="wi-btn wi-btn--sm wi-btn--primary" @click="saveEdit">Save</button>
                  </div>
                </template>
                <template v-else>
                  <div class="wi-tile-top">
                    <span class="dcx-q">{{ index + 1 }}. {{ item.title }}</span>
                    <div class="wi-tools">
                      <button type="button" class="wi-tool" :title="item.description ? 'Edit note' : 'Add a note'" @click="startEdit(main_index, index)">
                        <i class="bx bx-pencil"></i>
                      </button>
                      <button
                        type="button"
                        class="wi-tool"
                        :title="item.visibility == '1' ? 'Shown in the report. Click to hide' : 'Hidden from the report. Click to show'"
                        @click="setVisibility(main_index, index); triggerSaveWebInspectionData();"
                      >
                        <i class="bx" :class="item.visibility == '1' ? 'bx-show' : 'bx-hide'"></i>
                      </button>
                    </div>
                  </div>
                  <p v-if="item.description" class="wi-note">{{ item.description }}</p>
                </template>

                <div class="wi-answer">
                  <div class="dcx-seg" role="group" :aria-label="item.title">
                    <button
                      v-for="status in statuses"
                      :key="status.value"
                      type="button"
                      class="dcx-seg-btn"
                      :class="item.value == status.value ? ['is-active', status.color] : ''"
                      @click="setInspectionPropertyValue(main_index, index, status.value); triggerSaveWebInspectionData();"
                    >{{ status.label }}</button>
                  </div>
                  <span v-if="item.visibility != '1'" class="wi-hidden-tag">Hidden</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </section>
  </div>
</template>
<script>
import Toast from "../../library/Toast";
import prettyLabel from "../../library/prettyLabel";
import vSelect from "vue-select";

import DatePicker from "../Common/DatePickerAdapter.vue";
import "vue-datepicker-next/index.css";
import { debounce } from "vue-debounce";
import InventoryTabEmpty from "./InventoryTabEmpty.vue";

export default {
  props: {
    id: { required: true },
    allUsers: { required: true },
    app_metadata: { required: true },
    time_zone: String,
  },
  name: "InventoryManageWebInspection",
  data() {
    return {
      vehicle_inspection_report: null,
      inventory_vehicle_inspection_id: null,
      default_vehicle_inspection_report: null,
      report_loading: false,
      report_failed: false,
      show_vehicle_inspection_report_notice: null,
      created_at: null,
      updated_at: null,
      edit: {
        main_index: null,
        index: null,
      },
      edit_backup: null,
      // Answers of an item: saved value, name on the button, colour
      statuses: [
        { value: "Passed", label: "Passed", color: "is-passed" },
        { value: "Imperfections", label: "Imperfections", color: "is-warn" },
        { value: "Not Applicable", label: "N/A", color: "is-na" },
      ],
    };
  },
  components: {
    "v-select": vSelect,
    InventoryTabEmpty,
    DatePicker,
  },
  methods: {
    pretty: prettyLabel,
    countOf(section, value) {
      return (section.list || []).filter((item) => item.value == value).length;
    },
    // Editing: -1, -1 is the report title and description; otherwise section and item number
    editTarget(main_index, index) {
      const report = this.vehicle_inspection_report;
      return main_index === -1 ? report : report.sections[main_index].list[index];
    },
    isEditing(main_index, index) {
      return this.edit.main_index === main_index && this.edit.index === index;
    },
    startEdit(main_index, index) {
      this.closeEdit(); // text typed in another item stays
      const { title, description } = this.editTarget(main_index, index);
      this.edit_backup = { title, description };
      this.edit = { main_index, index };
    },
    // Puts the old text back
    cancelEdit() {
      if (this.edit.main_index !== null && this.edit_backup) {
        Object.assign(this.editTarget(this.edit.main_index, this.edit.index), this.edit_backup);
      }
      this.closeEdit();
    },
    closeEdit() {
      this.edit = { main_index: null, index: null };
      this.edit_backup = null;
    },
    saveEdit() {
      this.closeEdit();
      this.triggerSaveWebInspectionData();
    },
    async loadReport() {
      this.report_loading = true;
      this.report_failed = false;
      try {
        await this.getInventoryWebInspectionConfigurations();
        await this.getInventoryWebInspectionData(this.$route.params.id);
      } catch (error) {
        this.report_failed = true;
      } finally {
        this.report_loading = false;
      }
    },
    triggerSaveWebInspectionData: debounce(function () {
      this.saveInventoryWebInspectionData();
    }, "700ms"),
    confirmResetAction() {
      const vm = this;
      this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Cancel",
        confirmButtonText: "Confirm",
        toast: false,
        position: "center",
        text: "Please confirm if you want to reset the vehicle inspection sheet.",
      }).then((result) => {
        console.log(result);
        if (result.isDismissed) {
        } else if (result.isConfirmed) {
          vm.closeEdit();
          vm.vehicle_inspection_report = JSON.parse(
            JSON.stringify(vm.default_vehicle_inspection_report)
          );
          vm.saveInventoryWebInspectionData();
        }
      });
    },
    async getInventoryWebInspectionData(inventory_id) {
      const vm = this;
      await axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/inventory/" +
          inventory_id +
          "/vehicle-inspection",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.vehicle_inspection_report = JSON.parse(data.detail);
          this.inventory_vehicle_inspection_id = data.id;
          this.created_at = this.$helpers.changeUTCtoLocalDate(
            data.created_at,
            "MM/DD/YYYY hh:mm A",
            this.time_zone
          );
          this.updated_at = this.$helpers.changeUTCtoLocalDate(
            data.updated_at,
            "MM/DD/YYYY hh:mm A",
            this.time_zone
          );
        })
        .catch(({ response }) => {
          this.vehicle_inspection_report = JSON.parse(
            JSON.stringify(this.default_vehicle_inspection_report)
          );
        });
    },
    async getInventoryWebInspectionID(inventory_id) {
      const vm = this;
      await axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/inventory/" +
          inventory_id +
          "/vehicle-inspection",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.inventory_vehicle_inspection_id = data.id;
        })
        .catch(({ response }) => {});
    },
    async saveInventoryWebInspectionData() {
      const vm = this;
      let formData = new FormData();
      formData.append("detail", JSON.stringify(this.vehicle_inspection_report));

      let request_url = window.location.origin;
      let update_request =
        !isNaN(this.inventory_vehicle_inspection_id) &&
        this.inventory_vehicle_inspection_id != null;

      let success_message = update_request
        ? `Inventory vehicle inspection report updated.`
        : `Inventory vehicle inspection report added.`;

      request_url = update_request
        ? `${request_url}/api/business/inventory/${this.$route.params.id}/vehicle-inspection/update/${this.inventory_vehicle_inspection_id}`
        : `${request_url}/api/business/inventory/${this.$route.params.id}/vehicle-inspection`;

      //message during request
      let request_message = update_request
        ? `Updating inventory vehicle inspection report ...`
        : `Adding new inventory vehicle inspection report ...`;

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

          if (vm.$route.params.id && vm.$route.name == "inventory-update") {
            vm.getInventoryWebInspectionID(vm.$route.params.id);
          }
        })
        .catch(function (error) {
          let update_request =
            !isNaN(vm.inventory_vehicle_inspection_id) &&
            vm.inventory_vehicle_inspection_id != null;
          let error_message = update_request
            ? "There were errors while updating the vehicle inspection report."
            : "There were some errors while adding vehicle inspection report.";
          toast.fail(error_message);
          toast.close();
        });

      await this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "inventory",
        "vehicle_inspection",
        "save"
      );
    },
    setInspectionPropertyValue(main_index, index, value) {
      this.vehicle_inspection_report["sections"][main_index]["list"][index][
        "value"
      ] = value;
    },
    setVisibility(main_index, index) {
      let value =
        this.vehicle_inspection_report["sections"][main_index]["list"][index][
          "visibility"
        ];
      this.vehicle_inspection_report["sections"][main_index]["list"][index][
        "visibility"
      ] = value == "1" ? "0" : "1";
    },
    async getInventoryWebInspectionConfigurations() {
      let request_url =
        window.location.origin +
        "/api/business/configurations/active/inventory";
      await axios({
        method: "get",
        url: request_url,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      }).then(({ data }) => {
        for (const key in data) {
          if (data.hasOwnProperty(key)) {
            const element = data[key];
            if (element.key == "default_vehicle_inspection_report") {
              this.default_vehicle_inspection_report = JSON.parse(
                element.value
              );
            } else if (element.key == "show_vehicle_inspection_report_notice") {
              this.show_vehicle_inspection_report_notice = JSON.parse(
                element.value
              );
            }
          }
        }
      });
    },
  },
  async created() {
    await this.loadReport();
  },
};
</script>
<style lang="scss">
@import "../../assets/scss/checklist-form";

#inventory-vehicle-inspection-panel {
  .vdpComponent {
    height: 3.9em !important;
  }
  .vdpComponent > input {
    padding-left: 2.2em !important;
    line-height: 1.4;
    color: #777;
    background-color: #ffffff !important;
    background-clip: padding-box;
    border: 1px solid #dfe3e7;
    border-radius: 0.267rem;
    font-size: 1.414em;
  }

  .vdpComponent input {
    background: white;
    border: 0px;
  }
  .vdpComponent input:read-only {
    background: white !important;
    padding-right: 0em;
    font-size: 1.414em;
    border: 0px;
    padding-left: 0px !important;
  }

  .vdpComponent .vdpTimeUnit {
    min-width: 50px;
  }

  .notification-icon-small {
    font-size: 0.505em;
    height: 50px;
    width: 50px;
  }

  .vdpComponent .vdpClearInput {
    display: none !important;
  }

  /* ---------- Redesign (layout + look only) ---------- */
  .wi-page { padding: 0 0 24px; color: #0f172a; }
  .wi-notice {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 0 0 12px;
    padding: 10px 14px;
    border: 1px solid #fecaca;
    border-radius: 10px;
    background: #fef2f2;
    color: #b91c1c;
    font-size: 14.13px;
    i { font-size: 18.17px; margin-top: 1px; }
    strong { font-weight: 500; }
  }
  .wi-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    margin-bottom: 12px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  }
  .wi-report { padding: 16px 18px; }
  .wi-report-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }
  .wi-report-text { flex: 1 1 auto; min-width: 0; }
  .wi-report-title {
    margin: 0 0 4px;
    font-size: 20px;
    font-weight: 700;
    color: #0f172a;
  }
  .wi-report-desc {
    font-size: 14.13px;
    line-height: 1.55;
    color: #64748b;
    white-space: pre-line;
  }
  .wi-report-actions {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
  }
  .wi-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 34px; padding: 0 14px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; color: #1d4ed8; font-size: 13.12px; font-weight: 600; cursor: pointer;
    i { font-size: 16px; }
    &:hover { background: #f1f5f9; }
    &--primary { min-width: 76px; background: #2563eb; border-color: #2563eb; color: #fff;
      &:hover { background: #1d4ed8; border-color: #1d4ed8; } }
    &--sm { height: 30px; padding: 0 12px; } }
  .wi-input {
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
  .wi-textarea { min-height: 72px; margin-top: 6px; }

  .wi-meta { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 14px 24px; margin-top: 16px; padding-top: 14px; border-top: 1px solid #eef2f6; }
  .wi-meta-item { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .wi-meta-item > .wi-label { margin: 0 !important; padding: 0 !important; font-size: 14.12px !important; font-weight: 600 !important; line-height: 20px; color: #0f172a !important; text-transform: none; letter-spacing: 0; }
  .wi-select { width: 240px; height: 36px; margin: 0; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14.13px; }
  .wi-date { position: relative; width: 240px; margin: 0;
    .mx-datepicker { width: 100%; display: block; }
    .mx-input { height: 36px; border: 1px solid #cbd5e1; border-radius: 8px; box-shadow: none; font-size: 14.13px; color: #0f172a; } }
  .wi-switch { height: 36px; min-height: 0; margin: 0; display: flex; align-items: center; }
  .wi-stamp { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px; margin-top: 14px; font-size: 13.12px; color: #64748b; }

  .dcx { @include checklist-tiles; }
  /* The answer names are longer here, so 3 boxes in a row */
  .dcx .dcx-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .wi-sec-head { flex-wrap: wrap; justify-content: space-between; gap: 6px 16px; }
  .wi-counts { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: 13.12px; color: #475569;
    span { display: inline-flex; align-items: center; gap: 5px;
      &::before { content: ""; width: 9px; height: 9px; border-radius: 50%; background: #94a3b8; }
      &.is-passed::before { background: #16a34a; }
      &.is-warn::before { background: #f59e0b; } }
    b { color: #0f172a; } }
  .wi-tile-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
  .wi-tile-top .dcx-q { padding-top: 4px; overflow-wrap: anywhere; }
  .wi-tools { flex: 0 0 auto; display: flex; gap: 2px; margin-right: -6px; }
  .wi-tool { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 7px; background: transparent; color: #64748b; font-size: 17px; cursor: pointer;
    &:hover { background: #e2e8f0; color: #0f172a; } }
  .wi-note { margin: 0; font-size: 13.12px; line-height: 1.45; color: #475569; white-space: pre-line; overflow-wrap: anywhere; }
  /* Answers of one row stay on the same line, also when a question has two lines */
  .wi-answer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: auto; }
  .wi-edit-actions { display: flex; justify-content: flex-end; gap: 8px; }
  .wi-tile.is-hidden { background: #f1f5f9; border-style: dashed;
    .dcx-q, .wi-note { color: #64748b; } }
  .wi-hidden-tag { margin-left: auto; padding: 2px 8px; border-radius: 6px; background: #e2e8f0; font-size: 12.12px; font-weight: 600; color: #475569; }

  @media (max-width: 1299.98px) { .dcx .dcx-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 767.98px) {
    .dcx .dcx-grid { grid-template-columns: 1fr; }
    .wi-report-top { flex-wrap: wrap; }
    .wi-answer .dcx-seg-btn { padding: 5px 11px; }
  }
}
</style>
