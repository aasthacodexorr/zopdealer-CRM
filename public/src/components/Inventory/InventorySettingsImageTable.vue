<template>
  <div class="ivs-card">
    <div class="ivs-card-head">
      <h4>{{ header }}</h4>
      <button v-if="canUpload" type="button" class="btn btn-primary ivs-head-btn" @click="$emit('upload')">
        <i class="bx bx-plus"></i>Upload Image
      </button>
    </div>
    <div class="ivs-table-wrap">
          <table class="ivs-table">
            <thead>
              <tr>
                <th style="width: 90px">Image</th>
                <th>File Name</th>
                <th v-if="type == 'static'">Index</th>
                <th>Status</th>
                <th class="ivs-col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!images || !images.length">
                <td :colspan="type == 'static' ? 5 : 4" class="ivs-hint">No images to show.</td>
              </tr>
              <tr v-for="image in images" :key="`image_${type}_${image.id}`">
                <td>
                  <img :src="parseAbsoluteOrRelativeUrl(image.image_url)" class="ivs-thumb" alt="" />
                </td>
                <td class="ivs-file">
                  {{
                    image.image_url.substring(
                      image.image_url.lastIndexOf("/") + 1
                    )
                  }}
                </td>
                <td v-if="type == 'static'">{{ image.index }}</td>
                <td>
                  <span class="ivs-pill" :class="image.active == '1' ? 'ivs-pill--on' : 'ivs-pill--off'">{{
                    image.active == "1" ? "Enabled" : "Disabled"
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
                      <a v-if="image.active == '1'" class="dropdown-item" @click.prevent="changeActivation(image.id, '0')"><i class="bx bx-block"></i>Disable</a>
                      <a v-if="image.active != '1' && type !== 'overlay'" class="dropdown-item" @click.prevent="changeActivation(image.id, '1')"><i class="bx bx-check-circle"></i>Enable</a>
                      <a class="dropdown-item is-danger" @click.prevent="deleteImage(image.id)"><i class="bx bx-trash"></i>Delete</a>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
    </div>
          <div
            class="dataTables_paginate paging_simple_numbers text-right"
            id="table-extended-transactions_paginate"
          >
            <ul class="pagination">
              <li
                style="cursor: pointer; padding-right: 0.2em"
                class="paginate_button page-item previous"
                @click="paginationWithUrl(pager.previous)"
                :class="{ disabled: pager.previous == null }"
                id="table-extended-transactions_previous"
              >
                <a
                  aria-controls="table-extended-transactions"
                  data-dt-idx="0"
                  tabindex="0"
                  class="page-link"
                  >&lt;</a
                >
              </li>
              <li
                style="cursor: pointer; padding-right: 0.2em"
                class="paginate_button page-item"
                :class="{ active: n === page }"
                v-show="n >= page - 1 && n <= page + 1"
                v-for="n in pager.pageCount"
                :key="'nav_id' + n"
              >
                <a
                  aria-controls="table-extended-transactions"
                  @click="pagination(n)"
                  :data-dt-idx="n"
                  tabindex="0"
                  class="page-link"
                  >{{ n }}</a
                >
              </li>
              <li
                style="cursor: pointer; padding-right: 0.2em"
                class="paginate_button page-item next"
                :class="{ disabled: pager.next == null }"
                id="table-extended-transactions_next"
              >
                <a
                  aria-controls="table-extended-transactions"
                  @click="paginationWithUrl(pager.next)"
                  data-dt-idx="3"
                  tabindex="0"
                  class="page-link"
                  >&gt;</a
                >
              </li>
            </ul>
          </div>
  </div>
</template>
<script>
import Toast from "../../library/Toast";

export default {
  props: {
    type: String,
    canUpload: { type: Boolean, default: false }, // shows Upload Image in the card heading
  },
  emits: ["upload"],
  name: "InventorySettingsImageTable",
  data() {
    return {
      images: [],
      pager: {},
      page: 1,
    };
  },
  computed: {
    header() {
      if (this.type == "static") {
        return "Static Images";
      } else if (this.type == "placeholder") {
        return "Placeholder Images";
      } else {
        return "Overlay Images";
      }
    },
  },
  methods: {
    parseAbsoluteOrRelativeUrl(image_url) {
      return this.$helpers.parseAbsoluteOrRelativeUrl(
        window.global.cdn,
        image_url
      );
    },
    imagesList() {
      let request_url =
        window.location.origin + "/api/business/image?type=" + this.type;
      axios({
        method: "get",
        url: request_url,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
          // 'X-Requested-With' : 'XMLHttpRequest',
        },
      }).then(({ data }) => {
        this.images = data.images;
        this.pager = data.pager;
        this.pager.next =
          this.pager.next == null
            ? null
            : "/api" + this.pager.next.split("api")[1];
        this.pager.previous =
          this.pager.previous == null
            ? null
            : "/api" + this.pager.previous.split("api")[1];
      });
    },
    paginationWithUrl(url) {
      const vm = this;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        this.images = response.data.images;
        this.pager = response.data.pager;
        this.page = this.pager.currentPage;
        this.pager.next =
          this.pager.next == null
            ? null
            : "/api" + this.pager.next.split("api")[1];
        this.pager.previous =
          this.pager.previous == null
            ? null
            : "/api" + this.pager.previous.split("api")[1];
      });
    },
    pagination(n) {
      const vm = this;
      let url = window.location.origin;
      url += "/api/business/image?type=" + this.type + "&page=";
      url += n;

      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        this.images = response.data.images;
        this.pager = response.data.pager;
        this.page = this.pager.currentPage;
        this.pager.next =
          this.pager.next == null
            ? null
            : "/api" + this.pager.next.split("api")[1];
        this.pager.previous =
          this.pager.previous == null
            ? null
            : "/api" + this.pager.previous.split("api")[1];
      });
    },
    changeActivation(id, value) {
      const vm = this;

      let message = "Changing the status...";
      const toast = new Toast(message);
      toast.fire();

      let url = window.location.origin;
      url += `/api/business/image/active/`;
      url += id;

      let formData = new FormData();
      formData.append("active", value);

      axios({
        method: "post",
        data: formData,
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      })
        .then(({ data }) => {
          toast.success(data.success);
          toast.close();

          this.pagination(this.page);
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
    deleteImage(id) {
      const vm = this;

      let message = "Deleting image...";
      const toast = new Toast(message);
      toast.fire();

      let url = window.location.origin;
      url += `/api/business/image/delete/`;
      url += id;
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      })
        .then(({ data }) => {
          toast.success(data.success);
          toast.close();

          if (this.page == 1) {
            this.pagination(this.page);
          } else if (this.page > 1) {
            if (this.images.length == 1) {
              this.pagination(this.page - 1);
            } else {
              this.pagination(this.page);
            }
          }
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
  },
  created() {
    this.imagesList();
    if (this.type == "static") {
      Event.listen("refresh.images.static", (data) => {
        this.pagination(1);
      });
    } else if (this.type == "overlay") {
      Event.listen("refresh.images.overlay", (data) => {
        this.pagination(1);
      });
    } else if (this.type == "placeholder") {
      Event.listen("refresh.images.placeholder", (data) => {
        this.pagination(1);
      });
    }
  },
};
</script>
