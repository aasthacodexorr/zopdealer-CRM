<template>
  <div
    class="tab-pane"
    id="media-block-list"
    aria-labelledby="information-tab"
    role="tabpanel"
  >
    <!-- photo  form layout section start -->
    <section id="dropzone-examples" class="mg-page">
      <vue-easy-lightbox
        escDisabled
        moveDisabled
        :visible="visible"
        :imgs="galleryLinks"
        @hide="handleHide"
      ></vue-easy-lightbox>

      <!-- Header: title + count, upload and viewer -->
      <div class="mg-head">
        <div class="mg-head-text">
          <h4 class="mg-title">
            <i class="bx bx-images"></i> Photos
            <span class="mg-count" v-if="imagesCount > 0">{{ imagesCount }}</span>
          </h4>
          <p class="mg-sub" v-if="imagesCount > 0">Click a photo to select it · drag to change the order · the first photo is the cover.</p>
          <p class="mg-sub" v-else>Add photos of the vehicle. The first photo becomes the cover.</p>
        </div>
        <div class="mg-head-actions">
          <input
            ref="fileInput"
            type="file"
            style="display: none"
            multiple
            @change="onFileChanged"
          />
          <button type="button" @click="visible = true" class="mg-btn mg-btn-ghost" v-if="imagesCount > 0">
            <i class="bx bx-photo-album"></i>
            <span>Show Gallery</span>
          </button>
          <button
            type="button"
            class="mg-btn mg-btn-primary"
            @click="$refs.fileInput.click()"
          >
            <i class="bx bxs-cloud-upload"></i>
            <span>Upload Photos</span>
          </button>
        </div>
      </div>

      <div role="alert" class="mg-notice">
        <i class="bx bx-info-circle"></i>
        <span>
          NOTE: HEIC/HEIF and WebP Images will be automatically converted to JPG
          to provide broader support for third-party syndication. Maximum Image
          Size acceptable is 30MB.
        </span>
      </div>

      <!-- Selection bar: appears when photos are selected -->
      <div class="mg-selbar" v-if="!checkedCount">
        <div class="mg-selbar-left">
          <span class="mg-selbar-count"><i class="bx bx-check-circle"></i> {{ selectedCount }} selected</span>
          <button type="button" class="mg-link" @click="checkAll" :disabled="allChecked">Select all</button>
          <button type="button" class="mg-link" @click="selected_id = []">Clear</button>
        </div>
        <div class="mg-selbar-actions">
          <button type="button" class="mg-btn mg-btn-ghost" @click="activationImages(1)">
            <i class="bx bx-show"></i><span>Make Active</span>
          </button>
          <button type="button" class="mg-btn mg-btn-ghost" @click="activationImages(0)">
            <i class="bx bx-hide"></i><span>Make Inactive</span>
          </button>
          <button type="button" class="mg-btn mg-btn-danger" @click="deleteImages">
            <i class="bx bx-trash"></i><span>Delete</span>
          </button>
        </div>
      </div>
      <div class="mg-selbar mg-selbar--idle" v-else-if="imagesCount > 0">
        <span class="mg-selbar-hint"><i class="bx bx-pointer"></i> Select photos to make them active, inactive or delete them.</span>
        <button type="button" class="mg-link" @click="checkAll" :disabled="allChecked">Select all</button>
      </div>

      <!-- Loading skeleton -->
      <div class="mg-grid" v-if="!loaded">
        <div class="mg-card mg-skel" v-for="n in 6" :key="'skel' + n"></div>
      </div>

      <!-- Empty state: click or drop photos to upload -->
      <div
        v-else-if="imagesCount === 0 && galleryLoad"
        class="mg-empty"
        :class="{ 'is-over': isOver }"
        @click="$refs.fileInput.click()"
        @dragover.prevent="isOver = true"
        @dragleave.prevent="isOver = false"
        @drop.prevent="onDrop"
        role="button"
        tabindex="0"
        @keydown.enter="$refs.fileInput.click()"
      >
        <span class="mg-empty-ico"><i class="bx bx-image-add"></i></span>
        <p class="mg-empty-title">No photos yet</p>
        <p class="mg-empty-sub">Drag photos here, or click to choose them from your computer.</p>
        <span class="mg-btn mg-btn-primary"><i class="bx bxs-cloud-upload"></i><span>Upload Photos</span></span>
      </div>

      <!-- photos gallery -->
      <!-- Draggable List : OPEN -->
      <draggable
        v-show="galleryLoad && loaded && imagesCount > 0"
        tag="transition-group"
        :component-data="{
          tag: 'div',
          type: 'transition',
          name: 'flip-list',
          class: 'mg-grid'
        }"
        :list="gallery_list"
        v-bind="dragOptions"
        @start="isDragging = true"
        @end="isDragging = false"
        class="mg-grid"
        @change="saveSortRank"
        handle=".handle"
        item-key="id"
      >
        <template #item="{ element: image, index }">
          <div
            class="mg-card"
            :class="{ 'is-selected': selected_id.includes(image.id), 'is-inactive': image.active == '0' }"
          >
            <input
              class="mg-checkbox-input"
              type="checkbox"
              v-model="selected_id"
              :id="'checkbox_' + image.id"
              :value="image.id"
            />
            <label :for="'checkbox_' + image.id" class="mg-thumb">
              <img
                :src="parseAbsoluteOrRelativeUrl(image.image_url)"
                class="handle"
              />
              <span class="mg-check"><i class="bx bx-check"></i></span>
              <span class="mg-badge mg-badge--cover" v-if="index === 0">Cover</span>
              <span class="mg-badge mg-badge--num" v-else>{{ index + 1 }}</span>
              <span class="mg-badge mg-badge--off" v-if="image.active == '0'"><i class="bx bx-hide"></i> Inactive</span>
              <i v-if="image.active == '0'" class="bx bx-hide mask"></i>
            </label>
          </div>
        </template>
      </draggable>
      <!-- Draggable List : CLOSE -->

      <!-- end photos gallery -->
    </section>
    <!-- // photo  form layout section end -->
  </div>
</template>
<script>
import draggable from "vuedraggable";
import Toast from "../../library/Toast";
import VueEasyLightbox from "vue-easy-lightbox";

export default {
  name: "InventoryManageGallery",
  components: {
    draggable,
    VueEasyLightbox,
  },
  watch: {
    n: function (newVal, oldVal) {
      if (isNaN(parseInt(newVal))) {
        this.n = 0;
      } else {
        this.n = parseInt(this.n);
      }
    },
  },
  data() {
    return {
      selectedFile: null,
      dragging: true,
      n: 0,
      gallery_list: [],
      selected_id: [],
      galleryLoad: true,
      visible: false,
      loaded: false, // false until the first gallery response arrives (shows the skeleton)
      isOver: false, // a file is being dragged over the empty-state drop zone
    };
  },
  computed: {
    dragOptions() {
      return {
        animation: 0,
        group: "description",
        disabled: false,
        ghostClass: "ghost",
      };
    },
    checkedCount() {
      return this.selected_id.length > 0 ? false : true;
    },
    allChecked() {
      return this.selected_id.length == this.gallery_list.length ? true : false;
    },
    selectedCount() {
      return this.selected_id.length;
    },
    imagesCount() {
      return this.gallery_list.length;
    },
    galleryLinks() {
      if (this.selected_id.length > 0) {
        return this.gallery_list
          .filter((image) => this.selected_id.includes(image.id))
          .map((image) =>
            this.$helpers.parseAbsoluteOrRelativeUrl(
              window.global.cdn,
              image.image_url
            )
          );
      } else {
        return this.gallery_list.map((image) =>
          this.$helpers.parseAbsoluteOrRelativeUrl(
            window.global.cdn,
            image.image_url
          )
        );
      }
    },
  },
  methods: {
    handleHide() {
      this.visible = false;
    },
    parseAbsoluteOrRelativeUrl(image_url) {
      return (
        this.$helpers.parseAbsoluteOrRelativeUrl(window.global.cdn, image_url) +
        "?width=200"
      );
    },
    onDrop(event) {
      this.isOver = false;
      const files = event.dataTransfer && event.dataTransfer.files;
      if (files && files.length > 0) {
        this.onFileChanged({ target: { files: files } });
      }
    },
    onFileChanged(event) {
      (this.selectedFile = event.target.files), this.onUpload();
    },
    async deleteImages() {
      const vm = this;
      let formData = new FormData();
      formData.append("ids", JSON.stringify(this.selected_id));

      let message = "Deleting Images...";
      const toast = new Toast(message);
      toast.fire();

      if (this.$route.params.id && this.$route.name == "inventory-update") {
        await axios({
          method: "post",
          data: formData,
          url:
            window.location.origin +
            "/api/business/inventory/image/delete/" +
            this.$route.params.id,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
            "Content-Type": "multipart/form-data",
          },
        })
          .then(({ data }) => {
            if (typeof data.gallery !== "undefined") {
              vm.$data.gallery_list = data.gallery;
              vm.$data.n = parseInt(data.last_rank);
              vm.$data.selected_id = [];

              let success_message = "Finished Deleting Images.";
              toast.success(success_message);
              toast.close();
              Event.fire("save_complete", { success: "" });
            }
          })
          .catch((error) => {
            let error_message =
              "There were some errors while deleting images. Refresh And retry again.";
            toast.fail(error_message);
            toast.close();
          });
      }

      await vm.$helpers.gTagClickEvent(
        vm,
        "zd_action",
        "inventory",
        "image",
        "delete"
      );
    },
    async activationImages($activation) {
      const vm = this;
      let formData = new FormData();
      formData.append("ids", JSON.stringify(this.selected_id));
      formData.append("activation", $activation);

      let message = "Changing Active Status...";
      const toast = new Toast(message);
      toast.fire();

      if (this.$route.params.id && this.$route.name == "inventory-update") {
        await axios({
          method: "post",
          data: formData,
          url:
            window.location.origin +
            "/api/business/inventory/image/active/" +
            this.$route.params.id,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
            "Content-Type": "multipart/form-data",
          },
        })
          .then(({ data }) => {
            if (typeof data.gallery !== "undefined") {
              vm.$data.gallery_list = data.gallery;
              vm.$data.n = parseInt(data.last_rank);
              vm.$data.selected_id = [];

              let success_message = "Image active status change.";
              toast.success(success_message);
              toast.close();
              Event.fire("save_complete", { success: "" });
            }
          })
          .catch((error) => {
            let error_message =
              "There were some errors while changing image active status.";

            toast.fail(error_message);
            toast.close();
          });
      }

      await vm.$helpers.gTagClickEvent(
        vm,
        "zd_action",
        "inventory",
        "image",
        "save"
      );
    },
    async saveSortRank() {
      const vm = this;
      let formData = new FormData();
      formData.append("gallery", JSON.stringify(this.gallery_list));

      let message = "Sorting gallery images...";
      const toast = new Toast(message);
      toast.fire();
      if (this.$route.params.id && this.$route.name == "inventory-update") {
        await axios({
          method: "post",
          data: formData,
          url:
            window.location.origin +
            "/api/business/inventory/image/sort/" +
            this.$route.params.id,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
            "Content-Type": "multipart/form-data",
          },
        })
          .then(({ data }) => {
            let success_message = "Gallery images have been sorted.";
            toast.success(success_message);
            Event.fire("save_complete", { success: "" });
            toast.close();
          })
          .catch((error) => {
            let error_message = "There were errors while sorting Image.";
            toast.fail(error_message);
            toast.close();
          });
      }

      await vm.$helpers.gTagClickEvent(
        vm,
        "zd_action",
        "inventory",
        "image",
        "sort"
      );
    },
    async onUpload() {
      const vm = this;
      let promises = [];
      this.galleryLoad = this.gallery_list.length > 0 ? true : false;

      let message = "Images Uploading...";
      const toast = new Toast(message);
      toast.fire();

      if (this.$route.params.id && this.$route.name == "inventory-update") {
        for (let file of this.selectedFile) {
          this.n += 1;
          let formData = new FormData();
          formData.append("file", file, file.name);
          formData.append("sort_rank", this.n);
          let instance = await axios({
            method: "post",
            url:
              window.location.origin +
              "/api/business/inventory/image/upload/" +
              this.$route.params.id,
            data: formData,
            headers: {
              Authorization: "Bearer " + window.$cookies.get("_token"),
              "Content-Type": "multipart/form-data",
            },
            onUploadProgress: (progressEvent) => {
              console.log(progressEvent.loaded / progressEvent.total);
            },
          })
            .then(({ data }) => {
              vm.galleryList();
            })
            .catch((error) => {});
          promises.push(instance);
        }
      }

      axios.all(promises).then((requests) => {
        requests.forEach((request) => {
          // request.then((res) => { console.log(res);}).catch((error) => {console.log(error);});
          // console.log(request);
        });

        let success_message = "Finished Uploading Images.";
        toast.success(success_message);
        toast.close();

        setTimeout(() => {
          vm.$data.galleryLoad = true;
          Event.fire("save_complete", { success: "" });
          vm.$helpers.gTagClickEvent(
            vm,
            "zd_action",
            "inventory",
            "image",
            "save"
          );
        }, 500);
      });
    },
    galleryList(load = false) {
      const vm = this;
      if (this.$route.params.id && this.$route.name == "inventory-update") {
        axios({
          method: "get",
          url:
            window.location.origin +
            "/api/business/inventory/image/" +
            this.$route.params.id,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
            "Content-Type": "multipart/form-data",
          },
        })
          .then(({ data }) => {
            if (typeof data.gallery !== "undefined") {
              vm.$data.gallery_list = data.gallery;
              if (!load) {
                vm.$data.n = parseInt(data.last_rank) + 1;
              } else {
                vm.$data.n = parseInt(data.last_rank);
              }
            }
            vm.$data.loaded = true;
          })
          .catch((error) => {
            vm.$data.loaded = true;
          });
      }
    },
    checkAll() {
      const vm = this;
      this.gallery_list.forEach((image) => {
        this.selected_id.push(image.id);
      });
      this.selected_id = [...new Set(this.selected_id)];
    },
  },
  created() {
    if (!(this.$route.params.id && this.$route.name == "inventory-update")) {
      this.loaded = true;
    }
    this.galleryList(true);
  },
};
</script>
<style lang="scss">
/* ==========================================================================
   Inventory — Media tab. Scoped to #media-block-list.
   ========================================================================== */
#media-block-list {
  .mg-page {
    padding: 8px 20px 96px;
    color: #0f172a;
  }

  .mg-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
    padding: 14px 18px;
    margin-bottom: 12px;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  }
  .mg-title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 15.64px;
    font-weight: 700;
    color: #0f172a;
    i { font-size: 20px; color: #2563eb; position: static; top: 0; }
  }
  .mg-count {
    min-width: 24px;
    padding: 1px 8px;
    border-radius: 999px;
    background: #eff6ff;
    color: #2563eb;
    font-size: 13px;
    font-weight: 700;
    text-align: center;
  }
  .mg-sub { margin: 3px 0 0; font-size: 13.12px; color: #64748b; }
  .mg-head-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

  .mg-notice {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 8px 14px;
    margin-bottom: 12px;
    border: 1px solid #fde68a;
    border-radius: 10px;
    background: #fffbeb;
    color: #92400e;
    font-size: 13.12px;
    line-height: 1.5;
    i { font-size: 17px; margin-top: 1px; }
  }

  .mg-selbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    padding: 8px 14px;
    margin-bottom: 14px;
    border: 1px solid #bfdbfe;
    border-radius: 12px;
    background: #eff6ff;
    &.mg-selbar--idle { border-color: #e2e8f0; background: #f8fafc; }
  }
  .mg-selbar-left, .mg-selbar-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .mg-selbar-actions { gap: 8px; }
  .mg-selbar-count { display: inline-flex; align-items: center; gap: 6px; font-size: 14.13px; font-weight: 700; color: #1d4ed8; i { font-size: 18px; } }
  .mg-selbar-hint { display: inline-flex; align-items: center; gap: 6px; font-size: 13.12px; color: #64748b; i { font-size: 16px; } }
  .mg-link { border: 0; background: none; padding: 0; font-size: 13.62px; font-weight: 600; color: #2563eb; cursor: pointer; &:hover:not(:disabled) { text-decoration: underline; } &:disabled { opacity: .45; cursor: default; } }

  .mg-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 38px;
    padding: 0 16px;
    border-radius: 9px;
    font-size: 14.13px;
    font-weight: 600;
    border: 1px solid transparent;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s, color 0.15s;
    i { font-size: 18px; position: static; top: 0; }
    &:disabled { opacity: 0.45; cursor: not-allowed; }
    &:focus { outline: none; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15); }
  }
  .mg-btn-primary {
    background: #2563eb;
    color: #ffffff;
    &:hover:not(:disabled) { background: #1d4ed8; }
  }
  .mg-btn-ghost {
    background: #ffffff;
    border-color: #e2e8f0;
    color: #475569;
    &:hover:not(:disabled) { background: #f8fafc; color: #0f172a; border-color: #cbd5e1; }
  }
  .mg-btn-danger {
    background: #ffffff;
    border-color: #fecaca;
    color: #dc2626;
    &:hover:not(:disabled) { background: #fef2f2; border-color: #fca5a5; }
  }

  /* Empty state */
  .mg-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 46px 20px;
    border: 2px dashed #cbd5e1;
    border-radius: 16px;
    background: #ffffff;
    text-align: center;
    cursor: pointer;
    transition: border-color .15s, background .15s;
    &:hover, &.is-over { border-color: #2563eb; background: #f5f9ff; }
    &:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2); }
  }
  .mg-empty-ico { width: 64px; height: 64px; border-radius: 18px; background: #eff6ff; color: #2563eb; display: inline-flex; align-items: center; justify-content: center; font-size: 34px; margin-bottom: 6px; }
  .mg-empty-title { margin: 0; font-size: 16px; font-weight: 700; color: #0f172a; }
  .mg-empty-sub { margin: 0 0 12px; font-size: 14px; color: #64748b; }

  .mg-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 14px;
  }

  .mg-card {
    position: relative;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow: hidden;
    transition: box-shadow 0.15s, border-color 0.15s;
    &:hover {
      border-color: #cbd5e1;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.08);
    }
    &.is-selected {
      border-color: #2563eb;
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.35);
    }
  }
  .mg-checkbox-input { display: none; }

  .mg-thumb {
    position: relative;
    display: block;
    margin: 0;
    aspect-ratio: 4 / 3;
    background: #f1f5f9;
    cursor: pointer;
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      cursor: pointer;
    }
  }

  .mg-check {
    position: absolute;
    top: 8px;
    left: 8px;
    width: 22px;
    height: 22px;
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.92);
    border: 1.5px solid #cbd5e1;
    color: transparent;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 17.16px;
    opacity: 0;
    transition: opacity 0.15s;
    z-index: 3;
    pointer-events: none;
  }
  .mg-card:hover .mg-check,
  .mg-card.is-selected .mg-check { opacity: 1; }
  .mg-card.is-selected .mg-check {
    background: #2563eb;
    border-color: #2563eb;
    color: #ffffff;
  }

  .mask {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2.424em;
    color: #ffffff;
    background: rgba(15, 23, 42, 0.55);
    text-shadow: none;
    pointer-events: none;
  }

  .mg-badge {
    position: absolute;
    z-index: 3;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    line-height: 1.5;
    pointer-events: none;
  }
  .mg-badge--cover { right: 8px; top: 8px; background: #2563eb; color: #fff; }
  .mg-badge--num { right: 8px; top: 8px; background: rgba(15, 23, 42, 0.6); color: #fff; min-width: 22px; text-align: center; }
  .mg-badge--off { left: 8px; bottom: 8px; background: #fff; color: #475569; display: inline-flex; align-items: center; gap: 3px; i { font-size: 13px; } }
  .mg-card.is-inactive .mg-thumb img { filter: grayscale(.6); }
  .mg-skel { aspect-ratio: 4 / 3; border: 0; background: linear-gradient(90deg, #eef2f7 25%, #f8fafc 37%, #eef2f7 63%); background-size: 400% 100%; animation: mg-shimmer 1.3s ease infinite; }
  @keyframes mg-shimmer { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }

  .mg-footer {
    margin-top: 14px;
    font-size: 14.13px;
    color: #64748b;
    strong { color: #0f172a; }
  }

  .flip-list-move { transition: transform 0.3s; }
  .ghost { opacity: 0.4; }
}
</style>
