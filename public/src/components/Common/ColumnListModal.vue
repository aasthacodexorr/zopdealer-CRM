<template>
  <!--
    "Columns" popup of every list page: switch columns on/off, drag them into order, then Save.
    Works on a copy, so the table changes only after Save; Cancel / close keeps the old columns.
    Usage: <column-list-modal id="grid-list" :columns="list" :save="saveColumns" />
           opened with data-toggle="modal" data-target="#grid-list"
    columns: [{ header, column, visibility: "1" | "0", ... }]
    save(columns): stores them, must return a Promise (rejected = popup stays open)
  -->
  <div :id="id" ref="modal" class="modal fade text-left zd-cols" tabindex="-1" role="dialog" :aria-labelledby="id + '-title'" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" role="document">
      <div class="modal-content">
        <div class="zd-cols__header">
          <div>
            <h4 class="zd-cols__title" :id="id + '-title'">Columns</h4>
            <p class="zd-cols__sub">Choose what to show and drag to change the order.</p>
          </div>
          <button type="button" class="zd-cols__close" data-dismiss="modal" aria-label="Close"><i class="bx bx-x"></i></button>
        </div>
        <div class="zd-cols__bar">
          <span class="zd-cols__count"><b>{{ shownCount }}</b> of {{ draft.length }} shown</span>
          <button type="button" class="zd-cols__link" :disabled="shownCount === draft.length" @click="showAll">Show all</button>
        </div>
        <div class="modal-body zd-cols__body">
          <draggable tag="ul" class="zd-cols__list" :list="draft" :animation="150" handle=".zd-cols__handle" ghost-class="is-ghost" item-key="header">
            <template #item="{ element, index }">
              <li class="zd-cols__item" :class="{ 'is-off': !isOn(element) }">
                <span class="zd-cols__handle" title="Drag to change the order"><i class="bx bx-grid-vertical"></i></span>
                <label class="zd-cols__row" :for="id + '_' + index">
                  <span class="zd-cols__name">{{ label(element.header) }}</span>
                  <input :id="id + '_' + index" v-model="element.visibility" type="checkbox" class="zd-cols__input" true-value="1" false-value="0" />
                  <span class="zd-cols__switch"></span>
                </label>
              </li>
            </template>
          </draggable>
        </div>
        <div class="zd-cols__footer">
          <span v-if="!shownCount" class="zd-cols__hint">Keep at least one column on.</span>
          <button type="button" class="btn zd-cols__btn zd-cols__btn--ghost" data-dismiss="modal">Cancel</button>
          <button type="button" class="btn btn-primary zd-cols__btn" :disabled="saving || !shownCount" @click="onSave">{{ saving ? "Saving..." : "Save" }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import draggable from "vuedraggable";

// Short names that stay in capitals
const CAPS = ["VIN", "ID", "ODO", "URL", "DVI", "VDP", "MSRP", "KM", "RO", "PO", "SMS", "UUID", "RT-WHL", "HST", "GST", "PST"];

const copy = (value) => JSON.parse(JSON.stringify(value || []));

export default {
  name: "ColumnListModal",
  components: { draggable },
  props: {
    id: { type: String, default: "grid-list" },
    columns: { type: Array, default: () => [] },
    save: { type: Function, required: true },
  },
  data() {
    return { draft: copy(this.columns), saving: false };
  },
  computed: {
    shownCount() {
      return this.draft.filter(this.isOn).length;
    },
  },
  watch: {
    // The view finished loading while the popup is open: show its columns, unless something was changed already
    columns(now) {
      if (JSON.stringify(this.draft) === this.opened) this.reset(now);
    },
  },
  mounted() {
    // Every opening starts from the saved columns
    window.$(this.$refs.modal).on("show.bs.modal", () => this.reset(this.columns));
  },
  beforeUnmount() {
    window.$(this.$refs.modal).off("show.bs.modal");
  },
  methods: {
    reset(columns) {
      this.draft = copy(columns);
      this.opened = JSON.stringify(this.draft);
    },
    isOn(element) {
      return String(element.visibility) === "1";
    },
    label(header) {
      return String(header || "")
        .split(" ")
        .map((word) => (CAPS.includes(word.toUpperCase()) ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
        .join(" ");
    },
    showAll() {
      this.draft.forEach((element) => (element.visibility = "1"));
    },
    close() {
      window.$(this.$refs.modal).modal("hide");
    },
    async onSave() {
      // Nothing changed: nothing to send
      if (JSON.stringify(this.draft) === JSON.stringify(this.columns)) {
        this.close();
        return;
      }
      this.saving = true;
      try {
        await this.save(copy(this.draft));
        this.close();
        this.$swal({ showConfirmButton: false, icon: "success", toast: true, timer: 2000, position: "bottom", title: "Columns saved" });
      } catch (err) {
        console.error("Save columns error:", err);
        this.$swal({ showConfirmButton: false, icon: "error", toast: true, timer: 3000, position: "bottom", title: "Could not save the columns. Please try again." });
      }
      this.saving = false;
    },
  },
};
</script>

<style lang="scss">
.zd-cols {
  font-family: var(--zd-font-family);

  .modal-dialog { max-width: 440px; }
  .modal-content { border: 0; border-radius: 14px; overflow: hidden; box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24); }

  &__header { flex: 0 0 auto; display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 16px 20px 14px; background: #fff; }
  &__title { margin: 0; font-family: inherit; font-size: 18px; font-weight: 700; line-height: 1.3; color: #0f172a; letter-spacing: 0; }
  &__sub { margin: 2px 0 0; font-size: 13.12px; line-height: 1.4; color: #64748b; }
  &__close { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; margin: -2px -6px 0 0; padding: 0; border: 0; border-radius: 8px; background: transparent; color: #64748b; font-size: 22px; cursor: pointer;
    &:hover { background: #f1f5f9; color: #0f172a; } }

  &__bar { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; min-height: 40px; padding: 0 20px; background: #f5f7fb; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; }
  &__count { font-size: 13.12px; color: #475569;
    b { font-weight: 700; color: #0f172a; } }
  &__link { padding: 0; border: 0; background: transparent; color: #2563eb; font-size: 13.12px; font-weight: 600; cursor: pointer;
    &:hover:not(:disabled) { text-decoration: underline; }
    &:disabled { color: #94a3b8; cursor: default; } }

  .modal-body.zd-cols__body { padding: 8px 12px; background: #fff; }
  &__list { margin: 0; padding: 0; list-style: none; }
  &__item { display: flex; align-items: center; min-height: 40px; border-radius: 8px; background: #fff; transition: background .12s ease;
    &:hover { background: #f5f7fb;
      .zd-cols__handle { color: #475569; } }
    &.is-ghost { background: #eaf1ff; box-shadow: inset 0 0 0 1px #93b4f8; }
    &.is-off .zd-cols__name { color: #64748b; font-weight: 400; } }
  &__handle { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 40px; color: #b6c0ce; font-size: 18px; cursor: grab;
    &:active { cursor: grabbing; } }
  &__row { flex: 1 1 auto; min-width: 0; position: relative; display: flex; align-items: center; gap: 12px; height: 40px; margin: 0; padding: 0 8px 0 2px; text-transform: none; letter-spacing: 0; cursor: pointer; }
  &__name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14.13px; font-weight: 500; color: #0f172a; }

  &__input { position: absolute; width: 1px; height: 1px; opacity: 0; }
  &__switch { flex: 0 0 auto; position: relative; width: 34px; height: 20px; border-radius: 999px; background: #cbd5e1; transition: background .15s ease;
    &::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(15, 23, 42, .25); transition: transform .15s ease; } }
  &__input:checked + &__switch { background: #16a34a;
    &::after { transform: translateX(14px); } }
  &__input:focus-visible + &__switch { box-shadow: 0 0 0 3px rgba(37, 99, 235, .25); }

  &__footer { flex: 0 0 auto; display: flex; align-items: center; justify-content: flex-end; gap: 10px; padding: 12px 20px; background: #fff; border-top: 1px solid #e2e8f0; }
  &__hint { margin-right: auto; font-size: 13.12px; color: #dc2626; }
  /* Same blue as the main buttons on every page (Add Inventory, Create New Lead) */
  .btn.zd-cols__btn { display: inline-flex; align-items: center; justify-content: center; min-width: 84px; height: 36px; padding: 0 18px; border: 1px solid #2563eb !important; border-radius: 8px; background: #2563eb !important; color: #fff !important; font-size: 14.13px; font-weight: 600; line-height: 1; box-shadow: none !important;
    &:hover:not(:disabled) { background: #1d4ed8 !important; border-color: #1d4ed8 !important; }
    &:disabled { opacity: .55; cursor: default; } }
  .btn.zd-cols__btn--ghost { border-color: #d5dce6 !important; background: #fff !important; color: #0f172a !important;
    &:hover:not(:disabled) { background: #f5f7fb !important; border-color: #cbd5e1 !important; } }
}
</style>
