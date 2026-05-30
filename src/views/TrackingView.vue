<template>
  <div class="main-content">
    <div class="page-header">
      <h1>🚚 Tracking Delivery Order</h1>
      <p>Lacak status pengiriman DO bahan ajar.</p>
    </div>
    <DoTracking
      :data="tracking"
      @add-progress="$emit('add-progress', $event)"
    />
  </div>
</template>

<script>
import DoTracking from '../components/DoTracking.vue'

export default {
  name: 'TrackingView',
  components: { DoTracking },
  // Terima data tracking dari App.vue lewat props
  // Sehingga saat DO baru dibuat, otomatis tampil di sini
  props: {
    tracking: { type: Array, default: () => [] }
  },
  emits: ['add-progress']
}
</script>