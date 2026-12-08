<template>
  <!--
    Common confirm popup (small, theme colours). Meant to replace the SweetAlert confirms across the project over time.
    Usage:
      <confirm-dialog ref="confirmDialog" />
      this.$refs.confirmDialog
        .open({ title: "Delete saved filter?", message: "...", confirmText: "Delete" })
        .then((ok) => { if (ok) ... });
    Buttons: Cancel on the left, the action (Delete) on the right.
  -->
  <teleport to="body">
    <transition name="zd-confirm-fade">
      <div v-if="visible" class="zd-confirm-overlay" @mousedown.self="answer(false)">
        <div
          class="zd-confirm"
          role="alertdialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          @keydown.esc.stop.prevent="answer(false)"
        >
          <button type="button" class="zd-confirm__close" title="Close" @click="answer(false)">
            <i class="bx bx-x"></i>
          </button>

          <div class="zd-confirm__icon" :class="'is-' + options.variant">
            <i class="bx" :class="options.icon"></i>
          </div>

          <h5 :id="titleId" class="zd-confirm__title">{{ options.title }}</h5>
          <p v-if="options.message" class="zd-confirm__message">{{ options.message }}</p>

          <div class="zd-confirm__actions">
            <button type="button" class="zd-confirm__btn zd-confirm__btn--cancel" @click="answer(false)">
              {{ options.cancelText }}
            </button>
            <button
              ref="confirmButton"
              type="button"
              class="zd-confirm__btn"
              :class="'zd-confirm__btn--' + options.variant"
              @click="answer(true)"
            >
              {{ options.confirmText }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script>
let uid = 0;

const DEFAULTS = {
  title: "Are you sure?",
  message: "",
  confirmText: "Delete",
  cancelText: "Cancel",
  // danger (red) or primary (blue)
  variant: "danger",
  icon: "bx-trash",
};

export default {
  name: "ConfirmDialog",
  data() {
    uid += 1;
    return {
      visible: false,
      options: { ...DEFAULTS },
      resolver: null,
      titleId: "zd-confirm-title-" + uid,
    };
  },
  methods: {
    // Opens the popup; resolves true (confirmed) or false (cancelled / closed)
    open(options = {}) {
      if (this.resolver) this.resolver(false);
      this.options = { ...DEFAULTS, ...options };
      this.visible = true;
      document.addEventListener("keydown", this.onKeydown, true);
      this.$nextTick(() => {
        if (this.$refs.confirmButton) this.$refs.confirmButton.focus();
      });
      return new Promise((resolve) => {
        this.resolver = resolve;
      });
    },
    answer(confirmed) {
      if (!this.visible) return;
      this.visible = false;
      document.removeEventListener("keydown", this.onKeydown, true);
      const resolve = this.resolver;
      this.resolver = null;
      if (resolve) resolve(confirmed);
    },
    // Esc closes only this popup, not the Bootstrap modal behind it
    onKeydown(e) {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        this.answer(false);
      }
    },
  },
  beforeUnmount() {
    this.answer(false);
  },
};
</script>

<style lang="scss">
.zd-confirm-overlay {
  position: fixed;
  inset: 0;
  z-index: 1070;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.45);
}

.zd-confirm {
  position: relative;
  width: 100%;
  max-width: 380px;
  background: #ffffff;
  border-radius: 14px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
  padding: 22px 22px 18px;
  text-align: center;
  font-family: inherit;

  &__close {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 28px;
    height: 28px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #64748b;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;

    i {
      font-size: 20px;
    }

    &:hover {
      background: #f1f5f9;
      color: #0f172a;
    }
  }

  &__icon {
    width: 48px;
    height: 48px;
    margin: 0 auto 12px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;

    i {
      font-size: 24px;
    }

    &.is-danger {
      background: #fee2e2;
      color: #dc2626;
    }

    &.is-primary {
      background: #dbeafe;
      color: #2563eb;
    }
  }

  &__title {
    margin: 0 0 6px;
    font-size: 16px;
    font-weight: 700;
    color: #0f172a;
  }

  /* Full text, wrapped */
  &__message {
    margin: 0;
    font-size: 13px;
    line-height: 1.5;
    color: #475569;
    word-break: break-word;
  }

  /* Cancel on the left, the action on the right */
  &__actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 18px;
  }

  &__btn {
    min-width: 92px;
    height: 36px;
    padding: 0 16px;
    border-radius: 8px;
    border: 1px solid transparent;
    font-size: 13.5px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;

    &--cancel {
      background: #ffffff;
      border-color: #cbd5e1;
      color: #334155;

      &:hover {
        background: #f8fafc;
      }
    }

    &--danger {
      background: #ef4444;
      color: #ffffff;

      &:hover {
        background: #dc2626;
      }
    }

    &--primary {
      background: #2563eb;
      color: #ffffff;

      &:hover {
        background: #1d4ed8;
      }
    }

    &:focus-visible {
      outline: 2px solid #93c5fd;
      outline-offset: 2px;
    }
  }
}

.zd-confirm-fade-enter-active,
.zd-confirm-fade-leave-active {
  transition: opacity 0.15s ease;
}

.zd-confirm-fade-enter-from,
.zd-confirm-fade-leave-to {
  opacity: 0;
}
</style>
