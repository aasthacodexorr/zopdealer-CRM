<template>
  <span v-show="reviewEnabled">
    <button
      style="line-height: 1.2em"
      v-show="customer_id && reviewEnabled && show"
      type="button"
      class="btn btn-primary"
      data-toggle="modal"
      data-target="#review-request-options"
    >
      <i class="bx bx-share-alt"></i> Review
    </button>
    <!-- model for review request : START -->
    <!-- teleported to <body> so the modal is not trapped under Bootstrap's backdrop by a parent stacking context -->
    <teleport to="body">
    <div
      class="modal fade text-left rr-modal"
      id="review-request-options"
      tabindex="-1"
      role="dialog"
      aria-labelledby="rrTitle"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="rr-header">
            <div>
              <h3 class="rr-title" id="rrTitle">Request Review By</h3>
              <p class="rr-subtitle">Choose how the customer should receive the review request</p>
            </div>
            <button type="button" class="rr-close" data-dismiss="modal" aria-label="Close">
              <i class="bx bx-x"></i>
            </button>
          </div>
          <div class="rr-body">
            <!-- option: SMS : START -->
            <label class="rr-option" :class="{ 'is-checked': request_review_methods.includes('sms') }" for="request_by_sms" v-show="phoneNumberAvailable">
              <input type="checkbox" v-model="request_review_methods" class="rr-input" value="sms" :id="'request_by_sms'" />
              <span class="rr-box"><i class="bx bx-check"></i></span>
              <span class="rr-ico rr-ico--sms"><i class="bx bx-message-rounded-dots"></i></span>
              <span class="rr-text"><strong>SMS</strong><small>{{ phone }}</small></span>
            </label>
            <!-- option: SMS : END -->

            <!-- option: Email : START -->
            <label class="rr-option" :class="{ 'is-checked': request_review_methods.includes('email') }" for="request_by_email" v-show="emailAvailable">
              <input type="checkbox" v-model="request_review_methods" class="rr-input" value="email" :id="'request_by_email'" />
              <span class="rr-box"><i class="bx bx-check"></i></span>
              <span class="rr-ico rr-ico--email"><i class="bx bx-envelope"></i></span>
              <span class="rr-text"><strong>Email</strong><small>{{ email }}</small></span>
            </label>
            <!-- option: Email : END -->

            <p class="rr-empty" v-if="!phoneNumberAvailable && !emailAvailable">
              This customer has no valid phone number or email to send a review request to.
            </p>
          </div>
          <div class="rr-footer">
            <button type="button" class="btn btn-light-secondary rr-btn" data-dismiss="modal">Close</button>
            <button
              type="close"
              class="btn btn-primary rr-btn"
              :disabled="request_review_methods.length == 0"
              data-dismiss="modal"
              aria-label="Close"
              @click.prevent="requestReview"
            >
              <i class="bx bxs-send"></i> Request
            </button>
          </div>
        </div>
      </div>
    </div>
    </teleport>
    <!-- model for review request : END -->
  </span>
</template>
<script>
import Toast from "../../library/Toast";
import { mapGetters, mapActions } from "vuex";
export default {
  name: "ReviewRequest",
  props: {
    phone: {
      type: String,
      required: false,
      default: "",
    },
    email: {
      type: String,
      required: false,
      default: "",
    },
    customer_id: {
      required: true,
    },
    show: {
      required: false,
      default: true,
    },
  },
  data() {
    return {
      request_review_methods: [],
      form: {
        enable_reviews: "0",
      },
    };
  },
  computed: {
    reviewEnabled() {
      return this.form.enable_reviews == "1";
    },
    phoneNumberAvailable() {
      let phone_number = this.phone === null ? "" : this.phone;
      return phone_number.length === 10;
    },
    emailAvailable() {
      let current_email = this.email === null ? "" : this.email;
      return current_email.length > 0;
    },
  },
  methods: {
    ...mapActions("reviewFeedbackView", ["commitOnlyEntities"]),
    async getGlobalConfiguration() {
      let request_url =
        window.location.origin + "/api/business/configurations/global";

      await axios({
        method: "get",
        url: request_url,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          // 'X-Requested-With' : 'XMLHttpRequest',
        },
      }).then(({ data }) => {
        for (const key in data) {
          if (data.hasOwnProperty(key)) {
            const element = data[key];
            this.form.hasOwnProperty(element.key)
              ? (this.form[element.key] = element.value)
              : null;
          }
        }
      });
    },
    async requestReview() {
      const vm = this;
      let formData = new FormData();

      formData.append("request_review_methods", this.request_review_methods);

      //success message setting
      let success_message = "Request sent.";

      let request_url = `${window.location.origin}/api/business/feedbacks/create/${this.customer_id}`;

      let request_message = `Requesting review ...`;

      const toast = new Toast(request_message);
      toast.fire();

      await axios({
        method: "post",
        url: request_url,
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
        .then(({ data }) => {
          toast.success(success_message);
          toast.close();
          this.request_review_methods = [];
          this.commitOnlyEntities();
        })
        .catch(function(error) {
          toast.fail(error.response.data.errors);
          toast.close();
          this.request_review_methods = [];
        });

      await this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "review",
        "review_request",
        ""
      );
    },
  },
  async created() {
    await this.getGlobalConfiguration();
  },
};
</script>

<style lang="scss">
/* Request Review popup — same look as the other redesigned popups (logic is untouched, see <script>) */
#review-request-options {
  font-family: var(--zd-font-family);
  .modal-dialog { max-width: 460px; }
  .modal-content { border: 0; border-radius: 14px; overflow: hidden; box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25); }
  .rr-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 18px 20px 14px; border-bottom: 1px solid #e2e8f0; }
  .rr-title { margin: 0; font-size: 16px; font-weight: 700; color: #0f172a; line-height: 1.3; }
  .rr-subtitle { margin: 3px 0 0; font-size: 12.5px; color: #64748b; }
  .rr-close { flex: none; width: 30px; height: 30px; border: 0; border-radius: 8px; background: #f1f5f9; color: #475569; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; i { font-size: 20px; } &:hover { background: #e2e8f0; } }
  .rr-body { padding: 16px 20px; display: flex; flex-direction: column; gap: 10px; background: #f8fafc; }
  .rr-option { position: relative; display: flex; align-items: center; gap: 12px; margin: 0; padding: 12px 14px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; cursor: pointer; transition: border-color .15s, box-shadow .15s, background .15s;
    &:hover { border-color: #cbd5e1; }
    &.is-checked { border-color: #2563eb; background: #eff6ff; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12); }
  }
  .rr-input { position: absolute; opacity: 0; pointer-events: none; }
  .rr-box { flex: none; width: 20px; height: 20px; border: 1.5px solid #cbd5e1; border-radius: 6px; background: #fff; display: inline-flex; align-items: center; justify-content: center; color: transparent; i { font-size: 16px; } }
  .rr-option.is-checked .rr-box { background: #2563eb; border-color: #2563eb; color: #fff; }
  .rr-input:focus-visible ~ .rr-box { box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.3); }
  .rr-ico { flex: none; width: 34px; height: 34px; border-radius: 9px; display: inline-flex; align-items: center; justify-content: center; i { font-size: 19px; } }
  .rr-ico--sms { background: #ecfdf5; color: #16a34a; }
  .rr-ico--email { background: #eff6ff; color: #2563eb; }
  .rr-text { display: flex; flex-direction: column; min-width: 0; strong { text-transform: none; letter-spacing: 0; font-size: 14px; font-weight: 600; color: #0f172a; } small { text-transform: none; letter-spacing: 0; font-size: 12.5px; color: #64748b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } }
  .rr-empty { margin: 0; padding: 12px 14px; font-size: 13px; color: #92400e; background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; }
  .rr-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px; border-top: 1px solid #e2e8f0; background: #fff; }
  .rr-btn { display: inline-flex; align-items: center; gap: 6px; border-radius: 9px; padding: 8px 18px; font-weight: 600; &[disabled] { opacity: .5; cursor: not-allowed; } }
}
</style>
