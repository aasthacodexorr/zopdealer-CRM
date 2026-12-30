import axios from "axios";
import { emptyGroupValues } from "../../components/Inventory/inventoryFilterGroups";

const namespaced = true;

// Saved filters of the signed-in user in this browser (localStorage)
const savedFiltersKey = () => {
  const user = window.global && window.global.app_metadata;
  return "zd_inventory_saved_filters_" + ((user && user.id) || "guest");
};
const readSavedFilters = () => {
  try {
    const list = JSON.parse(window.localStorage.getItem(savedFiltersKey()));
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
};
// Throws when the browser cannot store it, so "saved" is never shown for a filter that was not saved
const writeSavedFilters = (list) => window.localStorage.setItem(savedFiltersKey(), JSON.stringify(list));

const state = {
  id: 1,
  heading: "Inventories",
  entities: [],
  pager: "",
  sort_column: { created_at: "DESC" },
  load: false,
  number_of_entities: 100,
  current_page: 1,
  request_url: `${window.location.origin}/api/business/user/inventory`,
  current_entity: null,
  search_string: "",
  search: false,
  filter: false,
  compact: false,
  syndication_view_enabled: false,
  active_syndication: [],
  status: ["Instock", "Sold", "Archive", "Unpublished"],
  sub_status: [
    "Available For Sale",
    "Reconditioning",
    "At Auction",
    "Coming Soon",
    "Deal Pending",
    "Delivered",
  ],
  vehicle_type: ["New", "Used", "Demo", "As-is"],
  // Internal tags from Inventory settings (vehicle_default_internal_tags)
  internal_tag: [],
  vehicle_tag: [
    "Certified",
    "Coming Soon",
    "Extended Warranty",
    "Just Arrived",
    "No Accidents",
    "Off Lease",
    "One Owner",
    "On Special",
    "Reduced",
  ],
  inventory_body_types: [
    "ATV",
    "Boat",
    "Car",
    "Commercial EV",
    "Convertible",
    "Commercial",
    "Coupe",
    "Coupe-2-Door",
    "Cargo Van",
    "Dump",
    "Golf Carts EV",
    "Hatchback",
    "Minivan-Van",
    "Motorcycles",
    "Other/Don’t Know",
    "Pickup-Truck",
    "Powersports",
    "Passenger Van",
    "RV",
    "Sedan",
    "SUV",
    "SUV-Crossover",
    "Snowmobiles",
    "Trailer",
    "Truck",
    "Wagon",
  ],
  inventory_makes: [
    "AGT",
    "AM General",
    "AMC",
    "Acura",
    "Alcom Cargo Pro",
    "Alfa Romeo",
    "Aluma",
    "Aston Martin",
    "Atlas Copco",
    "Audi",
    "Austin Healey",
    "BMW",
    "Bayliner",
    "Bentley",
    "Bricklin",
    "Bugatti",
    "Buick",
    "Budd",
    "CJay Trailers",
    "Cadillac",
    "Capacity",
    "Cargo Express",
    "Carrier",
    "Caterpillar",
    "Cedar Rapids",
    "Chevrolet",
    "Chrysler",
    "Club Car",
    "Daewoo",
    "Daihatsu",
    "Datsun",
    "Dodge",
    "Ducati",
    "E-Z-GO",
    "Eagle",
    "Excavating",
    "FIAT",
    "Ferrari",
    "Fisker",
    "Freightliner",
    "Ford",
    "GMC",
    "Genesis",
    "Genix",
    "Geo",
    "HUMMER",
    "Harley-Davidson",
    "Haulin",
    "Heartland",
    "Hino",
    "Honda",
    "Hyundai",
    "Infiniti",
    "International",
    "International Harvester",
    "Isuzu",
    "Jaguar",
    "JC",
    "Jeep",
    "Kawasaki",
    "Kenworth",
    "KLM",
    "Kia",
    "King",
    "Komatsu",
    "Lamborghini",
    "Land Rover",
    "Lexus",
    "Lincoln",
    "Lotus",
    "MACK",
    "MG",
    "MINI",
    "MV",
    "Mack",
    "Maserati",
    "Mastercraft",
    "Maybach",
    "Mazda",
    "McLaren",
    "Mercedes-Benz",
    "Mercury",
    "Mitsubishi",
    "Mobility Ventures",
    "Nissan",
    "Oasis",
    "Oldsmobile",
    "Opel",
    "Other",
    "PJ Trailers",
    "Pace American",
    "Panoz",
    "Peterbilt",
    "Peugeot",
    "Plymouth",
    "Polaris",
    "Pontiac",
    "Porsche",
    "Ram",
    "Rainbow",
    "Reefer",
    "Renault",
    "Roll-off",
    "Rolls-Royce",
    "Saab",
    "Saturn",
    "Scion",
    "Shelby",
    "Smart",
    "Southland",
    "Spyker",
    "Sterling",
    "Stronghaul",
    "Studebaker",
    "Subaru",
    "Suzuki",
    "Taylor",
    "Terex",
    "Tesla",
    "TGB",
    "Thermo King",
    "Thru-Way",
    "Toyota",
    "Trailmobile",
    "Triumph",
    "Utility",
    "Volkswagen",
    "Volvo",
    "Western Star",
    "Yamaha",
    "Yugo",
  ],
  view: [
    {
      header: "PRICE",
      column: "price",
      component: "currency",
      visibility: "1",
    },
    {
      header: "SPECIAL PRICE",
      column: "special_price",
      component: "currency",
      visibility: "1",
    },
    {
      header: "EXT COLOR",
      column: "exterior_color",
      component: "text",
      visibility: "1",
    },
    {
      header: "ODOMETER",
      column: "odometer",
      component: "distance",
      visibility: "1",
    },
    {
      header: "FEATURED",
      column: "feature_listing",
      component: "text",
      visibility: "1",
    },
    {
      header: "TRANSMISSION",
      column: "transmission",
      component: "text",
      visibility: "1",
    },
    {
      header: "BODY TYPE",
      column: "body_type",
      component: "text",
      visibility: "1",
    },
    {
      header: "STATUS",
      column: "status",
      component: "badge",
      visibility: "1",
    },
    {
      header: "TYPE",
      column: "vehicle_type",
      component: "text",
      visibility: "1",
    },
    {
      header: "CREATION DATE",
      column: "created_at",
      component: "date",
      visibility: "1",
    },
    {
      header: "MODIFIED DATE",
      column: "updated_at",
      component: "date",
      visibility: "1",
    },
  ],
  map_columns: [
    {
      header: "VIN Number",
      column: "vin",
      type: "Null Comparision",
    },
    {
      header: "Stock Number",
      column: "stock_no",
      type: "Null Comparision",
    },
    {
      header: "Stock Date",
      column: "stock_date",
      type: "Date Comparision",
    },
    { header: "Status", column: "status", type: "Multi Select" },
    {
      header: "Vehicle Type",
      column: "vehicle_type",
      type: "Multi Select",
    },
    {
      header: "Featured Vehicle",
      column: "feature_listing",
      type: "Single Select",
    },
    {
      header: "Vehicle Tags",
      column: "vehicle_tags",
      type: "Multi Select",
    },
    {
      header: "Days in Stock",
      column: "days_in_stock",
      type: "Numeric Comparision",
    },
    { header: "Odometer", column: "odometer", type: "Null Comparision" },
    { header: "Price", column: "price", type: "Numeric Comparision" },
    {
      header: "Price Visibility",
      column: "hide_price",
      type: "Single Select",
    },
    {
      header: "VIN Visibility",
      column: "vindisplay",
      type: "Single Select",
    },
    {
      header: "Special Price Visibility",
      column: "special_price_on",
      type: "Single Select",
    },
    {
      header: "Visibility",
      column: "visibility",
      type: "Single Select",
    },
    {
      header: "Special Price",
      column: "special_price",
      type: "Numeric Comparision",
    },
    {
      header: "Creation Date",
      column: "created_at",
      type: "Date Comparision",
    },
    {
      header: "Modified Date",
      column: "updated_at",
      type: "Date Comparision",
    },
    {
      header: "Location",
      column: "location",
      type: "Multi Select",
    },
  ],
  available_filters: {},
  filters: {
    year: "",
    make: "",
    model: "",
    status: "",
    sub_status: "",
    vehicle_tags: "",
    internal_tags: "",
    visibility: "",
    // Filter popup (sent as zm_<key>[]; the ones the API does not know yet work once the backend adds them)
    trim: "",
    vehicle_age_min: "",
    vehicle_age_max: "",
    odometer_min: "",
    odometer_max: "",
    body_type: "",
    transmission: "",
    drivetrain: "",
    fuel_type: "",
    exterior_color: "",
    vehicle_type: "",
    location: "",
    dis_min: "",
    dis_max: "",
    stock_date_from: "",
    stock_date_to: "",
    purchase_date_from: "",
    purchase_date_to: "",
    inventory_type: "",
    feature_listing: "",
    // Pricing / Readiness / Ownership / Marketing / Leads tabs (inventoryFilterGroups.js)
    ...emptyGroupValues(),
  },
  // Saved filters of the Filter Inventory popup: [{ id, name, filters, created_at, updated_at }].
  // Kept in this browser, per user, until the backend API is ready (see readSavedFilters).
  saved_filters: [],
};

const getters = {
  list: (state) => state.view,

  getViewId: (state) => state.id,
  getViewTitle: (state) => state.heading,
  getEntities: (state) => state.entities,
  getPager: (state) => state.pager,
  getSortColumn: (state) => state.sort_column,
  getLoadState: (state) => state.load,
  getEntitiesCount: (state) => state.number_of_entities,
  getCurrentPage: (state) => state.current_page,
  getRequestUrl: (state) => state.request_url,
  getCurrentEntity: (state) => state.current_entity,
  getSearchString: (state) => state.search_string,
  getSearch: (state) => state.search,
  getCompact: (state) => state.compact,
  getStatuses: (state) => state.status,
  getSubStatues: (state) => state.sub_status,
  getVehicleTypes: (state) => state.vehicle_type,
  getVehicleTags: (state) => state.vehicle_tag,
  getInternalTags: (state) => state.internal_tag,
  getInventoryMakes: (state) => state.inventory_makes,
  getInventoryBodyTypes: (state) => state.inventory_body_types,
  getAvailableFilters: (state) => state.available_filters,
  getFilters: (state) => state.filters,
  getFilterState: (state) => state.filter,
  getCurrentSyndicationViewStatus: (state) => state.syndication_view_enabled,
  getActiveSyndicationList: (state) => state.active_syndication,
  getAvailableValueMapper: (state) => [
    {
      header: "Status",
      values: state.status,
    },
    {
      header: "Vehicle Type",
      values: state.vehicle_type,
    },
    {
      header: "Vehicle Tags",
      values: state.vehicle_tag,
    },
    {
      header: "Featured Vehicle",
      values: [
        { label: "Featured", value: "1" },
        { label: "Not Featured", value: "0" },
      ],
    },
    {
      header: "VIN Visibility",
      values: [
        { label: "Visible", value: "1" },
        { label: "Hidden", value: "0" },
      ],
    },
    {
      header: "Price Visibility",
      values: [
        { label: "Visible", value: "1" },
        { label: "Hidden", value: "0" },
      ],
    },
    {
      header: "Special Price Visibility",
      values: [
        { label: "ON", value: "1" },
        { label: "OFF", value: "0" },
      ],
    },
    {
      header: "Visibility",
      values: [
        { label: "ON", value: "1" },
        { label: "OFF", value: "0" },
      ],
    },
  ],
  getMapColumns: (state) => state.map_columns,
  getSavedFilters: (state) => state.saved_filters,
};

const actions = {
  async updateView({ commit }, payload) {
    commit("updateList", payload);
  },

  async commitViewId({ commit }, payload) {
    commit("updateViewId", payload);
  },
  async commitViewTitle({ commit }, payload) {
    commit("updateViewTitle", payload);
  },
  async commitViewEntities({ commit }, payload) {
    commit("updateViewEntities", payload);
  },
  async commitViewPager({ commit }, payload) {
    commit("updateViewPager", payload);
  },
  async commitSortColumn({ commit }, payload) {
    commit("updateSortColumn", payload);
  },
  async commitLoadState({ commit }, payload) {
    commit("updateLoadState", payload);
  },
  async commitEntitiesCount({ commit }, payload) {
    commit("updateEntitiesCount", payload);
  },
  async commitCurrentPage({ commit }, payload) {
    commit("updateCurrentPage", payload);
  },
  async commitRequestUrl({ commit }, payload) {
    commit("updateRequestUrl", payload);
  },
  async commitOnlyEntities({ commit }) {
    commit("fetchOnlyEntities");
  },
  async commitCurrentEntity({ commit }, payload) {
    commit("setCurrentEntity", payload);
  },
  async commitSearchState({ commit }, payload) {
    commit("updateSearchState", payload);
  },
  async commitSearchString({ commit }, payload) {
    commit("updateSearchString", payload);
  },
  async commitCompactFlag({ commit }, payload) {
    commit("updateCompactFlag", payload);
  },
  async commitAvailableFilters({ commit }) {
    commit("fetchAvailableFilters");
  },
  async commitFilters({ commit }, payload) {
    commit("updateFilters", payload);
  },
  async commitFilterState({ commit }, payload) {
    commit("updateFilterState", payload);
  },
  async commitInventoryVehicleTags({ commit }) {
    commit("fetchInventoryVehicleTags");
  },
  async commitInventoryMakes({ commit }) {
    commit("fetchInventoryMakes");
  },
  async commitCurrentSyndicationViewStatus({ commit }, payload) {
    commit("updateSyndicationViewStatus", payload);
  },
  async commitActiveSyndicationList({ commit }) {
    commit("fetchActiveSyndicationList");
  },
  // ---- Saved filters ----
  // TODO API: these only save in this browser for now. When the backend API is ready, call it here
  // and commit what it returns (map its keys to { id, name, filters, created_at, updated_at }):
  //   fetch  -> GET  /api/business/inventory/saved-filters
  //   create -> POST /api/business/inventory/saved-filters            { name, filters }
  //   update -> POST /api/business/inventory/saved-filters/update/{id} { name, filters }
  //   delete -> POST /api/business/inventory/saved-filters/delete/{id}
  // Every action returns a Promise, so the popup does not change when the API is added.
  async fetchSavedFilters({ commit }) {
    const list = readSavedFilters();
    commit("setSavedFilters", list);
    return list;
  },
  async createSavedFilter({ commit }, { name, filters }) {
    const now = new Date().toISOString();
    const item = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name,
      filters,
      created_at: now,
      updated_at: now,
    };
    const list = [item, ...readSavedFilters()];
    writeSavedFilters(list);
    commit("setSavedFilters", list);
    return item;
  },
  async updateSavedFilter({ commit }, { id, changes }) {
    const list = readSavedFilters();
    const current = list.find((x) => x.id === id);
    if (!current) throw new Error("Saved filter not found");
    const item = { ...current, ...changes, updated_at: new Date().toISOString() };
    const updated = list.map((x) => (x.id === id ? item : x));
    writeSavedFilters(updated);
    commit("setSavedFilters", updated);
    return item;
  },
  async deleteSavedFilter({ commit }, id) {
    const list = readSavedFilters().filter((x) => x.id !== id);
    writeSavedFilters(list);
    commit("setSavedFilters", list);
  },
};

const mutations = {
  updateList: (state, list) => (state.view = list),
  updateSyndicationViewStatus: (state, syndication_view_enabled) =>
    (state.syndication_view_enabled = syndication_view_enabled),
  updateViewId: (state, id) => (state.id = id),
  updateViewTitle: (state, heading) => (state.heading = heading),
  updateViewEntities: (state, entities) => (state.entities = entities),
  updateViewPager: (state, pager) => (state.pager = pager),
  updateSortColumn: (state, sort_column) => (state.sort_column = sort_column),
  updateLoadState: (state, load) => (state.load = load),
  updateEntitiesCount: (state, number_of_entities) =>
    (state.number_of_entities = number_of_entities),
  updateCurrentPage: (state, current_page) =>
    (state.current_page = current_page),
  updateRequestUrl: (state, request_url) => (state.request_url = request_url),
  setCurrentEntity: (state, current_entity) =>
    (state.current_entity = current_entity),
  updateSearchState: (state, search) => (state.search = search),
  updateSearchString: (state, search_string) =>
    (state.search_string = search_string),
  updateCompactFlag: (state, compact) => (state.compact = compact),
  updateFilterState: (state, filter) => (state.filter = filter),
  updateFilters: (state, filter_obj) =>
    (state.filters[filter_obj.name] = filter_obj.value),
  fetchAvailableFilters: (state) => {
    axios({
      method: "get",
      headers: {
        Authorization: "Bearer " + window.$cookies.get("_token"),
      },
      // status=true: the API also returns the "status" list (used by the filter popup)
      url: window.location.origin + `/api/website/inventory/filters?status=true`,
    })
      .then(({ data }) => {
        state.available_filters = data;
      })
      .catch((e) => {
        console.log(e);
      });
  },
  fetchActiveSyndicationList: (state) => {
    axios({
      method: "get",
      headers: {
        Authorization: "Bearer " + window.$cookies.get("_token"),
      },
      url: `${window.location.origin}/api/business/configurations/active/syndication`,
    })
      .then(({ data }) => {
        for (const key in data) {
          if (data.hasOwnProperty(key)) {
            const element = data[key];
            if (element["key"] == "syndication") {
              state.active_syndication = JSON.parse(element["value"]);

              let hostname = window.location.origin;
              const parts = hostname.split(".");
              hostname = parts.slice(-2).join(".");
              hostname = "https://" + hostname;
              return axios({
                method: "get",
                headers: {
                  Authorization: "Bearer " + window.$cookies.get("_token"),
                },
                url: `${hostname}/api/syndication/companies/all?paginate=false`,
              });
            }
          }
        }
      })
      .then(({ data }) => {
        console.log(data.syndication_companies_list);
        for (const key in state.active_syndication) {
          data.syndication_companies_list.some((x) => {
            if (x["slug"] == state.active_syndication[key]["slug"]) {
              state.active_syndication[key]["image_url"] = x["image_url"];
            }
          });
        }
      })
      .catch((e) => {
        console.log(e);
      });
  },
  fetchOnlyEntities: (state) => {
    if (state.load) {
      axios({
        method: "get",
        headers: {
          Authorization: "Bearer " + window.$cookies.get("_token"),
        },
        url: state.request_url,
      })
        .then((response) => {
          state.entities = response.data.inventory;
          let pager = response.data.pager;
          pager.next =
            pager.next == null ? null : "/api" + pager.next.split("api")[1];
          pager.previous =
            pager.previous == null
              ? null
              : "/api" + pager.previous.split("api")[1];

          state.pager = pager;

          state.current_page = parseInt(pager.currentPage);
          state.number_of_entities = parseInt(pager.perPage);
        })
        .catch(() => {});
    }
  },
  fetchInventoryVehicleTags: async (state) => {
    let request_url =
      window.location.origin + "/api/business/configurations/active/inventory";

    await axios({
      method: "get",
      url: request_url,
      headers: {
        Authorization: "Bearer " + window.$cookies.get("_token"),
      },
    }).then(({ data }) => {
      for (const key in data) {
        if (data.hasOwnProperty(key)) {
          const element = data[key];
          if (element.key == "vehicle_default_vehicle_tags") {
            state.vehicle_tag = JSON.parse(element.value);
          }
          if (element.key == "vehicle_default_internal_tags") {
            try {
              const tags = JSON.parse(element.value);
              state.internal_tag = Array.isArray(tags) ? tags : [];
            } catch (e) {
              state.internal_tag = [];
            }
          }
        }
      }
    });
  },
  fetchInventoryMakes: async (state) => {
    let request_url =
      window.location.origin + "/api/business/configurations/active/inventory";

    await axios({
      method: "get",
      url: request_url,
      headers: {
        Authorization: "Bearer " + window.$cookies.get("_token"),
      },
    }).then(({ data }) => {
      for (const key in data) {
        if (data.hasOwnProperty(key)) {
          const element = data[key];
          if (element.key == "inventory_makes") {
            state.inventory_makes = JSON.parse(element.value);
          } else if (element.key == "inventory_body_types") {
            state.inventory_body_types = JSON.parse(element.value);
          }
        }
      }
    });
  },
  setSavedFilters: (state, list) => (state.saved_filters = list),
};

export default {
  namespaced,
  state,
  getters,
  actions,
  mutations,
};
