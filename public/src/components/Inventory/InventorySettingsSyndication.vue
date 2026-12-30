<template>
  <div
    role="tabpanel"
    class="tab-pane"
    id="syndication-setting"
    aria-labelledby="ivs-tab-syndication"
  >
    <div class="ivs-scroll">
      <div class="ivs-card">
        <div class="ivs-table-wrap">
          <table id="table-extended-transactions" class="ivs-table">
            <thead>
              <tr>
                <th style="width: 170px">Company</th>
                <th>Label</th>
                <th>Default</th>
                <th class="ivs-col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="syndication_company in active_syndication"
                :key="syndication_company.id"
              >
                <td>
                  <syndication-logo
                    class="ivs-logo"
                    :src="checkForImageUrlOfSyndication(syndication_company.slug)"
                    :label="syndication_company.label"
                    :slug="syndication_company.slug"
                  />
                </td>
                <td class="ivs-strong">{{ syndication_company.label }}</td>
                <td>
                  <span class="ivs-pill" :class="syndication_company.status == '1' ? 'ivs-pill--on' : 'ivs-pill--off'">{{
                    syndication_company.status == "1" ? "Enabled" : "Disabled"
                  }}</span>
                </td>
                <td class="ivs-col-actions">
                  <div class="dropdown">
                    <span
                      class="bx bx-dots-vertical-rounded dropdown-toggle nav-hide-arrow ivs-menu-btn"
                      data-toggle="dropdown"
                      aria-haspopup="true"
                      aria-expanded="false"
                      role="menu"
                    ></span>
                    <!-- Only what can change now: Disable when enabled, Enable when disabled -->
                    <div class="dropdown-menu dropdown-menu-right ivs-menu">
                      <a v-if="syndication_company.status == '1'" class="dropdown-item" @click.prevent="changeStatus(syndication_company.slug, '0')"><i class="bx bx-block"></i>Disable</a>
                      <a v-if="syndication_company.status != '1'" class="dropdown-item" @click.prevent="changeStatus(syndication_company.slug, '1')"><i class="bx bx-check-circle"></i>Enable</a>
                    </div>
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
import Toast from "../../library/Toast";

import SyndicationLogo from "./SyndicationLogo.vue";

export default {
  name: "InventorySettingsSyndication",
  components: { SyndicationLogo },
  data() {
    return {
      errors: [],
      page: 1,
      number_of_items: 10,
      main_domain: "",
      syndication_companies_list: [], // a list from the start: the rows can load before it
      active_syndication: "",
      pager: "",
      global: window.global,
    };
  },
  methods: {
    changeStatus(slug, flag) {
      let message = "Saving changes for syndication company ...";
      const toast = new Toast(message);
      toast.fire();

      const vm = this;
      let formData = new FormData();

      formData.append("status", flag);

      axios({
        method: "post",
        data: formData,
        url:
          window.location.origin +
          `/api/syndication/companies/update/status/${slug}`,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          "Content-Type": "multipart/form-data",
        },
      })
        .then(({ data }) => {
          toast.success(data.success);
          toast.close();
          vm.activeSyndication();
        })
        .catch((error) => {
          let returnObj = error.response.data;
          for (const key in returnObj) {
            if (returnObj.hasOwnProperty(key)) {
              const element = returnObj[key];
              toast.fail(element);
            }
          }

          toast.close();
        });
    },
    checkForImageUrlOfSyndication(slug) {
      const vm = this;
      let response = "";
      if (this.active_syndication.length > 0) {
        this.syndication_companies_list.some((x) => {
          if (x["slug"] == slug) {
            response = this.$helpers.parseAbsoluteOrRelativeUrl(window.global.cdn, x["image_url"]);
          }
        });
      }
      return response;
    },
    activeSyndication() {
      let vm = this;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url:
          window.location.origin +
          "/api/business/configurations/active/syndication",
      }).then(({ data }) => {
        for (const key in data) {
          if (data.hasOwnProperty(key)) {
            const element = data[key];
            if (element["key"] == "syndication") {
              this.active_syndication = JSON.parse(element["value"]);
            }
          }
        }
      });
    },
    syndicationCompanyList() {
      let vm = this;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: this.main_domain + "/api/syndication/companies/all?paginate=false",
      }).then((response) => {
        vm.$data.syndication_companies_list =
          response.data.syndication_companies_list;
        vm.$data.pager = response.data.pager;
      });
    },
  },
  mounted() {
    const main_domain = psl.parse(window.location.host);
    this.main_domain = "https://" + main_domain.domain;
    this.syndicationCompanyList();
    this.activeSyndication();
  },
};
</script>

<style lang="scss" scoped></style>
