// Two cards side by side (inventory General and Attachments tabs, Inventory Settings): sticky scroll.
//  - a card that fits on the screen stays at the top while the taller one scrolls
//  - a card taller than the screen scrolls to its end first and stays there
//  - when both are fully scrolled, the page goes on
// Use: call setupStickyCards(row, cards) in mounted (selectors inside this component) and give the
// cards "position: sticky; top: var(--zd-sticky-top, 8px)" in the CSS.
export default {
  methods: {
    setupStickyCards(rowSelector, cardSelector) {
      const row = this.$el.querySelector(rowSelector);
      if (!row) return;
      const cards = row.querySelectorAll(cardSelector);
      // The box that scrolls: the page content when editing, the tab content on Add Inventory,
      // .ivs-scroll on Inventory Settings
      const scroller = [".ivs-scroll", ".tab-content", ".inventory-manage-content-body"]
        .map((selector) => row.closest(selector))
        .find((el) => el && /auto|scroll/.test(getComputedStyle(el).overflowY));

      this._stickyUpdate = () => {
        // The Save bar covers the bottom of the scroll area
        const saveBar = scroller && scroller.querySelector(".inventory-save-bar");
        const viewHeight =
          (scroller ? Math.min(scroller.clientHeight, window.innerHeight) : window.innerHeight) -
          (saveBar ? saveBar.offsetHeight : 0);
        const gap = 8;
        cards.forEach((card) => {
          const top = Math.min(gap, viewHeight - card.offsetHeight - gap);
          card.style.setProperty("--zd-sticky-top", top + "px");
        });
      };
      window.addEventListener("resize", this._stickyUpdate);
      if (window.ResizeObserver) {
        this._stickyObserver = new ResizeObserver(this._stickyUpdate);
        cards.forEach((card) => this._stickyObserver.observe(card));
        if (scroller) this._stickyObserver.observe(scroller);
      }
      this._stickyUpdate();
    },
  },
  beforeUnmount() {
    if (this._stickyUpdate) window.removeEventListener("resize", this._stickyUpdate);
    if (this._stickyObserver) this._stickyObserver.disconnect();
  },
};
