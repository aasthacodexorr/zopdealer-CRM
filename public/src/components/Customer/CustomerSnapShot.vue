<template>
  <div
    class="customizer zd-lead-snapshot-drawer border-left-blue-grey border-left-lighten-4 d-none d-lg-block"
    :class="isOpen ? 'open' : ''"
  >
    <a
      class="customizer-toggle zd-lead-snapshot-toggle"
      role="button"
      :title="isOpen ? 'Close Customer Information' : 'Open Customer Information'"
      @click="isOpen = !isOpen"
      ><i class="bx" :class="isOpen ? 'bx-chevron-right' : 'bx-chevron-left'"></i
    ></a>

    <!-- Sticky Drawer Header -->
    <div class="zd-ls-header">
      <div class="zd-ls-header-left">
        <span class="zd-ls-header-icon"><i class="bx bx-id-card"></i></span>
        <span class="zd-ls-header-title">Customer Information</span>
      </div>
      <button type="button" class="zd-ls-close" title="Close" @click="isOpen = false">
        <i class="bx bx-x"></i>
      </button>
    </div>

    <!-- Empty State -->
    <div class="zd-ls-body zd-ls-body--empty" v-show="!entity_id">
      <div class="zd-ls-empty-card">
        <span class="zd-ls-empty-icon"><i class="bx bx-search-alt"></i></span>
        <div class="zd-ls-empty-title">No Customer Selected</div>
        <p class="zd-ls-empty-text">
          Click the <i class="bx bx-search-alt"></i> icon on any customer row to view a quick snapshot of their details.
        </p>
      </div>
    </div>

    <!-- Loaded Snapshot Content -->
    <div class="zd-ls-body" v-show="entity_id">
      <template v-if="isLoading">
        <div class="zd-ls-card zd-ls-hero">
          <div class="zd-ls-skel zd-ls-skel--avatar"></div>
          <div class="zd-ls-hero-info">
            <div class="zd-ls-skel zd-ls-skel--title"></div>
            <div class="zd-ls-hero-badges">
              <div class="zd-ls-skel zd-ls-skel--pill"></div>
              <div class="zd-ls-skel zd-ls-skel--pill zd-ls-skel--pill-sm"></div>
            </div>
          </div>
        </div>
        <div class="zd-ls-card">
          <div class="zd-ls-card-head">
            <span class="zd-ls-head-title"><i class="bx bx-user"></i><span>Personal Information</span></span>
          </div>
          <div class="zd-ls-rows">
            <div class="zd-ls-row" v-for="n in 5" :key="'skel-row-' + n">
              <div class="zd-ls-skel zd-ls-skel--label"></div>
              <div class="zd-ls-skel zd-ls-skel--val"></div>
            </div>
          </div>
        </div>
      </template>

      <template v-else>
        <!-- Customer Hero Summary -->
        <div class="zd-ls-card zd-ls-hero" v-if="fullName || form.company_name || form.city">
          <div class="zd-ls-avatar">
            <template v-if="fullName">{{ ((form.first_name || '')[0] || '') + ((form.last_name || '')[0] || '') }}</template>
            <i v-else class="bx bx-user"></i>
          </div>
          <div class="zd-ls-hero-info">
            <div v-if="fullName" class="zd-ls-hero-name zd-ls-copy" title="Click to Copy" @click="doCopy(fullName)">
              <span>{{ fullName }}</span>
              <i class="bx bx-copy zd-ls-copy-ico"></i>
            </div>
            <div class="zd-ls-hero-badges">
              <span v-if="form.company_name" class="zd-ls-pill zd-ls-pill--blue zd-ls-copy" title="Click to Copy" @click="doCopy(`${form.company_name}`)">{{ $helpers.truncate(form.company_name, 24, "...") }}</span>
              <span v-if="form.city" class="zd-ls-pill zd-ls-pill--muted">{{ form.city }}</span>
            </div>
          </div>
        </div>

        <!-- Personal Information Card (a row shows only when it has data) -->
        <div class="zd-ls-card" v-if="hasPersonalInfo">
          <div class="zd-ls-card-head">
            <span class="zd-ls-head-title"><i class="bx bx-user"></i><span>Personal Information</span></span>
          </div>
          <div class="zd-ls-rows">
            <div class="zd-ls-row" v-if="fullName">
              <span class="zd-ls-label">Full Name</span>
              <span class="zd-ls-value zd-ls-copy" title="Click to Copy" @click="doCopy(fullName)">
                <span>{{ fullName }}</span>
                <i class="bx bx-copy zd-ls-copy-ico"></i>
              </span>
            </div>
            <div class="zd-ls-row" v-if="$helpers.hasValue(form.phone)">
              <span class="zd-ls-label">Phone Number</span>
              <span class="zd-ls-value zd-ls-copy" title="Click to Copy" @click="doCopy(`${form.phone}`)">
                <span>{{ formatPhoneNumber || form.phone }}</span>
                <i class="bx bx-copy zd-ls-copy-ico"></i>
              </span>
            </div>
            <div class="zd-ls-row" v-if="$helpers.hasValue(form.mobile)">
              <span class="zd-ls-label">Mobile Number</span>
              <span class="zd-ls-value zd-ls-copy" title="Click to Copy" @click="doCopy(`${form.mobile}`)">
                <span>{{ formatMobileNumber || form.mobile }}</span>
                <i class="bx bx-copy zd-ls-copy-ico"></i>
              </span>
            </div>
            <div class="zd-ls-row" v-if="$helpers.hasValue(form.email)">
              <span class="zd-ls-label">Email</span>
              <span class="zd-ls-value zd-ls-copy zd-ls-value--truncate" :title="form.email ? 'Click to Copy: ' + form.email : ''" @click="doCopy(`${form.email}`)">
                <span>{{ form.email }}</span>
                <i class="bx bx-copy zd-ls-copy-ico"></i>
              </span>
            </div>
            <div class="zd-ls-row" v-if="$helpers.hasValue(form.company_name)">
              <span class="zd-ls-label">Company Name</span>
              <span class="zd-ls-value zd-ls-copy" title="Click to Copy" @click="doCopy(`${form.company_name}`)">
                <span>{{ $helpers.truncate(form.company_name, 20, "...") }}</span>
                <i class="bx bx-copy zd-ls-copy-ico"></i>
              </span>
            </div>
            <div class="zd-ls-row" v-if="assigneeName">
              <span class="zd-ls-label">Assignee</span>
              <span class="zd-ls-value">{{ assigneeName }}</span>
            </div>
          </div>
        </div>

        <!-- Address Card -->
        <div class="zd-ls-card" v-if="completeAddress">
          <div class="zd-ls-card-head">
            <span class="zd-ls-head-title"><i class="bx bx-map"></i><span>Address</span></span>
          </div>
          <div class="zd-ls-rows">
            <div class="zd-ls-row">
              <span class="zd-ls-value">{{ completeAddress }}</span>
            </div>
          </div>
        </div>

        <!-- Additional Notes Card -->
        <div class="zd-ls-card" v-show="form.additional_information || all_notes.length > 0">
          <div class="zd-ls-card-head">
            <span class="zd-ls-head-title"><i class="bx bx-note"></i><span>Additional Notes</span></span>
            <span class="zd-ls-count" v-if="all_notes.length > 0">{{ all_notes.length }}</span>
          </div>
          <div class="zd-ls-notes">
            <div class="zd-ls-note" v-if="form.additional_information">
              <div class="zd-ls-note-desc">{{ form.additional_information }}</div>
            </div>
            <div class="zd-ls-note" :key="each_note.id + `_snapshot_note`" v-for="each_note in all_notes">
              <div class="zd-ls-note-title" v-if="each_note.title">{{ $helpers.truncate(each_note.title, 50, "...") }}</div>
              <div class="zd-ls-note-desc" v-if="each_note.description != null && each_note.description != ''">
                {{ each_note.description }}
              </div>
              <a v-if="each_note.attachment != null" class="zd-ls-attachment" :href="parseAbsoluteOrRelativeUrl(each_note.attachment)" target="_blank">
                <i class="bx bx-link-alt"></i>
                <span>{{ attachment_link(each_note.attachment) }}</span>
              </a>
              <div class="zd-ls-note-meta">
                <span class="zd-ls-note-author">{{ note_author(each_note.user_id) }}</span>
                <span class="zd-ls-note-time"><i class="bx bx-time-five"></i> {{ modified_data(each_note.updated_at) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Deals -->
        <template v-for="deal in deals" :key="`customer_snap_shot_deal` + deal.id">
          <div class="zd-ls-card" v-if="hasInventories(deal) && hasInventoryDetails(deal.inventories)">
            <div class="zd-ls-card-head">
              <span class="zd-ls-head-title">
                <i class="bx bx-car"></i>
                <span>{{ deal.inventories[0]["details"]["year"] }} {{ deal.inventories[0]["details"]["make"] }} {{ deal.inventories[0]["details"]["model"] }}</span>
              </span>
            </div>
            <div class="zd-ls-rows">
              <div class="zd-ls-row" v-if="$helpers.hasValue(deal.inventories[0].details.stock_no)">
                <span class="zd-ls-label">Stock No</span>
                <span class="zd-ls-value zd-ls-copy" title="Click to Copy" @click="doCopy(`${deal['inventories'][0]['details']['stock_no']}`)">
                  <span>{{ deal.inventories[0]["details"]["stock_no"] }}</span>
                  <i class="bx bx-copy zd-ls-copy-ico"></i>
                </span>
              </div>
              <div class="zd-ls-row" v-if="$helpers.hasValue(deal.inventories[0].details.vin)">
                <span class="zd-ls-label">VIN</span>
                <span class="zd-ls-value zd-ls-copy zd-ls-mono" title="Click to Copy" @click="doCopy(`${deal['inventories'][0]['details']['vin']}`)">
                  <span>{{ deal.inventories[0]["details"]["vin"] }}</span>
                  <i class="bx bx-copy zd-ls-copy-ico"></i>
                </span>
              </div>
              <div class="zd-ls-row" v-if="$helpers.hasValue(deal.type)">
                <span class="zd-ls-label">Type</span>
                <span class="zd-ls-value">{{ deal.type }}</span>
              </div>
              <div class="zd-ls-row" v-if="$helpers.hasValue(deal.status)">
                <span class="zd-ls-label">Status</span>
                <span class="zd-ls-value" v-html="switchStatus(deal.status)"></span>
              </div>
              <div class="zd-ls-row" v-if="$helpers.hasValue(deal.date) && parseDate(deal.date)">
                <span class="zd-ls-label">Date</span>
                <span class="zd-ls-value">{{ parseDate(deal.date) }}</span>
              </div>
            </div>
          </div>
        </template>
      </template>
    </div>
  </div>
</template>
<script>
import Toast from "../../library/Toast";
import { mapGetters, mapActions } from "vuex";
export default {
  name: "CustomerSnapShot",
  data() {
    return {
      deals: [],
      all_notes: [],
      isOpen: false,
      isLoading: false,
      entity_id: null,
      form: {
        first_name: "",
        last_name: "",
        customer_type: 0,
        company_name: "",
        rin: "",
        tax_number: "",
        street_address: "",
        apt: "",
        city: "",
        province: "",
        postal_code: "",
        country: "",
        phone: "",
        fax: "",
        mobile: "",
        email: "",
        driver_licence: "",
        rin_or_dl_flag: 1,
        driver_licence_expiry_date: "",
        date_of_birth: "",
        mvda: "",
        year_end: "",
        sales_person_registration: "",
        additional_information: "",
        assignee: "",
      },
    };
  },
  computed: {
    ...mapGetters("users", ["allUsers"]),
    // First + last name without gaps; empty when the record has no name
    fullName() {
      return [this.form.first_name, this.form.last_name]
        .filter((name) => this.$helpers.hasValue(name))
        .join(" ");
    },
    hasPersonalInfo() {
      const { phone, mobile, email, company_name } = this.form;
      return !!(
        this.fullName ||
        this.assigneeName ||
        [phone, mobile, email, company_name].some((value) => this.$helpers.hasValue(value))
      );
    },
    formatPhoneNumber() {
      return this.$helpers.formatPhoneNumber(`${this.form.phone}`);
    },
    formatMobileNumber() {
      return this.$helpers.formatPhoneNumber(`${this.form.mobile}`);
    },
    completeAddress() {
      const has = this.$helpers.hasValue;
      const { apt, street_address, city, province, postal_code } = this.form;
      // Only the parts that have data, so there are no stray commas
      const street = has(street_address)
        ? [apt, street_address].filter(has).join(" ")
        : "";
      return [street, city, province, postal_code].filter(has).join(", ");
    },
    assigneeName() {
      // "" when nobody is assigned, so the row is hidden
      return this.$helpers.assigneeName(this.allUsers, this.form.assignee, "");
    },
  },
  methods: {
    ...mapActions("users", ["getAllUsers"]),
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
      for (const key in this.form) {
        this.form[key] = "";
      }

      this.form.rin_or_dl_flag = 1;
      this.form.customer_type = 0;
    },
    async getCustomer(id) {
      const vm = this;
      await axios({
        method: "get",
        url: `${window.location.origin}/api/business/customers/show/${id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          for (const key in this.form) {
            if (this.form.hasOwnProperty(key) && data.hasOwnProperty(key)) {
              this.form[key] = data[key];
            }
          }
        })
        .catch(({ response }) => {
          let error =
            "There were some errors in retrieving the customer details.";
          const toast = new Toast(error);
          toast.fire();
          toast.fail(error);
          toast.close();
        });
    },
    async getAllCustomerDeals(customer_id) {
      const vm = this;
      await axios({
        method: "get",
        url:
          window.location.origin +
          "/api/business/customers/" +
          customer_id +
          "/deals",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.deals = data.deals;
        })
        .catch(({ response }) => {
          console.log(response);
        });
    },
    hasInventories(deal) {
      return deal.hasOwnProperty("inventories") && deal["inventories"];
    },
    hasInventoryDetails(inventory) {
      try {
        if (typeof inventory === "undefined") {
          return false;
        }

        if (inventory.hasOwnProperty("0")) {
          if (inventory[0].hasOwnProperty("details")) {
            return inventory[0]["details"].hasOwnProperty("year");
          }
        }

        return false;
      } catch (error) {
        return false;
      }
    },
    async allNotes(customer_id) {
      await axios({
        method: "get",
        url:
          window.location.origin +
          `/api/business/customers/${customer_id}/notes`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          this.all_notes = data.all_notes;
        })
        .catch((response) => {});
    },
  },
  async created() {
    const vm = this;
    await this.getAllUsers();
    Event.listen("change_selected_customer_id_for_snapshot", (data) => {
      vm.resetForm();
      vm.$data.entity_id = data;
      vm.isLoading = true;
      vm.getCustomer(vm.$data.entity_id).finally(() => {
        vm.isLoading = false;
      });
      vm.allNotes(vm.$data.entity_id);
      vm.getAllCustomerDeals(vm.$data.entity_id);
      vm.$data.isOpen = true;
    });
  },
  beforeUnmount() {
    Event.vue.$off("change_selected_customer_id_for_snapshot", null);
  },
};
</script>
<style scoped lang="scss">
.customizer.zd-lead-snapshot-drawer {
  width: 340px !important;
  right: -340px !important;
  background: #f5f7fb !important;
  border-left: 1px solid #e2e8f0 !important;
  box-shadow: -8px 0 28px rgba(15, 23, 42, 0.1) !important;
  display: flex !important;
  flex-direction: column !important;
  font-family: var(--zd-font-family) !important;
  color: #0f172a;

  &.open {
    right: 0 !important;
  }
}

.zd-ls-header {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
}

.zd-ls-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.zd-ls-header-icon {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: #eff6ff;
  color: #2563eb;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16.16px;
}

.zd-ls-header-title {
  font-size: 14.14px;
  font-weight: 700;
  color: #0f172a;
}

.zd-ls-close {
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20.2px;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background: #f1f5f9;
    color: #0f172a;
  }
}

.zd-ls-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  &--empty {
    justify-content: center;
  }
}

.zd-ls-empty-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 24px 16px;
  text-align: center;
}

.zd-ls-empty-icon {
  width: 44px;
  height: 44px;
  margin: 0 auto 10px;
  border-radius: 50%;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22.22px;
}

.zd-ls-empty-title {
  font-size: 14.14px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 4px;
}

.zd-ls-empty-text {
  margin: 0;
  font-size: 12.625px;
  color: #64748b;
  line-height: 1.45;
}

.zd-ls-card {
  flex-shrink: 0; /* scroll the panel instead of cutting the cards on short screens */
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
}

.zd-ls-hero {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px;
}

.zd-ls-avatar {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #eff6ff;
  border: 1px solid #dbeafe;
  color: #2563eb;
  font-size: 14.14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  text-transform: uppercase;
}

.zd-ls-hero-info {
  min-width: 0;
  flex: 1 1 auto;
}

.zd-ls-hero-name {
  font-size: 14.14px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.25;
  margin-bottom: 4px;
}

.zd-ls-hero-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.zd-ls-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11.615px;
  font-weight: 600;
  line-height: 1.3;

  &--blue {
    background: #eff6ff;
    color: #1d4ed8;
  }

  &--muted {
    background: #f1f5f9;
    color: #475569;
  }
}

.zd-ls-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: #eff6ff;
  border-bottom: 1px solid #dbeafe;
}

.zd-ls-head-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.12px;
  font-weight: 700;
  color: #0f172a;

  i {
    font-size: 15.15px;
    color: #2563eb;
  }
}

.zd-ls-count {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 11.11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.zd-ls-rows {
  padding: 4px 12px;
}

.zd-ls-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 0;
  border-bottom: 1px solid #f1f5f9;

  &:last-child {
    border-bottom: 0;
  }
}

.zd-ls-label {
  font-size: 12.12px;
  font-weight: 500;
  color: #64748b;
  flex-shrink: 0;
}

.zd-ls-value {
  font-size: 12.625px;
  font-weight: 600;
  color: #0f172a;
  text-align: right;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;

  &--truncate > span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.zd-ls-mono {
  font-variant-numeric: tabular-nums;
  font-size: 12.12px;
}

.zd-ls-copy {
  cursor: pointer;

  &:hover {
    color: #2563eb;
  }

  &:hover .zd-ls-copy-ico {
    opacity: 1;
    color: #2563eb;
  }
}

.zd-ls-copy-ico {
  font-size: 13.13px;
  color: #94a3b8;
  opacity: 0.7;
  flex-shrink: 0;
  transition: opacity 0.15s ease, color 0.15s ease;
}

.zd-ls-notes {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.zd-ls-note {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 9px 10px;
}

.zd-ls-note-title {
  font-size: 12.625px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 3px;
}

.zd-ls-note-desc {
  font-size: 12.12px;
  color: #334155;
  line-height: 1.4;
  margin-bottom: 6px;
}

.zd-ls-attachment {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  padding: 4px 8px;
  margin-bottom: 6px;
  border-radius: 6px;
  background: #eff6ff;
  border: 1px solid #dbeafe;
  color: #2563eb;
  font-size: 11.615px;
  font-weight: 500;
  text-decoration: none;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover {
    background: #dbeafe;
    color: #1d4ed8;
  }
}

.zd-ls-note-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.11px;
  color: #64748b;
}

.zd-ls-note-author {
  font-weight: 600;
  color: #475569;
}

.zd-ls-note-time {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

@keyframes zd-ls-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.zd-ls-skel {
  border-radius: 6px;
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 200% 100%;
  animation: zd-ls-shimmer 1.35s ease-in-out infinite;

  &--avatar {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    flex-shrink: 0;
  }

  &--title {
    height: 15px;
    width: 140px;
    margin-bottom: 6px;
  }

  &--pill {
    height: 20px;
    width: 64px;
  }

  &--pill-sm {
    width: 78px;
  }

  &--label {
    height: 12px;
    width: 82px;
  }

  &--val {
    height: 13px;
    width: 128px;
  }

  &--line {
    height: 12px;
    width: 100%;
    margin-bottom: 6px;
  }

  &--line-short {
    width: 65%;
    margin-bottom: 0;
  }
}

.customizer .customizer-toggle.zd-lead-snapshot-toggle {
  left: -28px !important;
  top: 50% !important;
  transform: translateY(-50%) !important;
  width: 28px !important;
  height: 52px !important;
  padding: 0 !important;
  border: 1px solid #dbeafe !important;
  border-right: 0 !important;
  border-radius: 10px 0 0 10px !important;
  background: #2563eb !important;
  color: #ffffff !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-size: 20.2px !important;
  line-height: 1 !important;
  cursor: pointer;
  box-shadow: -3px 2px 10px rgba(37, 99, 235, 0.22) !important;
  transition: background-color 0.15s ease;

  &:hover {
    background: #1d4ed8 !important;
  }

  i {
    font-size: 20.2px !important;
    color: #ffffff !important;
    line-height: 1 !important;
  }
}
</style>
