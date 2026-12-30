<template>
  <div class="lv-frow" :class="{ 'lv-frow--top': row.type === 'textarea' }">
    <label class="lv-flabel" :for="fieldId">{{ row.label }}</label>
    <div class="lv-fcell">
      <div v-if="row.type === 'segment'" class="lv-seg" :id="fieldId">
        <button
          v-for="option in row.options"
          :key="option.value"
          type="button"
          class="lv-seg-item"
          :class="{ 'is-active': option.value === modelValue }"
          @click="change(option.value === modelValue ? '' : option.value)"
        ><i class="bx" :class="option.icon"></i>{{ option.value }}</button>
      </div>
      <zd-select
        v-else-if="row.type === 'select'"
        :id="fieldId"
        placeholder="Select"
        :options="selectOptions"
        :model-value="modelValue"
        @update:modelValue="change"
      ></zd-select>
      <textarea
        v-else-if="row.type === 'textarea'"
        class="lv-input lv-input--area"
        :id="fieldId"
        rows="3"
        :placeholder="row.placeholder || row.label"
        :value="modelValue"
        @input="change($event.target.value)"
      ></textarea>
      <input
        v-else
        class="lv-input"
        :id="fieldId"
        :type="row.type || 'text'"
        :placeholder="row.placeholder || row.label"
        :value="modelValue"
        @input="change($event.target.value)"
      />
    </div>
  </div>
</template>

<script>
import ZdSelect from "../../../Common/ZdSelect.vue";

/* One editable detail of a lead on its Overview tab: label on the left, field on the right. */
export default {
  name: "LeadField",
  compatConfig: { MODE: 3 },
  components: { ZdSelect },
  props: {
    // { key, label, type: text | tel | date | textarea | select | segment, options, placeholder }
    row: { type: Object, required: true },
    modelValue: { type: String, default: "" },
  },
  emits: ["update:modelValue"],
  computed: {
    fieldId() {
      return "lead-" + this.row.key;
    },
    // A saved value that is not in the list stays in it; "None" clears the field
    selectOptions() {
      const options = [...this.row.options];
      if (this.modelValue && !options.includes(this.modelValue)) options.unshift(this.modelValue);
      return this.modelValue ? [{ value: "", label: "None" }, ...options] : options;
    },
  },
  methods: {
    change(value) {
      this.$emit("update:modelValue", value);
    },
  },
};
</script>
