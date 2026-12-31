// Two cards side by side (inventory General and Attachments tabs): sticky scroll.
//  - a card that fits on the screen stays at the top while the taller one scrolls
//  - a card taller than the screen scrolls to its end first and stays there
//  - when both are fully scrolled, the page goes on
// On a page where the whole window scrolls (deal page), pass what stays over it:
//   setupStickyCards(row, cards, { header: "selector", footer: "selector", gap: 12 })
//   (header can name several bars; --zd-header-height is the height of the first one)
// Use: call setupStickyCards(row, cards) in mounted (selectors inside this component) and give the
// cards "position: sticky; top: var(--zd-sticky-top, 8px)" in the CSS.
export default {
  methods: {
    setupStickyCards(rowSelector, cardSelector, page = null) {
      const row = this.$el.querySelector(rowSelector);
      if (!row) return;
      const cards = row.querySelectorAll(cardSelector);
      // The box that scrolls: the page content when editing, the tab content on Add Inventory
      const scroller = [".tab-content", ".inventory-manage-content-body"]
        .map((selector) => row.closest(selector))
        .find((el) => el && /auto|scroll/.test(getComputedStyle(el).overflowY));

      this._stickyUpdate = () => {
        // The Save bar covers the bottom of the scroll area
        const saveBar = scroller && scroller.querySelector(".inventory-save-bar");
        const viewHeight =
          (scroller ? Math.min(scroller.clientHeight, window.innerHeight) : window.innerHeight) -
          (saveBar ? saveBar.offsetHeight : 0);
        const heights = (selector) => (selector ? [...document.querySelectorAll(selector)].map((el) => el.offsetHeight) : []);
        const headers = heights(page && page.header);
        const header = headers.reduce((sum, height) => sum + height, 0);
        const footer = heights(page && page.footer).reduce((sum, height) => sum + height, 0);
        if (headers.length) this.$el.style.setProperty("--zd-header-height", headers[0] + "px");
        const gap = (page && page.gap) || 8;
        cards.forEach((card) => {
          const top = header + Math.min(gap, viewHeight - header - footer - card.offsetHeight - gap);
          card.style.setProperty("--zd-sticky-top", top + "px");
        });
      };
      window.addEventListener("resize", this._stickyUpdate);
      if (window.ResizeObserver) {
        this._stickyObserver = new ResizeObserver(this._stickyUpdate);
        cards.forEach((card) => this._stickyObserver.observe(card));
        if (scroller) this._stickyObserver.observe(scroller);
        if (page) document.querySelectorAll(page.header).forEach((el) => this._stickyObserver.observe(el));
      }
      this._stickyUpdate();
    },
  },
  beforeUnmount() {
    if (this._stickyUpdate) window.removeEventListener("resize", this._stickyUpdate);
    if (this._stickyObserver) this._stickyObserver.disconnect();
  },
};
