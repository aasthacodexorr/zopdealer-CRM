<template>
  <div v-if="isAuthorized" class="vd-root tdd-root">
    <div class="app-content content fixed-height-block" style="overflow: visible">
      <div class="vd-bar">
        <router-link title="Back To List" :to="{ name: 'test-drive-list' }" class="vd-back" exact>
          <i class="bx bx-arrow-back"></i>
        </router-link>
        <div class="vd-title">
          <h2>{{ printData ? vehicleTitle : "Test Drive Details" }}</h2>
          <p v-if="printData">
            Stock # {{ vehicle.stock_no || "N/A" }} · VIN {{ vehicle.vin || "N/A" }} · Created
            {{ formatDateTime(dateOf(printData.test_drive.created_at)) }} · Updated
            {{ formatDateTime(dateOf(printData.test_drive.updated_at)) }}
          </p>
          <p v-else>Vehicle, customer, photos and documents of this test drive.</p>
        </div>
        <div class="tdd-actions" v-if="printData">
          <span class="lr-pill tdd-cap" :class="getStatusClass(printData.test_drive.status)">{{
            statusText(printData.test_drive.status)
          }}</span>
          <button type="button" @click="exportCSV" class="btn btn-light-secondary">
            <i class="bx bx-export"></i> Export CSV
          </button>
          <button type="button" @click="exportPDF" class="btn btn-primary">
            <i class="bx bxs-file-pdf"></i> Export PDF
          </button>
        </div>
      </div>
    </div>
    <div class="app-content content">
      <div class="content-overlay"></div>
      <div class="content-body mb-3" id="test-drive-detail">
        <section class="vd-page">
          <!-- Loading -->
          <div v-if="isLoadingPrintData" class="vd-card tdd-state">
            <i class="bx bx-loader-alt bx-spin"></i>
            <span>Loading test drive details...</span>
          </div>

          <template v-else-if="printData">
            <!-- 1. Test Drive Information -->
            <div class="vd-card">
              <div class="vd-head">
                <span class="vd-ico vd-ico--blue"><i class="bx bx-car"></i></span>
                <h5>Test Drive Information</h5>
                <p>Time, odometer and sales rep</p>
              </div>
              <div class="row vd-body">
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Start Time</label>
                  <div class="tdd-value">{{ formatDateTime(printData.test_drive.start_time) }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">End Time</label>
                  <div class="tdd-value">{{ formatDateTime(printData.test_drive.end_time) }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Total Duration</label>
                  <div class="tdd-value">{{ printData.duration_minutes ? printData.duration_minutes + " minutes" : "N/A" }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Starting Odometer</label>
                  <div class="tdd-value">{{ withKm(formatNumber(printData.test_drive.odo_start)) }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Ending Odometer</label>
                  <div class="tdd-value">{{ withKm(formatNumber(printData.test_drive.odo_end)) }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Distance Traveled</label>
                  <div class="tdd-value">{{ withKm(getDistanceTraveled()) }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Sales Rep</label>
                  <div class="tdd-value">{{ salesPersonName || "N/A" }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Number Plate</label>
                  <div class="tdd-value">{{ printData.test_drive.number_plate || "N/A" }}</div>
                </div>
              </div>
            </div>

            <!-- 2. Customer Information -->
            <div class="vd-card" v-if="printData.customer">
              <div class="vd-head">
                <span class="vd-ico vd-ico--purple"><i class="bx bx-user"></i></span>
                <h5>Customer Information</h5>
                <p>Contact details and driver license</p>
              </div>
              <div class="row vd-body">
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Name</label>
                  <div class="tdd-value">{{ getCustomerName(printData.customer) }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Phone</label>
                  <div class="tdd-value">{{ printData.customer.phone || "N/A" }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Email</label>
                  <div class="tdd-value">{{ printData.customer.email || "N/A" }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Driver License</label>
                  <div class="tdd-value">{{ driverLicense }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Driver License Expiry</label>
                  <div class="tdd-value">{{ formatDate(printData.customer.license_expiry) }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Address</label>
                  <div class="tdd-value">{{ customerAddress || "N/A" }}</div>
                </div>
              </div>
              <div class="tdd-photos tdd-photos--wide">
                <div class="tdd-photo">
                  <div class="tdd-photo-title">Driver License (Front)</div>
                  <a v-if="printData.customer.license_front" :href="parseAbsoluteOrRelativeUrl(printData.customer.license_front)" target="_blank" class="tdd-photo-box">
                    <img :src="parseAbsoluteOrRelativeUrl(printData.customer.license_front)" alt="" />
                  </a>
                  <div v-else class="tdd-photo-box tdd-photo-box--empty"><i class="bx bx-image"></i> Not uploaded</div>
                  <small v-if="printData.customer.license_front">Uploaded: {{ formatDateTime(dateOf(printData.customer.created_at)) }}</small>
                </div>
                <div class="tdd-photo">
                  <div class="tdd-photo-title">Driver License (Back)</div>
                  <a v-if="printData.customer.license_back" :href="parseAbsoluteOrRelativeUrl(printData.customer.license_back)" target="_blank" class="tdd-photo-box">
                    <img :src="parseAbsoluteOrRelativeUrl(printData.customer.license_back)" alt="" />
                  </a>
                  <div v-else class="tdd-photo-box tdd-photo-box--empty"><i class="bx bx-image"></i> Not uploaded</div>
                  <small v-if="printData.customer.license_back">Uploaded: {{ formatDateTime(dateOf(printData.customer.created_at)) }}</small>
                </div>
              </div>
            </div>

            <!-- 3. Photos -->
            <div class="vd-card" v-if="printData.photos && printData.photos.length > 0">
              <div class="vd-head">
                <span class="vd-ico vd-ico--teal"><i class="bx bx-image"></i></span>
                <h5>Photos</h5>
              </div>
              <div class="tdd-photos">
                <div class="tdd-photo" v-for="photo in printData.photos" :key="photo.id">
                  <div class="tdd-photo-title">{{ photo.photo_type === 'pre' ? 'Pre-Drive' : 'Post-Drive' }} Photo</div>
                  <a v-if="photo.photo_url" :href="parseAbsoluteOrRelativeUrl(photo.photo_url)" target="_blank" class="tdd-photo-box">
                    <img :src="parseAbsoluteOrRelativeUrl(photo.photo_url)" alt="" />
                  </a>
                  <div v-else class="tdd-photo-box tdd-photo-box--empty"><i class="bx bx-image"></i> Not uploaded</div>
                  <small v-if="photo.photo_url">Uploaded: {{ formatDateTime(dateOf(photo.created_at)) }}</small>
                </div>
              </div>
            </div>

            <!-- 4. Documents -->
            <div class="vd-card" v-if="printData.documents && printData.documents.length > 0">
              <div class="vd-head">
                <span class="vd-ico vd-ico--amber"><i class="bx bx-file"></i></span>
                <h5>Documents</h5>
              </div>
              <div class="tdd-photos tdd-photos--wide">
                <div class="tdd-photo" v-for="document in printData.documents" :key="document.id">
                  <div class="tdd-photo-title">{{ formatDocumentType(document.document_type) }}</div>
                  <a v-if="document.document_url" :href="parseAbsoluteOrRelativeUrl(document.document_url)" target="_blank" class="tdd-photo-box">
                    <img :src="parseAbsoluteOrRelativeUrl(document.document_url)" alt="" />
                  </a>
                  <div v-else class="tdd-photo-box tdd-photo-box--empty"><i class="bx bx-image"></i> Not uploaded</div>
                  <small v-if="document.document_url">Uploaded: {{ formatDateTime(dateOf(document.created_at)) }}</small>
                </div>
              </div>
            </div>

            <!-- 5. Notes -->
            <div class="vd-card" v-if="printData.test_drive.notes">
              <div class="vd-head">
                <span class="vd-ico vd-ico--gray"><i class="bx bx-note"></i></span>
                <h5>Notes</h5>
              </div>
              <div class="tdd-notes">{{ printData.test_drive.notes }}</div>
            </div>

            <!-- 6. GPS Tracking Summary -->
            <div class="vd-card" v-if="printData.gps_points && printData.gps_points.length > 0">
              <div class="vd-head">
                <span class="vd-ico vd-ico--teal"><i class="bx bx-map"></i></span>
                <h5>GPS Tracking Summary</h5>
              </div>
              <div class="row vd-body">
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Total GPS Points</label>
                  <div class="tdd-value">{{ printData.gps_points.length }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">GPS Distance</label>
                  <div class="tdd-value">{{ printData.distance_km ? printData.distance_km + " km" : "N/A" }}</div>
                </div>
                <div class="col-md-4 col-12 form-group">
                  <label class="vd-label">Route Tracked</label>
                  <div class="tdd-value">{{ "Yes" }}</div>
                </div>
              </div>
            </div>

            <!-- 7. Audit Trail -->
            <div class="vd-card" v-if="printData.events && printData.events.length > 0">
              <div class="vd-head">
                <span class="vd-ico vd-ico--gray"><i class="bx bx-history"></i></span>
                <h5>Audit Trail</h5>
                <p>What happened on this test drive</p>
              </div>
              <div class="table-responsive">
                <table class="tdd-table">
                  <thead>
                    <tr>
                      <th>Date/Time</th>
                      <th>Event</th>
                      <th>User</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(event, event_index) in printData.events" :key="event.id || event_index">
                      <td>{{ formatDateTime(dateOf(event.timestamp)) }}</td>
                      <td class="tdd-cap">{{ statusText(event.event) }}</td>
                      <td>{{ salesPersonName || "System" }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </template>

          <!-- Could not be loaded -->
          <div v-else class="vd-card tdd-state tdd-state--error">
            <i class="bx bx-error-circle"></i>
            <span>This test drive could not be loaded.</span>
            <button type="button" class="btn btn-light-secondary btn-sm" @click="reload">Try again</button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
<script>
const moment = require("moment");
import axios from "axios";

export default {
  props: {
    id: {required: true},
    application: {required: false},
    app_metadata: {required: true},
  },
  name: "TestDriveDetail",
  data() {
    return {
      printData: null,
      isLoadingPrintData: true,
    };
  },
  computed: {
    isAuthorized() {
      return this.$helpers.isAuthorized(this.app_metadata.role);
    },
    /** The vehicle can be missing (deleted from inventory), so never read it directly */
    vehicle() {
      return (this.printData && this.printData.inventory) || {};
    },
    vehicleTitle() {
      const title = this.getVehicleDescription(this.vehicle);
      return title === "N/A" ? "Test Drive Details" : title;
    },
    salesPersonName() {
      return (this.printData && this.printData.sales_person && this.printData.sales_person.name) || "";
    },
    driverLicense() {
      const value = (this.printData && this.printData.customer && this.printData.customer.driver_license) || "";
      // long base64 text = still encrypted, the server has no matching encryption.key
      return /^[A-Za-z0-9+/=]{100,}$/.test(value) ? "Locked (encrypted)" : value || "N/A";
    },
    customerAddress() {
      const c = (this.printData && this.printData.customer) || {};
      return [c.apt, c.street_address, c.city, c.province, c.postal_code].filter(Boolean).join(", ");
    },
    currentDate() {
      return moment().format("MMMM Do YYYY, h:mm a");
    },
  },
  methods: {
    reload() {
      this.isLoadingPrintData = true;
      this.getTestDrive(this.id);
    },
    /** The API sends dates as text or as { date, timezone } */
    dateOf(value) {
      return value && value.date ? value.date : value;
    },
    withKm(value) {
      return value === "N/A" ? value : `${value} km`;
    },
    /** "in_progress" -> "in progress" */
    statusText(status) {
      return (status || "").replace(/_/g, " ");
    },
    parseDate(date) {
      if (!date || date === "" || date === null || date === undefined) {
        return "";
      }

      const momentDate = moment(date);
      if (!momentDate.isValid()) {
        return "";
      }

      return momentDate.format("MMMM Do YYYY, h:mm a");
    },
    async getTestDrive(id) {
      try {
        const response = await axios({
          method: "get",
          url: `${window.location.origin}/api/business/test-drives/show/${id}`,
          headers: {
            Authorization: "Bearer " + window.$cookies.get("_token"),
          },
        });
        if (response.data.success) {
          this.printData = response.data.data;
        } else {
          throw new Error(response.data.message || 'Failed to load data');
        }
      } catch (error) {
        console.error('Error loading data:', error);
        this.$swal({
          showConfirmButton: false,
          icon: "error",
          toast: true,
          timer: 3000,
          position: "bottom",
          title: "Error loading the test drive. Please try again.",
        });
      } finally {
        this.isLoadingPrintData = false;
      }

    },
    parseAbsoluteOrRelativeUrl(file_url) {
      return this.$helpers.parseAbsoluteOrRelativeUrl(
          window.global.cdn,
          file_url
      );
    },
    async exportPDF() {
      try {
        const response = await axios({
          method: 'get',
          url: `${window.location.origin}/api/business/test-drives/${this.id}/export/pdf`,
          headers: {Authorization: 'Bearer ' + window.$cookies.get('_token')},
          responseType: 'blob',
        });
        this._triggerDownload(response.data, `test_drive_${this.id}.pdf`, 'application/pdf');
      } catch (error) {
        console.error('Error exporting PDF:', error);
        this.$swal({
          showConfirmButton: false,
          icon: 'error',
          toast: true,
          timer: 3000,
          position: 'bottom',
          title: 'Failed to export PDF. Please try again.'
        });
      }
    },
    async exportCSV() {
      try {
        const response = await axios({
          method: 'get',
          url: `${window.location.origin}/api/business/test-drives/${this.id}/export/csv`,
          headers: {Authorization: 'Bearer ' + window.$cookies.get('_token')},
          responseType: 'blob',
        });
        this._triggerDownload(response.data, `test_drive_${this.id}.csv`, 'text/csv');
      } catch (error) {
        console.error('Error exporting CSV:', error);
        this.$swal({
          showConfirmButton: false,
          icon: 'error',
          toast: true,
          timer: 3000,
          position: 'bottom',
          title: 'Failed to export CSV. Please try again.'
        });
      }
    },
    _triggerDownload(data, filename, mimeType) {
      const url = window.URL.createObjectURL(new Blob([data], {type: mimeType}));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
    formatDateTime(dateTime) {
      if (!dateTime) return 'N/A';
      return moment(dateTime).format('MMMM Do YYYY, h:mm a');
    },
    formatDate(date) {
      if (!date) return 'N/A';
      return moment(date).format('MMMM Do YYYY');
    },
    formatNumber(number) {
      if (!number && number !== 0) return 'N/A';
      return new Intl.NumberFormat().format(number);
    },
    getStatusClass(status) {
      const s = (status || "").toLowerCase();
      if (s === "completed") return "lr-pill--green";
      if (s === "in_progress" || s === "active") return "lr-pill--amber";
      if (s === "pending") return "lr-pill--blue";
      if (s === "cancelled") return "lr-pill--red";
      return "lr-pill--gray";
    },
    getCustomerName(customer) {
      if (!customer) return 'N/A';
      const firstName = customer.first_name || '';
      const lastName = customer.last_name || '';
      return `${firstName} ${lastName}`.trim() || 'N/A';
    },
    getVehicleDescription(inventory) {
      if (!inventory) return 'N/A';
      const year = inventory.year || '';
      const make = inventory.make || '';
      const model = inventory.model || '';
      const trim = inventory.trim || '';
      return [year, make, model, trim].filter(Boolean).join(' ') || 'N/A';
    },
    getDistanceTraveled() {
      if (!this.printData || !this.printData.test_drive) return 'N/A';
      const start = this.printData.test_drive.odo_start;
      const end = this.printData.test_drive.odo_end;
      if (start && end && end > start) {
        return this.formatNumber(end - start);
      }
      return 'N/A';
    },
    formatDocumentType(type) {
      const types = {
        'driver_license': 'Driver License',
        'signature': 'Customer Signature',
        'insurance': 'Insurance Document',
        'gps': 'GPS Tracking'
      };
      return types[type] || type;
    },
  },
  mounted() {
    // the list highlights this row when the user comes back to it
    if (this.id) {
      try {
        sessionStorage.setItem("zd_test_drive_last_viewed", String(this.id));
      } catch (e) {}
    }
    this.getTestDrive(this.id);
  },
};
</script>

<style lang="scss">
/* Page, cards and fields and pills come from .vd-root (VendorAdd.vue) */
.tdd-root {
  .tdd-actions { margin-left: auto; display: flex; align-items: center; gap: 8px; flex: none; }
  .tdd-actions .btn { height: 36px; display: inline-flex; align-items: center; gap: 6px; border-radius: 9px; font-size: 13.635px; font-weight: 600; i { position: static; top: 0; font-size: 16px; line-height: 1; } }
  .tdd-cap { text-transform: capitalize; }
  .tdd-value { min-height: 22px; font-size: 14.63px; font-weight: 500; color: #1f2937; overflow-wrap: anywhere; }
  .tdd-state { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 60px 0; color: #64748b; font-weight: 500; > i { font-size: 22px; color: var(--vd-primary); } &--error > i { color: #dc2626; } }
  .tdd-photos { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 14px; padding: 14px 18px 12px; &--wide { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); } }
  .tdd-photo { min-width: 0; small { display: block; margin-top: 5px; font-size: 12.5px; color: #8a94a6; } }
  .tdd-photo-title { margin-bottom: 5px; font-size: 14.12px; font-weight: 500; color: #4b5563; }
  .tdd-photo-box { display: flex; align-items: center; justify-content: center; height: 140px; border: 1px solid var(--vd-border); border-radius: 10px; background: #f8fafc; overflow: hidden; img { width: 100%; height: 100%; object-fit: cover; display: block; } &--empty { gap: 6px; color: #8a94a6; font-size: 13.62px; } }
  .tdd-photos--wide .tdd-photo-box { height: 200px; img { object-fit: contain; } }
  .tdd-notes { padding: 14px 18px 12px; color: #1f2937; white-space: pre-line; }
  .tdd-table { width: 100%; font-size: 14.13px; color: #1f2937;
    th { padding: 10px 18px; font-size: 11.11px; font-weight: 700; text-transform: uppercase; letter-spacing: .02em; border-bottom: 1px solid var(--vd-border); }
    td { padding: 10px 18px; border-bottom: 1px solid #f1f5f9; }
    tr:last-child td { border-bottom: 0; } }
  @media (max-width: 991.98px) { .vd-bar { flex-wrap: wrap; } .tdd-actions { margin-left: 52px; flex-wrap: wrap; } }
}
</style>
