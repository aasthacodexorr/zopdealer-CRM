<template>
  <tr :id="'dvi_' + item.id" :class="{ 'is-selected': checkValue == '1', 'row-last-viewed': isLastViewed }">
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
          aria-label="Select DVI"
        />
        <span class="lr-custom-chk-box"></span>
      </label>
    </td>
    <template v-for="element in list">
      <td
        style="cursor: pointer"
        :key="element.header"
        @click.prevent="openDVI"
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
            v-else-if="
              element.component == 'user' && element.column == 'assignee'
            "
            v-bind="{ text: assigneeName }"
            v-bind:is="components[element.component].component"
          ></component>
          <component
            v-else-if="element.column == 'issues_count'"
            v-bind="{ text: item[element.column] }"
            v-bind:is="components['numericBadge'].component"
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
          <a class="dropdown-item" @click.prevent="openDVI"
            ><i class="bx bx-show"></i> View DVI</a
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
  badge: {
    name: "Badge",
    component: {
      props: {
        text: {
          required: true,
        },
      },
      computed: {
        pillClass() {
          switch (this.text) {
            case "INCOMPLETE":
              return "lr-pill--red";
            case "ARCHIVE":
              return "lr-pill--amber";
            case "COMPLETE":
              return "lr-pill--green";
            default:
              return "lr-pill--gray";
          }
        },
        label() {
          return this.text ? this.text.charAt(0) + this.text.substring(1).toLowerCase() : "";
        },
      },
      template:
        "<span v-if='!text' class='lr-cell-muted'>—</span><span v-else class='lr-pill' :class='pillClass'>{{label}}</span>",
    },
  },
  distance: {
    name: "Distance",
    component: {
      props: {
        distance: {
          required: true,
        },
        metric: {
          required: false,
        },
      },
      template:
        "<span v-if='!distance' class='lr-cell-muted'>—</span><span v-else>{{distance}} {{metric}}</span>",
    },
  },
  numericBadge: {
    name: "NumericBadge",
    component: {
      props: {
        text: {
          required: true,
        },
      },
      template:
        "<span v-if='text > 0' class='lr-pill lr-pill--red'>{{text}}</span><span v-else class='lr-cell-muted'>—</span>",
    },
  },
};
export default {
  name: "DVIItem",
  props: {
    item: Object,
    childCheck: [String, Number],
    allUsers: Array,
  },
  data() {
    let lastViewed = "";
    try {
      lastViewed = sessionStorage.getItem("zd_dvi_last_viewed") || "";
    } catch (e) {}
    return {
      checkValue: "0",
      components: components,
      lastViewedId: lastViewed,
    };
  },
  mounted() {
    // coming back from the detail page: bring the opened row into view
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
    /* "Cancel Selection" empties the store, so untick this row as well */
    isChosen(chosen) {
      if (!chosen && this.checkValue == "1") this.checkValue = "0";
    },
  },
  computed: {
    ...mapGetters("dVI", ["getIds"]),
    ...mapGetters("dVIView", ["list"]),
    isLastViewed() {
      return this.lastViewedId !== "" && String(this.item.id) === String(this.lastViewedId);
    },
    isChosen() {
      return this.getIds.includes(this.item.id);
    },
    /** The snapshot icon sits in the first column that is shown */
    firstVisibleHeader() {
      const first = this.list.find((element) => element.visibility == "1");
      return first ? first.header : "";
    },
    assigneeName() {
      return this.$helpers.assigneeName(this.allUsers, this.item.assignee, "");
    },
  },
  methods: {
    ...mapActions("dVI", ["addId", "removeId"]),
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
        ? this.addId(this.item.id)
        : this.removeId(this.item.id);
    },
    openDVI() {
      this.$router.push({ name: "dvi-update", params: { id: this.item.id } });
    },
    showSnapshot() {
      this.$helpers.gTagClickEvent(
        this,
        "zd_action",
        "snapshot",
        "dvi_snapshot",
        ""
      );

      Event.fire("change_selected_dvi_id_for_snapshot", this.item.id);
    },
  },
};
</script>

<style>
/* list cell styles (.lr-*) are shared with the leads listing, see LeadResponseList.vue */
</style>
