<template>
  <div :class="{ 'zd-deal-root zd-cust-root': updateView }">
    <div
      class="app-content content fixed-height-block"
      style="overflow: visible"
    >
      <review-request
        v-show="updateView"
        :phone="phone"
        :email="email"
        :customer_id="customer_id"
        :show="false"
      ></review-request>
      <div :class="updateView ? 'zd-dh' : 'zd-dc-bar'">
        <div class="zd-ch" v-if="updateView">
          <router-link title="Back To List" :to="{ name: 'customer-list' }" class="zd-ch__back" exact>
            <i class="bx bx-arrow-back"></i>
          </router-link>
          <span class="zd-ch__avatar" :class="{ 'is-skel': !header.loaded }">{{ header.loaded ? headerInitials : "" }}</span>
          <div class="zd-ch__text">
            <div class="zd-ch__title-row">
              <h2 class="zd-ch__name" v-if="header.loaded">{{ headerName }}</h2>
              <span class="zd-ch__skel" style="width: 180px; height: 24px" v-else></span>
              <span class="zd-ch__pill" v-if="header.loaded">{{ parseInt(header.customer_type) == 1 ? "Company" : "Individual" }}</span>
              <span class="zd-ch__bar" v-if="parseInt(header.customer_type) != 1 && header.company_name"></span>
              <span class="zd-ch__chip" v-if="parseInt(header.customer_type) != 1 && header.company_name"><i class="bx bx-buildings"></i>{{ header.company_name }}</span>
              <span class="zd-ch__bar" v-if="header.city"></span>
              <span class="zd-ch__chip" v-if="header.city"><i class="bx bx-map"></i>{{ header.city }}</span>
            </div>
            <div class="zd-ch__info zd-ch__info--skel" v-if="!header.loaded">
              <span class="zd-ch__skel" style="width: 130px"></span>
              <span class="zd-ch__skel" style="width: 190px"></span>
            </div>
            <div class="zd-ch__info" v-else>
              <span v-if="headerPhone"><a class="zd-ch__link" :href="'tel:' + headerPhoneRaw" title="Call"><i class="bx bx-phone-call"></i>{{ headerPhone }}</a></span>
              <span v-if="header.email"><a class="zd-ch__link" :href="'mailto:' + header.email" title="Send an email"><i class="bx bx-envelope"></i>{{ header.email }}</a></span>
            </div>
          </div>
        </div>
        <ul class="right-scroll-list nav nav-tabs" :class="{ 'zd-dh-tabs': updateView }" role="tablist">
          <li class="nav-item pr-0 pl-0 zd-dc-back-item" v-if="!updateView">
            <router-link
              title="Back To List"
              tag="a"
              :to="{ name: 'customer-list' }"
              class="nav-link zd-dc-back"
              exact
            >
              <i class="bx bx-arrow-back"></i>
            </router-link>
          </li>
          <li class="zd-dc-title" v-if="!updateView">
            <h2>Add Customer</h2>
            <p>Enter the customer's details. You can add notes, a credit application and insurance after saving.</p>
          </li>
          <li class="nav-item" :class="{ 'zd-dc-tab': !updateView }">
            <a
              class="nav-link d-flex align-items-center active"
              @click="
                show_general_submit_button = true;
                show_credit_application_submit_button = false;
                show_insurance_submit_button = false;
              "
              id="customer-create-tab"
              data-toggle="tab"
              href="#customer-create-panel"
              aria-controls="information"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-edit"></i><span class="">{{ updateView ? "Details" : tabTitle }}</span>
            </a>
          </li>

          <li class="nav-item" v-if="updateView">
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

          <li class="nav-item" v-show="updateView">
            <a
              class="nav-link d-flex align-items-center"
              @click="
                show_general_submit_button = false;
                show_credit_application_submit_button = true;
                show_insurance_submit_button = false;
              "
              id="customer-credit-application-tab"
              data-toggle="tab"
              href="#customer-credit-application-panel"
              aria-controls="Credit Application"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-credit-card"></i><span class="">Credit Application</span>
            </a>
          </li>
          <li class="nav-item" v-show="updateView">
            <a
              class="nav-link d-flex align-items-center"
              @click="
                show_general_submit_button = false;
                show_credit_application_submit_button = false;
                show_insurance_submit_button = false;
              "
              id="customer-note-tab"
              data-toggle="tab"
              href="#customer-notes"
              aria-controls="Notes"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-note"></i><span class="">Notes</span>
            </a>
          </li>
          <li class="nav-item" v-show="updateView">
            <a
              class="nav-link d-flex align-items-center"
              @click="
                show_general_submit_button = false;
                show_credit_application_submit_button = false;
                show_insurance_submit_button = true;
              "
              id="customer-insurance-tab"
              data-toggle="tab"
              href="#customer-insurance-panel"
              aria-controls="Customer Insurance"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-shield"></i><span class="">Insurance</span>
            </a>
          </li>

          <li class="nav-item" v-show="updateView">
            <a
              class="nav-link d-flex align-items-center"
              @click="
                show_general_submit_button = false;
                show_credit_application_submit_button = false;
                show_insurance_submit_button = false;
              "
              id="customer-deals-tab"
              data-toggle="tab"
              href="#customer-deals-panel"
              aria-controls="Customer Deals"
              role="tab"
              aria-selected="true"
            >
              <i class="bx bx-purchase-tag"></i><span class="">Deals</span>
              <span
                v-show="deal_count != '0'"
                class="badge badge-light-primary badge-pill badge-round ml-50"
                >{{ deal_count }}</span
              >
            </a>
          </li>
        </ul>
      </div>
    </div>
    <div class="app-content content">
      <div class="content-overlay"></div>
      <div class="">
        <div class="content-body mb-3">
          <!-- form layout section start -->
          <div class="tab-content">
            <customer-create
              :allUsers="allUsers"
              :app_metadata="app_metadata"
              :key="viewKey"
            ></customer-create>
            <module-wise-entity-activity
            :allUsers="allUsers"
              :app_metadata="app_metadata"
              :id="id"
              :time_zone="timeZoneName"
              :module="'Customer'"
            ></module-wise-entity-activity>
            <credit-application
              :customer_loaded="customer_loaded"
              :customer_type="customer_type"
            ></credit-application>
            <customer-note
              :allUsers="allUsers"
              :app_metadata="app_metadata"
              :id="id"
              :time_zone="timeZoneName"
            ></customer-note>
            <customer-insurance></customer-insurance>
            <customer-deal></customer-deal>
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
    <!-- END: Content-->
    <!-- Action Bar : START -->
    <ul class="nav nav-tabs p-50 custom-footer-fixed-action-bar" :class="{ 'zd-bar-loading': updateView && !header.loaded }" role="tablist">
      <!-- dropdown menu : START -->
      <div class="btn-group mr-1" role="group" v-if="updateView">
        <button
          id="customerActionDropDown"
          style="line-height: 1.2em"
          type="button"
          class="btn btn-secondary"
          data-toggle="dropdown"
          aria-haspopup="true"
          aria-expanded="false"
        >
          <i class="bx bx-printer mr-50"></i> Print
        </button>
        <div class="dropdown-menu" aria-labelledby="btnGroupDrop1">
          <a class="dropdown-item" @click="downloadPDF('test-drive')"
            >Test Drive</a
          >
          <a class="dropdown-item" @click="downloadPDF('credit-application')"
            >Credit Application</a
          >
        </div>
      </div>
      <!-- dropdown menu : END -->

      <review-request-c-t-a
        v-show="updateView"
        :phone="phone"
        :email="email"
        :customer_id="customer_id"
      ></review-request-c-t-a>

      <router-link
        tag="li"
        :to="{
          name: 'deal-create',
          query: { customer_id: customer_id },
        }"
        class="d-inline-block ml-1"
        exact
      >
        <a class="btn btn-secondary">Create Deal</a>
      </router-link>

      <button
        v-show="show_general_submit_button"
        type="submit"
        class="btn btn-primary ml-4 mr-1"
        :disabled="!submit_button"
        @click="createEvent"
      >
        Save
      </button>

      <button
        v-show="show_credit_application_submit_button"
        type="submit"
        class="btn btn-primary ml-4 mr-1"
        :disabled="!submit_button"
        @click="createCreditApplicationEvent"
      >
        Save
      </button>

      <button
        v-show="show_insurance_submit_button"
        type="submit"
        class="btn btn-primary ml-4 mr-1"
        :disabled="!submit_button"
        @click="createCustomerInsurance"
      >
        Save
      </button>
    </ul>
    <!-- Action Bar : END-->
  </div>
</template>
<script>
import CustomerCreate from "./CustomerCreate";
import CreditApplication from "./CreditApplication";
import CustomerNote from "./CustomerNote";
import CustomerInsurance from "./CustomerInsurance";
import { mapGetters, mapActions } from "vuex";
import CustomerDeal from "./CustomerDeal";
import SMSConversation from "../../WebComponents/SMSConversation";
import moment from "moment-timezone";
import ReviewRequest from "../../WebComponents/ReviewRequest.vue";
import ReviewRequestCTA from "../../WebComponents/ReviewRequestCTA.vue";
import ModuleWiseEntityActivity from '../../Activity/ModuleWiseEntityActivity.vue';

export default {
  props: {
    id: { required: false },
    application: { required: true },
    app_metadata: { required: true },
    user_metadata: { required: true },
  },
  name: "CustomerManage",
  components: {
    CustomerCreate,
    CreditApplication,
    CustomerNote,
    CustomerInsurance,
    CustomerDeal,
    SMSConversation,
    ReviewRequest,
    ReviewRequestCTA,
    ModuleWiseEntityActivity,
  },
  data() {
    return {
      show_general_submit_button: true,
      show_credit_application_submit_button: false,
      show_insurance_submit_button: false,
      view_number: 0,
      submit_button: true,
      customer_type: 0,
      customer_loaded: false,
      prev_name: null,
      deal_count: 0,
      phone: null,
      email: null,
      customer_id: null,
      activity_count: 0,
      header: { first_name: '', last_name: '', company_name: '', customer_type: 0, city: '', phone: '', mobile: '', email: '', loaded: false },
    };
  },
  computed: {
    ...mapGetters("customerView", [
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
    ...mapGetters("users", ["allUsers"]),
    updateView() {
      return this.$route.params.id && this.$route.name == "customer-update";
    },
    viewKey() {
      return this.$route.params.id && this.$route.name == "customer-update"
        ? "customer-update"
        : "customer-create";
    },
    headerName() {
      const h = this.header;
      const person = [h.first_name, h.last_name].filter((x) => x).join(" ");
      const name = parseInt(h.customer_type) == 1 ? h.company_name || person : person || h.company_name;
      return name || "Customer";
    },
    headerInitials() {
      const h = this.header;
      const first = parseInt(h.customer_type) == 1 ? h.company_name : h.first_name;
      const second = parseInt(h.customer_type) == 1 ? "" : h.last_name;
      const letters = ((first || "").trim().charAt(0) + (second || "").trim().charAt(0)).toUpperCase();
      return letters || (this.headerName || "?").charAt(0).toUpperCase();
    },
    headerPhoneRaw() {
      return String(this.header.phone || this.header.mobile || "").replace(/[^\d+]/g, "");
    },
    headerPhone() {
      const raw = this.header.phone || this.header.mobile;
      return raw ? this.$helpers.formatPhoneNumber(`${raw}`) : "";
    },
    tabTitle() {
      return this.$route.params.id && this.$route.name == "customer-update"
        ? "Update"
        : "Create";
    },
    timeZoneName() {
      return this.user_metadata && this.user_metadata.hasOwnProperty("timezone")
        ? this.user_metadata.timezone
        : "Canada/Eastern";
    },
  },
  beforeRouteEnter(to, from, next) {
    next((vm) => {
      vm.prev_name = from.name;
    });
  },
  methods: {
    ...mapActions("customerView", [
      "commitOnlyEntities",
      "commitCurrentEntity",
      "commitLoadState",
    ]),
    ...mapActions("users", ["getAllUsers"]),
    async downloadPDF(slug) {
      if (this.$route.params.id) {
        const vm = this;
        await axios({
          method: "get",
          responseType: "blob",
          url:
            window.location.origin +
            `/api/business/customers/pdf/${slug}/generate/` +
            this.$route.params.id,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        })
          .then((response) => {
            const file = new Blob([response.data], { type: "application/pdf" }); //Build a URL from the file
            const fileURL = URL.createObjectURL(file); //Open the URL on new Window
            window.open(fileURL);
          })
          .catch(({ response }) => {
            console.log(response);
          });
      }
    },
    createEvent() {
      this.submit_button = false;
      Event.fire("save_customer", null);
    },
    createCustomerInsurance() {
      this.submit_button = false;
      Event.fire("save_customer_insurance", null);
    },
    createCreditApplicationEvent() {
      this.submit_button = false;
      Event.fire("save_credit_application", null);
    },
  },
  created() {
    moment.tz.setDefault(this.timeZoneName);
  },
  mounted() {
    const vm = this;

    // the customers list highlights this customer's row when the user comes back to it
    if (this.$route.params.id) {
      try {
        sessionStorage.setItem("zd_customer_last_viewed", String(this.$route.params.id));
      } catch (e) {}
    }

    if (this.updateView) {
      this.commitCurrentEntity(this.$route.params.id);
      this.customer_id = this.$route.params.id;
    }

    Event.listen("deal_count", (data) => {
      vm.$data.deal_count = data;
    });

    Event.listen("save_credit_application_complete", (data) => {
      vm.$data.submit_button = true;
    });
    Event.listen("save_customer_insurance_complete", (data) => {
      vm.$data.submit_button = true;
    });
    Event.listen("save_complete", (data) => {
      vm.$data.submit_button = true;

      if (data.hasOwnProperty("success")) {
        if (data.success == "Customer details has been created.") {
          this.commitOnlyEntities();
        } else {
          this.commitOnlyEntities();
        }

        if (data.success == "Customer details has been created.") {
          //If user came from deal than push it to deal route again. Else normal routing
          if (
            vm.prev_name == "deal-create" ||
            vm.prev_name == "deal-update" ||
            vm.prev_name == "work-order-create" ||
            vm.prev_name == "work-order-update"
          ) {
            vm.$router.back();
          } else {
            vm.$router.push({
              name: "customer-update",
              params: { id: data.customer_id },
            });
          }
        } else if (
          vm.prev_name == "deal-create" ||
          vm.prev_name == "deal-update"
        ) {
          vm.$router.back();
        }
      }
    });

    Event.listen("change_customer", (data) => {
      this.customer_type = data;
    });

    Event.listen("customer_load", (data) => {
      this.customer_loaded = data;
    });

    Event.listen("get_customer_phone", (data) => {
      vm.$data.phone = data;
    });

    Event.listen("get_customer_email", (data) => {
      vm.$data.email = data;
    });

    Event.listen("customer_header", (data) => {
      vm.header = Object.assign({}, vm.header, data || {}, { loaded: true });
    });

    Event.listen("activity_count", (data) => {
      vm.$data.activity_count = data;
    });

    this.getAllUsers();
  },
  beforeUnmount() {
    Event.vue.$off("save_customer", null);
    Event.vue.$off("save_customer_insurance", null);
    Event.vue.$off("change_customer", null);
    Event.vue.$off("customer_load", null);
    Event.vue.$off("save_credit_application", null);
    Event.vue.$off("customer_header", null);
  },
};
</script>

<style lang="scss">
/* Customer detail: the shared deal-detail header and tab look, white page behind the other tabs */
.zd-deal-root.zd-cust-root { background: #ffffff; }
.zd-cust-root .zd-dh-tabs .nav-link { text-transform: none; }

/* Customer detail header: avatar, name + tags, phone | email (same look as the lead detail header) */
.zd-cust-root .zd-ch { display: flex; align-items: center; gap: 12px; padding: 14px 16px; background: #fff; border-bottom: 1px solid #f1f5f9; }
.zd-cust-root .zd-ch__back { width: 34px; height: 34px; flex-shrink: 0; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; color: #334155; display: inline-flex; align-items: center; justify-content: center; font-size: 18px; }
.zd-cust-root .zd-ch__back:hover { background: #f8fafc; color: #0f172a; }
.zd-cust-root .zd-ch__avatar { width: 44px; height: 44px; flex-shrink: 0; border-radius: 11px; background: #eff6ff; color: #1d4ed8; display: inline-flex; align-items: center; justify-content: center; font-size: 17.16px; font-weight: 700; letter-spacing: .02em; }
.zd-cust-root .zd-ch__text { min-width: 0; }
.zd-cust-root .zd-ch__title-row { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 4px; }
.zd-cust-root .zd-ch__name { margin: 0; font-size: 19.18px; font-weight: 700; letter-spacing: -0.02em; color: #0f172a; line-height: 1.2; }
.zd-cust-root .zd-ch__pill { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 6px; font-size: 13.12px; font-weight: 600; background: #eff6ff; color: #1d4ed8; }
.zd-cust-root .zd-ch__chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px; border-radius: 6px; background: #f1f5f9; color: #334155; font-size: 13.12px; font-weight: 500; }
.zd-cust-root .zd-ch__chip i { font-size: 14.13px; }
.zd-cust-root .zd-ch__bar { width: 1px; height: 16px; background: #cbd5e1; }
.zd-cust-root .zd-ch__info { display: flex; flex-wrap: wrap; align-items: center; row-gap: 6px; margin: 6px 0 0 -14px; clip-path: inset(0 0 0 14px); font-size: 13.12px; color: #475569; }
.zd-cust-root .zd-ch__info > span { display: inline-flex; align-items: center; gap: 6px; padding: 0 14px; border-left: 1px solid #cbd5e1; line-height: 1.2; white-space: nowrap; }
.zd-cust-root .zd-ch__info > span i { font-size: 16px; color: #64748b; }

.zd-cust-root .zd-ch__link { display: inline-flex; align-items: center; gap: 6px; color: inherit; text-decoration: none; cursor: pointer; }
.zd-cust-root .zd-ch__link:hover { color: #2563eb; text-decoration: underline; }
.zd-cust-root .zd-ch__link:hover i { color: #2563eb; }
.zd-cust-root .zd-ch__skel { display: inline-block; height: 18px; border-radius: 6px; background: linear-gradient(90deg, #eef2f7 25%, #f8fafc 37%, #eef2f7 63%); background-size: 400% 100%; animation: zd-ch-shimmer 1.3s ease infinite; }
.zd-cust-root .zd-ch__avatar.is-skel { background: linear-gradient(90deg, #eef2f7 25%, #f8fafc 37%, #eef2f7 63%); background-size: 400% 100%; animation: zd-ch-shimmer 1.3s ease infinite; }
.zd-cust-root .zd-ch__info--skel { clip-path: none; margin-left: 0; gap: 14px; }
@keyframes zd-ch-shimmer { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }
</style>
