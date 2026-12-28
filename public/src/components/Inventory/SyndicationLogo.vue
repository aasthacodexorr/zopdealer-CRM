<template>
  <!-- the company's logo; if its file is missing: the same logo as on demo, and if there is none, the company's name -->
  <img v-if="step < addresses.length" v-bind="$attrs" :src="addresses[step]" :alt="label" @error="step++" />
  <span v-else class="zd-syn-name" :title="label">
    <svg v-if="isFacebook" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877f2" />
      <path fill="#fff" d="M16.67 15.47 17.2 12h-3.33V9.75c0-.95.47-1.87 1.96-1.87h1.51V4.92s-1.37-.23-2.68-.23c-2.74 0-4.53 1.66-4.53 4.66V12H7.08v3.47h3.05v8.38a12.1 12.1 0 0 0 3.75 0v-8.38h2.79z" />
    </svg>
    <span>{{ label }}</span>
  </span>
</template>

<script>
/* logos used on demo, for companies whose own file is missing on the image server (key = company slug) */
const DEMO_LOGOS = "https://zopsoftware-asset.b-cdn.net/image/40faea6e9c7a3c94d064dbe35e4f245c/";
const BACKUP_LOGOS = {
  facebook: DEMO_LOGOS + "1600372365_ca077696b6eab3396f4a.jpeg",
  kijiji: DEMO_LOGOS + "1600372020_dcb7f245d391beb2d9bd.png",
  autotrader: DEMO_LOGOS + "1600372316_c4c76c793a0550734b14.png",
  autotraderglobal: DEMO_LOGOS + "autotraderglobaly.png",
};

export default {
  name: "SyndicationLogo",
  inheritAttrs: false,
  props: {
    src: { type: String, default: "" },
    label: { type: String, default: "" },
    slug: { type: String, default: "" },
  },
  data() {
    return { step: 0 }; // which address is being tried
  },
  computed: {
    addresses() {
      return [this.src, BACKUP_LOGOS[this.slug]].filter(Boolean);
    },
    isFacebook() {
      return this.slug === "facebook";
    },
  },
  watch: {
    // the address arrives after the page opens: try again with the new one
    src() {
      this.step = 0;
    },
  },
};
</script>

<style lang="scss">
.zd-syn-name {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  max-width: 100%;
  font-size: 15.14px;
  font-weight: 600;
  line-height: 1.2;
  color: #334155;
  svg { flex: 0 0 auto; }
}
</style>
