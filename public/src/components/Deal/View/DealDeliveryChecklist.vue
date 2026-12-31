<template>
  <div
    class="tab-pane"
    id="deal-delivery-checklist-panel"
    aria-labelledby="Delivery Checklist"
    role="tabpanel"
  >
    <section id="delivery-checklist-panel" class="dck-page">
      <!-- No checklist (or still loading / could not be loaded) -->
      <inventory-tab-empty
        v-if="vehicle_delivery_checklist === null"
        :loading="checklist_loading"
        :failed="checklist_failed"
        icon="bx-task"
        title="No delivery checklist yet"
        text="The delivery checklist of this deal will show here."
        @retry="loadChecklist"
      />
      <template v-else>
        <!-- summary: title, progress, filter and actions -->
        <div class="dck-stick"><div class="dck-card dck-top">
          <div class="dck-top-row">
            <div class="dck-top-text">
              <h4>{{ vehicle_delivery_checklist.title }}</h4>
              <p v-if="vehicle_delivery_checklist.description">{{ vehicle_delivery_checklist.description }}</p>
            </div>
            <div class="dck-filter" role="group" aria-label="Show">
              <button type="button" :class="{ on: filter === 'all' }" @click="filter = 'all'">All <span>{{ itemTotal }}</span></button>
              <button type="button" :class="{ on: filter === 'pending' }" @click="filter = 'pending'">Pending <span>{{ pendingTotal }}</span></button>
              <button type="button" :class="{ on: filter === 'done' }" @click="filter = 'done'">Done <span>{{ doneTotal }}</span></button>
            </div>
            <div class="dck-actions">
              <button type="button" class="zd-btn zd-btn--secondary" title="Reset Delivery Checklist" @click="confirmResetAction">
                <i class="bx bx-reset"></i> Reset
              </button>
              <button
                type="button"
                class="zd-btn zd-btn--primary"
                title="Save Details"
                @click="
                  edit.main_index = null;
                  edit.index = null;
                  saveDeliveryChecklistData();
                "
              >
                <i class="bx bx-save"></i> Save
              </button>
            </div>
          </div>
          <div class="dck-progress">
            <div class="dck-track" role="progressbar" aria-label="Checklist progress" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="progressPct"><span :style="{ width: progressPct + '%' }"></span></div>
            <b>{{ progressPct }}%</b>
            <span class="dck-meta" v-if="created_at !== null">Created {{ created_at }} · Updated {{ updated_at }}</span>
          </div>
        </div></div>

        <!-- sections: two columns of cards, one on small screens -->
        <div class="dck-cols">
          <div v-for="(column, column_index) in sectionColumns" :key="'dck_col_' + column_index" class="dck-col">
            <div v-for="{ section, main_index } in column" :key="'dck_sec_' + main_index" class="dck-card">
              <div class="dck-head">
                <h4>{{ sectionTitle(section.name) }}</h4>
                <span class="dck-count" :class="{ 'is-done': section.list.length && sectionDone(section) === section.list.length }">{{ sectionDone(section) }} of {{ section.list.length }}</span>
              </div>
              <ul class="dck-list">
                <template v-for="(item, index) in section.list" :key="`section_` + main_index + `_` + index">
                  <li class="dck-item" v-if="showItem(item)" :class="{ 'is-done': item.value === 'Yes', 'is-editing': edit.main_index == main_index && edit.index == index }">
                    <label class="dck-check">
                      <input
                        type="checkbox"
                        v-model="vehicle_delivery_checklist['sections'][main_index]['list'][index]['value']"
                        :true-value="'Yes'"
                        :false-value="'No'"
                        @change="saveDeliveryChecklistData()"
                      />
                      <span class="dck-tick"><i class="bx bx-check"></i></span>
                      <span class="dck-name">{{ item.title }}</span>
                    </label>
                    <button
                      type="button"
                      class="dck-edit"
                      v-if="!(edit.main_index == main_index && edit.index == index)"
                      :title="item.description ? 'Edit Details' : 'Add Details'"
                      :aria-label="(item.description ? 'Edit details of ' : 'Add details to ') + item.title"
                      @click="edit.main_index = main_index; edit.index = index;"
                    >
                      <i class="bx bx-pencil"></i>
                    </button>
                    <div v-if="edit.main_index == main_index && edit.index == index" class="dck-form">
                      <textarea
                        rows="2"
                        placeholder="Additional details..."
                        v-model="vehicle_delivery_checklist['sections'][main_index]['list'][index]['description']"
                      ></textarea>
                      <div>
                        <button type="button" class="zd-btn zd-btn--primary" @click="edit.main_index = null; edit.index = null; saveDeliveryChecklistData();">Save</button>
                        <button type="button" class="zd-btn zd-btn--secondary" @click="edit.main_index = null; edit.index = null;">Cancel</button>
                      </div>
                    </div>
                    <p v-else-if="item.description" class="dck-desc">{{ item.description }}</p>
                  </li>
                </template>
                <li v-if="!(section.list || []).some(showItem)" class="dck-none">{{ emptySectionText }}</li>
              </ul>
            </div>
          </div>
        </div>
      </template>
    </section>
  </div>
</template>
<script>
import Toast from "../../../library/Toast";
import InventoryTabEmpty from "../../Inventory/InventoryTabEmpty.vue";
import stickyCards from "../../../mixins/stickyCards";

export default {
  props: {
    id: { required: true },
    allUsers: { required: true },
    app_metadata: { required: true },
    time_zone: String,
    primary_customer_name: { required: false },
    inventory_details: { required: false },
  },
  name: "DealDeliveryChecklist",
  components: { InventoryTabEmpty },
  mixins: [stickyCards], // the shorter column stays in view while the longer one scrolls
  data() {
    return {
      vehicle_delivery_checklist_id: null,
      default_vehicle_delivery_checklist: null,
      vehicle_delivery_checklist: null,
      checklist_loading: true,
      checklist_failed: false,
      created_at: null,
      updated_at: null,
      edit: {
        main_index: null,
        index: null,
      },
      filter: "all",
    };
  },
  computed: {
    allItems() {
      const sec = (this.vehicle_delivery_checklist && this.vehicle_delivery_checklist.sections) || [];
      return sec.reduce((all, s) => all.concat(s.list || []), []);
    },
    itemTotal() {
      return this.allItems.length;
    },
    doneTotal() {
      return this.allItems.filter((i) => i.value === "Yes").length;
    },
    pendingTotal() {
      return this.itemTotal - this.doneTotal;
    },
    // the sections in two columns, each next one goes under the shorter column
    sectionColumns() {
      const columns = [[], []];
      const size = [0, 0];
      ((this.vehicle_delivery_checklist && this.vehicle_delivery_checklist.sections) || []).forEach((section, main_index) => {
        const to = size[1] < size[0] ? 1 : 0;
        columns[to].push({ section, main_index });
        size[to] += (section.list || []).length + 2;
      });
      return columns.filter((column) => column.length);
    },
    emptySectionText() {
      if (this.filter === "done") return "Nothing done yet in this section.";
      if (this.filter === "pending") return "Nothing pending in this section.";
      return "No items in this section.";
    },
    progressPct() {
      return this.itemTotal ? Math.round((this.doneTotal / this.itemTotal) * 100) : 0;
    },
  },
  watch: {
    inventory_details: function(newVal, oldVal) {
      if (this.vehicle_delivery_checklist) {
        this.changeVehicleSectionNames();
        this.saveDeliveryChecklistData(false);
      }
    },
    primary_customer_name: function(newVal, oldVal) {
      if (this.vehicle_delivery_checklist) {
        this.changeVehicleSectionNames();
        this.saveDeliveryChecklistData(false);
      }
    },
    vehicle_delivery_checklist: function(newVal, oldVal) {
      this.changeVehicleSectionNames();
      if (!this._stickyUpdate) {
        this.$nextTick(() => this.setupStickyCards(".dck-cols", ".dck-col", { header: ".zd-deal-root > .app-content.fixed-height-block, .dck-stick", footer: ".custom-footer-fixed-action-bar", gap: 12 }));
      }
      let remaining_count = this.vehicle_delivery_checklist.sections.reduce(
        (count, section) => {
          let current_count = section.list.filter(
            (item) => item.value !== "Yes",
          ).length;
          return count + current_count;
        },
        0,
      );

      Event.fire("delivery_checklist_count", remaining_count);
    },
  },
  methods: {
    sectionDone(section) {
      return (section.list || []).filter((i) => i.value === "Yes").length;
    },
    // Only for the screen: "VEHICLE CHECKLIST" -> "Vehicle Checklist", "CUSTOMER: Paul B" -> "Customer: Paul B"
    sectionTitle(name) {
      const [first, ...rest] = String(name || "").split(":");
      const label = first.trim().toLowerCase().replace(/(^|[\s-])\w/g, (c) => c.toUpperCase());
      const value = rest.join(":").trim();
      return value && value.toLowerCase() !== label.toLowerCase() ? `${label}: ${value}` : label;
    },
    showItem(item) {
      if (this.filter === "done") return item.value === "Yes";
      if (this.filter === "pending") return item.value !== "Yes";
      return true;
    },
    changeVehicleSectionNames() {
      if (typeof this.vehicle_delivery_checklist === "object") {
        for (const key in this.vehicle_delivery_checklist.sections) {
          if (
            this.vehicle_delivery_checklist.sections[key].name.includes(
              `CUSTOMER`,
            ) &&
            typeof this.primary_customer_name == `string`
          ) {
            this.vehicle_delivery_checklist.sections[
              key
            ].name = `CUSTOMER: ${this.primary_customer_name}`;
          } else if (
            this.vehicle_delivery_checklist.sections[key].name.includes(
              `VEHICLE`,
            ) &&
            typeof this.inventory_details == `string`
          ) {
            this.vehicle_delivery_checklist.sections[
              key
            ].name = `VEHICLE: ${this.inventory_details}`;
          }
        }
      }
    },
    confirmResetAction() {
      const vm = this;
      this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Cancel",
        confirmButtonText: "Confirm",
        toast: false,
        position: "center",
        text: "Please confirm if you want to reset the delivery checklist.",
      }).then((result) => {
        console.log(result);
        if (result.isDismissed) {
        } else if (result.isConfirmed) {
          vm.vehicle_delivery_checklist = JSON.parse(
            JSON.stringify(vm.default_vehicle_delivery_checklist),
          );
          vm.saveDeliveryChecklistData();
        }
      });
    },
    // the item whose details are open for editing, in the given checklist
    editedItem(checklist) {
      const section = checklist && this.edit.main_index !== null && (checklist.sections || [])[this.edit.main_index];
      return (section && (section.list || [])[this.edit.index]) || null;
    },
    async loadChecklist() {
      this.checklist_loading = true;
      this.checklist_failed = false;
      try {
        await this.getDeliveryChecklistConfigurations();
        await this.getDeliveryChecklist();
      } catch (error) {
        this.checklist_failed = true;
        console.log(error);
      }
      this.checklist_loading = false;
    },
    async getDeliveryChecklist() {
      const vm = this;
      await axios({
        method: "get",
        url: `${window.location.origin}/api/business/deals/${this.$route.params.id}/common/delivery-checklist`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          if (data.length > 0) {
            const checklist = JSON.parse(data[0].detail);
            // Details being typed right now are kept: this answer may come from an earlier save
            const typing = this.editedItem(this.vehicle_delivery_checklist);
            const saved = this.editedItem(checklist);
            if (typing && saved) saved.description = typing.description;
            this.vehicle_delivery_checklist = checklist;
            this.vehicle_delivery_checklist_id = data[0].id;
            this.created_at = this.$helpers.changeUTCtoLocalDate(
              data[0].created_at.date,
              "MM/DD/YYYY hh:mm A",
              this.time_zone,
            );
            this.updated_at = this.$helpers.changeUTCtoLocalDate(
              data[0].updated_at.date,
              "MM/DD/YYYY hh:mm A",
              this.time_zone,
            );
          }
        })
        .catch(({ response }) => {
          // 400 / 404 mean there is nothing to show; anything else is a real failure
          this.checklist_failed = !response || ![400, 404].includes(response.status);
          this.vehicle_delivery_checklist = JSON.parse(
            JSON.stringify(this.default_vehicle_delivery_checklist),
          );
        });
    },
    async saveDeliveryChecklistData(show_toast = true) {
      const vm = this;
      let formData = new FormData();
      formData.append(
        "detail",
        JSON.stringify(this.vehicle_delivery_checklist),
      );

      let request_url = window.location.origin;
      let update_request =
        !isNaN(this.vehicle_delivery_checklist_id) &&
        this.vehicle_delivery_checklist_id != null;

      let success_message = update_request
        ? `Deal Delivery Checklist updated.`
        : `Deal Delivery Checklist added.`;

      request_url = update_request
        ? `${request_url}/api/business/deals/${this.$route.params.id}/common/delivery-checklist/update/${this.vehicle_delivery_checklist_id}`
        : `${request_url}/api/business/deals/${this.$route.params.id}/common/delivery-checklist/create`;

      //message during request
      let request_message = update_request
        ? `Updating Deal Delivery Checklist ...`
        : `Adding new Deal Delivery Checklist ...`;

      const toast = new Toast(request_message);

      if (show_toast) {
        toast.fire();
      }

      await axios({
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
          if (show_toast) {
            toast.success(data.success);
            toast.close();
          }

          if (vm.$route.params.id && vm.$route.name == "deal-update") {
            vm.getDeliveryChecklist();
          }
        })
        .catch(function(error) {
          let update_request =
            !isNaN(vm.vehicle_delivery_checklist_id) &&
            vm.vehicle_delivery_checklist_id != null;
          let error_message = update_request
            ? "There were errors while updating the delivery checklist."
            : "There were some errors while adding delivery checklist.";

          if (show_toast) {
            toast.fail(error_message);
            toast.close();
          }
        });

      await this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "deal",
        "deal_delivery_checklist",
        "",
      );
    },
    async getDeliveryChecklistConfigurations() {
      let request_url =
        window.location.origin + "/api/business/configurations/active/deal";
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
            if (element.key == "default_vehicle_delivery_checklist") {
              this.default_vehicle_delivery_checklist = JSON.parse(
                element.value,
              );
            }
          }
        }
      });
    },
  },
  async created() {
    await this.loadChecklist();
  },
  beforeUnmount() {
    Event.vue.$off("delivery_checklist_count", null);
  },
};
</script>
<style lang="scss">
/* Same cards, spacing and text sizes as the General tab */
#deal-delivery-checklist-panel .dck-page {
  font-family: var(--zd-font-family); font-size: 14.13px; color: #0f172a;

  .dck-card { border: 1px solid #e2e8f0; border-radius: 14px; background: #fff; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); overflow: hidden; }
  /* the summary stays under the tabs while the list scrolls; its grey padding hides the rows behind it */
  .dck-stick { position: sticky; top: var(--zd-header-height, 152px); z-index: 5; margin: -12px -16px 12px; padding: 12px 16px 0; background: #f5f7fb; }
  .dck-top { padding: 12px 14px; }
  .dck-top-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; }
  .dck-top-text { flex: 1 1 260px; min-width: 0;
    h4 { margin: 0; font-size: 16.15px; font-weight: 700; line-height: 1.4; color: #0f172a; }
    p { margin: 2px 0 0; font-family: inherit; font-size: 13.12px; line-height: 1.45; color: #64748b; } }
  .dck-actions { display: flex; gap: 8px; }

  .dck-progress { display: flex; align-items: center; gap: 12px; margin-top: 10px;
    b { min-width: 38px; font-size: 14.13px; font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; } }
  .dck-track { flex: 1; height: 8px; border-radius: 999px; background: #e8edf3; overflow: hidden;
    span { display: block; height: 100%; border-radius: 999px; background: #22a05a; transition: width .25s ease; } }
  .dck-filter { display: inline-flex; gap: 2px; padding: 3px; border-radius: 9px; background: #f1f5f9;
    button { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px; border: 0; border-radius: 7px; background: transparent; font-family: inherit; font-size: 13.12px; font-weight: 600; color: #475569; cursor: pointer;
      span { font-weight: 500; color: #64748b; font-variant-numeric: tabular-nums; }
      &.on { background: #fff; color: #1d4ed8; box-shadow: 0 1px 3px rgba(15, 23, 42, .12); span { color: #1d4ed8; } }
      &:focus-visible { outline: 2px solid #2563eb; outline-offset: 1px; } } }
  .dck-meta { font-size: 13.12px; color: #64748b; }

  .dck-cols { display: flex; align-items: flex-start; gap: 12px; }
  /* --zd-sticky-top: see mixins/stickyCards.js */
  .dck-col { position: sticky; top: var(--zd-sticky-top, 12px); flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 12px; }

  .dck-head { display: flex; align-items: center; gap: 10px; min-height: 52px; padding: 8px 14px;
    h4 { flex: 1; min-width: 0; margin: 0; font-size: 16.15px; font-weight: 700; line-height: 1.35; color: #0f172a; overflow-wrap: anywhere; } }
  .dck-count { flex: none; padding: 3px 10px; border-radius: 7px; background: #eaf1ff; font-size: 13.12px; font-weight: 600; color: #1d4ed8; font-variant-numeric: tabular-nums;
    &.is-done { background: #e3f6e8; color: #1e8a43; } }

  .dck-list { margin: 0; padding: 0; border-top: 1px solid #e2e8f0; list-style: none; }
  .dck-item { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 10px; padding: 5px 14px; border-top: 1px solid #eef2f6;
    &:first-child { border-top: 0; }
    &:hover { background: #f8fafc; }
    &.is-editing { padding-bottom: 12px; background: #f8fafc; }
    &.is-done .dck-name { font-weight: 500; color: #64748b; } }
  .dck-check { display: flex; align-items: center; gap: 10px; min-width: 0; min-height: 32px; margin: 0; padding: 4px 0; letter-spacing: 0; text-transform: none; cursor: pointer;
    input { position: absolute; width: 1px; height: 1px; opacity: 0; }
    input:checked + .dck-tick { border-color: #22a05a; background: #22a05a; color: #fff; }
    input:focus-visible + .dck-tick { box-shadow: 0 0 0 3px rgba(37, 99, 235, .25); } }
  .dck-tick { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border: 1.5px solid #94a3b8; border-radius: 6px; background: #fff; font-size: 16px; color: transparent; transition: background .12s, border-color .12s; }
  .dck-name { min-width: 0; font-size: 14.13px; font-weight: 600; line-height: 1.4; color: #0f172a; overflow-wrap: anywhere; }
  .dck-edit { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 8px; background: transparent; font-size: 17px; color: #94a3b8; cursor: pointer;
    &:hover, &:focus-visible { background: #eaf1ff; color: #1d4ed8; outline: 0; } }
  .dck-desc { grid-column: 1 / -1; margin: -2px 0 6px; padding-left: 30px; font-family: inherit; font-size: 13.12px; line-height: 1.45; color: #475569; white-space: pre-line; overflow-wrap: anywhere; }
  .dck-form { grid-column: 1 / -1; padding-left: 30px;
    textarea { display: block; width: 100%; padding: 9px 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; font-family: inherit; font-size: 14.13px; line-height: 1.45; color: #0f172a; resize: vertical;
      &:focus { outline: 0; border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, .12); } }
    div { display: flex; gap: 8px; margin-top: 8px; } }
  .dck-none { padding: 18px 14px; text-align: center; color: #64748b; }

  @media (max-width: 991.98px) { .dck-stick { position: static; } .dck-progress { flex-wrap: wrap; } .dck-cols { flex-direction: column; align-items: stretch; } .dck-col { position: static; flex: none; } }
}
/* a locked deal: the labels would still tick the boxes */
.freeze #deal-delivery-checklist-panel .dck-check { pointer-events: none; }
</style>
