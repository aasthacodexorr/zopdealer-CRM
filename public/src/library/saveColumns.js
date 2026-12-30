import axios from "axios";

// Stores the columns (order + on/off) of a list view.
// path: ".../views/update/<view id>"; columns: the list from the Columns popup (Common/ColumnListModal.vue)
export default function saveColumns(path, columns) {
  const formData = new FormData();
  formData.append("view", JSON.stringify(columns));
  return axios({
    method: "post",
    data: formData,
    headers: { Authorization: "Bearer " + window.$cookies.get("_token") },
    url: window.location.origin + path,
  });
}
