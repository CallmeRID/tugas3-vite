<template>
  <div>
    <!-- STAT CARDS -->
    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-icon total">📚</div>
        <div><div class="stat-number">{{ statTotal }}</div><div class="stat-label">Total Judul</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon aman">✅</div>
        <div><div class="stat-number">{{ statAman }}</div><div class="stat-label">Stok Aman</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon menipis">⚠️</div>
        <div><div class="stat-number">{{ statMenipis }}</div><div class="stat-label">Menipis</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon kosong">⛔</div>
        <div><div class="stat-number">{{ statKosong }}</div><div class="stat-label">Kosong</div></div>
      </div>
    </div>

    <!-- FILTER BAR -->
    <div class="filter-bar">
      <div class="filter-bar-title">🔍 Filter &amp; Urutkan</div>
      <div class="filter-row">
        <div class="filter-group">
          <label>UT Daerah (UPBJJ)</label>
          <select class="form-control" v-model="filterUPBJJ">
            <option value="">-- Semua UPBJJ --</option>
            <option v-for="u in upbjjList" :key="u" :value="u">{{ u }}</option>
          </select>
        </div>
        <!-- Dependent options: hanya muncul setelah UPBJJ dipilih -->
        <div class="filter-group" v-if="filterUPBJJ">
          <label>Kategori MK</label>
          <select class="form-control" v-model="filterKategori">
            <option value="">-- Semua Kategori --</option>
            <option v-for="k in kategoriList" :key="k" :value="k">{{ k }}</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Urutkan</label>
          <select class="form-control" v-model="sortBy">
            <option value="">-- Tanpa Urutan --</option>
            <option value="judul">Judul (A–Z)</option>
            <option value="qty">Stok Terendah</option>
            <option value="harga">Harga Termurah</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Filter Khusus</label>
          <div class="filter-checkboxes">
            <label class="checkbox-label"><input type="checkbox" v-model="filterMenipis"/> ⚠️ Menipis</label>
            <label class="checkbox-label"><input type="checkbox" v-model="filterKosong"/> ⛔ Kosong</label>
          </div>
        </div>
        <div class="filter-group" style="max-width:110px;">
          <label>&nbsp;</label>
          <button class="btn btn-reset" @click="resetFilter">↺ Reset</button>
        </div>
      </div>
    </div>

    <!-- TABEL -->
    <div class="card">
      <div class="card-header">
        <h2>Daftar Stok Bahan Ajar</h2>
        <div style="display:flex;gap:8px;align-items:center;">
          <span style="font-size:.82rem;color:var(--text-muted);">
            Menampilkan <strong>{{ filteredAndSortedStock.length }}</strong> dari {{ statTotal }} data
          </span>
          <button class="btn btn-primary btn-sm" @click="openAdd">＋ Tambah</button>
        </div>
      </div>

      <div v-if="filteredAndSortedStock.length > 0">
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>No</th><th>Kode MK</th><th>Nama Mata Kuliah</th><th>Kategori</th>
                <th>UT Daerah</th><th>Lokasi Rak</th><th>Harga</th>
                <th>Qty</th><th>Safety</th><th>Status</th><th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              <!-- v-for zero-based index -->
              <tr v-for="(item, index) in filteredAndSortedStock" :key="item.kode">
                <td>{{ index + 1 }}</td>
                <td><span class="code-cell" v-text="item.kode"></span></td>
                <td><strong>{{ item.judul }}</strong></td>
                <td>{{ item.kategori }}</td>
                <td>{{ item.upbjj }}</td>
                <td><span class="code-cell">{{ item.lokasiRak }}</span></td>
                <!-- filter formatRupiah -->
                <td>{{ formatRupiah(item.harga) }}</td>
                <!-- filter formatBuah + warna -->
                <td>
                  <span :style="{ color: item.qty === 0 ? 'var(--kosong)' : item.qty < item.safety ? 'var(--menipis)' : 'var(--aman)', fontWeight: '700' }">
                    {{ formatBuah(item.qty) }}
                  </span>
                </td>
                <td>{{ formatBuah(item.safety) }}</td>
                <!-- Komponen StatusBadge: hover → tooltip catatanHTML -->
                <td>
                  <StatusBadge :qty="item.qty" :safety="item.safety" :catatan="item.catatanHTML" />
                </td>
                <td>
                  <div style="display:flex;gap:5px;">
                    <button class="btn btn-warning btn-sm" @click="openEdit(item)">✏️ Edit</button>
                    <button class="btn btn-danger btn-sm"  @click="confirmDelete(item)">🗑️</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div v-else class="empty-state">
        <div class="empty-icon">🔍</div>
        <p>Tidak ada data yang cocok.</p>
        <button class="btn btn-secondary" @click="resetFilter" style="margin-top:10px;">↺ Reset Filter</button>
      </div>
    </div>

    <!-- MODAL TAMBAH -->
    <AppModal :show="showAddForm" title="➕ Tambah Bahan Ajar Baru" @close="showAddForm = false">
      <div v-show="previewStatusAdd" class="preview-status-box" :class="previewStatusAdd">
        <span v-if="previewStatusAdd === 'aman'">✅ Preview: <strong>Aman</strong></span>
        <span v-else-if="previewStatusAdd === 'menipis'">⚠️ Preview: <strong>Menipis</strong></span>
        <span v-else-if="previewStatusAdd === 'kosong'">⛔ Preview: <strong>Kosong</strong></span>
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label>Kode MK *</label>
          <!-- @keyup.enter: keyboard event handler -->
          <input class="form-control" v-model="formAdd.kode" :class="{'is-error': addErrors.kode}"
                 placeholder="EKMA4116" @keyup.enter="submitAdd" />
          <span class="form-error" v-show="addErrors.kode">{{ addErrors.kode }}</span>
        </div>
        <div class="form-group">
          <label>Nama MK *</label>
          <input class="form-control" v-model="formAdd.judul" :class="{'is-error': addErrors.judul}"
                 placeholder="Pengantar Manajemen" @keyup.enter="submitAdd" />
          <span class="form-error" v-show="addErrors.judul">{{ addErrors.judul }}</span>
        </div>
        <div class="form-group">
          <label>Kategori *</label>
          <select class="form-control" v-model="formAdd.kategori" :class="{'is-error': addErrors.kategori}">
            <option value="">-- Pilih --</option>
            <option v-for="k in kategoriList" :key="k" :value="k">{{ k }}</option>
          </select>
          <span class="form-error" v-show="addErrors.kategori">{{ addErrors.kategori }}</span>
        </div>
        <div class="form-group">
          <label>UT Daerah *</label>
          <select class="form-control" v-model="formAdd.upbjj" :class="{'is-error': addErrors.upbjj}">
            <option value="">-- Pilih --</option>
            <option v-for="u in upbjjList" :key="u" :value="u">{{ u }}</option>
          </select>
          <span class="form-error" v-show="addErrors.upbjj">{{ addErrors.upbjj }}</span>
        </div>
        <div class="form-group">
          <label>Lokasi Rak *</label>
          <input class="form-control" v-model="formAdd.lokasiRak" :class="{'is-error': addErrors.lokasiRak}"
                 placeholder="R1-A3" @keyup.enter="submitAdd" />
          <span class="form-error" v-show="addErrors.lokasiRak">{{ addErrors.lokasiRak }}</span>
        </div>
        <div class="form-group">
          <label>Harga (Rp) *</label>
          <input type="number" class="form-control" v-model="formAdd.harga" :class="{'is-error': addErrors.harga}"
                 placeholder="65000" min="0" @keyup.enter="submitAdd" />
          <span class="form-error" v-show="addErrors.harga">{{ addErrors.harga }}</span>
        </div>
        <div class="form-group">
          <label>Qty *</label>
          <input type="number" class="form-control" v-model="formAdd.qty" :class="{'is-error': addErrors.qty}"
                 placeholder="28" min="0" @keyup.enter="submitAdd" />
          <span class="form-error" v-show="addErrors.qty">{{ addErrors.qty }}</span>
        </div>
        <div class="form-group">
          <label>Safety Stock *</label>
          <input type="number" class="form-control" v-model="formAdd.safety" :class="{'is-error': addErrors.safety}"
                 placeholder="20" min="1" @keyup.enter="submitAdd" />
          <span class="form-error" v-show="addErrors.safety">{{ addErrors.safety }}</span>
        </div>
        <div class="form-group full-width">
          <label>Catatan (HTML diizinkan)</label>
          <textarea class="form-control" v-model="formAdd.catatanHTML" rows="2" placeholder="<em>catatan</em>"></textarea>
          <div v-show="formAdd.catatanHTML" style="font-size:.78rem;margin-top:4px;color:var(--text-muted);">
            Preview: <span v-html="formAdd.catatanHTML"></span>
          </div>
        </div>
      </div>
      <p style="font-size:.75rem;color:var(--text-muted);margin-top:8px;">
        💡 Tekan <kbd>Enter</kbd> untuk langsung menyimpan.
      </p>
      <template #footer>
        <button class="btn btn-reset" @click="showAddForm = false">Batal</button>
        <button class="btn btn-primary" @click="submitAdd">➕ Tambah Data</button>
      </template>
    </AppModal>

    <!-- MODAL EDIT -->
    <AppModal :show="showEditForm" title="✏️ Edit Bahan Ajar" @close="showEditForm = false">
      <div v-show="previewStatusEdit" class="preview-status-box" :class="previewStatusEdit">
        <span v-if="previewStatusEdit === 'aman'">✅ Preview: <strong>Aman</strong></span>
        <span v-else-if="previewStatusEdit === 'menipis'">⚠️ Preview: <strong>Menipis</strong></span>
        <span v-else-if="previewStatusEdit === 'kosong'">⛔ Preview: <strong>Kosong</strong></span>
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label>Kode MK</label>
          <input class="form-control" v-model="formEdit.kode" disabled />
        </div>
        <div class="form-group">
          <label>Nama MK *</label>
          <input class="form-control" v-model="formEdit.judul" :class="{'is-error': editErrors.judul}"
                 @keyup.enter="submitEdit" />
          <span class="form-error" v-show="editErrors.judul">{{ editErrors.judul }}</span>
        </div>
        <div class="form-group">
          <label>Kategori *</label>
          <select class="form-control" v-model="formEdit.kategori">
            <option v-for="k in kategoriList" :key="k" :value="k">{{ k }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>UT Daerah *</label>
          <select class="form-control" v-model="formEdit.upbjj">
            <option v-for="u in upbjjList" :key="u" :value="u">{{ u }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Lokasi Rak *</label>
          <input class="form-control" v-model="formEdit.lokasiRak" :class="{'is-error': editErrors.lokasiRak}"
                 @keyup.enter="submitEdit" />
          <span class="form-error" v-show="editErrors.lokasiRak">{{ editErrors.lokasiRak }}</span>
        </div>
        <div class="form-group">
          <label>Harga (Rp) *</label>
          <input type="number" class="form-control" v-model="formEdit.harga" :class="{'is-error': editErrors.harga}"
                 @keyup.enter="submitEdit" />
          <span class="form-error" v-show="editErrors.harga">{{ editErrors.harga }}</span>
        </div>
        <div class="form-group">
          <label>Qty *</label>
          <input type="number" class="form-control" v-model="formEdit.qty" :class="{'is-error': editErrors.qty}"
                 @keyup.enter="submitEdit" />
          <span class="form-error" v-show="editErrors.qty">{{ editErrors.qty }}</span>
        </div>
        <div class="form-group">
          <label>Safety Stock *</label>
          <input type="number" class="form-control" v-model="formEdit.safety" :class="{'is-error': editErrors.safety}"
                 @keyup.enter="submitEdit" />
          <span class="form-error" v-show="editErrors.safety">{{ editErrors.safety }}</span>
        </div>
        <div class="form-group full-width">
          <label>Catatan</label>
          <textarea class="form-control" v-model="formEdit.catatanHTML" rows="2"></textarea>
          <div v-show="formEdit.catatanHTML" style="font-size:.78rem;margin-top:4px;color:var(--text-muted);">
            Preview: <span v-html="formEdit.catatanHTML"></span>
          </div>
        </div>
      </div>
      <p style="font-size:.75rem;color:var(--text-muted);margin-top:8px;">
        💡 Tekan <kbd>Enter</kbd> untuk langsung menyimpan.
      </p>
      <template #footer>
        <button class="btn btn-reset" @click="showEditForm = false">Batal</button>
        <button class="btn btn-primary" @click="submitEdit">💾 Simpan Perubahan</button>
      </template>
    </AppModal>

    <!-- MODAL KONFIRMASI HAPUS -->
    <AppModal :show="showDeleteConfirm" title="🗑️ Konfirmasi Hapus" @close="showDeleteConfirm = false">
      <div v-if="deleteTarget" style="text-align:center;padding:8px 0;">
        <div style="font-size:2.4rem;margin-bottom:10px;">⚠️</div>
        <p>Yakin ingin menghapus:</p>
        <p style="font-weight:700;font-size:1.05rem;color:var(--primary-dark);margin:8px 0;">{{ deleteTarget.judul }}</p>
        <p style="font-size:.82rem;color:var(--text-muted);">Kode: {{ deleteTarget.kode }}</p>
        <p style="font-size:.82rem;color:var(--kosong);margin-top:6px;">Tindakan ini tidak dapat dibatalkan.</p>
      </div>
      <template #footer>
        <button class="btn btn-reset" @click="showDeleteConfirm = false">Batal</button>
        <button class="btn btn-danger" @click="doDelete">🗑️ Ya, Hapus</button>
      </template>
    </AppModal>

    <!-- TOAST -->
    <div class="toast" v-show="notif.show" :class="notif.type">{{ notif.message }}</div>
  </div>
</template>

<script>
import StatusBadge from './StatusBadge.vue'
import AppModal from './AppModal.vue'

export default {
  name: 'StokTable',
  components: { StatusBadge, AppModal },
  props: {
    items:        { type: Array, default: () => [] },
    upbjjList:    { type: Array, default: () => [] },
    kategoriList: { type: Array, default: () => [] }
  },
  emits: ['add-item', 'update-item', 'delete-item'],

  data() {
    return {
      filterUPBJJ: '', filterKategori: '', filterMenipis: false, filterKosong: false, sortBy: '',
      showAddForm: false, showEditForm: false, showDeleteConfirm: false,
      editIndex: -1, deleteTarget: null,
      formAdd:  { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:'', qty:'', safety:'', catatanHTML:'' },
      formEdit: { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:'', qty:'', safety:'', catatanHTML:'' },
      addErrors: {}, editErrors: {},
      previewStatusAdd: '', previewStatusEdit: '',
      notif: { show: false, message: '', type: '' }
    }
  },

  computed: {
    filteredAndSortedStock() {
      let result = [...(this.items || [])]
      if (this.filterUPBJJ)   result = result.filter(i => i.upbjj === this.filterUPBJJ)
      if (this.filterUPBJJ && this.filterKategori) result = result.filter(i => i.kategori === this.filterKategori)
      if (this.filterMenipis) result = result.filter(i => i.qty > 0 && i.qty < i.safety)
      if (this.filterKosong)  result = result.filter(i => i.qty === 0)
      if (this.sortBy === 'judul') result.sort((a, b) => a.judul.localeCompare(b.judul))
      else if (this.sortBy === 'qty')   result.sort((a, b) => a.qty - b.qty)
      else if (this.sortBy === 'harga') result.sort((a, b) => a.harga - b.harga)
      return result
    },
    statTotal()   { return (this.items || []).length },
    statAman()    { return (this.items || []).filter(s => s.qty >= s.safety).length },
    statMenipis() { return (this.items || []).filter(s => s.qty > 0 && s.qty < s.safety).length },
    statKosong()  { return (this.items || []).filter(s => s.qty === 0).length }
  },

  watch: {
    // Watcher 1: dependent options
    filterUPBJJ() { this.filterKategori = '' },
    // Watcher 2 & 3: preview status form tambah
    'formAdd.qty'()    { this.previewStatusAdd  = this.calcPreview(this.formAdd.qty,  this.formAdd.safety) },
    'formAdd.safety'() { this.previewStatusAdd  = this.calcPreview(this.formAdd.qty,  this.formAdd.safety) },
    // Watcher 4 & 5: preview status form edit
    'formEdit.qty'()    { this.previewStatusEdit = this.calcPreview(this.formEdit.qty, this.formEdit.safety) },
    'formEdit.safety'() { this.previewStatusEdit = this.calcPreview(this.formEdit.qty, this.formEdit.safety) }
  },

  methods: {
    // Format filter
    formatRupiah(val) {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val)
    },
    formatBuah(val) { return val + ' buah' },

    calcPreview(qty, safety) {
      const q = parseInt(qty), s = parseInt(safety)
      if (isNaN(q) || isNaN(s) || qty === '' || safety === '') return ''
      if (q === 0) return 'kosong'
      if (q < s)   return 'menipis'
      return 'aman'
    },

    resetFilter() {
      this.filterUPBJJ = ''; this.filterKategori = ''
      this.filterMenipis = false; this.filterKosong = false; this.sortBy = ''
    },

    openAdd() {
      this.formAdd = { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:'', qty:'', safety:'', catatanHTML:'' }
      this.addErrors = {}; this.previewStatusAdd = ''; this.showAddForm = true
    },

    validateAdd() {
      this.addErrors = {}
      const f = this.formAdd
      if (!f.kode.trim())      this.addErrors.kode      = 'Wajib diisi.'
      if (!f.judul.trim())     this.addErrors.judul     = 'Wajib diisi.'
      if (!f.kategori)         this.addErrors.kategori  = 'Wajib dipilih.'
      if (!f.upbjj)            this.addErrors.upbjj     = 'Wajib dipilih.'
      if (!f.lokasiRak.trim()) this.addErrors.lokasiRak = 'Wajib diisi.'
      if (f.harga === '' || isNaN(f.harga) || Number(f.harga) < 0) this.addErrors.harga = 'Harus angka positif.'
      if (f.qty === '' || isNaN(f.qty) || Number(f.qty) < 0)       this.addErrors.qty   = 'Harus angka >= 0.'
      if (f.safety === '' || isNaN(f.safety) || Number(f.safety) <= 0) this.addErrors.safety = 'Harus angka > 0.'
      const kodeUp = f.kode.trim().toUpperCase()
      if ((this.items || []).some(i => i.kode === kodeUp)) this.addErrors.kode = 'Kode sudah terdaftar.'
      return Object.keys(this.addErrors).length === 0
    },

    submitAdd() {
      if (!this.validateAdd()) return
      this.$emit('add-item', {
        kode: this.formAdd.kode.trim().toUpperCase(),
        judul: this.formAdd.judul.trim(),
        kategori: this.formAdd.kategori,
        upbjj: this.formAdd.upbjj,
        lokasiRak: this.formAdd.lokasiRak.trim(),
        harga: parseInt(this.formAdd.harga),
        qty: parseInt(this.formAdd.qty),
        safety: parseInt(this.formAdd.safety),
        catatanHTML: this.formAdd.catatanHTML.trim()
      })
      this.showAddForm = false
      this.showNotif('✅ Bahan ajar berhasil ditambahkan!', 'success')
    },

    openEdit(item) {
      this.editIndex = (this.items || []).indexOf(item)
      this.formEdit  = { ...item }
      this.editErrors = {}
      this.previewStatusEdit = this.calcPreview(item.qty, item.safety)
      this.showEditForm = true
    },

    validateEdit() {
      this.editErrors = {}
      const f = this.formEdit
      if (!f.judul.trim())     this.editErrors.judul     = 'Wajib diisi.'
      if (!f.lokasiRak.trim()) this.editErrors.lokasiRak = 'Wajib diisi.'
      if (f.harga === '' || isNaN(f.harga) || Number(f.harga) < 0) this.editErrors.harga = 'Harus angka positif.'
      if (f.qty === '' || isNaN(f.qty) || Number(f.qty) < 0)       this.editErrors.qty   = 'Harus angka >= 0.'
      if (f.safety === '' || isNaN(f.safety) || Number(f.safety) <= 0) this.editErrors.safety = 'Harus angka > 0.'
      return Object.keys(this.editErrors).length === 0
    },

    submitEdit() {
      if (!this.validateEdit()) return
      this.$emit('update-item', {
        index: this.editIndex,
        item: {
          kode: this.formEdit.kode,
          judul: this.formEdit.judul.trim(),
          kategori: this.formEdit.kategori,
          upbjj: this.formEdit.upbjj,
          lokasiRak: this.formEdit.lokasiRak.trim(),
          harga: parseInt(this.formEdit.harga),
          qty: parseInt(this.formEdit.qty),
          safety: parseInt(this.formEdit.safety),
          catatanHTML: this.formEdit.catatanHTML.trim()
        }
      })
      this.showEditForm = false
      this.showNotif('✅ Data berhasil diperbarui!', 'success')
    },

    confirmDelete(item) {
      this.deleteTarget = item
      this.showDeleteConfirm = true
    },

    doDelete() {
      this.$emit('delete-item', (this.items || []).indexOf(this.deleteTarget))
      this.showDeleteConfirm = false
      this.showNotif('🗑️ Data berhasil dihapus.', 'info')
    },

    showNotif(message, type) {
      this.notif = { show: true, message, type }
      setTimeout(() => { this.notif.show = false }, 3000)
    }
  }
}
</script>
