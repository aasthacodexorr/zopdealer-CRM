<template>
  <!-- Filters popup (tabs). Opened by the toolbar "Filters" button (data-target="#filters"). -->
  <div
    class="modal fade text-left zd-filter-modal"
    id="filters"
    tabindex="-1"
    role="dialog"
    aria-labelledby="filtersModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered zd-filter-dialog" role="document">
      <div class="modal-content" :class="{ 'is-naming': nameMode !== 'normal' }">
        <!-- Header -->
        <div class="zd-filter-header">
          <h4 class="zd-filter-title" id="filtersModalLabel">
            <i class="bx bx-slider-alt"></i> Filters
          </h4>
          <div class="zd-header-actions">
            <!-- Saved Filters: list of filters the user saved with a name -->
            <div ref="savedMenu" class="zd-saved">
              <button
                type="button"
                class="zd-saved-btn"
                :class="{ 'is-applied': appliedSaved, 'is-open': savedOpen }"
                :disabled="nameMode !== 'normal'"
                :title="nameMode !== 'normal' ? 'Finish or cancel saving first' : ''"
                @click="toggleSavedMenu"
              >
                <i class="bx" :class="appliedSaved ? 'bxs-bookmark' : 'bx-bookmark'"></i>
                <span class="zd-saved-btn-label">{{ appliedSaved ? appliedSaved.name : "Saved Filters" }}</span>
                <span v-if="!appliedSaved && savedFilters.length" class="zd-saved-count">{{ savedFilters.length }}</span>
                <i class="bx bx-chevron-down zd-saved-chevron"></i>
              </button>

              <div v-if="savedOpen" class="zd-saved-panel">
                <div v-if="savedFilters.length" class="zd-saved-search">
                  <i class="bx bx-search"></i>
                  <input v-model="savedSearch" type="text" placeholder="Search saved filters" @keydown.esc.stop.prevent="savedOpen = false" />
                </div>

                <div class="zd-saved-list">
                  <!-- Empty -->
                  <div v-if="!savedFilters.length" class="zd-saved-empty">
                    <i class="bx bx-bookmark"></i>
                    <div class="zd-saved-empty-title">No saved filters yet</div>
                    <div class="zd-saved-empty-text">Choose filters and click Save Filter to save them for later.</div>
                  </div>
                  <!-- No search match -->
                  <div v-else-if="!filteredSavedFilters.length" class="zd-saved-empty is-small">
                    No saved filters match your search
                  </div>

                  <div
                    v-for="item in filteredSavedFilters"
                    :key="item.id"
                    class="zd-saved-row"
                    :class="{ 'is-applied': item.id === appliedSavedId }"
                    title="Apply this filter"
                    @click="applySavedFilter(item)"
                  >
                    <i class="bx zd-saved-row-icon" :class="item.id === appliedSavedId ? 'bx-check' : 'bx-bookmark'"></i>
                    <div class="zd-saved-info">
                      <div class="zd-saved-name">{{ item.name }}</div>
                      <div class="zd-saved-meta">
                        {{ savedCountLabel(item) }} · Created {{ savedDateLabel(item.created_at) }}
                      </div>
                    </div>
                    <div class="zd-saved-actions" @click.stop>
                      <!-- Edit opens the filter in the popup: name field above the tabs + all its values -->
                      <button type="button" class="zd-icon-btn" title="Edit filter" @click="startEdit(item)">
                        <i class="bx bx-pencil"></i>
                      </button>
                      <button type="button" class="zd-icon-btn is-danger" title="Delete" @click="deleteSaved(item)">
                        <i class="bx bx-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button type="button" class="zd-filter-close" data-dismiss="modal" aria-label="Close">
              <i class="bx bx-x"></i>
            </button>
          </div>
        </div>

        <!-- Save / Edit mode: filter name above the tabs; the tabs below still work as usual -->
        <div v-if="nameMode !== 'normal'" class="zd-name-bar">
          <label for="zdFilterName" class="zd-name-label">
            <i class="bx" :class="nameMode === 'edit' ? 'bx-edit-alt' : 'bx-bookmark'"></i>
            {{ nameMode === "edit" ? "Edit Filter" : "Save Filter" }}
          </label>
          <div class="zd-name-field">
            <input
              id="zdFilterName"
              ref="nameInput"
              v-model="nameValue"
              type="text"
              class="zd-input"
              :class="{ 'has-error': nameError }"
              maxlength="60"
              placeholder="Filter Name, e.g. My Filter"
              @input="nameError = ''"
              @keydown.enter.prevent="confirmName"
              @keydown.esc.stop.prevent="cancelNameMode"
            />
            <div v-if="nameError" class="zd-field-error">{{ nameError }}</div>
          </div>
        </div>

        <!-- Tabs -->
        <nav class="zd-filter-tabs">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            class="zd-filter-tab"
            :class="{ active: activeTab === tab.key }"
            @click="activeTab = tab.key"
          >
            <i class="bx" :class="tab.icon"></i>
            <span class="zd-tab-label">
              {{ tab.label }}
              <!-- Number of filters chosen in this tab (hidden when none) -->
              <span v-if="tabCounts[tab.key]" class="zd-tab-count">{{ tabCounts[tab.key] }}</span>
            </span>
          </button>
        </nav>

        <!-- Same popup height on every tab; only a tab with more content than fits scrolls -->
        <div ref="body" class="zd-filter-body">
          <!-- ================= INVENTORY =================
               Two designs in one tab: the "Vehicle" design on top, the "Inventory" design below -->
          <div class="zd-pane zd-pane-inventory" :class="{ 'is-hidden': activeTab !== 'inventory' }">
            <!-- ---------- Vehicle ---------- -->
            <div class="zd-grid zd-grid-3">
              <div class="zd-field">
                <label>Make</label>
                <v-select
                  append-to-body
                  :calculate-position="positionDropdown"
                  multiple
                  v-model="draft.make"
                  :options="makes"
                  placeholder="All Makes"
                  @update:modelValue="onMakeChange"
                ></v-select>
              </div>
              <!-- Model / Trim lists follow the chosen Make / Model (all values when nothing is chosen) -->
              <div class="zd-field">
                <label>Model</label>
                <v-select
                  append-to-body
                  :calculate-position="positionDropdown"
                  multiple
                  v-model="draft.model"
                  :options="models"
                  :loading="modelLoading"
                  placeholder="All Models"
                  @update:modelValue="onModelChange"
                ></v-select>
              </div>
              <div class="zd-field">
                <label>Trim</label>
                <v-select
                  append-to-body
                  :calculate-position="positionDropdown"
                  multiple
                  v-model="draft.trim"
                  :options="trims"
                  :loading="trimLoading"
                  placeholder="All Trims"
                ></v-select>
              </div>
            </div>

            <div class="zd-grid zd-grid-3">
              <div class="zd-field">
                <label>Year</label>
                <div class="zd-range">
                  <v-select
                    append-to-body
                    :calculate-position="positionDropdown"
                    v-model="draft.year_from"
                    :options="years"
                    placeholder="Min Year"
                  ></v-select>
                  <span class="zd-range-sep">—</span>
                  <v-select
                    append-to-body
                    :calculate-position="positionDropdown"
                    v-model="draft.year_to"
                    :options="years"
                    placeholder="Max Year"
                  ></v-select>
                </div>
              </div>
              <div class="zd-field">
                <label>Vehicle Age</label>
                <div class="zd-range">
                  <v-select
                    append-to-body
                    :calculate-position="positionDropdown"
                    v-model="draft.vehicle_age_min"
                    :options="vehicleAgeOptions"
                    :reduce="(o) => o.value"
                    placeholder="Min Years"
                  ></v-select>
                  <span class="zd-range-sep">—</span>
                  <v-select
                    append-to-body
                    :calculate-position="positionDropdown"
                    v-model="draft.vehicle_age_max"
                    :options="vehicleAgeOptions"
                    :reduce="(o) => o.value"
                    placeholder="Max Years"
                  ></v-select>
                </div>
              </div>
              <div class="zd-field">
                <label>Odometer ({{ odometerUnit === "Miles" ? "miles" : "km" }})</label>
                <div class="zd-range">
                  <v-select
                    append-to-body
                    :calculate-position="positionDropdown"
                    v-model="draft.odometer_min"
                    :options="odometerOptions"
                    :reduce="(o) => o.value"
                    :placeholder="'Min ' + odometerUnit"
                  ></v-select>
                  <span class="zd-range-sep">—</span>
                  <v-select
                    append-to-body
                    :calculate-position="positionDropdown"
                    v-model="draft.odometer_max"
                    :options="odometerOptions"
                    :reduce="(o) => o.value"
                    :placeholder="'Max ' + odometerUnit"
                  ></v-select>
                </div>
              </div>
            </div>

            <div class="zd-grid zd-grid-4">
              <div class="zd-field">
                <label>Body Style</label>
                <v-select
                  append-to-body
                  :calculate-position="positionDropdown"
                  v-model="draft.body_type"
                  :options="optionsFor('body_type')"
                  placeholder="All Body Styles"
                ></v-select>
              </div>
              <div class="zd-field">
                <label>Transmission</label>
                <v-select
                  append-to-body
                  :calculate-position="positionDropdown"
                  v-model="draft.transmission"
                  :options="optionsFor('transmission')"
                  placeholder="All Transmissions"
                ></v-select>
              </div>
              <div class="zd-field">
                <label>Drivetrain</label>
                <v-select
                  append-to-body
                  :calculate-position="positionDropdown"
                  v-model="draft.drivetrain"
                  :options="optionsFor('drivetrain')"
                  placeholder="All Drivetrains"
                ></v-select>
              </div>
              <div class="zd-field">
                <label>Fuel Type</label>
                <v-select
                  append-to-body
                  :calculate-position="positionDropdown"
                  v-model="draft.fuel_type"
                  :options="optionsFor('fuel_type')"
                  placeholder="All Fuel Types"
                ></v-select>
              </div>
            </div>

            <div class="zd-grid zd-grid-3 zd-grid-line">
              <div class="zd-field">
                <label>Exterior Colour</label>
                <v-select
                  append-to-body
                  :calculate-position="positionDropdown"
                  v-model="draft.exterior_color"
                  :options="optionsFor('exterior_color')"
                  placeholder="All Colours"
                ></v-select>
              </div>
              <div class="zd-field zd-span-2">
                <label>Condition</label>
                <!-- Values from the filters API (vehicle_type), sent as zm_vehicle_type[] -->
                <div class="zd-segment">
                  <button type="button" :class="{ active: !draft.vehicle_type }" @click="draft.vehicle_type = null">All</button>
                  <button
                    v-for="c in conditionOptions"
                    :key="c"
                    type="button"
                    :class="{ active: draft.vehicle_type === c }"
                    @click="draft.vehicle_type = c"
                  >
                    {{ c }}
                  </button>
                </div>
              </div>
            </div>

            <!-- ---------- Inventory ---------- -->
            <div class="zd-grid zd-grid-3 zd-grid-line">
              <div class="zd-field">
                <label>Status</label>
                <v-select
                  append-to-body
                  :calculate-position="positionDropdown"
                  multiple
                  v-model="draft.status"
                  :options="statuses"
                  placeholder="All Statuses"
                  @update:modelValue="loadSubStatuses"
                ></v-select>
              </div>
              <!-- Substatus list follows the chosen Status (like Model follows Make) -->
              <div class="zd-field">
                <label>Substatus</label>
                <v-select
                  append-to-body
                  :calculate-position="positionDropdown"
                  multiple
                  v-model="draft.sub_status"
                  :options="subStatuses"
                  :loading="subStatusLoading"
                  placeholder="All Substatuses"
                ></v-select>
              </div>
              <div class="zd-field">
                <label>Location</label>
                <v-select
                  append-to-body
                  :calculate-position="positionDropdown"
                  multiple
                  v-model="draft.location"
                  :options="locations"
                  :taggable="locations.length === 0"
                  placeholder="All Locations"
                ></v-select>
              </div>
            </div>

            <!-- Inventory Age | Stock Date, Purchase Date -->
            <div class="zd-row zd-row-split">
              <div class="zd-field zd-cell">
                <label>Inventory Age (Days)</label>
                <div class="zd-range">
                  <input v-model.trim="draft.dis_min" type="number" min="0" class="zd-input" placeholder="Min Days" />
                  <span class="zd-range-sep">—</span>
                  <input v-model.trim="draft.dis_max" type="number" min="0" class="zd-input" placeholder="Max Days" />
                </div>
              </div>
              <div class="zd-cell zd-cell-pair">
                <div class="zd-field">
                  <label>Stock Date</label>
                  <div class="zd-range">
                    <div class="zd-date" :class="{ 'is-empty': !draft.stock_date_from }">
                      <i class="bx bx-calendar"></i>
                      <input v-model="draft.stock_date_from" type="date" class="zd-input" />
                      <span class="zd-date-placeholder">From Date</span>
                    </div>
                    <span class="zd-range-sep">—</span>
                    <div class="zd-date" :class="{ 'is-empty': !draft.stock_date_to }">
                      <i class="bx bx-calendar"></i>
                      <input v-model="draft.stock_date_to" type="date" class="zd-input" />
                      <span class="zd-date-placeholder">To Date</span>
                    </div>
                  </div>
                </div>
                <div class="zd-field">
                  <label>Purchase Date</label>
                  <div class="zd-range">
                    <div class="zd-date" :class="{ 'is-empty': !draft.purchase_date_from }">
                      <i class="bx bx-calendar"></i>
                      <input v-model="draft.purchase_date_from" type="date" class="zd-input" />
                      <span class="zd-date-placeholder">From Date</span>
                    </div>
                    <span class="zd-range-sep">—</span>
                    <div class="zd-date" :class="{ 'is-empty': !draft.purchase_date_to }">
                      <i class="bx bx-calendar"></i>
                      <input v-model="draft.purchase_date_to" type="date" class="zd-input" />
                      <span class="zd-date-placeholder">To Date</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tags | Inventory Type -->
            <div class="zd-row zd-row-split">
              <div class="zd-field zd-cell">
                <label>Tags</label>
                <div class="zd-icon-select">
                  <i class="bx bx-purchase-tag"></i>
                  <v-select
                    append-to-body
                    :calculate-position="positionDropdown"
                    multiple
                    v-model="draft.internal_tags"
                    :options="getInternalTags"
                    placeholder="Internal Tags (e.g. Wholesale, Priority)"
                  ></v-select>
                </div>
                <div class="zd-icon-select">
                  <i class="bx bx-purchase-tag"></i>
                  <v-select
                    append-to-body
                    :calculate-position="positionDropdown"
                    multiple
                    v-model="draft.vehicle_tags"
                    :options="getVehicleTags"
                    placeholder="External Tags (e.g. Certified, AWD)"
                  ></v-select>
                </div>
              </div>
              <div class="zd-field zd-cell">
                <label>Inventory Type</label>
                <div class="zd-checks zd-checks-row">
                  <label v-for="t in inventoryTypeOptions" :key="t" class="zd-check">
                    <input v-model="draft.inventory_type" type="checkbox" :value="t" />
                    <span>{{ t }}</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- ================= PRICING / READINESS / OWNERSHIP / MARKETING / LEADS =================
               Built from inventoryFilterGroups.js; every option list comes from the filters API -->
          <div
            v-for="tab in extraTabs"
            :key="tab.key"
            class="zd-pane zd-pane-rows"
            :class="{ 'is-hidden': activeTab !== tab.key }"
          >
            <!-- Search inside the tab (Readiness, Ownership): shows only the sections / options that match -->
            <div v-if="tab.search" class="zd-tab-search">
              <i class="bx bx-search"></i>
              <input v-model="search[tab.key]" type="text" class="zd-input" :placeholder="tab.search" />
            </div>

            <p v-if="tab.search && search[tab.key] && !rowsOf(tab.key).length" class="zd-empty zd-no-match">
              No filters match "{{ search[tab.key] }}"
            </p>

            <!-- Rows of two (or three) columns, a line between the columns and between the rows -->
            <div
              v-for="row in rowsOf(tab.key)"
              :key="row.row"
              class="zd-row"
              :class="{ 'zd-row-narrow': row.narrow, 'zd-row-3': row.cols === 3 }"
            >
              <div
                v-for="group in row.groups"
                :key="group.key"
                class="zd-field zd-cell"
                :class="{ 'zd-wide': group.wide }"
              >
                <label>
                  {{ group.label }}
                  <i v-if="group.info" class="bx bx-info-circle zd-info" :title="group.info"></i>
                </label>

                <!-- Min / Max amount with "$" -->
                <div v-if="group.type === 'money' || group.type === 'number'" class="zd-range">
                  <div :class="{ 'zd-money': group.prefix }">
                    <span v-if="group.prefix">{{ group.prefix }}</span>
                    <input
                      v-model.trim="draft[group.key + '_min']"
                      type="number"
                      min="0"
                      class="zd-input"
                      :placeholder="group.minPlaceholder || 'Min Price'"
                    />
                  </div>
                  <span class="zd-range-sep">—</span>
                  <div :class="{ 'zd-money': group.prefix }">
                    <span v-if="group.prefix">{{ group.prefix }}</span>
                    <input
                      v-model.trim="draft[group.key + '_max']"
                      type="number"
                      min="0"
                      class="zd-input"
                      :placeholder="group.maxPlaceholder || 'Max Price'"
                    />
                  </div>
                </div>

                <!-- Price presets: fill the Min / Max of the target group -->
                <div v-else-if="group.type === 'price-presets'" class="zd-presets zd-presets-row">
                  <button
                    v-for="o in optionsOf(group)"
                    :key="o.value"
                    type="button"
                    :class="{ active: isPreset(group, o.value) }"
                    @click="setPreset(group, o.value)"
                  >
                    {{ o.label }}
                  </button>
                </div>

                <!-- Min / Max -->
                <div v-else-if="group.type === 'range'" class="zd-range">
                  <v-select
                    append-to-body
                    :calculate-position="positionDropdown"
                    taggable
                    v-model="draft[group.key + '_min']"
                    :options="optionsOf(group)"
                    :reduce="(o) => String(o.value)"
                    :create-option="(text) => numberOption(group, text)"
                    :placeholder="group.minPlaceholder || 'Min'"
                  ></v-select>
                  <span class="zd-range-sep">—</span>
                  <v-select
                    append-to-body
                    :calculate-position="positionDropdown"
                    taggable
                    v-model="draft[group.key + '_max']"
                    :options="optionsOf(group)"
                    :reduce="(o) => String(o.value)"
                    :create-option="(text) => numberOption(group, text)"
                    :placeholder="group.maxPlaceholder || 'Max'"
                  ></v-select>
                </div>

                <!-- From / To dates -->
                <!-- Date boxes with a calendar icon; "From Date" / "To Date" shows while empty, a click anywhere opens the calendar -->
                <div v-else-if="group.type === 'date'" class="zd-range">
                  <div class="zd-date" :class="{ 'is-empty': !draft[group.key + '_from'] }">
                    <i class="bx bx-calendar"></i>
                    <input v-model="draft[group.key + '_from']" type="date" class="zd-input" />
                    <span class="zd-date-placeholder">From Date</span>
                  </div>
                  <span class="zd-range-sep">—</span>
                  <div class="zd-date" :class="{ 'is-empty': !draft[group.key + '_to'] }">
                    <i class="bx bx-calendar"></i>
                    <input v-model="draft[group.key + '_to']" type="date" class="zd-input" />
                    <span class="zd-date-placeholder">To Date</span>
                  </div>
                </div>

                <!-- Checkboxes -->
                <div
                  v-else-if="group.type === 'checks'"
                  class="zd-checks"
                  :class="{ 'zd-checks-col': group.column, 'zd-checks-grid': group.grid, 'zd-checks-row': group.inline }"
                >
                  <label v-for="o in visibleOptions(group)" :key="o.value" class="zd-check">
                    <input type="checkbox" :value="o.value" v-model="draft[group.key]" />
                    <span>{{ o.label }}</span>
                  </label>
                  <!-- Options of a merged group (e.g. Syndication Errors Only) at the end -->
                  <template v-if="group.merge">
                    <label v-for="o in optionsOf(groupByKey(group.merge))" :key="group.merge + o.value" class="zd-check">
                      <input type="checkbox" :value="o.value" v-model="draft[group.merge]" />
                      <span>{{ o.label }}</span>
                    </label>
                  </template>
                  <span v-if="!visibleOptions(group).length && !group.merge" class="zd-empty">No options yet</span>
                </div>

                <!-- Checkboxes where only one can be ticked -->
                <div v-else-if="group.type === 'single-checks'" class="zd-checks zd-checks-inline">
                  <label v-for="o in optionsOf(group)" :key="o.value" class="zd-check">
                    <input
                      type="checkbox"
                      :checked="draft[group.key] === o.value"
                      @change="draft[group.key] = draft[group.key] === o.value ? '' : o.value"
                    />
                    <span>{{ o.label }}</span>
                  </label>
                </div>

                <!-- Radio buttons: allLabel first -->
                <div v-else-if="group.type === 'radio'" class="zd-radios">
                  <label class="zd-radio">
                    <input type="radio" :name="group.key" value="" v-model="draft[group.key]" />
                    <span>{{ group.allLabel || "All" }}</span>
                  </label>
                  <label v-for="o in visibleOptions(group)" :key="o.value" class="zd-radio">
                    <input type="radio" :name="group.key" :value="o.value" v-model="draft[group.key]" />
                    <span>{{ o.label }}</span>
                  </label>
                </div>

                <!-- Boxes with an icon -->
                <div v-else-if="group.type === 'tiles'" class="zd-tiles">
                  <button
                    v-for="o in visibleOptions(group)"
                    :key="o.value"
                    type="button"
                    class="zd-tile"
                    :class="{ active: draft[group.key].includes(o.value) }"
                    @click="toggleInList(group.key, o.value)"
                  >
                    <span v-if="tileIcon(group, o.value) === 'carfax'" class="zd-carfax">CARFAX</span>
                    <i v-else class="bx" :class="tileIcon(group, o.value)"></i>
                    <span>{{ o.label }}</span>
                  </button>
                </div>

                <!-- One choice: All first -->
                <div v-else-if="group.type === 'segment'" class="zd-segment">
                  <button type="button" :class="{ active: draft[group.key] === '' }" @click="draft[group.key] = ''">All</button>
                  <button
                    v-for="o in optionsOf(group)"
                    :key="o.value"
                    type="button"
                    :class="{ active: draft[group.key] === o.value }"
                    @click="draft[group.key] = o.value"
                  >
                    {{ o.label }}
                  </button>
                </div>

                <!-- One choice: Any first -->
                <div v-else-if="group.type === 'presets'" class="zd-presets zd-presets-row">
                  <button type="button" :class="{ active: draft[group.key] === '' }" @click="draft[group.key] = ''">Any</button>
                  <button
                    v-for="o in optionsOf(group)"
                    :key="o.value"
                    type="button"
                    :class="{ active: draft[group.key] === o.value }"
                    @click="draft[group.key] = o.value"
                  >
                    {{ o.label }}
                  </button>
                </div>

                <!-- Dropdown (one, or more than one) -->
                <v-select
                  v-else
                  append-to-body
                  :calculate-position="positionDropdown"
                  :multiple="group.type === 'multi'"
                  :taggable="group.type === 'multi' && !optionsOf(group).length"
                  :create-option="(text) => ({ label: text, value: text })"
                  v-model="draft[group.key]"
                  :options="optionsOf(group)"
                  :reduce="(o) => o.value"
                  :placeholder="group.placeholder || 'Any'"
                ></v-select>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="zd-filter-footer" :class="{ 'is-naming': nameMode !== 'normal' }">
          <span class="zd-selected-count">
            <template v-if="nameMode === 'edit'">Editing: {{ editingName }} · </template>
            <template v-else-if="nameMode === 'save'">Saving new filter · </template>
            {{ selectedCount }} {{ selectedCount === 1 ? "filter" : "filters" }} selected
          </span>

          <!-- Save / Edit mode -->
          <!-- No Reset All while saving / editing: only Cancel (leave save mode) and Save -->
          <div v-if="nameMode !== 'normal'" class="zd-footer-actions">
            <button type="button" class="zd-btn zd-btn-outline" @click="cancelNameMode">Cancel</button>
            <button type="button" class="zd-btn zd-btn-primary" :disabled="nameSaving" @click="confirmName">
              {{ nameMode === "edit" ? "Update Filter" : "Save" }}
            </button>
          </div>

          <!-- Normal mode -->
          <div v-else class="zd-footer-actions">
            <!-- Disabled when no filter is selected (nothing to reset) -->
            <button
              type="button"
              class="zd-link-btn"
              :disabled="!selectedCount"
              :title="selectedCount ? 'Clear all selected filters' : 'No filters to reset'"
              @click="resetDraft"
            >
              Reset All
            </button>
            <!-- Save Filter: name field opens above the tabs (Saved Filters list in the header).
                 Save as New View / Edit Current View stay in the listing toolbar's Save View menu. -->
            <span :title="selectedCount ? 'Save the chosen filters with a name' : 'Select at least one filter to save'">
              <button
                type="button"
                class="zd-btn zd-btn-outline zd-btn-save-filter"
                :disabled="!selectedCount"
                @click="startSave"
              >
                <i class="bx bx-bookmark"></i> Save Filter
              </button>
            </span>
            <!-- No Cancel here: the header close (X) closes the popup -->
            <button type="button" class="zd-btn zd-btn-primary" data-dismiss="modal" @click="apply">Apply Filters</button>
          </div>
        </div>
      </div>
    </div>
    <!-- Common confirm popup (delete saved filter) -->
    <confirm-dialog ref="confirmDialog"></confirm-dialog>
  </div>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import vSelect from "vue-select";
import ConfirmDialog from "../Common/ConfirmDialog.vue";
import { EXTRA_GROUPS, groupKeys, emptyGroupValues, groupOptions, rangeLabel, tabRows, presetRange } from "./inventoryFilterGroups";

// Every value the popup edits. Range filters are sent as <key>_min / <key>_max (or _from / _to).
const EMPTY_DRAFT = () => ({
  make: [],
  model: [],
  trim: [],
  year_from: null,
  year_to: null,
  vehicle_age_min: null,
  vehicle_age_max: null,
  odometer_min: "",
  odometer_max: "",
  body_type: null,
  transmission: null,
  drivetrain: null,
  fuel_type: null,
  exterior_color: null,
  vehicle_type: null,
  status: [],
  sub_status: [],
  location: [],
  dis_min: "",
  dis_max: "",
  stock_date_from: "",
  stock_date_to: "",
  purchase_date_from: "",
  purchase_date_to: "",
  internal_tags: [],
  vehicle_tags: [],
  inventory_type: [],
  // Pricing / Readiness / Ownership / Marketing / Leads (inventoryFilterGroups.js)
  ...emptyGroupValues(),
});

// Store keys filled straight from the draft (same name)
const PLAIN_KEYS = [
  "make", "model", "trim", "vehicle_age_min", "vehicle_age_max", "odometer_min", "odometer_max",
  "body_type", "transmission", "drivetrain", "fuel_type", "exterior_color", "vehicle_type",
  "status", "sub_status", "location", "dis_min", "dis_max",
  "stock_date_from", "stock_date_to", "purchase_date_from", "purchase_date_to",
  "internal_tags", "vehicle_tags", "inventory_type",
  ...EXTRA_GROUPS.flatMap(groupKeys),
];

// Inventory tab filters: label + the draft keys of one filter (a min/max or from/to pair counts as one)
const BASE_FILTERS = [
  { label: "Make", keys: ["make"] },
  { label: "Model", keys: ["model"] },
  { label: "Trim", keys: ["trim"] },
  { label: "Year", keys: ["year_from", "year_to"] },
  { label: "Vehicle Age", keys: ["vehicle_age_min", "vehicle_age_max"], unit: " years" },
  { label: "Odometer", keys: ["odometer_min", "odometer_max"], number: true },
  { label: "Body Style", keys: ["body_type"] },
  { label: "Transmission", keys: ["transmission"] },
  { label: "Drivetrain", keys: ["drivetrain"] },
  { label: "Fuel Type", keys: ["fuel_type"] },
  { label: "Exterior Colour", keys: ["exterior_color"] },
  { label: "Condition", keys: ["vehicle_type"] },
  { label: "Status", keys: ["status"] },
  { label: "Substatus", keys: ["sub_status"] },
  { label: "Location", keys: ["location"] },
  { label: "Inventory Age", keys: ["dis_min", "dis_max"], unit: " days" },
  { label: "Stock Date", keys: ["stock_date_from", "stock_date_to"] },
  { label: "Purchase Date", keys: ["purchase_date_from", "purchase_date_to"] },
  { label: "Internal Tags", keys: ["internal_tags"] },
  { label: "External Tags", keys: ["vehicle_tags"] },
  { label: "Inventory Type", keys: ["inventory_type"] },
];

const hasValue = (v) => (Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined && v !== "");

// Only the filled values of a draft (what a saved filter stores)
function compactDraft(draft) {
  const out = {};
  Object.keys(draft).forEach((key) => {
    const v = draft[key];
    if (hasValue(v)) out[key] = Array.isArray(v) ? [...v] : v;
  });
  return out;
}

// Same filters? (order of keys / number vs text does not matter)
function sameFilters(a, b) {
  const norm = (obj) =>
    JSON.stringify(
      Object.keys(obj || {})
        .sort()
        .map((key) => [key, Array.isArray(obj[key]) ? obj[key].map(String).sort() : String(obj[key])])
    );
  return norm(a) === norm(b);
}

export default {
  name: "InventoryFilterModal",
  components: { "v-select": vSelect, ConfirmDialog },
  emits: ["apply"],
  data() {
    return {
      activeTab: "inventory",
      draft: EMPTY_DRAFT(),
      // Text typed in a tab search box
      search: { readiness: "", ownership: "" },
      tabs: [
        { key: "inventory", label: "Inventory", icon: "bx-layer" },
        { key: "pricing", label: "Pricing", icon: "bx-purchase-tag" },
        { key: "readiness", label: "Readiness", icon: "bx-check-circle" },
        { key: "ownership", label: "Ownership", icon: "bx-file" },
        { key: "marketing", label: "Marketing", icon: "bx-broadcast" },
        { key: "leads", label: "Leads", icon: "bx-group" },
      ],
      extraTabs: [
        { key: "pricing" },
        { key: "readiness", search: "Search readiness filters..." },
        { key: "ownership", search: "Search ownership filters..." },
        { key: "marketing" },
        { key: "leads" },
      ],
      // Model / Trim / Substatus lists for the chosen Make / Model / Status; null = use the full list
      modelList: null,
      trimList: null,
      subStatusList: null,
      modelLoading: false,
      trimLoading: false,
      subStatusLoading: false,
      modelRequestId: 0,
      trimRequestId: 0,
      subStatusRequestId: 0,
      // Saved filters UI state (the list itself is in the inventoryView store)
      savedOpen: false,
      savedSearch: "",
      appliedSavedId: null,
      // "normal" | "save" (new saved filter) | "edit" (a saved filter opened in the popup)
      nameMode: "normal",
      editingId: null,
      nameValue: "",
      nameError: "",
      nameSaving: false,
      draftBeforeEdit: null,
    };
  },
  mounted() {
    this.loadSavedFilters();
    document.addEventListener("mousedown", this.onDocumentMouseDown);
  },
  beforeUnmount() {
    document.removeEventListener("mousedown", this.onDocumentMouseDown);
  },
  watch: {
    // A new tab starts at the top
    activeTab() {
      if (this.$refs.body) this.$refs.body.scrollTop = 0;
    },
  },
  computed: {
    // Store module is namespaced: same getters InventoryList reads
    ...mapGetters("inventoryView", [
      "getFilters",
      "getAvailableFilters",
      "getStatuses",
      "getSubStatues",
      "getVehicleTags",
      "getInternalTags",
      "getViewId",
      "getActiveSyndicationList",
      "getSavedFilters",
    ]),
    // Saved filters live in the inventoryView store (in memory until the backend API is ready)
    savedFilters() {
      return this.getSavedFilters || [];
    },
    makes() {
      return this.optionsFor("make");
    },
    models() {
      return this.modelList || this.optionsFor("model");
    },
    trims() {
      return this.trimList || this.optionsFor("trim");
    },
    years() {
      return this.optionsFor("year");
    },
    // ---- Lists from the filters API. Until the backend sends a key, the current list is used. ----

    // Condition: filters API "vehicle_type" (e.g. Used, New)
    conditionOptions() {
      const values = this.optionsFor("vehicle_type");
      return values.length ? values : ["Used", "New"];
    },
    // Status: filters API "status"
    statuses() {
      const values = this.optionsFor("status");
      return values.length ? values : this.getStatuses;
    },
    // Substatus: filters API "sub_status", narrowed by the chosen Status
    subStatuses() {
      if (this.subStatusList && this.subStatusList.length) return this.subStatusList;
      const values = this.optionsFor("sub_status");
      return values.length ? values : this.getSubStatues;
    },
    // Location: filters API "location" (the locations used on vehicles); if it is empty the user can type one
    locations() {
      return this.optionsFor("location");
    },
    // Inventory type: filters API "inventory_type"
    inventoryTypeOptions() {
      const values = this.optionsFor("inventory_type");
      return values.length ? values : ["In Stock", "Incoming", "Reserved", "Sold"];
    },
    // Odometer: steps up to the highest odometer in the filters API "odometer"
    odometerOptions() {
      const steps = [0, 10000, 25000, 50000, 75000, 100000, 150000, 200000, 250000, 300000];
      const values = this.optionsFor("odometer").map(Number).filter((n) => !isNaN(n));
      let list = steps;
      if (values.length) {
        const max = Math.max(...values);
        const top = Math.ceil(max / 10000) * 10000;
        list = steps.filter((s) => s < top);
        list.push(top);
      }
      return list.map((km) => ({ label: km.toLocaleString() + " " + this.odometerUnit, value: String(km) }));
    },
    odometerUnit() {
      const units = this.optionsFor("km_miles");
      return units.length === 1 && /mile/i.test(units[0]) ? "Miles" : "KM";
    },
    // Vehicle age: filters API "vehicle_age" (years)
    vehicleAgeOptions() {
      const values = this.optionsFor("vehicle_age").map(Number).filter((n) => !isNaN(n));
      const list = values.length ? [...new Set(values)].sort((a, b) => a - b) : Array.from({ length: 21 }, (_, i) => i);
      return list.map((n) => ({ label: n === 1 ? "1 year" : `${n} years`, value: String(n) }));
    },
    // "N filters selected" in the footer (a min/max or from/to pair counts as one)
    selectedCount() {
      return this.countFilters(this.draft);
    },
    // Filters chosen per tab: { inventory: 3, pricing: 1, ... } (they add up to selectedCount)
    tabCounts() {
      const counts = { inventory: this.countGroups(BASE_FILTERS.map((f) => f.keys), this.draft) };
      this.extraTabs.forEach((tab) => {
        const groups = EXTRA_GROUPS.filter((g) => g.tab === tab.key).map(groupKeys);
        counts[tab.key] = this.countGroups(groups, this.draft);
      });
      return counts;
    },
    // Saved filter whose values are applied to the list right now (shown on the header button)
    appliedSaved() {
      return this.savedFilters.find((item) => item.id === this.appliedSavedId) || null;
    },
    filteredSavedFilters() {
      const q = this.savedSearch.trim().toLowerCase();
      if (!q) return this.savedFilters;
      return this.savedFilters.filter((item) => String(item.name).toLowerCase().includes(q));
    },
    // Name of the saved filter open in edit mode (footer text)
    editingName() {
      const item = this.savedFilters.find((x) => x.id === this.editingId);
      return item ? item.name : "";
    },
  },
  methods: {
    // Values for a dropdown, from /api/website/inventory/filters ({ name, count } rows)
    optionsFor(key) {
      const list = this.getAvailableFilters && this.getAvailableFilters[key];
      if (!Array.isArray(list)) return [];
      return list
        .map((x) => x && x.name)
        .filter((name) => name !== null && name !== undefined && String(name).trim() !== "")
        .map((name) => String(name));
    },
    // Called before the popup opens: start from the filters applied to the list
    syncFromStore() {
      const f = this.getFilters || {};
      const draft = EMPTY_DRAFT();
      PLAIN_KEYS.forEach((key) => {
        const v = f[key];
        if (v === undefined || v === null || v === "") return;
        if (Array.isArray(draft[key])) {
          draft[key] = Array.isArray(v) ? [...v] : [v];
        } else {
          draft[key] = Array.isArray(v) ? v[0] : v;
        }
      });
      // Year is stored as one year or a list of years
      const year = f.year;
      if (Array.isArray(year) && year.length) {
        const sorted = year.map(Number).sort((a, b) => a - b);
        draft.year_from = String(sorted[0]);
        draft.year_to = String(sorted[sorted.length - 1]);
      } else if (year) {
        draft.year_from = String(year);
        draft.year_to = String(year);
      }
      this.draft = draft;
      this.search = { readiness: "", ownership: "" };
      this.closeSavedMenu();
      this.resetNameMode();
      // Model / Trim / Substatus lists for the Make / Model / Status already applied
      this.loadModels();
      this.loadSubStatuses();
      // Saved filter that matches the filters on the list (if any) is shown as applied
      this.loadSavedFilters().then(() => this.matchAppliedSaved());
    },
    resetDraft() {
      this.draft = EMPTY_DRAFT();
      this.search = { readiness: "", ownership: "" };
      this.modelList = null;
      this.trimList = null;
      this.subStatusList = null;
    },
    // Same filters API, narrowed by the chosen values: ?zm_make[]=Toyota&zm_model[]=Camry
    fetchFilterLists(params) {
      const query = Object.keys(params)
        .map((key) => params[key].map((v) => `zm_${key}[]=${encodeURIComponent(v)}`).join("&"))
        .filter(Boolean)
        .join("&");
      return axios({
        method: "get",
        headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
        url: `${window.location.origin}/api/website/inventory/filters?${query}`,
      }).then(({ data }) => data || {});
    },
    namesFrom(list) {
      if (!Array.isArray(list)) return [];
      return list
        .map((x) => x && x.name)
        .filter((name) => name !== null && name !== undefined && String(name).trim() !== "")
        .map((name) => String(name));
    },
    onMakeChange() {
      this.loadModels();
    },
    onModelChange() {
      this.loadTrims();
    },
    // Models of the chosen Make(s); a chosen Model that is not in the new list is removed
    loadModels() {
      const makes = this.draft.make || [];
      const id = ++this.modelRequestId;
      if (!makes.length) {
        this.modelList = null;
        this.modelLoading = false;
        this.loadTrims();
        return;
      }
      this.modelLoading = true;
      this.fetchFilterLists({ make: makes })
        .then((data) => {
          if (id !== this.modelRequestId) return;
          this.modelList = this.namesFrom(data.model);
          this.draft.model = (this.draft.model || []).filter((m) => this.modelList.includes(m));
        })
        .catch(() => {
          if (id === this.modelRequestId) this.modelList = null;
        })
        .finally(() => {
          if (id === this.modelRequestId) {
            this.modelLoading = false;
            this.loadTrims();
          }
        });
    },
    // Trims of the chosen Make(s) / Model(s); a chosen Trim that is not in the new list is removed
    loadTrims() {
      const makes = this.draft.make || [];
      const models = this.draft.model || [];
      const id = ++this.trimRequestId;
      if (!makes.length && !models.length) {
        this.trimList = null;
        this.trimLoading = false;
        return;
      }
      this.trimLoading = true;
      const params = {};
      if (makes.length) params.make = makes;
      if (models.length) params.model = models;
      this.fetchFilterLists(params)
        .then((data) => {
          if (id !== this.trimRequestId) return;
          this.trimList = this.namesFrom(data.trim);
          this.draft.trim = (this.draft.trim || []).filter((t) => this.trimList.includes(t));
        })
        .catch(() => {
          if (id === this.trimRequestId) this.trimList = null;
        })
        .finally(() => {
          if (id === this.trimRequestId) this.trimLoading = false;
        });
    },
    // Substatuses of the chosen Status(es): filters?zm_status[]=Instock -> "sub_status".
    // Until the backend sends "sub_status", the full list stays.
    loadSubStatuses() {
      const statuses = this.draft.status || [];
      const id = ++this.subStatusRequestId;
      if (!statuses.length) {
        this.subStatusList = null;
        this.subStatusLoading = false;
        return;
      }
      this.subStatusLoading = true;
      this.fetchFilterLists({ status: statuses })
        .then((data) => {
          if (id !== this.subStatusRequestId) return;
          if (!Array.isArray(data.sub_status)) {
            this.subStatusList = null;
            return;
          }
          this.subStatusList = this.namesFrom(data.sub_status);
          this.draft.sub_status = (this.draft.sub_status || []).filter((s) => this.subStatusList.includes(s));
        })
        .catch(() => {
          if (id === this.subStatusRequestId) this.subStatusList = null;
        })
        .finally(() => {
          if (id === this.subStatusRequestId) this.subStatusLoading = false;
        });
    },
    // Rows of a tab; with a search, only the groups that match (a row of three keeps three columns only when all show)
    rowsOf(tab) {
      return tabRows(tab)
        .map((row) => {
          const groups = row.groups.filter((g) => this.groupVisible(g));
          return { ...row, groups, cols: groups.length };
        })
        .filter((row) => row.groups.length);
    },
    searchText(tab) {
      return String((this.search && this.search[tab]) || "").trim().toLowerCase();
    },
    // Group heading matches: all options; otherwise only the options that match
    visibleOptions(group) {
      const list = this.optionsOf(group);
      const q = this.searchText(group.tab);
      if (!q || group.label.toLowerCase().includes(q)) return list;
      return list.filter((o) => o.label.toLowerCase().includes(q));
    },
    groupVisible(group) {
      const q = this.searchText(group.tab);
      if (!q || group.label.toLowerCase().includes(q)) return true;
      const withOptions = ["checks", "tiles", "radio", "single-checks", "chips"];
      return withOptions.includes(group.type) && this.visibleOptions(group).length > 0;
    },
    groupByKey(key) {
      return EXTRA_GROUPS.find((g) => g.key === key);
    },
    tileIcon(group, value) {
      return (group.icons && group.icons[value]) || "bx-check-square";
    },
    isPreset(group, value) {
      const { min, max } = presetRange(value);
      const d = this.draft;
      return String(d[group.target + "_min"] || "") === min && String(d[group.target + "_max"] || "") === max;
    },
    // Click a preset to fill Min / Max; click it again to clear
    setPreset(group, value) {
      const { min, max } = this.isPreset(group, value) ? { min: "", max: "" } : presetRange(value);
      this.draft[group.target + "_min"] = min;
      this.draft[group.target + "_max"] = max;
    },
    // Options of a group: filters API key, else the fallback until the backend sends it
    optionsOf(group) {
      return groupOptions(group, this.getAvailableFilters, this.getActiveSyndicationList);
    },
    toggleInList(key, value) {
      const list = this.draft[key] || [];
      this.draft[key] = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
    },
    // Typed amount in a Min / Max box ("$15,000" -> 15000)
    numberOption(group, text) {
      const n = Number(String(text).replace(/[^0-9.]/g, ""));
      const value = isNaN(n) ? "" : String(n);
      return { label: value === "" ? "" : rangeLabel(group, value), value };
    },
    // Year range -> the list of years in between (the API filters by zm_year[])
    yearValue() {
      const from = this.draft.year_from ? Number(this.draft.year_from) : null;
      const to = this.draft.year_to ? Number(this.draft.year_to) : null;
      if (from === null && to === null) return "";
      const low = from !== null ? from : -Infinity;
      const high = to !== null ? to : Infinity;
      const min = Math.min(low, high);
      const max = Math.max(low, high);
      const years = this.years.filter((y) => Number(y) >= min && Number(y) <= max).sort((a, b) => Number(a) - Number(b));
      if (years.length === 1) return years[0];
      return years.length > 1 ? years : "";
    },
    apply() {
      const values = { year: this.yearValue() };
      PLAIN_KEYS.forEach((key) => {
        const v = this.draft[key];
        if (Array.isArray(v)) values[key] = v.length ? [...v] : "";
        else values[key] = v === null || v === undefined ? "" : String(v);
      });
      this.$emit("apply", values);
      this.matchAppliedSaved();
    },

    // ---------------- Saved filters ----------------
    // Number of filters in a set of values (a min/max or from/to pair counts as one)
    countFilters(values) {
      const groups = [...BASE_FILTERS.map((f) => f.keys), ...EXTRA_GROUPS.map(groupKeys)];
      return this.countGroups(groups, values);
    },
    // How many of these filters (each a list of draft keys) have a value
    countGroups(groups, values) {
      return groups.filter((keys) => keys.length && keys.some((k) => hasValue(values[k]))).length;
    },
    ...mapActions("inventoryView", ["fetchSavedFilters", "createSavedFilter", "updateSavedFilter", "deleteSavedFilter"]),
    loadSavedFilters() {
      return this.fetchSavedFilters()
        .catch((err) => {
          console.error("Load saved filters error:", err);
        });
    },
    // Highlights the saved filter that has exactly the values of the popup
    matchAppliedSaved() {
      const current = compactDraft(this.draft);
      const match = Object.keys(current).length
        ? this.savedFilters.find((item) => sameFilters(item.filters, current))
        : null;
      this.appliedSavedId = match ? match.id : null;
    },
    toggleSavedMenu() {
      if (this.savedOpen) this.closeSavedMenu();
      else {
        this.savedOpen = true;
        this.savedSearch = "";
      }
    },
    closeSavedMenu() {
      this.savedOpen = false;
      this.savedSearch = "";
    },
    onDocumentMouseDown(e) {
      if (this.savedOpen && this.$refs.savedMenu && !this.$refs.savedMenu.contains(e.target)) {
        this.closeSavedMenu();
      }
    },
    isNameTaken(name, exceptId = null) {
      const lower = name.trim().toLowerCase();
      return this.savedFilters.some((item) => item.id !== exceptId && String(item.name).trim().toLowerCase() === lower);
    },
    savedCountLabel(item) {
      const n = this.countFilters(item.filters || {});
      return n + (n === 1 ? " filter" : " filters");
    },
    savedDateLabel(iso) {
      const date = new Date(iso);
      if (isNaN(date.getTime())) return "—";
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    },
    // Fills every tab with the saved values and applies them to the list
    applySavedFilter(item) {
      this.draft = { ...EMPTY_DRAFT(), ...JSON.parse(JSON.stringify(item.filters || {})) };
      this.loadModels();
      this.loadSubStatuses();
      this.apply();
      this.appliedSavedId = item.id;
      this.closeSavedMenu();
      if (window.$) window.$("#filters").modal("hide");
      this.toast("Filter applied");
    },
    // ---- Save / Edit mode: name field above the tabs, filters stay editable ----
    startSave() {
      if (!this.selectedCount) return;
      this.closeSavedMenu();
      this.nameMode = "save";
      this.editingId = null;
      this.nameValue = "";
      this.nameError = "";
      this.focusNameInput();
    },
    // Opens a saved filter in the popup: its name above the tabs and its values in every tab
    startEdit(item) {
      this.closeSavedMenu();
      this.draftBeforeEdit = JSON.parse(JSON.stringify(this.draft));
      this.draft = { ...EMPTY_DRAFT(), ...JSON.parse(JSON.stringify(item.filters || {})) };
      this.loadModels();
      this.loadSubStatuses();
      this.nameMode = "edit";
      this.editingId = item.id;
      this.nameValue = item.name;
      this.nameError = "";
      this.focusNameInput();
    },
    focusNameInput() {
      this.$nextTick(() => {
        const input = this.$refs.nameInput;
        if (input) {
          input.focus();
          input.select();
        }
      });
    },
    // Cancel: leaves save / edit mode. Edit goes back to the filters the popup had before.
    cancelNameMode() {
      if (this.nameMode === "edit" && this.draftBeforeEdit) {
        this.draft = { ...EMPTY_DRAFT(), ...this.draftBeforeEdit };
        this.loadModels();
        this.loadSubStatuses();
      }
      this.resetNameMode();
    },
    resetNameMode() {
      this.nameMode = "normal";
      this.editingId = null;
      this.nameValue = "";
      this.nameError = "";
      this.nameSaving = false;
      this.draftBeforeEdit = null;
    },
    // Save (new) or Update Filter (edit)
    confirmName() {
      const name = this.nameValue.trim();
      if (!name) {
        this.nameError = "Please enter a name";
        this.focusNameInput();
        return;
      }
      if (this.isNameTaken(name, this.editingId)) {
        this.nameError = "A filter with this name already exists";
        this.focusNameInput();
        return;
      }
      if (!this.selectedCount) {
        this.nameError = "Select at least one filter to save";
        return;
      }
      const filters = compactDraft(this.draft);
      this.nameSaving = true;
      const isEdit = this.nameMode === "edit";
      const request = isEdit
        ? this.updateSavedFilter({ id: this.editingId, changes: { name, filters } })
        : this.createSavedFilter({ name, filters });
      request
        .then(() => {
          this.resetNameMode();
          this.toast(isEdit ? "Filter updated" : "Filter saved");
        })
        .catch((err) => {
          console.error("Save filter error:", err);
          this.nameSaving = false;
          this.nameError = "Could not save the filter. Please try again.";
        });
    },
    deleteSaved(item) {
      this.$refs.confirmDialog
        .open({
          title: "Are you sure?",
          message: `Do you really want to delete the saved filter "${item.name}"? This action cannot be undone.`,
          confirmText: "Delete",
          cancelText: "Cancel",
        })
        .then((confirmed) => {
        if (!confirmed) return;
        // Was this filter's values open in the popup / applied to the list?
        const wasApplied = this.appliedSavedId === item.id;
        const isOpen = wasApplied || sameFilters(item.filters, compactDraft(this.draft));
        this.deleteSavedFilter(item.id)
          .then(() => {
            if (wasApplied) this.appliedSavedId = null;
            // Deleted filter's values go away too: every tab is reset (and the list, if it was applied)
            if (isOpen) {
              this.resetDraft();
              if (wasApplied) this.apply();
            }
            this.toast("Filter deleted");
          })
          .catch((err) => {
            console.error("Delete filter error:", err);
          });
      });
    },
    toast(title) {
      if (!this.$swal) return;
      this.$swal({ showConfirmButton: false, icon: "success", toast: true, timer: 2000, position: "bottom", title });
    },
    goTo(route) {
      if (window.$) window.$("#filters").modal("hide");
      this.$router.push(route);
    },
    // Dropdown lists open outside the popup so it never scrolls; they flip up when there is no room
    positionDropdown(dropdownList, component) {
      const toggle = component.$refs.toggle || component.$el;
      const rect = toggle.getBoundingClientRect();
      const maxHeight = 220;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < maxHeight + 12 && rect.top > spaceBelow;
      dropdownList.style.position = "fixed";
      dropdownList.style.left = rect.left + "px";
      dropdownList.style.width = rect.width + "px";
      dropdownList.style.maxHeight = maxHeight + "px";
      dropdownList.style.overflowY = "auto";
      dropdownList.style.zIndex = "1060";
      if (openUp) {
        dropdownList.style.top = "auto";
        dropdownList.style.bottom = window.innerHeight - rect.top + 2 + "px";
      } else {
        dropdownList.style.bottom = "auto";
        dropdownList.style.top = rect.bottom + 2 + "px";
      }
    },
  },
};
</script>

<style lang="scss" scoped>
/* Same size on every tab: fixed width, and a body height that fits the Inventory tab */
.zd-filter-dialog {
  width: 880px;
  max-width: calc(100vw - 40px);
}

.modal-content {
  border: 0;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(15, 23, 42, 0.28);
}

/* ---------- Header ---------- */
.zd-filter-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 24px;
  padding: 16px 0 12px;
  border-bottom: 1px solid #eef2f6;
}

.zd-filter-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 20.2px;
  font-weight: 700;
  color: #0f172a;

  i {
    font-size: 24.24px;
    color: #1d4ed8;
  }
}

.zd-filter-close {
  border: 0;
  background: transparent;
  font-size: 24.24px;
  line-height: 1;
  color: #334155;
  cursor: pointer;

  &:hover {
    color: #0f172a;
  }
}

/* ---------- Saved Filters (header dropdown) ---------- */
.zd-header-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.zd-saved {
  position: relative;
}

.zd-saved-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 34px;
  max-width: 300px;
  padding: 4px 10px;
  border: 1px solid #d5dbe5;
  border-radius: 8px;
  background: #ffffff;
  color: #1d4ed8;
  font-size: 13.635px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;

  > .bx {
    flex: 0 0 auto;
    font-size: 16.16px;
  }

  &:hover,
  &.is-open {
    background: #f8fafc;
    border-color: #bfcbdc;
  }

  &.is-applied {
    background: #eff6ff;
    border-color: #bfdbfe;
  }

  .zd-saved-chevron {
    color: #475569;
    transition: transform 0.15s ease;
  }

  &.is-open .zd-saved-chevron {
    transform: rotate(180deg);
  }
}

/* Long names wrap instead of being cut */
.zd-saved-btn-label {
  min-width: 0;
  white-space: normal;
  word-break: break-word;
  line-height: 1.3;
}

.zd-saved-count {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 11.615px;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
}

.zd-saved-panel {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 30;
  width: 330px;
  max-width: calc(100vw - 48px);
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.18);
  overflow: hidden;
}

.zd-saved-search {
  position: relative;
  padding: 10px 10px 6px;

  i {
    position: absolute;
    left: 20px;
    top: 50%;
    margin-top: 2px;
    transform: translateY(-50%);
    color: #64748b;
    font-size: 16.16px;
  }

  input {
    width: 100%;
    height: 34px;
    padding: 0 10px 0 32px;
    border: 1px solid #d5dbe5;
    border-radius: 8px;
    font-size: 13.635px;
    color: #1e293b;

    &:focus {
      outline: 0;
      border-color: #93c5fd;
    }
  }
}

.zd-saved-list {
  max-height: 300px;
  overflow-y: auto;
  padding: 4px 6px 6px;
}

.zd-saved-empty {
  padding: 22px 16px;
  text-align: center;
  color: #64748b;
  font-size: 13.13px;

  > i {
    font-size: 28.28px;
    color: #94a3b8;
  }

  &.is-small {
    padding: 16px;
  }
}

.zd-saved-empty-title {
  margin: 6px 0 4px;
  font-size: 14.14px;
  font-weight: 700;
  color: #0f172a;
}

.zd-saved-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 9px 8px;
  border-radius: 8px;
  cursor: pointer;

  &:hover {
    background: #f8fafc;
  }

  &.is-applied {
    background: #eff6ff;
  }

  &.is-editing {
    cursor: default;
    background: #f8fafc;
  }

  /* Actions show on hover (always on touch screens) */
  &:hover .zd-saved-actions,
  &.is-applied .zd-saved-actions {
    opacity: 1;
  }
}

.zd-saved-row-icon {
  flex: 0 0 auto;
  margin-top: 2px;
  font-size: 16.16px;
  color: #94a3b8;

  &.bx-check {
    color: #1d4ed8;
    font-weight: 700;
  }
}

.zd-saved-info {
  flex: 1 1 auto;
  min-width: 0;
}

.zd-saved-name {
  font-size: 13.635px;
  font-weight: 700;
  color: #0f172a;
  white-space: normal;
  word-break: break-word;
  line-height: 1.35;
}

.zd-saved-meta {
  margin-top: 2px;
  font-size: 12.12px;
  color: #64748b;
}

.zd-saved-actions {
  flex: 0 0 auto;
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.12s ease;
}

@media (hover: none) {
  .zd-saved-actions {
    opacity: 1;
  }
}

.zd-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #475569;
  font-size: 16.16px;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: #e2e8f0;
    color: #0f172a;
  }

  &:disabled {
    color: #cbd5e1;
    cursor: not-allowed;
  }

  &.is-danger:hover:not(:disabled) {
    background: #fee2e2;
    color: #dc2626;
  }

  &.is-ok {
    color: #1d4ed8;
  }
}

/* ---------- Tabs: icon above the label, thin line between tabs ---------- */
.zd-filter-tabs {
  display: flex;
  margin: 8px 24px 0;
  border-bottom: 1px solid #e2e8f0;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

/* Tab name + count badge on one line */
.zd-tab-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.zd-tab-count {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 11.11px;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
}

.zd-filter-tab.active .zd-tab-count {
  background: #1d4ed8;
  color: #ffffff;
}

.zd-filter-tab {
  position: relative;
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  min-width: 96px;
  padding: 8px 12px 7px;
  border: 0;
  border-bottom: 3px solid transparent;
  border-radius: 10px 10px 0 0;
  background: transparent;
  color: #1e293b;
  font-size: 14.14px;
  font-weight: 600;
  cursor: pointer;

  i {
    font-size: 20.2px;
  }

  &:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 10px;
    right: 0;
    bottom: 10px;
    width: 1px;
    background: #e2e8f0;
  }

  &:hover {
    color: #1d4ed8;
  }

  /* No dark focus box after a click; keyboard focus still shows a light ring */
  &:focus {
    outline: 0;
    box-shadow: none;
  }

  &:focus-visible {
    outline: 2px solid #93c5fd;
    outline-offset: -2px;
  }

  &.active {
    color: #1d4ed8;
    background: #eaf2ff;
    border-bottom-color: #1d4ed8;

    &::after {
      display: none;
    }
  }
}

/* ---------- Body ---------- */
.zd-filter-body {
  padding: 16px 24px 10px;
  /* Fixed height on every tab; longer content scrolls inside */
  height: min(480px, calc(100vh - 260px));
  overflow-y: auto;
}

/* Save / Edit mode: the name bar takes ~60px, the body gives it back so the popup keeps its size */
.modal-content.is-naming .zd-filter-body {
  height: min(420px, calc(100vh - 320px));
}

/* ---------- Name bar (Save / Edit mode), above the tabs ---------- */
.zd-name-bar {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin: 10px 24px 0;
  padding: 10px 14px;
  border: 1px solid #bfdbfe;
  border-radius: 10px;
  background: #eff6ff;
}

.zd-name-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  height: 36px;
  margin: 0;
  font-size: 14.14px;
  font-weight: 700;
  color: #1d4ed8;
  text-transform: none;
  letter-spacing: 0;
  white-space: nowrap;

  i {
    font-size: 17.17px;
  }
}

.zd-name-field {
  flex: 1 1 auto;
  min-width: 0;

  .zd-input.has-error {
    border-color: #f87171;
  }
}

.zd-field-error {
  margin-top: 5px;
  font-size: 12.625px;
  color: #dc2626;
}

/* Saved Filters button is locked while saving / editing */
.zd-saved-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* Footer text in Save / Edit mode wraps instead of being cut */
.zd-filter-footer.is-naming .zd-selected-count {
  min-width: 0;
  white-space: normal;
  word-break: break-word;
}

.zd-footer-actions .zd-btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Only the open tab is shown, so a short tab never gets a scrollbar */
.zd-pane {
  min-width: 0;

  &.is-hidden {
    display: none;
  }
}

/* Short tabs fill the fixed height: the free space is shared between the rows, not left at the bottom */
.zd-pane-rows {
  display: flex;
  flex-direction: column;
  min-height: 100%;

  > .zd-row {
    flex: 1 0 auto;
    align-content: center;
  }

  > .zd-tab-search,
  > .zd-no-match {
    flex: 0 0 auto;
  }
}

/* Inventory: a little less space between the rows */
.zd-pane-inventory .zd-grid {
  gap: 12px 16px;
  margin-bottom: 12px;
}

/* A line under a row (end of the Vehicle part, under Status / Substatus / Location) */
.zd-pane-inventory .zd-grid.zd-grid-line {
  margin-bottom: 0;
  padding-bottom: 14px;
  border-bottom: 1px solid #e5e9f0;

  + .zd-grid {
    margin-top: 12px;
  }
}

.zd-span-2 {
  grid-column: span 2;
}

/* Inventory Age | dates, Tags | Inventory Type: smaller first column */
.zd-row.zd-row-split {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr);
}

/* Stock Date and Purchase Date side by side in one column */
.zd-cell.zd-cell-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

/* Tag dropdowns with a tag icon in front */
.zd-icon-select {
  position: relative;

  + .zd-icon-select {
    margin-top: 8px;
  }

  > i {
    position: absolute;
    top: 18px;
    left: 11px;
    z-index: 1;
    transform: translateY(-50%);
    font-size: 17.17px;
    color: #475569;
    pointer-events: none;
  }
}

.zd-field .zd-icon-select :deep(.v-select .vs__dropdown-toggle) {
  padding-left: 30px;
}


.zd-grid {
  display: grid;
  gap: 16px 18px;
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }

  &.zd-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  &.zd-grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  &.zd-grid-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

.zd-field {
  min-width: 0;

  > label {
    display: block;
    margin-bottom: 6px;
    font-size: 13.635px;
    font-weight: 600;
    color: #0f172a;
    text-transform: none;
    letter-spacing: 0;
  }
}

.zd-range {
  display: flex;
  align-items: center;
  gap: 6px;

  > * {
    flex: 1 1 0;
    min-width: 0;
  }

  .zd-range-sep {
    flex: 0 0 auto;
    color: #475569;
  }
}

/* Half-width dropdowns (Min / Max): less inner space so "Max Years" / "Max Year" fit in full */
.zd-range :deep(.v-select) {
  .vs__dropdown-toggle {
    padding: 0 2px 0 4px;
  }

  .vs__selected-options {
    min-width: 0;
    padding: 0 2px;
  }

  .vs__search,
  .vs__search::placeholder,
  .vs__selected {
    padding: 0;
    font-size: 13.13px;
  }

  .vs__actions {
    padding: 0 4px 0 0;
  }
}

/* Every box: 40px, 14px text, light border, 8px corners */
.zd-input {
  width: 100%;
  height: 36px;
  padding: 0 12px;
  border: 1px solid #d5dbe5;
  border-radius: 8px;
  background: #ffffff;
  font-size: 14.14px;
  color: #1e293b;

  &::placeholder {
    color: #475569;
  }

  &:focus {
    outline: 0;
    border-color: #93c5fd;
  }
}

.zd-field :deep(.v-select) {
  .vs__dropdown-toggle {
    min-height: 36px;
    padding: 0 4px 0 6px;
    border: 1px solid #d5dbe5;
    border-radius: 8px;
    background: #ffffff;
  }

  .vs__selected,
  .vs__search,
  .vs__search::placeholder {
    margin: 0;
    font-size: 13.635px;
    color: #1e293b;
  }

  .vs__search::placeholder {
    color: #334155;
  }

  .vs__selected-options {
    padding: 0 4px;
  }

  /* Thin chevron like the design */
  .vs__open-indicator {
    fill: #475569;
    transform: scale(0.72);
  }

  .vs__clear {
    fill: #94a3b8;
    transform: scale(0.85);
  }

  &.vs--open .vs__dropdown-toggle {
    border-color: #93c5fd;
  }

  &.vs--open .vs__open-indicator {
    transform: rotate(180deg) scale(0.72);
  }

  /* Small loading ring (Model / Trim lists) */
  .vs__spinner {
    width: 16px;
    height: 16px;
    border-width: 2px;
    margin-right: 4px;
  }

  /* Multi-select: selected values as small blue pills with a thin × */
  &.vs--multiple {
    .vs__selected-options {
      gap: 4px;
      padding: 3px 2px;
    }

    .vs__selected {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      height: 24px;
      margin: 0;
      padding: 0 4px 0 9px;
      border: 1px solid #bfdbfe;
      border-radius: 999px;
      background: #eff6ff;
      color: #1d4ed8;
      font-size: 12.625px;
      font-weight: 500;
      line-height: 1;
    }

    .vs__deselect {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      margin: 0;
      padding: 0;
      border-radius: 50%;
      fill: #3b82f6;
      transform: none;

      svg {
        width: 8px;
        height: 8px;
      }

      &:hover {
        background: #dbeafe;
        fill: #1d4ed8;
      }
    }

    .vs__search {
      flex: 1 1 40px;
      min-width: 40px;
    }
  }

  /* ---- Same box for every dropdown: 36px, value / chips centred top to bottom ---- */
  .vs__dropdown-toggle {
    display: flex;
    align-items: center;
    padding-bottom: 0;
  }

  .vs__selected-options {
    align-items: center;
    align-content: center;
    min-height: 34px;
  }

  .vs__search,
  .vs__search:focus {
    height: 26px;
    margin: 0;
    padding: 0 4px;
    border: 0;
    line-height: 26px;
    box-shadow: none;
  }

  .vs__actions {
    display: flex;
    align-items: center;
    align-self: center;
    padding: 0 4px 0 2px;
  }

  /* Single select: the chosen value sits where the placeholder was, on the same line,
     so the box keeps its height (a long value wraps inside instead of being cut) */
  &.vs--single {
    .vs__selected-options {
      flex-wrap: nowrap;
      min-width: 0;
    }

    .vs__selected {
      flex: 1 1 auto;
      min-width: 0;
      margin: 0;
      padding: 0 4px;
      border: 0;
      line-height: 1.3;
      white-space: normal;
      word-break: break-word;
    }

    &:not(.vs--open) .vs__selected + .vs__search {
      flex: 0 0 0;
      width: 0;
      min-width: 0;
      padding: 0;
    }
  }

  /* Multi select: chips centred, wrap to a new line when they do not fit */
  &.vs--multiple {
    .vs__selected-options {
      padding: 4px 2px 4px 4px;
    }

    .vs__selected {
      height: auto;
      min-height: 24px;
      gap: 6px;
      padding: 2px 6px 2px 9px;
      white-space: normal;
      word-break: break-word;
      line-height: 1.3;
    }

    /* Chip ×: the library icon has no viewBox, so resizing it cuts it. It is hidden and a thin,
       crisp × is drawn with two 1.5px lines instead (the app-wide black style is overridden here). */
    .vs__deselect {
      position: relative;
      flex: 0 0 auto;
      width: 16px !important;
      height: 16px !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      border-radius: 50% !important;
      background: transparent !important;
      opacity: 1 !important;

      svg {
        display: none !important;
      }

      &::before,
      &::after {
        content: "";
        position: absolute;
        top: 50%;
        left: 50%;
        width: 9px;
        height: 1.5px;
        border-radius: 1px;
        background: #ef4444;
      }

      &::before {
        transform: translate(-50%, -50%) rotate(45deg);
      }

      &::after {
        transform: translate(-50%, -50%) rotate(-45deg);
      }

      &:hover {
        background: #fee2e2 !important;

        &::before,
        &::after {
          background: #dc2626;
        }
      }
    }
  }
}

/* Half-width Min / Max dropdowns keep their tighter inner space (so "Max Years" fits in full) */
.zd-field .zd-range :deep(.v-select) {
  .vs__search,
  .vs__search:focus,
  &.vs--single .vs__selected {
    padding: 0;
  }

  .vs__actions {
    padding: 0 4px 0 0;
  }
}

.zd-segment {
  display: inline-flex;
  border: 1px solid #d5dbe5;
  border-radius: 8px;
  background: #ffffff;

  button {
    min-width: 84px;
    height: 36px;
    padding: 0 14px;
    border: 0;
    border-right: 1px solid #d5dbe5;
    border-radius: 0;
    background: transparent;
    color: #1e293b;
    font-size: 13.635px;
    font-weight: 500;
    cursor: pointer;

    &:last-child {
      border-right: 0;
    }

    &.active {
      margin: -1px;
      border: 1.5px solid #1d4ed8;
      border-radius: 8px;
      background: #eaf2ff;
      color: #1d4ed8;
      font-weight: 600;
    }
  }
}

.zd-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;

  button {
    padding: 4px 12px;
    border: 1px solid #d5dbe5;
    border-radius: 6px;
    background: #ffffff;
    color: #334155;
    font-size: 13.13px;
    cursor: pointer;

    &.active {
      border-color: #93c5fd;
      background: #eaf2ff;
      color: #1d4ed8;
    }
  }
}

.zd-checks {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 22px;
  padding-top: 8px;
}

.zd-check {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 14.645px;
  font-weight: 400;
  color: #1e293b;
  text-transform: none;
  letter-spacing: 0;
  cursor: pointer;

  input {
    flex: 0 0 auto;
    width: 17px;
    height: 17px;
    accent-color: #1d4ed8;
    cursor: pointer;
  }
}

/* Date boxes in a half-width pair: smaller text so dd-mm-yyyy fits */
.zd-range input[type="date"] {
  padding: 0 6px;
  font-size: 13.13px;
}

/* Checkboxes one under the other (narrow columns) */
.zd-checks.zd-checks-col {
  flex-direction: column;
  gap: 9px;
  padding-top: 2px;
}

/* ---------- Pricing / Readiness / Ownership / Marketing / Leads: rows of two columns ---------- */
.zd-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-bottom: 1px solid #e5e9f0;

  &:last-child {
    border-bottom: 0;
  }

  /* Small first column (e.g. Last Price Change next to the presets) */
  &.zd-row-narrow {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2.2fr);
  }

  /* Three sections side by side (Ownership, Marketing) */
  &.zd-row-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.zd-cell {
  position: relative;
  padding: 12px 0;

  &:not(:last-child) {
    padding-right: 24px;
  }

  /* Line between the columns */
  & + .zd-cell {
    padding-left: 24px;

    &::before {
      content: "";
      position: absolute;
      top: 12px;
      bottom: 12px;
      left: 0;
      width: 1px;
      background: #e5e9f0;
    }
  }

  > label {
    margin-bottom: 8px;
    font-size: 15.15px;
    font-weight: 700;
  }

  &.zd-wide {
    grid-column: 1 / -1;
    padding-right: 0;
  }
}

.zd-row:first-child .zd-cell {
  padding-top: 4px;

  &::before {
    top: 4px;
  }
}

/* Amount box with "$" inside */
.zd-money {
  position: relative;

  span {
    position: absolute;
    top: 50%;
    left: 12px;
    transform: translateY(-50%);
    color: #334155;
    font-size: 14.14px;
    pointer-events: none;
  }

  .zd-input {
    padding-left: 30px;
  }
}

/* Price Range Presets: one row of equal buttons, they wrap on small screens */
.zd-presets.zd-presets-row {
  margin-top: 0;
  gap: 8px;

  button {
    flex: 1 1 auto;
    height: 34px;
    padding: 0 12px;
    border-radius: 8px;
    font-size: 13.635px;
    font-weight: 500;
    color: #1e293b;
    white-space: nowrap;
  }
}

/* Checkbox rows: normal case, the ticked row gets a light blue band */
.zd-cell .zd-checks-col {
  gap: 2px;
  padding-top: 0;

  .zd-check {
    display: flex;
    margin-left: -10px;
    padding: 3px 10px;
    border-radius: 6px;

    &:has(input:checked) {
      background: #eaf2ff;
    }
  }
}

.zd-empty {
  font-size: 13.13px;
  color: #64748b;
}

/* Search box at the top of a tab (Readiness, Ownership), full width */
.zd-tab-search {
  position: relative;
  width: 100%;
  margin-bottom: 6px;

  i {
    position: absolute;
    top: 50%;
    left: 12px;
    transform: translateY(-50%);
    font-size: 18.18px;
    color: #475569;
    pointer-events: none;
  }

  .zd-input {
    padding-left: 38px;
  }
}

.zd-no-match {
  margin: 18px 0 0;
}

/* (i) note next to a heading */
.zd-info {
  margin-left: 4px;
  font-size: 16.16px;
  color: #64748b;
  vertical-align: -2px;
  cursor: help;
}

/* Radio buttons one under the other */
.zd-radios {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.zd-radio {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 14.645px;
  font-weight: 400;
  color: #1e293b;
  text-transform: none;
  letter-spacing: 0;
  cursor: pointer;

  input {
    flex: 0 0 auto;
    width: 18px;
    height: 18px;
    margin: 0;
    accent-color: #1d4ed8;
    cursor: pointer;
  }
}

/* Missing / Incomplete Items: boxes with an icon, each as wide as its text */
.zd-tiles {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.zd-tile {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 14px;
  white-space: nowrap;
  border: 1px solid #d5dbe5;
  border-radius: 8px;
  background: #ffffff;
  color: #1e293b;
  font-size: 14.14px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;

  i {
    flex: 0 0 auto;
    font-size: 18.18px;
    color: #475569;
  }

  &:hover {
    border-color: #93c5fd;
  }

  &.active {
    border-color: #1d4ed8;
    background: #eaf2ff;
    color: #1d4ed8;

    i {
      color: #1d4ed8;
    }
  }
}

/* Small CARFAX mark in place of an icon */
.zd-carfax {
  flex: 0 0 auto;
  padding: 2px 4px;
  border-radius: 3px;
  background: #475569;
  color: #ffffff;
  font-size: 9.09px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.zd-tile.active .zd-carfax {
  background: #1d4ed8;
}

/* Syndication: channels side by side, four in a row */
.zd-checks.zd-checks-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px 18px;
  padding-top: 0;
}

/* Lead Activity / Activity: checkboxes on one line, the ticked one gets a light blue band */
.zd-checks.zd-checks-row {
  gap: 8px 14px;
  margin-left: -10px;
  padding-top: 2px;

  .zd-check {
    padding: 5px 10px;
    border-radius: 6px;

    &:has(input:checked) {
      background: #eaf2ff;
    }
  }
}

/* Date box: calendar icon on the left, placeholder text while empty */
.zd-date {
  position: relative;
  display: block;
  margin: 0;
  cursor: pointer;

  > i {
    position: absolute;
    top: 50%;
    left: 11px;
    transform: translateY(-50%);
    font-size: 17.17px;
    color: #475569;
    pointer-events: none;
    /* Above the input (its white background was hiding the icon and leaving an empty gap) */
    z-index: 2;
  }

  .zd-input {
    position: relative;
    padding: 0 8px 0 34px;
    font-size: 13.635px;
    cursor: pointer;
  }

  /* The whole box opens the calendar */
  .zd-input::-webkit-calendar-picker-indicator {
    position: absolute;
    inset: 0;
    width: auto;
    height: auto;
    opacity: 0;
    cursor: pointer;
  }

  .zd-date-placeholder {
    display: none;
    position: absolute;
    white-space: nowrap;
    text-transform: none;
    letter-spacing: 0;
    top: 50%;
    left: 34px;
    transform: translateY(-50%);
    font-size: 13.635px;
    color: #475569;
    pointer-events: none;
    z-index: 2;
  }

  &.is-empty {
    .zd-input {
      color: transparent;
    }

    .zd-date-placeholder {
      display: block;
    }
  }
}

/* Featured: two checkboxes on one line */
.zd-checks.zd-checks-inline {
  gap: 10px 48px;
  padding-top: 8px;
}

/* ---------- Footer ---------- */
.zd-filter-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 24px 14px;
  border-top: 1px solid #e2e8f0;
}

.zd-selected-count {
  font-size: 14.14px;
  font-weight: 600;
  color: #1d4ed8;
}

.zd-footer-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.zd-link-btn {
  margin-right: 10px;
  border: 0;
  background: transparent;
  color: #1d4ed8;
  font-size: 14.14px;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    color: #94a3b8;
    cursor: not-allowed;
  }
}

.zd-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 16px;
  border-radius: 8px;
  font-size: 14.14px;
  font-weight: 600;
  cursor: pointer;

  i {
    font-size: 16.16px;
  }
}

.zd-btn-outline {
  border: 1px solid #d5dbe5;
  background: #ffffff;
  color: #0f172a;

  &:hover {
    background: #f8fafc;
  }
}

/* Save Filter: blue text, like the toolbar Save View button; faded when nothing is chosen */
.zd-btn-save-filter {
  color: #1d4ed8;
  margin-right: 10px;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }
}

.zd-btn-primary {
  border: 1px solid #1d4ed8;
  background: #1d4ed8;
  color: #ffffff;

  &:hover {
    background: #1e40af;
  }
}

/* ---------- Tablet: 2 columns ---------- */
@media (max-width: 991px) {
  .zd-grid.zd-grid-3,
  .zd-grid.zd-grid-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .zd-checks.zd-checks-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* ---------- Phone: full screen, one column, buttons wrap ---------- */
@media (max-width: 576px) {
  .zd-filter-dialog {
    width: 100%;
    max-width: none;
    margin: 0;
    min-height: 100%;
  }

  .modal-content {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    border-radius: 0;
  }

  .zd-filter-header,
  .zd-filter-tabs {
    margin-left: 16px;
    margin-right: 16px;
  }

  .zd-filter-title {
    font-size: 20.2px;
  }

  /* Save / Edit mode: body keeps the phone layout; name label sits above the field */
  .modal-content.is-naming .zd-filter-body {
    height: auto;
  }

  .zd-name-bar {
    flex-direction: column;
    gap: 6px;
    margin-left: 16px;
    margin-right: 16px;
  }

  .zd-name-label {
    height: auto;
  }

  .zd-name-field {
    width: 100%;
  }

  /* Saved Filters button: smaller, its name may wrap */
  .zd-header-actions {
    gap: 8px;
  }

  .zd-saved-btn {
    max-width: 170px;
  }

  .zd-filter-body {
    height: auto;
    max-height: none;
    flex: 1 1 auto;
    padding: 18px 16px 8px;
  }

  .zd-grid.zd-grid-2,
  .zd-grid.zd-grid-3,
  .zd-grid.zd-grid-4 {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    margin-bottom: 16px;
  }

  .zd-segment {
    display: flex;
    flex-wrap: wrap;
  }

  /* Rows: one column, no line between the columns */
  .zd-row,
  .zd-row.zd-row-narrow,
  .zd-row.zd-row-3,
  .zd-row.zd-row-split,
  .zd-cell.zd-cell-pair {
    grid-template-columns: minmax(0, 1fr);
  }

  .zd-span-2 {
    grid-column: auto;
  }


  .zd-checks.zd-checks-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .zd-cell,
  .zd-cell:not(:last-child),
  .zd-cell + .zd-cell {
    padding: 12px 0;

    &::before {
      display: none;
    }
  }

  .zd-filter-footer {
    flex-direction: column;
    align-items: stretch;
    position: sticky;
    bottom: 0;
    padding: 12px 16px;
    background: #ffffff;
  }

  .zd-footer-actions {
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
  }

  .zd-link-btn,
  .dropdown .zd-btn-outline {
    margin-right: 0;
  }
}
</style>

<style lang="scss">
/* Filter popup only: lighter shade, so the inventory page stays faintly visible behind it */
body:has(#filters.show) .modal-backdrop.show {
  opacity: 0.35;
}
</style>
