<template>
  <div class="zd-inv-snap" :class="{ open: isOpen }">
    <button type="button" class="snap-close" title="Close" @click="isOpen = false">
      <i class="bx bx-x"></i>
    </button>

    <!-- Nothing selected yet -->
    <div v-if="!entity_id" class="snap-empty">
      <i class="bx bx-car"></i>
      <p>Click the <i class="bx bx-show"></i> icon on a vehicle to see its information here.</p>
    </div>

    <!-- Skeleton while the panel data loads -->
    <div v-else-if="loading" class="snap-scroll snap-skeleton" aria-busy="true">
      <div class="sk sk-gallery"></div>
      <div class="sk sk-line sk-title"></div>
      <div class="sk-row">
        <div class="sk sk-line sk-w90"></div>
        <div class="sk sk-pill"></div>
        <div class="sk sk-btn"></div>
      </div>
      <div class="sk-tabs">
        <div class="sk-tab-nav">
          <div v-for="n in 5" :key="'skt' + n" class="sk sk-line sk-tab"></div>
        </div>
        <div class="sk-tab-body">
          <div v-for="n in 12" :key="'skr' + n" class="sk-row">
            <div class="sk sk-line sk-w70"></div>
            <div class="sk sk-line sk-grow"></div>
          </div>
        </div>
      </div>
      <div v-for="sec in 2" :key="'sks' + sec" class="sk-section">
        <div class="sk sk-line sk-w140"></div>
        <div v-for="n in 3" :key="'skl' + sec + n" class="sk-row">
          <div class="sk sk-dot"></div>
          <div class="sk sk-line sk-grow"></div>
        </div>
      </div>
    </div>

    <div v-else class="snap-scroll">
      <!-- Photo carousel -->
      <div class="snap-gallery">
        <!-- Skeleton until the photo list and the photo itself have loaded -->
        <div v-if="galleryLoading || (galleryUrls.length && !imageLoaded)" class="sk sk-fill"></div>
        <img
          v-if="galleryUrls.length"
          :key="galleryUrls[imageIndex]"
          :src="galleryUrls[imageIndex]"
          :alt="vehicleTitle"
          class="snap-gallery-img"
          :class="{ 'is-hidden': !imageLoaded }"
          @load="imageLoaded = true"
          @error="imageLoaded = true"
        />
        <div v-else-if="!galleryLoading" class="snap-gallery-empty">
          <i class="bx bx-image"></i>
          <span>No photos</span>
        </div>
        <template v-if="galleryUrls.length > 1">
          <button type="button" class="snap-gallery-nav is-prev" title="Previous photo" @click="prevImage">
            <i class="bx bx-chevron-left"></i>
          </button>
          <button type="button" class="snap-gallery-nav is-next" title="Next photo" @click="nextImage">
            <i class="bx bx-chevron-right"></i>
          </button>
        </template>
        <span v-if="galleryUrls.length" class="snap-gallery-count">
          <i class="bx bx-images"></i> {{ imageIndex + 1 }}/{{ galleryUrls.length }}
        </span>
      </div>

      <!-- Title, stock, status, website -->
      <div class="snap-head">
        <h3 class="snap-title">{{ vehicleTitle || "—" }}</h3>
        <div class="snap-meta">
          <span class="snap-stock">
            Stock #:
            <span class="copy-hover" title="Click to Copy" @click="doCopy(`${form.stock_no}`)">{{ show(form.stock_no) }}</span>
          </span>
          <span v-if="statusBadge.text" class="snap-badge" :class="statusBadge.cls">{{ statusBadge.text }}</span>
          <a
            v-if="form.page_url != null && form.page_url !== '' && form.status == 'Instock'"
            :href="form.page_url"
            target="_blank"
            class="snap-web-btn"
          >
            View on Website <i class="bx bx-link-external"></i>
          </a>
        </div>
      </div>

      <!-- Tabs -->
      <div class="snap-tabs">
        <nav class="snap-tab-nav">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            class="snap-tab-btn"
            :class="{ active: activeTab === tab.key }"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </nav>

        <div class="snap-tab-body">
          <!-- Overview -->
          <dl v-if="activeTab === 'overview'" class="snap-dl">
            <template v-for="row in overviewRows" :key="row.label">
              <dt>{{ row.label }}</dt>
              <dd>
                <span v-if="row.copy && row.value" class="copy-hover" title="Click to Copy" @click="doCopy(`${row.copy}`)">{{ row.value }}</span>
                <span v-else-if="row.badge && row.value" class="snap-badge" :class="statusBadge.cls">{{ row.value }}</span>
                <span v-else>{{ show(row.value) }}</span>
              </dd>
            </template>
          </dl>

          <!-- Attachments -->
          <div v-else-if="activeTab === 'attachments'">
            <a
              v-for="each_file in files"
              :key="each_file.id + `_snapshot_file`"
              :href="parseAbsoluteOrRelativeUrl(each_file.file_url)"
              target="_blank"
              class="snap-file"
            >
              <i class="bx bx-file"></i>
              <span>{{ each_file.header }}</span>
              <i class="bx bx-link-external snap-file-open"></i>
            </a>
            <p v-if="files.length === 0" class="snap-muted">No attachments.</p>
          </div>

          <!-- Disclosures (every question the API returns) -->
          <div v-else-if="activeTab === 'disclosures'">
            <dl v-if="disclosure_list.length" class="snap-dl is-stacked">
              <template v-for="(item, index) in disclosure_list" :key="'disc_' + index">
                <dt>{{ item.question }}</dt>
                <dd>
                  {{ show(item.answer) }}
                  <small v-if="item.additional_information" class="d-block snap-muted">{{ item.additional_information }}</small>
                </dd>
              </template>
            </dl>
            <p v-else class="snap-muted">No disclosures.</p>
          </div>

          <!-- Additional Info -->
          <dl v-else-if="activeTab === 'additional'" class="snap-dl">
            <template v-for="row in additionalRows" :key="row.label">
              <dt>{{ row.label }}</dt>
              <dd>
                <span v-if="row.copy && row.value" class="copy-hover" title="Click to Copy" @click="doCopy(`${row.copy}`)">{{ row.value }}</span>
                <span v-else>{{ show(row.value) }}</span>
              </dd>
            </template>
          </dl>

          <!-- History: notes + deals -->
          <div v-else-if="activeTab === 'history'">
            <h6 class="snap-sub-title">Notes</h6>
            <div v-for="each_note in all_notes" :key="each_note.id + `_snapshot_note`" class="snap-note">
              <div class="snap-note-title">{{ $helpers.truncate(each_note.title, 50, "...") }}</div>
              <div v-if="each_note.description != null && each_note.description != ''" class="snap-note-text">
                {{ each_note.description }}
              </div>
              <a
                v-if="each_note.attachment != null"
                :href="parseAbsoluteOrRelativeUrl(each_note.attachment)"
                target="_blank"
                class="snap-note-link"
              >
                <i class="bx bx-link-alt"></i> {{ attachment_link(each_note.attachment) }}
              </a>
              <div class="snap-note-foot">
                <span>{{ note_author(each_note.user_id) }}</span>
                <span><i class="bx bxs-time"></i> {{ modified_data(each_note.updated_at) }}</span>
              </div>
            </div>
            <p v-if="all_notes.length === 0" class="snap-muted">No notes.</p>

            <h6 class="snap-sub-title mt-1">Deals</h6>
            <template v-for="deal in deals" :key="deal.id">
              <div v-if="hasCustomers(deal)" class="snap-note">
                <div
                  v-for="(customer, index) in deal.customers"
                  :key="`customer${index}`"
                  class="snap-note-title"
                >
                  {{ customer["details"]["first_name"] }} {{ customer["details"]["last_name"] }} -
                  {{ customer["customer_type"] == "primary_customer" ? "Primary Customer" : "Co-Buyer" }}
                </div>
                <dl class="snap-dl is-compact">
                  <dt>Type</dt>
                  <dd>{{ show(deal.type) }}</dd>
                  <dt>Status</dt>
                  <dd v-html="switchStatus(deal.status)"></dd>
                  <dt>Date</dt>
                  <dd>{{ show(parseDate(deal.date)) }}</dd>
                </dl>
              </div>
            </template>
            <p v-if="!deals.some((deal) => hasCustomers(deal))" class="snap-muted">No deals.</p>
          </div>
        </div>
      </div>

      <!-- Documents & Links -->
      <section class="snap-section">
        <h4 class="snap-section-title">Documents &amp; Links</h4>
        <div class="snap-link-row">
          <i class="bx bx-globe snap-link-icon is-web"></i>
          <span class="snap-link-label">Website / VDP</span>
          <a v-if="form.page_url" :href="form.page_url" target="_blank" class="snap-link-view">
            View <i class="bx bx-link-external"></i>
          </a>
          <span v-else class="snap-link-none">—</span>
        </div>
        <div class="snap-link-row">
          <span class="snap-carfax-logo">CARFAX</span>
          <span class="snap-link-label is-blue">CARFAX History Report</span>
          <a v-if="carfaxLink" :href="carfaxLink" target="_blank" class="snap-link-view">
            View <i class="bx bx-link-external"></i>
          </a>
          <span v-else class="snap-link-none">—</span>
        </div>
        <div class="snap-link-row">
          <i class="bx bxs-file-pdf snap-link-icon is-pdf"></i>
          <span class="snap-link-label is-blue">Repair Report</span>
          <a v-if="repairLink" :href="repairLink" target="_blank" class="snap-link-view">
            View <i class="bx bx-link-external"></i>
          </a>
          <span v-else class="snap-link-none">—</span>
        </div>
      </section>

      <!-- Disclosures & Notes -->
      <section class="snap-section">
        <h4 class="snap-section-title">Disclosures &amp; Notes</h4>
        <div class="snap-info-row">
          <i class="bx bx-shield-quarter"></i>
          <span class="snap-info-label">Rebuilt Status</span>
          <span class="snap-info-value" title="Brand disclosure">{{ show(disclosures.brand) }}</span>
        </div>
        <div class="snap-info-row">
          <i class="bx bx-file-blank"></i>
          <span class="snap-info-label">Accident History</span>
          <span class="snap-info-value">{{ show(accidentHistory) }}</span>
        </div>
        <div class="snap-info-row">
          <i class="bx bx-link"></i>
          <span class="snap-info-label">Lien Status</span>
          <span class="snap-info-value">{{ show(lienStatus) }}</span>
        </div>
        <div class="snap-info-row">
          <i class="bx bx-note"></i>
          <span class="snap-info-label">Additional Notes</span>
          <span class="snap-info-value" :title="disclosures.complete_disclosure">{{ show($helpers.truncate(disclosures.complete_disclosure || "", 40, "...")) }}</span>
        </div>
      </section>
    </div>
  </div>
</template>
<script>
import Toast from "../../library/Toast";
import { mapGetters, mapActions } from "vuex";
export default {
  name: "InventorySnapShot",
  data() {
    return {
      deals: [],
      all_notes: [],
      files: [],
      isOpen: false,
      entity_id: null,
      activeTab: "overview",
      tabs: [
        { key: "overview", label: "Overview" },
        { key: "attachments", label: "Attachments" },
        { key: "disclosures", label: "Disclosures" },
        { key: "additional", label: "Additional Info" },
        { key: "history", label: "History" },
      ],
      gallery: [],
      galleryLoading: false,
      imageLoaded: false,
      // True until all panel APIs have answered (skeleton shown meanwhile)
      loading: false,
      imageIndex: 0,
      // Every disclosure question/answer from the disclosures API
      disclosure_list: [],
      disclosures: {
        complete_disclosure: "",
        brand: "",
        certified: "",
      },
      form: {
        vin_company: "",
        vin: "",
        vindisplay: "1",
        stock_no: "",
        stock_date: "",
        status: "",
        sub_status: "",
        feature_listing: "0",
        vehicle_type: "",
        visibility: "1",
        title: "",
        year: "",
        make: "",
        model: "",
        trim: "",
        body_type: "",
        door: "",
        engine: "",
        litres: "",
        transmission: "",
        drivetrain: "",
        passengers: "",
        odometer: "",
        km_miles: "",
        fuel_type: "",
        fuel_city: "",
        fuel_hwy: "",
        exterior_color: "",
        interior_color: "",
        price: "",
        hide_price: "",
        special_price_on: "",
        special_price: "",
        show_stripe: "0",
        financing_on: "0",
        financing_special: "0",
        downpayment: "0",
        interest_rate: "0",
        term: "0",
        payment_frequency: "",
        location: "",
        page_url: "",
        selling_price_numeric: "",
        carfax_url: "",
      },
    };
  },
  computed: {
    ...mapGetters("users", ["allUsers"]),
    vehicleTitle() {
      return [this.form.year, this.form.make, this.form.model].filter((x) => x).join(" ");
    },
    // Active gallery photos (same image API the detail page uses)
    galleryUrls() {
      return (this.gallery || [])
        .filter((g) => g && (g.active == null || g.active === "1" || g.active === 1))
        .map((g) => g.image_url || g.url)
        .filter((url) => url)
        .map((url) => this.parseAbsoluteOrRelativeUrl(url));
    },
    // Same badge wording as the inventory list
    statusBadge() {
      const status = this.form.status;
      const sub = this.form.sub_status;
      if (sub === "Deal Pending" || status === "Pending") return { text: "Pending", cls: "is-pending" };
      if (status === "Instock") return { text: "Active", cls: "is-active" };
      if (status === "Sold") return { text: "Sold", cls: "is-sold" };
      if (status === "Archive" || status === "Unpublished") return { text: "Not Advertised", cls: "is-muted" };
      return { text: status || "", cls: "is-muted" };
    },
    overviewRows() {
      const f = this.form;
      const odometer = f.odometer !== "" && f.odometer != null ? `${f.odometer} ${f.km_miles || ""}`.trim() : "";
      const price = f.selling_price_numeric !== "" && f.selling_price_numeric != null
        ? this.$helpers.moneyFormatter(f.selling_price_numeric) : "";
      return [
        { label: "VIN", value: f.vin, copy: f.vin },
        { label: "Year", value: f.year, copy: f.year },
        { label: "Make", value: f.make, copy: f.make },
        { label: "Model", value: f.model, copy: f.model },
        { label: "Trim", value: f.trim },
        { label: "Body Style", value: f.body_type },
        { label: "Exterior Colour", value: f.exterior_color },
        { label: "Interior Colour", value: f.interior_color },
        { label: "Engine", value: f.engine },
        { label: "Transmission", value: f.transmission },
        { label: "Drivetrain", value: f.drivetrain },
        { label: "KMs", value: odometer, copy: f.odometer },
        { label: "Price", value: price, copy: f.selling_price_numeric },
        { label: "Status", value: f.status },
        { label: "Sub Status", value: f.sub_status },
        { label: "Last Sync", value: "" },
        { label: "Feed ID", value: "" },
      ];
    },
    additionalRows() {
      const f = this.form;
      return [
        { label: "Stock Date", value: f.stock_date },
        { label: "Location", value: f.location, copy: f.location },
        { label: "Vehicle Type", value: f.vehicle_type },
        { label: "Doors", value: f.door },
        { label: "Passengers", value: f.passengers },
        { label: "Litres", value: f.litres },
        { label: "Fuel Type", value: f.fuel_type },
        { label: "Fuel City", value: f.fuel_city },
        { label: "Fuel Hwy", value: f.fuel_hwy },
        { label: "Visibility", value: f.visibility === "" ? "" : this.booleanValueSwitchLabel(f.visibility) },
        { label: "Featured", value: f.feature_listing === "" ? "" : (f.feature_listing == "1" ? "Yes" : "No") },
      ];
    },
    carfaxLink() {
      if (this.form.carfax_url) return this.form.carfax_url;
      const file = this.files.find((x) => x.header && (x.header.toLowerCase().includes("carfax") || x.header.toLowerCase().includes("history")));
      return file && file.file_url ? this.parseAbsoluteOrRelativeUrl(file.file_url) : "";
    },
    repairLink() {
      const file = this.files.find((x) => x.header && (x.header.toLowerCase().includes("repair") || x.header.toLowerCase().includes("inspection")));
      return file && file.file_url ? this.parseAbsoluteOrRelativeUrl(file.file_url) : "";
    },
    accidentHistory() {
      const item = this.disclosure_list.find((d) => d.question && d.question.toLowerCase().includes("other damage and repair"));
      return item ? item.answer : "";
    },
    lienStatus() {
      const item = this.disclosure_list.find((d) => d.question && d.question.toLowerCase().includes("lien"));
      return item ? item.answer : "";
    },
  },
  methods: {
    ...mapActions("users", ["getAllUsers"]),
    // Empty values show a dash
    show(value) {
      return value === null || value === undefined || String(value).trim() === "" || value === "null" ? "—" : value;
    },
    prevImage() {
      const n = this.galleryUrls.length;
      if (n > 1) {
        this.imageLoaded = false;
        this.imageIndex = (this.imageIndex - 1 + n) % n;
      }
    },
    nextImage() {
      const n = this.galleryUrls.length;
      if (n > 1) {
        this.imageLoaded = false;
        this.imageIndex = (this.imageIndex + 1) % n;
      }
    },
    async getGallery(inventory_id) {
      this.galleryLoading = true;
      await axios({
        method: "get",
        url: `${window.location.origin}/api/business/inventory/image/${inventory_id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          if (inventory_id === this.entity_id) {
            this.gallery = data && Array.isArray(data.gallery) ? data.gallery : [];
          }
        })
        .catch(() => {})
        .finally(() => {
          if (inventory_id === this.entity_id) this.galleryLoading = false;
        });
    },
    doCopy(current_string) {
      this.$helpers.doCopy(this, current_string);
    },
    note_author(author_id) {
      return this.$helpers.assigneeName(this.allUsers, author_id);
    },
    modified_data(updated_at) {
      return moment(updated_at).format("MM/DD/YYYY hh:mm:ss");
    },
    parseAbsoluteOrRelativeUrl(file_url) {
      return this.$helpers.parseAbsoluteOrRelativeUrl(
        window.global.cdn,
        file_url
      );
    },
    attachment_link(attachment) {
      if (attachment != null) {
        let attachment_array = attachment.split("/");
        return attachment_array[attachment_array.length - 1];
      } else {
        return "";
      }
    },
    parseDate(date) {
      if (moment(date).isValid()) {
        return moment(date).format("MM/DD/YYYY");
      } else {
        return "";
      }
    },
    isNonEmptyString(value) {
      try {
        if (typeof value === "string") {
          if (value.trim() !== "" && value !== "null") {
            return true;
          }
        }
        return false;
      } catch (error) {
        return false;
      }
    },
    booleanValueSwitchLabel(value) {
      return value == "1" ? "ON" : "OFF";
    },
    hasCustomers(deal) {
      return deal.hasOwnProperty("customers") && deal["customers"];
    },
    switchStatus(status) {
      switch (status) {
        case "Delivered":
          return `<span class='badge badge-light-success'>${status}</span>`;
          break;
        case "Open":
          return `<span class='badge badge-light-primary'>${status}</span>`;
          break;
        case "Lost":
          return `<span class='badge badge-light-danger'>${status}</span>`;
          break;

        default:
          return `<span class='badge badge-light-secondary'>${status}</span>`;
          break;
      }
    },
    resetForm() {
      this.deals = [];
      this.all_notes = [];
      this.files = [];
      this.gallery = [];
      this.imageIndex = 0;
      this.imageLoaded = false;
      this.disclosure_list = [];
      this.activeTab = "overview";
      for (const key in this.form) {
        this.form[key] = "";
      }
      this.form.vindisplay = this.form.visibility = "1";

      for (const key in this.disclosures) {
        this.disclosures[key] = "";
      }
    },
    async getInventory(id) {
      const vm = this;
      await axios({
        method: "get",
        url: `${window.location.origin}/api/business/inventory/show/${id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          // Ignore an answer for a vehicle that is no longer selected
          if (id !== this.entity_id) return;
          for (const key in this.form) {
            if (this.form.hasOwnProperty(key) && data.hasOwnProperty(key)) {
              this.form[key] = data[key];
            }
          }

          let stock_date = moment(data.stock_date);

          this.form.stock_date = stock_date.isValid()
            ? stock_date.format("MM/DD/YYYY")
            : moment(new Date()).format("MM/DD/YYYY");
        })
        .catch(({ response }) => {
          let error =
            "There were some errors in retrieving the inventory details.";
          const toast = new Toast(error);
          toast.fire();
          toast.fail(error);
          toast.close();
        });
    },
    async getAllInventoryDeals(inventory_id) {
      const vm = this;
      await axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/inventory/" +
          inventory_id +
          "/deals",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          // Ignore an answer for a vehicle that is no longer selected
          if (inventory_id !== this.entity_id) return;
          this.deals = data.deals;
        })
        .catch(({ response }) => {
          console.log(response);
        });
    },
    async getInventoryDisclosure(inventory_id) {
      const vm = this;
      await axios({
        method: "get",
        url: `${window.location.origin}/api/business/inventory/${inventory_id}/common/disclosures`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          // Ignore an answer for a vehicle that is no longer selected
          if (inventory_id !== this.entity_id) return;
          if (Array.isArray(data)) {
            this.disclosure_list = data.filter(
              (element) => element && element.hasOwnProperty("question") && element.question
            );
            if (data.length > 0) {
              for (const key in data) {
                let element = data[key];
                if (
                  element.hasOwnProperty("question") &&
                  element.hasOwnProperty("answer")
                ) {
                  let form_key = element["question"];
                  form_key = form_key.replaceAll(" ", "_");
                  form_key = form_key.toLowerCase();

                  if (this.disclosures.hasOwnProperty(form_key)) {
                    this.disclosures[form_key] = element["answer"];
                  }
                }
              }
            }
          }
        })
        .catch(({ response }) => {
          console.log(response);
        });
    },
    async allNotes(inventory_id) {
      await axios({
        method: "get",
        url:
          window.location.origin +
          `/api/business/inventory/${inventory_id}/notes`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          // Ignore an answer for a vehicle that is no longer selected
          if (inventory_id !== this.entity_id) return;
          this.all_notes = data.all_notes;
        })
        .catch((response) => {});
    },
    async allAttachments(inventory_id) {
      await axios({
        method: "get",
        url:
          window.location.origin +
          `/api/business/inventory/file/${inventory_id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          // Ignore an answer for a vehicle that is no longer selected
          if (inventory_id !== this.entity_id) return;
          this.files = data.files;
        })
        .catch((response) => {});
    },
  },
  async created() {
    const vm = this;
    await this.getAllUsers();
    Event.listen("change_selected_inventory_id_for_snapshot", (data) => {
      vm.resetForm();
      vm.$data.entity_id = data;
      vm.loading = true;
      vm.$data.isOpen = true;
      const id = data;
      // Photos load on their own (own skeleton); the rest shows once every call has answered
      vm.getGallery(id);
      Promise.all([
        vm.getInventory(id),
        vm.allAttachments(id),
        vm.allNotes(id),
        vm.getInventoryDisclosure(id),
        vm.getAllInventoryDeals(id),
      ]).finally(() => {
        if (id === vm.entity_id) vm.loading = false;
      });
    });
  },
  beforeUnmount() {
    Event.vue.$off("change_selected_inventory_id_for_snapshot", null);
  },
};
</script>

<style scoped lang="scss">
/* Right-side "Inventory Information" panel (client design) */
.zd-inv-snap {
  /* Opens below the global top bar (45px), so the header stays visible */
  position: fixed;
  top: 45px;
  right: 0;
  bottom: 0;
  width: 420px;
  max-width: 100vw;
  z-index: 995;
  background: #ffffff;
  border-left: 1px solid #e2e8f0;
  box-shadow: -8px 0 28px rgba(15, 23, 42, 0.12);
  transform: translateX(105%);
  transition: transform 0.25s ease;
  color: #1e293b;
  font-size: 13px;

  &.open {
    transform: translateX(0);
  }
}

.snap-close {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 5;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 8px;
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.18);
  cursor: pointer;

  i {
    font-size: 22px;
  }

  &:hover {
    background: #f1f5f9;
  }
}

.snap-empty {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px;
  text-align: center;
  color: #64748b;

  > i {
    font-size: 48px;
    color: #cbd5e1;
  }
}

.snap-scroll {
  height: 100%;
  overflow-y: auto;
  padding: 12px 14px 24px;
}

/* ---------- Gallery ---------- */
.snap-gallery {
  position: relative;
  height: 210px;
  border-radius: 10px;
  overflow: hidden;
  background: #f1f5f9;
}

.snap-gallery-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;

  &.is-hidden {
    opacity: 0;
  }
}

/* ---------- Skeleton loader ---------- */
@keyframes snap-shimmer {
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
}

.sk {
  background: #eef2f7;
  background-image: linear-gradient(90deg, #eef2f7 0px, #f8fafc 120px, #eef2f7 240px);
  background-size: 800px 100%;
  animation: snap-shimmer 1.2s linear infinite;
  border-radius: 6px;
}

.sk-fill {
  position: absolute;
  inset: 0;
  border-radius: 0;
}

.sk-gallery {
  height: 210px;
  border-radius: 10px;
}

.sk-line {
  height: 12px;
}

.sk-title {
  width: 70%;
  height: 20px;
  margin: 16px 0 12px;
}

.sk-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.sk-w70 { width: 70px; flex: 0 0 70px; }
.sk-w90 { width: 90px; }
.sk-w140 { width: 140px; height: 15px; margin-bottom: 14px; }
.sk-grow { flex: 1 1 auto; }

.sk-pill {
  width: 54px;
  height: 22px;
}

.sk-btn {
  width: 120px;
  height: 30px;
  margin-left: auto;
}

.sk-tabs {
  display: flex;
  gap: 14px;
  padding: 14px 0;
  border-top: 1px solid #f1f5f9;
}

.sk-tab-nav {
  flex: 0 0 100px;
}

.sk-tab {
  height: 14px;
  margin-bottom: 18px;
}

.sk-tab-body {
  flex: 1 1 auto;
  min-width: 0;
}

.sk-section {
  padding-top: 14px;
  border-top: 1px solid #e2e8f0;
  margin-bottom: 8px;
}

.sk-dot {
  width: 20px;
  height: 20px;
  flex: 0 0 20px;
  border-radius: 50%;
}

.snap-gallery-empty {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #94a3b8;

  i {
    font-size: 40px;
  }
}

.snap-gallery-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: #0f172a;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.2);
  cursor: pointer;

  i {
    font-size: 22px;
  }

  &.is-prev {
    left: 10px;
  }

  &.is-next {
    right: 10px;
  }
}

.snap-gallery-count {
  position: absolute;
  right: 10px;
  bottom: 10px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.7);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 600;
}

/* ---------- Head ---------- */
.snap-head {
  padding: 12px 2px 10px;
}

.snap-title {
  margin: 0 0 8px;
  font-size: 19px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.25;
}

.snap-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.snap-stock {
  color: #475569;
}

.snap-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;

  &.is-active {
    background: #dcfce7;
    color: #15803d;
  }

  &.is-pending {
    background: #dbeafe;
    color: #1d4ed8;
  }

  &.is-sold {
    background: #fee2e2;
    color: #b91c1c;
  }

  &.is-muted {
    background: #f1f5f9;
    color: #475569;
  }
}

.snap-web-btn {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 6px;
  background: #2563eb;
  color: #ffffff !important;
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;

  &:hover {
    background: #1d4ed8;
  }
}

/* No dashed underline in this panel (global .copy-hover adds one); still click to copy */
.copy-hover {
  cursor: pointer;
  text-decoration: none;

  &:hover {
    color: #2563eb;
  }
}

/* ---------- Tabs ---------- */
.snap-tabs {
  display: flex;
  gap: 12px;
  padding: 10px 0 14px;
  border-top: 1px solid #f1f5f9;
}

.snap-tab-nav {
  flex: 0 0 108px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.snap-tab-btn {
  text-align: left;
  padding: 8px 10px;
  border: 0;
  border-left: 3px solid transparent;
  background: transparent;
  color: #334155;
  font-size: 13px;
  cursor: pointer;
  border-radius: 0 6px 6px 0;

  &:hover {
    background: #f8fafc;
  }

  &.active {
    border-left-color: #2563eb;
    background: #eff6ff;
    color: #2563eb;
    font-weight: 600;
  }
}

.snap-tab-body {
  flex: 1 1 auto;
  min-width: 0;
}

.snap-dl {
  display: grid;
  grid-template-columns: 105px minmax(0, 1fr);
  column-gap: 10px;
  row-gap: 6px;
  margin: 0;

  dt {
    font-weight: 400;
    color: #64748b;
  }

  dd {
    margin: 0;
    color: #0f172a;
    word-break: break-word;
  }

  &.is-stacked {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 2px;

    dd {
      margin-bottom: 8px;
      font-weight: 600;
    }
  }

  &.is-compact {
    grid-template-columns: 60px minmax(0, 1fr);
    margin-top: 6px;
  }
}

.snap-muted {
  color: #94a3b8;
  margin: 0;
}

.snap-file {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 6px;
  border-bottom: 1px solid #f1f5f9;
  color: #334155;

  > i:first-child {
    font-size: 18px;
    color: #64748b;
  }

  span {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .snap-file-open {
    color: #2563eb;
  }

  &:hover {
    color: #2563eb;
  }
}

.snap-sub-title {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 6px;
}

.snap-note {
  padding: 8px 0;
  border-bottom: 1px solid #f1f5f9;
}

.snap-note-title {
  font-weight: 600;
  color: #0f172a;
}

.snap-note-text {
  color: #475569;
  margin-top: 2px;
}

.snap-note-link {
  display: inline-block;
  margin-top: 2px;
}

.snap-note-foot {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
  font-size: 11.5px;
  color: #94a3b8;
}

/* ---------- Sections ---------- */
.snap-section {
  padding-top: 12px;
  margin-top: 4px;
  border-top: 1px solid #e2e8f0;
}

.snap-section-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 10px;
}

.snap-link-row,
.snap-info-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 0;
}

.snap-link-icon {
  width: 22px;
  font-size: 19px;
  text-align: center;

  &.is-web {
    color: #2563eb;
  }

  &.is-pdf {
    color: #dc2626;
  }
}

.snap-carfax-logo {
  padding: 1px 4px;
  border: 1.5px solid #0f172a;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 1px;
  color: #0f172a;
}

.snap-link-label {
  flex: 1 1 auto;
  color: #1e293b;

  &.is-blue {
    color: #2563eb;
  }
}

.snap-link-view {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #2563eb;
  font-weight: 500;
}

.snap-link-none {
  color: #94a3b8;
}

.snap-info-row {
  > i {
    width: 22px;
    font-size: 18px;
    color: #334155;
    text-align: center;
  }
}

.snap-info-label {
  flex: 0 0 140px;
  color: #1e293b;
}

.snap-info-value {
  flex: 1 1 auto;
  min-width: 0;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* =====================================================================
   Fit on one screen at 100% (compact, like the client design).
   Photo + title stay on top, Documents and Disclosures stay at the bottom;
   only the tab content scrolls inside when the screen is short.
   ===================================================================== */
.snap-scroll {
  display: flex;
  flex-direction: column;
  padding: 10px 12px 12px;
  font-size: 12.5px;

  > * {
    flex-shrink: 0;
  }
}

.snap-gallery,
.sk-gallery {
  height: 170px;
}

.snap-head {
  padding: 10px 2px 8px;
}

.snap-title {
  margin-bottom: 6px;
  font-size: 17px;
}

.snap-tabs {
  flex: 1 1 auto;
  flex-shrink: 1;
  /* Never squeeze the tab area to nothing; on very short screens the whole panel scrolls */
  min-height: 150px;
  padding: 8px 0 10px;
}

.snap-tab-nav {
  flex-basis: 104px;
}

.snap-tab-btn {
  padding: 6px 10px;
  font-size: 12.5px;
}

.snap-tab-body {
  min-height: 0;
  overflow-y: auto;
  padding-right: 4px;
}

.snap-dl {
  row-gap: 3px;
  line-height: 1.3;

  &.is-stacked dd {
    margin-bottom: 6px;
  }
}

.snap-section {
  padding-top: 8px;
  margin-top: 0;
}

.snap-section-title {
  font-size: 14px;
  margin-bottom: 4px;
}

.snap-link-row,
.snap-info-row {
  padding: 4px 0;
}

.snap-link-icon,
.snap-info-row > i {
  font-size: 16px;
}

/* Phones: full-screen panel, tabs in one scrollable row */
@media (max-width: 576px) {
  .zd-inv-snap {
    width: 100vw;
  }

  .snap-tabs {
    flex-direction: column;
  }

  .snap-tab-nav {
    flex: 0 0 auto;
    flex-direction: row;
    overflow-x: auto;
  }

  .snap-tab-btn {
    white-space: nowrap;
    border-left: 0;
    border-bottom: 3px solid transparent;
    border-radius: 6px 6px 0 0;

    &.active {
      border-bottom-color: #2563eb;
    }
  }

  .snap-info-label {
    flex-basis: 120px;
  }
}
</style>
