<template>
  <div
    class="tab-pane"
    id="attachments-block-list"
    aria-labelledby="information-tab"
    role="tabpanel"
  >
    <!-- Attachments  form layout section start -->
    <section id="attachments" class="at-page">
      <div class="at-layout">
        <!-- ===== Left: attachments list ===== -->
        <div class="at-card at-main">
          <div class="at-head">
            <span class="at-head-icon">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
            </span>
            <div>
              <h4 class="at-title">Attachments</h4>
              <p class="at-sub">Manage vehicle documents, reports and other files.</p>
            </div>
          </div>

          <div class="at-list">
            <div class="at-item" v-for="row in rows" :key="row.key">
              <div class="at-row">
                <div class="at-name">
                  <span class="at-ico" :class="{ 'at-ico--carfax': row.icon === 'carfax' }">
                    <template v-if="row.icon === 'carfax'">C</template>
                    <svg v-else viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <!-- wrench -->
                      <path v-if="row.icon === 'wrench'" d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
                      <!-- document with lines -->
                      <template v-else-if="row.icon === 'doc'">
                        <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/>
                        <path d="M14 2v5h5"/>
                        <path d="M9 13h6M9 17h6M9 9h2"/>
                      </template>
                      <!-- video: rounded square with play triangle -->
                      <template v-else-if="row.icon === 'video'">
                        <rect x="3" y="4" width="18" height="16" rx="3"/>
                        <path d="M10 9.2v5.6l4.6-2.8z"/>
                      </template>
                      <!-- paperclip -->
                      <path v-else d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
                    </svg>
                  </span>
                  <span class="at-label">{{ row.label }}</span>
                </div>

                <div class="at-status">
                  <template v-if="$data[row.url]">
                    <i class="bx bx-check-circle at-ok"></i>
                    <a :href="$data[row.url]" target="_blank" rel="noopener noreferrer" class="at-file" :title="$data[row.url]">{{ fileName($data[row.url]) }}</a>
                  </template>
                  <template v-else>
                    <span class="at-nofile">No file added</span>
                  </template>
                </div>

                <div class="at-btns">
                  <button type="button" class="at-btn at-btn--ghost" @click="toggleUrl(row.key, row)">
                    <i class="bx bx-link"></i> Add URL
                  </button>
                  <button type="button" class="at-btn at-btn--primary" @click="browse(row.key)">
                    <i class="bx bx-upload"></i> Upload
                  </button>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    class="at-hidden"
                    :ref="'file_' + row.key"
                    @change="onPick($event, row)"
                  />
                </div>

                <div class="at-tools">
                  <!-- View (eye): only for an uploaded PDF, not for a pasted link -->
                  <a v-if="$data[row.url] && isPdf($data[row.url])" :href="$data[row.url]" target="_blank" rel="noopener noreferrer" class="at-icon-btn" title="View"><i class="bx bx-show"></i></a>
                  <div class="at-menu-wrap">
                    <button type="button" class="at-icon-btn" title="More" @click.stop="toggleMenu(row.key)">
                      <i class="bx bx-dots-vertical-rounded"></i>
                    </button>
                    <div class="at-menu" v-if="menuOpen === row.key">
                      <a v-if="$data[row.url] && isPdf($data[row.url])" :href="$data[row.url]" download target="_blank" rel="noopener noreferrer" class="at-menu-item at-menu-item--neutral" @click="menuOpen = null">
                        <i class="bx bx-download"></i> Download
                      </a>
                      <button type="button" class="at-menu-item" :disabled="!$data[row.url]" @click="menuOpen = null; deleteFile(row.header, row.url)">
                        <i class="bx bx-trash-alt"></i> Delete file
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Add URL: opens under the row -->
              <div class="at-urlrow" v-if="urlOpen === row.key">
                <input
                  type="text"
                  class="at-urlinput"
                  v-model="$data[row.input]"
                  :placeholder="row.label + ' URL'"
                  @keyup.enter="saveRowUrl(row)"
                />
                <button type="button" class="at-btn at-btn--primary" @click="saveRowUrl(row)"><i class="bx bxs-save"></i> Save</button>
                <button type="button" class="at-btn at-btn--ghost" @click="urlOpen = null">Cancel</button>
              </div>
            </div>
          </div>
        </div>

        <!-- ===== Right: Carfax integration ===== -->
        <div class="at-card at-side">
          <div class="at-side-head">
            <span class="at-ico at-ico--carfax">C</span>
            <h4>Carfax Integration</h4>
          </div>
          <div class="at-conn" :class="{ 'at-conn--off': carfaxAvailable === false }">
            <i class="bx" :class="carfaxAvailable === false ? 'bx-x-circle' : 'bx-check-circle'"></i>
            <span v-if="carfaxAvailable === null">Checking connection...</span>
            <span v-else-if="carfaxAvailable">Connected with Carfax Canada</span>
            <span v-else>Not connected with Carfax Canada</span>
          </div>
          <ul class="at-points">
            <li><i class="bx bxs-check-circle"></i> View Carfax reports in Zop</li>
            <li><i class="bx bxs-check-circle"></i> Auto-attach to vehicle</li>
            <li><i class="bx bxs-check-circle"></i> Keep reports up to date</li>
          </ul>
          <a class="at-request" role="button" data-toggle="modal" data-target="#carfaxRequestModal">
            <i class="bx bx-link-external"></i> Request Integration
          </a>
          <p v-if="carfaxAvailable === false" class="at-goodnews">
            👋 Good news! Zop has partnered with Carfax Canada, allowing you to purchase and showcase Carfax reports directly from Zop in just a few clicks. Click Request Integration to get started.
          </p>
        </div>
      </div>

      <div class="at-carfax">
        <carfax-order
          :app_metadata="app_metadata"
          :stock_no="stock_no"
          :vin="vin"
        ></carfax-order>
      </div>
    </section>
    <!-- // Attachments  form layout section end -->
  </div>
</template>
<script>
import Toast from "../../library/Toast";
import CarfaxOrder from "../WebComponents/CarfaxOrder.vue";
import stickyCards from "../../mixins/stickyCards";
export default {
  mixins: [stickyCards],
  props: {
    vin: {
      type: String,
      required: false,
      default: "",
    },
    stock_no: {
      type: String,
      required: false,
      default: "",
    },
    app_metadata: { required: true },
  },
  components: { CarfaxOrder },
  name: "InventoryManageAttachment",
  data() {
    return {
      urlOpen: null,
      menuOpen: null,
      carfaxAvailable: null,
      vehicleHistoryReport: null,
      vehicleHistoryReportInput: null,
      vehicleHistoryReportFile: "0",
      vehicleHistoryReportUrl: null,

      vehicleRepairReport: null,
      vehicleRepairReportInput: null,
      vehicleRepairReportFile: "0",
      vehicleRepairReportUrl: null,

      windowSticker: null,
      windowStickerFile: "0",
      windowStickerInput: null,
      windowStickerUrl: null,

      otherReport: null,
      otherReportFile: "0",
      otherReportInput: null,
      otherReportUrl: null,

      Video: null,
      VideoFile: "0",
      VideoInput: null,
      VideoUrl: null,
    };
  },
  computed: {
    // one entry per attachment row: ties the row to the existing data fields and API headers
    rows() {
      return [
        { key: "history", label: "Vehicle History Report", icon: "carfax", data: "vehicleHistoryReport", header: "Vehicle History Report", input: "vehicleHistoryReportInput", url: "vehicleHistoryReportUrl" },
        { key: "repair", label: "Vehicle Repair Report", icon: "wrench", data: "vehicleRepairReport", header: "Vehicle Repair Report", input: "vehicleRepairReportInput", url: "vehicleRepairReportUrl" },
        { key: "sticker", label: "Window Sticker", icon: "doc", data: "windowSticker", header: "Window Sticker", input: "windowStickerInput", url: "windowStickerUrl" },
        { key: "video", label: "Video", icon: "video", data: "Video", header: "Video Url", input: "VideoInput", url: "VideoUrl" },
        { key: "other", label: "Other", icon: "clip", data: "otherReport", header: "Other Report", input: "otherReportInput", url: "otherReportUrl" },
      ];
    },
  },
  methods: {
    fileName(url) {
      try {
        const clean = String(url).split("?")[0].split("#")[0];
        return decodeURIComponent(clean.substring(clean.lastIndexOf("/") + 1)) || url;
      } catch (e) {
        return url;
      }
    },
    /** true when the saved address points to a PDF file (an uploaded PDF), false for a pasted web link */
    isPdf(url) {
      return /\.pdf($|[?#])/i.test(String(url || ""));
    },
    toggleUrl(key, row) {
      const opening = this.urlOpen !== key;
      this.urlOpen = opening ? key : null;
      // when a web link is already saved, show it in the field so it can be edited (an uploaded PDF is not prefilled)
      if (opening && row) {
        const saved = this.$data[row.url];
        this.$data[row.input] = saved && !this.isPdf(saved) ? saved : "";
      }
    },
    toggleMenu(key) {
      this.menuOpen = this.menuOpen === key ? null : key;
    },
    browse(key) {
      const el = this.$refs["file_" + key];
      const input = Array.isArray(el) ? el[0] : el;
      if (input) input.click();
    },
    async onPick(event, row) {
      if (!event.target.files || !event.target.files.length) return;
      await this.saveFile(event, row.data, row.header, row.url);
      event.target.value = "";
    },
    async saveRowUrl(row) {
      if (!String(this.$data[row.input] || "").trim()) return;
      await this.saveUrl(row.input, row.header, row.url);
      this.urlOpen = null;
    },
    closeMenu() {
      this.menuOpen = null;
    },
    getCarfaxStatus() {
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/carfax/reports/available`,
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
      })
        .then(({ data }) => {
          this.carfaxAvailable = !!data.is_available;
        })
        .catch(() => {
          this.carfaxAvailable = false;
        });
    },
    async saveFile(event, data, header, file_url) {
      const vm = this;
      let formData = new FormData();
      this.$data[data] = event.target.files[0];
      formData.append("file", this.$data[data], this.$data[data].name);
      formData.append("header", header);

      let message = "Uploading File ...";
      const toast = new Toast(message);
      toast.fire();

      if (this.$route.params.id && this.$route.name == "inventory-update") {
        await axios({
          method: "post",
          data: formData,
          url:
            window.location.origin +
            "/api/business/inventory/file/upload/" +
            this.$route.params.id,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
            "Content-Type": "multipart/form-data",
          },
        })
          .then(({ data }) => {
            vm.$data[file_url] = this.$helpers.parseAbsoluteOrRelativeUrl(
              window.global.cdn,
              data.file_url
            );
            let success_message = "Finished Uploading File.";

            toast.success(success_message);
            toast.close();
          })
          .catch((error) => {
            let returnObj = error.response.data;
            for (const key in returnObj) {
              if (returnObj.hasOwnProperty(key)) {
                const element = returnObj[key];

                let error_message = element + ` Only PDF file can be uploaded.`;
                toast.fail(error_message);
              }
            }

            toast.close();
          });
      }

      await this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "inventory",
        "attachment",
        "save"
      );
    },
    async saveUrl(input, header, file_url) {
      let formData = new FormData();
      formData.append("file_url", this.$data[input]);
      formData.append("header", header);
      const vm = this;

      let message = "Saving File Url";
      const toast = new Toast(message);
      toast.fire();
      if (this.$route.params.id && this.$route.name == "inventory-update") {
        await axios({
          method: "post",
          data: formData,
          url:
            window.location.origin +
            "/api/business/inventory/file/upload/" +
            this.$route.params.id,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
            "Content-Type": "multipart/form-data",
          },
        })
          .then(({ data }) => {
            vm.$data[file_url] = data.file_url;
            let success_message = "Finished Saving Url.";

            toast.success(success_message);
            toast.close();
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
      }

      await this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "inventory",
        "attachment",
        "save"
      );
    },
    async deleteFile(header, input) {
      let vm = this;
      let formData = new FormData();
      formData.append("header", header);

      let message = "Deleting File";
      const toast = new Toast(message);
      toast.fire();

      if (this.$route.params.id && this.$route.name == "inventory-update") {
        await axios({
          method: "post",
          url:
            window.location.origin +
            "/api/business/inventory/file/delete/" +
            this.$route.params.id,
          data: formData,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        })
          .then(({ data }) => {
            let success_message = "Attachment deleted successfully.";
            toast.success(success_message);
            toast.close();

            this[input] = null;
            this.retriveAllFiles();
          })
          .catch((error) => {
            let error_message =
              "There were some errors in deleting the attachment.";

            toast.fail(error_message);
            toast.close();
          });
      }

      await this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "inventory",
        "attachment",
        "delete"
      );
    },
    retriveAllFiles() {
      const vm = this;
      if (this.$route.params.id && this.$route.name == "inventory-update") {
        axios({
          method: "get",
          url:
            window.location.origin +
            "/api/business/inventory/file/" +
            this.$route.params.id,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        }).then(({ data }) => {
          data.files.forEach((element) => {
            if (element.header == "Vehicle History Report") {
              vm.$data.vehicleHistoryReportUrl =
                this.$helpers.parseAbsoluteOrRelativeUrl(
                  window.global.cdn,
                  element.file_url
                );
            } else if (element.header == "Vehicle Repair Report") {
              vm.$data.vehicleRepairReportUrl =
                this.$helpers.parseAbsoluteOrRelativeUrl(
                  window.global.cdn,
                  element.file_url
                );
            } else if (element.header == "Window Sticker") {
              vm.$data.windowStickerUrl =
                this.$helpers.parseAbsoluteOrRelativeUrl(
                  window.global.cdn,
                  element.file_url
                );
            } else if (element.header == "Other Report") {
              vm.$data.otherReportUrl =
                this.$helpers.parseAbsoluteOrRelativeUrl(
                  window.global.cdn,
                  element.file_url
                );
            } else if (element.header == "Video Url") {
              vm.$data.VideoUrl = this.$helpers.parseAbsoluteOrRelativeUrl(
                window.global.cdn,
                element.file_url
              );
            }
          });
        });
      }
    },
  },
  created() {
    this.retriveAllFiles();
    this.getCarfaxStatus();
    document.addEventListener("click", this.closeMenu);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.closeMenu);
  },
  mounted() {
    const vm = this;
    // Attachments list | Carfax: see mixins/stickyCards.js
    this.$nextTick(() => this.setupStickyCards(".at-layout", ".at-main, .at-side"));
    Event.listen("vehicle_history_report_update", (data) => {
      vm.vehicleHistoryReportInput = data;
      vm.saveUrl(
        "vehicleHistoryReportInput",
        "Vehicle History Report",
        "vehicleHistoryReportUrl"
      );
    });
  },
};
</script>
<style lang="scss">
/* ==========================================================================
   Inventory — Attachments tab. Scoped to #attachments-block-list.
   ========================================================================== */
#attachments-block-list {
  font-family: var(--zd-font-family);
  font-size: 14.13px;
  color: #0f172a;

  .at-page { padding: 8px 20px 14px; }
  .at-layout { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 14px; align-items: start; margin-bottom: 10px; }
  /* The shorter card stays in view while the taller one scrolls (--zd-sticky-top: mixins/stickyCards.js) */
  .at-main, .at-side { position: sticky; top: var(--zd-sticky-top, 8px); z-index: 2; }
  .at-side { z-index: 3; }
  .at-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; box-shadow: 0 1px 3px rgba(15, 23, 42, .05); }

  .at-head { display: flex; align-items: center; gap: 14px; padding: 16px 20px; border-bottom: 1px solid #eef2f6; }
  .at-head-icon { color: #2563eb; display: inline-flex; width: 34px; justify-content: center; }
  .at-title { margin: 0; font-size: 19px; font-weight: 700; color: #0f172a; }
  .at-sub { margin: 1px 0 0; font-size: 13.12px; color: #64748b; }

  .at-list { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
  .at-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); }
  .at-row { display: grid; grid-template-columns: minmax(200px, 1.1fr) minmax(0, 1.2fr) auto auto; align-items: center; gap: 14px; padding: 10px 14px; min-height: 64px; }

  .at-name { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .at-ico { flex: 0 0 auto; width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; font-size: 26px; color: #334155;
    &--carfax { background: #0b0f1a; color: #fff; border-radius: 8px; font-size: 18px; font-weight: 800; } }
  .at-label { font-weight: 700; font-size: 14.13px; }

  .at-status { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .at-ok { color: #16a34a; font-size: 20px; flex: 0 0 auto; }
  .at-none { color: #94a3b8; font-size: 18px; flex: 0 0 auto; }
  .at-file { color: #1d4ed8; font-weight: 600; text-decoration: underline; text-underline-offset: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; &:hover { color: #1e40af; } }
  .at-nofile { color: #64748b; }

  .at-btns { display: flex; gap: 10px; }
  .at-hidden { display: none; }
  .at-btn { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 16px; border-radius: 8px; font-size: 13.12px; font-weight: 600; cursor: pointer; border: 1px solid transparent; white-space: nowrap;
    i { font-size: 16px; }
    &--ghost { background: #fff; border-color: #dbe3ec; color: #1d4ed8; &:hover { background: #f1f5f9; } }
    &--primary { background: #2563eb; color: #fff; &:hover { background: #1d4ed8; } } }

  .at-tools { display: flex; align-items: center; gap: 4px; padding-left: 12px; border-left: 1px solid #e2e8f0; min-width: 76px; justify-content: flex-end; }
  .at-icon-btn { width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; border: 0; background: transparent; border-radius: 8px; font-size: 22px; color: #1e293b; cursor: pointer; text-decoration: none;
    &:hover { background: #e8eef7; color: #0f172a; } }
  .at-menu-wrap { position: relative; }
  .at-menu { position: absolute; right: 0; top: 38px; z-index: 20; min-width: 150px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; box-shadow: 0 8px 24px rgba(15, 23, 42, .14); padding: 4px; }
  .at-menu-item { width: 100%; display: flex; align-items: center; gap: 8px; border: 0; background: transparent; padding: 8px 10px; border-radius: 8px; font-size: 13.12px; color: #b91c1c; cursor: pointer; text-align: left;
    &:hover:not(:disabled) { background: #fef2f2; } &:disabled { color: #94a3b8; cursor: not-allowed; } }
  .at-menu-item--neutral { color: #334155; text-decoration: none; &:hover { background: #f1f5f9; color: #0f172a; text-decoration: none; } }

  .at-urlrow { display: flex; gap: 10px; align-items: center; padding: 0 14px 12px; }
  .at-urlinput { flex: 1; height: 36px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0 12px; font-size: 13.5px; background: #fff;
    &:focus { outline: 0; border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, .12); } }

  /* Carfax side card */
  .at-side { padding: 18px; }
  .at-side-head { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; h4 { margin: 0; font-size: 17px; font-weight: 700; color: #0f172a; } }
  .at-goodnews { margin: 12px 0 0; padding: 10px 12px; border-radius: 8px; background: #ecfdf3; border: 1px solid #bbf7d0; color: #166534; font-size: 13.12px; line-height: 1.5; }
  .at-conn { display: flex; align-items: center; gap: 8px; background: #dcfce7; color: #166534; border-radius: 8px; padding: 9px 12px; font-weight: 600; font-size: 13.12px;
    i { font-size: 20px; color: #16a34a; }
    &--off { background: #f1f5f9; color: #475569; i { color: #94a3b8; } } }
  .at-points { list-style: none; margin: 16px 2px 18px; padding: 0; display: flex; flex-direction: column; gap: 12px;
    li { display: flex; align-items: center; gap: 10px; font-size: 13.5px; } i { color: #16a34a; font-size: 20px; } }
  .at-request { display: flex; align-items: center; justify-content: center; gap: 8px; height: 40px; border: 1px solid #93c5fd; border-radius: 8px; color: #1d4ed8; font-weight: 600; background: #fff; cursor: pointer; text-decoration: none;
    &:hover { background: #eff6ff; color: #1d4ed8; } }

  /* Carfax order card (history table) under the two columns */
  .at-carfax {
    .card { margin-top: 0 !important; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
    .card-header { padding: 10px 18px !important; margin-bottom: 0; }
    .card-title { margin: 0; font-size: 17.16px; font-weight: 600; }
    .alert { margin: 10px 18px; padding: 8px 12px; font-size: 14.13px; line-height: 1.4; }
    .card-body { padding: 0 18px 10px !important; }
  }

  /* Cards are one below the other here: normal scroll */
  @media (max-width: 1199px) { .at-layout { grid-template-columns: 1fr; } .at-main, .at-side { position: static; } }
  @media (max-width: 991px) { .at-row { grid-template-columns: 1fr; gap: 10px; } .at-tools { border-left: 0; padding-left: 0; justify-content: flex-start; } }
}
</style>
