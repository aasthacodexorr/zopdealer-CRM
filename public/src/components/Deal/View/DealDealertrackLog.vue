<template>
  <div
    class="tab-pane"
    id="deal-dealertrack-panel"
    aria-labelledby="DealerTrack Logs"
    role="tabpanel"
  >
    <section id="deal-dealertrack-list" class="dtlog-page">
      <!-- No logs (or still loading / could not be loaded) -->
      <inventory-tab-empty
        v-if="!dealertrack_logs.length"
        :loading="loading"
        :failed="failed"
        icon="bx-layer"
        title="No DealerTrack logs yet"
        text="Once this deal is exported to DealerTrack, every request and its status will show here."
        @retry="$emit('retry')"
      />
      <div v-else class="dtlog-card">
        <table class="dtlog-table">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">DT #</th>
              <th scope="col">Status</th>
              <th scope="col">Direction</th>
              <th scope="col">Complete Log</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="dealertrack_log in dealertrack_logs" :key="`dealertrack_log_${dealertrack_log.id}`">
              <td>{{ convertUnixToDate(dealertrack_log.created_at.date) }}</td>
              <td class="is-strong">{{ dealertrack_log.application_profile_id || "—" }}</td>
              <td v-html="badgeDOM(dealertrack_log.status)"></td>
              <td>{{ dealertrack_log.direction || "—" }}</td>
              <td>
                <button type="button" class="dtlog-btn" @click.prevent="openLogModal(dealertrack_log.complete_response)">
                  <i class="bx bx-file"></i> View Log
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
            <!-- Log Modal : START -->
            <div
              class="modal fade"
              id="dealerTrackLogModal"
              tabindex="-1"
              role="dialog"
              aria-labelledby="Dealertrack Log Modal"
              aria-hidden="true"
            >
              <div class="modal-dialog modal-lg" role="document">
                <div class="modal-content">
                  <!-- Modal Header : START -->
                  <div class="modal-header">
                    <h5 class="modal-title">Log File</h5>
                    <button
                      type="button"
                      id="dealerTrackLogModalClose"
                      class="close"
                      data-dismiss="modal"
                      aria-label="Close"
                    >
                      <span aria-hidden="true">&times;</span>
                    </button>
                  </div>
                  <!-- Modal Header : END -->

                  <!-- Modal Body : START -->
                  <div
                    class="modal-body"
                    style="
                      word-wrap: anywhere;
                      max-height: 70vh;
                      overflow-y: auto;
                    "
                  >
                    <span>
                      {{ complete_response }}
                    </span>
                  </div>
                  <!-- Modal Body : END -->
                </div>
              </div>
            </div>
            <!-- Log Modal : END -->
    </section>
  </div>
</template>
<script>
const moment = require("moment");
import InventoryTabEmpty from "../../Inventory/InventoryTabEmpty.vue";
export default {
  props: {
    dealertrack_logs: {
      required: true,
    },
    loading: { type: Boolean, default: false },
    failed: { type: Boolean, default: false },
  },
  emits: ["retry"],
  components: { InventoryTabEmpty },
  name: "DealDealertrackLog",
  data() {
    return {
      complete_response: "",
    };
  },
  methods: {
    badgeDOM(text) {
      switch (text) {
        case "SUCCESS":
          return `<span class='badge badge-light-success'>${text}</span>`;
          break;

        case "FAILED":
          return `<span class='badge badge-light-danger'>${text}</span>`;
          break;

        default:
          return `<span class='badge badge-light-secondary'>${text}</span>`;
          break;
      }
    },
    convertUnixToDate(unix_date) {
      return moment(unix_date).format("MM/DD/YYYY hh:mm A");
    },
    openLogModal(response) {
      this.complete_response = response;
      $("#dealerTrackLogModal").modal("show");
    },
  },
  mounted() {
    const vm = this;
    jQuery("#dealerTrackLogModal").on("hidden.bs.modal", function () {
      vm.$data.complete_response = "";
    });
  },
};
</script>
<style lang="scss">
/* Same look as the Commission tab */
.dtlog-page { padding: 12px 16px 24px; font-family: var(--zd-font-family); color: #0f172a;
  .dtlog-card { border: 1px solid #e2e8f0; border-radius: 14px; background: #fff; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); overflow-x: auto; }
  .dtlog-table { width: 100%; margin: 0; border-collapse: collapse;
    th { padding: 12px 16px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; font-size: 12.6px; font-weight: 700; letter-spacing: .02em; text-align: left; text-transform: uppercase; color: #0f172a; white-space: nowrap; }
    td { padding: 12px 16px; border-top: 1px solid #eef2f6; vertical-align: middle; font-size: 14.13px; color: #0f172a; white-space: nowrap; }
    tbody tr:first-child td { border-top: 0; }
    tbody tr:hover { background: #f8fafc; }
    .is-strong { font-weight: 600; } }
  .dtlog-btn { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; font-family: inherit; font-size: 13.12px; font-weight: 600; color: #0f172a; cursor: pointer;
    i { font-size: 16px; }
    &:hover { background: #f1f5f9; } }
}
</style>
