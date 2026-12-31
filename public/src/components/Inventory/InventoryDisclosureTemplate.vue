<template>
  <!-- Disclosure Templates Modal : START  -->
  <!-- Two views in one popup: the template list (default) and the add form (create_view) -->
  <div
    class="modal fade dt-modal dt-templates"
    :id="`disclosureTemplateModal_${elementId}`"
    tabindex="-1"
    role="dialog"
    aria-labelledby="disclosureTemplateModalHeader"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered" role="document">
      <div class="modal-content">
        <!-- Modal Header : START -->
        <div class="dt-header">
          <div class="dt-heading">
            <h5 class="dt-title" id="disclosureTemplateModalHeader">
              {{ create_view ? "Add Disclosure Template" : "Disclosure Templates" }}
            </h5>
            <p class="dt-subtitle">
              {{
                create_view
                  ? "Save a disclosure you use often so you can reuse it."
                  : "Add one or more templates to the disclosure."
              }}
            </p>
          </div>
          <div class="dt-header-actions">
            <button
              type="button"
              class="dt-btn dt-btn--ghost"
              v-if="create_view"
              @click="create_view = false"
            >
              <i class="bx bx-chevron-left"></i>Back to Templates
            </button>
            <button
              type="button"
              class="dt-btn dt-btn--ghost"
              v-else
              @click="create_view = true"
            >
              <i class="bx bx-plus"></i>Add New Disclosure
            </button>
            <button
              type="button"
              :id="`disclosureTemplateModalClose_${elementId}`"
              class="dt-close"
              data-dismiss="modal"
              aria-label="Close"
            >
              <i class="bx bx-x"></i>
            </button>
          </div>
        </div>
        <!-- Modal Header : END -->

        <!-- Search (list only) -->
        <div v-if="!create_view && disclosure_templates && disclosure_templates.length" class="dt-search">
          <i class="bx bx-search"></i>
          <input
            type="text"
            v-model="search"
            placeholder="Search templates"
            aria-label="Search templates"
            autocomplete="off"
          />
          <button v-if="search" type="button" aria-label="Clear search" title="Clear" @click="search = ''">
            <i class="bx bx-x"></i>
          </button>
          <span class="dt-count">{{ shown_templates.length }} of {{ disclosure_templates.length }}</span>
        </div>

        <!-- Modal Body : START -->
        <div class="dt-body" ref="body">
          <!-- Add form -->
          <form v-if="create_view" class="dt-form">
            <!-- Description : START -->
            <div class="dt-field">
              <label class="dt-label" for="disclosure_form_description">Description</label>
              <textarea
                type="text"
                class="form-control dt-textarea"
                :class="{
                  'is-invalid':
                    disclosure_template_errors.hasOwnProperty('description'),
                }"
                @keyup="delete disclosure_template_errors.description"
                :title="disclosure_template_errors.description"
                v-model="disclosure_template_form.description"
                id="disclosure_form_description"
                placeholder="Type the disclosure text..."
                rows="6"
              ></textarea>
              <small class="dt-error" v-if="disclosure_template_errors.description">{{
                disclosure_template_errors.description
              }}</small>
            </div>
            <!-- Description : END -->

            <!-- favourite : START -->
            <div class="dt-fav-row">
              <div>
                <label class="dt-label" for="disclosure_template_form_favourite">Favourite</label>
                <p class="dt-hint">Favourite disclosures are shown at the top of the list.</p>
              </div>
              <div class="custom-control custom-switch">
                <input
                  type="checkbox"
                  class="custom-control-input"
                  id="disclosure_template_form_favourite"
                  v-model="disclosure_template_form.favourite"
                  name="Favourite"
                  :true-value="'1'"
                  :false-value="'0'"
                />
                <label
                  class="custom-control-label"
                  for="disclosure_template_form_favourite"
                ></label>
              </div>
            </div>
            <!-- favourite : END -->
          </form>

          <!-- Loading: skeleton cards -->
          <div v-else-if="templates_loading" class="dt-cards" aria-busy="true" aria-label="Loading templates">
            <div v-for="n in 6" :key="'dt_sk_' + n" class="dt-card">
              <span class="dt-sk"></span>
              <span class="dt-sk"></span>
              <span class="dt-sk dt-sk--short"></span>
            </div>
          </div>

          <!-- Template cards -->
          <div v-else-if="shown_templates.length" class="dt-cards">
            <div
              v-for="disclosure_template in shown_templates"
              :key="`disclosure_template_${disclosure_template.id}`"
              class="dt-card"
              :class="{
                'is-added': added_ids.includes(disclosure_template.id),
                'is-new': new_id === disclosure_template.id,
              }"
            >
              <p
                class="dt-text"
                :class="{ 'is-short': isLong(disclosure_template) && !open_ids.includes(disclosure_template.id) }"
              >{{ disclosure_template.description }}</p>
              <button
                v-if="isLong(disclosure_template)"
                type="button"
                class="dt-more"
                @click="toggleText(disclosure_template.id)"
              >
                {{ open_ids.includes(disclosure_template.id) ? "Show less" : "Show more" }}
              </button>

              <!-- Delete asks first -->
              <div v-if="confirm_delete_id === disclosure_template.id" class="dt-card-foot">
                <span class="dt-ask">Delete this template?</span>
                <button type="button" class="dt-btn dt-btn--ghost" @click="confirm_delete_id = null">Cancel</button>
                <button
                  type="button"
                  class="dt-btn dt-btn--danger"
                  @click.prevent="
                    confirm_delete_id = null;
                    deleteDisclosureTemplate(disclosure_template.id);
                  "
                >
                  Delete
                </button>
              </div>
              <div v-else class="dt-card-foot">
                <!-- Shows the favourite state only (not clickable, as before) -->
                <span
                  class="dt-fav"
                  :class="{ 'is-on': disclosure_template.favourite != 0 }"
                  :title="disclosure_template.favourite != 0 ? 'Favourite' : 'Not a favourite'"
                >
                  <i class="bx" :class="disclosure_template.favourite != 0 ? 'bxs-star' : 'bx-star'"></i>
                  <template v-if="disclosure_template.favourite != 0">Favourite</template>
                </span>
                <span v-if="new_id === disclosure_template.id" class="dt-new">New</span>
                <button
                  type="button"
                  class="dt-delete"
                  title="Delete template"
                  aria-label="Delete template"
                  @click="confirm_delete_id = disclosure_template.id"
                >
                  <i class="bx bx-trash"></i>
                </button>
                <!-- Adds the text to the disclosure; the popup stays open so more can be added -->
                <button
                  type="button"
                  class="dt-btn dt-btn--soft"
                  :title="added_ids.includes(disclosure_template.id) ? 'Added. Click to add it again' : 'Add to disclosure'"
                  @click.prevent="selectTemplate(disclosure_template)"
                >
                  <i class="bx" :class="added_ids.includes(disclosure_template.id) ? 'bx-check' : 'bx-plus'"></i>
                  {{ added_ids.includes(disclosure_template.id) ? "Added" : "Add" }}
                </button>
              </div>
            </div>
          </div>

          <!-- Nothing to show -->
          <div v-else class="dt-none">
            <i class="bx" :class="search ? 'bx-search' : 'bx-file-blank'"></i>
            <strong>{{ search ? "No templates found" : "No templates yet" }}</strong>
            <span>{{ search ? "Try another word." : "Use Add New Disclosure to create one." }}</span>
          </div>
        </div>
        <!-- Modal Body : END -->

        <!-- Modal Footer : START -->
        <div class="dt-footer">
          <button type="button" class="dt-btn dt-btn--ghost" data-dismiss="modal">
            Close
          </button>
          <button
            type="button"
            class="dt-btn dt-btn--primary"
            v-show="create_view"
            @click.prevent="saveDisclosureTemplate"
          >
            Save
          </button>
        </div>
        <!-- Modal Footer : END -->
      </div>
    </div>
  </div>
  <!-- Disclosure Templates Modal : END  -->
</template>
<script>
import Toast from "../../library/Toast";
import TextEditor from "../WebComponents/TextEditor";

export default {
  props: {
    elementId: {
      type: String,
      required: false,
      default: "default",
    },
  },
  name: "InventoryDisclosureTemplate",
  components: {
    TextEditor,
  },
  data() {
    return {
      disclosure_templates: [],
      create_view: false,
      disclosure_template_form: {
        description: "",
        favourite: "0",
      },
      disclosure_template_errors: [],
      // Popup display only (nothing here is saved)
      templates_loading: false,
      search: "",
      open_ids: [], // cards showing their full text
      added_ids: [], // cards added since the popup was opened
      confirm_delete_id: null,
      new_id: null, // the template just created, marked "New" in the list
    };
  },
  computed: {
    shown_templates() {
      const words = this.search.trim().toLowerCase();
      return (this.disclosure_templates || []).filter((template) =>
        String(template.description || "").toLowerCase().includes(words)
      );
    },
  },
  methods: {
    isLong(template) {
      return String(template.description || "").length > 190;
    },
    toggleText(id) {
      this.open_ids = this.open_ids.includes(id)
        ? this.open_ids.filter((open_id) => open_id !== id)
        : [...this.open_ids, id];
    },
    selectTemplate(template) {
      this.addPrefilledTemplate(template.description);
      if (!this.added_ids.includes(template.id)) this.added_ids.push(template.id);
    },
    getDisclosureTemplates() {
      // Skeleton only while the list is still empty (first load)
      if (!this.disclosure_templates || !this.disclosure_templates.length) this.templates_loading = true;
      return axios({
        method: "get",
        url: `${window.location.origin}/api/business/disclosure-templates?paginate=false&column=favourite&order=DESC`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.disclosure_templates = data.disclosure_template_listing;
          this.$emit("loaded", this.disclosure_templates || []);
        })
        .catch(({ response }) => {
          console.log(response);
        })
        .finally(() => {
          this.templates_loading = false;
        });
    },
    // After Save: back to the list, refreshed, with the new template in view.
    // known_ids: the templates that were there before saving.
    showNewTemplate(known_ids) {
      this.create_view = false;
      this.search = "";
      this.new_id = null;
      this.getDisclosureTemplates().then(() => {
        const added = (this.disclosure_templates || []).find((template) => !known_ids.includes(template.id));
        if (!added) return;
        this.new_id = added.id;
        this.$nextTick(() => {
          const body = this.$refs.body;
          const card = body && body.querySelector(".is-new");
          if (!card) return;
          const gap = (body.clientHeight - card.offsetHeight) / 2;
          body.scrollTop += card.getBoundingClientRect().top - body.getBoundingClientRect().top - Math.max(gap, 12);
        });
      });
    },
    deleteDisclosureTemplate(id) {
      const vm = this;
      let url = `${window.location.origin}/api/business/disclosure-templates/delete/${id}`;

      let message = "Deleting disclosure...";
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
          let success_message = `Disclosure template has been deleted.`;
          toast.success(success_message);
          toast.close();

          vm.getDisclosureTemplates();
        })
        .catch(({ error }) => {
          let error_message = `Error in deleting Disclosure template.`;
          toast.fail(error_message);
          toast.close();
        });
    },
    saveDisclosureTemplate() {
      const vm = this;
      const known_ids = (this.disclosure_templates || []).map((template) => template.id);
      let formData = new FormData();
      for (const key in this.disclosure_template_form) {
        if (
          this.disclosure_template_form.hasOwnProperty(key) &&
          this.disclosure_template_form[key] != null
        ) {
          formData.append(key, this.disclosure_template_form[key]);
        }
      }

      let request_url = `${window.location.origin}/api/business/disclosure-templates/create`;

      const toast = new Toast(`Creating new disclosure template ...`);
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
          vm.resetDisclosureTemplateForm();
          toast.success(data.success);
          toast.close();
          vm.showNewTemplate(known_ids);
        })
        .catch(function (error) {
          let error_message =
            "There were some errors while creating new disclosure template.";
          vm.$data.disclosure_template_errors = error.response.data;

          toast.fail(error_message);
          toast.close();
        });
    },
    resetDisclosureTemplateForm() {
      this.disclosure_template_form.description = "";
      this.disclosure_template_form.favourite = "0";
      this.disclosure_template_errors = [];
    },
    addPrefilledTemplate(template) {
      Event.fire(`add_prefilled_template_${this.elementId}`, template);
      this.addPrefilledTemplateNotification();
    },
    addPrefilledTemplateNotification() {
      const toast = new Toast("");
      toast.reset({
        title: "Selected template has been added to complete disclosure.",
        showConfirmButton: false,
        timer: 5000,
        toast: true,
        position: "bottom",
        icon: "success",
      });
      toast.fire();
      toast.close();
    },
  },
  created() {
    this.getDisclosureTemplates();
  },
  mounted() {
    const vm = this;

    jQuery(`#disclosureTemplateModal_${this.elementId}`).on(
      "hidden.bs.modal",
      function () {
        vm.resetDisclosureTemplateForm();
        vm.create_view = false;
        vm.search = "";
        vm.open_ids = [];
        vm.added_ids = [];
        vm.confirm_delete_id = null;
        vm.new_id = null;
      }
    );
  },
  beforeUnmount() {
    Event.vue.$off(`add_prefilled_template_${this.elementId}`, null);
  },
};
</script>

<style lang="scss">
/* Popup frame (dt-*): Disclosure Templates here, and Add Location / Upload Image in Inventory Settings */
.modal.dt-modal {
  font-family: var(--zd-font-family);
  font-size: 14.13px;
  color: #0f172a;

  .modal-dialog { max-width: 860px; }
  .modal-content {
    display: flex;
    flex-direction: column;
    max-height: calc(100vh - 3.5rem);
    border: 0;
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  }

  /* header */
  .dt-header {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px 16px;
    padding: 16px 20px;
    border-bottom: 1px solid #e2e8f0;
    background: #ffffff;
  }
  .dt-heading { min-width: 0; }
  .dt-title { margin: 0; font-size: 16px; font-weight: 700; line-height: 1.3; color: #0f172a; }
  .dt-subtitle { margin: 3px 0 0; font-size: 13px; line-height: 1.4; color: #64748b; }
  .dt-header-actions { display: flex; align-items: center; gap: 10px; margin-left: auto; }
  .dt-close {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: #f1f5f9;
    color: #475569;
    cursor: pointer;
    i { font-size: 20px; line-height: 1; }
    &:hover { background: #e2e8f0; }
  }

  /* buttons */
  .dt-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 36px;
    padding: 0 16px;
    border: 1px solid transparent;
    border-radius: 9px;
    font-family: inherit;
    font-size: 13.635px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
    i { font-size: 18px; line-height: 1; }
  }
  .dt-btn--primary { background: #2563eb; color: #ffffff; &:hover { background: #1d4ed8; } }
  .dt-btn--ghost { background: #ffffff; border-color: #e2e8f0; color: #334155; &:hover { background: #f8fafc; border-color: #cbd5e1; } }
  .dt-btn--soft { height: 32px; padding: 0 14px; background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; &:hover { background: #dbeafe; } }
  .dt-btn:focus-visible,
  .dt-close:focus-visible,
  .dt-delete:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.25); }

  /* body: the only part that scrolls */
  .dt-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 16px 20px; background: #f5f7fb; }

  /* add form */
  .dt-form { padding: 16px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; }
  .dt-label { margin: 0 0 6px; font-size: 14.12px; font-weight: 500; text-transform: none; letter-spacing: 0; color: #0f172a; }
  .dt-textarea {
    min-height: 130px;
    padding: 10px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 14.63px;
    line-height: 1.5;
    color: #0f172a;
    &:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12); }
    &.is-invalid { border-color: #dc2626; }
  }
  .dt-error { display: block; margin-top: 5px; font-size: 13px; color: #dc2626; }
  .dt-fav-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-top: 16px;
    padding-top: 14px;
    border-top: 1px solid #eef2f6;
    .dt-label { margin-bottom: 0; }
  }
  .dt-hint { margin: 2px 0 0; font-size: 13px; color: #64748b; }

  .dt-footer { flex: none; display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px; border-top: 1px solid #e2e8f0; background: #ffffff; }
}

/* Disclosure Templates only: same look as the Vehicle Description Templates popup */
.modal.dt-modal.dt-templates {
  .modal-dialog { max-width: 1000px; margin-top: 1.5rem; margin-bottom: 1.5rem; min-height: 0; }
  /* Same height with few or many templates; only the cards scroll */
  .modal-content { height: calc(100vh - 3rem); max-height: calc(100vh - 3rem); border-radius: 12px; }
  h5, p, label, textarea, input, button { font-family: var(--zd-font-family) !important; }

  .dt-header { flex-wrap: nowrap; padding: 12px 20px; border-bottom-color: #f1f5f9; }
  .dt-title { font-size: 18px; font-weight: 600; }
  .dt-subtitle { margin-top: 1px; }
  .dt-close { width: 28px; height: 28px; border-radius: 50%; }

  .dt-btn { height: 32px; padding: 0 12px; border-radius: 6px; font-size: 14px; font-weight: 500; }
  .dt-btn--ghost { background: #f5f5fa; border-color: #d9d9e6; color: #1f2937; &:hover { background: #ebebf3; border-color: #d9d9e6; } }
  .dt-btn--danger { background: #dc2626; color: #fff; &:hover { background: #b91c1c; } }

  .dt-search {
    flex: none;
    display: flex;
    align-items: center;
    gap: 8px;
    height: 38px;
    margin: 14px 20px 12px;
    padding: 0 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    &:focus-within { border-color: #93c5fd; box-shadow: 0 0 0 3px #eff6ff; }
    > .bx { font-size: 18px; color: #94a3b8; }
    input {
      flex: 1 1 auto;
      min-width: 0;
      height: 100%;
      padding: 0;
      border: 0;
      outline: none;
      background: transparent;
      font-size: 14.13px;
      color: #0f172a;
      &::placeholder { color: #94a3b8; opacity: 1; }
    }
    button { display: inline-flex; padding: 2px; border: 0; background: transparent; color: #64748b; font-size: 18px; cursor: pointer; }
  }
  .dt-count { flex: none; font-size: 12.5px; color: #64748b; }

  .dt-body { background: #f8fafc; border-top: 1px solid #f1f5f9; }
  .dt-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .dt-card {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 14px 14px 10px 16px;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    background: #fff;
    transition: border-color 0.15s, box-shadow 0.15s;
    &:hover { border-color: #bfdbfe; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06); }
    &.is-new { border-color: #93c5fd; box-shadow: 0 0 0 3px #dbeafe; }
    &.is-added { border-color: #86efac; }
  }
  .dt-text {
    margin: 0;
    font-size: 14.13px;
    line-height: 1.55;
    color: #1e293b;
    white-space: pre-line;
    overflow-wrap: anywhere;
    &.is-short { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  }
  .dt-more {
    align-self: flex-start;
    margin-top: 4px;
    padding: 0;
    border: 0;
    background: transparent;
    font-size: 13px;
    font-weight: 500;
    color: #2563eb;
    cursor: pointer;
    &:hover { text-decoration: underline; }
  }
  /* Always at the bottom of the card, so buttons of a row line up */
  .dt-card-foot { display: flex; align-items: center; gap: 6px; margin-top: auto; padding-top: 12px; }
  .dt-ask { margin-right: auto; font-size: 13.12px; font-weight: 500; color: #334155; }
  .dt-fav {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.5;
    .bx { font-size: 20px; color: #94a3b8; }
    &.is-on {
      padding: 2px 8px;
      border-radius: 999px;
      background: #fef3c7;
      color: #92400e;
      .bx { font-size: 14px; color: #f59e0b; }
    }
  }
  .dt-new { padding: 2px 8px; border-radius: 999px; background: #dbeafe; color: #1d4ed8; font-size: 11.5px; font-weight: 600; line-height: 1.5; }
  .dt-delete {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    margin-left: auto;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #94a3b8;
    font-size: 18px;
    cursor: pointer;
    &:hover,
    &:focus-visible { background: #fee2e2; color: #b91c1c; }
  }
  .is-added .dt-btn--soft { background: #f0fdf4; border-color: #86efac; color: #15803d; }

  .dt-none {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-height: 200px;
    font-size: 13px;
    color: #64748b;
    .bx { margin-bottom: 8px; font-size: 36px; color: #cbd5e1; }
    strong { font-size: 15px; font-weight: 600; color: #0f172a; }
  }
  .dt-sk {
    height: 11px;
    margin-bottom: 10px;
    border-radius: 6px;
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 37%, #f1f5f9 63%);
    background-size: 400% 100%;
    animation: zd-vdt-shimmer 1.4s ease infinite;
    &--short { width: 55%; margin-bottom: 36px; }
  }

  .dt-textarea::placeholder { color: #94a3b8 !important; opacity: 1; }
  .dt-footer { padding: 12px 20px; border-top-color: #f1f5f9; gap: 8px; }

  @media (max-width: 767.98px) {
    .dt-header { padding: 12px 16px; }
    .dt-title { font-size: 15.64px; }
    .dt-subtitle { display: none; }
    .dt-search { margin: 12px 16px; }
    .dt-body { padding: 12px 16px; }
    .dt-cards { grid-template-columns: minmax(0, 1fr); }
  }
}
</style>
