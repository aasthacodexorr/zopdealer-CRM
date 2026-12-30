// For v-select "calculate-position" in a popup: the list opens outside the popup, so the popup never scrolls.
// It opens upwards when there is no room below
export default function positionDropdown(dropdownList, component) {
  const toggle = component.$refs.toggle || component.$el;
  const rect = toggle.getBoundingClientRect();
  const maxHeight = 220;
  const spaceBelow = window.innerHeight - rect.bottom;
  const openUp = spaceBelow < maxHeight + 12 && rect.top > spaceBelow;
  dropdownList.style.position = "fixed";
  dropdownList.style.left = rect.left + "px";
  dropdownList.style.width = rect.width + "px";
  dropdownList.style.maxHeight = maxHeight + "px";
  dropdownList.style.overflowY = "auto";
  dropdownList.style.zIndex = "1060";
  if (openUp) {
    dropdownList.style.top = "auto";
    dropdownList.style.bottom = window.innerHeight - rect.top + 2 + "px";
  } else {
    dropdownList.style.bottom = "auto";
    dropdownList.style.top = rect.bottom + 2 + "px";
  }
}
