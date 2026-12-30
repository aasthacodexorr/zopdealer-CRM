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
            Filters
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
                 The list toolbar has its own Save Filter button (Common/SaveFilterDialog.vue). -->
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
import { EXTRA_GROUPS, groupKeys, groupOptions, rangeLabel, tabRows, presetRange } from "./inventoryFilterGroups";
import { EMPTY_DRAFT, draftFromFilters, filtersFromDraft, findSavedFilter } from "./inventorySavedFilters";
import { hasValue, compactDraft, sameFilters } from "../../library/savedFilters";
import positionDropdown from "../../library/dropdownPosition";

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
    // Saved filters live in the inventoryView store (kept in this browser until the backend API is ready)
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
      this.draft = draftFromFilters(this.getFilters);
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
    apply() {
      this.$emit("apply", filtersFromDraft(this.draft, this.years));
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
      const match = findSavedFilter(this.savedFilters, this.draft, this.years);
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
    positionDropdown,
  },
};
</script>

<style lang="scss" scoped src="../Common/filterPopup.scss"></style>

<style lang="scss">
/* Filters popup of every list page: lighter shade, so the list stays faintly visible behind it */
body:has(#filters.show) .modal-backdrop.show {
  opacity: 0.35;
}
</style>
