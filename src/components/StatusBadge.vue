<template>
  <div class="badge-wrapper" @mouseenter="showTooltip = true" @mouseleave="showTooltip = false">
    <span class="badge" :class="statusObj.cls">{{ statusObj.label }}</span>
    <!-- v-show: tooltip catatanHTML saat hover (mouse event) -->
    <div class="badge-tooltip" v-show="showTooltip && catatan">
      <span v-html="catatan"></span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StatusBadge',
  props: {
    qty:     { type: Number, required: true },
    safety:  { type: Number, required: true },
    catatan: { type: String, default: '' }
  },
  data() {
    return { showTooltip: false }
  },
  computed: {
    statusObj() {
      if (this.qty === 0)         return { label: '⛔ Kosong',  cls: 'badge-kosong' }
      if (this.qty < this.safety) return { label: '⚠️ Menipis', cls: 'badge-menipis' }
      return                             { label: '✅ Aman',    cls: 'badge-aman' }
    }
  }
}
</script>
