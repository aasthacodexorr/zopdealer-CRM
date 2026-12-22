<template>
  <div
    class="tab-pane"
    id="deal-delivery-checklist-panel"
    aria-labelledby="Delivery Checklist"
    role="tabpanel"
  >
    <section
      id="delivery-checklist-panel"
      class="zd-dc"
      v-show="vehicle_delivery_checklist !== null"
    >
      <template v-if="vehicle_delivery_checklist !== null">
        <!-- header: title, progress and actions -->
        <div class="zd-dc-head">
          <div class="zd-dc-head-text">
            <h3>{{ vehicle_delivery_checklist.title }}</h3>
            <p v-if="vehicle_delivery_checklist.description">{{ vehicle_delivery_checklist.description }}</p>
          </div>
          <div class="zd-dc-actions">
            <button type="button" class="zd-dc-btn" title="Reset Delivery Checklist" @click="confirmResetAction">
              <i class="bx bx-reset"></i>Reset
            </button>
            <button
              type="button"
              class="zd-dc-btn zd-dc-btn--primary"
              title="Save Details"
              @click="
                edit.main_index = null;
                edit.index = null;
                saveDeliveryChecklistData();
              "
            >
              <i class="bx bx-save"></i>Save
            </button>
          </div>
        </div>

        <div class="zd-dc-progress">
          <div class="zd-dc-progress-top">
            <b>{{ doneTotal }} of {{ itemTotal }} completed</b>
            <span>{{ pendingTotal }} remaining</span>
          </div>
          <div class="zd-dc-bar"><span :style="{ width: progressPct + '%' }"></span></div>
          <div class="zd-dc-progress-bottom">
            <div class="zd-dc-filter">
              <button type="button" :class="{ on: filter === 'all' }" @click="filter = 'all'">All</button>
              <button type="button" :class="{ on: filter === 'pending' }" @click="filter = 'pending'">Pending</button>
              <button type="button" :class="{ on: filter === 'done' }" @click="filter = 'done'">Done</button>
            </div>
            <span class="zd-dc-meta" v-if="created_at !== null">Created {{ created_at }} · Updated {{ updated_at }}</span>
          </div>
        </div>

        <!-- sections -->
        <div
          class="zd-dc-section"
          v-for="(section, main_index) in vehicle_delivery_checklist.sections"
          :key="section.name"
        >
          <button type="button" class="zd-dc-section-head" @click="toggleSection(main_index)">
            <span class="zd-dc-section-name">{{ section.name }}</span>
            <span class="zd-dc-count" :class="{ 'is-done': sectionDone(section) === section.list.length }">{{ sectionDone(section) }}/{{ section.list.length }}</span>
            <i class="bx" :class="collapsed[main_index] ? 'bx-chevron-down' : 'bx-chevron-up'"></i>
          </button>
          <ul class="zd-dc-list" v-show="!collapsed[main_index]">
            <template v-for="(item, index) in section.list" :key="`section_` + main_index + `_` + index">
              <li class="zd-dc-item" v-if="showItem(item)" :class="{ 'is-done': item.value === 'Yes', 'is-editing': edit.main_index == main_index && edit.index == index }">
                <label class="zd-dc-check">
                  <input
                    type="checkbox"
                    v-model="vehicle_delivery_checklist['sections'][main_index]['list'][index]['value']"
                    :true-value="'Yes'"
                    :false-value="'No'"
                    @change="saveDeliveryChecklistData()"
                  />
                  <span><i class="bx bx-check"></i></span>
                </label>
                <span class="zd-dc-no">{{ index + 1 }}</span>
                <div class="zd-dc-body">
                  <b class="zd-dc-title">{{ item.title }}</b>
                  <template v-if="edit.main_index == main_index && edit.index == index">
                    <textarea
                      class="form-control zd-dc-text"
                      rows="2"
                      placeholder="Additional details..."
                      v-model="vehicle_delivery_checklist['sections'][main_index]['list'][index]['description']"
                    ></textarea>
                    <div class="zd-dc-edit-actions">
                      <button type="button" class="zd-dc-btn zd-dc-btn--primary zd-dc-btn--sm" @click="edit.main_index = null; edit.index = null; saveDeliveryChecklistData();">Save</button>
                      <button type="button" class="zd-dc-btn zd-dc-btn--sm" @click="edit.main_index = null; edit.index = null;">Cancel</button>
                    </div>
                  </template>
                  <span class="zd-dc-desc" v-else-if="item.description">{{ item.description }}</span>
                  <span class="zd-dc-desc zd-dc-desc--empty" v-else>No additional details</span>
                </div>
                <button
                  type="button"
                  class="zd-dc-icon"
                  v-if="!(edit.main_index == main_index && edit.index == index)"
                  title="Add Details"
                  @click="edit.main_index = main_index; edit.index = index;"
                >
                  <i class="bx bx-pencil"></i>
                </button>
              </li>
            </template>
          </ul>
        </div>
      </template>
    </section>
  </div>
</template>
<script>
import Toast from "../../../library/Toast";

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
  data() {
    return {
      vehicle_delivery_checklist_id: null,
      default_vehicle_delivery_checklist: null,
      vehicle_delivery_checklist: null,
      created_at: null,
      updated_at: null,
      edit: {
        main_index: null,
        index: null,
      },
      filter: "all",
      collapsed: {},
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
    showItem(item) {
      if (this.filter === "done") return item.value === "Yes";
      if (this.filter === "pending") return item.value !== "Yes";
      return true;
    },
    toggleSection(i) {
      this.collapsed = Object.assign({}, this.collapsed, { [i]: !this.collapsed[i] });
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
            this.vehicle_delivery_checklist = JSON.parse(data[0].detail);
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
    await this.getDeliveryChecklistConfigurations();
    await this.getDeliveryChecklist();
  },
  beforeUnmount() {
    Event.vue.$off("delivery_checklist_count", null);
  },
};
</script>
<style lang="scss">
#deal-delivery-checklist-panel .zd-dc {
  --dc-border: #e2e8f0;
  --dc-text: #0f172a;
  --dc-muted: #64748b;
  --dc-primary: #2563eb;
  font-family: var(--zd-font-family);
  font-size: 14.13px;
  color: var(--dc-text);
  padding: 14px 16px 24px;
  max-width: 1100px;

  .zd-dc-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 12px;
    h3 { margin: 0; font-size: 18px; font-weight: 700; color: var(--dc-text); }
    p { margin: 4px 0 0; color: var(--dc-muted); } }
  .zd-dc-actions { display: flex; gap: 8px; flex-shrink: 0; }
  .zd-dc-btn { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; border-radius: 8px; border: 1px solid var(--dc-border); background: #fff; color: var(--dc-text); font-weight: 600; font-size: 14.13px; cursor: pointer;
    i { font-size: 18px; }
    &:hover { background: #f8fafc; }
    &--primary { background: var(--dc-primary); border-color: var(--dc-primary); color: #fff; &:hover { background: #1d4ed8; } }
    &--sm { height: 30px; padding: 0 12px; font-size: 13px; } }

  .zd-dc-progress { background: #fff; border: 1px solid var(--dc-border); border-radius: 12px; padding: 14px 16px; margin-bottom: 14px; }
  .zd-dc-progress-top { display: flex; justify-content: space-between; margin-bottom: 8px; span { color: var(--dc-muted); } }
  .zd-dc-bar { height: 8px; border-radius: 999px; background: #e8edf3; overflow: hidden;
    span { display: block; height: 100%; background: #22a05a; border-radius: 999px; transition: width .25s ease; } }
  .zd-dc-progress-bottom { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 12px; flex-wrap: wrap; }
  .zd-dc-filter { display: inline-flex; background: #f1f5f9; border-radius: 999px; padding: 3px;
    button { border: 0; background: transparent; padding: 4px 14px; border-radius: 999px; font-weight: 600; color: var(--dc-muted); cursor: pointer;
      &.on { background: #fff; color: var(--dc-primary); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12); } } }
  .zd-dc-meta { color: var(--dc-muted); font-size: 12.12px; }

  .zd-dc-section { background: #fff; border: 1px solid var(--dc-border); border-radius: 12px; margin-bottom: 14px; overflow: hidden; }
  .zd-dc-section-head { width: 100%; display: flex; align-items: center; gap: 10px; padding: 12px 16px; border: 0; background: #f1f5fb; text-align: left; cursor: pointer;
    .zd-dc-section-name { flex: 1; font-weight: 700; font-size: 14.13px; letter-spacing: .02em; text-transform: uppercase; color: #1e293b; }
    i { font-size: 22px; color: var(--dc-primary); } }
  .zd-dc-count { padding: 2px 10px; border-radius: 999px; background: #dfe9ff; color: #1d4ed8; font-size: 12.12px; font-weight: 700; &.is-done { background: #d9f2df; color: #1e8a43; } }

  .zd-dc-list { list-style: none; margin: 0; padding: 0; }
  .zd-dc-item { display: grid; grid-template-columns: 24px 22px minmax(0, 1fr) 32px; align-items: flex-start; gap: 10px; padding: 12px 16px; border-top: 1px solid #f1f5f9;
    &:first-child { border-top: 0; }
    &:hover { background: #fafcff; }
    &.is-done .zd-dc-title { color: var(--dc-muted); text-decoration: line-through; }
    &.is-editing { background: #f8fbff; } }
  .zd-dc-check { margin: 1px 0 0; position: relative; width: 20px; height: 20px; cursor: pointer;
    input { position: absolute; opacity: 0; inset: 0; cursor: pointer; margin: 0; }
    span { width: 20px; height: 20px; border-radius: 6px; border: 1.5px solid #94a3b8; background: #fff; display: inline-flex; align-items: center; justify-content: center; color: transparent; font-size: 16px; transition: all .12s; }
    input:checked + span { background: #22a05a; border-color: #22a05a; color: #fff; }
    input:focus-visible + span { box-shadow: 0 0 0 3px rgba(37, 99, 235, .25); } }
  .zd-dc-no { color: #94a3b8; font-weight: 600; padding-top: 1px; }
  .zd-dc-body { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .zd-dc-title { font-weight: 600; font-size: 14.13px; }
  .zd-dc-desc { color: var(--dc-muted); font-size: 13px; &--empty { color: #cbd5e1; font-style: italic; } }
  .zd-dc-text { margin-top: 4px; border-radius: 8px; font-size: 13px; }
  .zd-dc-edit-actions { display: flex; gap: 8px; margin-top: 6px; }
  .zd-dc-icon { width: 30px; height: 30px; border: 1px solid transparent; border-radius: 8px; background: transparent; color: #64748b; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; opacity: .55; transition: opacity .12s;
    i { font-size: 18px; }
    &:hover { background: #eef2f7; color: var(--dc-primary); } }
  .zd-dc-item:hover .zd-dc-icon, .zd-dc-item.is-editing .zd-dc-icon { opacity: 1; }
}
#deal-delivery-checklist-panel {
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
    font-size: 1.4em;
  }

  .vdpComponent input {
    background: white;
    border: 0px;
  }
  .vdpComponent input:read-only {
    background: white !important;
    padding-right: 0em;
    font-size: 1.4em;
    border: 0px;
    padding-left: 0px !important;
  }

  .vdpComponent .vdpTimeUnit {
    min-width: 50px;
  }

  .notification-icon-small {
    font-size: 0.5em;
    height: 50px;
    width: 50px;
  }

  .vdpComponent .vdpClearInput {
    display: none !important;
  }
}
</style>
