<template>
  <div v-if="tenantApp" class="zd-lead-detail-root">
    <div class="app-content content fixed-height-block zd-lead-detail-tabs-shell">
      <!-- Top Lead Header (above tabs, with back button) -->
      <div v-if="!createView" class="zd-lh" :class="{ 'is-loading': !leadHeader.loaded }">
        <div class="zd-lh__left">
          <router-link
            title="Back To List"
            tag="a"
            :to="{ name: 'lead-responses' }"
            class="zd-lead-back-btn"
            exact
          >
            <i class="bx bx-arrow-back"></i>
          </router-link>
          <span
            v-if="leadHeader.initials && leadHeader.initials !== '?'"
            class="zd-lh__avatar"
            :style="leadHeader.avatarStyle"
          >{{ leadHeader.initials }}</span>
          <div class="zd-lh__text">
            <div class="zd-lh__title-row">
              <h2 class="zd-lh__name">{{ leadHeader.name || name || "Unnamed lead" }}</h2>
              <template v-if="leadHeader.loaded">
                <span
                  v-if="leadHeader.status"
                  class="zd-lh__pill"
                  :class="leadHeader.statusPillClass"
                >{{ leadHeader.status }}</span>
                <span v-if="leadHeader.status && leadHeader.source" class="zd-lh__bar"></span>
                <span
                  v-if="leadHeader.source"
                  class="zd-lh__chip text-capitalize"
                ><i class="bx bx-purchase-tag-alt"></i>{{ leadHeader.source }}</span>
              </template>
              <span v-else class="zd-lh__skel" style="width: 180px; height: 24px"></span>
            </div>
            <div class="zd-lh__meta zd-lh__skel-row" v-if="!leadHeader.loaded">
              <span class="zd-lh__skel" style="width: 130px"></span>
              <span class="zd-lh__skel" style="width: 190px"></span>
              <span class="zd-lh__skel" style="width: 220px"></span>
            </div>
            <div class="zd-lh__info" v-else>
              <span v-if="leadHeader.phoneFormat"><i class="bx bx-phone-call"></i>{{ leadHeader.phoneFormat }}</span>
              <span v-if="leadHeader.email"><i class="bx bx-envelope"></i>{{ leadHeader.email }}</span>
              <span v-if="leadHeader.createdAt"><i class="bx bx-calendar"></i>Created: {{ leadHeader.createdAt }}</span>
              <span v-if="leadHeader.updatedAt"><i class="bx bx-time-five"></i>Last updated: {{ leadHeader.updatedAt }}</span>
            </div>
          </div>
        </div>
        <div class="zd-lh__right">
          <div class="zd-lh__actions">
            <a
              v-if="leadHeader.phoneFormat"
              class="zd-lh__action"
              :href="'tel:' + leadHeader.phone"
              title="Call lead"
            ><i class="bx bx-phone-call"></i><span>Call</span></a>
            <a
              v-if="leadHeader.email"
              class="zd-lh__action"
              :href="'mailto:' + leadHeader.email"
              title="Email lead"
            ><i class="bx bx-envelope"></i><span>Email</span></a>
          </div>
          <a
            class="zd-lh__action"
            title="Schedule an appointment / test drive"
            @click.prevent="goTab('lead-view-testdrive-nav')"
            href="#"
          ><i class="bx bx-calendar"></i><span>Appt</span></a>
          <div class="btn-group" role="group">
            <button
              id="customerActionDropDown"
              type="button"
              class="zd-lh__action zd-lh__action--icon"
              title="More"
              aria-label="More actions"
              data-toggle="dropdown"
              aria-haspopup="true"
              aria-expanded="false"
            >
              <i class="bx bx-dots-vertical-rounded"></i>
            </button>
            <div class="dropdown-menu dropdown-menu-right" aria-labelledby="customerActionDropDown">
              <a class="dropdown-item" style="cursor: pointer" @click="goTab('lead-view-payment-nav')"><i class="bx bx-credit-card mr-50"></i>Payment log</a>
              <a class="dropdown-item" style="cursor: pointer" @click="downloadPDF('test-drive')"><i class="bx bx-printer mr-50"></i>Print test drive</a>
            </div>
          </div>
          <button type="button" class="zd-lh__action zd-lh__action--primary" @click="convertWarning">
            <i class="bx bx-transfer"></i><span>Convert</span>
          </button>
        </div>
      </div>

    </div>
    <div class="app-content content zd-lead-layout">
      <aside class="zd-lead-side">
        <ul class="right-scroll-list nav nav-tabs zd-lead-top-tabs" role="tablist">
          <li v-if="createView" class="nav-item pr-0 pl-0 zd-lead-back-item">
            <router-link
              title="Back To List"
              tag="a"
              :to="{ name: 'lead-responses' }"
              class="nav-link zd-lead-back-btn"
              exact
            >
              <i class="bx bx-arrow-back"></i>
            </router-link>
          </li>
          <li v-if="createView" class="zd-lead-page-title">
            <h2>{{ pageTitle }}</h2>
            <p>
              {{ pageSubtitle }}
              Fields marked <span class="zd-lead-required">*</span> are required.
            </p>
          </li>
          <li class="nav-item" v-if="!createView">
            <a
              class="nav-link d-flex align-items-center active"
              id="lead-view-nav"
              data-toggle="tab"
              href="#lead-view"
              aria-controls="lead-view"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-home-alt"></i><span class="">Overview</span>
            </a>
          </li>

          <li class="nav-item" v-if="!createView">
            <a
              class="nav-link d-flex align-items-center"
              id="generic-view-activities-nav"
              data-toggle="tab"
              href="#generic-view-activities"
              aria-controls="generic-view-activities"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-pulse"></i><span class="">Activities</span>
              <span
                v-show="activity_count != '0'"
                class="badge badge-light-primary badge-pill badge-round ml-50"
                >{{ activity_count }}</span
              >
            </a>
          </li>

          <li class="nav-item" v-if="!createView">
            <a
              class="nav-link d-flex align-items-center"
              id="lead-view-notes-nav"
              data-toggle="tab"
              href="#lead-view-notes"
              aria-controls="lead-view-notes"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-note"></i><span class="">Notes</span>
            </a>
          </li>

          <li
            class="nav-item"
            v-if="!createView && attachment_count != '0'"
          >
            <a
              class="nav-link d-flex align-items-center"
              id="lead-view-files-nav"
              data-toggle="tab"
              href="#lead-view-files"
              aria-controls="lead-view-files"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-paperclip"></i><span class="">Attachments</span>
              <span
                v-show="attachment_count != '0'"
                class="badge badge-light-primary badge-pill badge-round ml-50"
                >{{ attachment_count }}</span
              >
            </a>
          </li>

          <li class="nav-item" v-if="!createView">
            <a
              class="nav-link d-flex align-items-center"
              id="lead-view-testdrive-nav"
              data-toggle="tab"
              href="#lead-view-testdrive"
              aria-controls="lead-view-testdrive"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-car"></i><span class="">Test Drives</span>
              <span
                v-show="testdrive_count != 0"
                class="badge badge-light-primary badge-pill badge-round ml-50"
                >{{ testdrive_count }}</span
              >
            </a>
          </li>

          <li class="nav-item" v-if="!createView">
            <a
              class="nav-link d-flex align-items-center"
              id="lead-view-conversation-nav"
              data-toggle="tab"
              href="#lead-view-conversation"
              aria-controls="lead-view-conversation"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-envelope"></i><span class="">Email Conversation</span>
              <span
                v-show="email_count != '0'"
                class="badge badge-light-primary badge-pill badge-round ml-50"
                >{{ email_count }}</span
              >
            </a>
          </li>

          <!-- Payment Log opens from the 3 dots menu: its tab stays here, hidden, because the tabs need it to switch -->
          <li class="nav-item d-none" v-if="!createView">
            <a
              class="nav-link d-flex align-items-center"
              id="lead-view-payment-nav"
              data-toggle="tab"
              href="#generic-view-payment-panel"
              aria-controls="Payment Log"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-credit-card"></i><span class="">Payment Log</span>
            </a>
          </li>


        </ul>
      </aside>
    <div class="zd-lead-detail-body" :class="{ 'has-footer-bar': createView }">
      <div class="content-overlay"></div>
      <div class="">
        <div class="content-body mb-0">
          <!-- form layout section start -->
          <div class="tab-content">
            <lead-view
              ref="leadView"
              :allUsers="allUsers"
              :id="id"
              v-if="!createView"
              :key="viewKey"
              :time_zone="timeZoneName"
              :recent="recent"
            ></lead-view>
            <lead-create
              :allUsers="allUsers"
              :app_metadata="app_metadata"
              :id="id"
              v-else-if="createView"
              :key="viewKey + '_create'"
            ></lead-create>
            <module-wise-entity-activity
              :allUsers="allUsers"
              :app_metadata="app_metadata"
              :id="id"
              :time_zone="timeZoneName"
              :module="'Lead'"
            >
            </module-wise-entity-activity>
            <lead-note
              :allUsers="allUsers"
              :app_metadata="app_metadata"
              :id="id"
              :time_zone="timeZoneName"
            ></lead-note>
            <lead-file
              :allUsers="allUsers"
              :app_metadata="app_metadata"
              :id="id"
            ></lead-file>
            <module-wise-entity-payment
              :allUsers="allUsers"
              :app_metadata="app_metadata"
              :time_zone="timeZoneName"
              :module="`Lead`"
              :module_id="id"
              :show="!createView"
              :show_notice="true"
              :default_email="email"
              :default_phone="phone"
              :default_name="name"
            >
            </module-wise-entity-payment>
            <lead-test-drive
              :allUsers="allUsers"
              :app_metadata="app_metadata"
              :id="id"
              :module="`Lead`"
              :module_id="id"
              :show="!createView"
              :time_zone="timeZoneName"
            ></lead-test-drive>
            <email-conversation
              :allUsers="allUsers"
              :app_metadata="app_metadata"
              :id="id"
              :email="email"
            ></email-conversation>
            <s-m-s-conversation
              :app_metadata="app_metadata"
              :user_metadata="user_metadata"
              :application="application"
              :phone_no="phone"
              :time_zone="timeZoneName"
            ></s-m-s-conversation>
          </div>
        </div>
      </div>
    </div>
    </div>
    <!-- END: Content-->
    <!-- Action Bar : START -->
    <ul v-if="createView" class="nav nav-tabs p-50 custom-footer-fixed-action-bar" role="tablist">
      <button
        class="btn btn-primary ml-1 mr-1"
        :disabled="!submit_button"
        v-if="createView"
        @click="createEvent"
      >
        Save
      </button>
    </ul>
    <!-- Action Bar : END-->
  </div>
</template>
<script>
import LeadView from "./LeadView";
import LeadCreate from "./LeadCreate";
import LeadNote from "./LeadNote";
import LeadFile from "./LeadFile";
import ModuleWiseEntityPayment from "../../../Payment/ModuleWiseEntityPayment.vue";
import EmailConversation from "./EmailConversation";
import { mapGetters, mapActions } from "vuex";
import moment from "moment-timezone";
import SMSConversation from "../../../WebComponents/SMSConversation";
import Toast from "../../../../library/Toast";
import ModuleWiseEntityActivity from "../../../Activity/ModuleWiseEntityActivity.vue";
import LeadTestDrive from "./LeadTestDrive.vue";

export default {
  props: {
    id: { required: false },
    application: { required: true },
    app_metadata: { required: true },
    user_metadata: { required: true },
  },
  name: "LeadViewMaster",
  components: {
    LeadView,
    LeadCreate,
    LeadNote,
    EmailConversation,
    LeadFile,
    SMSConversation,
    ModuleWiseEntityPayment,
    ModuleWiseEntityActivity,
    LeadTestDrive,
  },
  data() {
    return {
      view_number: 0,
      submit_button: true,
      activity_count: 0,
      testdrive_count: 0,
      // Rows of the Activities, Test Drives and Notes tabs, shown on the Overview tab too
      recent: { activities: [], testdrives: [], notes: [] },
      email_count: 0,
      attachment_count: 0,
      name: null,
      email: null,
      phone: null,
      is_converted: 0,
      leadHeader: {
        name: "",
        initials: "?",
        avatarStyle: { background: "#eff6ff", color: "#1d4ed8" },
        status: "",
        statusPillClass: "",
        source: "",
        createdAt: "",
        updatedAt: "",
        loaded: false,
        assigneeName: "Unassigned",
        hasAssignee: false,
        phone: "",
        phoneFormat: "",
        email: "",
      },
    };
  },
  computed: {
    ...mapGetters("users", ["allUsers"]),
    ...mapGetters("leadResponseView", [
      "list",
      "getViewId",
      "getViewTitle",
      "getEntities",
      "getPager",
      "getSortColumn",
      "getLoadState",
      "getEntitiesCount",
      "getCurrentPage",
      "getCurrentEntity",
      "getSearchString",
      "getSearch",
    ]),
    tenantApp() {
      return this.application == "tenant";
    },
    viewKey() {
      return this.$route.params.id + "-" + this.$route.name;
    },
    pageTitle() {
      return "Create New Lead";
    },
    pageSubtitle() {
      return "Add a new lead with their contact details and the vehicle they're interested in.";
    },
    createView() {
      return this.$route.name == "lead-response-create";
    },
    tabTitle() {
      return this.$route.name == "lead-response-create" ? "Create" : "Update";
    },
    timeZoneName() {
      return this.user_metadata && this.user_metadata.hasOwnProperty("timezone")
        ? this.user_metadata.timezone
        : "Canada/Eastern";
    },
  },
  // Leaving the lead with unsaved changes on its Overview tab: ask first
  async beforeRouteLeave() {
    return this.confirmLeave();
  },
  async beforeRouteUpdate() {
    return this.confirmLeave();
  },
  methods: {
    async confirmLeave() {
      const leadView = this.$refs.leadView;
      if (!leadView || !leadView.isDirty) return true;
      const result = await this.$swal({
        showConfirmButton: true,
        showCancelButton: true,
        cancelButtonText: "Stay",
        confirmButtonText: "Leave without saving",
        toast: false,
        position: "center",
        text: "You have unsaved changes on this lead. Do you want to leave without saving them?",
      });
      return Boolean(result.isConfirmed);
    },
    goTab(navId) {
      const el = document.getElementById(navId);
      if (el) el.click();
    },
    // Pin the tab content area below the header + tabs so only it scrolls.
    layoutScroll() {
      const root = this.$el && this.$el.querySelector ? this.$el : null;
      if (!root) return;
      const shell = root.querySelector(".zd-lead-detail-tabs-shell");
      const body = root.querySelector(".zd-lead-detail-body");
      if (!shell || !body) return;
      // the tab bar sits between the header and the scrolling area
      const r = body.getBoundingClientRect();
      const h = Math.max(200, Math.round(window.innerHeight - r.top));
      body.style.setProperty("height", h + "px", "important");
      body.style.setProperty("max-height", h + "px", "important");
      body.style.setProperty("overflow-y", "auto", "important");
      body.style.setProperty("overflow-x", "hidden", "important");
      if (!this.shellObserver && window.ResizeObserver) {
        this.shellObserver = new ResizeObserver(() => this.layoutScroll());
        this.shellObserver.observe(shell);
      }
    },
    ...mapActions("users", ["getAllUsers"]),
    ...mapActions("leadResponseView", [
      "commitOnlyEntities",
      "commitCurrentEntity",
      "commitLoadState",
    ]),
    async downloadPDF(slug) {
      if (this.$route.params.id) {
        const vm = this;
        await axios({
          method: "get",
          responseType: "blob",
          url:
            window.location.origin +
            `/api/business/leads/responses/pdf/test-drive/generate/` +
            this.$route.params.id,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        })
          .then((response) => {
            const file = new Blob([response.data], { type: "application/pdf" });
            const fileURL = URL.createObjectURL(file);
            window.open(fileURL);
          })
          .catch(({ response }) => {
            console.log(response);
          });
      }
    },
    createEvent() {
      this.submit_button = false;
      Event.fire("save_lead", null);
    },
    async convertWarning() {
      const vm = this;
      if (parseInt(this.is_converted) === 0) {
        this.convertLeadToCustomer();
      } else {
        await this.$swal({
          showConfirmButton: true,
          showCancelButton: true,
          cancelButtonText: "Back",
          confirmButtonText: "Yes, convert",
          toast: false,
          position: "center",
          text:
            "This lead has already been converted as a customer. Do you want to proceed?",
        }).then((result) => {
          if (result.isDismissed) {
          } else if (result.isConfirmed) {
            vm.convertLeadToCustomer();
          }
        });
      }
    },
    convertLeadToCustomer() {
      const vm = this;
      axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/leads/responses/convert/" +
          this.$route.params.id +
          "/customers",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          vm.$router.push({
            name: "customer-update",
            params: { id: data.customer_id },
          });
        })
        .catch(({ response }) => {
          let error =
            "There were some errors in converting the lead to customer.";
          const toast = new Toast(error);
          toast.fire();
          toast.fail(error);
          toast.close();
        });
    },
  },
  created() {
    moment.tz.setDefault(this.timeZoneName);
  },
  beforeUnmount() {
    document.body.classList.remove("zd-lead-detail-noscroll");
    window.removeEventListener("resize", this.layoutScroll);
    clearInterval(this.scrollTimer);
    if (this.shellObserver) this.shellObserver.disconnect();
    if (this.offRecent) this.offRecent();
  },
  updated() {
    this.layoutScroll();
  },
  mounted() {
    // The leads list highlights this lead's row when the user comes back to it
    const viewedId = this.id || this.$route.params.id;
    if (viewedId) {
      try {
        sessionStorage.setItem("zd_lead_last_viewed", String(viewedId));
      } catch (e) {}
    }
    document.body.classList.add("zd-lead-detail-noscroll");
    window.addEventListener("resize", this.layoutScroll);
    this.scrollTimer = setInterval(this.layoutScroll, 400);
    this.$nextTick(this.layoutScroll);
    const vm = this;
    Event.listen("save_complete", (data) => {
      vm.$data.submit_button = true;
      if (data.hasOwnProperty("success")) {
        if (data.success == `Lead has been created successfully.`) {
          this.commitOnlyEntities();
        } else {
          this.commitOnlyEntities();
        }
        //vm.commitLoadState(false);
        vm.$router.push({
          name: "lead-response-show",
          params: { id: data.lead_id },
        });
      }
    });

    if (this.$route.params.id) {
      this.commitCurrentEntity(this.$route.params.id);
    }

    this.getAllUsers();

    Event.listen("activity_count", (data) => {
      vm.$data.activity_count = data;
    });

    this.offRecent = Event.listen("lead_recent_loaded", ({ type, rows }) => {
      this.recent = { ...this.recent, [type]: Array.isArray(rows) ? rows : [] };
    });

    Event.listen("email_count", (data) => {
      vm.$data.email_count = data;
    });

    Event.listen("attachment_count", (data) => {
      vm.$data.attachment_count = data;
    });

    Event.listen("testdrive_count", (data) => {
      vm.$data.testdrive_count = data;
    });

    Event.listen("get_lead_email", (data) => {
      vm.$data.email = data;
    });

    Event.listen("get_lead_phone", (data) => {
      vm.$data.phone = data;
    });

    Event.listen("get_lead_converted_flag", (data) => {
      vm.$data.is_converted = data;
    });

    Event.listen("get_lead_name", (data) => {
      vm.$data.name = data;
    });

    Event.listen("get_lead_header", (data) => {
      if (data) {
        vm.$data.leadHeader = Object.assign({}, vm.$data.leadHeader, data);
      }
    });
  },
};
</script>
<style lang="scss">
body.zd-lead-detail-noscroll {
  overflow: hidden !important;
}

.zd-lead-detail-root {
  background: #f5f7fb;
  min-height: 100vh;
  font-family: var(--zd-font-family);
  font-size: 15.14px;
  color: #0f172a;

  .zd-lead-detail-tabs-shell,
  .zd-lead-detail-tabs-shell.fixed-height-block {
    margin-top: 0 !important;
    padding-top: 46px !important;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    min-height: 0 !important;
    /* the theme hides overflow here, which cut off the 3-dots menu; z-index keeps it above the tabs */
    overflow: visible !important;
    z-index: 20;
  }

  .zd-lead-detail-body {
    overflow-y: auto;
    overflow-x: hidden;
    min-height: 0 !important;
  }

  .zd-lh {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: nowrap;
    padding: 14px 16px;
    background: #ffffff;
    border-bottom: 1px solid #f1f5f9;
  }

  .zd-lh__left {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1 1 0;
    min-width: 0;
  }
  .zd-lh__text {
    min-width: 0;
  }

  .zd-lh__avatar {
    width: 44px;
    height: 44px;
    border-radius: 11px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 17.16px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  .zd-lh__text {
    min-width: 0;
  }

  .zd-lh__title-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 4px;
  }

  .zd-lh__name {
    margin: 0;
    font-size: 19.18px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #0f172a;
    line-height: 1.2;
  }

  .zd-lh__meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
  }

  .zd-lh__pill {
    display: inline-flex;
    align-items: center;
    padding: 2px 9px;
    border-radius: 6px;
    font-size: 13.12px;
    font-weight: 600;
    background: #eff6ff;
    color: #1d4ed8;
    &.lv-pill--green { background: #e3f6e8; color: #1e8a43; }
    &.lv-pill--blue { background: #eff6ff; color: #1d4ed8; }
    &.lv-pill--amber { background: #fff3d1; color: #a26a00; }
    &.lv-pill--red { background: #fde6e6; color: #c23434; }
    &.lv-pill--purple { background: #efe8ff; color: #6b46c1; }
    &.lv-pill--teal { background: #def6f3; color: #11806f; }
    &.lv-pill--gray { background: #f1f5f9; color: #475569; }
  }

  .zd-lh__chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 9px;
    border-radius: 6px;
    background: #f1f5f9;
    color: #334155;
    font-size: 13.12px;
    font-weight: 500;
    i {
      font-size: 14.13px;
    }
    &--muted {
      background: transparent;
      color: #64748b;
      padding-left: 2px;
    }
  }

  .zd-lh.is-loading {
    .zd-lh__name,
    .zd-lh__avatar,
    .zd-lh__actions {
      color: transparent !important;
      border-color: transparent !important;
      background: linear-gradient(90deg, #eef2f7 25%, #f8fafc 37%, #eef2f7 63%) !important;
      background-size: 400% 100%;
      animation: zd-lh-shimmer 1.3s ease infinite;
      border-radius: 8px;
      min-width: 140px;
      pointer-events: none;
    }
    .zd-lh__avatar { min-width: 0; }
    .zd-lh__actions * { visibility: hidden; }
  }

  .zd-lh__skel {
    display: inline-block;
    height: 22px;
    border-radius: 6px;
    background: linear-gradient(90deg, #eef2f7 25%, #f8fafc 37%, #eef2f7 63%);
    background-size: 400% 100%;
    animation: zd-lh-shimmer 1.3s ease infinite;
  }

  .zd-lh__bar {
    width: 1px;
    height: 16px;
    background: #cbd5e1;
  }
  .zd-lh__info {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    row-gap: 6px;
    margin: 6px 0 0 -14px;
    /* hides the divider of whichever item starts a line (incl. wrapped ones) */
    clip-path: inset(0 0 0 14px);
    font-size: 13.12px;
    color: #475569;
    > span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0 14px;
      border-left: 1px solid #cbd5e1;
      line-height: 1.2;
      white-space: nowrap;
      i {
        font-size: 16px;
        color: #64748b;
      }
    }
  }
  .zd-lh__created {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin-top: 4px;
    font-size: 13.12px;
    color: #64748b;
    span { display: inline-flex; align-items: center; gap: 4px; }
    i { font-size: 14.13px; }
  }

  .zd-lh__right {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 0 0 auto;
    flex-wrap: nowrap;
  }

  .zd-lh__assignee {
    display: flex;
    flex-direction: column;
    padding: 4px 12px;
    border-radius: 8px;
    background: #eff6ff;
    &.is-empty {
      background: #fff3d1;
      .zd-lh__assignee-value {
        color: #a26a00;
      }
    }
  }

  .zd-lh__assignee-label {
    font-size: 11.605px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #64748b;
    line-height: 1.2;
  }

  .zd-lh__assignee-value {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 14.13px;
    font-weight: 600;
    color: #1d4ed8;
    i {
      font-size: 16.15px;
    }
  }

  .zd-lh__assigned {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 7px;
    background: #eff6ff;
    color: #64748b;
    font-size: 14.13px;
    font-weight: 500;
    i {
      font-size: 17.16px;
      color: #1d4ed8;
    }
    strong {
      color: #1d4ed8;
      font-weight: 600;
    }
    &.is-empty {
      background: #fff3d1;
      strong,
      i {
        color: #a26a00;
      }
    }
  }

  .zd-lh__action {
    display: inline-flex;
    text-decoration: none !important;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 14px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
    color: #334155;
    font-size: 14.635px;
    font-weight: 600;
    line-height: 1;
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    i {
      font-size: 18.17px;
    }
    &:hover {
      border-color: #bfdbfe;
      background: #eff6ff;
    }
    &--icon {
      width: 36px;
      padding: 0;
      justify-content: center;
    }
    &--primary {
      background: #2563eb;
      border-color: #2563eb;
      color: #ffffff;
      &:hover {
        background: #1d4ed8;
        border-color: #1d4ed8;
        color: #ffffff;
      }
    }
  }

  .zd-lh__actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .zd-lh__btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 28px;
    padding: 0 10px;
    border-radius: 7px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
    color: #334155;
    font-size: 13.625px;
    font-weight: 500;
    text-decoration: none;
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    i {
      font-size: 15.14px;
      color: #2563eb;
    }
    &:hover {
      border-color: #bfdbfe;
      background: #eff6ff;
      color: #0f172a;
      text-decoration: none;
    }
  }

  /* Phones: name on top, buttons on their own row below it (only Convert keeps its text) */
  @media (max-width: 767.98px) {
    .zd-lh { flex-wrap: wrap; }
    .zd-lh__left { flex: 1 1 100%; }
    .zd-lh__right { flex: 1 1 100%; }
    .zd-lh__right > .zd-lh__action--primary { margin-left: auto; }
  }
  @media (max-width: 575.98px) {
    .zd-lh__left { gap: 8px; }
    .zd-lh__avatar { width: 36px; height: 36px; }
    .zd-lh__info > span { max-width: 100%; padding-right: 0; white-space: normal; overflow-wrap: anywhere; }
    .zd-lh__action:not(.zd-lh__action--primary) { width: 40px; padding: 0; justify-content: center; }
    .zd-lh__action:not(.zd-lh__action--primary) > span { display: none; }
  }

  .zd-lead-back-btn {
    width: 32px !important;
    height: 32px !important;
    padding: 0 !important;
    border: 1px solid #e2e8f0 !important;
    border-radius: 8px !important;
    background: #ffffff !important;
    color: #334155 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    font-size: 18.17px !important;
    flex-shrink: 0;
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease !important;

    &:hover {
      background: #f8fafc !important;
      border-color: #cbd5e1 !important;
      color: #0f172a !important;
    }
  }

  .zd-lead-top-tabs.nav-tabs {
    display: flex !important;
    flex-wrap: nowrap !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 4px !important;
    padding: 0 16px !important;
    margin: 0 !important;
    margin-bottom: 0 !important;
    background: #ffffff !important;
    border-bottom: 0 !important;
    overflow-x: auto;
    scrollbar-width: thin;

    .nav-item {
      flex: 0 0 auto !important;
      margin: 0 !important;
    }

    .zd-lead-page-title {
      margin: 0 0 0 6px;
      padding: 6px 0;
      list-style: none;
      min-width: 0;
      h2 {
        margin: 0;
        font-size: 1.3rem;
        font-weight: 700;
        line-height: 1.2;
        color: #0f172a;
      }
      p {
        margin: 2px 0 0;
        font-size: 0.9rem;
        color: #64748b;
        line-height: 1.3;
      }
      .zd-lead-required {
        color: #c23434;
      }
    }

    .zd-lead-back-item {
      margin-right: 6px !important;
    }

    .zd-lead-back-btn {
      width: 32px !important;
      height: 32px !important;
      padding: 0 !important;
      border: 1px solid #e2e8f0 !important;
      border-radius: 8px !important;
      background: #ffffff !important;
      color: #334155 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      font-size: 18.17px !important;
      transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease !important;

      &:hover {
        background: #f8fafc !important;
        border-color: #cbd5e1 !important;
        color: #0f172a !important;
      }
    }

    .nav-link:not(.zd-lead-back-btn) {
      width: auto !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      gap: 6px !important;
      padding: 10px 14px !important;
      border: 0 !important;
      border-bottom: 2px solid transparent !important;
      border-radius: 0 !important;
      background: transparent !important;
      color: #334155 !important;
      font-size: 14.635px !important;
      font-weight: 500 !important;
      white-space: nowrap !important;
      transition: color 0.15s ease, border-color 0.15s ease !important;

      .badge {
        padding: 2px 7px !important;
        font-size: 12.615px !important;
        font-weight: 600 !important;
        background: #dbeafe !important;
        color: #1d4ed8 !important;
      }

      &:hover {
        color: #0f172a !important;
        border-bottom-color: #cbd5e1 !important;
        background: transparent !important;
      }

      &.active {
        color: #2563eb !important;
        font-weight: 600 !important;
        border-bottom-color: #2563eb !important;
        background: transparent !important;
      }
    }
  }

  /* Left side navigation (view mode) */
  /* Carries the theme's side-menu offset (margin-left) like the header shell does */
  .zd-lead-layout {
    margin-top: 0 !important;
    padding: 0 !important;
    min-height: 0 !important;
  }

  /* Horizontal tab bar (icon + label), like the inventory detail tabs */
  .zd-lead-layout .zd-lead-side {
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
  }
  .zd-lead-layout .zd-lead-top-tabs.nav-tabs .nav-link:not(.zd-lead-back-btn) i {
    font-size: 20px;
    color: #64748b;
  }
  .zd-lead-layout .zd-lead-top-tabs.nav-tabs .nav-link:not(.zd-lead-back-btn).active i {
    color: #2563eb;
  }

  .zd-lead-layout--side {
    display: grid;
    grid-template-columns: 236px minmax(0, 1fr);
    align-items: stretch;
    background: #f5f7fb;
    > .zd-lead-detail-body {
      grid-column: 2;
      min-width: 0;
      width: auto !important;
      margin: 0 !important;
      padding-left: 0 !important;
    }
  }

  /* Side-menu mode: Lead Details, Vehicle of Interest and More Details stack in one column */
  .zd-lead-layout--side #lead-view-main.lv-page .lv-grid {
    max-width: 1100px;
    > .col-xl-8,
    > .col-xl-4 {
      flex: 0 0 100%;
      max-width: 100%;
    }
  }

  .zd-lead-layout--side .zd-lead-side {
    grid-column: 1;
    width: 236px;
    min-width: 0;
    box-sizing: border-box;
    background: #ffffff;
    border-right: 1px solid #e2e8f0;
    padding: 12px 10px;
    overflow-y: auto;
    overflow-x: hidden;
  }

  .zd-lead-layout--side .zd-lead-top-tabs.nav-tabs {
    flex-direction: column !important;
    align-items: stretch !important;
    flex-wrap: nowrap !important;
    gap: 2px !important;
    padding: 0 !important;
    margin: 0 !important;
    width: 100% !important;
    min-height: 0 !important;
    overflow: visible !important;
    box-shadow: none !important;

    .nav-item { width: 100%; flex: 0 0 auto !important; margin: 0 !important; }

    .nav-link:not(.zd-lead-back-btn) {
      width: 100% !important;
      min-width: 0;
      justify-content: flex-start !important;
      gap: 10px !important;
      padding: 10px 12px !important;
      border-bottom: 0 !important;
      border-radius: 8px !important;
      font-size: 15.14px !important;

      i {
        font-size: 20px;
        color: #64748b;
      }
      .badge { margin-left: auto !important; }

      &:hover {
        background: #f1f5f9 !important;
        border-bottom-color: transparent !important;
      }
      &.active {
        background: #e8edff !important;
        color: #2563eb !important;
        border-bottom-color: transparent !important;
        i { color: #2563eb; }
      }
    }
  }

  @media (max-width: 991.98px) {
    .zd-lead-layout--side {
      grid-template-columns: minmax(0, 1fr);
      > .zd-lead-detail-body { grid-column: 1; }
      .zd-lead-side {
        grid-column: 1;
        width: auto;
        border-right: 0;
        border-bottom: 1px solid #e2e8f0;
        padding: 6px 10px;
      }
      .zd-lead-top-tabs.nav-tabs {
        flex-direction: row !important;
        overflow-x: auto;
        .nav-item { width: auto; }
        .nav-link:not(.zd-lead-back-btn) { width: auto !important; white-space: nowrap; }
      }
    }
  }

  .zd-lead-detail-body {
    background: #f5f7fb !important;
    padding-top: 0 !important;

    > div > .content-body {
      padding-bottom: 0.5rem;
    }
    &.has-footer-bar > div > .content-body {
      padding-bottom: 4.5rem;
    }

    .tab-content > .tab-pane:not(#lead-view) {
      padding: 1.15rem 1.25rem 1.25rem;
      background: #f5f7fb;
      min-height: 100%;
    }

    /* Same outer spacing on every tab: the pane supplies it, inner pages add none */
    .tab-content > .tab-pane:not(#lead-view) .ac-page,
    .tab-content > .tab-pane:not(#lead-view) .pl-page,
    .tab-content > .tab-pane:not(#lead-view) .nt-page {
      padding: 0 !important;
      min-height: 0 !important;
    }
    .tab-content > .tab-pane:not(#lead-view) .row.match-height.m-1 {
      margin: 0 -0.6rem !important;
    }

    .tab-content > .tab-pane:not(#lead-view) .card,
    .tab-content > .tab-pane .nt-card {
      background: #ffffff;
      border: 1px solid #e2e8f0 !important;
      border-radius: 12px !important;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04) !important;
      overflow: hidden;
      margin-bottom: 1rem;
    }

    .tab-content > .tab-pane:not(#lead-view) .card-header,
    .tab-content > .tab-pane .nt-card-head {
      background: #ffffff !important;
      border-bottom: 1px solid #e2e8f0 !important;
      padding: 0.75rem 1.25rem !important;
    }

    .tab-content > .tab-pane:not(#lead-view) .card-title {
      font-size: 1.0215rem !important;
      font-weight: 700 !important;
      color: #0f172a !important;
      margin-bottom: 0.75rem;
    }

    .tab-content > .tab-pane .table {
      margin-bottom: 0;

      thead th {
        background: #ffffff !important;
        color: #0f172a !important;
        font-size: 12.11px !important;
        font-weight: 700 !important;
        text-transform: uppercase;
        letter-spacing: 0.02em;
        border-top: 0 !important;
        border-bottom: 1px solid #e2e8f0 !important;
        padding: 11px 12px !important;
      }

      tbody td {
        font-size: 14.13px;
        color: #1e293b;
        border-top: 0 !important;
        border-bottom: 1px solid #f1f5f9 !important;
        padding: 10px 12px !important;
        vertical-align: middle;
      }

      tbody tr:hover {
        background: #f8fafc;
      }
    }

    .tab-content > .tab-pane .btn-primary {
      background: #2563eb !important;
      border-color: #2563eb !important;
      color: #ffffff !important;
      border-radius: 6px !important;
      font-weight: 500 !important;

      &:hover:not(:disabled) {
        background: #1d4ed8 !important;
        border-color: #1d4ed8 !important;
      }
    }

    .tab-content > .tab-pane .form-control,
    .tab-content > .tab-pane .custom-select {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 14.13px;
      color: #0f172a;

      &:focus {
        border-color: #2563eb;
        box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
      }
    }
  }
}
@keyframes zd-lh-shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}
</style>
