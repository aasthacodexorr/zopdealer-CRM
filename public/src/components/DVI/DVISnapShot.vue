<template>
  <div
    class="customizer zd-lead-snapshot-drawer border-left-blue-grey border-left-lighten-4 d-none d-lg-block"
    :class="isOpen ? 'open' : ''"
  >
    <a
      class="customizer-toggle zd-lead-snapshot-toggle"
      role="button"
      :title="isOpen ? 'Close DVI Information' : 'Open DVI Information'"
      @click="isOpen = !isOpen"
      ><i class="bx" :class="isOpen ? 'bx-chevron-right' : 'bx-chevron-left'"></i
    ></a>

    <div class="zd-ls-header">
      <div class="zd-ls-header-left">
        <span class="zd-ls-header-icon"><i class="bx bx-list-check"></i></span>
        <span class="zd-ls-header-title">DVI Information</span>
      </div>
      <button type="button" class="zd-ls-close" title="Close" @click="isOpen = false">
        <i class="bx bx-x"></i>
      </button>
    </div>

    <!-- Empty State -->
    <div class="zd-ls-body zd-ls-body--empty" v-show="!entity_id">
      <div class="zd-ls-empty-card">
        <span class="zd-ls-empty-icon"><i class="bx bx-search-alt"></i></span>
        <div class="zd-ls-empty-title">No DVI Selected</div>
        <p class="zd-ls-empty-text">
          Click the <i class="bx bx-search-alt"></i> icon on any DVI row to view a quick snapshot of its details.
        </p>
      </div>
    </div>

    <div class="zd-ls-body" v-show="entity_id">
      <!-- Loading -->
      <template v-if="isLoading">
        <div class="zd-ls-card zd-ls-hero">
          <div class="zd-ls-skel zd-ls-skel--avatar"></div>
          <div class="zd-ls-hero-info">
            <div class="zd-ls-skel zd-ls-skel--title"></div>
            <div class="zd-ls-skel zd-ls-skel--pill"></div>
          </div>
        </div>
        <div class="zd-ls-card">
          <div class="zd-ls-rows">
            <div class="zd-ls-row" v-for="n in 5" :key="'skel-row-' + n">
              <div class="zd-ls-skel zd-ls-skel--label"></div>
              <div class="zd-ls-skel zd-ls-skel--val"></div>
            </div>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="zd-ls-card zd-ls-hero">
          <div class="zd-ls-avatar"><i class="bx bx-list-check"></i></div>
          <div class="zd-ls-hero-info">
            <div class="zd-ls-hero-name" v-if="form.title" :title="form.title">{{ $helpers.truncate(form.title, 50, "...") }}</div>
            <div class="zd-ls-hero-desc" v-if="form.description" :title="form.description">
              {{ $helpers.truncate(form.description, 70, "...") }}
            </div>
            <div class="zd-ls-hero-badges">
              <span v-if="form.status" class="zd-ls-pill" :class="statusClass">{{ statusLabel }}</span>
            </div>
          </div>
        </div>

        <!-- Inspection (a row shows only when it has data) -->
        <div class="zd-ls-card" v-if="getAssigneeName(form.assignee) || form.odometer">
          <div class="zd-ls-card-head">
            <span class="zd-ls-head-title"><i class="bx bx-clipboard"></i><span>Inspection</span></span>
          </div>
          <div class="zd-ls-rows">
            <div class="zd-ls-row" v-if="getAssigneeName(form.assignee)">
              <span class="zd-ls-label">Assignee</span>
              <span class="zd-ls-value">{{ getAssigneeName(form.assignee) }}</span>
            </div>
            <div class="zd-ls-row" v-if="form.odometer">
              <span class="zd-ls-label">Odometer</span>
              <span class="zd-ls-value">{{ getFormattedOdometer(form.odometer) }}</span>
            </div>
          </div>
        </div>

        <!-- Inventory -->
        <div class="zd-ls-card" v-if="form.stock_no && form.stock_no != ''">
          <div class="zd-ls-card-head">
            <span class="zd-ls-head-title"><i class="bx bx-car"></i><span>Inventory Information</span></span>
          </div>
          <div class="zd-ls-rows">
            <div class="zd-ls-row" v-if="$helpers.hasValue(form.inventory.year)">
              <span class="zd-ls-label">Year</span>
              <span class="zd-ls-value zd-ls-copy" title="Click to Copy" @click="doCopy(`${form.inventory.year}`)">
                <span>{{ form.inventory.year }}</span>
                <i class="bx bx-copy zd-ls-copy-ico"></i>
              </span>
            </div>
            <div class="zd-ls-row" v-if="$helpers.hasValue(form.inventory.make)">
              <span class="zd-ls-label">Make</span>
              <span class="zd-ls-value zd-ls-copy" title="Click to Copy" @click="doCopy(`${form.inventory.make}`)">
                <span>{{ form.inventory.make }}</span>
                <i class="bx bx-copy zd-ls-copy-ico"></i>
              </span>
            </div>
            <div class="zd-ls-row" v-if="$helpers.hasValue(form.inventory.model)">
              <span class="zd-ls-label">Model</span>
              <span class="zd-ls-value zd-ls-copy" title="Click to Copy" @click="doCopy(`${form.inventory.model}`)">
                <span>{{ form.inventory.model }}</span>
                <i class="bx bx-copy zd-ls-copy-ico"></i>
              </span>
            </div>
            <div class="zd-ls-row" v-if="$helpers.hasValue(form.inventory.trim)">
              <span class="zd-ls-label">Trim</span>
              <span class="zd-ls-value">{{ $helpers.truncate(form.inventory.trim, 20, "...") }}</span>
            </div>
            <div class="zd-ls-row" v-if="$helpers.hasValue(form.stock_no)">
              <span class="zd-ls-label">Stock No</span>
              <span class="zd-ls-value zd-ls-copy" title="Click to Copy" @click="doCopy(`${form.stock_no}`)">
                <span>{{ form.stock_no }}</span>
                <i class="bx bx-copy zd-ls-copy-ico"></i>
              </span>
            </div>
          </div>
        </div>

        <!-- Issues -->
        <div class="zd-ls-card" v-if="parseInt(form.issues_count, 10) > 0 || getFailedItems.length > 0">
          <div class="zd-ls-card-head">
            <span class="zd-ls-head-title"><i class="bx bx-error-circle"></i><span>Issues</span></span>
            <span class="zd-ls-count zd-ls-count--red">{{ form.issues_count }}</span>
          </div>
          <div class="zd-ls-notes" v-if="getFailedItems.length > 0">
            <div class="zd-ls-note" v-for="item in getFailedItems" :key="`failed_item_${item.id}`">
              <div class="zd-ls-note-title">{{ item.title }}</div>
              <div class="zd-ls-note-desc" v-if="item.description">{{ item.description }}</div>
              <div class="zd-ls-note-reason" v-if="item.reason"><strong>Reason:</strong> {{ item.reason }}</div>
              <div class="zd-ls-note-desc" v-if="item.comment"><strong>Comment:</strong> {{ item.comment }}</div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <div class="zd-ls-footer" v-if="entity_id && !isLoading && form.inventory.vin !== ''">
      <button type="button" class="btn btn-primary w-100" @click.prevent="downloadPDF">
        <i class="bx bx-printer"></i> Print
      </button>
    </div>
  </div>
</template>
<script>
import Toast from "../../library/Toast";
import { mapGetters, mapActions } from "vuex";
export default {
  name: "DVISnapShot",
  data() {
    return {
      isOpen: false,
      isLoading: false,
      entity_id: null,
      form: {
        title: "",
        description: "",
        odometer: "",
        require_odometer: "",
        stock_no: "",
        status: "INCOMPLETE",
        assignee: null,
        issues_count: 0,
        inventory: {
          year: "",
          make: "",
          model: "",
          trim: "",
          vin: "",
        },
        items: [],
      },
    };
  },
  computed: {
    ...mapGetters("users", ["allUsers"]),
    statusClass() {
      if (this.form.status == "COMPLETE") return "zd-ls-pill--green";
      if (this.form.status == "ARCHIVE") return "zd-ls-pill--amber";
      if (this.form.status == "INCOMPLETE") return "zd-ls-pill--red";
      return "zd-ls-pill--muted";
    },
    statusLabel() {
      return this.form.status ? this.form.status.charAt(0) + this.form.status.substring(1).toLowerCase() : "";
    },
    getFailedItems() {
      return this.form.items.filter((item) => {
        if (item) {
          if (item.hasOwnProperty("status") && item.status) {
            return item.status.toUpperCase() === "FAIL";
          }
        }
      });
    },
  },
  methods: {
    ...mapActions("users", ["getAllUsers"]),
    doCopy(current_string) {
      this.$helpers.doCopy(this, current_string);
    },
    getAssigneeName(assignee_id) {
      return this.$helpers.assigneeName(this.allUsers, assignee_id, ""); // "" when nobody is assigned
    },
    getFormattedOdometer(odometer) {
      return new Intl.NumberFormat("en-US").format(odometer);
    },
    getDVI(id) {
      const vm = this;
      this.isLoading = true;
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/dvi/render/${id}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
      })
        .then(({ data }) => {
          if (id != vm.entity_id) return; // another DVI was opened meanwhile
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
            for (const key in this.form["inventory"]) {
              if (
                this.form["inventory"].hasOwnProperty(key) &&
                data["inventory"].hasOwnProperty(key)
              ) {
                this.form["inventory"][key] = data["inventory"][key];
              }
            }
          }

          this.form["items"] = data["items"] || [];
          if (id == vm.entity_id) vm.isLoading = false;
        })
        .catch(({ response }) => {
          if (id == vm.entity_id) vm.isLoading = false;
          let error = "There were some errors in retrieving DVI details.";
          const toast = new Toast(error);
          toast.fire();
          toast.fail(error);
          toast.close();
        });
    },
    downloadPDF() {
      axios({
        method: "get",
        url: `${window.location.origin}/api/business/dvi/pdf/dvi-complete/generate/${this.entity_id}`,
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
    resetForm() {
      for (const key in this.form) {
        if (!["items", "inventory"].includes(key)) {
          this.form[key] = "";
        }
      }

      if (this.form.hasOwnProperty("inventory")) {
        for (const key in this.form["inventory"]) {
          this.form["inventory"][key] = "";
        }
      }

      this.form["items"] = [];
    },
  },
  async created() {
    const vm = this;
    await this.getAllUsers();
    Event.listen("change_selected_dvi_id_for_snapshot", (data) => {
      vm.resetForm();
      vm.$data.entity_id = data;
      vm.getDVI(vm.$data.entity_id);
      vm.$data.isOpen = true;
    });
  },
  beforeUnmount() {
    Event.vue.$off("change_selected_dvi_id_for_snapshot", null);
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

/* DVI only */
.zd-ls-card { flex-shrink: 0; } /* scroll the panel instead of cutting the cards on short screens */
.zd-ls-avatar i { font-size: 20px; }
.zd-ls-hero-desc { font-size: 12.12px; color: #64748b; line-height: 1.35; margin-bottom: 5px; }
.zd-ls-pill--green { background: #e3f6e8; color: #1e8a43; }
.zd-ls-pill--amber { background: #fff3d1; color: #a26a00; }
.zd-ls-pill--red { background: #fde6e6; color: #c23434; }
.zd-ls-count--red { background: #fde6e6; color: #c23434; }
.zd-ls-note-reason { font-size: 12.12px; color: #c23434; line-height: 1.4; }
.zd-ls-footer { flex: 0 0 auto; padding: 10px 12px; background: #fff; border-top: 1px solid #e2e8f0; }
</style>
