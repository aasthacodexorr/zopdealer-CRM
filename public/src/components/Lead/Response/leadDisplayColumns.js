// Builds the columns shown in the lead list from the saved view columns:
// first/last name -> one "NAME" column, year/make/model -> "VEHICLE OF INTEREST".
const NAME_COLUMNS = ["first_name", "last_name"];
const VEHICLE_COLUMNS = ["year", "make", "model"];
// Shown inside the vehicle column (stock #), not as their own columns
const HIDDEN_COLUMNS = ["vin", "stock_no"];

export function buildDisplayColumns(list) {
  const visible = (list || []).filter((c) => c.visibility == "1");
  const out = [];
  let nameDone = false;
  let vehicleDone = false;
  visible.forEach((c) => {
    if (HIDDEN_COLUMNS.includes(c.column)) {
      return;
    }
    if (NAME_COLUMNS.includes(c.column)) {
      if (!nameDone) {
        nameDone = true;
        out.push({
          header: "NAME",
          column: "name",
          sortKey: "first_name",
          component: "name",
          visibility: "1",
        });
      }
    } else if (VEHICLE_COLUMNS.includes(c.column)) {
      if (!vehicleDone) {
        vehicleDone = true;
        out.push({
          header: "VEHICLE OF INTEREST",
          column: "vehicle",
          sortKey: "year",
          component: "vehicle",
          visibility: "1",
        });
      }
    } else {
      out.push(c);
    }
  });
  return out;
}
