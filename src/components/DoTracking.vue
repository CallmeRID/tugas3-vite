<template>
  <div>
    <!-- SEARCH BAR -->
    <div class="card" style="margin-bottom:18px;">
      <div class="card-body">
        <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;">
          <div style="flex:1;min-width:200px;">
            <label style="font-size:.8rem;font-weight:600;color:var(--text-muted);display:block;margin-bottom:4px;">
              🔍 Cari berdasarkan Nomor DO atau NIM
            </label>
            <!--
              Keyboard event handler:
              Enter → cari, Esc → reset
            -->
            <input
              class="form-control"
              v-model="searchQuery"
              placeholder="DO2025-001 atau 123456789"
              @keydown="onSearchKeydown"
            />
          </div>
          <button class="btn btn-primary" @click="doSearch">🔍 Cari</button>
          <button class="btn btn-reset"   @click="resetSearch">↺ Reset</button>
        </div>
        <p style="font-size:.75rem;color:var(--text-muted);margin-top:6px;">
          💡 Tekan
          <kbd style="background:#eee;padding:1px 5px;border-radius:3px;">Enter</kbd> untuk mencari,
          <kbd style="background:#eee;padding:1px 5px;border-radius:3px;">Esc</kbd> untuk reset.
        </p>
      </div>
    </div>

    <!-- TABEL DO -->
    <div class="card">
      <div class="card-header">
        <h2>Daftar Delivery Order</h2>
        <span style="font-size:.82rem;color:var(--text-muted);">{{ filteredList.length }} DO</span>
      </div>

      <div v-if="filteredList.length > 0">
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>No</th><th>Nomor DO</th><th>NIM</th><th>Nama</th>
                <th>Ekspedisi</th><th>Tgl Kirim</th><th>Total</th><th>Status</th><th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              <!-- v-for zero-based index -->
              <tr v-for="(item, index) in filteredList" :key="item.noDO">
                <td>{{ index + 1 }}</td>
                <td><span class="code-cell" v-text="item.noDO"></span></td>
                <td><span class="code-cell">{{ item.nim }}</span></td>
                <td><strong>{{ item.nama }}</strong></td>
                <td>{{ item.ekspedisi }}</td>
                <!-- formatTanggal method -->
                <td>{{ formatTanggal(item.tanggalKirim) }}</td>
                <!-- formatRupiah method -->
                <td><strong>{{ formatRupiah(item.total) }}</strong></td>
                <td>
                  <span class="badge" :class="getStatusClass(item.status)">
                    <span v-if="item.status === 'Terkirim'">✅ Terkirim</span>
                    <span v-else-if="item.status === 'Dalam Perjalanan'">🚚 Dalam Perjalanan</span>
                    <span v-else>🕐 {{ item.status }}</span>
                  </span>
                </td>
                <!-- mouse click event handler -->
                <td><button class="btn btn-info btn-sm" @click="viewDetail(item)">🔍 Detail</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-else class="empty-state">
        <div class="empty-icon">📭</div>
        <p v-if="searchQuery && searchDone">
          Tidak ada DO dengan kata kunci <strong>{{ searchQuery }}</strong>.
        </p>
        <p v-else>Belum ada Delivery Order. Buat DO baru di tab <strong>Buat DO</strong>.</p>
      </div>
    </div>

    <!-- MODAL DETAIL DO -->
    <AppModal
      :show="selectedDO !== null"
      :title="'🔍 Detail: ' + (selectedDO ? selectedDO.noDO : '')"
      @close="closeDetail">

      <div v-if="selectedDO">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
          <div>
            <div style="font-size:.75rem;font-weight:600;color:var(--text-muted);">NIM</div>
            <div v-text="selectedDO.nim" style="font-family:'DM Mono',monospace;font-weight:600;"></div>
          </div>
          <div>
            <div style="font-size:.75rem;font-weight:600;color:var(--text-muted);">Nama</div>
            <div>{{ selectedDO.nama }}</div>
          </div>
          <div>
            <div style="font-size:.75rem;font-weight:600;color:var(--text-muted);">Paket</div>
            <div>{{ selectedDO.paket }}</div>
          </div>
          <div>
            <div style="font-size:.75rem;font-weight:600;color:var(--text-muted);">Total</div>
            <div style="font-weight:700;color:var(--primary-dark);">{{ formatRupiah(selectedDO.total) }}</div>
          </div>
          <div>
            <div style="font-size:.75rem;font-weight:600;color:var(--text-muted);">Tgl Kirim</div>
            <div>{{ formatTanggal(selectedDO.tanggalKirim) }}</div>
          </div>
          <div>
            <div style="font-size:.75rem;font-weight:600;color:var(--text-muted);">Status</div>
            <span class="badge" :class="getStatusClass(selectedDO.status)">{{ selectedDO.status }}</span>
          </div>
        </div>

        <hr class="divider" />

        <!-- Timeline — v-for name-based index (idx) -->
        <div style="font-size:.85rem;font-weight:700;color:var(--primary-dark);margin-bottom:10px;">📍 Riwayat Perjalanan</div>
        <div class="timeline">
          <div class="timeline-item" v-for="(step, idx) in selectedDO.perjalanan" :key="idx">
            <div class="timeline-dot"></div>
            <div class="timeline-time" v-text="step.waktu"></div>
            <div class="timeline-desc">{{ step.keterangan }}</div>
          </div>
        </div>

        <hr class="divider" />

        <!-- Form tambah progress -->
        <div style="font-size:.85rem;font-weight:700;color:var(--primary-dark);margin-bottom:8px;">➕ Tambah Progress</div>
        <div style="display:flex;gap:8px;">
          <input
            class="form-control"
            v-model="newKeterangan"
            placeholder="Keterangan status terbaru..."
            style="flex:1;"
            @keyup.enter="addProgress"
          />
          <button class="btn btn-primary btn-sm" @click="addProgress">Tambah</button>
        </div>
        <span class="form-error" v-show="progressError">{{ progressError }}</span>
        <p style="font-size:.74rem;color:var(--text-muted);margin-top:4px;">
          💡 Tekan <kbd style="background:#eee;padding:1px 4px;border-radius:3px;">Enter</kbd> untuk menambah.
        </p>
      </div>

      <template #footer>
        <button class="btn btn-secondary" @click="closeDetail">Tutup</button>
      </template>
    </AppModal>

    <!-- TOAST -->
    <div class="toast" v-show="notif.show" :class="notif.type">{{ notif.message }}</div>
  </div>
</template>

<script>
import AppModal from './AppModal.vue'

export default {
  name: 'DoTracking',
  components: { AppModal },
  props: {
    data: { type: Array, default: () => [] }
  },
  emits: ['add-progress'],

  data() {
    return {
      searchQuery:   '',
      searchDone:    false,
      selectedDO:    null,
      newKeterangan: '',
      progressError: '',
      notif: { show: false, message: '', type: '' }
    }
  },

  computed: {
    filteredList() {
      if (!this.searchQuery.trim() || !this.searchDone) return this.data
      const q = this.searchQuery.trim().toLowerCase()
      return this.data.filter(d =>
        d.noDO.toLowerCase().includes(q) || d.nim.toLowerCase().includes(q)
      )
    }
  },

  methods: {
    // Keyboard event handler: Enter → cari, Esc → reset
    onSearchKeydown(e) {
      if (e.key === 'Enter')  this.doSearch()
      if (e.key === 'Escape') this.resetSearch()
    },
    doSearch()  { this.searchDone = true },
    resetSearch() { this.searchQuery = ''; this.searchDone = false },

    viewDetail(doItem) {
      this.selectedDO    = doItem
      this.newKeterangan = ''
      this.progressError = ''
    },
    closeDetail() { this.selectedDO = null },

    getStatusClass(status) {
      if (status === 'Terkirim' || status === 'Selesai') return 'badge-aman'
      if (status === 'Dalam Perjalanan') return 'badge-menipis'
      return 'badge-proses'
    },

    formatRupiah(val) {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val)
    },

    formatTanggal(val) {
      if (!val) return '-'
      const d = new Date(val + 'T00:00:00')
      const bulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
      return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`
    },

    addProgress() {
      if (!this.newKeterangan.trim()) {
        this.progressError = 'Keterangan tidak boleh kosong.'
        return
      }
      const now = new Date()
      const pad = n => String(n).padStart(2, '0')
      const waktu = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`

      this.$emit('add-progress', {
        noDO:       this.selectedDO.noDO,
        keterangan: this.newKeterangan.trim(),
        waktu
      })
      this.newKeterangan = ''
      this.progressError = ''
      this.showNotif('📍 Progress berhasil ditambahkan!', 'success')
    },

    showNotif(message, type) {
      this.notif = { show: true, message, type }
      setTimeout(() => { this.notif.show = false }, 3000)
    }
  }
}
</script>
