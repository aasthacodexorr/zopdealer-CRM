<template>
  <div
    class="tab-pane"
    id="inventory-manage-internal-inspection-panel"
    aria-labelledby="Internal Inspection Checklist"
    role="tabpanel"
  >
    <!-- form layout section start -->
    <section id="inventory-manage-internal-inspection-section" class="dc-page">
      <!-- Reset and Save are in the page's Save bar at the bottom (they call the same functions) -->
      <p class="dcx-notice">
        <i class="bx bx-info-circle"></i>
        <span>NOTE: This section is not shared on the website. Kindly download the Checklist from the print section to share with customer.</span>
      </p>

      <!-- No checklist (or still loading / could not be loaded) -->
      <inventory-tab-empty
        v-if="!sections.length"
        :loading="checklist_loading"
        :failed="checklist_failed"
        icon="bx-clipboard"
        title="No inspection checklist"
        text="The internal inspection checklist has not been set up yet."
        @retry="loadChecklist"
      />
      <!-- Same tiles as Disclosures: question on top, answer below -->
      <form v-else class="form webapp-form dcx" @submit.prevent>
        <div class="dcx-sec" v-for="(section, sIndex) in sections" :key="`checkpoint_section_${sIndex}`">
          <div class="dcx-sec-head" v-if="section.title">
            <h5 class="dcx-sec-title">{{ pretty(section.title) }}</h5>
          </div>
          <div class="dcx-grid">
            <div
              class="dcx-tile"
              :class="{ 'dcx-tile--full': checkpoint.type === 'Textbox' }"
              v-for="{ checkpoint, index } in section.items"
              :key="`checkpoint_div_${index}`"
            >
              <label class="dcx-q" :for="['Switch', 'Dropdown'].includes(checkpoint.type) ? null : `checkpoint_${index}`">{{ pretty(checkpoint.question) }}</label>

              <!-- Yes / No / N/A, Passed / Failed / N/A -->
              <div v-if="checkpoint.type === 'Switch'" class="dcx-seg" role="group" :aria-label="checkpoint.question">
                <button
                  type="button"
                  class="dcx-seg-btn"
                  :class="segmentClass(option, internal_inspection_checkpoints[index].answer)"
                  v-for="option in orderedOptions(checkpoint.options)"
                  :key="`checkpoint_div_${index}_${option}`"
                  @click="internal_inspection_checkpoints[index].answer = option"
                >{{ optionLabel(option) }}</button>
              </div>

              <!-- Dropdown -->
              <div v-else-if="checkpoint.type === 'Dropdown'" class="dcx-ctl">
                <zd-select
                  placeholder="Select..."
                  :model-value="internal_inspection_checkpoints[index].answer"
                  :options="(checkpoint.options || []).map((o) => ({ value: o, label: o == '' ? 'Not Applicable' : o }))"
                  @update:modelValue="(v) => (internal_inspection_checkpoints[index].answer = v)"
                ></zd-select>
              </div>

              <!-- Long text -->
              <textarea
                v-else-if="checkpoint.type === 'Textbox'"
                :id="`checkpoint_${index}`"
                v-model="internal_inspection_checkpoints[index].answer"
                class="dcx-textarea"
                rows="2"
              ></textarea>

              <!-- Text input -->
              <div v-else class="dcx-ctl">
                <input
                  :id="`checkpoint_${index}`"
                  type="text"
                  v-model="internal_inspection_checkpoints[index].answer"
                  class="dcx-input"
                />
              </div>

              <input
                v-if="checkpoint.has_additional_information === '1' && internal_inspection_checkpoints[index].answer === 'Yes'"
                type="text"
                v-model="internal_inspection_checkpoints[index].additional_information"
                :placeholder="internal_inspection_checkpoints[index].additional_information_placeholder"
                class="dcx-input dcx-additional"
              />
            </div>
          </div>
        </div>
      </form>
    </section>
  </div>
</template>
<script>
import ZdSelect from "../Common/ZdSelect.vue";
import Toast from "../../library/Toast";
import prettyLabel from "../../library/prettyLabel";
import InventoryTabEmpty from "./InventoryTabEmpty.vue";

export default {
  name: "InventoryManageInternalInspection",
  components: {
    "zd-select": ZdSelect,
    InventoryTabEmpty,
  },
  data() {
    return {
      errors: [],
      default_inventory_internal_inspection_template: [],
      internal_inspection_checkpoints: [],
      checklist_loading: false,
      checklist_failed: false,
    };
  },
  computed: {
    // Display only: group the flat checklist into cards; every "Header" starts a new card.
    sections() {
      const sections = [];
      let current = null;
      this.internal_inspection_checkpoints.forEach((checkpoint, index) => {
        if (checkpoint.type === "Header") {
          current = { title: checkpoint.question, items: [] };
          sections.push(current);
          return;
        }
        if (!current) {
          current = { title: "", items: [] };
          sections.push(current);
        }
        current.items.push({ checkpoint, index });
      });
      return sections;
    },
    updateView() {
      return this.$route.params.id && this.$route.name == "inventory-update";
    },
  },
  methods: {
    async loadChecklist() {
      this.checklist_loading = true;
      this.checklist_failed = false;
      try {
        await this.getInventoryInternalInspectionConfiguration();
        await this.getInternalInspectionChecklist(this.$route.params.id);
      } catch (error) {
        this.checklist_failed = true;
      } finally {
        this.checklist_loading = false;
      }
    },
    // Always show Yes / Passed, then No / Failed, then N/A (the saved option order can differ)
    orderedOptions(options) {
      const rank = (o) => (["Yes", "Passed"].includes(o) ? 0 : ["No", "Failed"].includes(o) ? 1 : 2);
      return [...(options || [])].sort((a, b) => rank(a) - rank(b));
    },
    optionLabel(option) {
      return option == "" || option == "Not Applicable" ? "N/A" : option;
    },
    pretty: prettyLabel,
    segmentClass(option, value) {
      if (option !== value) return "";
      if (option === "Yes") return "is-active is-yes";
      if (option === "No") return "is-active is-no";
      if (option === "Passed") return "is-active is-passed";
      if (option === "Failed") return "is-active is-failed";
      return "is-active is-na";
    },
    async confirmResetAction() {
      const vm = this;
      await this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Cancel",
        confirmButtonText: "Confirm",
        toast: false,
        position: "center",
        text:
          "Please confirm if you want to delete the inventory internal inspection checklist.",
      }).then((result) => {
        console.log(result);
        if (result.isDismissed) {
        } else if (result.isConfirmed) {
          //delete the internal inspection checklist
          (async () => {
            await vm.bulkDeleteInventoryInternalInspection();
            //reset to internal inspection checklist
            vm.internal_inspection_checkpoints = JSON.parse(
              JSON.stringify(vm.default_inventory_internal_inspection_template)
            );
            vm.errors = [];
          })();
        }
      });
    },
    async bulkDeleteInventoryInternalInspection() {
      const vm = this;
      let toast = new Toast(`Deleting internal inspection checklist ...`);
      toast.fire();
      await axios({
        method: "get",
        url:
          window.location.origin +
          `/api/business/inventory/${this.$route.params.id}/common/internal-inspection/delete`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          toast.success(`Internal inspection checklist has been deleted.`);
          toast.close();
        })
        .catch(({ response }) => {
          toast.fail(
            `There were some errors deleting internal inspection checklist.`
          );
          toast.close();
        });

      await vm.$helpers.gTagClickEvent(
        vm,
        "zd_action",
        "inventory",
        "internal_inspection",
        "delete"
      );
    },
    async getInventoryInternalInspectionConfiguration() {
      let request_url =
        window.location.origin + "/api/business/configurations/active/global";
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
            if (
              element.key == "default_inventory_internal_inspection_template"
            ) {
              this.default_inventory_internal_inspection_template = JSON.parse(
                element.value
              );
            }
          }
        }
      });
    },
    async saveInternalInspectionChecklist() {
      const vm = this;

      if (Array.isArray(this.internal_inspection_checkpoints)) {
        if (this.internal_inspection_checkpoints.length > 0) {
          let toast = new Toast(
            `Saving inventory internal inspection checklist ...`
          );
          toast.fire();
          let formData = new FormData();
          for (const key in this.internal_inspection_checkpoints) {
            for (const nested_key in this.internal_inspection_checkpoints[key]) {
              if (
                this.internal_inspection_checkpoints[key].hasOwnProperty(
                  nested_key
                ) &&
                this.internal_inspection_checkpoints[key][nested_key] != null
              ) {
                if (nested_key === "options") {
                  formData.append(
                    `${key}[${nested_key}]`,
                    JSON.stringify(
                      this.internal_inspection_checkpoints[key][nested_key]
                    )
                  );
                } else {
                  formData.append(
                    `${key}[${nested_key}]`,
                    this.internal_inspection_checkpoints[key][nested_key]
                  );
                }
              }
            }
          }

          let request_url = `${window.location.origin}/api/business/inventory/${this.$route.params.id}/common/internal-inspection`;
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
              console.log(data);
              toast.success(`Inventory internal inspection checklist saved.`);
              toast.close();
              vm.getInternalInspectionChecklist(this.$route.params.id);
              vm.$data.errors = [];
            })
            .catch((error) => {
              vm.$data.errors = error.response.data;
              let error_message = `There were some errors in saving the internal inspection checklist.`;
              if (error.response.data.hasOwnProperty("errors")) {
                if (typeof error.response.data.errors === `string`) {
                  error_message = error.response.data.errors;
                }
              }
              toast.fail(error_message);
              toast.close();
            });
        }
      }

      await this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "inventory",
        "internal_inspection",
        "save"
      );
    },
    async getInternalInspectionChecklist(inventory_id) {
      const vm = this;
      await axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/inventory/" +
          inventory_id +
          "/common/internal-inspection",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          if (Array.isArray(data)) {
            if (data.length > 0) {
              this.internal_inspection_checkpoints = data;
              for (const key in this.internal_inspection_checkpoints) {
                if (this.internal_inspection_checkpoints.hasOwnProperty(key)) {
                  if (
                    this.internal_inspection_checkpoints[key].hasOwnProperty(
                      "options"
                    )
                  ) {
                    try {
                      this.internal_inspection_checkpoints[key].options = JSON.parse(
                        this.internal_inspection_checkpoints[key].options
                      );
                    } catch (error) {}
                  }

                  if (
                    this.internal_inspection_checkpoints[key].hasOwnProperty(
                      "updated_at"
                    )
                  ) {
                    delete this.internal_inspection_checkpoints[key]["updated_at"];
                  }

                  if (
                    this.internal_inspection_checkpoints[key].hasOwnProperty(
                      "created_at"
                    )
                  ) {
                    delete this.internal_inspection_checkpoints[key]["created_at"];
                  }
                }
              }
            }
          }
        })
        .catch(({ response }) => {
          vm.internal_inspection_checkpoints = JSON.parse(
            JSON.stringify(vm.default_inventory_internal_inspection_template)
          );
        });
    },
  },
  async created() {
    const vm = this;
    if (vm.updateView) {
      await vm.loadChecklist();
    }
  },
  mounted() {
    // Reset / Save buttons in the Save bar at the bottom of the page
    Event.listen("inspection_internal_save", () => {
      this.saveInternalInspectionChecklist();
    });
    Event.listen("inspection_internal_reset", () => {
      this.confirmResetAction();
    });
  },
  beforeUnmount() {
    Event.vue.$off("inspection_internal_save", null);
    Event.vue.$off("inspection_internal_reset", null);
  },
};
</script>
<style lang="scss">
/* ==========================================================================
   Inventory — Internal Inspection. Same tiles as Disclosures (shared file).
   Scoped by the section id: the root element's id is overridden by the
   parent's fall-through `id` attribute.
   ========================================================================== */
@import "../../assets/scss/checklist-form";

#inventory-manage-internal-inspection-section {
  color: #0f172a;

  .dcx { @include checklist-tiles; }
  .dcx-tile > .dcx-q { margin: 0; text-transform: none; letter-spacing: 0; }
  .dcx-notice {
    display: flex; align-items: flex-start; gap: 8px; margin: 0 0 12px; padding: 10px 14px;
    border: 1px solid #fecaca; border-radius: 10px; background: #fef2f2; color: #b91c1c;
    font-size: 14.13px; font-weight: 500; line-height: 1.5;
    i { font-size: 18.17px; margin-top: 1px; }
  }
}
</style>
