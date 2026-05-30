<template>
  <div class="main-content">
    <div class="page-header">
      <h1>📦 Stok Bahan Ajar</h1>
      <p>Kelola ketersediaan bahan ajar seluruh UT Daerah.</p>
    </div>
    <StokTable
      :items="stok"
      :upbjj-list="upbjjList"
      :kategori-list="kategoriList"
      @add-item="$emit('add-item', $event)"
      @update-item="$emit('update-item', $event)"
      @delete-item="$emit('delete-item', $event)"
    />
  </div>
</template>

<script>
import StokTable from '../components/StokTable.vue'

export default {
  name: 'StokView',
  components: { StokTable },
  // Terima data dari App.vue lewat props
  props: {
    stok:         { type: Array, default: () => [] },
    upbjjList:    { type: Array, default: () => [] },
    kategoriList: { type: Array, default: () => [] }
  },
  emits: ['add-item', 'update-item', 'delete-item']
}
</script>