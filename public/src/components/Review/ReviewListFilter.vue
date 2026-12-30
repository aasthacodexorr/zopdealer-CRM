<template>
  <li class="list-filters-item">
    <list-filters
      page="reviews"
      :fields="filterFields"
      :filters="getFilters"
      :on="getFilterState"
      @set="commitFilters"
      @apply="filterEntity"
      @remove="resetFilters"
    ></list-filters>
  </li>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import ListFilters from "../Common/ListFilters.vue";
export default {
  name: "ReviewListFilter",
  data() {
    return {
      entity_plural_label: "Reviews",
      entity_base_filter_api: "/api/business/reviews?all=true",
      entity_listing_attribute: "review_listing",
    };
  },
  components: {
    ListFilters,
  },
  computed: {
    // Filters of the popup (Common/ListFilters.vue)
    filterFields() {
      return [
        { key: "source", label: "Source", placeholder: "All sources", options: this.getSources },
      ];
    },
    ...mapGetters("review", ["getSources"]),
    ...mapGetters("reviewView", [
      "getSearchString",
      "getSearch",
      "getFilters",
      "getFilterState",
    ]),
  },
  methods: {
    ...mapActions("reviewView", [
      "commitViewEntities",
      "commitViewPager",
      "commitSortColumn",
      "commitEntitiesCount",
      "commitCurrentPage",
      "commitRequestUrl",
      "commitFilters",
      "commitFilterState",
    ]),
    resetFilters() {
      this.commitFilters({ name: "source", value: "" });
      if (this.getSearch) {
        Event.fire("search_listing_page");
      } else {
        Event.fire("reset_listing_page");
      }
      this.commitFilterState(false);
    },
    filterEntity() {
      let vm = this;
      let url = window.location.origin;
      url += this.entity_base_filter_api;

      if (this.getSearch) {
        url += `&search=${this.getSearchString}`;
      }

      for (const key in this.getFilters) {
        if (this.getFilters.hasOwnProperty(key)) {
          if (this.getFilters[key]) {
            url += `&zm_${key}[]=${this.getFilters[key]}`;
          }
        }
      }
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: url,
      }).then((response) => {
        this.commitViewEntities(response.data[this.entity_listing_attribute]);
        this.commitRequestUrl(url);

        let pager = response.data.pager;
        pager.next =
          pager.next == null ? null : "/api" + pager.next.split("api")[1];
        pager.previous =
          pager.previous == null
            ? null
            : "/api" + pager.previous.split("api")[1];

        this.commitViewPager(pager);
        this.commitCurrentPage(parseInt(pager.currentPage));
        this.commitEntitiesCount(parseInt(pager.perPage));
        this.commitSortColumn(JSON.parse(JSON.stringify(response.data.sort)));
        this.commitFilterState(true);

        this.$swal({
          showConfirmButton: false,
          icon: "success",
          toast: true,
          timer: 2000,
          position: "bottom",
          title: `${this.entity_plural_label} have been filtered.`,
        });
      });
    },
  },
};
</script>
<style lang="scss">
#filterEntityModel .vs__dropdown-menu {
  max-height: 200px;
}
</style>
