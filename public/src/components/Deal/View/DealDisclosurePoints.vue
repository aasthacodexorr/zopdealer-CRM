<template>
  <!-- The deal's disclosure as points. It is saved as one text, the points divided by a space and a new line.
       On the paperwork they follow each other in one paragraph, because the box there is small (PDFFillerAbstract.php) -->
  <!-- One text box: the points, then the line to write the next one. A click on its empty part starts writing -->
  <div class="ddp" :class="{ 'is-off': disabled }" @click.self="$refs.draft && $refs.draft.focus()">
    <ul v-if="points.length" class="ddp-list" ref="list">
      <li v-for="(point, i) in points" :key="i" :class="{ 'is-editing': editing === i }">
        <textarea
          v-if="editing === i"
          ref="edit"
          rows="1"
          aria-label="Edit disclosure"
          :value="point"
          @input="write(i, $event.target)"
          @keydown.enter.prevent="$event.target.blur()"
          @keydown.esc.stop="undoEdit"
          @blur="finishEdit"
        ></textarea>
        <template v-else>
          <span v-if="disabled" class="ddp-text">{{ point }}</span>
          <button v-else type="button" class="ddp-text" title="Click to edit" @click="startEdit(i)">{{ point }}</button>
          <button v-if="!disabled" type="button" class="ddp-x" title="Remove" :aria-label="'Remove: ' + point" @click="remove(i)"><i class="bx bx-x"></i></button>
        </template>
      </li>
    </ul>
    <p v-else-if="disabled" class="ddp-none">No disclosures added.</p>

    <div v-if="!disabled" class="ddp-new" :class="{ 'is-next': points.length }">
      <textarea
        ref="draft"
        rows="1"
        aria-label="Write a disclosure"
        :placeholder="points.length ? 'Write another disclosure' : 'Write a disclosure'"
        :value="draft"
        @input="writeDraft($event.target)"
        @keydown.enter.prevent="addDraft"
        @blur="addDraft"
      ></textarea>
      <button v-if="draft.trim()" type="button" @mousedown.prevent @click="addDraft">Add</button>
    </div>
  </div>
</template>

<script>
const clean = (text) => String(text || "").replace(/\s+/g, " ").trim();
const lines = (text) => String(text || "").split(/\r?\n|\r/).map(clean).filter(Boolean);

export default {
  name: "DealDisclosurePoints",
  props: {
    value: { type: String, default: "" },
    templates: { type: Array, default: () => [] }, // texts of the disclosure templates
    disabled: { type: Boolean, default: false },
  },
  emits: ["change"],
  data() {
    return { points: [], draft: "", editing: -1 };
  },
  watch: {
    value() {
      const before = this.points.length;
      this.read();
      if (this.points.length > before) this.showLast(); // added from Use Template
    },
    templates() {
      if (!this._touched) this.read();
    },
  },
  created() {
    this.read();
  },
  methods: {
    showLast() {
      this.$nextTick(() => {
        if (this.$refs.list) this.$refs.list.scrollTop = this.$refs.list.scrollHeight;
      });
    },
    read() {
      const now = lines(this.value).join("\n");
      if (this._touched && now === this._sent) return; // our own change coming back
      this._touched = false;
      this.points = this.split(this.value);
      this._shown = this.points.join("\n");
      this.draft = "";
      this.editing = -1;
    },
    // Older deals have several templates in one line: a template inside a line becomes its own point.
    // Only how it is shown; the saved text changes when the user changes something.
    split(text) {
      const known = [...new Set(this.templates.map(clean))].filter((t) => t.length > 20).sort((a, b) => b.length - a.length);
      const cut = (line) => {
        const found = known.find((t) => line.includes(t));
        if (!found || found === line) return line ? [line] : [];
        const at = line.indexOf(found);
        return [...cut(line.slice(0, at).trim()), found, ...cut(line.slice(at + found.length).trim())];
      };
      return lines(text).reduce((all, line) => all.concat(cut(line)), []);
    },
    send() {
      const text = [...this.points, this.draft].map(clean).filter(Boolean).join("\n");
      if (text === (this._touched ? this._sent : this._shown)) return;
      this._touched = true;
      this._sent = text;
      this.$emit("change", text.replace(/\n/g, " \n"));
    },
    grow(el) {
      if (!el) return;
      el.style.height = "auto";
      el.style.height = el.scrollHeight + "px";
    },
    // several lines pasted at once become several points
    writeDraft(el) {
      this.draft = el.value;
      this.grow(el);
      this.send();
    },
    addDraft() {
      const added = lines(this.draft);
      if (!added.length) return;
      this.points = this.points.concat(added);
      this.draft = "";
      this.send();
      this.$nextTick(() => {
        if (this.$refs.draft) this.$refs.draft.style.height = "";
      });
      this.showLast();
    },
    startEdit(i) {
      this._before = this.points[i];
      this.editing = i;
      this.$nextTick(() => {
        const el = [].concat(this.$refs.edit || [])[0];
        if (!el) return;
        this.grow(el);
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      });
    },
    write(i, el) {
      this.points.splice(i, 1, el.value);
      this.grow(el);
      this.send();
    },
    undoEdit() {
      if (this.editing < 0) return;
      this.points.splice(this.editing, 1, this._before);
      this.editing = -1;
      this.send();
    },
    finishEdit() {
      if (this.editing < 0) return;
      const i = this.editing;
      this.editing = -1;
      this.points.splice(i, 1, ...lines(this.points[i])); // an emptied point goes away
      this.send();
    },
    remove(i) {
      this.points.splice(i, 1);
      this.send();
    },
  },
};
</script>

<style lang="scss">
.ddp {
  /* 230px high at least, takes the free height of the card, and scrolls inside when there are more points */
  display: flex; flex-direction: column; gap: 2px; flex: 1 1 230px; min-height: 0; padding: 6px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff;
  font-size: 14.13px; line-height: 1.45; color: #0f172a; cursor: text;
  &:focus-within { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12); }
  &.is-off { background: #f8fafc; cursor: default; }
  textarea {
    display: block; width: 100%; min-height: 31px; margin: 0; padding: 5px 6px; border: 0; border-radius: 6px; background: transparent; font: inherit; color: inherit;
    resize: none; overflow: hidden; outline: 0;
    &::placeholder { color: #64748b; }
  }
  .ddp-list {
    flex: 0 1 auto; min-height: 0; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 2px; overflow-y: auto;
    /* always visible, so it is clear that there are more points below */
    &::-webkit-scrollbar { width: 6px; }
    &::-webkit-scrollbar-thumb { border-radius: 3px; background: #cbd5e1; }
    li {
      position: relative; flex: 0 0 auto; display: flex; align-items: flex-start; gap: 4px; padding-left: 16px;
      &.is-editing textarea { background: #eff6ff; }
    }
  }
  .ddp-list li::before, .ddp-new.is-next::before { content: ""; position: absolute; left: 5px; top: 13px; width: 6px; height: 6px; border-radius: 50%; background: #2563eb; }
  .ddp-text { flex: 1 1 auto; min-width: 0; padding: 5px 6px; border: 0; border-radius: 6px; background: transparent; font: inherit; color: inherit; text-align: left; overflow-wrap: anywhere; }
  button.ddp-text { cursor: text; &:hover, &:focus { background: #f1f5f9; outline: 0; } }
  .ddp-x {
    flex: 0 0 auto; width: 26px; height: 26px; margin-top: 2px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 6px; background: transparent; color: #64748b; cursor: pointer;
    i { font-size: 18px; }
    &:hover, &:focus { background: #fef2f2; color: #b91c1c; outline: 0; }
  }
  .ddp-none { flex: 0 0 auto; margin: 0; padding: 5px 6px; font-family: inherit; font-size: 13.12px; color: #475569; }
  .ddp-new {
    position: relative; flex: 0 0 auto; display: flex; align-items: flex-end; gap: 6px;
    &.is-next { padding-left: 16px; &::before { background: #cbd5e1; } }
    textarea { max-height: 130px; overflow-y: auto; }
    button { flex: 0 0 auto; height: 31px; padding: 0 12px; border: 0; border-radius: 6px; background: #2563eb; color: #fff; font: inherit; font-weight: 600; cursor: pointer; &:hover { background: #1d4ed8; } }
  }
}
</style>
