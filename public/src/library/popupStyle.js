/*
  One look for every question popup ($swal) of the panel, same as Common/ConfirmDialog.vue:
  icon, short title, message below, then Cancel and the action button on the right.

  The pages keep calling $swal({ text, confirmButtonText, cancelButtonText, ... }) as before. This only
  changes how it is shown: the answer the page gets back is not changed. Styles: ".zd-swal" in app.scss.
  - Toasts (toast: true) and popups without a question are left alone.
  - Deleting / removing gets a red button, everything else a blue one.
*/

const DANGER = /^(delete|remove|empty|reset)\b|\bpermanently\b|\birreversible\b|\bwill delete\b|\bwant to delete\b/i;
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// "Please confirm if you want to delete the deals." -> title "Delete the deals?"
// "It cannot be sent again. Do you want to proceed?" -> title "Do you want to proceed?", the rest as message
export const splitText = (text, isInput = false) => {
  const full = String(text).trim();

  const please = full.match(/^Please confirm if you (?:want|would like) to ([\s\S]+)$/i);
  if (please) {
    const [, action, message = ""] = please[1].match(/^([\s\S]+)\.\s+(\S[\s\S]*)$/) || [null, please[1]];
    return { title: capital(action.replace(/[.?]\s*$/, "")) + "?", message };
  }

  const first = full.match(/^([^?]+\?)\s+(\S[\s\S]*)$/);
  if (first) return { title: first[1], message: first[2] };

  const last = full.match(/^([\s\S]+[.!])\s+([^.!?]+\?)$/);
  if (last) return { title: last[2], message: last[1] };

  if (isInput || /\?$/.test(full) || /^are you sure/i.test(full)) return { title: full, message: "" };
  return { title: "Please note", message: full };
};

export const isQuestion = (options) =>
  !!options && typeof options === "object" && !options.toast && (!!options.showCancelButton || !!options.input);

export const popupStyle = (options) => {
  if (!isQuestion(options)) return options;

  const styled = { ...options };
  if (options.text && !options.title && !options.titleText && !options.html) {
    const { title, message } = splitText(options.text, !!options.input);
    styled.titleText = title; // plain text, never HTML: it can hold a customer's name
    styled.text = message;
  }

  const title = styled.titleText || styled.title || "";
  const danger = DANGER.test(title) || DANGER.test(options.text || "") || options.confirmButtonColor === "#ef4444";
  if (danger && /^(confirm|confirm delete)$/i.test(options.confirmButtonText || "")) {
    styled.confirmButtonText = (title.match(/^(delete|remove|reset)\b/i) || ["Delete"])[0];
  }

  const own = typeof options.customClass === "string" ? { popup: options.customClass } : options.customClass || {};
  const deletes = danger && /delete|empty/i.test(`${title} ${options.text || ""}`);
  const icon = deletes ? "bx-trash" : danger ? "bx-error" : options.input === "password" ? "bx-lock-alt" : title === "Please note" ? "bx-info-circle" : "bx-question-mark";
  delete styled.confirmButtonColor;
  delete styled.cancelButtonColor;

  return {
    icon: "question",
    iconHtml: `<i class="bx ${icon}"></i>`,
    showCloseButton: true,
    reverseButtons: true, // Cancel on the left, the action on the right
    buttonsStyling: false,
    ...styled,
    customClass: {
      ...own,
      container: ["zd-swal-wrap", own.container].filter(Boolean).join(" "),
      popup: ["zd-swal", danger ? "zd-swal--danger" : "", own.popup].filter(Boolean).join(" "),
    },
  };
};
