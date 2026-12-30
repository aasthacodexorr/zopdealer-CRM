<template>
  <!-- Loading placeholder of the General tab. It uses the same card and column classes as the real form,
       so it follows the same layout on every screen size. Only grey bars: no real inputs or toggles. -->
  <div class="gs" aria-hidden="true">
    <div class="zd-vi-row">
      <!-- Vehicle Details -->
      <div class="zd-vi-box zd-vi-left">
        <div class="card-header border-line-bottom-title"><span class="gs-bar gs-title"></span></div>
        <div class="zd-vi zd-vi-body">
          <div class="zd-vd-cols">
            <div v-for="column in ['a', 'b']" :key="column" class="zd-vd-col" :class="`zd-vd-col--${column}`">
              <template v-for="(width, index) in labels[column]" :key="index">
                <span class="zd-l gs-bar gs-label" :style="{ width: width + '%' }"></span>
                <span class="gs-bar gs-field"></span>
              </template>
            </div>
          </div>
        </div>
      </div>
      <!-- Pricing & Financing, Tags -->
      <div class="zd-vi-right">
        <div class="zd-vi-box">
          <div class="card-header border-line-bottom-title"><span class="gs-bar gs-title"></span></div>
          <div class="zd-vi zd-vi-body">
            <div>
              <span class="gs-bar gs-label" style="width: 60px"></span>
              <div class="gs-line">
                <span class="gs-bar gs-field gs-field--big"></span>
                <span class="gs-bar gs-field gs-field--big"></span>
              </div>
            </div>
            <div class="gs-two">
              <span v-for="width in [84, 62, 50, 72]" :key="width" class="gs-bar gs-label" :style="{ width: width + '%' }"></span>
            </div>
          </div>
        </div>
        <div class="zd-vi-box">
          <div class="card-header border-line-bottom-title"><span class="gs-bar gs-title" style="width: 60px"></span></div>
          <div class="zd-vi zd-vi-body">
            <div v-for="n in 2" :key="n">
              <span class="gs-bar gs-label" style="width: 90px; margin-bottom: 8px"></span>
              <span class="gs-bar gs-field"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- Title and description -->
    <div class="zd-vi-box gs-wide">
      <div class="card-header border-line-bottom-title"><span class="gs-bar gs-title"></span></div>
      <div class="gs-text">
        <span v-for="width in [96, 88, 92, 60]" :key="width" class="gs-bar gs-label" :style="{ width: width + '%' }"></span>
      </div>
    </div>
    <!-- Features -->
    <div class="zd-vi-box gs-wide">
      <div class="card-header border-line-bottom-title"><span class="gs-bar gs-title"></span></div>
      <div class="gs-tiles"><span v-for="n in 16" :key="n" class="gs-bar gs-tile"></span></div>
    </div>
  </div>
</template>

<script>
export default {
  name: "InventoryManageGeneralSkeleton",
  data() {
    return {
      // Label widths (%) of the two Vehicle Details columns, one per row
      labels: {
        a: [80, 58, 48, 72, 78, 66, 54, 70, 60, 50],
        b: [70, 62, 44, 84, 56, 76, 60, 66, 52, 74],
      },
    };
  },
};
</script>

<style lang="scss">
/* The real form stays in place (so editors and sliders measure correctly) but fully hidden while loading */
#general-block-list.zd-gen-loading {
  position: relative;
  pointer-events: none;
  > *:not(.gs) {
    opacity: 0 !important;
  }
}

#general-block-list .gs {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 5;

  .gs-bar {
    display: block;
    border-radius: 8px;
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
    background-size: 200% 100%;
    animation: gs-shimmer 1.4s ease-in-out infinite;
  }
  .gs-title { width: 150px; height: 19px; border-radius: 6px; }
  .gs-label { height: 13px; border-radius: 6px; }
  .zd-l.gs-label { justify-self: end; }
  .gs-field { height: 34px; }
  .gs-field--big { flex: 1 1 0; }
  .gs-line { display: flex; gap: 10px; margin-top: 8px; }
  .gs-two {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 34px 16px;
    padding: 8px 0 14px;
  }
  .gs-wide { margin-bottom: 0.85rem; }
  .gs-text { display: flex; flex-direction: column; gap: 14px; padding: 18px; }
  .gs-tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
    gap: 10px;
    padding: 18px;
  }
  .gs-tile { height: 104px; border-radius: 12px; }
}

/* Phone: one column, so the bars keep a normal width */
@media (max-width: 575.98px) {
  #general-block-list.tab-pane .gs .zd-vi.zd-vi-body {
    .zd-vd-col--b { display: none; }
  }
}

@keyframes gs-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
@media (prefers-reduced-motion: reduce) {
  #general-block-list .gs .gs-bar { animation: none; }
}
</style>
