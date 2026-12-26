<template>
  <!-- Disclosure Templates Modal : START  -->
  <!-- Two views in one popup: the template list (default) and the add form (create_view) -->
  <div
    class="modal fade dt-modal"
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
                  : "Select a template to add it to the disclosure."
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
              <i class="bx bx-list-ul"></i> Show List
            </button>
            <button
              type="button"
              class="dt-btn dt-btn--primary"
              v-else
              @click="create_view = true"
            >
              <i class="bx bx-plus"></i> Add New Disclosure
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

        <!-- Modal Body : START -->
        <div class="dt-body">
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

          <!-- Template list -->
          <template v-else>
            <ul class="dt-list" v-if="disclosure_templates && disclosure_templates.length">
              <li
                class="dt-item"
                :key="`disclosure_template_${index}`"
                v-for="(disclosure_template, index) in disclosure_templates"
              >
                <span class="dt-num">{{ index + 1 }}</span>
                <p class="dt-text">{{ disclosure_template.description }}</p>
                <div class="dt-actions">
                  <!-- Shows the favourite state only (not clickable, as before) -->
                  <i
                    class="bx dt-star"
                    :class="
                      disclosure_template.favourite == 0
                        ? 'bx-star'
                        : 'bxs-star is-on'
                    "
                    :title="disclosure_template.favourite == 0 ? 'Not a favourite' : 'Favourite'"
                  ></i>
                  <button
                    type="button"
                    @click.prevent="
                      addPrefilledTemplate(disclosure_template.description)
                    "
                    class="dt-btn dt-btn--soft"
                  >
                    Select
                  </button>
                  <button
                    type="button"
                    class="dt-delete"
                    title="Delete template"
                    aria-label="Delete template"
                    @click.prevent="
                      deleteDisclosureTemplate(disclosure_template.id)
                    "
                  >
                    <i class="bx bx-trash"></i>
                  </button>
                </div>
              </li>
            </ul>
            <p class="dt-none" v-else>No disclosure templates to show.</p>
          </template>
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
    };
  },
  methods: {
    getDisclosureTemplates() {
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/disclosure-templates?paginate=false&column=favourite&order=DESC`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.disclosure_templates = data.disclosure_template_listing;
        })
        .catch(({ response }) => {
          console.log(response);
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
          vm.getDisclosureTemplates();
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
      }
    );
  },
  beforeUnmount() {
    Event.vue.$off(`add_prefilled_template_${this.elementId}`, null);
  },
};
</script>

<style lang="scss">
/* Disclosure Templates popup (Inventory, Create Deal, Trade-in) - same look as the other redesigned popups */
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

  /* list */
  .dt-list {
    margin: 0;
    padding: 0;
    list-style: none;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow: hidden;
  }
  .dt-item {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 16px;
    & + .dt-item { border-top: 1px solid #eef2f6; }
    &:hover { background: #f8fafc; }
  }
  .dt-num { flex: none; width: 24px; font-size: 13px; font-weight: 600; color: #64748b; }
  .dt-text { flex: 1 1 auto; min-width: 0; margin: 0; font-size: 14.13px; line-height: 1.5; color: #0f172a; overflow-wrap: anywhere; }
  .dt-actions { flex: none; display: flex; align-items: center; gap: 10px; }
  .dt-star { font-size: 20px; line-height: 1; color: #cbd5e1; &.is-on { color: #f59e0b; } }
  .dt-delete {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #dc2626;
    cursor: pointer;
    i { font-size: 18px; line-height: 1; }
    &:hover { background: #fef2f2; }
  }
  .dt-none { margin: 0; padding: 20px 0; text-align: center; color: #64748b; }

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
@media (max-width: 576px) {
  .modal.dt-modal {
    .dt-item { flex-wrap: wrap; gap: 8px 10px; }
    .dt-text { flex-basis: calc(100% - 40px); }
    .dt-actions { margin-left: auto; }
  }
}
</style>
