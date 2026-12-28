<template>
  <!-- Manufacturer Warranty card of the General tab.
       Works on the General form directly: form.in_service_date, form.show_manufacturer_warranty_details
       and form.manufacturer_warranty_details (saved with the rest of the tab, see "save_inventory"). -->
  <section id="manufacturer-warranty">
    <div class="row match-height">
      <div class="col-md-12 col-12">
        <div class="card shadow-none mb-0">
          <div class="card-header border-line-bottom-title d-flex align-items-center justify-content-between flex-wrap">
            <h4 class="card-title mb-0">
              Manufacturer Warranty
              <span class="mw-badge">Next Gen Platform</span>
            </h4>
          </div>
          <div class="card-content">
            <div class="card-body">
              <div class="zd-vi mw-body">
                <div class="mw-top">
                  <div class="mw-date">
                    <span class="zd-l">In-Service Date</span>
                    <div class="zd-date">
                      <date-picker
                        v-model="form.in_service_date"
                        :format="'MM/DD/YYYY'"
                        :value-type="'MM/DD/YYYY'"
                        placeholder="MM/DD/YYYY"
                      ></date-picker>
                    </div>
                  </div>
                  <p class="mw-hint">
                    <i class="bx bx-info-circle"></i>
                    In-Service Date is used to calculate manufacturer warranty expiry.
                  </p>
                  <div
                    class="zd-switch-line mw-web"
                    title="Display manufacturer warranty information on the vehicle website"
                  >
                    <label class="zd-switch-text" for="show_manufacturer_warranty">Show On Website</label>
                    <div class="custom-control custom-switch">
                      <input
                        type="checkbox"
                        class="custom-control-input"
                        id="show_manufacturer_warranty"
                        name="Show Manufacturer Warranty"
                        v-model="form.show_manufacturer_warranty_details"
                        :true-value="'1'"
                        :false-value="'0'"
                      />
                      <label class="custom-control-label" for="show_manufacturer_warranty"></label>
                    </div>
                  </div>
                </div>

                <!-- No warranties yet -->
                <div v-if="!warranties.length" class="mw-empty">
                  <i class="bx bx-shield"></i>
                  <span>No manufacturer warranty added for this vehicle.</span>
                  <button type="button" class="btn btn-primary mw-add" @click="addWarranty">
                    <i class="bx bx-plus"></i>Add Warranty
                  </button>
                </div>

                <template v-else>
                  <div class="mw-table">
                    <div class="mw-row mw-head">
                      <span>Warranty Type</span>
                      <span>Coverage</span>
                      <span>Years</span>
                      <span>Months</span>
                      <span>Odometer Limit</span>
                      <span>Warranty End Date</span>
                      <span>Odometer Remaining</span>
                      <span>Time Remaining</span>
                      <span></span>
                    </div>

                    <div v-for="(warranty, index) in warranties" :key="index" class="mw-row">
                      <div class="mw-cell mw-cell--wide">
                        <label class="mw-lbl" :for="`mw_type_${index}`">Warranty Type</label>
                        <select :id="`mw_type_${index}`" class="custom-select form-control" v-model="warranty.warranty_type">
                          <option value="">-- Select --</option>
                          <option v-for="type in typesFor(warranty)" :key="type" :value="type">{{ type }}</option>
                        </select>
                      </div>
                      <div class="mw-cell mw-cell--wide">
                        <label class="mw-lbl" :for="`mw_coverage_${index}`">Coverage</label>
                        <input
                          type="text"
                          :id="`mw_coverage_${index}`"
                          class="form-control"
                          list="mw_coverages"
                          placeholder="What is covered"
                          :title="warranty.coverage"
                          v-model="warranty.coverage"
                        />
                      </div>
                      <div class="mw-cell">
                        <label class="mw-lbl" :for="`mw_years_${index}`">Years</label>
                        <select :id="`mw_years_${index}`" class="custom-select form-control" v-model="warranty.years">
                          <option v-for="n in 11" :key="n" :value="String(n - 1)">{{ n - 1 }}</option>
                        </select>
                      </div>
                      <div class="mw-cell">
                        <label class="mw-lbl" :for="`mw_months_${index}`">Months</label>
                        <select :id="`mw_months_${index}`" class="custom-select form-control" v-model="warranty.months">
                          <option v-for="n in 12" :key="n" :value="String(n - 1)">{{ n - 1 }}</option>
                        </select>
                      </div>
                      <div class="mw-cell mw-cell--odo">
                        <label class="mw-lbl" :for="`mw_limit_${index}`">Odometer Limit</label>
                        <input
                          type="number"
                          min="0"
                          :id="`mw_limit_${index}`"
                          class="form-control"
                          :placeholder="isUnlimited(warranty) ? 'Unlimited' : '0'"
                          :disabled="isUnlimited(warranty)"
                          :value="isUnlimited(warranty) ? '' : warranty.mileage_limit"
                          @input="warranty.mileage_limit = $event.target.value"
                        />
                        <div class="checkbox zd-check">
                          <input
                            type="checkbox"
                            class="checkbox-input"
                            :id="`mw_unlimited_${index}`"
                            v-model="warranty.is_unlimited_mileage"
                            :true-value="'1'"
                            :false-value="'0'"
                          />
                          <label :for="`mw_unlimited_${index}`">Unlimited</label>
                        </div>
                      </div>
                      <div class="mw-cell mw-calc">
                        <span class="mw-lbl">Warranty End Date</span>
                        <span class="mw-val">{{ results[index].end_date }}</span>
                      </div>
                      <div class="mw-cell mw-calc">
                        <span class="mw-lbl">Odometer Remaining</span>
                        <span class="mw-val">{{ results[index].odometer_remaining }}</span>
                      </div>
                      <div class="mw-cell mw-calc">
                        <span class="mw-lbl">Time Remaining</span>
                        <span class="mw-pill" :class="`is-${results[index].state}`">{{ results[index].time_remaining }}</span>
                      </div>
                      <div class="mw-cell mw-del">
                        <button
                          type="button"
                          title="Remove Warranty"
                          aria-label="Remove Warranty"
                          @click="removeWarranty(index)"
                        >
                          <i class="bx bx-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                  <button type="button" class="btn btn-primary mw-add" @click="addWarranty">
                    <i class="bx bx-plus"></i>Add Warranty
                  </button>
                </template>

                <datalist id="mw_coverages">
                  <option v-for="coverage in coverages" :key="coverage" :value="coverage"></option>
                </datalist>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import moment from "moment";
import DatePicker from "../Common/DatePickerAdapter.vue";

export default {
  name: "InventoryManageWarranty",
  components: { DatePicker },
  props: {
    // The General tab's form (changed in place, so its unsaved-changes check and Save cover this card)
    form: { type: Object, required: true },
    // Settings lists: vehicle_default_warranty_types / vehicle_default_warranty_coverages
    types: { type: Array, default: () => [] },
    coverages: { type: Array, default: () => [] },
  },
  computed: {
    warranties() {
      return Array.isArray(this.form.manufacturer_warranty_details)
        ? this.form.manufacturer_warranty_details
        : [];
    },
    currentOdometer() {
      return Number(String(this.form.odometer || "").replace(/,/g, "")) || 0;
    },
    // End date, odometer remaining and time remaining of each warranty (shown only, never saved)
    results() {
      return this.warranties.map((warranty) => this.calculate(warranty));
    },
  },
  methods: {
    isUnlimited(warranty) {
      return String(warranty.is_unlimited_mileage) === "1";
    },
    // Settings types, plus the saved one when it is no longer in Settings
    typesFor(warranty) {
      return warranty.warranty_type && !this.types.includes(warranty.warranty_type)
        ? [...this.types, warranty.warranty_type]
        : this.types;
    },
    calculate(warranty) {
      const empty = "—";
      const unit = this.form.km_miles ? ` ${this.form.km_miles}` : "";
      const unlimited = this.isUnlimited(warranty);
      const has_limit = String(warranty.mileage_limit ?? "").trim() !== "";
      const left = Number(warranty.mileage_limit) - this.currentOdometer;

      // In-Service Date + years + months; needs a date and a period
      const months = (Number(warranty.years) || 0) * 12 + (Number(warranty.months) || 0);
      const start = moment(this.form.in_service_date, "MM/DD/YYYY", true);
      const end = start.isValid() && months > 0 ? start.clone().add(months, "months") : null;

      const result = {
        end_date: end ? end.format("MMM DD, YYYY") : empty,
        odometer_remaining: unlimited
          ? `Unlimited${unit}`
          : has_limit
            ? `${Math.max(0, left).toLocaleString("en-US")}${unit}`
            : empty,
        time_remaining: empty,
        state: "none",
      };

      // A warranty is over when its date has passed or its odometer limit is reached
      if (end && end.isBefore(moment())) {
        result.time_remaining = "Expired";
        result.state = "expired";
      } else if (end && !unlimited && has_limit && left <= 0) {
        result.time_remaining = "Odometer limit reached";
        result.state = "expired";
      } else if (end && (unlimited || has_limit)) {
        result.time_remaining = end.fromNow();
        result.state = "active";
      }
      return result;
    },
    // A new row starts from the vehicle's current odometer
    addWarranty() {
      this.form.manufacturer_warranty_details = [
        ...this.warranties,
        {
          warranty_type: "",
          coverage: "",
          years: "0",
          months: "0",
          mileage_limit: this.currentOdometer ? String(this.currentOdometer) : "",
          is_unlimited_mileage: "0",
        },
      ];
    },
    removeWarranty(index) {
      this.form.manufacturer_warranty_details = this.warranties.filter((_, i) => i !== index);
    },
  },
};
</script>

<style lang="scss">
#general-block-list #manufacturer-warranty {
  .mw-badge {
    display: inline-block;
    margin-left: 8px;
    padding: 2px 8px;
    border-radius: 999px;
    background: #fef3c7;
    color: #92400e;
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.5;
    vertical-align: middle;
  }

  .mw-top {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px 20px;
  }
  .mw-date {
    display: flex;
    align-items: center;
    gap: 12px;
    .zd-l { white-space: nowrap; }
    .zd-date { width: 180px; }
  }
  .mw-hint {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: 13.12px;
    line-height: 1.4;
    color: #64748b;
    i { font-size: 17px; color: #3b82f6; }
  }
  .mw-web { margin-left: auto; .zd-switch-text { text-transform: none !important; } }
  .mw-body { padding-bottom: 14px; }

  .mw-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    margin-top: 16px;
    padding: 22px 16px;
    border: 1px dashed #cbd5e1;
    border-radius: 10px;
    text-align: center;
    font-size: 14.13px;
    color: #64748b;
    > i { font-size: 28px; color: #94a3b8; }
  }

  .mw-add {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 38px;
    white-space: nowrap;
    i { position: static; top: 0; font-size: 19.18px; }
  }
  .mw-table + .mw-add { margin-top: 12px; }

  /* One line per warranty; the calculated values are plain text so they don't look editable */
  .mw-table { margin-top: 16px; }
  .mw-row {
    display: grid;
    grid-template-columns:
      minmax(150px, 1.8fr) minmax(150px, 1.9fr) 62px 62px minmax(100px, 0.9fr)
      minmax(96px, 0.8fr) minmax(100px, 0.8fr) minmax(104px, 0.9fr) 34px;
    gap: 6px 12px;
    align-items: start;
    padding: 12px 0;
    border-bottom: 1px solid #eef2f6;
  }
  .mw-head {
    align-items: end;
    padding: 0 0 8px;
    font-size: 13.12px;
    font-weight: 700;
    line-height: 1.3;
    color: #334155;
  }
  .mw-cell { min-width: 0; }
  .mw-lbl { display: none !important; text-transform: none !important; }
  .mw-cell--odo .zd-check { margin-top: 8px !important; }
  .form-control:disabled { background: #f8fafc !important; color: #94a3b8; }

  .mw-val,
  .mw-pill {
    display: inline-block;
    font-size: 14.13px;
    line-height: 1.35;
    color: #0f172a;
  }
  .mw-calc { padding-top: 7px; }
  .mw-pill {
    padding: 1px 9px;
    border-radius: 12px;
    font-size: 13.12px;
    font-weight: 600;
    &::first-letter { text-transform: uppercase; }
    &.is-active { background: #dcfce7; color: #166534; }
    &.is-expired { background: #fee2e2; color: #b91c1c; }
    &.is-none { padding-left: 0; color: #64748b; }
  }
  .mw-del button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #64748b;
    i { font-size: 19px; }
    &:hover,
    &:focus-visible { background: #fee2e2; color: #b91c1c; }
  }
}

/* Narrow card: each warranty becomes its own box with labels above the fields */
@media (max-width: 1279px) {
  #general-block-list #manufacturer-warranty {
    .mw-head { display: none; }
    .mw-row {
      position: relative;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 12px;
      padding: 14px;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
    }
    .mw-lbl {
      display: block !important;
      margin: 0 0 5px !important;
      font-size: 13.12px !important;
      font-weight: 700 !important;
      line-height: 1.3 !important;
      color: #334155 !important;
    }
    .mw-cell { grid-column: span 2; }
    .mw-cell--wide { grid-column: span 3; }
    .mw-cell--wide:nth-child(2) { padding-right: 40px; }
    .mw-calc { padding-top: 0; }
    .mw-del { position: absolute; top: 8px; right: 8px; }
  }
}
@media (max-width: 767px) {
  #general-block-list #manufacturer-warranty {
    .mw-web { margin-left: 0; }
    .mw-date { width: 100%; .zd-date { flex: 1 1 auto; width: auto; } }
    .mw-cell--wide,
    .mw-cell--odo { grid-column: 1 / -1; }
    .mw-cell--wide:first-child { padding-right: 40px; }
    .mw-cell--wide:nth-child(2) { padding-right: 0; }
    .mw-cell { grid-column: span 3; }
    .mw-cell.mw-cell--wide,
    .mw-cell.mw-cell--odo { grid-column: 1 / -1; }
  }
}
</style>
