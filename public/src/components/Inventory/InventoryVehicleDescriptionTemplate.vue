<template>
  <!-- Vehicle Description Templates Modal : START  -->
  <div
    class="modal fade"
    id="vehicleDescriptionTemplateModal"
    tabindex="-1"
    role="dialog"
    aria-labelledby="Vehicle Description Templates"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-xl" role="document">
      <div class="modal-content">
        <!-- Modal Header : START -->
        <div class="modal-header">
          <h5
            v-if="create_view"
            class="modal-title"
            id="vehicleDescriptionTemplateModalHeader"
          >
            Add Vehicle Description Template
          </h5>
          <h5
            v-else
            class="modal-title"
            id="vehicleDescriptionTemplateModalHeader"
          >
            Vehicle Description Templates
          </h5>
          <!-- Add New Template / Back to Templates: in the header, next to the title -->
          <div class="zd-vdt-head-actions">
            <button
              type="button"
              class="btn btn-secondary"
              v-if="create_view"
              @click="create_view = false"
            >
              <i class="bx bx-chevron-left"></i>Back to Templates
            </button>
            <button
              type="button"
              class="btn btn-secondary"
              v-else
              @click="create_view = true"
            >
              <i class="bx bx-plus"></i>Add New Template
            </button>
          </div>
          <button
            type="button"
            id="vehicleDescriptionTemplateModalClose"
            class="close"
            data-dismiss="modal"
            aria-label="Close"
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </div>
        <!-- Modal Header : END -->
        <!-- Modal Body : START -->
        <div class="modal-body" :class="{ 'is-list': !create_view && (templates_loading || current_template) }">
          <form v-if="create_view">
            <div class="form-row">
              <!-- Title : START -->
              <div class="form-group col-md-12">
                <label for="vehicle_description_form_title">Title</label>
                <input
                  type="text"
                  class="form-control"
                  :class="{
                    'is-invalid':
                      vehicle_description_template_errors.hasOwnProperty(
                        'title'
                      ),
                  }"
                  @keyup="delete vehicle_description_template_errors.title"
                  :title="vehicle_description_template_errors.title"
                  v-model="vehicle_description_template_form.title"
                  id="vehicle_description_form_title"
                  placeholder="Template name"
                />
              </div>
              <!-- Title : END -->

              <!-- Description : START -->
              <div class="form-group col-md-12">
                <label for="vehicle_description_form_description"
                  >Description</label
                >
                <text-editor
                  name="description"
                  :class="{
                    'is-invalid':
                      vehicle_description_template_errors.hasOwnProperty(
                        'description'
                      ),
                  }"
                  @keyup="
                    delete vehicle_description_template_errors.description
                  "
                  :title="vehicle_description_template_errors.description"
                  :elementId="'text-editor-2'"
                  ref="vehicleDescriptionTemplate"
                  :options="editorOption"
                  v-model="vehicle_description_template_form.description"
                  :editor_style="'min-height:10em;'"
                >
                </text-editor>
              </div>
              <!-- Description : END -->

              <!-- favourite : START -->
              <div class="col-md-12">
                <div class="zd-vdt-fav-row">
                  <label for="vehicle_description_template_form_favourite">
                    Favourite
                    <small>Favourite templates are shown at the top of the list.</small>
                  </label>
                  <div class="custom-control custom-switch">
                    <input
                      type="checkbox"
                      class="custom-control-input"
                      id="vehicle_description_template_form_favourite"
                      v-model="vehicle_description_template_form.favourite"
                      name="Favourite"
                      :true-value="'1'"
                      :false-value="'0'"
                    />
                    <label
                      class="custom-control-label"
                      for="vehicle_description_template_form_favourite"
                    ></label>
                  </div>
                </div>
              </div>
              <!-- favourite : END -->
            </div>
          </form>
          <!-- Loading: skeleton in the same two sides -->
          <div v-else-if="templates_loading" class="zd-vdt zd-vdt-skeleton" aria-busy="true" aria-label="Loading templates">
            <div class="zd-vdt-nav">
              <div v-for="n in 4" :key="'vdt_sk_' + n">
                <span class="zd-vdt-sk zd-vdt-sk--title"></span>
                <span class="zd-vdt-sk zd-vdt-sk--line"></span>
              </div>
            </div>
            <div class="zd-vdt-view">
              <span class="zd-vdt-sk zd-vdt-sk--title"></span>
              <span v-for="n in 6" :key="'vdt_sl_' + n" class="zd-vdt-sk zd-vdt-sk--line" :class="{ 'zd-vdt-sk--short': n % 3 === 0 }"></span>
            </div>
          </div>
          <!-- No templates: a short message, no table header -->
          <div v-else-if="!current_template" class="zd-vdt-empty">
            <i class="bx bx-file-blank"></i>
            <div class="zd-vdt-empty__title">No templates yet</div>
            <div class="zd-vdt-empty__text">Use Add New Template to create one.</div>
          </div>
          <!-- Names on the left, the chosen template on the right -->
          <div v-else class="zd-vdt">
            <div class="zd-vdt-nav">
              <button
                v-for="(vehicle_description_template, index) in vehicle_description_templates"
                :key="`vehicle_description_template_${index}`"
                type="button"
                class="zd-vdt-item"
                :class="{ 'is-active': vehicle_description_template === current_template }"
                :aria-pressed="vehicle_description_template === current_template ? 'true' : 'false'"
                @click="viewTemplate(index)"
              >
                <span class="zd-vdt-item__title">
                  <span>{{ vehicle_description_template.title }}</span>
                  <i v-if="vehicle_description_template.favourite != 0" class="bx bxs-star" title="Favourite"></i>
                </span>
                <span class="zd-vdt-item__text">{{ shortText(vehicle_description_template.description) }}</span>
              </button>
            </div>
            <div class="zd-vdt-view">
              <div class="zd-vdt-view__head">
                <h6>{{ current_template.title }}</h6>
                <span v-if="current_template.favourite != 0" class="zd-vdt-view__fav">
                  <i class="bx bxs-star"></i>Favourite
                </span>
                <div class="zd-vdt-view__delete">
                  <template v-if="confirm_delete">
                    <span>Delete this template?</span>
                    <button type="button" class="btn btn-secondary" @click="confirm_delete = false">Cancel</button>
                    <button
                      type="button"
                      class="btn btn-danger"
                      @click="
                        confirm_delete = false;
                        deleteVehicleDescriptionTemplate(current_template.id);
                      "
                    >
                      Delete
                    </button>
                  </template>
                  <button
                    v-else
                    type="button"
                    class="zd-vdt-trash"
                    title="Delete template"
                    aria-label="Delete template"
                    @click="confirm_delete = true"
                  >
                    <i class="bx bx-trash"></i>
                  </button>
                </div>
              </div>
              <div
                :key="`vehicle_description_text_${current_template.id}`"
                class="zd-vdt-view__text"
                v-html="current_template.description"
              ></div>
            </div>
          </div>
        </div>
        <!-- Modal Body : END -->
        <!-- Modal Footer : START -->
        <div class="modal-footer">
          <button
            type="button"
            id="vehicleDescriptionTemplateModalClose"
            class="btn btn-secondary"
            data-dismiss="modal"
          >
            Close
          </button>
          <button
            @click.prevent="saveVehicleDescriptionTemplate"
            type="button"
            class="btn btn-primary"
            v-show="create_view"
          >
            Save
          </button>
          <button
            v-if="!create_view && !templates_loading && current_template"
            type="button"
            class="btn btn-primary"
            @click.prevent="changeTemplateNotification(current_template.description)"
          >
            Use This Template
          </button>
        </div>
        <!-- Modal Footer : END -->
      </div>
    </div>
  </div>
  <!-- Vehicle Description Templates Modal : END  -->
</template>
<script>
import Toast from "../../library/Toast";
import TextEditor from "../WebComponents/TextEditor";

export default {
  name: "InventoryVehicleDescriptionTemplate",
  components: {
    TextEditor,
  },
  data() {
    return {
      vehicle_description_templates: [],
      create_view: false,
      vehicle_description_template_form: {
        title: "",
        description: "",
        favourite: "0",
      },
      vehicle_description_template_errors: [],
      // The template shown on the right
      view_index: 0,
      confirm_delete: false,
      templates_loading: false,
    };
  },
  computed: {
    current_template() {
      const templates = this.vehicle_description_templates || [];
      return templates[this.view_index] || templates[0] || null;
    },
  },
  methods: {
    viewTemplate(index) {
      this.view_index = index;
      this.confirm_delete = false;
    },
    // First words of a template, without formatting, for the list on the left
    shortText(html) {
      const spaced = String(html || "").replace(/<(\/p|\/h\d|\/li|\/div|br)[^>]*>/gi, " ");
      const text = new DOMParser().parseFromString(spaced, "text/html").body.textContent || "";
      // \uFEFF: invisible characters the editor puts around placeholders
      return text.replace(/\uFEFF/g, "").replace(/\s+/g, " ").trim().slice(0, 140);
    },
    deleteVehicleDescriptionTemplate(id) {
      const vm = this;
      let url = `${window.location.origin}/api/business/vehicle-description-templates/delete/${id}`;

      let message = "Deleting template...";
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
          let success_message = `Template has been deleted.`;
          toast.success(success_message);
          toast.close();
          vm.getVehicleDescriptionTemplates();
        })
        .catch(({ error }) => {
          let error_message = `Error in deleting template.`;
          toast.fail(error_message);
          toast.close();
        });
    },
    saveVehicleDescriptionTemplate() {
      const vm = this;
      let formData = new FormData();
      for (const key in this.vehicle_description_template_form) {
        if (
          this.vehicle_description_template_form.hasOwnProperty(key) &&
          this.vehicle_description_template_form[key] != null
        ) {
          formData.append(key, this.vehicle_description_template_form[key]);
        }
      }

      let request_url = `${window.location.origin}/api/business/vehicle-description-templates/create`;

      const toast = new Toast(`Creating new template ...`);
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
          vm.resetVehicleDescriptionTemplateForm();
          toast.success(data.success);
          toast.close();
          vm.getVehicleDescriptionTemplates();
        })
        .catch(function (error) {
          let error_message =
            "There were some errors while creating new template.";
          vm.$data.vehicle_description_template_errors = error.response.data;

          toast.fail(error_message);
          toast.close();
        });
    },
    resetVehicleDescriptionTemplateForm() {
      this.vehicle_description_template_form.title = "";
      this.vehicle_description_template_form.description = "";
      this.vehicle_description_template_form.favourite = "0";
      this.vehicle_description_template_errors = [];
    },
    getVehicleDescriptionTemplates() {
      // Skeleton only while the list is still empty (first load)
      if (!this.vehicle_description_templates.length) this.templates_loading = true;
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/vehicle-description-templates?paginate=false&column=favourite&order=DESC`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.vehicle_description_templates =
            data.vehicle_description_template_listing;
        })
        .catch(({ response }) => {
          console.log(response);
        })
        .finally(() => {
          this.templates_loading = false;
        });
    },
    changeTemplateNotification(description) {
      Event.fire("update_vehicle_description", description);

      document.getElementById("vehicleDescriptionTemplateModalClose").click();

      const toast = new Toast("");
      toast.reset({
        title:
          "This template has been selected. Please submit the form for the changes to take effect.",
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
    this.getVehicleDescriptionTemplates();
  },
  mounted() {
    const vm = this;
    jQuery("#vehicleDescriptionTemplateModal").on(
      "hidden.bs.modal",
      function () {
        vm.resetVehicleDescriptionTemplateForm();
        vm.create_view = false;
        vm.viewTemplate(0);
      }
    );
  },
  beforeUnmount() {
    Event.vue.$off("update_vehicle_description", null);
  }
};
</script>
