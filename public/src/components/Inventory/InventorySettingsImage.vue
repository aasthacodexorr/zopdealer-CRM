<template>
  <div
    role="tabpanel"
    class="tab-pane"
    id="image-setting"
    aria-labelledby="ivs-tab-images"
  >
    <!-- Modal: same look as the Disclosure Templates popup (dt-* styles in InventoryDisclosureTemplate.vue) -->
    <div class="modal fade dt-modal" id="imageModel" tabindex="-1" role="dialog" aria-labelledby="imageModelLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="dt-header">
            <div class="dt-heading">
              <h5 class="dt-title" id="imageModelLabel">{{ form.type == "static" ? "Upload Static Image" : "Upload Placeholder Image" }}</h5>
            </div>
            <div class="dt-header-actions">
              <button type="button" id="imageModalClose" class="dt-close" data-dismiss="modal" aria-label="Close">
                <i class="bx bx-x"></i>
              </button>
            </div>
          </div>
          <form class="dt-body" @submit.prevent>
            <div class="dt-form">
              <!-- File -->
              <label class="ivs-drop" :class="{ 'is-invalid': errors.hasOwnProperty('image_url') }" for="customFile">
                <i class="bx bx-cloud-upload"></i>
                <span>{{ form.image_url ? form.image_url.name : "Choose file" }}</span>
              </label>
              <input
                ref="file"
                type="file"
                class="ivs-file-input"
                @change="changeImage"
                @keyup="delete errors.image_url"
                :title="errors.image_url"
                id="customFile"
              />
              <div v-if="form.type == 'static'" class="ivs-index">
                <label class="dt-label" for="index">Index</label>
                <input
                  type="number"
                  class="form-control"
                  :class="{ 'is-invalid': errors.hasOwnProperty('index') }"
                  id="index"
                  placeholder="2"
                  v-model="form.index"
                  :title="errors.index"
                  @keyup="delete errors.index"
                />
              </div>
              <div class="ivs-switch">
                <div>
                  <label class="dt-label" for="customSwitch0">Active</label>
                  <p class="dt-hint">Turn the image on as soon as it is uploaded.</p>
                </div>
                <div class="custom-control custom-switch">
                  <input
                    type="checkbox"
                    class="custom-control-input"
                    id="customSwitch0"
                    name="Visibility"
                    v-model="form.active"
                    :true-value="'1'"
                    :false-value="'0'"
                  />
                  <label class="custom-control-label" for="customSwitch0"></label>
                </div>
              </div>
            </div>
          </form>
          <div class="dt-footer">
            <button type="button" class="dt-btn dt-btn--ghost" data-dismiss="modal">Close</button>
            <button type="button" v-show="form.image_url" class="dt-btn dt-btn--primary" @click.prevent="saveImage">Save</button>
          </div>
        </div>
      </div>
    </div>

    <!-- One card per image type. Upload Image in a card opens the popup for that type.
         Overlay has no button: an active overlay changes the pictures of all vehicles, so its upload stays off -->
    <div class="ivs-scroll">
      <inventory-settings-image-table type="overlay"></inventory-settings-image-table>
      <inventory-settings-image-table type="static" can-upload @upload="openUpload('static')"></inventory-settings-image-table>
      <inventory-settings-image-table type="placeholder" can-upload @upload="openUpload('placeholder')"></inventory-settings-image-table>
    </div>
  </div>
</template>
<script>
import InventorySettingsImageTable from "./InventorySettingsImageTable";
import Toast from "../../library/Toast";

export default {
  name: "InventorySettingsImage",
  components: {
    InventorySettingsImageTable,
  },
  data() {
    return {
      form: {
        image_url: null,
        type: "static",
        index: "",
        active: "0",
      },
      errors: [],
      pager: {},

      page: 1,
    };
  },
  methods: {
    // Upload Image button of a card: empty popup for that type ("static" or "placeholder")
    openUpload(type) {
      this.form = { image_url: null, type, index: "", active: "0" };
      this.errors = [];
      this.$refs.file.value = "";
      window.$("#imageModel").modal("show");
    },
    changeImage($event) {
      this.form.image_url = $event.target.files[0];
    },
    saveImage() {
      let message = "Uploading Image ...";
      const toast = new Toast(message);
      toast.fire();

      if (this.form.type === "static") {
        if (isNaN(this.form.index) || this.form.index.trim() == "") {
          toast.fail(`Index should be number.`);
          toast.close();

          return;
        }
      }

      const vm = this;
      let formData = new FormData();
      formData.append("file", this.form.image_url, this.form.image_url.name);
      for (const key in this.form) {
        if (this.form.hasOwnProperty(key) && key != "image_url") {
          formData.append(key, this.form[key]);
        }
      }

      axios({
        method: "post",
        data: formData,
        url: window.location.origin + "/api/business/image/create",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
        .then(({ data }) => {
          toast.success(data.success);
          toast.close();

          if (this.form.type == "static") {
            Event.fire("refresh.images.static", null);
          } else if (this.form.type == "overlay") {
            Event.fire("refresh.images.overlay", null);
          } else if (this.form.type == "placeholder") {
            Event.fire("refresh.images.placeholder", null);
          }

          (this.form.image_url = null),
            (this.form.index = ""),
            (this.form.active = "0"),
            document.getElementById("imageModalClose").click();
        })
        .catch((error) => {
          let returnObj = error.response.data;
          for (const key in returnObj) {
            if (returnObj.hasOwnProperty(key)) {
              const element = returnObj[key];
              toast.fail(element);
            }
          }

          toast.close();
        });
    },
  },
};
</script>
