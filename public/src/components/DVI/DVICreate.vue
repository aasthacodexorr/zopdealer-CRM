<template>
  <div class="vd-root dvd-root">
    <div class="app-content content fixed-height-block" style="overflow: visible">
      <div class="vd-bar">
        <router-link title="Back To List" :to="{ name: 'dvi' }" class="vd-back" exact>
          <i class="bx bx-arrow-back"></i>
        </router-link>
        <div class="vd-title">
          <h2>{{ form.title || "Vehicle Inspection" }}</h2>
          <p>{{ form.description || "Digital vehicle inspection" }}</p>
        </div>
        <span class="lr-pill dvd-status" :class="statusClass" v-if="!is_loading">{{ statusLabel }}</span>
      </div>
    </div>
    <div class="app-content content">
      <div class="content-overlay"></div>

      <!-- Content body : START -->
      <div class="content-body dvi-page">
        <section class="vd-page">
          <!-- Loading -->
          <div class="vd-card dvd-loading" v-if="is_loading">
            <i class="bx bx-loader-alt bx-spin"></i>
            <span>Loading inspection...</span>
          </div>

          <template v-else>
            <div class="row dvd-top">
              <!-- Inventory : START -->
              <div class="col-lg-7 col-12">
                <div class="vd-card">
                  <div class="vd-head">
                    <span class="vd-ico vd-ico--blue"><i class="bx bx-car"></i></span>
                    <h5>Vehicle Details</h5>
                    <p>{{ inventory.year }} {{ inventory.make }} {{ inventory.model }} {{ inventory.trim }}</p>
                  </div>
                  <div class="row vd-body">
                    <div class="col-md-4 col-12 form-group">
                      <label class="vd-label">Stock No</label>
                      <div class="dvd-value">
                        <span class="copy-hover" title="Click to Copy" @click="doCopy(`${form.stock_no}`)">{{ form.stock_no || "—" }}</span>
                        <button
                          type="button"
                          class="dvd-link"
                          title="Open in Inventory"
                          v-if="form.stock_no"
                          @click.prevent="searchInventoryByStockNumber(form.stock_no)"
                        >
                          <i class="bx bx-link-external"></i>
                        </button>
                      </div>
                    </div>
                    <div class="col-md-4 col-12 form-group">
                      <label class="vd-label">VIN</label>
                      <div class="dvd-value">
                        <span class="copy-hover" title="Click to Copy" @click="doCopy(`${inventory.vin}`)">{{ inventory.vin || "—" }}</span>
                      </div>
                    </div>
                    <div class="col-md-4 col-12 form-group">
                      <label class="vd-label" for="dvi-odometer">Odometer</label>
                      <input
                        type="text"
                        id="dvi-odometer"
                        name="odometer"
                        class="form-control"
                        v-model="form.odometer"
                        :class="{ 'is-invalid': errors.hasOwnProperty('odometer') }"
                        @keyup="
                          delete errors.odometer;
                          triggerPartialUpdateForEntity('odometer');
                        "
                        :title="errors.odometer"
                        :disabled="disableModification"
                      />
                      <small class="vd-err" v-if="errors.odometer">{{ errors.odometer }}</small>
                    </div>
                  </div>
                </div>
              </div>
              <!-- Inventory : END -->

              <!-- Technician & Status : START -->
              <div class="col-lg-5 col-12">
                <div class="vd-card">
                  <div class="vd-head">
                    <span class="vd-ico vd-ico--purple"><i class="bx bx-wrench"></i></span>
                    <h5>Technician &amp; Status</h5>
                  </div>
                  <div class="row vd-body">
                    <div class="col form-group">
                      <label class="vd-label">Inspected By</label>
                      <div class="dvd-value">{{ assigneeName || "—" }}</div>
                    </div>
                    <div class="col form-group">
                      <label class="vd-label">Status</label>
                      <div class="dvd-value"><span class="lr-pill" :class="statusClass">{{ statusLabel }}</span></div>
                    </div>
                    <div class="col form-group" v-if="parseInt(form.issues_count, 10) > 0">
                      <label class="vd-label">Issues Count</label>
                      <div class="dvd-value"><span class="lr-pill lr-pill--red">{{ form.issues_count }}</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <!-- Technician & Status : END -->
            </div>

            <!-- Item List : START -->
            <div class="vd-card dvd-items" v-if="items.length > 0">
              <template v-for="(item, item_index) in items" :key="`item_${item.id || item_index}`">
                <div v-if="item.type === 'HEADER'" class="dvd-section">{{ item.title }}</div>

                <div
                  v-else-if="['COMMENT', 'PASSFAIL', 'PASSFAILWITHNA'].includes(item.type)"
                  class="dvd-row"
                  :class="{ 'is-invalid': itemError(item_index, 'status') }"
                  :title="itemError(item_index, 'status')"
                >
                  <div class="dvd-line">
                    <span class="dvd-num">{{ getCurrentItemCount(item_index) }}</span>
                    <div class="dvd-name">
                      {{ item.title }}
                      <small v-if="item.description">{{ item.description }}</small>
                    </div>
                    <div class="dvd-comment">
                      <template v-if="item.type === 'COMMENT' || item.enable_comment == '1'">
                      <textarea
                        class="form-control"
                        rows="1"
                        placeholder="Comment"
                        :class="{ 'is-invalid': itemError(item_index, 'comment') }"
                        :title="itemError(item_index, 'comment')"
                        v-model="items[item_index].comment"
                        @keyup="onKeyup(item_index, item)"
                        :disabled="disableModification"
                      ></textarea>
                      </template>
                    </div>

                    <!-- Buttons : START -->
                    <div class="dvd-actions" v-if="item.type !== 'COMMENT'">
                      <button
                        type="button"
                        class="dvd-btn dvd-btn--pass"
                        :class="{ active: item.status === 'PASS' }"
                        :disabled="disableModification"
                        @click.prevent="
                          items[item_index].status = 'PASS';
                          updateItem(item_index, item);
                        "
                      >
                        <i class="bx bx-check"></i> Pass
                      </button>
                      <button
                        type="button"
                        class="dvd-btn dvd-btn--fail"
                        :class="{ active: item.status === 'FAIL' }"
                        :disabled="disableModification"
                        @click.prevent="
                          items[item_index].status = 'FAIL';
                          updateItem(item_index, item);
                        "
                      >
                        <i class="bx bx-x-circle"></i> Fail
                      </button>
                      <button
                        type="button"
                        class="dvd-btn dvd-btn--na"
                        :class="{ active: item.status === 'NA' }"
                        v-if="item.type === 'PASSFAILWITHNA'"
                        :disabled="disableModification"
                        @click.prevent="
                          items[item_index].status = 'NA';
                          updateItem(item_index, item);
                        "
                      >
                        <i class="bx bx-block"></i> NA
                      </button>
                    </div>
                    <div class="dvd-actions" v-else></div>
                    <!-- Buttons : END -->

                    <!-- Upload : START -->
                    <label
                      class="dvd-upload"
                      title="Attach images"
                      :style="{
                        visibility: disableModification || item.enable_attachments == '0' ? 'hidden' : '',
                      }"
                    >
                      <i class="bx bx-paperclip"></i>
                      <input
                        type="file"
                        hidden
                        multiple
                        accept="image/*"
                        @change="onFileChanged(item_index, item.id, $event)"
                      />
                    </label>
                    <!-- Upload : END -->
                  </div>

                  <div
                    class="dvd-extra"
                    v-if="(item.type !== 'COMMENT' && item.status === 'FAIL') || itemAttachments(item).length > 0"
                  >
                    <div class="form-group" v-if="item.type !== 'COMMENT' && item.status === 'FAIL'">
                      <label class="vd-label">Fail Reason</label>
                      <textarea
                        class="form-control"
                        rows="1"
                        placeholder="Why did it fail?"
                        :class="{ 'is-invalid': itemError(item_index, 'reason') }"
                        :title="itemError(item_index, 'reason')"
                        v-model="items[item_index].reason"
                        @keyup="onKeyup(item_index, item)"
                        :disabled="disableModification"
                      ></textarea>
                    </div>

                    <!-- Attachment Section : START -->
                    <div v-if="itemAttachments(item).length > 0">
                      <label class="vd-label">Attachments</label>
                      <div class="dvd-thumbs">
                        <div
                          class="dvd-thumb"
                          v-for="attachment in itemAttachments(item)"
                          :key="`item_${item.id}_attachments_${attachment.id}`"
                        >
                          <a :href="parseAbsoluteOrRelativeUrl(attachment.url)" target="_blank">
                            <img :src="parseAbsoluteOrRelativeUrl(attachment.url)" alt="" />
                          </a>
                          <button
                            type="button"
                            title="Delete attachment"
                            v-if="!disableModification"
                            @click.prevent="warningForAttachmentDeletion(item_index, item.id, attachment.id)"
                          >
                            <i class="bx bx-trash"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                    <!-- Attachment Section : END -->
                  </div>
                </div>
              </template>
            </div>
            <!-- Item List : END -->
          </template>
        </section>
      </div>
      <!-- Content body : END -->
    </div>
    <!-- END: Content-->
    <!-- Action Bar : START -->
    <ul class="nav nav-tabs p-50 custom-footer-fixed-action-bar" role="tablist">
      <button type="button" class="btn btn-secondary mr-1" @click.prevent="downloadPDF">
        <i class="bx bx-printer mr-50"></i> Print
      </button>
      <button
        type="submit"
        @click.prevent="partialUpdateEntity('status', 'COMPLETE')"
        :disabled="is_loading || form.status == 'COMPLETE'"
        class="btn btn-primary ml-4 mr-1"
      >
        Mark As Complete
      </button>
    </ul>
    <!-- Action Bar : END-->
  </div>
</template>
<script>
import { mapGetters, mapActions } from "vuex";
import { debounce } from "vue-debounce";
import Toast from "../../library/Toast";

export default {
  name: "DVICreate",
  props: ["application", "app_metadata"],
  data() {
    return {
      created_at: null,
      updated_at: null,
      form: {
        title: "",
        description: "",
        odometer: "",
        require_odometer: "1",
        stock_no: "",
        status: "INCOMPLETE",
        assignee: "",
        issues_count: 0,
        issue_index: 0,
      },
      errors: {},
      inventory: {
        year: "",
        make: "",
        model: "",
        trim: "",
        vin: "",
      },
      items: [],
      items_errors: [],
      debouncedItemUpdates: {},
      disable_update: false,
      is_loading: true,
    };
  },
  computed: {
    ...mapGetters("users", ["allUsers"]),
    tenantApp() {
      return this.application == "tenant";
    },
    updateView() {
      return this.$route.name == "dvi-update" && this.$route.params.id;
    },
    assigneeName() {
      return this.$helpers.assigneeName(this.allUsers, this.form.assignee, "");
    },
    statusClass() {
      if (this.form.status === "COMPLETE") return "lr-pill--green";
      if (this.form.status === "ARCHIVE") return "lr-pill--amber";
      return "lr-pill--red";
    },
    statusLabel() {
      return this.form.status ? this.form.status.charAt(0) + this.form.status.substring(1).toLowerCase() : "";
    },
    disableModification() {
      return this.form.status === "COMPLETE" || this.disable_update;
    },
  },
  methods: {
    ...mapActions("users", ["getAllUsers"]),
    ...mapActions("inventoryView", {
      inventoryCommitSearchState: "commitSearchState",
      inventoryCommitSearchString: "commitSearchString",
      inventoryCommitLoadState: "commitLoadState",
    }),
    async searchInventoryByStockNumber(stock_no) {
      this.inventoryCommitSearchState(true);
      this.inventoryCommitSearchString(stock_no);
      this.inventoryCommitLoadState(false);
      this.$router.push({ name: "inventory-list" });
    },
    /** Validation message for one field of a checklist item ("" when it is fine) */
    itemError(item_index, field) {
      const errors = this.items_errors[item_index];
      return errors && errors[field] ? errors[field] : "";
    },
    itemAttachments(item) {
      return item.attachments || [];
    },
    getCurrentItemCount(index) {
      let header_type_items_for_section = this.items.filter(
        (x, current_index) => x.type === "HEADER" && current_index <= index,
      );
      return index - header_type_items_for_section.length + 1;
    },
    onKeyup(item_index, item) {
      if (this.disableModification) {
        return;
      }

      if (!this.debouncedItemUpdates[item_index]) {
        this.debouncedItemUpdates[item_index] = debounce((latestItem) => {
          this.updateItem(item_index, latestItem);
        }, 700);
      }

      this.debouncedItemUpdates[item_index](item);
    },
    parseAbsoluteOrRelativeUrl(file_url) {
      return this.$helpers.parseAbsoluteOrRelativeUrl(
        window.global.cdn,
        file_url,
      );
    },
    doCopy(current_string) {
      this.$helpers.doCopy(this, current_string);
    },
    getEntity(id) {
      const vm = this;
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/dvi/render/${id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          for (const key in this.form) {
            if (
              this.form.hasOwnProperty(key) &&
              data.hasOwnProperty(key) &&
              !["items", "inventory"].includes(key)
            ) {
              this.form[key] = data[key];
            }
          }

          if (data.hasOwnProperty("inventory")) {
            for (const key in this.inventory) {
              if (
                this.inventory.hasOwnProperty(key) &&
                data["inventory"].hasOwnProperty(key)
              ) {
                this.inventory[key] = data["inventory"][key];
              }
            }
          }

          if (data.hasOwnProperty("items")) {
            this.items = data.items || [];
          }
          this.is_loading = false;
        })
        .catch(({ response }) => {
          this.is_loading = false;
          let error = "There were some errors in retrieving the DVI";
          const toast = new Toast(error);
          toast.fire();
          toast.fail(error);
          toast.close();
        });
    },
    triggerFetchUpdatedEntity: debounce(function(id) {
      this.fetchUpdatedEntity(id);
    }, "700ms"),
    fetchUpdatedEntity(id) {
      const vm = this;
      const toast = new Toast(`Updating DVI ...`);
      toast.fire();

      axios({
        method: "get",
        url: `${window.location.origin}/api/business/dvi/render/${id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.form.status = data.status;
          this.form.issues_count = data.issues_count;
          toast.success(`DVI updated.`);
          toast.close();
        })
        .catch(({ response }) => {
          toast.fail(`Error in updating DVI.`);
          toast.close();
        });
    },
    triggerPartialUpdateForEntity: debounce(function(column) {
      if (this.disableModification) {
        return;
      }

      this.partialUpdateEntity(column);
    }, "700ms"),
    partialUpdateEntity(column, value = null) {
      const vm = this;
      let formData = new FormData();
      formData.append("digital_vehicle_inspection_id", this.$route.params.id);
      formData.append("column", column);
      if (value) {
        formData.append("value", value);
      } else {
        formData.append("value", this.form[column]);
      }

      const toast = new Toast(`Updating DVI ...`);
      toast.fire();

      axios({
        method: "post",
        url: `${window.location.origin}/api/business/dvi/partial/update`,
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
        .then(({ data }) => {
          toast.success(data.success);
          toast.close();

          if (value) {
            this.getEntity(vm.$route.params.id);
          }
        })
        .catch((error) => {
          let error_message = "There were errors in saving DVI.";
          let responseData =
            error && error.response && error.response.data
              ? error.response.data
              : {};
          let { items: items_errors, ...errors } = responseData;

          vm.errors = errors;

          if (items_errors) {
            vm.items_errors = items_errors;
          }

          if (errors && errors.hasOwnProperty("status")) {
            error_message = errors.status;
          }

          toast.fail(error_message);
          toast.close();
        });
    },
    fetchUpdatedItem(item_index, item_id) {
      const vm = this;
      this.disable_update = true;

      axios({
        method: "get",
        url: `${window.location.origin}/api/business/dvi/${this.$route.params.id}/item/show/${item_id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          if (this.items.hasOwnProperty(item_index)) {
            for (const key in this.items[item_index]) {
              if (
                this.items[item_index].hasOwnProperty(key) &&
                data.hasOwnProperty(key)
              ) {
                this.items[item_index][key] = data[key];
              }
            }
          }

          this.disable_update = false;
        })
        .catch(({ response }) => {
          vm.disable_update = false;
        });
    },
    updateItem(item_index, item) {
      if (this.disableModification) {
        return;
      }

      const vm = this;
      let formData = new FormData();
      for (const [key, value] of Object.entries(item)) {
        if (["comment", "status", "reason"].includes(key)) {
          formData.append(key, value);
        }
      }

      let request_url = `${window.location.origin}/api/business/dvi/${this.$route.params.id}/item/update/${item.id}`;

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
          vm.items_errors[item_index] = {};
          vm.triggerFetchUpdatedEntity(vm.$route.params.id);
        })
        .catch(function(error) {
          let current_error =
            error && error.response && error.response.data
              ? error.response.data
              : {};
          vm.items_errors[item_index] = current_error;
          vm.triggerFetchUpdatedEntity(vm.$route.params.id);
        });
    },
    onFileChanged(item_index, item_id, event) {
      let files = event.target.files;
      this.onUpload(item_index, item_id, files);
    },
    async onUpload(item_index, item_id, files) {
      if (this.disableModification) {
        return;
      }
      const vm = this;
      this.disable_update = true;
      let promises = [];

      let message = "Uploading files ...";
      const toast = new Toast(message);
      toast.fire();

      for (let file of files) {
        let formData = new FormData();
        formData.append("file", file, file.name);
        let instance = axios({
          method: "post",
          url: `${window.location.origin}/api/business/dvi/${this.$route.params.id}/item/${item_id}/attachments/create`,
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
            vm.fetchUpdatedItem(item_index, item_id);
            vm.disable_update = false;
          })
          .catch((error) => {
            vm.disable_update = false;
          });

        promises.push(instance);
      }

      axios.all(promises).then((requests) => {
        requests.forEach((request) => {
          console.log(request);
        });

        let success_message = "Files have been uploaded.";
        toast.success(success_message);
        toast.close();
      });
    },
    async warningForAttachmentDeletion(item_index, item_id, attachment_id) {
      const vm = this;
      await this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Cancel",
        confirmButtonText: "Confirm",
        toast: false,
        position: "center",
        text: `Please confirm if you would like to delete the attachment.`,
      }).then((result) => {
        console.log(result);
        if (result.isDismissed) {
        } else if (result.isConfirmed) {
          vm.deleteAnAttachment(item_index, item_id, attachment_id);
        }
      });
    },
    deleteAnAttachment(item_index, item_id, attachment_id) {
      const vm = this;
      this.disable_update = true;
      const toast = new Toast(`Deleting an attachment ...`);
      toast.fire();

      axios({
        method: "get",
        url: `${window.location.origin}/api/business/dvi/${this.$route.params.id}/item/${item_id}/attachments/delete/${attachment_id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          toast.success(`Attachment has been deleted.`);
          toast.close();

          vm.fetchUpdatedItem(item_index, item_id);
        })
        .catch(({ response }) => {
          toast.fail(`There were errors in deletion of the attachment`);
          toast.close();

          this.disable_update = false;
        });
    },
    downloadPDF() {
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/dvi/pdf/dvi-complete/generate/${this.$route.params.id}`,
        responseType: "blob",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then((response) => {
          const disposition = response.headers["content-disposition"];

          let fileName = "DVI.pdf";

          if (disposition) {
            const match = disposition.match(/filename="?([^"]+)"?/);
            if (match && match[1]) {
              fileName = match[1];
            }
          }

          const blob = new Blob([response.data], {
            type: response.headers["content-type"] || "application/pdf",
          });

          const url = window.URL.createObjectURL(blob);
          window.open(url);
        })
        .catch(() => {
          console.log("There were some errors in retrieving the DVI");
        });
    },
  },
  async mounted() {
    // the list highlights this row when the user comes back to it
    if (this.$route.params.id) {
      try {
        sessionStorage.setItem("zd_dvi_last_viewed", String(this.$route.params.id));
      } catch (e) {}
    }
    const vm = this;
    if (this.updateView) {
      this.getEntity(this.$route.params.id);
      this.getAllUsers();
    }
  },
};
</script>

<style lang="scss">
/* DVI detail: page, cards and fields and pills come from .vd-root (VendorAdd.vue) */
.dvd-root {
  .dvd-status { margin-left: auto; }
  .dvd-top { margin: 0 -6px; > [class*="col-"] { padding: 0 6px; display: flex; } .vd-card { flex: 1 1 auto; min-width: 0; } }
  .dvd-value { display: flex; align-items: center; gap: 6px; min-height: 38px; font-size: 14.63px; font-weight: 500; color: #1f2937; overflow-wrap: anywhere; }
  .dvd-link { padding: 0; border: 0; background: transparent; color: var(--vd-primary); font-size: 17px; line-height: 1; cursor: pointer; }
  .dvd-loading { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 60px 0; color: #64748b; font-weight: 500; i { font-size: 22px; color: var(--vd-primary); } }

  .dvd-items { padding: 0; overflow: hidden; }
  .dvd-section { padding: 11px 18px; background: #eff6ff; border-bottom: 1px solid #dbeafe; font-size: 14.13px; font-weight: 600; color: #1f2937; }
  .dvd-row { border-bottom: 1px solid #f1f5f9; &:hover { background: #f8fafc; } &.is-invalid { box-shadow: inset 0 0 0 1px #ef4444; } & + .dvd-section { border-top: 1px solid #dbeafe; } }
  .dvd-line { display: flex; align-items: center; gap: 14px; padding: 9px 18px; }
  .dvd-num { flex: 0 0 26px; color: #8a94a6; font-size: 13.62px; }
  .dvd-name { flex: 1 1 32%; min-width: 0; color: #1f2937; font-size: 14.13px;
    small { display: block; margin-top: 2px; font-size: 12.5px; color: #8a94a6; white-space: pre-line; } }
  .dvd-comment { flex: 1 1 28%; min-width: 0; }
  .dvd-row textarea.form-control { min-height: 38px; padding: 8px 12px; line-height: 1.4; background: #fff; }
  .dvd-actions { flex: 0 0 238px; display: flex; justify-content: flex-end; gap: 6px; }
  .dvd-btn { display: inline-flex; align-items: center; gap: 4px; height: 34px; padding: 0 12px; border: 1px solid var(--vd-border); border-radius: 8px; background: #fff; color: #475569; font-size: 13.13px; font-weight: 500; cursor: pointer;
    i { font-size: 16px; line-height: 1; }
    &:hover:not(:disabled) { background: #f1f5f9; }
    &:disabled { cursor: not-allowed; }
    &:disabled:not(.active) { opacity: .55; }
    &--pass.active { background: #e3f6e8; border-color: #a8dfb8; color: #1e8a43; }
    &--fail.active { background: #fde6e6; border-color: #f3b4b4; color: #c23434; }
    &--na.active { background: #e2e8f0; border-color: #cbd5e1; color: #1f2937; } }
  .dvd-upload { flex: 0 0 34px; height: 34px; margin: 0; display: inline-flex; align-items: center; justify-content: center; border: 1px solid var(--vd-border); border-radius: 8px; background: #fff; color: #475569; font-size: 17px; cursor: pointer; &:hover { background: #f1f5f9; color: #1f2937; } }
  .dvd-extra { margin: 0 18px 12px 58px; padding: 12px 14px; background: #f8fafc; border: 1px solid var(--vd-border); border-radius: 10px; .form-group:last-child { margin-bottom: 0; } }
  .dvd-thumbs { display: flex; flex-wrap: wrap; gap: 10px; }
  .dvd-thumb { position: relative; width: 96px; height: 72px; border: 1px solid var(--vd-border); border-radius: 8px; overflow: hidden; background: #fff;
    img { width: 100%; height: 100%; object-fit: cover; display: block; }
    button { position: absolute; top: 4px; right: 4px; width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 6px; background: rgba(255, 255, 255, .92); color: #c23434; font-size: 14px; cursor: pointer; } }

  @media (max-width: 991.98px) {
    .dvd-line { flex-wrap: wrap; }
    .dvd-name { flex: 1 1 calc(100% - 40px); }
    .dvd-comment { flex: 1 1 100%; &:empty { display: none; } }
    .dvd-actions { flex: 1 1 auto; justify-content: flex-start; }
    .dvd-extra { margin-left: 18px; }
  }
}
</style>
