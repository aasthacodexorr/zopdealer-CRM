<template>
  <div
    class="tab-pane active"
    id="lead-view"
    aria-labelledby="lead-view"
    role="tabpanel"
  >
    <section id="lead-view-main" class="lv-page" :class="{ 'is-loading': loading }">
      <div class="lv-layout">
        <!-- ================= LEFT COLUMN ================= -->
        <div class="lv-col lv-col--left">
          <!-- Lead Details -->
          <div class="lv-card">
            <div class="lv-card-header">
              <h4 class="lv-card-title"><i class="bx bx-user"></i>Lead Details</h4>
              <router-link
                class="lv-edit-btn"
                :to="{ name: 'lead-response-update', params: { id: id } }"
                exact
                ><i class="bx bxs-pencil"></i>Edit</router-link
              >
            </div>
            <div class="lv-form">
              <div class="lv-frow">
                <span class="lv-flabel">Full Name <b class="lv-req">*</b></span>
                <div class="lv-fcell">
                  <span class="lv-fbox"><span class="lv-fv">{{ leadName || "—" }}</span></span>
                </div>
              </div>
              <div class="lv-frow">
                <span class="lv-flabel">Phone</span>
                <div class="lv-fcell">
                  <span class="lv-fbox"><span class="lv-fv">{{ phoneFormat || "—" }}</span></span>
                  <a
                    v-if="phoneFormat != ''"
                    class="lv-fbtn lv-fbtn--green"
                    :href="'tel:' + form.phone"
                    title="Call"
                    ><i class="bx bx-phone-call"></i
                  ></a>
                </div>
              </div>
              <div class="lv-frow">
                <span class="lv-flabel">Email</span>
                <div class="lv-fcell">
                  <span class="lv-fbox"><span class="lv-fv lv-truncate" :title="form.email">{{ form.email || "—" }}</span></span>
                  <a
                    v-if="form.email"
                    class="lv-fbtn lv-fbtn--green"
                    :href="'mailto:' + form.email"
                    title="Email"
                    ><i class="bx bx-envelope"></i
                  ></a>
                </div>
              </div>
              <!-- Preview values (not stored on the lead yet) -->
              <div class="lv-frow">
                <span class="lv-flabel">Preferred Contact</span>
                <div class="lv-fcell">
                  <div class="lv-seg">
                    <span class="lv-seg-item is-active"><i class="bx bx-phone-call"></i>Phone</span>
                    <span class="lv-seg-item"><i class="bx bx-envelope"></i>Email</span>
                    <span class="lv-seg-item"><i class="bx bx-message-rounded"></i>Text</span>
                  </div>
                </div>
              </div>
              <div class="lv-frow">
                <span class="lv-flabel">Best Time To Contact</span>
                <div class="lv-fcell">
                  <span class="lv-fbox"><span class="lv-fv">Anytime</span></span>
                </div>
              </div>
              <div class="lv-frow">
                <span class="lv-flabel">Gender</span>
                <div class="lv-fcell">
                  <span class="lv-fbox"><span class="lv-fv">Prefer Not To Say / Other</span></span>
                </div>
              </div>
            </div>

            <!-- More Details (collapsible) -->
            <div class="lv-more">
              <button type="button" class="lv-more-head" @click="moreOpen = !moreOpen">
                <span>More Details</span>
                <i class="bx" :class="moreOpen ? 'bx-chevron-up' : 'bx-chevron-down'"></i>
              </button>
              <div class="lv-form lv-form--compact" v-show="moreOpen">
                <div class="lv-frow" v-for="row in moreRows" :key="row.label">
                  <span class="lv-flabel">{{ row.label }}</span>
                  <div class="lv-fcell">
                    <span class="lv-fbox"><span class="lv-fv">{{ row.value }}</span></span>
                  </div>
                </div>
                <!-- Birth date, month and year on one line -->
                <div class="lv-birth" v-if="birthRows.length">
                  <div class="lv-birth-item" v-for="row in birthRows" :key="row.label">
                    <span class="lv-flabel">{{ row.label }}</span>
                    <span class="lv-fbox"><span class="lv-fv">{{ row.value }}</span></span>
                  </div>
                </div>
                <div class="lv-frow" v-for="entry in otherDataEntries" :key="'other_data_' + entry.key">
                  <span class="lv-flabel text-capitalize">{{ formatHeader(entry.key) }}</span>
                  <div class="lv-fcell">
                    <span class="lv-fbox">
                      <a
                        v-if="entry.isUrl"
                        class="lv-fv lv-ext-link lv-truncate"
                        :href="entry.value"
                        target="_blank"
                        rel="noopener noreferrer"
                        >{{ entry.value }}</a
                      >
                      <span v-else class="lv-fv lv-truncate" :title="entry.value">{{ entry.value }}</span>
                    </span>
                  </div>
                </div>
                <div class="lv-advisory" v-if="priceAdvisory">
                  <h5 class="lv-subtitle text-capitalize">{{ formatHeader("price_advisory") }}</h5>
                  <div class="lv-advisory-body" v-html="priceAdvisory"></div>
                </div>
              </div>
            </div>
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
                <span class="lv-fbox lv-fbox--select lv-fbox--edit" :class="{ 'lv-open': openDd === 'type' }" title="Preview only: Lead Type is not saved yet" @click.stop="toggleDd('type')">
                  <span class="lv-fv">{{ demo.leadType }}</span><i class="bx bx-chevron-down"></i>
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
            <!-- Trade In (preview) -->
            <div class="lv-card lv-trade">
              <div class="lv-card-header">
                <h4 class="lv-card-title"><i class="bx bx-transfer"></i>Trade In</h4>
                <span class="lv-soft-btn">Add Trade</span>
              </div>
              <div class="lv-trade-empty">
                <i class="bx bx-car"></i>
                <span>No trade-in added</span>
              </div>
            </div>

            <!-- Vehicle of Interest -->
            <div class="lv-card lv-vehicle">
              <div class="lv-card-header">
                <h4 class="lv-card-title"><i class="bx bx-car"></i>Vehicle of Interest</h4>
                <router-link
                  class="lv-soft-btn"
                  :to="{ name: 'lead-response-update', params: { id: id } }"
                  exact
                  ><i class="bx bx-transfer-alt"></i>Change Vehicle</router-link
                >
              </div>
              <div class="lv-vehicle-main" v-if="hasVehicle">
                <router-link
                  class="lv-photo"
                  :to="{ name: 'inventory-update', params: { id: form.inventory_id } }"
                  exact
                  title="Open vehicle in inventory"
                >
                  <i class="bx bx-car lv-photo-fallback"></i>
                  <img :src="activeImage" :alt="vehicleTitle" @error="onImageError" />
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
                <span>No vehicle is linked to this lead.</span>
              </div>
              <div class="lv-specs" v-if="hasVehicle">
                <div class="lv-spec"><span>Year</span><b>{{ website.year || "—" }}</b></div>
                <div class="lv-spec"><span>Make</span><b>{{ website.make || "—" }}</b></div>
                <div class="lv-spec"><span>Model</span><b>{{ website.model || "—" }}</b></div>
                <div class="lv-spec"><span>Trim</span><b>{{ website.trim || "—" }}</b></div>
                <div class="lv-spec"><span>Odometer</span><b>{{ website.odometer ? formattedOdometer + " " + (website.km_miles || "") : "—" }}</b></div>
              </div>
            </div>
          </div>

          <!-- Lead Activity & Actions: latest activities, test drive and note of this lead -->
          <div class="lv-card lv-activity">
            <div class="lv-card-header lv-card-header--wrap">
              <h4 class="lv-card-title"><i class="bx bx-bolt-circle"></i>Lead Activity &amp; Actions</h4>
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
  </div>
</template>
<script>
import { mapGetters, mapActions } from "vuex";
import Toast from "../../../../library/Toast";

export default {
  props: {
    id: { required: true },
    allUsers: { required: true },
    time_zone: String,
    // { activities, testdrives, notes } of this lead, collected by LeadViewMaster from the other tabs
    recent: { type: Object, default: () => ({ activities: [], testdrives: [], notes: [] }) },
  },
  name: "LeadView",
  data() {
    return {
      loading: true,
      vehicleLoading: false,
      openDd: null,
      saving: { assignee: false, status: false, source: false },
      leadTypes: ["Sales", "Service", "Finance", "Trade-In"],
      moreOpen: true,
      // PREVIEW values: not stored on the lead yet, shown only to match the design
      demo: {
        leadType: "Sales",
        more: [
          { label: "Vehicle Type", value: "SUV" },
          { label: "Credit Rating", value: "Over 650" },
          { label: "Birth Date", value: "15" },
          { label: "Birth Month", value: "12" },
          { label: "Birth Year", value: "1997" },
        ],
      },
      active_image: 0,
      website: {
        placeholder: "",
        images: [],
        vin: "",
        year: "",
        make: "",
        model: "",
        trim: "",
        stock_no: "",
        odometer: "",
        km_miles: "",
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
    moreRows() {
      return this.demo.more.filter((r) => !/^Birth /.test(r.label));
    },
    birthRows() {
      return this.demo.more.filter((r) => /^Birth /.test(r.label));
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
    /** other_data as a list, skipping empty values and the price advisory (rendered separately) */
    otherDataEntries() {
      const data = this.form.other_data;
      if (!data || typeof data !== "object") return [];
      return Object.keys(data)
        .filter(
          (key) =>
            key !== "price_advisory" && data[key] != null && data[key] !== ""
        )
        .map((key) => {
          const value = this.formatOtherValue(data[key]);
          return { key, value, isUrl: /^https?:\/\/\S+$/i.test(value) };
        });
    },
    priceAdvisory() {
      const data = this.form.other_data;
      return data && typeof data === "object" && data.price_advisory
        ? data.price_advisory
        : "";
    },
    hasVehicle() {
      return this.website.vin != null && this.website.vin != "";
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
  methods: {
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
          const top = Math.min(gap, viewHeight - h - gap);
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
    updateField(column, value) {
      const previous = this.form[column];
      if (value === "" || String(value) === String(previous)) return;
      this.form[column] = value;
      this.saving[column] = true;
      const formData = new FormData();
      formData.append("lead_id", this.id);
      formData.append("column", column);
      formData.append("value", value);
      const toast = new Toast("Updating lead ...");
      toast.fire();
      axios({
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
        })
        .catch(() => {
          this.form[column] = previous; // roll back
          toast.fail("There was some error updating the lead");
          toast.close();
        })
        .finally(() => {
          this.saving[column] = false;
        });
    },
    toggleDd(key) {
      if (this.saving[key]) return;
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
        key === "assignee" ? this.form.assignee : key === "status" ? this.form.status : key === "source" ? this.form.source : this.demo.leadType;
      return String(cur || "") === String(value);
    },
    pickDd(key, value) {
      this.openDd = null;
      if (key === "type") {
        this.demo.leadType = value;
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
    formatHeader(text) {
      return text.replace(/_/g, " ");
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
    getInventory(inventory_id) {
      axios({
        method: "get",
        url:
          window.location.origin +
          "/api/website/inventory/show/" +
          inventory_id,
      }).then(({ data }) => {
        this.website.vin = data.vin;
        this.website.year = data.year;
        this.website.make = data.make;
        this.website.model = data.model;
        this.website.trim = data.trim;
        this.website.odometer = data.odometer;
        this.website.km_miles = data.km_miles;
        this.website.stock_no = data.stock_no;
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
              this.website.vin = data["inventory"]["0"].vin;
              this.website.year = data["inventory"]["0"].year;
              this.website.make = data["inventory"]["0"].make;
              this.website.model = data["inventory"]["0"].model;
              this.website.trim = data["inventory"]["0"].trim;
              this.website.odometer = data["inventory"]["0"].odometer;
              this.website.km_miles = data["inventory"]["0"].km_miles;
              this.website.stock_no = data["inventory"]["0"].stock_no;
              if (data["inventory"]["0"].image_urls != null) {
                const rawUrls = data["inventory"]["0"].image_urls;
                // the CDN host is loaded asynchronously: wait for it before building relative URLs
                this.ensureCdn().then((cdn) => {
                  this.website.images = this.parseImageUrls(rawUrls, cdn);
                  this.active_image = 0;
                  this.website.placeholder =
                    this.website.images[0] || this.website.placeholder;
                });
              }
            }
          }
        })
        .catch(() => {})
        .finally(() => {
          this.vehicleLoading = false;
        });
    },
    getImage(inventory_id) {
      axios({
        method: "get",
        url:
          window.location.origin +
          "/api/website/inventory/images/" +
          inventory_id,
      }).then(({ data }) => {
        if (data.hasOwnProperty("gallery")) {
          if (data["gallery"].length > 0) {
            this.website.placeholder = data["gallery"][0]["image_url"];

            this.website.placeholder = this.$helpers.parseAbsoluteOrRelativeUrl(
              window.global.cdn,
              this.website.placeholder
            );
          }
        }
      });
    },
    // Plain text for the "More Details" values: lists lose their [ ] and quotes
    formatOtherValue(raw) {
      let value = raw;
      if (typeof value === "string" && /^\s*[\[{]/.test(value)) {
        try {
          value = JSON.parse(value);
        } catch (e) {
          return value;
        }
      }
      if (Array.isArray(value)) {
        return value
          .map((v) => (v !== null && typeof v === "object" ? JSON.stringify(v) : String(v)))
          .join(", ");
      }
      if (value !== null && typeof value === "object") return JSON.stringify(value);
      return String(value);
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
          this.form.other_data = JSON.parse(data["other_data"]);
          if (data["stock_no"] != "" && data["stock_no"] != null) {
            this.findByStockNumber(data["stock_no"]);
            //this.getImage(data["inventory_id"]);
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
    this.setupStickyColumns();
    this.getLeadConfigurations();
    this.getPlaceholder();
    this.getLeadResponse(this.id);
  },
  beforeUnmount() {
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
  .lv-soft-btn,
  .lv-edit-btn {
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
  .lv-edit-btn {
    font-size: 14.13px;
    border-color: transparent;
  }

  /* ---------- label-left form rows ---------- */
  .lv-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px 16px;
    &.lv-form--compact {
      padding-top: 10px;
    }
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
      font-size: 14.13px;
      color: var(--lv-text);
      border-left: 1px solid var(--lv-border);
      &:first-child {
        border-left: 0;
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
  .lv-birth {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 4px 0;
    .lv-birth-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }
  }
  .lv-advisory {
    padding-top: 6px;
    .lv-subtitle {
      margin: 0 0 6px;
      font-size: 14.13px;
      font-weight: 700;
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
  &.is-loading .lv-fv,
  &.is-loading .lv-strip-body .lv-fv {
    color: transparent;
    border-radius: 6px;
    background: linear-gradient(90deg, #eef2f7 25%, #f8fafc 37%, #eef2f7 63%);
    background-size: 400% 100%;
    animation: lv-shimmer 1.3s ease infinite;
  }

  @media (max-width: 1099.98px) {
    .lv-layout {
      grid-template-columns: minmax(0, 1fr);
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
@keyframes lv-shimmer {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}
</style>
