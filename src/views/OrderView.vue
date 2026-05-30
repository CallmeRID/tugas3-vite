<template>
  <div class="main-content">
    <div class="page-header">
      <h1>➕ Buat Delivery Order Baru</h1>
      <p>Buat DO baru untuk pengiriman bahan ajar.</p>
    </div>
    <OrderForm
      :paket="paketList"
      :ekspedisi="pengirimanList"
      :existing-count="tracking.length"
      @created="$emit('order-created', $event)"
    />
  </div>
</template>

<script>
import OrderForm from '../components/OrderForm.vue'

export default {
  name: 'OrderView',
  components: { OrderForm },
  // Terima data dari App.vue lewat props
  props: {
    paketList:      { type: Array, default: () => [] },
    pengirimanList: { type: Array, default: () => [] },
    tracking:       { type: Array, default: () => [] }
  },
  emits: ['order-created']
}
</script>