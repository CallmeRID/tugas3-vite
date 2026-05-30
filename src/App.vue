<template>
  <div>
    <nav class="navbar">
      <div class="navbar-brand">
        <div class="logo">🎓</div>
        <div>
          SITTA
          <span class="navbar-subtitle">Universitas Terbuka</span>
        </div>
      </div>
      <div class="nav-links">
        <RouterLink to="/stok">📦 Stok</RouterLink>
        <RouterLink to="/tracking">🚚 Tracking DO</RouterLink>
        <RouterLink to="/order">➕ Buat DO</RouterLink>
      </div>
    </nav>

    <!--
      Semua data disimpan di App.vue sebagai single source of truth.
      Dikirim ke setiap View lewat props agar data selalu sinkron.
    -->
    <RouterView
      :stok="stok"
      :tracking="tracking"
      :upbjj-list="upbjjList"
      :kategori-list="kategoriList"
      :paket-list="paketList"
      :pengiriman-list="pengirimanList"
      @add-item="onAddItem"
      @update-item="onUpdateItem"
      @delete-item="onDeleteItem"
      @add-progress="onAddProgress"
      @order-created="onOrderCreated"
    />

    <footer class="page-footer">
      SITTA – Tugas Praktik 3 · STSI4209 Framework JavaScript · Universitas Terbuka
    </footer>
  </div>
</template>

<script>
import data from './json/dataBahanAjar.json'

export default {
  name: 'App',
  data() {
    return {
      stok:           [...data.stok],
      tracking:       [...data.tracking],
      upbjjList:      data.upbjjList,
      kategoriList:   data.kategoriList,
      paketList:      data.paket,
      pengirimanList: data.pengirimanList
    }
  },
  methods: {
    // ── Event dari StokView ──
    onAddItem(newItem)            { this.stok.push(newItem) },
    onUpdateItem({ index, item }) { this.stok.splice(index, 1, item) },
    onDeleteItem(index)           { this.stok.splice(index, 1) },

    // ── Event dari TrackingView ──
    onAddProgress({ noDO, keterangan, waktu }) {
      const doItem = this.tracking.find(d => d.noDO === noDO)
      if (doItem) {
        doItem.perjalanan.push({ waktu, keterangan })
        doItem.status = 'Dalam Perjalanan'
      }
    },

    // ── Event dari OrderView ──
    // DO baru langsung push ke this.tracking → TrackingView otomatis update
    onOrderCreated(newDO) {
      this.tracking.push(newDO)
      this.$router.push('/tracking')
    }
  }
}
</script>