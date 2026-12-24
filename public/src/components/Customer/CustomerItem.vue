<template>
  <tr :id="'customer_' + item.id" :class="{ 'is-selected': checkValue == '1', 'row-last-viewed': isLastViewed }">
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
      <td
        style="cursor: pointer"
        :key="element.header"
        @click.prevent="openCustomer"
        v-if="element.visibility == '1'"
      >
        <span class="lr-lead-cell">
          <button
            v-if="element.header == firstVisibleHeader"
            type="button"
            class="lr-snapshot-btn"
            title="View snapshot of details"
            @click.prevent.stop="showSnapshot()"
          >
            <i class="bx bx-search-alt"></i>
          </button>
          <component
            v-if="element.component == 'date'"
            v-bind="{ date: item[element.column] }"
            v-bind:is="components[element.component].component"
          ></component>
          <component
            v-else-if="element.component == 'user'"
            v-bind="{ text: assigneeName }"
            v-bind:is="components[element.component].component"
          ></component>
          <component
            v-else
            v-bind="{ text: item[element.column] }"
            v-bind:is="components[element.component].component"
          ></component>
        </span>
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
          <a class="dropdown-item" @click.prevent="showSnapshot"
            ><i class="bx bx-search-alt"></i> Quick view</a
          >
          <a class="dropdown-item" @click.prevent="openCustomer"
            ><i class="bx bx-show"></i> View customer</a
          >
        </div>
      </div>
    </td>
  </tr>
</template>
<script>
const moment = require("moment");
import { mapGetters, mapActions } from "vuex";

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
            : this.text[0].toUpperCase() + this.text.substring(1);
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
          var x = x.replace(/\D/g, "").match(/(\d{0,3})(\d{0,3})(\d{0,4})/);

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
            : this.text[0].toUpperCase() + this.text.substring(1);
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
      props: {
        text: {
          required: false,
        },
      },
      computed: {
        pascalCase() {
          return this.text == null || this.text == ""
            ? ""
            : this.text[0].toUpperCase() + this.text.substring(1);
        },
      },
      template:
        "<span v-if='pascalCase === \"\"' class='lr-cell-muted'>—</span><span v-else>{{pascalCase}}</span>",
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
        "<span><span class='badge badge-light-success'>{{text}}</span></span>",
    },
  },
};
export default {
  name: "CustomerItem",
  props: {
    item: Object,
    childCheck: String,
    allUsers: Array,
  },
  data() {
    let lastViewed = "";
    try {
      lastViewed = sessionStorage.getItem("zd_customer_last_viewed") || "";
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
    ...mapGetters("customer", ["getIds"]),
    ...mapGetters("customerView", ["list"]),
    isLastViewed() {
      return this.lastViewedId !== "" && String(this.item.id) === String(this.lastViewedId);
    },
    firstVisibleHeader() {
      const first = this.list.find((element) => element.visibility == "1");
      return first ? first.header : "";
    },
    assigneeName() {
      return this.$helpers.assigneeName(this.allUsers, this.item.assignee, "");
    },
  },
  methods: {
    ...mapActions("customer", ["addCustomerId", "removeCustomerId"]),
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
        ? this.addCustomerId(this.item.id)
        : this.removeCustomerId(this.item.id);
    },
    openCustomer() {
      this.$router.push({ name: "customer-update", params: { id: this.item.id } });
    },
    showSnapshot() {
      this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "snapshot",
        "customer_snapshot",
        ""
      );

      Event.fire("change_selected_customer_id_for_snapshot", this.item.id);
    },
  },
};
</script>

<style>
/* list cell styles (.lr-*) are shared with the leads listing, see LeadResponseList.vue */
</style>
