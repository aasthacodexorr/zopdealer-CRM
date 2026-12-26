<template>
  <tr :id="'deal_' + item.id" :class="{ 'is-selected': checkValue == '1', 'row-last-viewed': isLastViewed }">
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
          aria-label="Select deal"
        />
        <span class="lr-custom-chk-box"></span>
      </label>
    </td>
    <template v-for="element in list">
      <td
        style="cursor: pointer"
        :key="element.header"
        @click.prevent="openDeal"
        v-if="element.visibility == '1'"
      >
        <component
          v-if="element.component == 'date'"
          v-bind="{ date: item[element.column] }"
          v-bind:is="components[element.component].component"
        ></component>
        <component
          v-else-if="
            element.component == 'user' && element.column == 'approved_by'
          "
          v-bind="{ text: approverName }"
          v-bind:is="components[element.component].component"
        ></component>
        <component
          v-else-if="
            element.component == 'user' && element.column == 'salesperson'
          "
          v-bind="{ text: salespersonName }"
          v-bind:is="components[element.component].component"
        ></component>
        <component
          v-else-if="element.component == 'currency'"
          v-bind="{ amount: item[element.column] }"
          v-bind:is="components[element.component].component"
        ></component>
        <component
          v-else-if="element.column == 'odometer'"
          v-bind="{ distance: item.odometer, metric: item.km_miles }"
          v-bind:is="components['distance'].component"
        ></component>
        <component
          v-else
          v-bind="{ text: item[element.column], column: element.column }"
          v-bind:is="components[element.component].component"
        ></component>
      </td>
    </template>
    <td class="lr-col-actions">
      <div class="dropdown">
        <button
          type="button"
          class="lr-row-menu-btn"
          data-toggle="dropdown"
          aria-haspopup="true"
          aria-expanded="false"
          title="More actions"
        >
          <i class="bx bx-dots-horizontal-rounded"></i>
        </button>
        <div class="dropdown-menu dropdown-menu-right lr-row-menu">
          <a class="dropdown-item" @click.prevent="openDeal"
            ><i class="bx bx-show"></i> View deal</a
          >
        </div>
      </div>
    </td>
  </tr>
</template>
<script>
const moment = require("moment");
import { mapGetters, mapActions } from "vuex";

const pascal = (text) =>
  text == null || text === ""
    ? ""
    : String(text)[0].toUpperCase() + String(text).substring(1);

var components = {
  date: {
    name: "Date",
    component: {
      props: { date: { required: false } },
      computed: {
        isEmpty() {
          return this.date == null || this.date == "";
        },
        parseDate() {
          return this.isEmpty ? "" : moment(this.date).format("MMM D, YYYY");
        },
        fullDate() {
          return this.isEmpty ? "" : moment(this.date).format("MMMM Do YYYY");
        },
      },
      template:
        "<span v-if='isEmpty' class='lr-cell-muted'>—</span><span v-else :title='fullDate'>{{parseDate}}</span>",
    },
  },
  text: {
    name: "Text",
    component: {
      props: { text: { required: false }, column: { required: false, default: "" } },
      computed: {
        pascalCase() {
          return pascal(this.text);
        },
        cellClass() {
          if (["vin", "stock_no", "year", "deal_number", "deal_no"].includes(this.column)) return "lr-mono";
          return "";
        },
      },
      template:
        "<span v-if='pascalCase === \"\"' class='lr-cell-muted'>—</span><span v-else :class='cellClass'>{{pascalCase}}</span>",
    },
  },
  phone: {
    name: "Phone",
    component: {
      props: { text: { required: false, default: "" } },
      computed: {
        phoneFormat() {
          var x = this.text == null ? "" : String(this.text);
          x = x.replace(/\D/g, "").match(/(\d{0,3})(\d{0,3})(\d{0,4})/);
          return !x[2] ? x[1] : "(" + x[1] + ") " + x[2] + (x[3] ? "-" + x[3] : "");
        },
      },
      template:
        "<span v-if='phoneFormat === \"\"' class='lr-cell-muted'>—</span><span v-else class='lr-cell-icon'><i class='bx bx-phone-call lr-icon-phone'></i>{{phoneFormat}}</span>",
    },
  },
  email: {
    name: "Email",
    component: {
      props: { text: { required: false } },
      computed: {
        pascalCase() {
          return pascal(this.text);
        },
        showTemplate() {
          return this.text == null || this.text == "" ? false : true;
        },
      },
      template:
        "<span v-if='!showTemplate' class='lr-cell-muted'>—</span><span v-else class='lr-cell-icon'><i class='bx bx-envelope lr-icon-mail'></i>{{pascalCase}}</span>",
    },
  },
  user: {
    name: "User",
    component: {
      props: { text: { required: false } },
      computed: {
        pascalCase() {
          return pascal(this.text);
        },
      },
      template:
        "<span v-if='pascalCase === \"\"' class='lr-cell-muted'>—</span><span v-else>{{pascalCase}}</span>",
    },
  },
  badge: {
    name: "Badge",
    component: {
      props: { text: { required: false } },
      computed: {
        pillClass() {
          switch (this.text) {
            case "Lost":
            case "Cancelled":
              return "lr-pill--red";
            case "Open":
              return "lr-pill--blue";
            case "Delivered":
              return "lr-pill--green";
            default:
              return "lr-pill--gray";
          }
        },
      },
      template:
        "<span v-if='!text' class='lr-cell-muted'>—</span><span v-else class='lr-pill' :class='pillClass'>{{text}}</span>",
    },
  },
  rtl_wh_flag: {
    name: "RTL_WH_Flag",
    component: {
      props: { text: { required: false } },
      computed: {
        RtlWh() {
          return this.text == "0" ? "Retail" : "Wholesale";
        },
      },
      template: "<span>{{RtlWh}}</span>",
    },
  },
  distance: {
    name: "Distance",
    component: {
      props: { distance: { required: true }, metric: { required: false } },
      template:
        "<span v-if='distance == null || distance === \"\"' class='lr-cell-muted'>—</span><span v-else class='lr-mono'>{{distance}} {{metric}}</span>",
    },
  },
  currency: {
    name: "Currency",
    component: {
      props: { amount: { required: true } },
      computed: {
        isEmpty() {
          return this.amount == null || this.amount == "";
        },
        currency() {
          return this.isEmpty
            ? ""
            : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(this.amount);
        },
      },
      template:
        "<span v-if='isEmpty' class='lr-cell-muted'>—</span><span v-else class='lr-mono'>{{currency}}</span>",
    },
  },
};
export default {
  name: "DealItem",
  props: {
    item: Object,
    childCheck: [String, Number],
    allUsers: Array,
  },
  data() {
    let lastViewed = "";
    try {
      lastViewed = sessionStorage.getItem("zd_deal_last_viewed") || "";
    } catch (e) {}
    return {
      checkValue: "0",
      components: components,
      lastViewedId: lastViewed,
    };
  },
  mounted() {
    if (this.isLastViewed) {
      this.$nextTick(() => {
        if (this.$el && this.$el.scrollIntoView) this.$el.scrollIntoView({ block: "center", behavior: "auto" });
      });
    }
  },
  watch: {
    childCheck: {
      // the callback will be called immediately after the start of the observation
      immediate: true,
      handler(val, oldVal) {
        this.checkValue = val;
        this.getCheckValue();
      },
    },
  },
  computed: {
    isLastViewed() {
      return this.lastViewedId !== "" && String(this.item.id) === String(this.lastViewedId);
    },
    ...mapGetters("deal", ["getIds"]),
    ...mapGetters("dealView", ["list"]),
    approverName() {
      return this.$helpers.assigneeName(this.allUsers, this.item.approved_by, "");
    },
    salespersonName() {
      return this.$helpers.assigneeName(this.allUsers, this.item.salesperson, "");
    },
  },
  methods: {
    ...mapActions("deal", ["addId", "removeId"]),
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
    openDeal() {
      this.$router.push({ name: "deal-update", params: { id: this.item.id } });
    },
    getCheckValue() {
      this.checkValue == "1"
        ? this.addId(this.item.id)
        : this.removeId(this.item.id);
    },
  },
};
</script>

<style>
/* list cell styles (.lr-*) are shared with the leads listing, see LeadResponseList.vue */
</style>
