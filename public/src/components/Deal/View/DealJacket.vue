<template>
  <div
      class="tab-pane"
      id="deal-jacket-panel"
      aria-labelledby="Deal Jacket"
      role="tabpanel"
  >
    <!-- Deal Jacket Main Section : START -->
    <section id="deal-jacket-section-main" class="dj-page">
      <!-- summary: progress and filter -->
      <div class="dj-stick"><div class="dj-card dj-top">
        <div class="dj-top-row">
          <div>
            <h4>Deal Jacket <span class="dj-beta" title="Deal Jacket is currently in beta. Features and functionality may change in future releases.">Beta</span></h4>
            <p v-if="template_loading">Loading documents...</p>
            <p v-else>{{ addedCount }} of {{ organizerDocuments.length }} documents added<template v-if="missingRequiredCount"> · <b>{{ missingRequiredCount }} required missing</b></template></p>
          </div>
          <div class="dj-filter" role="group" aria-label="Show">
            <button type="button" :class="{ on: filter === 'all' }" @click="filter = 'all'">All <span>{{ organizerDocuments.length }}</span></button>
            <button type="button" :class="{ on: filter === 'missing' }" @click="filter = 'missing'">Missing <span>{{ organizerDocuments.length - addedCount }}</span></button>
            <button type="button" :class="{ on: filter === 'added' }" @click="filter = 'added'">Added <span>{{ addedCount }}</span></button>
          </div>
        </div>
        <div class="dj-track" role="progressbar" aria-label="Documents added" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="addedPct"><span :style="{ width: addedPct + '%' }"></span></div>
      </div></div>
      <p class="dj-note"><i class="bx bx-lock-alt"></i> All documents saved in the Deal Jacket are securely encrypted in storage. Links generated for viewing documents are temporary and will expire after 15 minutes. Deal Jacket is currently in beta. Features and functionality may change in future releases.</p>

      <!-- Deal Jacket Un Categorized Documents : START -->
      <div class="dj-card">
        <div class="dj-head">
          <h4>Uncategorized Documents <span v-if="getUncategorizedDocumentsCount" class="dj-count">{{ getUncategorizedDocumentsCount }}</span></h4>
          <div>
            <input
              type="file"
              class="d-none"
              @change="fileChosen($event, 'UNCATEGORIZED_DOCUMENTS', `uncategorized_document_${getUncategorizedDocumentsCount}`)"
            />
            <button type="button" class="zd-btn zd-btn--primary" :disabled="!is_loaded" title="Upload Document" @click="openFilePicker">
              <i class="bx bx-upload"></i> Upload
            </button>
          </div>
        </div>
        <ul v-if="getUncategorizedDocuments.length" class="dj-list">
          <li v-for="document in getUncategorizedDocuments" :key="`UNCATEGORIZED_DOCUMENTS_${document.id}`" class="dj-row">
            <span class="dj-ico is-added"><i class="bx" :class="fileIcon(document.file_extension)"></i></span>
            <div class="dj-main">
              <strong>{{ document.source }}</strong>
              <div v-if="document.tagging && document.tagging.length" class="dj-tags">
                <span v-for="(tag, tag_index) in document.tagging" :key="`tag_${tag_index}`">{{ tag.label }} <b>p. {{ tag.pages.join(", ") }}</b></span>
              </div>
            </div>
            <span class="dj-pill" :class="document.has_tagging == '1' ? 'is-green' : 'is-gray'">{{ document.has_tagging == "1" ? "Tagged" : "Not Tagged" }}</span>
            <div class="dj-actions">
              <button v-if="document.file_extension === 'pdf'" type="button" class="dj-btn" :disabled="!is_loaded" title="Tag Document" @click.prevent="startTagging(document.id)">
                <i class="bx bx-purchase-tag"></i> Tag
              </button>
              <button type="button" class="dj-btn" title="View Document" @click.prevent="getDocumentWithUnEncryptedURL(document.id)">
                <i class="bx bx-show"></i> View
              </button>
              <button type="button" class="dj-btn dj-btn--del" :disabled="!is_loaded" title="Delete Document" :aria-label="`Delete ${document.source}`" @click.prevent="confirmDeleteAction(document.id, document.source)">
                <i class="bx bx-trash"></i>
              </button>
            </div>
          </li>
        </ul>
        <p v-else-if="documents_loading" class="dj-none">Loading documents...</p>
        <p v-else-if="documents_failed" class="dj-none" role="alert">Could not load the documents. <a href="#" @click.prevent="getDealJacketDocuments">Try again</a></p>
        <p v-else class="dj-none">No uncategorized documents yet. Upload a file here, and tag its pages if it is a PDF.</p>
      </div>
      <!-- Deal Jacket Un Categorized Documents : END -->

      <!-- Deal Jacket Organizer : START -->
      <inventory-tab-empty
        v-if="template_loading || template_failed || !getCurrentDealJacketTemplateBasedDocuments.length"
        :loading="template_loading"
        :failed="template_failed"
        icon="bx-folder"
        title="No document list yet"
        text="The documents needed for this deal will show here."
        @retry="loadTemplate"
      />
      <!-- two columns of cards, one on small screens -->
      <div v-else class="dj-cols">
        <div v-for="(column, column_index) in sectionColumns" :key="'dj_col_' + column_index" class="dj-col">
          <div v-for="section in column" :key="`deal_jacket_organizer_template_section_${section.section_type}`" class="dj-card">
            <div class="dj-head">
              <h4>{{ sectionTitle(section.title) }}</h4>
              <span class="dj-count" :class="{ 'is-done': section.documents.length && addedIn(section) === section.documents.length }">{{ addedIn(section) }} of {{ section.documents.length }}</span>
            </div>
            <ul class="dj-list">
              <template v-for="(document, document_index) in section.documents" :key="`document_${section.section_type}_${document_index}`">
                <li v-if="showDocument(document)" class="dj-row">
                  <span class="dj-ico" :class="{ 'is-added': document.url }"><i class="bx" :class="document.url ? 'bx-check' : 'bx-file-blank'"></i></span>
                  <div class="dj-main">
                    <strong>{{ document.label }}</strong>
                    <small v-if="document.source" :title="document.source">{{ document.source }}</small>
                  </div>
                  <span class="dj-pill" :class="document.url ? 'is-gray' : requirementClass(document.requirement_type)">{{ sectionTitle(document.requirement_type) }}</span>
                  <div class="dj-actions">
                    <template v-if="document.url">
                      <button type="button" class="dj-btn" title="View Document" @click.prevent="getDocumentWithUnEncryptedURL(document.deal_jacket_document_id)">
                        <i class="bx bx-show"></i> View
                      </button>
                      <button type="button" class="dj-btn dj-btn--del" :disabled="!is_loaded" title="Delete Document" :aria-label="`Delete ${document.label}`" @click.prevent="confirmDeleteAction(document.deal_jacket_document_id, document.label)">
                        <i class="bx bx-trash"></i>
                      </button>
                    </template>
                    <template v-else>
                      <input type="file" class="d-none" @change="fileChosen($event, section.section_type, document.document_type)" />
                      <button type="button" class="dj-btn dj-btn--up" :disabled="!is_loaded" title="Upload Document" :aria-label="`Upload ${document.label}`" @click="openFilePicker">
                        <i class="bx bx-upload"></i> Upload
                      </button>
                    </template>
                  </div>
                </li>
              </template>
              <li v-if="!section.documents.some(showDocument)" class="dj-none">{{ emptySectionText }}</li>
            </ul>
          </div>
        </div>
      </div>
      <!-- Deal Jacket Organizer : END -->
    </section>
    <!-- Deal Jacket Main Section : END -->
    <document-tagger :available_document_types="getDocumentTypeListBasedOnTemplate"></document-tagger>
  </div>
</template>
<script>
import vSelect from "vue-select";
import Toast from "../../../library/Toast";
import DocumentTagger from "../../WebComponents/DocumentTagger.vue";
import InventoryTabEmpty from "../../Inventory/InventoryTabEmpty.vue";
import stickyCards from "../../../mixins/stickyCards";

export default {
  name: "DealJacket",
  mixins: [stickyCards], // the shorter column stays in view while the longer one scrolls
  props: {
    allUsers: {required: true},
    app_metadata: {required: true},
    time_zone: String,
  },
  data() {
    return {
      is_loaded: true,
      form: {
        deal_jacket_organizer_template: [
          {
            section_type: "GENERAL_DOCUMENTS",
            title: "GENERAL DOCUMENTS",
            documents: [],
          },
          {
            section_type: "RETAIL_CASH",
            title: "RETAIL DEAL - CASH",
            documents: [],
          },
          {
            section_type: "RETAIL_FINANCE",
            title: "RETAIL DEAL - FINANCE",
            documents: [],
          },
          {
            section_type: "WHOLESALE",
            title: "WHOLESALE DOCUMENTS",
            documents: [],
          },
          {
            section_type: "CO_APPLICANT",
            title: "CO-APPLICANT DOCUMENTS",
            documents: [],
          },
          {
            section_type: "TRADE_IN",
            title: "TRADE-IN DOCUMENTS",
            documents: [],
          },
          {
            section_type: "FEES",
            title: "FEE DOCUMENTS",
            documents: [],
          },
          {
            section_type: "WARRANTY",
            title: "WARRANTY DOCUMENTS",
            documents: [],
          },
          {
            section_type: "INSURANCE",
            title: "INSURANCE DOCUMENTS",
            documents: [],
          },
          {
            section_type: "PAYMENT",
            title: "PAYMENT DOCUMENTS",
            documents: [],
          },
          {
            section_type: "MISCELLANEOUS",
            title: "MISCELLANEOUS DOCUMENTS",
            documents: [],
          },
        ],
      },
      deal_jacket_documents: [],
      documents_loading: true,
      template_loading: true,
      template_failed: false,
      filter: "all", // all | missing | added
      documents_failed: false,
      errors: [],
    };
  },
  components: {
    DocumentTagger,
    InventoryTabEmpty,
    "v-select": vSelect,
  },
  computed: {
    tenantApp() {
      return this.application == "tenant";
    },
    mainApp() {
      return this.application == "main";
    },
    isAuthorized() {
      return this.$helpers.isAuthorized(this.app_metadata.role);
    },
    // every document of the list below, whatever its section
    organizerDocuments() {
      return this.getCurrentDealJacketTemplateBasedDocuments.flatMap((section) => section.documents);
    },
    addedCount() {
      return this.organizerDocuments.filter((document) => document.url).length;
    },
    addedPct() {
      return this.organizerDocuments.length ? Math.round((this.addedCount / this.organizerDocuments.length) * 100) : 0;
    },
    missingRequiredCount() {
      return this.organizerDocuments.filter((document) => !document.url && String(document.requirement_type).toUpperCase() === "REQUIRED").length;
    },
    // the sections in two columns, each next one goes under the shorter column
    sectionColumns() {
      const columns = [[], []];
      const size = [0, 0];
      this.getCurrentDealJacketTemplateBasedDocuments.forEach((section) => {
        const to = size[1] < size[0] ? 1 : 0;
        columns[to].push(section);
        size[to] += section.documents.length + 1;
      });
      return columns.filter((column) => column.length);
    },
    emptySectionText() {
      if (this.filter === "missing") return "Nothing missing in this section.";
      if (this.filter === "added") return "Nothing added yet in this section.";
      return "No documents are set up for this section.";
    },
    getUncategorizedDocumentsCount() {
      return (
          this.deal_jacket_documents.filter(
              (uploaded_document) =>
                  uploaded_document.section_type === "UNCATEGORIZED_DOCUMENTS",
          )?.length ?? 0
      );
    },
    getUncategorizedDocuments() {
      return this.deal_jacket_documents
          .filter(
              (uploaded_document) =>
                  uploaded_document.section_type === "UNCATEGORIZED_DOCUMENTS",
          )
          .map((uploaded_document) => ({
            ...uploaded_document,
            tagging: this.$helpers.isValidJsonString(uploaded_document.tagging) ? JSON.parse(uploaded_document.tagging).map((document) => (
                {
                  ...document,
                  label: this.getDocumentTypeListBasedOnTemplate.filter(available_document => available_document.document_type === document.document_type && available_document.section_type === document.section_type)?.[0]?.label || '',
                }
            )) : null,
            file_extension: uploaded_document.url
                .split(".")
                .pop()
                .toLowerCase(),
          }));
    },
    getDocumentTypeListBasedOnTemplate() {
      return this.getCurrentDealJacketTemplateBasedDocuments.flatMap(section => section.documents || []);
    },
    getCurrentDealJacketTemplateBasedDocuments() {
      let current_deal_jacket_organizer_template = this.form
          .deal_jacket_organizer_template;

      current_deal_jacket_organizer_template = current_deal_jacket_organizer_template.map(
          (section) => ({
            ...section,
            documents: section.documents.map((document) => ({
              ...document,
              source:
                  this.deal_jacket_documents.filter(
                      (uploaded_document) =>
                          uploaded_document.section_type === section.section_type &&
                          uploaded_document.type === document.document_type,
                  )?.[0]?.source ?? null,
              deal_jacket_document_id:
                  this.deal_jacket_documents.filter(
                      (uploaded_document) =>
                          uploaded_document.section_type === section.section_type &&
                          uploaded_document.type === document.document_type,
                  )?.[0]?.id ?? null,
              url:
                  this.deal_jacket_documents.filter(
                      (uploaded_document) =>
                          uploaded_document.section_type === section.section_type &&
                          uploaded_document.type === document.document_type,
                  )?.[0]?.url ?? null,
            })),
          }),
      );

      return current_deal_jacket_organizer_template;
    },
  },
  methods: {
    async getDealJacketTemplate() {
      try {
        let { data } = await axios({
          method: "get",
          url: `${window.location.origin}/api/business/deals/${this.$route.params.id}/deal-jacket/template`,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        });

        this.form["deal_jacket_organizer_template"] = data;
      } catch (error) {
        this.template_failed = true;
        console.log(error);
      }
    },
    async loadTemplate() {
      this.template_loading = true;
      this.template_failed = false;
      await this.getDealJacketTemplate();
      this.template_loading = false;
      await this.$nextTick();
      if (!this._stickyUpdate) this.setupStickyCards(".dj-cols", ".dj-col", { header: ".zd-deal-root > .app-content.fixed-height-block, .dj-stick", footer: ".custom-footer-fixed-action-bar", gap: 12 });
    },
    // the hidden file field sits next to its Upload button
    openFilePicker(event) {
      event.currentTarget.parentElement.querySelector("input[type=file]").click();
    },
    fileChosen(event, section_type, type) {
      this.addDealJacketDocument(event, section_type, type);
      event.target.value = ""; // the same file can be chosen again after a failed upload
    },
    addedIn(section) {
      return section.documents.filter((document) => document.url).length;
    },
    showDocument(document) {
      return this.filter === "all" || (this.filter === "added") === !!document.url;
    },
    // Only for the screen: "GENERAL DOCUMENTS" -> "General Documents"
    sectionTitle(text) {
      return String(text || "").toLowerCase().replace(/(^|[\s-])\w/g, (c) => c.toUpperCase());
    },
    fileIcon(extension) {
      if (extension === "pdf") return "bxs-file-pdf";
      return ["png", "jpg", "jpeg", "gif", "webp", "heic"].includes(extension) ? "bx-image" : "bx-file";
    },
    startTagging(document_id) {
      this.getDocumentWithUnEncryptedURL(document_id, true);
    },
    getDocumentWithUnEncryptedURL(document_id, tagging = false) {
      const toast = new Toast(`Generating Encrypted URL of Document...`);
      toast.fire();

      const vm = this;
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/deals/${this.$route.params.id}/deal-jacket/documents/show/${document_id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
          .then(({data}) => {
            if (tagging) {
              Event.fire("document_tagging_initialize", data);
            } else {
              if (data?.url) {
                window.open(data.url, "_blank");
              }
            }

            toast.success(`Encrypted URL has been generated successfully.`);
            toast.close();
          })
          .catch((response) => {
            let error = "We couldn't generate the Encrypted URL of Document";
            toast.fail(error);
            toast.close();
          });
    },
    addDealJacketDocument(
        event,
        section_type,
        type,
        has_tagging = false,
        tagging = null,
    ) {
      let request_url = `${window.location.origin}/api/business/deals/${this.$route.params.id}/deal-jacket/documents/create`;

      const file = event.target.files[0];
      if (!file) {
        return;
      }

      this.is_loaded = false;

      let message = `Uploading a new document ...`;
      const toast = new Toast(message);
      toast.fire();

      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", type);
      formData.append("section_type", section_type);

      if (has_tagging && tagging) {
        formData.append("has_tagging", 1);

        if (Array.isArray(tagging)) {
          formData.append("tagging", JSON.stringify(tagging));
        }
      }

      axios({
        url: request_url,
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
          .then(({data}) => {
            let success_message =
                data?.success ?? "Document uploaded successfully";
            toast.success(success_message);
            toast.close();
            this.is_loaded = true;
            this.getDealJacketDocuments();
          })
          .catch((error) => {
            console.log(error);
            let error_message =
                error?.response?.data?.file ??
                "There were some errors while uploading the file.";
            toast.fail(error_message);
            toast.close();
            this.is_loaded = true;
          });
    },
    getDealJacketDocuments() {
      this.documents_loading = true;
      this.documents_failed = false;
      let request_url = `${window.location.origin}/api/business/deals/${this.$route.params.id}/deal-jacket`;
      axios({
        method: "get",
        url: request_url,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
          .then(({data}) => {
            this.deal_jacket_documents = data;
          })
          .catch((e) => {
            this.deal_jacket_documents = [];
            // 400 / 404 mean there is nothing to show; anything else is a real failure
            this.documents_failed = !e.response || ![400, 404].includes(e.response.status);
            console.log(e);
          })
          .finally(() => {
            this.documents_loading = false;
          });
    },
    updateDocumentTagging(
        document_id,
        tagging
    ) {
      let request_url = `${window.location.origin}/api/business/deals/${this.$route.params.id}/deal-jacket/documents/update/tagging/${document_id}`;

      let message = `Updating the tagging information. This might take few minutes for larger files ...`;
      const toast = new Toast(message);
      toast.fire();

      const formData = new FormData();
      if (Array.isArray(tagging)) {
        formData.append("tagging", JSON.stringify(tagging));
      }

      axios({
        url: request_url,
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
          .then(({data}) => {
            let success_message =
                data?.success ?? "Document has been updated successfully";
            toast.success(success_message);
            toast.close();

            Event.fire('document_tagging_cleanup', null);
            this.is_loaded = false;
            return this.getDealJacketDocuments();
          })
          .then(() => {
            this.is_loaded = true;
          })
          .catch((error) => {
            console.log(error);
            let error_message =
                error?.response?.data ??
                "There were some errors while updating the tagging information.";
            toast.fail(error_message);
            toast.close();
            this.is_loaded = true;
          });
    },
    confirmDeleteAction(id, document_label) {
      const vm = this;
      this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Cancel",
        confirmButtonText: "Confirm",
        toast: false,
        position: "center",
        text: `Please confirm if you want to delete the ${document_label}. Document will be permanently deleted.`,
      }).then((result) => {
        console.log(result);
        if (result.isDismissed) {
        } else if (result.isConfirmed) {
          vm.dealJacketDocumentDelete(id, document_label);
        }
      });
    },
    dealJacketDocumentDelete(id, document_label) {
      let url = `${window.location.origin}/api/business/deals/${this.$route.params.id}/deal-jacket/documents/delete/${id}`;

      let message = `Deleting ${document_label} document ...`;
      const toast = new Toast(message);
      toast.fire();

      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url,
      })
          .then(({data}) => {
            let success_message = `${document_label} has been deleted.`;
            toast.success(success_message);
            toast.close();

            this.getDealJacketDocuments();
          })
          .catch(({error}) => {
            let error_message = `There was some error while deleting ${document_label}`;
            toast.fail(error_message);
            toast.close();
          });
    },
    requirementClass(label) {
      const type = String(label || "").toUpperCase();
      return type === "REQUIRED" ? "is-red" : type === "OPTIONAL" ? "is-gray" : "is-amber";
    },
  },
  async mounted() {
    this.is_loaded = false;
    await this.loadTemplate();
    await this.getDealJacketDocuments();
    this.is_loaded = true;

    Event.listen(
        "document_tagging_save",
        ({document_id, tagging}) => {
          this.updateDocumentTagging(document_id, tagging);
        }
    );
  },
  beforeUnmount() {
    Event.vue.$off("document_tagging_save", null);
  }
};
</script>
<style lang="scss">
/* Same cards, spacing and text sizes as the General tab */
#deal-jacket-panel .dj-page {
  font-family: var(--zd-font-family); font-size: 14.13px; color: #0f172a;

  > * + * { margin-top: 12px; }
  .dj-card { border: 1px solid #e2e8f0; border-radius: 14px; background: #fff; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); overflow: hidden; }
  h4 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 16.15px; font-weight: 700; line-height: 1.4; color: #0f172a; }
  p { font-family: inherit; }

  /* the summary stays under the tabs while the documents scroll; its grey padding hides the rows behind it */
  .dj-stick { position: sticky; top: var(--zd-header-height, 152px); z-index: 5; margin: -12px -16px 0; padding: 12px 16px 0; background: #f5f7fb; }
  .dj-top { padding: 12px 14px;
    p { margin: 2px 0 0; font-size: 13.12px; line-height: 1.45; color: #64748b; b { font-weight: 600; color: #b91c1c; } } }
  .dj-top-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; }
  .dj-beta { padding: 2px 8px; border-radius: 6px; background: #fef3c7; font-size: 12.12px; font-weight: 600; color: #92400e; }
  .dj-track { height: 8px; margin: 10px 0 2px; border-radius: 999px; background: #e8edf3; overflow: hidden;
    span { display: block; height: 100%; border-radius: 999px; background: #22a05a; transition: width .25s ease; } }
  .dj-note { display: flex; gap: 6px; margin: 10px 2px 0; font-size: 13.12px; line-height: 1.45; color: #64748b; i { flex: none; margin-top: 2px; font-size: 15px; } }
  .dj-filter { display: inline-flex; gap: 2px; padding: 3px; border-radius: 9px; background: #f1f5f9;
    button { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px; border: 0; border-radius: 7px; background: transparent; font-family: inherit; font-size: 13.12px; font-weight: 600; color: #475569; cursor: pointer;
      span { font-weight: 500; color: #64748b; font-variant-numeric: tabular-nums; }
      &.on { background: #fff; color: #1d4ed8; box-shadow: 0 1px 3px rgba(15, 23, 42, .12); span { color: #1d4ed8; } }
      &:focus-visible { outline: 2px solid #2563eb; outline-offset: 1px; } } }

  .dj-cols { display: flex; align-items: flex-start; gap: 12px; }
  /* --zd-sticky-top: see mixins/stickyCards.js */
  .dj-col { position: sticky; top: var(--zd-sticky-top, 12px); flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 12px; }

  .dj-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 52px; padding: 8px 14px; }
  .dj-count { flex: none; padding: 3px 10px; border-radius: 7px; background: #eaf1ff; font-size: 13.12px; font-weight: 600; line-height: 1.4; color: #1d4ed8; font-variant-numeric: tabular-nums;
    &.is-done { background: #e3f6e8; color: #1e8a43; } }
  .dj-list { margin: 0; padding: 0; border-top: 1px solid #e2e8f0; list-style: none; }
  .dj-row { display: flex; align-items: center; gap: 12px; min-height: 54px; padding: 8px 14px; border-top: 1px solid #eef2f6;
    &:first-child { border-top: 0; }
    &:hover { background: #f8fafc; } }
  .dj-ico { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; background: #f1f5f9; font-size: 18px; color: #64748b;
    &.is-added { background: #e3f6e8; color: #1e8a43; } }
  .dj-main { flex: 1; min-width: 0;
    strong { display: block; font-size: 14.13px; font-weight: 600; line-height: 1.4; overflow-wrap: anywhere; }
    small { display: block; font-size: 13.12px; line-height: 1.4; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } }
  .dj-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px;
    span { padding: 2px 8px; border-radius: 6px; background: #eaf1ff; font-size: 12.6px; color: #1d4ed8; b { font-weight: 600; } } }
  .dj-pill { flex: none; padding: 3px 9px; border-radius: 7px; background: #eef1f5; font-size: 12.6px; font-weight: 600; line-height: 1.4; color: #475569; white-space: nowrap;
    &.is-green { background: #e3f6e8; color: #1e8a43; }
    &.is-red { background: transparent; color: #b91c1c; }
    &.is-amber { background: #fef3c7; color: #92400e; } }
  .dj-actions { flex: none; display: flex; justify-content: flex-end; gap: 6px; }
  .dj-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; height: 32px; padding: 0 11px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; font-family: inherit; font-size: 13.12px; font-weight: 600; color: #0f172a; white-space: nowrap; cursor: pointer;
    i { font-size: 16px; }
    &:hover:not(:disabled) { background: #f1f5f9; }
    &:focus-visible { outline: 2px solid #2563eb; outline-offset: 1px; }
    &:disabled { opacity: .55; cursor: not-allowed; } }
  .dj-btn--up { border-color: transparent; background: #eaf1ff; color: #1d4ed8; &:hover:not(:disabled) { background: #dbe8ff; } }
  .dj-btn--del { width: 32px; padding: 0; color: #dc2626; &:hover:not(:disabled) { border-color: #fecaca; background: #fef2f2; } }
  .dj-none { margin: 0; padding: 18px 14px; border-top: 1px solid #e2e8f0; text-align: center; color: #64748b; }
  .dj-list .dj-none { border-top: 0; }

  @media (max-width: 1199.98px) { .dj-cols { flex-direction: column; align-items: stretch; } .dj-col { position: static; flex: none; } }
  @media (max-width: 991.98px) { .dj-stick { position: static; } }
  @media (max-width: 575.98px) {
    .dj-row { flex-wrap: wrap; }
    .dj-main { flex: 1 1 calc(100% - 44px); }
    .dj-actions { margin-left: auto; } }
}
</style>
