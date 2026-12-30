<template>
  <div
    class="tab-pane active"
    id="lead-view"
    aria-labelledby="lead-view"
    role="tabpanel"
  >
    <section id="lead-view-main" class="lv-page" :class="{ 'is-loading': loading, 'has-changes': isDirty }">
      <div class="lv-layout">
        <!-- ================= LEFT COLUMN ================= -->
        <div class="lv-col lv-col--left">
          <!-- Lead Details -->
          <div class="lv-card">
            <div class="lv-card-header">
              <h4 class="lv-card-title">Lead Details</h4>
            </div>
            <!-- Every field is edited right here; the Save bar shows up once something changed -->
            <fieldset class="lv-fields" :disabled="!ready || savingDetails">
              <div class="lv-form">
                <div class="lv-frow" v-for="field in mainFields" :key="field.key">
                  <label class="lv-flabel" :for="'lead-' + field.key">{{ field.label }} <b class="lv-req" v-if="field.required">*</b></label>
                  <div class="lv-fcell lv-fcell--wrap">
                    <input
                      class="lv-input"
                      :class="{ 'is-invalid': errors[field.key] }"
                      :id="'lead-' + field.key"
                      :ref="field.key"
                      :type="field.type"
                      :placeholder="field.label"
                      v-model="draft[field.key]"
                      @input="clearError(field.key)"
                    />
                    <a v-if="field.key === 'phone' && form.phone" class="lv-fbtn lv-fbtn--green" :href="'tel:' + form.phone" title="Call"
                      ><i class="bx bx-phone-call"></i
                    ></a>
                    <a v-if="field.key === 'email' && form.email" class="lv-fbtn lv-fbtn--green" :href="'mailto:' + form.email" title="Email"
                      ><i class="bx bx-envelope"></i
                    ></a>
                    <small class="lv-error" v-if="errors[field.key]">{{ errors[field.key] }}</small>
                  </div>
                </div>
                <lead-field v-for="row in details.contactRows" :key="row.key" :row="row" v-model="draft.extra[row.key]"></lead-field>
              </div>

              <!-- More Details (collapsible): the rows are listed in leadFields.js -->
              <div class="lv-more">
                <button type="button" class="lv-more-head" @click="moreOpen = !moreOpen">
                  <span>More Details</span>
                  <i class="bx" :class="moreOpen ? 'bx-chevron-up' : 'bx-chevron-down'"></i>
                </button>
                <div v-show="moreOpen">
                  <p class="lv-note" v-if="detailsUnreadable">The extra details of this lead could not be read, so they can't be changed here.</p>
                  <div class="lv-form" v-for="group in details.moreGroups" :key="group.title">
                    <h5 class="lv-subtitle">{{ group.title }}</h5>
                    <lead-field v-for="row in group.rows" :key="row.key" :row="row" v-model="draft.extra[row.key]"></lead-field>
                    <!-- links and lists from a website form: shown only -->
                    <div class="lv-frow" v-for="entry in group.fixed" :key="entry.key">
                      <span class="lv-flabel">{{ entry.label }}</span>
                      <div class="lv-fcell">
                        <span class="lv-fbox">
                          <a v-if="entry.isUrl" class="lv-fv lv-ext-link" :href="entry.value" target="_blank" rel="noopener noreferrer">{{ entry.value }}</a>
                          <span v-else class="lv-fv" :title="entry.value">{{ entry.value }}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div class="lv-advisory" v-if="priceAdvisory">
                    <h5 class="lv-subtitle">Price Advisory</h5>
                    <div class="lv-advisory-body" v-html="priceAdvisory"></div>
                  </div>
                </div>
              </div>
            </fieldset>
          </div>
        </div>

        <!-- ================= RIGHT COLUMN ================= -->
        <div class="lv-col lv-col--right">
          <!-- Assigned / Status / Type / Source -->
          <div class="lv-card lv-strip">
            <div class="lv-strip-item">
              <span class="lv-strip-icon"><i class="bx bx-user"></i></span>
              <div class="lv-strip-body">
                <span class="lv-strip-label">Assigned To</span>
                <span class="lv-fbox lv-fbox--select lv-fbox--edit" :class="{ 'lv-saving': saving.assignee, 'lv-open': openDd === 'assignee' }" @click.stop="toggleDd('assignee')">
                  <span class="lv-fv">{{ assigneeName }}</span><i class="bx bx-chevron-down"></i>
                  <ul v-if="openDd === 'assignee'" class="lv-dd-menu" @click.stop>
                    <li v-for="opt in ddOptions('assignee')" :key="'assignee_' + opt.value" :class="{ 'is-selected': isSelected('assignee', opt.value) }" @click="pickDd('assignee', opt.value)">
                      <i class="bx bx-check"></i><span>{{ opt.label }}</span>
                    </li>
                  </ul>
                </span>
              </div>
            </div>
            <div class="lv-strip-item">
              <span class="lv-strip-icon"><i class="bx bx-purchase-tag-alt"></i></span>
              <div class="lv-strip-body">
                <span class="lv-strip-label">Lead Status</span>
                <span class="lv-fbox lv-fbox--select lv-fbox--status lv-fbox--edit" :class="[statusPillClass, { 'lv-saving': saving.status, 'lv-open': openDd === 'status' }]" @click.stop="toggleDd('status')">
                  <span class="lv-fv">{{ form.status || "—" }}</span><i class="bx bx-chevron-down"></i>
                  <ul v-if="openDd === 'status'" class="lv-dd-menu" @click.stop>
                    <li v-for="opt in ddOptions('status')" :key="'status_' + opt.value" :class="{ 'is-selected': isSelected('status', opt.value) }" @click="pickDd('status', opt.value)">
                      <i class="bx bx-check"></i><span>{{ opt.label }}</span>
                    </li>
                  </ul>
                </span>
              </div>
            </div>
            <div class="lv-strip-item">
              <span class="lv-strip-icon"><i class="bx bx-car"></i></span>
              <div class="lv-strip-body">
                <span class="lv-strip-label">Lead Type</span>
                <span class="lv-fbox lv-fbox--select lv-fbox--edit" :class="{ 'lv-saving': saving.type, 'lv-open': openDd === 'type' }" @click.stop="toggleDd('type')">
                  <span class="lv-fv">{{ leadType || "—" }}</span><i class="bx bx-chevron-down"></i>
                  <ul v-if="openDd === 'type'" class="lv-dd-menu" @click.stop>
                    <li v-for="opt in ddOptions('type')" :key="'type_' + opt.value" :class="{ 'is-selected': isSelected('type', opt.value) }" @click="pickDd('type', opt.value)">
                      <i class="bx bx-check"></i><span>{{ opt.label }}</span>
                    </li>
                  </ul>
                </span>
              </div>
            </div>
            <div class="lv-strip-item">
              <span class="lv-strip-icon"><i class="bx bx-layer"></i></span>
              <div class="lv-strip-body">
                <span class="lv-strip-label">Lead Source</span>
                <span class="lv-fbox lv-fbox--select lv-fbox--edit" :class="{ 'lv-saving': saving.source, 'lv-open': openDd === 'source' }" @click.stop="toggleDd('source')">
                  <span class="lv-fv text-capitalize">{{ form.source || "—" }}</span><i class="bx bx-chevron-down"></i>
                  <ul v-if="openDd === 'source'" class="lv-dd-menu" @click.stop>
                    <li v-for="opt in ddOptions('source')" :key="'source_' + opt.value" :class="{ 'is-selected': isSelected('source', opt.value) }" @click="pickDd('source', opt.value)">
                      <i class="bx bx-check"></i><span>{{ opt.label }}</span>
                    </li>
                  </ul>
                </span>
              </div>
            </div>
          </div>

          <div class="lv-pair">
            <!-- Trade In: the customer's car, added and edited in a popup -->
            <lead-trade-in :value="details.tradeIn.values" :disabled="!ready || detailsUnreadable" :save-trade="saveTradeIn"></lead-trade-in>

            <!-- Vehicle of Interest -->
            <div class="lv-card lv-vehicle">
              <div class="lv-card-header">
                <h4 class="lv-card-title">Vehicle of Interest</h4>
                <button type="button" class="lv-soft-btn" :disabled="!ready || vehicleLoading" @click="togglePicker">
                  <template v-if="pickerOpen">Close</template>
                  <template v-else><i class="bx" :class="hasVehicle ? 'bx-transfer-alt' : 'bx-plus'"></i>{{ hasVehicle ? "Change Vehicle" : "Add Vehicle" }}</template>
                </button>
              </div>
              <div class="lv-picker" v-if="pickerOpen">
                <v-select
                  ref="picker"
                  :placeholder="stockLoading ? 'Loading vehicles...' : 'Search by year, make, model, stock # or VIN'"
                  label="label"
                  :value="null"
                  :clearable="false"
                  :loading="stockLoading"
                  :options="stockVehicles"
                  @input="pickVehicle"
                ></v-select>
                <button type="button" class="lv-remove" v-if="hasVehicle || draft.stock_no" @click="pickVehicle(null)"><i class="bx bx-trash"></i>Remove vehicle from this lead</button>
              </div>
              <div class="lv-vehicle-main" v-if="hasVehicle">
                <router-link
                  class="lv-photo"
                  :to="{ name: 'inventory-update', params: { id: website.inventory_id } }"
                  exact
                  title="Open vehicle in inventory"
                >
                  <i class="bx bx-car lv-photo-fallback"></i>
                  <img :key="activeImage" :src="activeImage" :alt="vehicleTitle" @error="onImageError" />
                </router-link>
                <div class="lv-vehicle-info">
                  <h3 class="lv-vehicle-title">{{ vehicleTitle }}</h3>
                  <p class="lv-vehicle-trim" v-if="website.trim">{{ website.trim }}</p>
                  <p class="lv-vehicle-ids">
                    <span>Stock: <b>{{ website.stock_no || "—" }}</b></span>
                    <span class="lv-sep"></span>
                    <span>VIN: <b class="lv-mono">{{ website.vin || "—" }}</b></span>
                  </p>
                </div>
              </div>
              <div class="lv-skel-vehicle" v-else-if="loading || vehicleLoading">
                <span class="lv-skel lv-skel-photo"></span>
                <span class="lv-skel"></span>
              </div>
              <div class="lv-empty-state" v-else>
                <i class="bx bx-car"></i>
                <span v-if="draft.stock_no">Stock # <b>{{ draft.stock_no }}</b> is saved on this lead, but it is not in inventory.</span>
                <span v-else>No vehicle is linked to this lead.</span>
              </div>
              <div class="lv-specs" v-if="hasVehicle">
                <div class="lv-spec"><span>Year</span><b>{{ website.year || "—" }}</b></div>
                <div class="lv-spec"><span>Make</span><b>{{ website.make || "—" }}</b></div>
                <div class="lv-spec"><span>Model</span><b>{{ website.model || "—" }}</b></div>
                <div class="lv-spec"><span>Odometer</span><b>{{ website.odometer ? formattedOdometer + " " + (website.km_miles || "") : "—" }}</b></div>
              </div>
            </div>
          </div>

          <!-- Lead Activity & Actions: latest activities, test drive and note of this lead -->
          <div class="lv-card lv-activity">
            <div class="lv-card-header lv-card-header--wrap">
              <h4 class="lv-card-title">Lead Activity &amp; Actions</h4>
              <div class="lv-act-btns">
                <button type="button" class="lv-soft-btn" @click="goTab('generic-view-activities-nav')"><i class="bx bx-plus-circle"></i>Add Activity</button>
                <button type="button" class="lv-soft-btn" @click="goTab('lead-view-notes-nav')"><i class="bx bx-note"></i>Add Note</button>
                <button type="button" class="lv-soft-btn" @click="goTab('lead-view-testdrive-nav')"><i class="bx bx-car"></i>Book Test Drive</button>
                <button type="button" class="lv-soft-btn" @click="goTab('lead-view-testdrive-nav')"><i class="bx bx-calendar"></i>Schedule Appt</button>
              </div>
            </div>
            <div class="lv-act-list" v-if="activityRows.length">
              <div class="lv-act-row" v-for="(row, ri) in activityRows" :key="'act' + ri" :class="{ 'is-sub': !row.group }" @click="goTab(row.tab)">
                <span class="lv-act-group"><template v-if="row.group"><i class="bx" :class="row.icon"></i>{{ row.group }}</template></span>
                <span class="lv-act-ico" :class="row.tone"><i class="bx" :class="row.itemIcon"></i></span>
                <div class="lv-act-text">
                  <b v-if="row.title">{{ row.title }}</b>
                  <span v-if="row.text">{{ row.text }}</span>
                </div>
                <span class="lv-act-when">{{ row.when }}<br /><span>{{ row.by }}</span></span>
                <i class="bx bx-chevron-right lv-act-go"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <!-- Save bar: only while there are unsaved changes -->
    <div v-if="isDirty" class="custom-footer-fixed-action-bar lv-save-bar">
      <span class="lv-save-text">Unsaved changes</span>
      <button type="button" class="btn btn-secondary" :disabled="savingDetails" @click="resetChanges">Cancel</button>
      <button type="button" class="btn btn-primary" :disabled="savingDetails" @click="saveDetails">{{ savingDetails ? "Saving..." : "Save" }}</button>
    </div>
  </div>
</template>
<script>
import { mapGetters, mapActions } from "vuex";
import Inputmask from "inputmask";
import vSelect from "vue-select";
import Toast from "../../../../library/Toast";
import LeadField from "./LeadField.vue";
import LeadTradeIn from "./LeadTradeIn.vue";
import { readLeadDetails, OLD_BIRTH_KEYS } from "./leadFields";

const NO_VEHICLE = {
  inventory_id: "",
  images: [],
  vin: "",
  year: "",
  make: "",
  model: "",
  trim: "",
  stock_no: "",
  odometer: "",
  km_miles: "",
};

export default {
  props: {
    id: { required: true },
    allUsers: { required: true },
    time_zone: String,
    // { activities, testdrives, notes } of this lead, collected by LeadViewMaster from the other tabs
    recent: { type: Object, default: () => ({ activities: [], testdrives: [], notes: [] }) },
  },
  name: "LeadView",
  components: { "v-select": vSelect, LeadField, LeadTradeIn },
  data() {
    return {
      loading: true,
      vehicleLoading: false,
      openDd: null,
      saving: { assignee: false, status: false, source: false, type: false },
      leadTypes: ["Sales", "Service", "Finance", "Trade-In"],
      moreOpen: true,
      mainFields: [
        { key: "first_name", label: "First Name", type: "text", required: true },
        { key: "last_name", label: "Last Name", type: "text" },
        { key: "phone", label: "Phone", type: "tel", required: true },
        { key: "email", label: "Email", type: "email", required: true },
      ],
      // ---- Editing: "draft" is what the fields show, "saved" is what the server has.
      // They differ = unsaved changes. saveDetails() sends the difference.
      ready: false,
      detailsUnreadable: false,
      details: readLeadDetails(null),
      draft: { first_name: "", last_name: "", phone: "", email: "", inventory_id: "", stock_no: "", extra: readLeadDetails(null).values },
      saved: null,
      savedVehicle: null,
      savingDetails: false,
      errors: {},
      // ---- Vehicle search
      pickerOpen: false,
      stockLoading: false,
      stockVehicles: [],
      active_image: 0,
      website: {
        placeholder: "",
        ...NO_VEHICLE,
      },
      form: {
        first_name: "",
        last_name: "",
        phone: "",
        email: "",
        inventory_id: "",
        stock_no: "",
        source: "",
        status: "",
        other_data: "",
        assignee: "",
        created_at: "",
        updated_at: "",
      },
    };
  },
  computed: {
    // Rows of "Lead Activity & Actions": two latest activities, latest test drive, latest note
    activityRows() {
      const { activities, testdrives, notes } = this.recent;
      const rows = [];
      const icons = { Appointment: ["bx-calendar", "is-blue"], Log: ["bx-phone-call", "is-green"] };
      activities.slice(0, 2).forEach((a, i) => {
        const [itemIcon, tone] = icons[a.activity_type] || ["bx-task", "is-green"];
        rows.push({
          group: i === 0 ? `Activities (${activities.length})` : "",
          icon: "bx-pulse",
          tab: "generic-view-activities-nav",
          tone,
          itemIcon,
          title: a.title || a.activity_type,
          text: this.shortText(a.description),
          when: this.localDate(a.start_date),
          by: this.userName(a.assignee),
        });
      });
      testdrives.slice(0, 1).forEach((t) => {
        rows.push({
          group: `Test Drives (${testdrives.length})`,
          icon: "bx-car",
          tab: "lead-view-testdrive-nav",
          tone: "is-purple",
          itemIcon: "bx-car",
          title: t.status ? "Test Drive - " + t.status : "Test Drive",
          text: t.vehicle || "",
          when: this.localDate(t.created_at && t.created_at.date ? t.created_at.date : t.created_at),
          by: "",
        });
      });
      notes.slice(0, 1).forEach((n) => {
        rows.push({
          group: `Notes (${notes.length})`,
          icon: "bx-note",
          tab: "lead-view-notes-nav",
          tone: "is-grey",
          itemIcon: "bx-note",
          title: n.title || "",
          text: this.shortText(n.description),
          when: this.localDate(n.created_at),
          by: this.userName(n.user_id),
        });
      });
      return rows;
    },
    isDirty() {
      return this.saved !== null && JSON.stringify(this.draft) !== JSON.stringify(this.saved);
    },
    leadType() {
      return (this.form.other_data && this.form.other_data.lead_type) || "";
    },
    ...mapGetters("leadResponse", ["getLeadStatuses", "getLeadSources"]),
    sourceOptions() {
      const list = Array.isArray(this.getLeadSources) ? [...this.getLeadSources] : [];
      if (this.form.source && !list.includes(this.form.source)) list.unshift(this.form.source);
      return list;
    },
    statusOptions() {
      const list = Array.isArray(this.getLeadStatuses) ? [...this.getLeadStatuses] : [];
      if (this.form.status && !list.includes(this.form.status)) list.unshift(this.form.status);
      return list;
    },
    leadName() {
      return this.form.last_name
        ? this.form.first_name + " " + this.form.last_name
        : this.form.first_name;
    },
    phoneFormat() {
      var x = this.form.phone
        .replace(/\D/g, "")
        .match(/(\d{0,3})(\d{0,3})(\d{0,4})/);
      return !x[2] ? x[1] : "(" + x[1] + ") " + x[2] + (x[3] ? "-" + x[3] : "");
    },
    assigneeName() {
      if (!this.form.assignee) return "Unassigned";
      return (
        this.$helpers.assigneeName(this.allUsers, this.form.assignee) ||
        "Unassigned"
      );
    },
    createdAt() {
      return this.$helpers.changeUTCtoLocalDate(
        this.form.created_at,
        "MM/DD/YYYY hh:mm:ss A",
        this.time_zone
      );
    },
    updatedAt() {
      if (!this.form.updated_at) return "";
      return this.$helpers.changeUTCtoLocalDate(
        this.form.updated_at,
        "MM/DD/YYYY hh:mm:ss A",
        this.time_zone
      );
    },
    initials() {
      const letters =
        String(this.form.first_name || "").trim().charAt(0) +
        String(this.form.last_name || "").trim().charAt(0);
      return letters ? letters.toUpperCase() : "?";
    },
    avatarStyle() {
      const palette = [
        ["#e6efff", "#2f62d6"],
        ["#e3f6e8", "#1e8a43"],
        ["#fff3d1", "#a26a00"],
        ["#efe8ff", "#6b46c1"],
        ["#def6f3", "#11806f"],
        ["#fde6ef", "#b83268"],
      ];
      const value = String(this.leadName || "");
      let hash = 0;
      for (let i = 0; i < value.length; i++) {
        hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
      }
      const [background, color] = palette[hash % palette.length];
      return { background, color };
    },
    statusPillClass() {
      const value = String(this.form.status || "").toLowerCase();
      if (value === "won") return "lv-pill--green";
      if (value === "new") return "lv-pill--blue";
      if (value.includes("appointment")) return "lv-pill--purple";
      if (value.includes("junk") || value.includes("lost")) return "lv-pill--red";
      if (value.includes("interested") || value.includes("follow up"))
        return "lv-pill--amber";
      if (value === "contacted" || value.includes("future"))
        return "lv-pill--teal";
      return "lv-pill--gray";
    },
    priceAdvisory() {
      const data = this.form.other_data;
      return data && typeof data === "object" && data.price_advisory
        ? data.price_advisory
        : "";
    },
    hasVehicle() {
      return Boolean(this.website.inventory_id);
    },
    vehicleTitle() {
      return [this.website.year, this.website.make, this.website.model]
        .filter((part) => part)
        .join(" ");
    },
    activeImage() {
      return this.website.images.length
        ? this.website.images[this.active_image] || this.website.images[0]
        : this.website.placeholder;
    },
    formattedOdometer() {
      const value = parseInt(String(this.website.odometer || "").replace(/\D/g, ""));
      return isNaN(value) ? this.website.odometer || "—" : value.toLocaleString();
    },
  },
  watch: {
    // the Save bar covers the bottom of the screen: pin the columns above it
    isDirty() {
      this.$nextTick(() => this._stickyUpdate && this._stickyUpdate());
    },
  },
  methods: {
    // ---- Editing the lead ------------------------------------------------------------
    copy(value) {
      return JSON.parse(JSON.stringify(value));
    },
    // Fill the fields from the lead (this.form)
    startEditing() {
      const text = (value) => (value === null || value === undefined ? "" : String(value));
      this.details = readLeadDetails(this.form.other_data, this.form.source);
      if (this.detailsUnreadable) {
        this.details.contactRows = [];
        this.details.moreGroups = [];
      }
      this.draft = {
        first_name: text(this.form.first_name),
        last_name: text(this.form.last_name),
        phone: text(this.form.phone),
        email: text(this.form.email),
        inventory_id: text(this.form.inventory_id),
        stock_no: text(this.form.stock_no),
        extra: this.details.values,
      };
      this.saved = this.copy(this.draft);
      this.errors = {};
      this.ready = true;
      this.$nextTick(this.maskPhones);
    },
    // (999) 999-9999 while typing. A longer number (other country) stays as it is
    maskPhones() {
      ["phone", "home_phone", "work_phone"].forEach((key) => {
        const input = document.getElementById("lead-" + key);
        const digits = String((key === "phone" ? this.draft.phone : this.draft.extra[key]) || "").replace(/\D/g, "");
        if (input && !input.inputmask && (digits.length === 0 || digits.length === 10))
          Inputmask({ mask: "(999) 999-9999", autoUnmask: true, showMaskOnHover: false }).mask(input);
      });
    },
    clearError(key) {
      if (this.errors[key]) this.errors = { ...this.errors, [key]: "" };
    },
    resetChanges() {
      this.draft = this.copy(this.saved);
      this.website = { ...this.website, ...(this.savedVehicle || NO_VEHICLE) };
      this.active_image = 0;
      this.pickerOpen = false;
      this.errors = {};
    },
    // Only the extra details that changed: { key: new value }, null removes a key
    changedExtra() {
      const { extra } = this.draft;
      const changes = {};
      Object.keys(extra).forEach((key) => {
        if (extra[key] !== this.saved.extra[key]) changes[key] = extra[key] === "" ? null : extra[key];
      });
      if ("birthdate" in changes) {
        OLD_BIRTH_KEYS.forEach((key) => {
          if (this.form.other_data && key in this.form.other_data) changes[key] = null;
        });
      }
      return changes;
    },
    // What the Save button sends
    detailsToSave() {
      const data = { form_id: 1 };
      ["first_name", "last_name", "phone", "email"].forEach((key) => {
        data[key] = this.draft[key].trim();
      });
      ["source", "status", "assignee"].forEach((key) => {
        if (this.form[key]) data[key] = this.form[key];
      });
      if (this.draft.stock_no !== this.saved.stock_no || this.draft.inventory_id !== this.saved.inventory_id) {
        data.stock_no = this.draft.stock_no;
        data.inventory_id = this.draft.inventory_id;
      }
      const extra = this.changedExtra();
      if (Object.keys(extra).length) data.extra_data = JSON.stringify(extra);
      return data;
    },
    saveDetails() {
      if (this.savingDetails || !this.isDirty) return;
      const data = this.detailsToSave();
      const sent = this.copy(this.draft);
      const extra = this.changedExtra();
      const formData = new FormData();
      Object.keys(data).forEach((key) => formData.append(key, data[key]));

      this.savingDetails = true;
      this.errors = {};
      const toast = new Toast("Updating lead ...");
      toast.fire();
      axios({
        method: "post",
        url: window.location.origin + "/api/business/leads/responses/update/" + this.id,
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
        .then(({ data: response }) => {
          if (!response || !response.success) throw new Error("not saved");
          ["first_name", "last_name", "phone", "email", "inventory_id", "stock_no"].forEach((key) => {
            this.form[key] = sent[key];
          });
          this.applyExtra(extra);
          this.saved = sent;
          this.savedVehicle = { ...this.website };
          this.pickerOpen = false;
          toast.success("Lead updated successfully.");
          toast.close();
          this.leadChanged();
        })
        .catch(({ response }) => {
          const errors = response && response.data && response.data.errors;
          this.errors = errors && typeof errors === "object" ? errors : {};
          // errors of fields that are not on this page are told in the message
          const shown = this.mainFields.map((field) => field.key);
          const other = typeof errors === "string" ? [errors] : Object.keys(this.errors).filter((key) => !shown.includes(key)).map((key) => this.errors[key]);
          toast.fail(other.length ? other.join(" ") : Object.keys(this.errors).length ? "Please check the marked fields." : "There was some error updating the lead");
          toast.close();
        })
        .finally(() => {
          this.savingDetails = false;
        });
    },
    // Keep our copy of other_data the same as the server's after a save
    applyExtra(changes) {
      const current = this.form.other_data;
      const next = current && typeof current === "object" && !Array.isArray(current) ? { ...current } : {};
      Object.keys(changes).forEach((key) => {
        if (changes[key] === null) delete next[key];
        else next[key] = changes[key];
      });
      this.form.other_data = next;
    },
    // Page header, the other tabs and the leads list show these too
    leadChanged() {
      this.form.updated_at = new Date().toISOString().slice(0, 19).replace("T", " ");
      Event.fire("get_lead_email", this.form.email);
      Event.fire("get_lead_phone", this.form.phone);
      Event.fire("get_lead_name", this.leadName);
      this.fireHeader();
      this.commitOnlyEntities();
    },
    warnBeforeClosing(event) {
      if (!this.isDirty) return;
      event.preventDefault();
      event.returnValue = "";
    },
    // ---- Vehicle of interest: search the in-stock vehicles ------------------------------
    togglePicker() {
      this.pickerOpen = !this.pickerOpen;
      if (this.pickerOpen && !this.stockVehicles.length) this.loadStockVehicles();
    },
    loadStockVehicles() {
      if (this.stockLoading) return;
      this.stockLoading = true;
      axios({
        method: "get",
        url: window.location.origin + "/api/website/inventory?zm_status[]=instock&paginate=false&column=year&order=DESC",
      })
        .then(({ data }) => {
          this.stockVehicles = Object.values(data.inventory || {}).map((vehicle) => ({
            ...vehicle,
            label:
              [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(" ") +
              [vehicle.stock_no, vehicle.vin].filter(Boolean).map((text) => " · " + text).join(""),
          }));
        })
        .catch(() => {
          const toast = new Toast("Could not load the vehicles");
          toast.fire();
          toast.fail("Could not load the vehicles");
          toast.close();
        })
        .finally(() => {
          this.stockLoading = false;
        });
    },
    // Shown at once, saved with the Save button. null = no vehicle
    pickVehicle(vehicle) {
      this.draft.inventory_id = vehicle ? String(vehicle.inventory_id) : "";
      this.draft.stock_no = vehicle ? String(vehicle.stock_no || "") : "";
      this.showVehicle(vehicle);
      this.pickerOpen = false;
    },
    showVehicle(vehicle) {
      const shown = { ...NO_VEHICLE };
      Object.keys(NO_VEHICLE).forEach((key) => {
        if (vehicle && key !== "images") shown[key] = vehicle[key];
      });
      this.website = { ...this.website, ...shown };
      this.active_image = 0;
      if (!vehicle || !vehicle.image_urls) return Promise.resolve();
      // the CDN host is loaded asynchronously: wait for it before building relative URLs
      return this.ensureCdn().then((cdn) => {
        if (this.website.inventory_id === vehicle.inventory_id) this.website.images = this.parseImageUrls(vehicle.image_urls, cdn);
      });
    },
    // ---- Sticky columns (Overview) -------------------------------------------------
    // Each column pins when its bottom reaches the bottom of the screen (or its top reaches
    // the tab bar if it is shorter than the screen). So when the right column is fully
    // scrolled it stays put and the left column keeps scrolling, and the other way round.
    setupStickyColumns() {
      this._stickyUpdate = () => {
        const cols = document.querySelectorAll("#lead-view-main.lv-page .lv-col");
        if (!cols.length) return;
        // The page scrolls inside .zd-lead-detail-body (below the tab bar), not the window,
        // so the pin position is measured against that box.
        const scroller = cols[0].closest(".zd-lead-detail-body");
        const viewHeight = scroller ? scroller.clientHeight : window.innerHeight;
        const gap = 16;
        cols.forEach((col) => {
          const h = col.offsetHeight;
          const bottomGap = this.isDirty ? 80 : gap; // room for the Save bar
          const top = Math.min(gap, viewHeight - h - bottomGap);
          col.style.setProperty("--lv-sticky-top", top + "px");
        });
      };
      window.addEventListener("resize", this._stickyUpdate);
      if (window.ResizeObserver) {
        this._stickyObserver = new ResizeObserver(this._stickyUpdate);
        this.$nextTick(() => {
          document
            .querySelectorAll("#lead-view-main.lv-page .lv-col")
            .forEach((c) => this._stickyObserver.observe(c));
          const scroller = document.querySelector(".zd-lead-detail-body");
          if (scroller) this._stickyObserver.observe(scroller);
          this._stickyUpdate();
        });
      }
    },
    teardownStickyColumns() {
      if (this._stickyUpdate) window.removeEventListener("resize", this._stickyUpdate);
      if (this._stickyObserver) this._stickyObserver.disconnect();
    },
    ...mapActions("leadResponse", ["getLeadConfigurations"]),
    ...mapActions("leadResponseView", ["commitOnlyEntities"]),
    fireHeader() {
      Event.fire("get_lead_header", {
        name: this.leadName,
        initials: this.initials,
        avatarStyle: this.avatarStyle,
        status: this.form.status,
        statusPillClass: this.statusPillClass,
        source: this.form.source,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt,
        assigneeName: this.assigneeName,
        hasAssignee: !!this.form.assignee,
        phone: this.form.phone,
        phoneFormat: this.phoneFormat,
        email: this.form.email,
        loaded: true,
      });
    },
    // The dropdowns on top (assignee, status, source) save at once
    updateField(column, value) {
      const previous = this.form[column];
      if (value === "" || String(value) === String(previous)) return;
      this.form[column] = value;
      this.savePart(column, column, value, () => (this.form[column] = previous));
    },
    // ... and so does Lead Type, which is one of the extra details
    updateLeadType(value) {
      const previous = this.leadType || null;
      if (value === previous) return;
      this.applyExtra({ lead_type: value });
      this.savePart("type", "extra_data", JSON.stringify({ lead_type: value }), () => this.applyExtra({ lead_type: previous }));
    },
    // Trade In popup: only the values that changed. Resolves true when saved
    async saveTradeIn(car) {
      const { keys, values } = this.details.tradeIn;
      const changes = {};
      Object.keys(keys).forEach((field) => {
        if (car[field] !== values[field]) changes[keys[field]] = car[field] || null;
      });
      if (!Object.keys(changes).length) return true;
      const saved = await this.savePart("trade", "extra_data", JSON.stringify(changes), () => {});
      if (saved) {
        this.applyExtra(changes);
        this.details.tradeIn = { keys, values: { ...car } };
      }
      return saved;
    },
    // Saves one part of the lead right away. Resolves true when saved
    savePart(name, column, value, undo) {
      this.saving[name] = true;
      const formData = new FormData();
      formData.append("lead_id", this.id);
      formData.append("column", column);
      formData.append("value", value);
      const toast = new Toast("Updating lead ...");
      toast.fire();
      return axios({
        method: "post",
        url: window.location.origin + "/api/business/leads/responses/partial/update",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
        .then(({ data }) => {
          toast.success((data && data.success) || "Lead updated successfully.");
          toast.close();
          this.fireHeader();
          this.commitOnlyEntities();
          return true;
        })
        .catch(() => {
          undo(); // roll back
          toast.fail("There was some error updating the lead");
          toast.close();
          return false;
        })
        .finally(() => {
          this.saving[name] = false;
        });
    },
    toggleDd(key) {
      if (this.saving[key] || !this.ready || (key === "type" && this.detailsUnreadable)) return;
      this.openDd = this.openDd === key ? null : key;
    },
    closeDd() {
      this.openDd = null;
    },
    ddOptions(key) {
      if (key === "assignee")
        return (this.allUsers || []).map((u) => ({ value: String(u.user_id), label: u.name }));
      const list = key === "status" ? this.statusOptions : key === "source" ? this.sourceOptions : this.leadTypes;
      return list.map((v) => ({ value: v, label: v }));
    },
    isSelected(key, value) {
      const cur =
        key === "assignee" ? this.form.assignee : key === "status" ? this.form.status : key === "source" ? this.form.source : this.leadType;
      return String(cur || "") === String(value);
    },
    pickDd(key, value) {
      this.openDd = null;
      if (key === "type") {
        this.updateLeadType(value);
        return;
      }
      this.updateField(key, value);
    },
    userName(id) {
      return id ? this.$helpers.assigneeName(this.allUsers, id) || "" : "";
    },
    localDate(date) {
      return date ? this.$helpers.changeUTCtoLocalDate(date, "MMM D, YYYY h:mm A", this.time_zone) || "" : "";
    },
    shortText(text) {
      return this.$helpers.truncate(String(text || ""), 120, "...");
    },
    goTab(navId) {
      const el = document.getElementById(navId);
      if (el) el.click();
    },
    onImageError(event) {
      // try the placeholder once; if that fails too, hide the broken image (the car icon shows instead)
      if (
        this.website.placeholder &&
        event.target.src !== this.website.placeholder &&
        !event.target.dataset.fallback
      ) {
        event.target.dataset.fallback = "1";
        event.target.src = this.website.placeholder;
      } else {
        event.target.style.display = "none";
      }
    },
    getPlaceholder() {
      axios({
        method: "get",
        url: window.location.origin + "/api/website/image/placeholder/",
      }).then(({ data }) => {
        this.website.placeholder = data.image_url;
        this.website.placeholder = this.$helpers.parseAbsoluteOrRelativeUrl(
          window.global.cdn,
          this.website.placeholder
        );
      });
    },
    /* resolves with the image CDN base URL, fetching it if the app has not loaded it yet */
    ensureCdn() {
      if (window.global && window.global.cdn) return Promise.resolve(window.global.cdn);
      return axios({ method: "get", url: window.location.origin + "/api/admin/get/cdn" })
        .then(({ data }) => {
          window.global = window.global || {};
          window.global.cdn = data.name;
          return data.name;
        })
        .catch(() => "");
    },
    /* "a.jpg; b.jpg", "a.jpg, b.jpg" or relative paths -> clean absolute URLs */
    parseImageUrls(raw, cdn) {
      let parts = String(raw || "").split(";");
      if (parts.length === 1) parts = parts[0].split(/,\s*(?=https?:\/\/)/);
      const base = String(cdn || "").replace(/\/+$/, "");
      return parts
        .map((u) => u.trim())
        .filter(Boolean)
        .map((u) => {
          if (/^https?:\/\//i.test(u)) return u;
          if (u.startsWith("//")) return window.location.protocol + u;
          return base + "/" + u.replace(/^\/+/, "");
        });
    },
    findByStockNumber(stock_no) {
      this.vehicleLoading = true;
      axios({
        method: "get",
        url:
          window.location.origin +
          "/api/website/inventory?zm_stock_no[]=" +
          stock_no,
      })
        .then(({ data }) => {
          if (data.hasOwnProperty("inventory")) {
            if (data["inventory"].hasOwnProperty("0")) {
              const vehicle = data["inventory"]["0"];
              return this.showVehicle(vehicle).then(() => {
                this.savedVehicle = { ...this.website };
              });
            }
          }
        })
        .catch(() => {})
        .finally(() => {
          this.vehicleLoading = false;
        });
    },
    getLeadResponse(id) {
      const vm = this;
      axios({
        method: "get",
        url: window.location.origin + "/api/leads/responses/show/" + id,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.loading = false;
          this.form = data;
          try {
            this.form.other_data = JSON.parse(data["other_data"] || "null");
          } catch (e) {
            this.form.other_data = null;
            this.detailsUnreadable = true;
          }
          this.startEditing();
          if (data["stock_no"] != "" && data["stock_no"] != null) {
            this.findByStockNumber(data["stock_no"]);
          }

          Event.fire("get_lead_email", vm.form.email);
          Event.fire("get_lead_phone", vm.form.phone);
          Event.fire("get_lead_converted_flag", data["is_converted"]);
          Event.fire("get_lead_name", vm.leadName);
          Event.fire("get_lead_header", {
            name: vm.leadName,
            initials: vm.initials,
            avatarStyle: vm.avatarStyle,
            status: vm.form.status,
            statusPillClass: vm.statusPillClass,
            source: vm.form.source,
            createdAt: vm.createdAt,
            updatedAt: vm.updatedAt,
            assigneeName: vm.assigneeName,
            hasAssignee: !!vm.form.assignee,
            phone: vm.form.phone,
            phoneFormat: vm.phoneFormat,
            email: vm.form.email,
            loaded: true,
          });
        })
        .catch(({ response }) => {
          this.loading = false;
          Event.fire("get_lead_header", { loaded: true });
          let error = "There were some errors in retrieving the lead";
          const toast = new Toast(error);
          toast.fire();
          toast.fail(error);
          toast.close();
        });
    },
  },
  mounted() {
    document.addEventListener("click", this.closeDd);
    window.addEventListener("beforeunload", this.warnBeforeClosing);
    this.setupStickyColumns();
    this.getLeadConfigurations();
    this.getPlaceholder();
    this.getLeadResponse(this.id);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.closeDd);
    window.removeEventListener("beforeunload", this.warnBeforeClosing);
    this.teardownStickyColumns();
    Event.vue.$off("save_complete", null);
    Event.vue.$off("save_lead", null);
    Event.vue.$off("get_lead_email", null);
    Event.vue.$off("get_lead_phone", null);
    Event.vue.$off("get_lead_name", null);
    Event.vue.$off("get_lead_converted_flag", null);
    Event.vue.$off("get_lead_header", null);
  },
};
</script>
<style lang="scss">
/* ==========================================================================
   Lead detail - Overview tab. Scoped to #lead-view-main.lv-page (the Notes,
   Email and Attachments tabs reuse the #lead-view-main id, so the class matters).
   ========================================================================== */
#lead-view-main.lv-page {
  --lv-border: #e2e8f0;
  --lv-surface: #ffffff;
  --lv-text: #0f172a;
  --lv-text-2: #334155;
  --lv-muted: #64748b;
  --lv-bg: #f8fafc;
  --lv-primary: #2563eb;
  --lv-primary-soft: #eaf1ff;
  padding: 16px 20px 24px;
  color: var(--lv-text);

  .lv-layout {
    display: grid;
    grid-template-columns: minmax(360px, 0.95fr) minmax(0, 1.3fr);
    gap: 16px;
    align-items: start;
  }
  .lv-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
    /* sticky columns: see setupStickyColumns() in the script */
    align-self: start;
    position: sticky;
    top: var(--lv-sticky-top, 16px);
  }

  /* ---------- cards ---------- */
  .lv-card {
    background: var(--lv-surface);
    border: 1px solid var(--lv-border);
    border-radius: 14px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    min-width: 0;
  }
  .lv-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: 52px;
    padding: 8px 16px;
    border-bottom: 1px solid #eef2f6;
    &.lv-card-header--wrap {
      flex-wrap: wrap;
    }
  }
  .lv-card-title {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 16.15px;
    font-weight: 700;
    white-space: nowrap;
    color: var(--lv-text);
    i {
      font-size: 22px;
      color: var(--lv-primary);
    }
  }
  .lv-soft-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border: 1px solid #d6e3fb;
    border-radius: 9px;
    background: var(--lv-primary-soft);
    color: var(--lv-primary);
    font-size: 13.12px;
    font-weight: 600;
    line-height: 1.2;
    white-space: nowrap;
    cursor: pointer;
    text-decoration: none;
    i {
      font-size: 16px;
    }
    &:hover {
      background: #dbe8ff;
      color: var(--lv-primary);
    }
  }
  /* ---------- label-left form rows ---------- */
  .lv-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px 16px;
  }
  .lv-frow {
    display: grid;
    grid-template-columns: 124px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
  }
  .lv-flabel {
    font-size: 14.13px;
    font-weight: 500;
    color: var(--lv-text);
    line-height: 1.25;
  }
  .lv-req {
    color: #ef4444;
  }
  .lv-fcell {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .lv-fcell--wrap {
    flex-wrap: wrap;
  }
  .lv-frow--top {
    align-items: start;
    .lv-flabel {
      padding-top: 10px;
    }
  }
  .lv-fields {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }
  .lv-frow .lv-flabel {
    margin: 0;
    text-transform: none;
    &::first-letter {
      text-transform: uppercase;
    }
  }
  .lv-input,
  .lv-frow .zd-sel-btn {
    height: 40px;
    border: 1px solid var(--lv-border);
    border-radius: 9px;
    background-color: #ffffff;
    font-size: 14.6px;
    color: var(--lv-text);
    transition: border-color 0.15s, box-shadow 0.15s;
    &:hover {
      border-color: #cbd5e1;
    }
    &:focus {
      outline: 0;
      border-color: var(--lv-primary);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
    }
  }
  .lv-input {
    flex: 1 1 0;
    min-width: 0;
    width: 100%;
    padding: 0 12px;
    font-family: inherit;
    &::placeholder {
      color: #a3acbb;
    }
    &.is-invalid {
      border-color: #e05252;
    }
    &:disabled {
      background-color: #f8fafc;
      color: var(--lv-muted);
    }
  }
  .lv-input--area {
    height: auto;
    min-height: 84px;
    padding: 9px 12px;
    line-height: 1.45;
    resize: vertical;
  }
  .lv-error {
    flex: 0 0 100%;
    font-size: 13.12px;
    color: #c23434;
  }
  .lv-note {
    margin: 12px 0 0;
    font-size: 13.615px;
    color: var(--lv-muted);
  }
  .lv-subtitle {
    margin: 6px 0 0;
    font-size: 14.13px;
    font-weight: 700;
    color: var(--lv-text);
  }
  .lv-fbox {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    height: 40px;
    padding: 0 12px;
    border: 1px solid var(--lv-border);
    border-radius: 9px;
    background: #ffffff;
    font-size: 14.6px;
    color: var(--lv-text);
    i {
      color: #475569;
      font-size: 20px;
    }
  }
  .lv-fv {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .lv-truncate {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    display: block;
  }
  .lv-ext-link {
    color: var(--lv-primary);
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .lv-fbtn {
    flex: 0 0 38px;
    width: 38px;
    height: 38px;
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    &.lv-fbtn--green {
      background: #e3f6e8;
      color: #1e8a43;
    }
  }
  .lv-seg {
    flex: 1 1 auto;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    border: 1px solid var(--lv-border);
    border-radius: 9px;
    overflow: hidden;
    .lv-seg-item {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 38px;
      padding: 0;
      border: 0;
      background: #ffffff;
      cursor: pointer;
      font-size: 14.13px;
      color: var(--lv-text);
      border-left: 1px solid var(--lv-border);
      &:first-child {
        border-left: 0;
      }
      &:hover {
        background: #f8fafc;
      }
      &.is-active {
        background: var(--lv-primary);
        color: #ffffff;
      }
    }
  }

  /* ---------- More details ---------- */
  .lv-more {
    padding: 0 16px 16px;
  }
  .lv-more-head {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border: 0;
    border-radius: 10px;
    background: #f1f5f9;
    font-size: 16.15px;
    font-weight: 700;
    color: var(--lv-text);
    cursor: pointer;
    i {
      font-size: 22px;
    }
  }
  .lv-more .lv-form {
    padding: 12px 0 0;
  }
  .lv-more .lv-frow {
    grid-template-columns: 124px minmax(0, 1fr);
  }
  .lv-advisory {
    padding-top: 6px;
    .lv-subtitle {
      margin-bottom: 6px;
    }
    .lv-advisory-body {
      font-size: 14.13px;
      color: var(--lv-text-2);
    }
  }

  /* ---------- top strip ---------- */
  .lv-strip {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    padding: 10px 6px;
  }
  .lv-strip-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 12px;
    min-width: 0;
    border-left: 1px solid #eef2f6;
    &:first-child {
      border-left: 0;
    }
  }
  .lv-strip-icon {
    flex: 0 0 auto;
    color: #475569;
    font-size: 22px;
    display: inline-flex;
  }
  .lv-strip-body {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
    .lv-fbox {
      height: 34px;
      padding: 0 8px;
      border-color: transparent;
      background: #f8fafc;
      font-size: 14.13px;
    }
  }
  .lv-fbox--edit {
    position: relative;
    cursor: pointer;
    &:hover {
      box-shadow: inset 0 0 0 1px #cbd5e1;
    }
    &.lv-saving {
      opacity: 0.6;
      cursor: progress;
    }
    &.lv-open {
      box-shadow: inset 0 0 0 1px var(--lv-primary);
    }
    .lv-dd-menu {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      min-width: 100%;
      width: max-content;
      max-width: 280px;
      max-height: 260px;
      overflow-y: auto;
      margin: 0;
      padding: 6px;
      list-style: none;
      background: #ffffff;
      border: 1px solid var(--lv-border);
      border-radius: 10px;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.16);
      z-index: 60;
      color: var(--lv-text);
      font-weight: 500;
      li {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        border-radius: 7px;
        font-size: 14.13px;
        cursor: pointer;
        white-space: nowrap;
        i {
          font-size: 18px;
          color: transparent;
        }
        &:hover {
          background: #f1f5f9;
        }
        &.is-selected {
          background: #eaf1ff;
          color: #1d4ed8;
          i {
            color: #1d4ed8;
          }
        }
      }
    }
  }
  .lv-strip-label {
    font-size: 13.12px;
    color: var(--lv-muted);
  }
  .lv-fbox--status {
    font-weight: 600;
    &.lv-pill--blue {
      background: #eaf1ff;
      color: #1d4ed8;
      i { color: #1d4ed8; }
    }
    &.lv-pill--green {
      background: #e3f6e8;
      color: #1e8a43;
    }
    &.lv-pill--purple {
      background: #efe8ff;
      color: #6b46c1;
    }
    &.lv-pill--red {
      background: #fde6e6;
      color: #c23434;
    }
    &.lv-pill--amber {
      background: #fff3d1;
      color: #a26a00;
    }
    &.lv-pill--teal {
      background: #def6f3;
      color: #11806f;
    }
  }

  /* ---------- trade in + vehicle ---------- */
  .lv-pair {
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.3fr);
    gap: 16px;
    align-items: stretch;
  }
  .lv-trade-empty {
    margin: 14px 16px 16px;
    min-height: 130px;
    border: 1.5px dashed #cbd5e1;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: var(--lv-muted);
    font-size: 14.13px;
    i {
      font-size: 34px;
      color: #94a3b8;
    }
  }
  .lv-picker {
    padding: 14px 16px 0;
    .vs__dropdown-toggle {
      min-height: 40px;
      padding: 0 6px;
      border: 1px solid var(--lv-border);
      border-radius: 9px;
      background: #ffffff;
    }
    .vs--open .vs__dropdown-toggle {
      border-color: var(--lv-primary);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
    }
    .vs__search {
      margin: 0;
      font-size: 14.13px;
      color: var(--lv-text);
      &::placeholder {
        color: #a3acbb;
      }
    }
    .vs__dropdown-menu {
      margin-top: 6px;
      padding: 6px;
      border: 1px solid var(--lv-border);
      border-radius: 10px;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.16);
    }
    .vs__dropdown-option {
      padding: 8px 10px;
      border-radius: 7px;
      font-size: 14.13px;
      white-space: normal;
      color: var(--lv-text);
    }
    .vs__dropdown-option--highlight {
      background: #eaf1ff;
      color: #1d4ed8;
    }
  }
  .lv-remove {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: 8px;
    padding: 0;
    border: 0;
    background: transparent;
    font-size: 13.12px;
    font-weight: 600;
    color: #c23434;
    cursor: pointer;
    i {
      font-size: 16px;
    }
    &:hover {
      text-decoration: underline;
    }
  }
  .lv-vehicle-main {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 16px 6px;
  }
  .lv-photo {
    position: relative;
    flex: 0 0 120px;
    height: 80px;
    border-radius: 10px;
    overflow: hidden;
    background: #eef2f7;
    display: block;
    img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .lv-photo-fallback {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 34px;
      color: #cbd5e1;
    }
  }
  .lv-vehicle-info {
    min-width: 0;
  }
  .lv-vehicle-title {
    margin: 0;
    font-size: 16.15px;
    font-weight: 700;
    color: var(--lv-text);
  }
  .lv-vehicle-trim {
    margin: 2px 0 0;
    font-size: 14.13px;
    color: var(--lv-text-2);
  }
  .lv-vehicle-ids {
    margin: 6px 0 0;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 10px;
    font-size: 13.12px;
    color: var(--lv-muted);
    b {
      color: var(--lv-text-2);
      font-weight: 600;
    }
    .lv-sep {
      width: 1px;
      height: 12px;
      background: #cbd5e1;
    }
  }
  .lv-specs {
    display: flex;
    justify-content: space-between;
    gap: 4px;
    margin: 8px 16px 14px;
    padding-top: 10px;
    border-top: 1px solid #eef2f6;
  }
  .lv-spec {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 0 8px;
    flex: 0 1 auto;
    border-left: 1px solid #eef2f6;
    &:first-child {
      border-left: 0;
      padding-left: 0;
    }
    span {
      font-size: 12.11px;
      color: var(--lv-muted);
    }
    b {
      font-size: 14.13px;
      font-weight: 600;
      color: var(--lv-text);
      overflow-wrap: break-word;
      line-height: 1.25;
    }
  }
  .lv-empty-state {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 28px 16px;
    color: var(--lv-muted);
    font-size: 14.13px;
    i {
      font-size: 34px;
      color: #94a3b8;
    }
  }

  /* ---------- activity ---------- */
  .lv-act-btns {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .lv-act-list {
    padding: 4px 16px 10px;
  }
  .lv-act-row {
    display: grid;
    grid-template-columns: 180px 44px minmax(0, 1fr) auto 18px;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
    border-top: 1px solid #eef2f6;
    cursor: pointer;
    &:first-child,
    &.is-sub {
      border-top: 0;
    }
  }
  .lv-act-group {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 14.13px;
    font-weight: 700;
    color: var(--lv-text);
    i {
      font-size: 20px;
      color: var(--lv-primary);
    }
  }
  .lv-act-ico {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    &.is-green { background: #e3f6e8; color: #1e8a43; }
    &.is-blue { background: #eaf1ff; color: #2563eb; }
    &.is-purple { background: #efe8ff; color: #6b46c1; }
    &.is-grey { background: #f1f5f9; color: #475569; }
  }
  .lv-act-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    b {
      font-size: 14.13px;
      color: var(--lv-text);
    }
    span {
      font-size: 13.12px;
      color: var(--lv-text-2);
    }
  }
  .lv-act-when {
    text-align: right;
    font-size: 13.12px;
    color: var(--lv-text-2);
    white-space: nowrap;
    span {
      color: var(--lv-text);
    }
  }
  .lv-act-go {
    font-size: 22px;
    color: var(--lv-text);
  }

  /* ---------- loading shimmer ---------- */
  .lv-skel {
    display: block;
    height: 18px;
    border-radius: 6px;
    background: linear-gradient(90deg, #eef2f7 25%, #f8fafc 37%, #eef2f7 63%);
    background-size: 400% 100%;
    animation: lv-shimmer 1.3s ease infinite;
  }
  .lv-skel-vehicle {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px 16px;
    .lv-skel-photo {
      height: 90px;
      border-radius: 10px;
    }
  }
  &.is-loading .lv-input,
  &.is-loading .lv-seg,
  &.is-loading .zd-sel-btn {
    background: linear-gradient(90deg, #eef2f7 25%, #f8fafc 37%, #eef2f7 63%) 0 0 / 400% 100% !important;
    animation: lv-shimmer 1.3s ease infinite;
    &::placeholder {
      color: transparent;
    }
    > * {
      visibility: hidden;
    }
  }
  /* room for the Save bar */
  &.has-changes {
    padding-bottom: 84px;
  }
  &.is-loading .lv-fv,
  &.is-loading .lv-strip-body .lv-fv {
    color: transparent;
    border-radius: 6px;
    background: linear-gradient(90deg, #eef2f7 25%, #f8fafc 37%, #eef2f7 63%);
    background-size: 400% 100%;
    animation: lv-shimmer 1.3s ease infinite;
  }

  /* Phone: label above its field */
  @media (max-width: 575.98px) {
    .lv-frow,
    .lv-more .lv-frow {
      grid-template-columns: minmax(0, 1fr);
      gap: 5px;
    }
    .lv-frow--top .lv-flabel {
      padding-top: 0;
    }
  }
  @media (max-width: 1099.98px) {
    .lv-layout {
      grid-template-columns: minmax(0, 1fr);
    }
    /* one column: nothing to pin, or the cards would slide over each other */
    .lv-col {
      position: static;
    }
  }
  @media (max-width: 1499.98px) {
    .lv-strip {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      row-gap: 10px;
    }
    .lv-strip-item:nth-child(3) {
      border-left: 0;
    }
  }
  @media (max-width: 1299.98px) {
    .lv-pair {
      grid-template-columns: minmax(0, 1fr);
    }
    .lv-strip {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      row-gap: 10px;
    }
    .lv-act-row {
      grid-template-columns: 120px 40px minmax(0, 1fr) 18px;
      .lv-act-when {
        display: none;
      }
    }
  }
}
.lv-save-bar .lv-save-text {
  margin-right: auto;
  font-size: 14.13px;
  font-weight: 500;
  color: #475569;
}
@media (max-width: 575.98px) {
  .lv-save-bar.custom-footer-fixed-action-bar {
    padding: 0.65rem 1rem !important;
  }
}
@keyframes lv-shimmer {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}
</style>
