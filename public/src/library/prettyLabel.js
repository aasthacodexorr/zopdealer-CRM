// Labels saved in ALL CAPS are shown as "Title Case" (short codes like ABS / TMPS stay capital)
export default function prettyLabel(text) {
  const t = String(text == null ? "" : text);
  if (!t || t !== t.toUpperCase() || !/[A-Z]/.test(t)) return t;
  const keep = ["ABS", "TMPS", "TPMS", "VIN", "VIN#", "MFG", "MFR", "USA", "RIN", "DL", "SRS", "AWD", "4WD", "FWD", "RWD", "DOT", "LED", "HID", "PDF", "AC", "A/C", "HVAC", "OEM", "RPM", "ID", "N/A", "LF", "RF", "LR", "RR", "TD", "TPA", "TPB"];
  const small = ["OF", "AND", "OR", "THE", "A", "AN", "TO", "IN", "ON", "AT", "BY", "FOR"];
  return t
    .split(" ")
    .map((w, i) => {
      if (keep.includes(w)) return w;
      const lw = w.toLowerCase();
      if (i > 0 && small.includes(w)) return lw;
      return lw.replace(/(^|[\/&(-])([a-z])(?!\))/g, (m, a, b) => a + b.toUpperCase());
    })
    .join(" ");
}
