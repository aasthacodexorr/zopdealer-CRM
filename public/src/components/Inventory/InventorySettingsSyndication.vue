<template>
  <div
    role="tabpanel"
    class="tab-pane"
    id="syndication-setting"
    aria-labelledby="ivs-tab-syndication"
  >
    <div class="ivs-head">
      <div>
        <h2 class="ivs-title">Syndication</h2>
        <p class="ivs-sub">Turn each company on or off by default.</p>
      </div>
    </div>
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
                      class="bx bx-dots-vertical-rounded font-medium-3 dropdown-toggle nav-hide-arrow cursor-pointer"
                      data-toggle="dropdown"
                      aria-haspopup="true"
                      aria-expanded="false"
                      role="menu"
                    ></span>
                    <div
                      class="dropdown-menu dropdown-menu-right"
                      x-placement="bottom-end"
                      style="
                        position: absolute;
                        will-change: transform;
                        top: 0px;
                        left: 0px;
                        transform: translate3d(19px, 19px, 0px);
                      "
                    >
                      <a
                        class="dropdown-item"
                        style="cursor: pointer;"
                        @click.prevent="
                          changeStatus(syndication_company.slug, '1')
                        "
                        >Enabled</a
                      >
                      <a
                        class="dropdown-item"
                        style="cursor: pointer;"
                        @click.prevent="
                          changeStatus(syndication_company.slug, '0')
                        "
                        >Disabled</a
                      >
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
