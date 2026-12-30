<template>
  <div
    role="tabpanel"
    class="tab-pane"
    id="image-setting"
    aria-labelledby="ivs-tab-images"
  >
    <div class="ivs-head">
      <div>
        <h2 class="ivs-title">Images</h2>
        <p class="ivs-sub">Overlay, static and placeholder images for your vehicles.</p>
      </div>
      <!-- Button trigger modal -->
      <button type="button" class="btn btn-primary ivs-head-btn" data-toggle="modal" data-target="#imageModel">
        <i class="bx bx-plus"></i>Upload Image
      </button>
    </div>

    <!-- Modal: same look as the Disclosure Templates popup (dt-* styles in InventoryDisclosureTemplate.vue) -->
    <div class="modal fade dt-modal" id="imageModel" tabindex="-1" role="dialog" aria-labelledby="imageModelLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="dt-header">
            <div class="dt-heading">
              <h5 class="dt-title" id="imageModelLabel">Add New Image</h5>
              <p class="dt-subtitle">Upload a static or placeholder image.</p>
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
                type="file"
                class="ivs-file-input"
                @change="changeImage"
                @keyup="delete errors.image_url"
                :title="errors.image_url"
                id="customFile"
              />
              <!-- Type -->
              <div class="ivs-radios">
                <label for="inlineRadio1">
                  <input v-model="form.type" type="radio" name="inlineRadioOptions" id="inlineRadio1" value="static" />
                  Static Image
                </label>
                <label for="inlineRadio2">
                  <input v-model="form.type" type="radio" name="inlineRadioOptions" id="inlineRadio2" value="placeholder" />
                  Placeholder Image
                </label>
                <label class="d-none" for="inlineRadio3">
                  <input v-model="form.type" type="radio" name="inlineRadioOptions" id="inlineRadio3" value="overlay" />
                  Overlay
                </label>
              </div>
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

    <div class="ivs-scroll">
      <!-- Static Image Table Here -->
      <inventory-settings-image-table
        type="overlay"
      ></inventory-settings-image-table>
      <!-- END : Static Image Table Here -->

      <!-- Static Image Table Here -->
      <inventory-settings-image-table
        type="static"
      ></inventory-settings-image-table>
      <!-- END : Static Image Table Here -->

      <!-- Static Image Table Here -->
      <inventory-settings-image-table
        type="placeholder"
      ></inventory-settings-image-table>
      <!-- END : Static Image Table Here -->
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
            (this.form.type = "static"),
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
