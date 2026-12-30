<template>
  <!-- data-loading, not a :class: changing the class here would bring back "active" after another tab was opened -->
  <div class="tab-pane active zd-do" :data-loading="loaded ? null : '1'" id="deal-general-panel" role="tabpanel" aria-labelledby="General">
    <div class="zd-do-wrap">
      <deal-vehicle-picker
        v-if="vehicleOpen"
        :vehicles="stockVehicles.list"
        :loading="stockVehicles.loading"
        :saving="vehicleSaving"
        :current-stock="dealStock"
        :current-price="breakdown.purchase_price"
        @close="vehicleOpen = false"
        @save="saveVehicle"
      ></deal-vehicle-picker>
      <div v-show="tradeOpen" class="zd-ti-overlay" @mousedown.self="closeTradeIn">
        <div class="zd-ti-dialog">
          <div class="zd-ti-head">
            <h4>{{ hasTrade ? "Edit Trade In" : "Add Trade In" }}</h4>
            <button type="button" class="zd-ti-x" @click="closeTradeIn"><i class="bx bx-x"></i></button>
          </div>
          <div class="zd-ti-body" ref="tiHost"></div>
          <div class="zd-ti-foot">
            <button type="button" class="btn btn-outline-secondary" @click="closeTradeIn">Close</button>
            <button type="button" class="btn btn-primary" :disabled="tradeSaving" @click="saveTradeIn">{{ tradeSaving ? "Saving..." : "Save" }}</button>
          </div>
        </div>
      </div>
      <div v-show="rollOpen" class="zd-ti-overlay" @mousedown.self="rollOpen = false">
        <div class="zd-ti-dialog zd-roll-dialog">
          <div class="zd-ti-head">
            <h4>Roll A Deal</h4>
            <button type="button" class="zd-ti-x" @click="rollOpen = false"><i class="bx bx-x"></i></button>
          </div>
          <div class="zd-roll-body">
            <label>Adjust {{ rollLabel }} Amount</label>
            <span class="zd-box zd-box--edit"><span class="zd-cur">$</span><input class="zd-text" type="text" inputmode="decimal" placeholder="Adjust Amount" v-model="roll.amount" /></span>
            <label>Adjust Column</label>
            <zd-select placeholder="Select Column" v-model="roll.column" :options="rollCols"></zd-select>
          </div>
          <div class="zd-ti-foot">
            <button type="button" class="btn btn-outline-secondary" @click="rollOpen = false">Close</button>
            <button type="button" class="btn btn-primary" :disabled="rollBusy || !roll.column || !Number(roll.amount)" @click="doRoll"><i class="bx bx-buoy" :class="{ 'bx-spin': rollBusy }"></i> {{ rollBusy ? "Rolling..." : "Roll" }}</button>
          </div>
        </div>
      </div>
      <!-- ============ Row 1 : vehicle / trade-in / deal info ============ -->
      <div class="zd-card zd-top">
        <div class="zd-top-vehicle">
          <a class="zd-trade-btn" v-if="loaded && !locked" href="#" :title="dealStock ? 'Change vehicle' : 'Add vehicle'" @click.prevent="vehicleOpen = true">
            <i class="bx" :class="dealStock ? 'bxs-edit-alt' : 'bx-plus'"></i>
          </a>
          <div class="zd-top-img">
            <img v-if="vehicleImage" :src="vehicleImage" alt="Vehicle" @error="vehicleImage = ''" />
            <i v-else class="bx bx-car"></i>
          </div>
          <div class="zd-top-text" v-if="!loaded">
            <div class="zd-skel" style="width: 200px; height: 18px"></div>
            <div class="zd-skel" style="width: 130px; height: 12px"></div>
            <div class="zd-skel" style="width: 160px; height: 12px"></div>
            <div class="zd-skel" style="width: 230px; height: 12px"></div>
          </div>
          <div class="zd-top-text" v-else>
            <h3 class="zd-top-title">{{ vehicleTitle }}</h3>
            <div class="zd-top-sub" v-if="vehicle.exterior_color || vehicle.interior_color">
              <span v-if="vehicle.exterior_color">{{ vehicle.exterior_color }}</span>
              <span class="zd-bar" v-if="vehicle.exterior_color && vehicle.interior_color"></span>
              <span v-if="vehicle.interior_color">{{ vehicle.interior_color }}</span>
            </div>
            <div class="zd-top-line" v-if="vehicle.stock_no">Stock: <b>{{ vehicle.stock_no }}</b></div>
            <div class="zd-top-line" v-if="vehicle.vin">VIN: <b>{{ vehicle.vin }}</b></div>
          </div>
        </div>

        <div class="zd-top-trade">
          <a class="zd-trade-btn" v-if="loaded" href="#" :title="hasTrade ? 'Edit trade-in' : 'Add trade-in'" @click.prevent="openTradeIn">
            <i class="bx" :class="hasTrade ? 'bxs-edit-alt' : 'bx-plus'"></i>
          </a>
          <i class="bx bx-transfer zd-swap"></i>
          <div class="zd-top-img zd-top-img--sm">
            <i class="bx bx-car"></i>
          </div>
          <div class="zd-top-text" v-if="!loaded">
            <div class="zd-skel" style="width: 150px; height: 18px"></div>
            <div class="zd-skel" style="width: 120px; height: 12px"></div>
            <div class="zd-skel" style="width: 170px; height: 12px"></div>
          </div>
          <div class="zd-top-text" v-else>
            <h3 class="zd-top-title">{{ tradeTitle }}</h3>
            <div class="zd-top-sub" v-if="trade.exterior_color">
              <span>{{ trade.exterior_color }}</span>
            </div>
            <div class="zd-top-line" v-if="trade.odometer">Odometer: <b>{{ tradeOdometer }}</b></div>
            <div class="zd-top-line">Trade Value: <b class="zd-strong">{{ money(trade.trade_value) }}</b></div>
          </div>
        </div>

        <div class="zd-top-info">
          <i class="bx bx-calendar zd-top-cal"></i>
          <div class="zd-top-grid">
            <div class="zd-field">
              <label>Deal Date</label>
              <span class="zd-box zd-box--edit" :class="{ 'is-saving': saving.date }">
                <input class="zd-date" type="date" :value="dateInput" :disabled="locked || saving.date" @change="saveDeal({ date: $event.target.value })" />
              </span>
            </div>
            <div class="zd-field">
              <label>Sales Type</label>
              <span class="zd-box zd-box--edit" :class="{ 'is-saving': saving.salesType, 'is-open': openDd === 'salesType' }" @click.stop="toggleDd('salesType')">
                <span class="zd-v">{{ salesType }}</span><i class="bx bx-chevron-down"></i>
                <ul v-if="openDd === 'salesType'" class="zd-dd" @click.stop>
                  <li v-for="o in ddOptions('salesType')" :key="'st' + o.value" :class="{ sel: o.label === salesType }" @click="pick('salesType', o.value)"><i class="bx bx-check"></i>{{ o.label }}</li>
                </ul>
              </span>
            </div>
            <div class="zd-field">
              <label>Sales Rep</label>
              <span class="zd-box zd-box--edit" :class="{ 'is-saving': saving.salesperson, 'is-open': openDd === 'salesperson' }" @click.stop="toggleDd('salesperson')">
                <span class="zd-v">{{ userName(deal.salesperson) }}</span><i class="bx bx-chevron-down"></i>
                <ul v-if="openDd === 'salesperson'" class="zd-dd" @click.stop>
                  <li v-for="o in ddOptions('salesperson')" :key="'sp' + o.value" :class="{ sel: String(deal.salesperson) === String(o.value) }" @click="pick('salesperson', o.value)"><i class="bx bx-check"></i>{{ o.label }}</li>
                </ul>
              </span>
            </div>
            <div class="zd-field">
              <label>Sales Manager</label>
              <span class="zd-box zd-box--edit" :class="{ 'is-saving': saving.approved_by, 'is-open': openDd === 'approved_by' }" @click.stop="toggleDd('approved_by')">
                <span class="zd-v">{{ userName(deal.approved_by) }}</span><i class="bx bx-chevron-down"></i>
                <ul v-if="openDd === 'approved_by'" class="zd-dd" @click.stop>
                  <li v-for="o in ddOptions('approved_by')" :key="'ab' + o.value" :class="{ sel: String(deal.approved_by) === String(o.value) }" @click="pick('approved_by', o.value)"><i class="bx bx-check"></i>{{ o.label }}</li>
                </ul>
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- ============ Row 2 : 3 columns ============ -->
      <div class="zd-cols">
        <!-- LEFT -->
        <div class="zd-col zd-col--left">
          <div class="zd-card">
            <div class="zd-card-head">
              <h4>Customer Information</h4>
              <a class="zd-edit" @click.prevent="goTab('deal-create-tab')"><i class="bx bxs-edit-alt"></i> Edit</a>
            </div>
            <div class="zd-card-body">
              <div class="zd-frow"><span class="zd-fl">Primary Customer</span><span class="zd-box zd-box--wrap"><span class="zd-v">{{ fullName(primary) }}</span></span></div>
              <div class="zd-frow has-btn">
                <span class="zd-fl">Phone</span>
                <span class="zd-box"><span class="zd-v">{{ phoneFmt(bestPhone(primary)) }}</span></span>
                <a class="zd-sq zd-sq--green" :href="bestPhone(primary) ? 'tel:' + bestPhone(primary) : null"><i class="bx bx-phone-call"></i></a>
              </div>
              <div class="zd-frow has-btn" v-if="otherPhone(primary)">
                <span class="zd-fl">Mobile</span>
                <span class="zd-box"><span class="zd-v">{{ phoneFmt(otherPhone(primary)) }}</span></span>
                <a class="zd-sq zd-sq--green" :href="'tel:' + otherPhone(primary)"><i class="bx bx-phone-call"></i></a>
              </div>
              <div class="zd-frow has-btn">
                <span class="zd-fl">Email</span>
                <span class="zd-box zd-box--wrap"><span class="zd-v">{{ primary.email || "—" }}</span></span>
                <a class="zd-sq zd-sq--green" :href="primary.email ? 'mailto:' + primary.email : null"><i class="bx bx-envelope"></i></a>
              </div>
              <div class="zd-frow"><span class="zd-fl">Relationship</span><span class="zd-box" title="The primary customer is always the buyer"><span class="zd-v">Buyer</span><i class="bx bx-chevron-down"></i></span></div>
            </div>
          </div>

          <div class="zd-card">
            <div class="zd-card-head">
              <h4>Co-Applicant Information</h4>
              <a class="zd-edit" @click.prevent="goTab('deal-create-tab')"><i class="bx bxs-edit-alt"></i> Edit</a>
            </div>
            <div class="zd-card-body">
              <div class="zd-frow"><span class="zd-fl">Co-Applicant</span><span class="zd-box zd-box--wrap"><span class="zd-v">{{ hasCo ? fullName(secondary) : "No co-applicant" }}</span></span></div>
              <div class="zd-frow has-btn">
                <span class="zd-fl">Phone</span>
                <span class="zd-box"><span class="zd-v">{{ phoneFmt(bestPhone(secondary)) }}</span></span>
                <a class="zd-sq zd-sq--green" :href="bestPhone(secondary) ? 'tel:' + bestPhone(secondary) : null"><i class="bx bx-phone-call"></i></a>
              </div>
              <div class="zd-frow has-btn" v-if="otherPhone(secondary)">
                <span class="zd-fl">Mobile</span>
                <span class="zd-box"><span class="zd-v">{{ phoneFmt(otherPhone(secondary)) }}</span></span>
                <a class="zd-sq zd-sq--green" :href="'tel:' + otherPhone(secondary)"><i class="bx bx-phone-call"></i></a>
              </div>
              <div class="zd-frow has-btn">
                <span class="zd-fl">Email</span>
                <span class="zd-box zd-box--wrap"><span class="zd-v">{{ secondary.email || "—" }}</span></span>
                <a class="zd-sq zd-sq--green" :href="secondary.email ? 'mailto:' + secondary.email : null"><i class="bx bx-envelope"></i></a>
              </div>
              <div class="zd-frow"><span class="zd-fl">Relationship</span><span class="zd-box zd-box--edit" :class="{ 'is-saving': saving.coType, 'is-open': openDd === 'coType' }" @click.stop="hasCo && toggleDd('coType')">
                  <span class="zd-v">{{ coLabel }}</span><i class="bx bx-chevron-down"></i>
                  <ul v-if="openDd === 'coType'" class="zd-dd" @click.stop>
                    <li v-for="o in ddOptions('coType')" :key="'ct' + o.value" :class="{ sel: o.value === secondaryType }" @click="pick('coType', o.value)"><i class="bx bx-check"></i>{{ o.label }}</li>
                  </ul>
                </span></div>
            </div>
          </div>

          <div class="zd-card">
            <div class="zd-card-head">
              <h4>Disclosures</h4>
            </div>
            <div class="zd-card-body">
              <div class="zd-disc" :class="{ 'is-open': discOpen }" @click="discOpen = !discOpen">
                <span class="zd-disc-text">{{ deal.disclosure || "No disclosures added." }}</span>
                <i class="bx" :class="discOpen ? 'bx-chevron-up' : 'bx-chevron-down'"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- MIDDLE : worksheet -->
        <div class="zd-col zd-col--mid">
          <!-- template bar (same logic as the Worksheet) -->
        <div class="zd-card zd-tpl" v-if="templates.length || canTpl">
          <span class="zd-tpl-l">Select Template</span>
          <zd-select class="zd-tpl-sel" placeholder="-- Select Deal Template --" v-model="tpl" :options="templates" :disabled="locked"></zd-select>
          <button type="button" class="zd-tpl-apply" v-show="tpl !== ''" :disabled="tplBusy || locked" @click="applyTemplate">{{ tplBusy ? "Applying..." : "Apply" }}</button>
          <router-link v-if="canTpl" :to="{ name: 'deal-templates', query: { from: id } }" class="zd-tpl-new"><i class="bx bx-plus"></i> Create New Template</router-link>
        </div>
          <div class="zd-card">
            <div class="zd-card-head zd-ws-head">
              <h4>Worksheet / Deal Structure</h4>
              <div class="zd-head-right">
                <span v-if="wsStatus" class="zd-ws-status" :class="'is-' + wsStatus" role="status">
                  <template v-if="wsStatus === 'saving'">Saving...</template>
                  <template v-else-if="wsStatus === 'saved'"><i class="bx bx-check"></i> Saved</template>
                  <template v-else-if="wsStatus === 'unavailable'">Could not load the numbers. Please refresh the page.</template>
                  <template v-else>Not saved <a href="#" @click.prevent="saveWorksheet">Try again</a></template>
                </span>
                <span class="zd-seg">
                  <span :class="{ on: showFinance }" @click="wsView = 'finance'">Finance</span>
                  <span :class="{ on: !showFinance }" @click="wsView = 'cash'">Cash</span>
                </span>
                <button type="button" class="zd-ws-roll" :disabled="wsOff" @click="openRoll"><i class="bx bx-reset"></i> Roll A Deal</button>
              </div>
            </div>
            <div class="zd-card-body zd-ws" :class="{ 'zd-ws--cash': !showFinance }">
              <div class="zd-ws-col">
                <h5>Deal Structure</h5>
                <div class="zd-wrow" :class="{ 'has-act': r.add }" v-for="r in structureRows" :key="r.label">
                  <span class="zd-fl">{{ r.label }}</span>
                  <span v-if="r.edit" class="zd-box zd-box--money zd-box--edit"><span class="zd-cur">$</span><input class="zd-text" type="text" inputmode="decimal" :value="breakdown[r.edit]" :disabled="wsOff" @input="setWs('deal_dealbreakdown_form', r.edit, $event.target.value)" /></span>
                  <span v-else class="zd-box zd-box--money"><span class="zd-cur">$</span><span class="zd-v">{{ num(r.value) }}</span></span>
                  <a v-if="r.add" class="zd-plus" @click.prevent="addItem(r.sec)"><i class="bx bx-plus"></i></a>
                  <a v-if="r.add" class="zd-list" title="Show the list below" @click.prevent="jumpTo(r.sec.key)"><i class="bx bx-list-ul"></i></a>
                </div>
                <div class="zd-wrow">
                  <span class="zd-fl">Tax Type</span>
                  <zd-select class="zd-ed-sel" :model-value="breakdown.purchase_tax_type" :options="taxOptions" :disabled="wsOff" @update:modelValue="setWs('deal_dealbreakdown_form', 'purchase_tax_type', $event)"></zd-select>
                </div>
                <div class="zd-wrow">
                  <span class="zd-fl">Tax Type 2</span>
                  <zd-select class="zd-ed-sel" placeholder="Tax Type" :model-value="breakdown.purchase_tax_type_secondary" :options="[{ value: '', label: 'Tax Type' }, ...taxOptions]" :disabled="wsOff" @update:modelValue="setWs('deal_dealbreakdown_form', 'purchase_tax_type_secondary', $event)"></zd-select>
                </div>
                <div class="zd-wrow">
                  <span class="zd-fl">Plate Type</span>
                  <span class="zd-radios">
                    <label @click="!wsOff && setWs('deal_dealbreakdown_form', 'plate_type', 'New Plates')"><i class="bx" :class="breakdown.plate_type == 'New Plates' ? 'bx-radio-circle-marked' : 'bx-radio-circle'"></i> New Plates</label>
                    <label @click="!wsOff && setWs('deal_dealbreakdown_form', 'plate_type', 'Renewal Only')"><i class="bx" :class="breakdown.plate_type == 'Renewal Only' ? 'bx-radio-circle-marked' : 'bx-radio-circle'"></i> Renewal Only</label>
                  </span>
                </div>
              </div>
              <div class="zd-ws-col zd-ws-col--fin" v-if="showFinance">
                <h5>Finance
                  <label class="zd-override"><input type="checkbox" :disabled="wsOff" :checked="finance.override_finance_calculation == '1'" @change="setWs('deal_finance_form', 'override_finance_calculation', $event.target.checked ? '1' : '0')" /> Override Finance Calculation</label>
                </h5>
                <div class="zd-wrow"><span class="zd-fl">Total Amount</span><span class="zd-box zd-box--money zd-box--grey"><span class="zd-cur">$</span><span class="zd-v">{{ num(finance.total_amount) }}</span></span></div>
                <div class="zd-wrow"><span class="zd-fl">Total Amortization</span><span class="zd-box zd-box--money"><span class="zd-cur">$</span><span class="zd-v">{{ num(totalAmortization) }}</span></span></div>
                <div class="zd-wrow"><span class="zd-fl">Finance Commission</span><span class="zd-box zd-box--money zd-box--edit"><span class="zd-cur">$</span><input class="zd-text" type="text" inputmode="decimal" :value="finance.finance_commission" :disabled="wsOff" @input="setWs('deal_finance_form', 'finance_commission', $event.target.value)" /></span></div>
                <div class="zd-wrow"><span class="zd-fl">Interest Rate</span><span class="zd-box zd-box--edit"><input class="zd-text" type="text" inputmode="decimal" :value="finance.interest_rate" :disabled="wsOff" @input="setWs('deal_finance_form', 'interest_rate', $event.target.value)" /><span class="zd-cur">%</span></span></div>
                <div class="zd-wrow">
                  <span class="zd-fl">Interest Type</span>
                  <span class="zd-radios">
                    <label @click="!wsOff && setWs('deal_finance_form', 'interest_rate_type', 'Fixed')"><i class="bx" :class="isVariable ? 'bx-radio-circle' : 'bx-radio-circle-marked'"></i> Fixed</label>
                    <label @click="!wsOff && setWs('deal_finance_form', 'interest_rate_type', 'Variable Rate')"><i class="bx" :class="isVariable ? 'bx-radio-circle-marked' : 'bx-radio-circle'"></i> Variable</label>
                  </span>
                </div>
                <div class="zd-wrow"><span class="zd-fl">Term (Months)</span><span class="zd-box zd-box--edit"><input class="zd-text" type="text" inputmode="numeric" :value="finance.term" :disabled="wsOff" @input="setWs('deal_finance_form', 'term', $event.target.value)" /></span></div>
                <div class="zd-wrow"><span class="zd-fl">Payment Frequency</span><zd-select class="zd-ed-sel" :model-value="finance.payment_frequency || 'Monthly'" :options="['Weekly', 'Bi-Weekly', 'Monthly']" :disabled="wsOff" @update:modelValue="setWs('deal_finance_form', 'payment_frequency', $event)"></zd-select></div>
                <div class="zd-wrow"><span class="zd-fl">Interest Amount</span><span class="zd-box zd-box--money zd-box--edit"><span class="zd-cur">$</span><input class="zd-text" type="text" inputmode="decimal" :value="finance.interest_amount" :disabled="wsOff" @input="setWs('deal_finance_form', 'interest_amount', $event.target.value)" /></span></div>
                <div class="zd-wrow"><span class="zd-fl">Payment</span><span class="zd-box zd-box--money zd-box--edit zd-box--bold"><span class="zd-cur">$</span><input class="zd-text" type="text" inputmode="decimal" :value="finance.emi_amount" :disabled="wsOff" @input="setWs('deal_finance_form', 'emi_amount', $event.target.value)" /></span></div>
                <div class="zd-wrow"><span class="zd-fl">Lien Holder</span><span class="zd-box zd-box--edit"><input class="zd-text" type="text" placeholder="—" :value="finance.lien_holder_name" :disabled="wsOff" @change="setWs('deal_finance_form', 'lien_holder_name', $event.target.value)" /></span></div>
                <div class="zd-wrow"><span class="zd-fl">First Payment Date</span><span class="zd-box zd-box--edit"><input class="zd-text" type="date" :value="firstPaymentIso" :disabled="wsOff" @change="setFirstPayment($event.target.value)" /></span></div>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT : summary -->
        <div class="zd-col zd-col--right">
          <div class="zd-card">
            <div class="zd-card-head">
              <h4>Deal Summary</h4>
            </div>
            <div class="zd-card-body zd-sum">
              <div class="zd-srow" v-for="r in summaryRows" :key="r.label" :class="{ 'is-total': r.total }">
                <span class="zd-sico" :class="'zd-sico--' + r.icon"><i class="bx" :class="r.icon == 'plus' ? 'bx-plus' : r.icon == 'minus' ? 'bx-minus' : 'bx-calculator'"></i></span>
                <span class="zd-sl">{{ r.label }}</span>
                <span class="zd-sv" :class="{ 'is-neg': r.neg }">{{ r.neg ? "(" + money(r.value) + ")" : money(r.value) }}</span>
              </div>
              <div class="zd-fin-pay" v-if="showFinance">
                <i class="bx bx-car"></i>
                <div>
                  <small>Finance Payment</small>
                  <div class="zd-fin-big">{{ money(finance.emi_amount) }} / {{ finance.payment_frequency || "Monthly" }}</div>
                  <span>{{ finance.term || 0 }} Months @ {{ num(finance.interest_rate) }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ============ Row 3 : fees / accessories / warranties / guarantees / insurances ============ -->
      <div class="zd-card zd-sec" :id="'zd-sec-' + sec.key" v-for="sec in sections" :key="sec.key">
        <div class="zd-sec-head" @click="toggle(sec.key)">
          <h4>{{ sec.title }} <small v-if="loaded">({{ sec.items.length }})</small></h4>
          <a class="zd-add" @click.stop.prevent="addItem(sec)"><i class="bx bx-plus"></i> {{ sec.add }}</a>
          <i class="bx zd-chev" :class="open[sec.key] ? 'bx-chevron-up' : 'bx-chevron-down'"></i>
        </div>
        <div class="zd-sec-body" v-show="open[sec.key]">
          <table class="zd-table">
            <thead>
              <tr>
                <th v-for="c in sec.cols" :key="c" :class="{ 'is-num': c == 'Amount' || c == 'Taxes' }">{{ c }}</th>
                <th class="is-act">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!loaded" v-for="n in 2" :key="'sk' + n" class="zd-skel-row">
                <td :colspan="sec.cols.length + 1"><div class="zd-skel" style="height: 18px"></div></td>
              </tr>
              <tr v-for="it in sec.items" :key="sec.key + it.id">
                <td v-for="(c, i) in sec.cols" :key="c" :class="{ 'is-num': c == 'Amount' || c == 'Taxes' }">
                  <span v-if="c == 'Amount' || c == 'Taxes'" class="zd-chip">$ {{ num(sec.cell(it, c)) }}</span>
                  <span v-else>{{ sec.cell(it, c) || "—" }}</span>
                </td>
                <td class="is-act zd-act">
                  <a class="zd-kebab" @click.prevent.stop="rowMenu = rowMenu === sec.key + it.id ? '' : sec.key + it.id"><i class="bx bx-dots-vertical-rounded"></i></a>
                  <div class="zd-rowmenu" v-if="rowMenu === sec.key + it.id">
                    <a :class="{ 'is-off': locked }" @click.prevent="rowAction('edit', sec.key, it.id)"><i class="bx bx-edit-alt"></i> Edit</a>
                    <a class="is-del" :class="{ 'is-off': locked }" @click.prevent="rowAction('delete', sec.key, it.id)"><i class="bx bx-trash"></i> Delete</a>
                  </div>
                </td>
              </tr>
              <tr v-if="loaded && sec.items.length == 0" class="zd-empty-row">
                <td :colspan="sec.cols.length + 1">
                  <div class="zd-empty">
                    <i class="bx" :class="sec.emptyIcon"></i>
                    <span>No {{ sec.title.toLowerCase() }} added yet.</span>
                    <a @click.prevent="addItem(sec)"><i class="bx bx-plus"></i> {{ sec.add }}</a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import moment from "moment";
import Toast from "../../../library/Toast";
import ZdSelect from "../../Common/ZdSelect.vue";
import DealVehiclePicker from "./DealVehiclePicker.vue";

export default {
  name: "DealOverview",
  components: { "zd-select": ZdSelect, DealVehiclePicker },
  props: {
    id: { required: true },
    allUsers: { type: Array, default: () => [] },
    deal_type: { type: String, default: "Cash" },
    retail_or_wholesale_flag: { default: 0 },
  },
  data() {
    return {
      loaded: false,
      rowMenu: '',
      deal: {},
      vehicle: {},
      vehicleImage: "",
      vehicleOpen: false,
      vehicleSaving: false,
      trade: {},
      tradeOpen: false,
      tpl: "",
      tplBusy: false,
      templates: [],
      canTpl: false,
      taxOptions: [],
      wsReady: false, // the Worksheet has loaded its numbers, so they can be edited
      wsStatus: "", // auto save: "saving", "saved", "failed" ("unavailable" = the numbers could not be loaded)
      rollOpen: false,
      rollBusy: false,
      rollCols: [],
      rollLabel: "Total Balance Due",
      roll: { amount: "", column: "" },
      tradeSaving: false,
      primary: {},
      secondary: {},
      hasCo: false,
      breakdown: {},
      finance: {},
      lists: { fees: [], accessories: [], warranties: [], guarantee: [], insurances: [] },
      discOpen: false,
      openDd: null,
      wsView: '',
      saving: { coType: false, date: false, salesperson: false, approved_by: false, salesType: false },
      primaryId: null,
      secondaryId: null,
      secondaryType: 'co-buyer',
      open: { fees: true, accessories: true, warranties: true, guarantee: true, insurances: true },
    };
  },
  computed: {
    coLabel() {
      return this.secondaryType === "co-signer" ? "Co-Signer" : "Co-Buyer";
    },
    locked() {
      return String(this.deal.lock) === "1";
    },
    wsOff() {
      return this.locked || !this.wsReady;
    },
    dateInput() {
      const d = moment(this.deal.date);
      return d.isValid() ? d.format("YYYY-MM-DD") : "";
    },
    /* view switch only (does not change the deal): defaults to the deal's own type */
    showFinance() {
      return this.wsView ? this.wsView === "finance" : this.isFinanced;
    },
    isFinanced() {
      return (this.deal.type || this.deal_type) === "Financed";
    },
    dealDate() {
      const d = moment(this.deal.date);
      return d.isValid() ? d.format("MM/DD/YYYY") : "—";
    },
    salesType() {
      const kind = String(this.deal.retail_or_wholesale_flag ?? this.retail_or_wholesale_flag) === "1" ? "Wholesale" : "Retail";
      return `${kind} · ${this.deal.type || this.deal_type}`;
    },
    dealStock() {
      const inv = this.deal.inventory && this.deal.inventory[0];
      return String((inv && inv.stock_no) || "");
    },
    // In-stock vehicles: the Deal Details form has already loaded them for its own list
    stockVehicles() {
      const form = this.vehicleOpen ? this.formVm() : null;
      if (!form) return { list: [], loading: false };
      return { list: form.inventories || [], loading: !form.inventories_loaded };
    },
    vehicleTitle() {
      const v = this.vehicle;
      const t = [v.year, v.make, v.model].filter(Boolean).join(" ");
      return t || "No vehicle selected";
    },
    isRetailDeal() {
      return String(this.deal.retail_or_wholesale_flag ?? this.retail_or_wholesale_flag ?? 0) === "0";
    },
    firstPaymentIso() {
      const d = moment(this.finance.first_payment_date, ["MM/DD/YYYY", moment.ISO_8601]);
      return d.isValid() ? d.format("YYYY-MM-DD") : "";
    },
    isVariable() {
      return /variable/i.test(String(this.finance.interest_rate_type || ""));
    },
    hasTrade() {
      const v = this.trade || {};
      return !!(v.year || v.make || v.model || v.vin);
    },
    tradeTitle() {
      const v = this.trade;
      const t = [v.year, v.make, v.model].filter(Boolean).join(" ");
      return t || "No trade-in";
    },
    tradeOdometer() {
      return this.trade.odometer ? `${Number(this.trade.odometer).toLocaleString()} ${this.trade.km_miles || ""}`.trim() : "—";
    },
    taxType() {
      return this.breakdown.purchase_tax_type || "—";
    },
    firstPayment() {
      const d = moment(this.finance.first_payment_date, ["MM/DD/YYYY", moment.ISO_8601]);
      return d.isValid() ? d.format("MM/DD/YYYY") : "—";
    },
    totalAmortization() {
      return (Number(this.finance.emi_amount) || 0) * (Number(this.finance.term) || 0);
    },
    structureRows() {
      const b = this.breakdown;
      return [
        { label: "Selling Price", value: b.purchase_price, edit: "purchase_price" },
        { label: "Dealer Guarantee", value: this.sum(this.lists.guarantee), add: true, sec: { key: "guarantee", items: this.lists.guarantee } },
        { label: "Extended Warranty", value: this.sum(this.lists.warranties), add: true, sec: { key: "warranties", items: this.lists.warranties } },
        { label: "Fees", value: this.sum(this.lists.fees), add: true, sec: { key: "fees", items: this.lists.fees } },
        { label: "Accessories", value: this.sum(this.lists.accessories), add: true, sec: { key: "accessories", items: this.lists.accessories } },
        { label: "Total Insurance", value: this.sum(this.lists.insurances), add: true, sec: { key: "insurances", items: this.lists.insurances } },
        { label: "Trade Value", value: b.trade_value },
        { label: "Licence Fee", value: b.licence_fee, edit: "licence_fee" },
        ...(this.isRetailDeal
          ? [
              { label: "Gasoline", value: b.gasoline, edit: "gasoline" },
              { label: "Lien Registration Fee", value: b.lien_registration_fee, edit: "lien_registration_fee" },
            ]
          : []),
      ];
    },
    summaryRows() {
      const b = this.breakdown;
      return [
        { label: "Selling Price", value: b.purchase_price, icon: "plus" },
        { label: "Extended Warranty", value: this.sum(this.lists.warranties), icon: "plus" },
        { label: "Fees", value: this.sum(this.lists.fees), icon: "plus" },
        { label: "Accessories", value: this.sum(this.lists.accessories), icon: "plus" },
        { label: "Subtotal", value: b.subtotal, icon: "calc" },
        { label: "Trade Value", value: b.trade_value, icon: "minus", neg: true },
        { label: "Net Difference", value: b.net_difference, icon: "calc" },
        { label: "Taxes", value: b.total_tax_amount, icon: "plus" },
        { label: "Licence Fee", value: b.licence_fee, icon: "plus" },
        { label: "Lien Registration Fee", value: b.lien_registration_fee, icon: "plus" },
        { label: "Total Balance Due", value: b.total_balance_due, icon: "calc", total: true },
      ];
    },
    sections() {
      const L = this.lists;
      const tax = (it) => it.tax_amount_total || it.tax_amount || 0;
      return [
        {
          key: "fees", title: "Fees", icon: "bx-dollar-circle", emptyIcon: "bx-package", add: "Add Fee",
          items: L.fees, cols: ["Name", "Description", "Amount", "Tax Type", "Taxes"],
          cell: (it, c) => ({ Name: it.name, Description: it.description, Amount: it.amount, "Tax Type": it.tax_type, Taxes: tax(it) }[c]),
        },
        {
          key: "accessories", title: "Accessories", icon: "bx-customize", emptyIcon: "bx-package", add: "Add Accessory",
          items: L.accessories, cols: ["Name", "Description", "Amount", "Tax Type", "Taxes"],
          cell: (it, c) => ({ Name: it.name, Description: it.description, Amount: it.amount, "Tax Type": it.tax_type, Taxes: tax(it) }[c]),
        },
        {
          key: "warranties", title: "Warranties", icon: "bxs-shield", emptyIcon: "bx-shield", add: "Add Warranty",
          items: L.warranties, cols: ["Company Name", "Description", "Amount", "Tax Type", "Taxes"],
          cell: (it, c) => ({ "Company Name": it.company_name, Description: it.description, Amount: it.amount, "Tax Type": it.tax_type, Taxes: tax(it) }[c]),
        },
        {
          key: "guarantee", title: "Guarantees", icon: "bxs-shield-alt-2", emptyIcon: "bx-shield", add: "Add Guarantee",
          items: L.guarantee, cols: ["Company Name", "Description", "Amount", "Tax Type", "Taxes"],
          cell: (it, c) => ({ "Company Name": it.company_name, Description: it.description, Amount: it.amount, "Tax Type": it.tax_type, Taxes: tax(it) }[c]),
        },
        {
          key: "insurances", title: "Insurances", icon: "bxs-first-aid", emptyIcon: "bx-shield", add: "Add Insurance",
          items: L.insurances, cols: ["Type", "Description", "Amount", "Tax Type", "Taxes"],
          cell: (it, c) => ({ Type: it.type, Description: it.description, Amount: it.amount, "Tax Type": it.tax_type, Taxes: tax(it) }[c]),
        },
      ];
    },
  },
  methods: {
    toggleDd(key) {
      if (this.locked || this.saving[key]) return;
      this.openDd = this.openDd === key ? null : key;
    },
    closeDd() {
      this.openDd = null;
    },
    ddOptions(key) {
      const users = this.allUsers || [];
      if (key === "salesperson")
        return users.filter((u) => ["Staff", "Owner", "Manager"].includes(u.role)).map((u) => ({ value: u.user_id, label: u.name }));
      if (key === "approved_by")
        return users.filter((u) => ["Owner", "Manager"].includes(u.role)).map((u) => ({ value: u.user_id, label: u.name }));
      if (key === "coType") return [{ value: "co-buyer", label: "Co-Buyer" }, { value: "co-signer", label: "Co-Signer" }];
      return [
        { value: "0|Cash", label: "Retail · Cash" },
        { value: "0|Financed", label: "Retail · Financed" },
        { value: "1|Cash", label: "Wholesale · Cash" },
        { value: "1|Financed", label: "Wholesale · Financed" },
      ];
    },
    setType(type) {
      if (this.locked || this.saving.salesType) return;
      this.pick("salesType", String(this.deal.retail_or_wholesale_flag ?? this.retail_or_wholesale_flag ?? 0) + "|" + type);
    },
    pick(key, value) {
      this.openDd = null;
      if (key === "salesType") {
        const [flag, type] = String(value).split("|");
        const sameFlag = String(this.deal.retail_or_wholesale_flag ?? 0) === flag;
        const sameType = (this.deal.type || this.deal_type) === type;
        if (sameFlag && sameType) return;
        const warn = [];
        if (flag === "1" && !sameFlag) warn.push("a wholesale deal removes its accessories, warranties, insurances, guarantees, finance and trade-in");
        if (type !== "Financed" && !sameType) warn.push("a cash deal removes its finance details");
        const save = () => this.saveDeal({ retail_or_wholesale_flag: flag, type: type }, "salesType");
        if (!warn.length) return save();
        this.$swal({
          showConfirmButton: true,
          showCancelButton: true,
          cancelButtonText: "Back",
          confirmButtonText: "Change it",
          toast: false,
          position: "center",
          text: "Making this " + warn.join(" and ") + ". Continue?",
        }).then((result) => {
          if (result.isConfirmed) save();
        });
      } else if (key === "coType") {
        if (value === this.secondaryType) return;
        const prev = this.secondaryType;
        this.secondaryType = value;
        this.saveDeal({}, "coType", () => (this.secondaryType = prev));
      } else {
        this.saveDeal({ [key]: value }, key);
      }
    },
    /* Same payload the Deal Details form sends (the update endpoint rebuilds customers / vehicle from it).
       Resolves true when saved, false when not. */
    saveDeal(patch, flag, onFail) {
      if (this.locked) return Promise.resolve(false);
      const key = flag || Object.keys(patch)[0];
      const d = Object.assign({}, this.deal, patch);
      const fmt = (v) => {
        const m = moment(v);
        return m.isValid() ? m.format("MM/DD/YYYY") : "";
      };
      const fd = new FormData();
      const add = (k, v) => {
        if (v !== null && v !== undefined) fd.append(k, v);
      };
      add("type", d.type || "Cash");
      add("import_inventory", false);
      const inv = d.inventory && d.inventory[0];
      add("inventory_sub_status", (patch.inventory ? inv.sub_status : this.vehicle && this.vehicle.sub_status) || "Available For Sale");
      add("mark_inventory_as_sold", false);
      add("date", /^\d{4}-\d{2}-\d{2}/.test(String(d.date)) ? fmt(d.date) : d.date);
      add("retail_or_wholesale_flag", d.retail_or_wholesale_flag ?? 0);
      add("status", d.status || "Open");
      const dt = moment(d.delivery_date_time);
      add("delivery_date", dt.isValid() ? dt.format("MM/DD/YYYY") : null);
      add("delivery_time", dt.isValid() ? dt.format("HH:mm") : null);
      add("note", d.note || "");
      add("disclosure", d.disclosure || "");
      add("condition", d.condition || "");
      add("approved_by", d.approved_by || "");
      add("salesperson", d.salesperson || "");
      add("cancellation_date", fmt(d.cancellation_date));
      add("close_date", fmt(d.close_date));
      add("brand", d.brand || "");
      add("certified", d.certified || "");
      if (this.primaryId) {
        fd.append("primary_customer", this.primaryId);
        fd.append("primary_customer_type", "primary_customer");
      }
      if (this.secondaryId) {
        fd.append("secondary_customer", this.secondaryId);
        fd.append("secondary_customer_type", this.secondaryType);
      }
      if (inv && inv.stock_no) {
        fd.append("inventory", inv.stock_no);
        // the odometer kept on the deal; a newly picked vehicle uses its own
        if (inv.odometer && !patch.inventory) fd.append("odometer", inv.odometer);
      }
      fd.append("delivery_date_time", dt.isValid() ? dt : null);

      const previous = Object.assign({}, this.deal);
      this.deal = d;
      this.saving[key] = true;
      const toast = new Toast("Updating deal ...");
      toast.fire();
      return axios({
        method: "post",
        url: window.location.origin + "/api/business/deals/update/" + this.id,
        data: fd,
        headers: Object.assign({ "Content-Type": "multipart/form-data" }, this.headers()),
      })
        .then(({ data }) => {
          toast.success((data && data.success) || "Deal updated successfully.");
          toast.close();
          if (patch.retail_or_wholesale_flag !== undefined) Event.fire("change_retail_or_wholesale", patch.retail_or_wholesale_flag);
          if (patch.type !== undefined) Event.fire("change_deal_type", patch.type);
          // Deal Details keeps its own copy: without this, saving there would bring the old values back
          const form = this.formVm();
          if (form) form.applySavedDeal(patch, key === "coType" ? this.secondaryType : null);
          this.load();
          return true;
        })
        .catch(() => {
          this.deal = previous; // roll back
          if (onFail) onFail();
          toast.fail("There were some errors while updating the deal.");
          toast.close();
          return false;
        })
        .finally(() => {
          this.saving[key] = false;
        });
    },
    formVm() {
      const el = document.getElementById("deal-create-panel");
      return el && el.__vueParentComponent && el.__vueParentComponent.proxy;
    },
    // Disclosure, brand and certified of a vehicle, as the Deal Details form takes them over. null = could not be loaded.
    vehicleDisclosures(inventoryId) {
      const url = window.location.origin + "/api/business/inventory/" + inventoryId + "/common/disclosures";
      const answers = (data) => {
        const find = (question) => ((Array.isArray(data) ? data : []).find((d) => d.question === question) || {}).answer || "";
        return { disclosure: find("Complete Disclosure"), brand: find("Brand"), certified: find("Certified") };
      };
      return axios({ method: "get", url, headers: this.headers() })
        .then(({ data }) => answers(data))
        .catch(({ response }) => (response && [400, 404].includes(response.status) ? answers([]) : null)); // 400 / 404: it has none
    },
    // A deal holds one vehicle: the picked one takes the place of the current one. price = null keeps the selling price.
    async saveVehicle({ vehicle, price }) {
      if (this.vehicleSaving) return;
      this.vehicleSaving = true;
      try {
        const disclosures = await this.vehicleDisclosures(vehicle.inventory_id || vehicle.id);
        if (!disclosures) {
          const toast = new Toast("Updating deal ...");
          toast.fire();
          toast.fail("Could not load this vehicle's disclosures. Please try again.");
          toast.close();
          return;
        }
        const saved = await this.saveDeal(Object.assign({ inventory: [vehicle] }, disclosures), "inventory");
        if (!saved) return;
        // page header, delivery checklist and printouts use this text
        Event.fire("get_inventory_details", `${vehicle.year} ${vehicle.make} ${vehicle.model} - ${vehicle.vin} #${vehicle.stock_no}`);
        if (price !== null && this.wsVm()) {
          this.setWs("deal_dealbreakdown_form", "purchase_price", price);
          await new Promise((resolve) => setTimeout(resolve, 300)); // let the Worksheet work out the taxes and totals
          await this.saveWorksheet();
        }
        this.vehicleOpen = false;
      } finally {
        this.vehicleSaving = false;
      }
    },
    headers() {
      return { Authorization: "Bearer " + window.$cookies.get("_token") };
    },
    api(path) {
      return axios({ method: "get", url: window.location.origin + "/api/business/deals/" + this.id + path, headers: this.headers() })
        .then(({ data }) => data)
        .catch(() => null);
    },
    goTab(navId) {
      const el = document.getElementById(navId);
      if (el) el.click();
    },
    // open the same Add popup the Worksheet uses, right here on the General tab
    addItem(sec) {
      const modals = {
        fees: "#dealFeeModal",
        accessories: "#dealAccessoryModal",
        warranties: "#dealWarrantyModal",
        guarantee: "#dealGuaranteeModal",
        insurances: "#dealInsuranceModal",
      };
      // the Worksheet only allows 5 fees and 1 warranty: at the limit, take the user there instead
      const atLimit = (sec.key == "fees" && sec.items.length >= 5) || (sec.key == "warranties" && sec.items.length >= 1);
      const id = modals[sec.key];
      const jq = window.jQuery;
      if (atLimit) {
        window.alert(sec.key == "fees" ? "You can add up to 5 fees to a deal." : "Only one extended warranty can be added to a deal.");
        return;
      }
      if (!id || !jq || !jq(id).length) return;
      jq(id).one("hidden.bs.modal", () => this.load());
      jq(id).modal("show");
    },
    // open the section below and scroll to it
    jumpTo(key) {
      this.open[key] = true;
      this.$nextTick(() => {
        const el = document.getElementById("zd-sec-" + key);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    },
    // Edit / Delete a line item with the Worksheet's own logic (same popups, same API, same recalculation)
    rowAction(kind, key, itemId) {
      this.rowMenu = "";
      if (this.locked) return;
      const names = { fees: "Fee", accessories: "Accessory", warranties: "Warranty", guarantee: "Guarantee", insurances: "Insurance" };
      const ws = this.wsVm();
      const fn = ws && ws[(kind === "edit" ? "editDeal" : "deleteDeal") + names[key]];
      if (!fn) return;
      if (kind === "delete" && !window.confirm("Delete this " + names[key].toLowerCase() + "?")) return;
      fn.call(ws, itemId);
    },
    toggle(key) {
      this.open[key] = !this.open[key];
    },
    sum(list) {
      return (list || []).reduce((t, it) => t + (parseFloat(it.amount) || 0), 0);
    },
    num(v) {
      const n = parseFloat(v);
      return (isNaN(n) ? 0 : n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    money(v) {
      const n = parseFloat(v);
      return "$" + (isNaN(n) ? 0 : n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    fullName(c) {
      const n = [c.first_name, c.last_name].filter(Boolean).join(" ");
      return n || c.company_name || "—";
    },
    phoneFmt(p) {
      let d = String(p || "").replace(/\D/g, "");
      if (!d) return "—";
      if (d.length === 11 && d[0] === "1") d = d.substring(1); // +1 country code
      if (d.length !== 10) return String(p).trim(); // unknown format: show as entered
      return "(" + d.substring(0, 3) + ") " + d.substring(3, 6) + "-" + d.substring(6);
    },
    bestPhone(c) {
      return (c && (c.phone || c.mobile || c.home_phone || c.work_phone)) || "";
    },
    otherPhone(c) {
      const first = this.bestPhone(c);
      const other = [c && c.mobile, c && c.phone, c && c.home_phone, c && c.work_phone].find(
        (v) => v && String(v).replace(/\D/g, "") !== String(first).replace(/\D/g, "")
      );
      return other || "";
    },
    userName(userId) {
      if (!userId) return "—";
      const u = (this.allUsers || []).find((x) => String(x.user_id) === String(userId));
      return u ? u.name : "—";
    },
    // the Worksheet calculates subtotal, taxes, balance, payment... on the page itself: show the same numbers here
    syncFromWorksheet() {
      const el = document.getElementById("deal-worksheet-panel");
      const ws = el && el.__vueParentComponent && el.__vueParentComponent.proxy;
      if (ws) {
        const states = Object.values(ws.worksheet_state);
        this.wsReady = states.every((state) => state === "ready");
        if (states.includes("failed")) this.wsStatus = "unavailable";
        else if (this.wsStatus === "unavailable") this.wsStatus = "";
      }
      if (!ws || !ws.is_deal_breakdown_loaded) return;
      const merge = (base, live) => {
        const out = Object.assign({}, base);
        Object.keys(live || {}).forEach((k) => {
          const v = live[k];
          if (v !== null && v !== undefined && v !== "") out[k] = v;
        });
        return out;
      };
      const b = merge(this.breakdown, ws.deal_breakdown_form || ws.deal_dealbreakdown_form);
      const f = merge(this.finance, ws.deal_finance_form);
      const tp = (ws.getdealTemplates || []).map((t) => ({ value: t.id, label: String(t.title) }));
      if (JSON.stringify(tp) !== JSON.stringify(this.templates)) this.templates = tp;
      const tx = (ws.businessTaxSettings || []).map((t) => ({ value: t.name, label: String(t.name) }));
      if (JSON.stringify(tx) !== JSON.stringify(this.taxOptions)) this.taxOptions = tx;
      this.canTpl = !!ws.isAuthorized;
      const rc = (ws.availableAdjustableColumns || []).map((c) => ({ value: c.value, label: c.label }));
      if (JSON.stringify(rc) !== JSON.stringify(this.rollCols)) this.rollCols = rc;
      this.rollLabel = ws.requestAdjustmentColumnLabel || "Total Balance Due";
      if (JSON.stringify(b) !== JSON.stringify(this.breakdown)) this.breakdown = b;
      if (JSON.stringify(f) !== JSON.stringify(this.finance)) this.finance = f;
    },
    setFirstPayment(v) {
      const d = moment(v, "YYYY-MM-DD");
      if (d.isValid()) this.setWs("deal_finance_form", "first_payment_date", d.format("MM/DD/YYYY"));
    },
    wsVm() {
      const el = document.getElementById("deal-worksheet-panel");
      return el && el.__vueParentComponent && el.__vueParentComponent.proxy;
    },
    // write into the Worksheet's own form: its watchers do all the calculations. Saved by itself a second after the last change.
    setWs(group, key, value) {
      const ws = this.wsVm();
      if (!ws || !ws[group]) return;
      ws[group][key] = value;
      ws.unsaved_edits[group][key] = value;
      this.wsStatus = "saving";
      clearTimeout(this._wsSaveTimer);
      this._wsSaveTimer = setTimeout(() => this.saveWorksheet(), 1000);
      if (group === "deal_dealbreakdown_form") this.breakdown = Object.assign({}, this.breakdown, { [key]: value });
      else this.finance = Object.assign({}, this.finance, { [key]: value });
      setTimeout(() => this.syncFromWorksheet(), 60);
    },
    openRoll() {
      this.roll = { amount: "", column: "" };
      this.syncFromWorksheet();
      this.rollOpen = true;
    },
    async doRoll() {
      const ws = this.wsVm();
      if (!ws || this.rollBusy) return;
      this.rollBusy = true;
      try {
        ws.roll_a_deal.adjust_amount = this.roll.amount;
        ws.roll_a_deal.adjust_column = this.roll.column;
        const before = { price: ws.deal_dealbreakdown_form.purchase_price, term: ws.deal_finance_form.term };
        await ws.rollADeal();
        this.rollOpen = false;
        // keep the rolled amount: same as typing it in, so it is saved too
        if (ws.deal_dealbreakdown_form.purchase_price !== before.price) this.setWs("deal_dealbreakdown_form", "purchase_price", ws.deal_dealbreakdown_form.purchase_price);
        if (ws.deal_finance_form.term !== before.term) this.setWs("deal_finance_form", "term", ws.deal_finance_form.term);
      } finally {
        this.rollBusy = false;
      }
    },
    async applyTemplate() {
      const ws = this.wsVm();
      if (!ws || this.tpl === "") return;
      this.tplBusy = true;
      try {
        ws.selected_deal_template = this.tpl;
        await ws.importDealTemplate(this.tpl);
        // like the Worksheet: the applied template stays selected in the box.
        // The Worksheet saves each fee / accessory / warranty ... in the background, so reload a few times until they have all landed.
        await this.load();
        [1200, 3000, 6000].forEach((ms) => setTimeout(() => { if (!this._gone) this.load(); }, ms));
      } finally {
        this.tplBusy = false;
      }
    },
    // Saves the worksheet now. Saves run one after the other, so an older one can never land last.
    saveWorksheet() {
      const ws = this.wsVm();
      if (!ws) return Promise.resolve(false);
      clearTimeout(this._wsSaveTimer);
      this._wsSaveTimer = null;
      this.wsStatus = "saving";
      const run = (this._wsRun || Promise.resolve()).then(async () => {
        const saved = await ws.autoSaveWorksheet(this._dealId);
        if (this._wsRun !== run || this._wsSaveTimer) return saved; // changed again: a newer save reports the result
        this.wsStatus = saved ? "saved" : "failed";
        if (!saved) {
          const toast = new Toast("Saving ...");
          toast.fire();
          toast.fail("The worksheet could not be saved. Please try again.");
          toast.close();
        }
        return saved;
      });
      this._wsRun = run;
      return run;
    },
    openTradeIn() {
      const panel = document.getElementById("deal-tradein-panel");
      const host = this.$refs.tiHost;
      if (!panel || !host) return this.goTab("deal-tradein-tab");
      this._tiPanel = panel;
      this._tiParent = panel.parentNode;
      this._tiNext = panel.nextSibling;
      panel.classList.add("zd-ti-live");
      host.appendChild(panel);
      this.tradeOpen = true;
      document.body.classList.add("zd-ti-open");
    },
    restoreTradePanel() {
      const panel = this._tiPanel;
      if (panel && this._tiParent) {
        panel.classList.remove("zd-ti-live");
        this._tiParent.insertBefore(panel, this._tiNext && this._tiNext.parentNode === this._tiParent ? this._tiNext : null);
      }
      this._tiPanel = null;
      document.body.classList.remove("zd-ti-open");
    },
    closeTradeIn() {
      this.tradeOpen = false;
      this.tradeSaving = false;
      this.restoreTradePanel();
    },
    saveTradeIn() {
      this.tradeSaving = true;
      Event.fire("save_deal_trade_in", null);
    },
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
    firstImage(raw, cdn) {
      let parts = String(raw || "").split(";");
      if (parts.length === 1) parts = parts[0].split(/,\s*(?=https?:\/\/)/);
      const base = String(cdn || "").replace(/\/+$/, "");
      const first = parts.map((u) => u.trim()).filter(Boolean)[0];
      if (!first) return "";
      if (/^https?:\/\//i.test(first)) return first;
      if (first.startsWith("//")) return window.location.protocol + first;
      return base + "/" + first.replace(/^\/+/, "");
    },
    async loadVehicle(stockNo) {
      try {
        const { data } = await axios({
          method: "get",
          headers: this.headers(),
          url: window.location.origin + "/api/business/inventory?all=true&zm_stock_no[]=" + stockNo,
        });
        const item = data && data.inventory && data.inventory[0];
        if (item) {
          if (this.vehicle.stock_no !== item.stock_no) this.vehicleImage = ""; // not the previous vehicle's photo
          this.vehicle = item;
          let raw = item.image_urls || item.image_url || item.image || "";
          // the business list may not carry photos: the website inventory API (used by Leads) does
          if (!raw) {
            try {
              const web = await axios({
                method: "get",
                url: window.location.origin + "/api/website/inventory?zm_stock_no[]=" + encodeURIComponent(stockNo),
              });
              const w = web.data && web.data.inventory && web.data.inventory[0];
              raw = (w && (w.image_urls || w.image_url || w.image)) || "";
            } catch (e) {}
          }
          // last resort: the photo table itself (the search index can lag behind), as the Leads page does
          if (!raw) {
            const invId = item.inventory_id || (this.deal.inventory && this.deal.inventory[0] && this.deal.inventory[0].inventory_id);
            if (invId) {
              try {
                const g = await axios({ method: "get", url: window.location.origin + "/api/website/inventory/images/" + invId });
                const first = g.data && g.data.gallery && g.data.gallery[0];
                raw = (first && first.image_url) || "";
              } catch (e) {}
            }
          }
          if (raw) {
            const cdn = await this.ensureCdn();
            this.vehicleImage = this.firstImage(raw, cdn);
          }
        }
      } catch (e) {}
    },
    async loadCustomer(type, cid) {
      try {
        const { data } = await axios({
          method: "get",
          headers: this.headers(),
          url: window.location.origin + "/api/business/deals/" + this.id + "/customers/show/" + cid,
        });
        if (type == "primary_customer") {
          this.primary = data;
          this.primaryId = cid;
        } else {
          this.secondary = data;
          this.hasCo = true;
          this.secondaryId = cid;
          this.secondaryType = type;
        }
      } catch (e) {}
    },
    first(data) {
      return Array.isArray(data) ? data[0] || {} : data || {};
    },
    async load() {
      const show = await axios({
        method: "get",
        headers: this.headers(),
        url: window.location.origin + "/api/business/deals/show/" + this.id,
      })
        .then(({ data }) => data)
        .catch(() => ({}));
      this.deal = show || {};
      const jobs = [];
      if (this.deal.inventory && this.deal.inventory.length) jobs.push(this.loadVehicle(this.deal.inventory[0].stock_no));
      (this.deal.customers || []).forEach((c) => jobs.push(this.loadCustomer(c.customer_type, c.customer_id)));
      jobs.push(
        this.api("/tradein").then((d) => {
          this.trade = this.first(d);
        }),
        this.api("/common/dealbreakdown").then((d) => {
          this.breakdown = this.first(d);
        }),
        this.api("/common/finance").then((d) => {
          this.finance = this.first(d);
        })
      );
      ["fees", "accessories", "warranties", "guarantee", "insurances"].forEach((k) =>
        jobs.push(
          this.api("/common/" + k).then((d) => {
            this.lists[k] = Array.isArray(d) ? d : [];
          })
        )
      );
      await Promise.all(jobs);
      this.syncFromWorksheet();
      this.wsView = ""; // follow the deal's own type again
      this.loaded = true;
    },
  },
  mounted() {
    this._dealId = this.id; // stays this deal's id while the page is being left
    this.load();
    // closing or refreshing the page before the auto save is done: save now and let the browser ask
    this._beforeLeave = (e) => {
      if (!["saving", "failed"].includes(this.wsStatus)) return;
      if (this._wsSaveTimer) this.saveWorksheet();
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", this._beforeLeave);
    this._wsTimer = setInterval(() => this.syncFromWorksheet(), 800);
    document.addEventListener("click", this.closeDd);
    // refresh when the worksheet / deal form is saved
    this._refresh = () => this.load();
    Event.listen("save_deal_complete", this._refresh);
    Event.listen("update_worksheet_data", this._refresh);
    this._closeMenu = () => { this.rowMenu = ''; };
    document.addEventListener('click', this._closeMenu);
    this._tiDone = (data) => {
      if (!this.tradeOpen) return;
      this.tradeSaving = false;
      if (data) {
        this.closeTradeIn();
        this.load();
      }
    };
    Event.listen("save_deal_trade_in_complete", this._tiDone);
  },
  beforeUnmount() {
    if (this._wsSaveTimer) this.saveWorksheet(); // left within a second of the last change
    window.removeEventListener("beforeunload", this._beforeLeave);
    this._gone = true;
    clearInterval(this._wsTimer);
    document.removeEventListener("click", this.closeDd);
    Event.off("save_deal_complete", this._refresh);
    Event.off("update_worksheet_data", this._refresh);
    document.removeEventListener('click', this._closeMenu);
    Event.off("save_deal_trade_in_complete", this._tiDone);
    this.restoreTradePanel();
  },
};
</script>

<style lang="scss">
body.zd-ti-open { overflow: hidden; }
.zd-roll-dialog { max-width: 440px !important; }
.zd-roll-body { padding: 18px 22px; display: flex; flex-direction: column; gap: 8px;
  label { font-size: 12.12px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: #64748b; margin: 6px 0 0; }
  .zd-box { display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 12px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff;
    .zd-text { flex: 1; border: 0; outline: 0; background: transparent; font-size: 14.13px; min-width: 0; } .zd-cur { color: #64748b; } } }

#deal-general-panel.zd-do .zd-col--mid > .zd-card.zd-tpl { flex: 0 0 auto; }
#deal-general-panel.zd-do .zd-tpl {
  display: flex; align-items: center; gap: 12px; padding: 10px 16px;
  .zd-tpl-l { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; color: #0f172a; white-space: nowrap; }
  .zd-tpl-sel { flex: 1 1 auto; min-width: 160px; }
  .zd-tpl-apply { height: 38px; padding: 0 22px; border: 0; border-radius: 8px; background: #2563eb; color: #fff; font-weight: 600; cursor: pointer; &:hover { background: #1d4ed8; } &:disabled { opacity: .6; } }
  .zd-tpl-new { margin-left: auto; display: inline-flex; align-items: center; gap: 5px; height: 38px; padding: 0 16px; border-radius: 8px; white-space: nowrap; flex: 0 0 auto; background: #eaf1ff; color: #1d4ed8; font-weight: 600; text-decoration: none; &:hover { background: #dbe8ff; } }
}
#deal-general-panel.zd-do .zd-ws-status { display: inline-flex; align-items: center; gap: 4px; font-size: 13.12px; font-weight: 500; color: #475569; white-space: nowrap; i { font-size: 18px; color: #16a34a; } &.is-failed, &.is-unavailable { color: #b91c1c; } a { color: #2563eb; font-weight: 600; margin-left: 4px; } }
#deal-general-panel.zd-do .zd-ws-roll { white-space: nowrap; height: 34px; padding: 0 16px; border: 0; border-radius: 8px; background: #2563eb; color: #fff; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; &:hover { background: #1d4ed8; } &:disabled { opacity: .6; } i { color: #fff; } }
#deal-general-panel.zd-do .zd-ed-sel { flex: 1 1 auto; min-width: 0; }
#deal-general-panel.zd-do .zd-radios label { cursor: pointer; }
.zd-ti-overlay {
  position: fixed; inset: 0; z-index: 1060; background: rgba(15, 23, 42, 0.5);
  display: flex; align-items: center; justify-content: center; padding: 24px;
  .zd-ti-dialog { background: #fff; border-radius: 14px; width: 100%; max-width: 980px; max-height: 92vh; display: flex; flex-direction: column; box-shadow: 0 20px 60px rgba(15, 23, 42, 0.3); }
  .zd-ti-head { display: flex; align-items: center; justify-content: space-between; padding: 16px 22px; border-bottom: 1px solid #e2e8f0;
    h4 { margin: 0; font-size: 18px; font-weight: 600; color: #0f172a; } }
  .zd-ti-x { border: 0; background: transparent; font-size: 26px; line-height: 1; color: #64748b; cursor: pointer; }
  .zd-ti-body { overflow-y: auto; padding: 4px 8px; flex: 1; background: #f8fafc; }
  .zd-ti-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 22px; border-top: 1px solid #e2e8f0; }
  .zd-ti-foot .btn-primary { background: #2563eb !important; border-color: #2563eb !important; color: #fff !important; }
  #deal-tradein-panel.zd-ti-live #deal-trade-in-section h4.card-title.col-12 { display: none; }
  #deal-tradein-panel.zd-ti-live { display: block !important; opacity: 1 !important; visibility: visible !important; }
}
#deal-general-panel.zd-do :is(.zd-top-vehicle, .zd-top-trade) { position: relative; }
#deal-general-panel.zd-do :is(.zd-top-vehicle, .zd-top-trade) { align-self: stretch; }
#deal-general-panel.zd-do :is(.zd-top-vehicle, .zd-top-trade) .zd-top-text { padding-right: 40px; }
#deal-general-panel.zd-do .zd-top-trade .zd-top-line { white-space: nowrap; }
#deal-general-panel.zd-do .zd-trade-btn {
  position: absolute; top: -4px; right: 10px; width: 28px; height: 28px; border-radius: 8px;
  display: inline-flex; align-items: center; justify-content: center;
  background: #eaf1ff; color: #1d4ed8; text-decoration: none; cursor: pointer;
  &:hover { background: #dbe8ff; color: #1d4ed8; }
  i { font-size: 16px; }
}
#deal-general-panel.zd-do {
  --zd-text: #0f172a;
  --zd-muted: #64748b;
  --zd-border: #e2e8f0;
  --zd-primary: #2563eb;
  font-family: var(--zd-font-family);
  font-size: 14.13px;
  color: var(--zd-text);

  .zd-do-wrap {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 12px 16px 80px;
  }
  .zd-card {
    background: #fff;
    border: 1px solid var(--zd-border);
    border-radius: 14px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    min-width: 0;
  }
  .zd-skel {
    border-radius: 6px;
    background: linear-gradient(90deg, #f1f5f9 25%, #e7edf4 37%, #f1f5f9 63%);
    background-size: 400% 100%;
    animation: zd-shimmer 1.3s ease infinite;
  }
  @keyframes zd-shimmer {
    0% { background-position: 100% 50%; }
    100% { background-position: 0 50%; }
  }

  /* ---------- shimmer while the deal is loading ---------- */
  &[data-loading] {
    .zd-box, .zd-sv, .zd-disc, .zd-frow .zd-v, .zd-sq, .zd-top-img, .zd-fin-pay, .zd-seg, .zd-soft-btn, .zd-edit {
      position: relative;
      color: transparent !important;
      border-color: transparent !important;
      border-radius: 8px;
      background: linear-gradient(90deg, #f1f5f9 25%, #e7edf4 37%, #f1f5f9 63%) !important;
      background-size: 400% 100% !important;
      animation: zd-shimmer 1.3s ease infinite;
      pointer-events: none;
      > * { visibility: hidden; }
      img { visibility: hidden; }
    }
    .zd-top-text { gap: 9px; }
    .zd-sico, .zd-plus, .zd-list { opacity: .35; }
    .zd-chip { color: transparent; background: #e2e8f0; }
    .zd-add { pointer-events: none; opacity: .5; }
  }

  /* ---------- row 1 ---------- */
  .zd-top {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.1fr) minmax(0, 1.3fr);
    align-items: center;
    padding: 14px 16px;
    > div + div {
      border-left: 1px solid #eef2f6;
      padding-left: 18px;
    }
  }
  .zd-top-vehicle,
  .zd-top-trade {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
  }
  .zd-top-img {
    flex: 0 0 120px;
    width: 120px;
    height: 78px;
    border-radius: 10px;
    background: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    img { width: 100%; height: 100%; object-fit: cover; }
    i { font-size: 34px; color: #94a3b8; }
    &.zd-top-img--sm { flex-basis: 96px; width: 96px; height: 64px; }
  }
  .zd-swap { font-size: 24px; color: var(--zd-primary); }
  .zd-top-text { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .zd-top-title { margin: 0; font-size: 16.15px; font-weight: 700; color: var(--zd-text); }
  .zd-top-sub {
    display: flex; align-items: center; gap: 10px; color: var(--zd-muted); font-size: 13.12px;
  }
  .zd-bar { width: 1px; height: 12px; background: #cbd5e1; }
  .zd-top-line { font-size: 13.12px; color: var(--zd-muted); b { color: var(--zd-text); font-weight: 600; } }
  .zd-strong { font-size: 15.15px; }
  .zd-top-info { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .zd-top-cal { font-size: 24px; color: #475569; }
  .zd-top-grid {
    flex: 1 1 auto; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 12px; min-width: 0;
  }

  /* ---------- shared field bits ---------- */
  .zd-field {
    display: flex; flex-direction: column; gap: 3px; min-width: 0;
    label { margin: 0; font-size: 12.12px; color: var(--zd-muted); }
  }
  .zd-box {
    flex: 1 1 auto; min-width: 0; height: 36px; padding: 0 10px; display: flex; align-items: center;
    justify-content: space-between; gap: 6px; border: 1px solid var(--zd-border); border-radius: 8px;
    background: #fff; font-size: 14.13px; color: var(--zd-text);
    i { color: #475569; font-size: 18px; flex: 0 0 auto; }
    .zd-v { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    &.zd-box--grey { background: #f1f5f9; border-color: #e2e8f0; }
    &.zd-box--bold .zd-v { font-weight: 700; }
    &.zd-box--plain { border-color: transparent; background: #f8fafc; }
    &.zd-box--money { justify-content: flex-start; .zd-cur { color: #475569; } .zd-v { flex: 1; text-align: left; } }
    .zd-pre { margin-right: 6px; }
    &.zd-box--wrap { height: auto; min-height: 36px; padding: 6px 10px; .zd-v { white-space: normal; overflow-wrap: anywhere; } }
    &.zd-box--edit, &.zd-box--link { position: relative; cursor: pointer; &:hover { border-color: #cbd5e1; } &.is-open { border-color: var(--zd-primary); } &.is-saving { opacity: .6; cursor: progress; } }
    .zd-date, .zd-text { flex: 1 1 auto; min-width: 0; width: 100%; height: 100%; border: 0; outline: 0; background: transparent; font: inherit; color: inherit; padding: 0; }
    .zd-dd {
      position: absolute; top: calc(100% + 6px); left: 0; min-width: 100%; width: max-content; max-width: 280px; max-height: 260px; overflow-y: auto;
      margin: 0; padding: 6px; list-style: none; background: #fff; border: 1px solid var(--zd-border); border-radius: 10px;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.16); z-index: 60;
      li { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 7px; cursor: pointer; white-space: nowrap; font-size: 14.13px;
        i { font-size: 18px; color: transparent; }
        &:hover { background: #f1f5f9; }
        &.sel { background: #eaf1ff; color: #1d4ed8; i { color: #1d4ed8; } } }
    }
  }

  /* ---------- cards / columns ---------- */
  .zd-cols {
    display: grid;
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.9fr) minmax(0, 0.95fr);
    gap: 12px;
    align-items: stretch;
  }
  .zd-col--mid > .zd-card, .zd-col--right > .zd-card { flex: 1 1 auto; }
  .zd-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
  .zd-card-head {
    display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 52px; padding: 8px 14px;
    h4 {
      margin: 0; display: flex; align-items: center; gap: 10px; font-size: 16.15px; font-weight: 700; color: var(--zd-text);
      i { font-size: 22px; color: var(--zd-primary); }
    }
  }
  .zd-card-body { padding: 4px 14px 14px; display: flex; flex-direction: column; gap: 8px; }
  .zd-edit, .zd-soft-btn {
    display: inline-flex; align-items: center; gap: 5px; padding: 6px 12px; border-radius: 8px; background: #eaf1ff;
    color: #1d4ed8; font-weight: 600; font-size: 13.12px; cursor: pointer; text-decoration: none; white-space: nowrap;
    &:hover { background: #dbe8ff; color: #1d4ed8; }
  }
  .zd-head-right { display: flex; align-items: center; gap: 10px; }
  .zd-ws-head { flex-wrap: wrap; .zd-head-right { flex-wrap: wrap; } }
  .zd-ws .zd-text:disabled { background: transparent; }
  .zd-seg {
    display: inline-flex; background: #f1f5f9; border-radius: 999px; padding: 3px;
    &.is-saving { opacity: .6; pointer-events: none; }
    span { cursor: pointer; padding: 5px 16px; border-radius: 999px; font-size: 13.12px; font-weight: 600; color: #334155; }
    span.on { background: var(--zd-primary); color: #fff; }
  }
  .zd-frow {
    display: grid; grid-template-columns: 112px minmax(0, 1fr) 36px; align-items: center; gap: 8px;
    .zd-box { grid-column: 2 / -1; }
    &.has-btn .zd-box { grid-column: 2; }
  }
  .zd-fl { font-size: 13.12px; color: #334155; }
  .zd-sq {
    width: 36px; height: 36px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; font-size: 18px;
    &.zd-sq--green { background: #e3f6e8; color: #1e8a43; }
  }
  .zd-disc {
    display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 10px 12px; border: 1px solid var(--zd-border);
    border-radius: 8px; cursor: pointer; font-size: 13.12px; color: #334155;
    .zd-disc-text { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    &.is-open .zd-disc-text { -webkit-line-clamp: unset; }
    i { font-size: 20px; color: #475569; }
  }

  /* ---------- worksheet ---------- */
  .zd-ws { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0; padding-top: 0;
    &.zd-ws--cash { grid-template-columns: minmax(0, 1fr); }
    &.zd-ws--cash .zd-ws-col--fin { border-left: 0; padding-left: 0; padding-top: 12px; border-top: 1px solid #eef2f6; margin-top: 12px; }
    &.zd-ws--cash .zd-ws-col:first-child { max-width: none; }
  }
  .zd-ws-col {
    display: flex; flex-direction: column; gap: 8px; padding: 0 12px;
    h5 { margin: 0 0 4px; font-size: 14.63px; font-weight: 700; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    &.zd-ws-col--fin { border-left: 1px solid #eef2f6; }
    &.zd-ws-empty p { color: var(--zd-muted); margin: 0; }
    &:first-child { padding-left: 0; }
  }
  .zd-override { margin: 0; font-size: 11.11px; font-weight: 500; color: var(--zd-muted); display: inline-flex; gap: 5px; align-items: center; }
  .zd-wrow {
    display: grid; grid-template-columns: minmax(90px, 128px) minmax(96px, 1fr) 26px 26px; align-items: center; gap: 6px;
    .zd-box { grid-column: 2 / -1; }
    &.has-act .zd-box { grid-column: 2; }
  }
  .zd-plus, .zd-list {
    width: 26px; height: 26px; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; font-size: 16px;
  }
  .zd-plus { background: #22a05a; color: #fff; }
  .zd-list { background: transparent; color: #2563eb; }
  .zd-radios { display: flex; flex-wrap: wrap; gap: 6px 14px; grid-column: 2 / span 3; label { margin: 0; display: inline-flex; gap: 4px; align-items: center; font-size: 13.12px; }
    i { font-size: 18px; color: var(--zd-primary); } }

  /* ---------- summary ---------- */
  .zd-sum { gap: 0; padding-top: 0; }
  .zd-srow {
    display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; align-items: center; gap: 10px; padding: 8px 0;
    .zd-sl { font-size: 14.13px; color: #1e293b; }
    .zd-sv { font-size: 14.13px; font-weight: 600; &.is-neg { color: #dc2626; } }
    &.is-total { margin-top: 4px; border-top: 1px solid #eef2f6; .zd-sl, .zd-sv { font-weight: 700; font-size: 15.15px; } }
  }
  .zd-sico {
    width: 22px; height: 22px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: #fff; font-size: 14px;
    &.zd-sico--plus { background: #22a05a; }
    &.zd-sico--minus { background: #ef4444; }
    &.zd-sico--calc { background: transparent; color: #2563eb; font-size: 20px; }
  }
  .zd-fin-pay {
    margin-top: 12px; display: flex; gap: 14px; align-items: center; padding: 14px; border-radius: 12px; background: #eaf1ff;
    > i { font-size: 30px; color: #2563eb; }
    small { color: #334155; font-weight: 600; }
    .zd-fin-big { font-size: 20px; font-weight: 800; color: #0f172a; }
    span { color: #334155; }
  }

  /* ---------- sections ---------- */
  .zd-sec { overflow: hidden; }
  .zd-sec-head {
    display: flex; align-items: center; gap: 12px; padding: 8px 12px; cursor: pointer; min-height: 52px;
    background: #eef3fb; border-radius: 12px; margin: 8px 10px 0;
    h4 { margin: 0; flex: 1 1 auto; font-size: 16.15px; font-weight: 700; small { color: var(--zd-muted); font-weight: 500; font-size: 14.13px; } }
  }
  .zd-add {
    display: inline-flex; align-items: center; gap: 4px; padding: 5px 14px; border-radius: 999px; border: 1px solid #2563eb; background: #fff;
    color: #1d4ed8; font-weight: 600; font-size: 13.12px; cursor: pointer; text-decoration: none; white-space: nowrap;
  }
  .zd-chev { font-size: 24px; color: #1e3a8a; }
  .zd-sec-body { padding: 4px 14px 12px; overflow-x: auto; }
  .zd-table {
    width: 100%; border-collapse: collapse; table-layout: fixed;
    th:nth-child(1), td:nth-child(1) { width: 20%; }
    th:nth-child(2), td:nth-child(2) { width: 30%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    th:nth-child(3), td:nth-child(3) { width: 15%; }
    th:nth-child(4), td:nth-child(4) { width: 15%; }
    th:nth-child(5), td:nth-child(5) { width: 12%; }
    th { padding: 10px 8px; font-size: 12.12px; font-weight: 600; text-transform: uppercase; color: #1e293b; text-align: left; border-bottom: 1px solid var(--zd-border); white-space: nowrap; }
    td { padding: 10px 8px; font-size: 14.13px; color: #334155; border-bottom: 1px solid #f1f5f9; }
    tr:last-child td { border-bottom: 0; }
    .is-num { text-align: left; }
    .is-act { text-align: center; width: 90px; }
  }
  .zd-chip { display: inline-block; padding: 3px 12px; border-radius: 8px; background: #dff5e6; color: #166534; font-weight: 600; }
  .zd-kebab { color: #334155; cursor: pointer; font-size: 18px; }
  .zd-act { position: relative; }
  .zd-rowmenu { position: absolute; right: 10px; top: 100%; z-index: 20; min-width: 130px; background: #fff; border: 1px solid var(--zd-border); border-radius: 10px; box-shadow: 0 8px 24px rgba(15, 23, 42, .12); padding: 4px;
    a { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 7px; font-size: 14.13px; color: #334155; cursor: pointer; &:hover { background: #f1f5f9; } &.is-del { color: #dc2626; &:hover { background: #fef2f2; } } &.is-off { opacity: .45; pointer-events: none; } } }
  .zd-empty {
    display: flex; align-items: center; justify-content: center; gap: 10px; color: var(--zd-muted); padding: 6px 0;
    i { font-size: 22px; }
    a { color: #1d4ed8; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 2px; }
  }

  /* narrower screens: Customer, Co-Applicant and Disclosures go across the top, Worksheet + Summary below */
  @media (max-width: 1499.98px) {
    .zd-cols {
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
      grid-template-areas: "left left" "mid right";
    }
    .zd-col--left { grid-area: left; flex-direction: row; align-items: stretch; }
    .zd-col--left > .zd-card { flex: 1 1 0; min-width: 0; }
    .zd-col--right { grid-area: right; }
    .zd-col--mid { grid-area: mid; }
  }
  @media (max-width: 1199.98px) {
    .zd-top { grid-template-columns: 1fr; row-gap: 14px; > div + div { border-left: 0; padding-left: 0; } }
  }
  @media (max-width: 899.98px) {
    .zd-cols { grid-template-columns: 1fr; }
    .zd-cols { grid-template-areas: "left" "mid" "right"; }
    .zd-col--left { flex-direction: column; }
    .zd-ws { grid-template-columns: 1fr; .zd-ws-col--fin { border-left: 0; padding-left: 0; padding-top: 12px; border-top: 1px solid #eef2f6; margin-top: 12px; } }
  }
}
</style>
