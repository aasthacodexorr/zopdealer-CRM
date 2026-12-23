<template>
  <div
    class="tab-pane"
    id="disclosure-block-list"
    aria-labelledby="Disclosure"
    role="tabpanel"
  >
    <section id="disclosures" class="dc-page">
      <!-- Loading: skeleton cards until the disclosures arrive -->
      <div v-if="disclosures_loading" class="dc-skeleton" aria-busy="true" aria-label="Loading disclosures">
        <div v-for="n in 2" :key="'dc_sk_' + n" class="dc-skeleton__card">
          <span class="dc-sk dc-sk--title"></span>
          <div v-for="r in 4" :key="'dc_sk_row_' + n + '_' + r" class="dc-skeleton__row">
            <span class="dc-sk dc-sk--label"></span>
            <span class="dc-sk dc-sk--box"></span>
          </div>
        </div>
      </div>
      <!-- Loaded, but no disclosures -->
      <div v-else-if="!disclosures.length" class="dc-empty">
        <i class="bx bx-file-blank"></i>
        <div class="dc-empty__title">No disclosures</div>
      </div>
      <form v-else class="form webapp-form dcx" @submit.prevent>
        <!-- Top: header card + summary card -->
        <div class="dcx-top">
          <div class="dcx-card dcx-head">
            <div class="dcx-head-row">
              <div class="dcx-head-text">
                <h3>Vehicle Disclosure</h3>
                <p>Record applicable disclosure details for this vehicle.</p>
              </div>
              <div class="dcx-tools">
                <div class="dcx-toggle" role="group" aria-label="Filter disclosures">
                  <button type="button" :class="{ on: activeFilter === 'selected' }" @click="dcFilter = 'selected'">Show Selected ({{ stats.completed }})</button>
                  <button type="button" :class="{ on: activeFilter === 'all' }" @click="dcFilter = 'all'">Show All ({{ stats.total }})</button>
                </div>
                <a class="dcx-btn" role="button" data-toggle="modal" :data-target="'#disclosureTemplateModal_inventory_disclosure'">
                  Templates <i class="bx bx-chevron-down"></i>
                </a>
                <button type="button" class="dcx-btn" title="Reset Disclosures" @click="confirmResetAction">
                  <i class="bx bx-reset"></i> Reset
                </button>
              </div>
            </div>
            <template v-for="{ disclosure, index } in textItems" :key="`dcx_text_${index}`">
              <div class="dcx-complete">
                <label :for="`disclosure_${index}`">{{ disclosure.question }}</label>
                <textarea
                  :id="`disclosure_${index}`"
                  @change="checkForPrefilledTemplate(disclosures[index])"
                  v-model="disclosures[index].answer"
                  class="dcx-textarea"
                  rows="3"
                  placeholder="Add any additional disclosures, notes, or remarks..."
                ></textarea>
              </div>
            </template>
          </div>

          <div class="dcx-card dcx-summary">
            <div class="dcx-summary-title"><i class="bx bx-file"></i> Disclosure Summary</div>
            <div class="dcx-summary-row">
              <span class="ok"><i class="bx bx-check-circle"></i> {{ stats.completed }} Completed</span>
              <span class="na"><i class="bx bx-block"></i> {{ stats.na }} Not Applicable</span>
            </div>
          </div>
        </div>

        <!-- Disclosure sections: header + tiles (label on top, answer below) -->
        <div class="dcx-sec" v-for="(section, sIndex) in visibleSections" :key="`dcx_sec_${sIndex}`">
          <div class="dcx-sec-head" v-if="section.title">
            <span class="dcx-sec-icon" :class="`dcx-sec-icon--${sIndex % 4}`"><i class="bx" :class="sectionIcon(section.title)"></i></span>
            <h5 class="dcx-sec-title">{{ section.title }}</h5>
          </div>
          <div class="dcx-grid">
            <div
              class="dcx-tile"
              v-for="{ disclosure, index } in section.items"
              :key="`dcx_${index}`"
            >
              <span class="dcx-q">{{ disclosure.question }}</span>

              <!-- Yes / No / N/A -->
              <div v-if="disclosure.type === 'YesNoQuestion' || disclosure.type === 'Switch'" class="dcx-seg" role="group" :aria-label="disclosure.question">
                <button
                  type="button"
                  class="dcx-seg-btn"
                  :class="segmentClass(option, disclosures[index].answer)"
                  v-for="option in orderedOptions(disclosure.options)"
                  :key="`dcx_${index}_${option}`"
                  @click="disclosures[index].answer = option; checkForPrefilledTemplate(disclosures[index]);"
                >{{ optionLabel(option) }}</button>
              </div>

              <!-- Dropdown -->
              <div v-else-if="disclosure.type === 'Dropdown'" class="dcx-ctl">
                <zd-select
                  placeholder="Select..."
                  :model-value="disclosures[index].answer"
                  :options="(disclosure.options || []).map((o) => ({ value: o, label: o == '' ? 'Not Applicable' : o }))"
                  @update:modelValue="(v) => { disclosures[index].answer = v; checkForPrefilledTemplate(disclosures[index]); }"
                ></zd-select>
              </div>

              <!-- Text input -->
              <div v-else class="dcx-ctl">
                <input
                  type="text"
                  class="dcx-input"
                  :id="`disclosure_${index}`"
                  placeholder="Enter disclosure..."
                  @change="checkForPrefilledTemplate(disclosures[index])"
                  v-model="disclosures[index].answer"
                />
              </div>

              <input
                v-if="disclosure.has_additional_information === '1' && disclosures[index].answer === 'Yes'"
                type="text"
                v-model="disclosures[index].additional_information"
                :placeholder="disclosures[index].additional_information_placeholder"
                class="dcx-input dcx-additional"
              />
            </div>
          </div>
        </div>
        <div v-if="!visibleSections.length" class="dcx-none">No selected disclosures yet. Use "Show All" to fill them in.</div>
      </form>
      <inventory-disclosure-template :elementId="'inventory_disclosure'"  />
    </section>
  </div>
</template>
<script>
import vSelect from "vue-select";
import Toast from "../../library/Toast";
import InventoryDisclosureTemplate from "./InventoryDisclosureTemplate.vue";
import InventoryDisclosureTemplateCTA from "./InventoryDisclosureTemplateCTA.vue";
import ZdSelect from "../Common/ZdSelect.vue";

export default {
  name: "InventoryManageDisclosure",
  components: {
    "v-select": vSelect,
    "zd-select": ZdSelect,
    InventoryDisclosureTemplateCTA,
    InventoryDisclosureTemplate,
  },
  data() {
    return {
      errors: [],
      default_inventory_disclosure_template: [],
      disclosures: [],
      // Skeleton while loading; saved state for the Save button (enabled only after a change)
      disclosures_loading: false,
      dcFilter: null, // null = "all"; changes only when the user clicks a toggle
      disclosures_snapshot: null,
    };
  },
  computed: {
    // Group the flat template into cards: every "Header" starts a new card.
    sections() {
      const sections = [];
      let current = null;
      this.disclosures.forEach((disclosure, index) => {
        if (disclosure.type === "Header") {
          current = { title: disclosure.question, items: [] };
          sections.push(current);
          return;
        }
        if (!current) {
          current = { title: "", items: [] };
          sections.push(current);
        }
        current.items.push({ disclosure, index });
      });
      return sections;
    },
    // free-text blocks ("Complete Disclosure") go in the header card, everything else becomes a tile
    textItems() {
      const out = [];
      this.disclosures.forEach((d, index) => {
        if (d.type === "Textbox") out.push({ disclosure: d, index });
      });
      return out;
    },
    tileItems() {
      const out = [];
      this.disclosures.forEach((d, index) => {
        if (d.type !== "Header" && d.type !== "Textbox") out.push({ disclosure: d, index });
      });
      return out;
    },
    stats() {
      let completed = 0;
      this.tileItems.forEach(({ index }) => {
        if (this.isAnswered(this.disclosures[index].answer)) completed++;
      });
      return { total: this.tileItems.length, completed, na: this.tileItems.length - completed };
    },
    activeFilter() {
      if (this.dcFilter) return this.dcFilter;
      return "all";
    },
    // sections (Header rows) with only the tiles that pass the Show Selected / Show All filter
    visibleSections() {
      const showAll = this.activeFilter === "all";
      return this.sections
        .map((sec) => ({
          title: sec.title,
          items: sec.items.filter(
            ({ disclosure, index }) =>
              disclosure.type !== "Textbox" &&
              (showAll || this.isAnswered(this.disclosures[index].answer))
          ),
        }))
        .filter((sec) => sec.items.length);
    },
    visibleItems() {
      if (this.activeFilter === "all") return this.tileItems;
      return this.tileItems.filter(({ index }) => this.isAnswered(this.disclosures[index].answer));
    },
    disclosuresStateText() {
      return JSON.stringify(this.disclosures || []);
    },
    updateView() {
      return this.$route.params.id && this.$route.name == "inventory-update";
    },
  },
  watch: {
    // Tells the page whether Disclosures has unsaved changes
    disclosuresStateText(text) {
      if (this.disclosures_snapshot === null) return;
      Event.fire("inventory_tab_dirty", { tab: "disclosures", dirty: text !== this.disclosures_snapshot });
    },
  },
  methods: {
    // Current answers become the saved state (Save disabled until something changes)
    markDisclosuresSaved() {
      this.$nextTick(() => {
        this.disclosures_snapshot = this.disclosuresStateText;
        Event.fire("inventory_tab_dirty", { tab: "disclosures", dirty: false });
      });
    },
    // Always show Yes, No, then N/A (the saved option order can differ)
    orderedOptions(options) {
      const rank = (o) => (o === "Yes" ? 0 : o === "No" ? 1 : 2);
      return [...(options || [])].sort((a, b) => rank(a) - rank(b));
    },
    isAnswered(answer) {
      const a = String(answer ?? "").trim();
      return a !== "" && a !== "N/A" && a !== "Not Applicable";
    },
    optionLabel(option) {
      return option == "" || option == "Not Applicable" ? "N/A" : option;
    },
    segmentClass(option, value) {
      if (option !== value) return "";
      if (option === "Yes") return "is-active is-yes";
      if (option === "No") return "is-active is-no";
      return "is-active is-na";
    },
    sectionIcon(title) {
      const t = String(title || "").toLowerCase();
      if (t.includes("history")) return "bx-history";
      if (t.includes("title") || t.includes("status")) return "bx-certification";
      if (t.includes("damage") || t.includes("repair")) return "bx-wrench";
      return "bx-list-check";
    },
    switchButtonColor(option, value) {
      if (option !== value) {
        return "";
      }

      switch (option) {
        default:
          return "btn-secondary";
          break;
      }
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
        text: "Please confirm if you want to delete the inventory disclosures.",
      }).then((result) => {
        console.log(result);
        if (result.isDismissed) {
        } else if (result.isConfirmed) {
          (async () => {
            await vm.bulkDeleteDisclosures();
            vm.disclosures = JSON.parse(
              JSON.stringify(vm.default_inventory_disclosure_template)
            );
            vm.errors = [];
          })();
        }
      });
    },
    async bulkDeleteDisclosures() {
      const vm = this;
      let toast = new Toast(`Deleting disclosures ...`);
      toast.fire();
      await axios({
        method: "get",
        url:
          window.location.origin +
          `/api/business/inventory/${this.$route.params.id}/common/disclosures/delete`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          toast.success(`Disclosures have been deleted.`);
          toast.close();
        })
        .catch(({ response }) => {
          toast.fail(`There were some errors deleting disclosures.`);
          toast.close();
        });

      await vm.$helpers.gTagClickEvent(
        vm,
        "zd_action",
        "inventory",
        "disclosure",
        "delete"
      );
    },
    async getDisclosureConfiguration() {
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
            if (element.key == "default_inventory_disclosure_template") {
              this.default_inventory_disclosure_template = JSON.parse(
                element.value
              );
            }
          }
        }
      });
    },
    async saveDisclosures() {
      const vm = this;

      if (Array.isArray(this.disclosures)) {
        if (this.disclosures.length > 0) {
          let toast = new Toast(`Saving inventory disclosures ...`);
          toast.fire();
          let formData = new FormData();
          for (const key in this.disclosures) {
            for (const nested_key in this.disclosures[key]) {
              if (
                this.disclosures[key].hasOwnProperty(nested_key) &&
                this.disclosures[key][nested_key] != null
              ) {
                if (
                  nested_key === "options" ||
                  nested_key === "prefilled_templates"
                ) {
                  formData.append(
                    `${key}[${nested_key}]`,
                    JSON.stringify(this.disclosures[key][nested_key])
                  );
                } else {
                  formData.append(
                    `${key}[${nested_key}]`,
                    this.disclosures[key][nested_key]
                  );
                }
              }
            }
          }

          let request_url = `${window.location.origin}/api/business/inventory/${this.$route.params.id}/common/disclosures`;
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
              toast.success(`Inventory disclosures saved.`);
              toast.close();
              vm.getDisclosures(this.$route.params.id);
              vm.$data.errors = [];
            })
            .catch((error) => {
              vm.$data.errors = error.response.data;
              let error_message = `There were some errors in saving the disclosures.`;
              if (error.response.data.hasOwnProperty("errors")) {
                if (typeof error.response.data.errors === `string`) {
                  error_message = error.response.data.errors;
                }
              }
              toast.fail(error_message);
              toast.close();
            });

          setTimeout(function () {
            Event.fire("save_complete", []);
          }, 2000);
        }
      }
    },
    async getDisclosures(inventory_id) {
      const vm = this;
      await axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/inventory/" +
          inventory_id +
          "/common/disclosures",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          if (Array.isArray(data)) {
            if (data.length > 0) {
              this.disclosures = data;
              for (const key in this.disclosures) {
                if (this.disclosures.hasOwnProperty(key)) {
                  if (this.disclosures[key].hasOwnProperty("options")) {
                    try {
                      this.disclosures[key].options = JSON.parse(
                        this.disclosures[key].options
                      );
                    } catch (error) {}
                  }

                  if (
                    this.disclosures[key].hasOwnProperty("prefilled_templates")
                  ) {
                    try {
                      if (
                        this.$helpers.isValidJsonString(
                          this.disclosures[key].prefilled_templates
                        )
                      ) {
                        this.disclosures[key].prefilled_templates = JSON.parse(
                          this.disclosures[key].prefilled_templates
                        );
                      }
                    } catch (error) {}
                  }

                  if (this.disclosures[key].hasOwnProperty("updated_at")) {
                    delete this.disclosures[key]["updated_at"];
                  }

                  if (this.disclosures[key].hasOwnProperty("created_at")) {
                    delete this.disclosures[key]["created_at"];
                  }
                }
              }
            }
          }
        })
        .catch(({ response }) => {
          vm.disclosures = JSON.parse(
            JSON.stringify(vm.default_inventory_disclosure_template)
          );
        })
        .finally(() => {
          vm.disclosures_loading = false;
          vm.markDisclosuresSaved();
        });
    },
    checkForPrefilledTemplate(disclosure) {
      if (disclosure.hasOwnProperty("prefilled_templates")) {
        if (
          typeof disclosure["prefilled_templates"] === "object" &&
          ["YesNoQuestion", "Switch", "Dropdown"].includes(disclosure["type"])
        ) {
          for (const [key, template] of Object.entries(
            disclosure["prefilled_templates"]
          )) {
            this.removePrefilledTemplate(template);
          }

          if (
            disclosure["prefilled_templates"].hasOwnProperty(disclosure.answer)
          ) {
            let new_template =
              disclosure["prefilled_templates"][disclosure.answer];
            this.addPrefilledTemplate(new_template);
          }
        }
      }
    },
    removePrefilledTemplate(template) {
      this.disclosures[0].answer = this.disclosures[0].answer.replaceAll(
        template,
        ""
      );
    },
    addPrefilledTemplate(template, additional_information = "") {
      this.disclosures[0].answer = `${this.disclosures[0].answer} ${template}`;
      if (additional_information.trim() !== "") {
        this.disclosures[0].answer = `${this.disclosures[0].answer} ${additional_information}`;
      }
    },
  },
  async created() {
    const vm = this;
    if (vm.updateView) {
      vm.disclosures_loading = true;
      await vm.getDisclosureConfiguration().catch(() => {});
      await vm.getDisclosures(this.$route.params.id);
    }
  },
  mounted() {
    const vm = this;

    Event.listen("save_inventory_disclosures", (data) => {
      vm.saveDisclosures();
      vm.$helpers.gTagClickEvent(
        vm,
        "zd_action",
        "inventory",
        "disclosure",
        "save"
      );
    });

    Event.listen("add_prefilled_template_inventory_disclosure", (template) => {
      vm.addPrefilledTemplate(template);
    });
  },
  beforeUnmount() {
    Event.vue.$off("save_complete", null);
  },
};
</script>
<style lang="scss">
/* ==========================================================================
   Inventory — Disclosures tab. Scoped to #disclosure-block-list.
   Shared checklist design lives in assets/scss/_checklist-form.scss.
   ========================================================================== */
@import "../../assets/scss/checklist-form";

#disclosure-block-list {
  @include checklist-form;
}

/* Loading skeleton and empty state */
#disclosures {
  .dc-skeleton__card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 14px 16px;
    margin-bottom: 12px;
  }

  .dc-skeleton__row {
    display: grid;
    grid-template-columns: 180px minmax(0, 1fr);
    gap: 16px;
    align-items: center;
    margin-top: 12px;
  }

  .dc-sk {
    display: block;
    border-radius: 6px;
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 37%, #f1f5f9 63%);
    background-size: 400% 100%;
    animation: dc-shimmer 1.4s ease infinite;

    &--title { width: 200px; height: 14px; }
    &--label { width: 140px; height: 12px; }
    &--box { width: 100%; height: 36px; }
  }

  .dc-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 220px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    color: #64748b;

    i {
      font-size: 35.34px;
      color: #cbd5e1;
      margin-bottom: 6px;
    }

    &__title {
      font-size: 16.15px;
      font-weight: 600;
      color: #0f172a;
    }
  }
}

/* ===== Disclosures tab: compact tile layout ===== */
#disclosure-block-list .dcx {
  font-family: var(--zd-font-family);
  font-size: 14.13px;
  color: #0f172a;
  --dc-border: #e2e8f0;
  --dc-muted: #64748b;
  --dc-blue: #2563eb;

  .dcx-top { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 12px; margin-bottom: 12px; align-items: stretch; }
  .dcx-card { background: #fff; border: 1px solid var(--dc-border); border-radius: 14px; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); }
  .dcx-head { padding: 16px 18px; }
  .dcx-head-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
  .dcx-head-text h3 { margin: 0; font-size: 20px; font-weight: 700; }
  .dcx-head-text p { margin: 2px 0 0; color: var(--dc-muted); font-size: 13.12px; }
  .dcx-tools { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .dcx-toggle { display: inline-flex; background: #f1f5f9; border-radius: 999px; padding: 3px; border: 1px solid var(--dc-border);
    button { border: 0; background: transparent; border-radius: 999px; padding: 6px 16px; font-weight: 600; font-size: 13.12px; color: #334155; cursor: pointer;
      &.on { background: var(--dc-blue); color: #fff; } } }
  .dcx-btn { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 14px; border: 1px solid var(--dc-border); border-radius: 8px; background: #fff; color: #1d4ed8; font-weight: 600; font-size: 13.12px; cursor: pointer; text-decoration: none;
    i { font-size: 16px; }
    &:hover { background: #f1f5f9; color: #1d4ed8; } }
  .dcx-complete { margin-top: 14px; border-top: 1px solid #eef2f6; padding-top: 12px;
    label { display: block; font-weight: 700; margin-bottom: 6px; } }
  .dcx-textarea { width: 100%; min-height: 84px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; font-size: 14.13px; resize: vertical; background: #fff;
    &:focus { outline: 0; border-color: var(--dc-blue); box-shadow: 0 0 0 3px rgba(37, 99, 235, .12); } }

  .dcx-summary { padding: 14px; background: #f8fafc; }
  .dcx-summary-title { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 15px; padding: 10px 12px; background: #f1f5f9; border-radius: 10px; i { color: var(--dc-blue); font-size: 20px; } }
  .dcx-summary-row { display: flex; gap: 18px; padding: 14px 6px 4px; font-size: 13.12px; font-weight: 600;
    span { display: inline-flex; align-items: center; gap: 6px; }
    .ok i { color: #16a34a; font-size: 20px; } .na { color: var(--dc-muted); } .na i { font-size: 20px; } }

  .dcx-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  .dcx-tile { background: #f8fafc; border: 1px solid var(--dc-border); border-radius: 12px; box-shadow: 0 1px 3px rgba(15, 23, 42, .06); padding: 8px 14px; min-height: 66px; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
  .dcx-tile-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .dcx-q { font-weight: 700; font-size: 14.13px; color: #0f172a; line-height: 1.25; min-width: 0; }
  .dcx-seg { display: inline-flex; flex: 0 0 auto; border: 1px solid var(--dc-border); border-radius: 999px; background: #fff; padding: 2px; gap: 3px; box-shadow: 0 1px 2px rgba(15, 23, 42, .05); }
  .dcx-seg-btn { border: 1.5px solid transparent; background: transparent; border-radius: 999px; padding: 5px 14px; font-size: 13.12px; font-weight: 500; color: #475569; cursor: pointer; transition: background .15s, border-color .15s;
    position: relative;
    &:not(:first-child):not(.is-active):not(.is-active + .dcx-seg-btn)::before { content: ""; position: absolute; left: -2px; top: 22%; height: 56%; width: 1px; background: #dbe3ec; }
    &:hover:not(.is-active) { background: #f1f5f9; }
    &:focus, &:focus-visible, &:active { outline: none !important; box-shadow: none !important; }
    &.is-active { font-weight: 700; }
    &.is-active.is-yes { background: #dcfce7 !important; border: 1.5px solid #22c55e !important; color: #15803d !important; }
    &.is-active.is-no { background: #fee2e2 !important; border: 1.5px solid #ef4444 !important; color: #b91c1c !important; }
    &.is-active.is-na { background: #eaf1ff !important; border: 1.5px solid #3b82f6 !important; color: #1d4ed8 !important; } }
  .dcx-ctl { flex: 0 1 200px; min-width: 120px; }
  .dcx-input { width: 100%; height: 36px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0 10px; font-size: 13.5px; background: #fff;
    &:focus { outline: 0; border-color: var(--dc-blue); box-shadow: 0 0 0 3px rgba(37, 99, 235, .12); } }
  .dcx-additional { height: 34px; }
  .dcx-none { grid-column: 1 / -1; text-align: center; color: var(--dc-muted); padding: 28px 0; background: #fff; border: 1px dashed var(--dc-border); border-radius: 12px; }

  @media (max-width: 1399.98px) { .dcx-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 1099.98px) { .dcx-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .dcx-top { grid-template-columns: 1fr; } }
  @media (max-width: 699.98px) { .dcx-grid { grid-template-columns: 1fr; } }
}

/* ===== Disclosures: section cards, tile = label on top, answer below ===== */
#disclosure-block-list .dcx {
  .dcx-sec { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 18px 18px; margin-bottom: 12px; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); }
  .dcx-sec-head { display: flex; align-items: center; gap: 12px; padding-bottom: 12px; margin-bottom: 14px; border-bottom: 1px solid #eef2f6; }
  .dcx-sec-icon { width: 36px; height: 36px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; font-size: 19px;
    &--0 { background: #ecfdf5; color: #059669; } &--1 { background: #eff6ff; color: #2563eb; } &--2 { background: #f5f3ff; color: #7c3aed; } &--3 { background: #fff7ed; color: #ea580c; } }
  .dcx-sec-title { margin: 0; font-size: 17px; font-weight: 700; color: #0f172a; }
  .dcx-grid { gap: 12px; }
  .dcx-tile { padding: 12px 14px; gap: 8px; align-items: stretch; justify-content: flex-start; min-height: 0; }
  .dcx-q { font-size: 14.13px; font-weight: 700; }
  .dcx-seg { align-self: flex-start; }
  .dcx-ctl { flex: none; width: 100%; max-width: 260px; }
}

@keyframes dc-shimmer {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}
</style>
