<template>
  <tr :id="'test_drive_customer_' + item.id" :class="{ 'is-selected': checkValue == '1' }">
    <td class="lr-col-check" id="d-list">
      <label class="lr-custom-chk-container" @click.stop>
        <input
          class="select_check lr-custom-chk-input"
          @change="getCheckValue"
          type="checkbox"
          v-model="checkValue"
          :true-value="'1'"
          :false-value="'0'"
          :data="item.id"
          aria-label="Select customer"
        />
        <span class="lr-custom-chk-box"></span>
      </label>
    </td>
    <template v-for="element in list">
      <td :key="element.header" v-if="element.visibility == '1'">
        <span class="lr-lead-cell">
          <component
            v-if="element.component == 'date'"
            v-bind="{ date: item[element.column] }"
            v-bind:is="components[element.component].component"
          ></component>
          <span
            v-else-if="element.column == 'driver_license' && isLocked(item.driver_license)"
            class="lr-cell-muted"
            title="Stored encrypted. This server has no matching encryption.key, so it can't be read."
            ><i class="bx bx-lock-alt"></i> Locked</span
          >
          <component
            v-else
            v-bind="{ text: item[element.column] }"
            v-bind:is="components[element.component] ? components[element.component].component : components['text'].component"
          ></component>
        </span>
      </td>
    </template>
    <td class="lr-col-actions"></td>
  </tr>
</template>
<script>
const moment = require("moment");
import {mapGetters, mapActions} from "vuex";

var components = {
  date: {
    name: "Date",
    component: {
      props: {
        date: {
          required: false,
        },
      },
      computed: {
        parseDate() {
          return this.date == null || this.date == ""
              ? ""
              : moment(this.date).format("MMM D, YYYY");
        },
      },
      template:
        "<span v-if='parseDate === \"\"' class='lr-cell-muted'>—</span><span v-else>{{parseDate}}</span>",
    },
  },
    user: {
    name: "User",
    component: {
      props: {
        text: {
          required: false,
        },
      },
      computed: {
        pascalCase() {
          return this.text == null || this.text == ""
            ? ""
            : String(this.text)[0].toUpperCase() + String(this.text).substring(1);
        },
      },
      template:
        "<span v-if='pascalCase === \"\"' class='lr-cell-muted'>—</span><span v-else>{{pascalCase}}</span>",
    },
  },
  text: {
    name: "Text",
    component: {
      props: {
        text: {
          required: false,
        },
      },
      computed: {
        pascalCase() {
          return this.text == null || this.text == ""
              ? ""
              : String(this.text)[0].toUpperCase() + String(this.text).substring(1);
        },
      },
      template:
        "<span v-if='pascalCase === \"\"' class='lr-cell-muted'>—</span><span v-else>{{pascalCase}}</span>",
    },
  },
  phone: {
    name: "Phone",
    component: {
      props: {
        text: {
          required: false,
          default: "",
        },
      },
      computed: {
        phoneFormat() {
          x = this.text;
          x = x == null ? "" : x;
          var x = x
              .replace(/\D/g, "")
              .match(/(\d{0,3})(\d{0,3})(\d{0,4})/);

          return !x[2]
              ? x[1]
              : "(" + x[1] + ") " + x[2] + (x[3] ? "-" + x[3] : "");
        },
      },
      template:
          "<span v-if='phoneFormat === \"\"' class='lr-cell-muted'>—</span><span v-else class='lr-cell-icon'><i class='bx bx-phone-call lr-icon-phone'></i>{{phoneFormat}}</span>",
    },
  },
  email: {
    name: "Email",
    component: {
      props: {
        text: {
          required: false,
        },
      },
      computed: {
        pascalCase() {
          return this.text == null || this.text == ""
              ? ""
              : String(this.text)[0].toUpperCase() + String(this.text).substring(1);
        },
        showTemplate() {
          return this.text == null || this.text == "" ? false : true;
        },
      },
      template:
          "<span v-if='!showTemplate' class='lr-cell-muted'>—</span><span v-else class='lr-cell-icon'><i class='bx bx-envelope lr-icon-mail'></i>{{pascalCase}}</span>",
    },
  },
  badge: {
    name: "Badge",
    component: {
      props: {
        text: {
          required: true,
        },
      },
      template:
          "<span v-if='!text' class='lr-cell-muted'>—</span><span v-else><span class='badge badge-light-success'>{{text}}</span></span>",
    },
  },
};
export default {
  name: "TestDriveCustomerItem",
  props: {
    item: Object,
    childCheck: [String, Number], // @todo verify reason for character,
  },
  data() {
    return {
      checkValue: "0",
      components: components,
    };
  },
  watch: {
    childCheck: {
      immediate: true,
      handler(val, oldVal) {
        this.checkValue = val;
        this.getCheckValue();
      },
    },
    /* "Cancel Selection" empties the store, so untick this row as well */
    isChosen(chosen) {
      if (!chosen && this.checkValue == "1") this.checkValue = "0";
    },
  },
  computed: {
    ...mapGetters("testDriveCustomer", ["getTestDrivesCustomerIds"]),
    ...mapGetters("testDriveCustomerView", ["list"]),
    isChosen() {
      return this.getTestDrivesCustomerIds.includes(this.item.id);
    },
  },
  methods: {
    /** Still encrypted text (long base64) arrives when the server can't decrypt the licence number */
    isLocked(value) {
      return /^[A-Za-z0-9+/=]{100,}$/.test(value || "");
    },
    ...mapActions("testDriveCustomer", [
      "addNewTestDrivesCustomerId",
      "removeOldTestDrivesCustomerId",
    ]),
    pascalCase(string) {
      return string == null || string == ""
          ? ""
          : string[0].toUpperCase() + string.substring(1);
    },
    parseDate(date) {
      return date == null || date == ""
          ? ""
          : moment(date).format("MMMM Do YYYY");
    },
    getCheckValue() {
      this.checkValue == "1"
          ? this.addNewTestDrivesCustomerId(this.item.id)
          : this.removeOldTestDrivesCustomerId(this.item.id);
    },
  },
};
</script>

<style>
/* list cell styles (.lr-*) are shared with the leads listing, see LeadResponseList.vue */
</style>
