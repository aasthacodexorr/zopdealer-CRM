<template>
  <!-- Features card of the General tab, in the same order as before:
       Popular Features, the VIN decoder lists + Vehicle Options, then Custom Features.
       Works on the General form and lists directly (saved with the rest of the tab, see "save_inventory"). -->
  <section id="options">
    <div class="row match-height">
      <div class="col-md-12 col-12">
        <div class="card shadow-none mb-0">
          <div class="card-header border-line-bottom-title d-flex align-items-center justify-content-between flex-wrap">
            <h4 class="card-title mb-0">Features</h4>
            <button class="btn btn-secondary ft-populate" type="button" @click="populate">
              Populate Vehicle Options
            </button>
          </div>
          <div class="card-content">
            <div class="card-body ft-body">
              <!-- Popular Features: list and icons come from Settings (vehicle_default_popular_tags) -->
              <div v-if="popular.length" class="ft-popular">
                <div class="ft-bar">
                  <i class="bx bx-diamond"></i>
                  <h5>Popular Features</h5>
                  <span class="ft-badge">Next Gen Platform</span>
                  <span class="ft-hint">
                    {{ popularSelected ? `${popularSelected} of ${popular.length} selected` : "Click a feature to select it" }}
                  </span>
                </div>
                <!-- Each card is a checkbox: the input is hidden, the whole card is clickable -->
                <div class="ft-cards">
                  <label
                    v-for="feature in popular"
                    :key="feature.value"
                    class="ft-card"
                    :class="{ 'is-on': form.popular_features.includes(feature.value) }"
                  >
                    <input type="checkbox" :value="feature.value" v-model="form.popular_features" />
                    <i class="bx bx-check ft-card-tick"></i>
                    <span class="ft-card-icon">
                      <img v-if="feature.icon" :src="feature.icon" alt="" loading="lazy" />
                      <i v-else class="bx bx-star"></i>
                    </span>
                    <span class="ft-card-name">{{ feature.label }}</span>
                  </label>
                </div>
              </div>

              <!-- Standard, Generic Equipments, Technical Specifications (VIN decoder) and Vehicle Options -->
              <div v-for="section in sections" :key="section.id" class="ft-panel" :class="{ 'is-open': open[section.id] }">
                <button
                  type="button"
                  class="ft-bar ft-toggle"
                  :aria-expanded="open[section.id] ? 'true' : 'false'"
                  @click="open[section.id] = !open[section.id]"
                >
                  <i class="bx bx-chalkboard"></i>
                  <h5>{{ section.title }}</h5>
                  <span v-if="section.selected" class="ft-count">{{ section.selected }} selected</span>
                  <i class="bx bx-chevron-down ft-arrow"></i>
                </button>
                <div v-if="open[section.id]" class="ft-groups">
                  <p v-if="!section.groups.length" class="ft-none">Nothing to show for this vehicle.</p>
                  <div v-for="group in section.groups" :key="group.title" class="ft-group">
                    <h6>{{ group.title }}</h6>
                    <div class="ft-grid">
                      <template v-for="item in group.items" :key="item.name">
                        <label v-if="section.type === 'check'" class="ft-option">
                          <input
                            type="checkbox"
                            class="ft-box"
                            v-model="item.holder[item.key]"
                            :true-value="'1'"
                            :false-value="'0'"
                          />
                          <span>{{ item.name }}</span>
                        </label>
                        <label v-else class="ft-field">
                          <span>{{ item.name }}</span>
                          <input type="text" class="form-control" v-model="item.holder[item.key]" />
                        </label>
                      </template>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Custom Features -->
              <div class="ft-custom">
                <div class="ft-bar">
                  <i class="bx bx-list-plus"></i>
                  <h5>Custom Features</h5>
                  <button type="button" class="btn btn-primary ft-add" @click="addCustom">
                    <i class="bx bx-plus"></i>Add New Custom Feature
                  </button>
                </div>
                <div v-if="form.custom_features.length" ref="custom" class="ft-custom-grid">
                  <div v-for="(feature, index) in form.custom_features" :key="index" class="ft-custom-item">
                    <input
                      type="text"
                      class="form-control"
                      placeholder="Feature name"
                      :aria-label="`Custom feature ${index + 1}`"
                      v-model="form.custom_features[index]"
                      @keydown.enter.prevent="addCustom"
                    />
                    <button
                      type="button"
                      title="Remove feature"
                      aria-label="Remove feature"
                      @click="form.custom_features.splice(index, 1)"
                    >
                      <i class="bx bx-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: "InventoryManageFeatures",
  props: {
    // The General tab's form: popular_features and custom_features are changed in place
    form: { type: Object, required: true },
    // Settings list: [{ icon, label, value }]; the vehicle stores the values
    popular: { type: Array, default: () => [] },
    // The General tab's feature lists, changed in place: { group: { name: "1" / "0" } }
    standard: { default: () => ({}) },
    generic_equipment: { default: () => ({}) },
    technical_specification: { default: () => ({}) },
    optional: { default: () => ({}) },
    // Vehicle Options from Settings (inventory_default_feature_options), added by Populate
    default_optional: { default: () => ({}) },
  },
  // populate: the new Vehicle Options list
  emits: ["populate"],
  data() {
    return {
      open: {},
      // Vehicle Options stay hidden until something is selected or Populate is clicked
      show_optional: false,
    };
  },
  watch: {
    // Runs when a list is loaded (saved vehicle, VIN decoder or Populate), not on every tick,
    // so the section stays in place while the user unticks the last option
    optional: {
      immediate: true,
      handler(list) {
        const has_selected = this.groups(list).some((group) =>
          group.items.some((item) => String(item.holder[item.key]) === "1"),
        );
        if (has_selected) this.showOptional();
      },
    },
  },
  computed: {
    popularSelected() {
      return this.popular.filter((feature) => this.form.popular_features.includes(feature.value)).length;
    },
    // vin_company 1 and 2 are the VIN decoders; each one fills its own lists
    sections() {
      const decoder = String(this.form.vin_company);
      const optional = this.groups(this.optional);
      const sections = [];
      if (decoder === "1" || decoder === "2") {
        sections.push({ id: "standard", title: "Standard", type: "check", groups: this.groups(this.standard) });
      }
      if (decoder === "1") {
        sections.push({
          id: "generic",
          title: "Generic Equipments",
          type: "check",
          groups: this.nestedGroups(this.generic_equipment),
        });
        sections.push({
          id: "technical",
          title: "Technical Specifications",
          type: "text",
          groups: this.nestedGroups(this.technical_specification, true),
        });
      }
      if (decoder === "2") {
        sections.push({
          id: "technical",
          title: "Technical Specifications",
          type: "text",
          groups: this.groups(this.technical_specification),
        });
      }
      // Decoder 2 brings its own options, so those are always listed
      if (decoder === "2" || (this.show_optional && optional.length)) {
        sections.push({ id: "optional", title: "Vehicle Options", type: "check", groups: optional });
      }
      return sections.map((section) => ({
        ...section,
        selected:
          section.type === "check"
            ? section.groups.reduce(
                (sum, group) => sum + group.items.filter((item) => String(item.holder[item.key]) === "1").length,
                0,
              )
            : 0,
      }));
    },
  },
  methods: {
    // { group: { name: value } }
    groups(list) {
      return Object.keys(list || {}).map((title) => ({
        title,
        items: Object.keys(list[title] || {}).map((name) => ({ name, holder: list[title], key: name })),
      }));
    },
    // { header: { group: { name: value } } }; specifications keep each value in a list: { name: [value] }
    nestedGroups(list, value_in_list = false) {
      const groups = [];
      Object.keys(list || {}).forEach((header) => {
        Object.keys(list[header] || {}).forEach((title) => {
          const names = list[header][title] || {};
          const items = Object.keys(names)
            .filter((name) => !value_in_list || this.hasValue(names[name][0]))
            .map((name) =>
              value_in_list ? { name, holder: names[name], key: 0 } : { name, holder: names, key: name },
            );
          if (items.length) groups.push({ title: `${header} – ${title}`, items });
        });
      });
      return groups;
    },
    // Empty and "TBD" specifications are not shown
    hasValue(value) {
      return typeof value !== "undefined" && value !== null && value !== "" && !String(value).includes("TBD");
    },
    // Populate Vehicle Options: adds the options from Settings the vehicle doesn't have yet and opens the
    // section. Options already there keep their ticks; with nothing to add it only closes / opens the section.
    populate() {
      const { list, added } = this.withDefaultOptions();
      const visible = this.sections.some((section) => section.id === "optional");
      if (added) this.$emit("populate", list);
      if (added || !visible) {
        this.showOptional();
      } else {
        this.open.optional = !this.open.optional;
      }
    },
    // The vehicle's options + the missing ones from Settings (names compared without upper / lower case)
    withDefaultOptions() {
      const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
      const list = {};
      this.groups(this.optional).forEach(({ title }) => {
        list[title] = { ...this.optional[title] };
      });
      let added = false;
      this.groups(this.default_optional).forEach(({ title, items }) => {
        const group = Object.keys(list).find((name) => same(name, title)) || title;
        items.forEach(({ name, holder }) => {
          if (Object.keys(list[group] || {}).some((existing) => same(existing, name))) return;
          list[group] = { ...list[group], [name]: holder[name] };
          added = true;
        });
      });
      return { list, added };
    },
    showOptional() {
      this.show_optional = true;
      this.open.optional = true;
    },
    addCustom() {
      this.form.custom_features.push("");
      this.$nextTick(() => {
        const inputs = this.$refs.custom.querySelectorAll("input");
        inputs[inputs.length - 1].focus();
      });
    },
  },
};
</script>

<style lang="scss">
#general-block-list #options {
  .ft-populate {
    display: inline-flex;
    align-items: center;
    height: 38px;
    white-space: nowrap;
  }
  .ft-body {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding-bottom: 16px !important;
  }

  /* Title line shared by the three parts */
  .ft-bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    > i { font-size: 19px; color: #64748b; }
    h5 {
      margin: 0;
      font-size: 14.63px;
      font-weight: 700;
      line-height: 1.4;
      color: #0f172a;
    }
  }
  .ft-badge,
  .ft-count {
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.5;
  }
  .ft-badge { background: #fef3c7; color: #92400e; }
  .ft-count { background: #d3f8e4; color: #166534; }

  .ft-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(205px, 1fr));
    gap: 8px 10px;
  }

  /* Checkbox: 18px box, green when ticked (#39da8a, the theme's success green, as on demo) */
  .ft-box {
    appearance: none;
    -webkit-appearance: none;
    flex: none;
    width: 18px;
    height: 18px;
    margin: 0;
    border: 1px solid #94a3b8;
    border-radius: 3px;
    /* !important: a global input:read-only rule greys out every checkbox */
    background: #fff center / 12px no-repeat !important;
    cursor: pointer;
    &:checked {
      border-color: #39da8a;
      background-color: #39da8a !important;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 6.5 4.8 9 10 3.2'/%3E%3C/svg%3E") !important;
    }
    &:focus-visible { outline: 2px solid #86e8b8; outline-offset: 2px; }
  }

  label.ft-option {
    display: flex !important;
    align-items: center !important;
    gap: 10px;
    min-width: 0;
    margin: 0 !important;
    font-size: 14.13px !important;
    font-weight: 500 !important;
    line-height: 1.3 !important;
    text-transform: none !important;
    letter-spacing: normal !important;
    color: #0f172a !important;
    cursor: pointer;
    span { flex: 1 1 auto; min-width: 0; }
  }

  /* Popular Features: icon cards; a selected card is green with a tick in the corner */
  .ft-popular {
    padding: 12px 14px 14px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    .ft-bar { margin-bottom: 12px; > i { color: #d97706; } }
  }
  .ft-hint { margin-left: auto; font-size: 13.12px; color: #64748b; }
  .ft-cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
    gap: 10px;
  }
  label.ft-card {
    position: relative;
    display: flex !important;
    flex-direction: column;
    align-items: center !important;
    gap: 8px;
    min-width: 0;
    min-height: 104px !important;
    margin: 0 !important;
    padding: 14px 8px 10px !important;
    border: 1px solid transparent;
    border-radius: 12px;
    background: #f6f8fb;
    text-align: center;
    text-transform: none !important;
    letter-spacing: normal !important;
    cursor: pointer;
    transition: background-color 0.15s, border-color 0.15s, box-shadow 0.15s;

    input {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: 0;
      opacity: 0;
    }
    &:hover {
      border-color: #b5f0d1;
      background: #fff;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
    }
    &:focus-within { box-shadow: 0 0 0 3px #b5f0d1; }
    &.is-on {
      border-color: #39da8a;
      background: #effcf5;
      .ft-card-icon { background: #d3f8e4; }
      .ft-card-name { color: #166534; font-weight: 600; }
      .ft-card-tick { opacity: 1; transform: scale(1); }
    }
  }
  .ft-card-icon {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    background: #fff;
    transition: background-color 0.15s;
    img { width: 25px; height: 25px; object-fit: contain; }
    i { font-size: 22px; color: #334155; }
  }
  .ft-card-name {
    font-size: 13.12px;
    font-weight: 500;
    line-height: 1.3;
    color: #334155;
  }
  .ft-card-tick {
    position: absolute;
    top: 7px;
    right: 7px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #39da8a;
    color: #fff;
    font-size: 15px;
    opacity: 0;
    transform: scale(0.5);
    transition: opacity 0.15s, transform 0.15s;
  }

  /* Vehicle Options and the VIN decoder lists */
  .ft-panel {
    border: 1px solid #e2e8f0;
    border-radius: 10px;
  }
  .ft-toggle {
    width: 100%;
    min-height: 46px;
    padding: 10px 14px;
    border: 0;
    border-radius: 9px;
    background: #f8fafc;
    text-align: left;
    cursor: pointer;
    &:hover { background: #f1f5f9; }
    /* Keyboard focus ring follows the rounded corners; none on a mouse click */
    &:focus { outline: none !important; }
    &:focus-visible { box-shadow: 0 0 0 3px #b5f0d1; }
  }
  .is-open .ft-toggle { border-radius: 9px 9px 0 0; }
  .ft-arrow { margin-left: auto; transition: transform 0.2s; }
  .is-open .ft-arrow { transform: rotate(180deg); }
  .ft-groups {
    padding: 4px 14px 14px;
    border-top: 1px solid #e2e8f0;
  }
  .ft-group {
    padding-top: 12px;
    & + .ft-group { margin-top: 12px; border-top: 1px solid #eef2f6; }
    h6 {
      margin: 0 0 8px;
      font-size: 13.12px;
      font-weight: 700;
      line-height: 1.4;
      color: #334155;
    }
  }
  label.ft-option { min-height: 30px !important; padding: 0 !important; }
  label.ft-field {
    display: block !important;
    min-width: 0;
    margin: 0 !important;
    text-transform: none !important;
    letter-spacing: normal !important;
    span {
      display: block;
      margin-bottom: 5px;
      font-size: 13.12px;
      font-weight: 500;
      color: #64748b;
    }
  }
  .ft-none { margin: 12px 0 0; font-size: 14.13px; color: #64748b; }

  /* Custom Features */
  .ft-custom {
    padding: 10px 14px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
  }
  .ft-add {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 38px;
    margin-left: auto;
    white-space: nowrap;
    i { position: static; top: 0; font-size: 19.18px; }
  }
  .ft-custom-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 10px 20px;
    margin: 12px 0 4px;
  }
  .ft-custom-item {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    .form-control { flex: 1 1 auto; min-width: 0; }
    button {
      flex: none;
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
}

@media (max-width: 575.98px) {
  #general-block-list #options {
    .ft-popular { padding: 12px 10px; }
    .ft-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    .ft-hint { margin-left: 0; width: 100%; }
    .ft-grid,
    .ft-custom-grid { grid-template-columns: minmax(0, 1fr); }
    .ft-add { margin-left: 0; }
  }
}
</style>
