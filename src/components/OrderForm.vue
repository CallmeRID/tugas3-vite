<template>
  <div>
    <div class="card" style="max-width:680px;margin:0 auto;">
      <div class="card-header"><h2>📋 Buat Delivery Order Baru</h2></div>
      <div class="card-body">

        <!-- Nomor DO otomatis — v-bind:value one-way binding -->
        <div class="form-group" style="margin-bottom:16px;">
          <label>Nomor DO (otomatis)</label>
          <input class="form-control" :value="nextDONumber" readonly
            style="background:#f0f7f3;font-family:'DM Mono',monospace;font-weight:700;color:var(--primary-dark);" />
        </div>

        <div class="form-grid">

          <!-- NIM — watcher realtime -->
          <div class="form-group" :class="{ 'field-valid': nimHasValue && nimValid, 'field-invalid': nimHasValue && !nimValid }">
            <label>NIM *</label>
            <input class="form-control" v-model="form.nim" :class="{'is-error': formErrors.nim}"
              placeholder="Minimal 8 digit angka" inputmode="numeric" @keyup.enter="submitForm" />
            <span class="validation-hint valid"   v-show="nimHasValue && nimValid">✔ NIM valid</span>
            <span class="validation-hint invalid" v-show="nimHasValue && !nimValid">✘ Minimal 8 digit angka</span>
            <span class="form-error" v-show="formErrors.nim">{{ formErrors.nim }}</span>
          </div>

          <!-- Nama — watcher realtime -->
          <div class="form-group" :class="{ 'field-valid': namaHasValue && namaValid, 'field-invalid': namaHasValue && !namaValid }">
            <label>Nama Lengkap *</label>
            <input class="form-control" v-model="form.nama" :class="{'is-error': formErrors.nama}"
              placeholder="Nama lengkap mahasiswa" @keyup.enter="submitForm" />
            <span class="validation-hint valid"   v-show="namaHasValue && namaValid">✔ Nama valid</span>
            <span class="validation-hint invalid" v-show="namaHasValue && !namaValid">✘ Minimal 3 karakter</span>
            <span class="form-error" v-show="formErrors.nama">{{ formErrors.nama }}</span>
          </div>

          <!-- Ekspedisi -->
          <div class="form-group">
            <label>Ekspedisi *</label>
            <select class="form-control" v-model="form.ekspedisi" :class="{'is-error': formErrors.ekspedisi}">
              <option value="">-- Pilih Ekspedisi --</option>
              <option v-for="e in ekspedisi" :key="e.kode" :value="e.kode">{{ e.nama }}</option>
            </select>
            <span class="form-error" v-show="formErrors.ekspedisi">{{ formErrors.ekspedisi }}</span>
          </div>

          <!-- Tanggal Kirim -->
          <div class="form-group">
            <label>Tanggal Kirim *</label>
            <input type="date" class="form-control" v-model="form.tanggalKirim" :class="{'is-error': formErrors.tanggalKirim}" />
            <!-- Format Indonesia dari computed tanggalFormatted -->
            <div v-show="form.tanggalKirim" style="font-size:.8rem;color:var(--primary);margin-top:3px;">
              📅 {{ tanggalFormatted }}
            </div>
            <span class="form-error" v-show="formErrors.tanggalKirim">{{ formErrors.tanggalKirim }}</span>
          </div>

          <!-- Paket — watcher → detail + harga otomatis -->
          <div class="form-group full-width">
            <label>Paket Bahan Ajar *</label>
            <select class="form-control" v-model="form.paket" :class="{'is-error': formErrors.paket}">
              <option value="">-- Pilih Paket --</option>
              <option v-for="p in paket" :key="p.kode" :value="p.kode">{{ p.kode }} – {{ p.nama }}</option>
            </select>
            <span class="form-error" v-show="formErrors.paket">{{ formErrors.paket }}</span>

            <!-- Detail paket — v-if setelah paket dipilih -->
            <div class="paket-detail-box" v-if="paketTerpilih">
              <h5>📦 Isi Paket: {{ paketTerpilih.nama }}</h5>
              <ul>
                <li v-for="kode in paketTerpilih.isi" :key="kode">
                  <span class="code-cell" style="font-size:.77rem;">{{ kode }}</span>
                </li>
              </ul>
              <div class="harga-total">
                💰 Total: <span v-text="formatRupiah(totalHarga)"></span>
              </div>
            </div>
          </div>
        </div>

        <!-- Total summary -->
        <div v-show="totalHarga > 0"
             style="margin-top:12px;padding:12px 14px;background:var(--primary-light);border-radius:8px;border:1px solid var(--border);">
          <span style="font-size:.82rem;color:var(--text-muted);">Total pembayaran:</span><br/>
          <strong style="font-size:1.1rem;color:var(--primary-dark);">{{ formatRupiah(totalHarga) }}</strong>
        </div>

        <p style="font-size:.75rem;color:var(--text-muted);margin-top:10px;">
          💡 Tekan <kbd style="background:#eee;padding:1px 5px;border-radius:3px;">Enter</kbd> untuk submit.
        </p>

        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">
          <button class="btn btn-reset" @click="resetForm">↺ Reset</button>
          <button class="btn btn-primary" @click="submitForm">📦 Buat DO</button>
        </div>
      </div>
    </div>

    <!-- TOAST -->
    <div class="toast" v-show="notif.show" :class="notif.type">{{ notif.message }}</div>
  </div>
</template>

<script>
export default {
  name: 'OrderForm',
  props: {
    paket:         { type: Array, default: () => [] },
    ekspedisi:     { type: Array, default: () => [] },
    existingCount: { type: Number, default: 0 }
  },
  emits: ['created'],

  data() {
    return {
      form: { nim: '', nama: '', ekspedisi: '', paket: '', tanggalKirim: '' },
      formErrors:    {},
      paketTerpilih: null,
      totalHarga:    0,
      notif: { show: false, message: '', type: '' }
    }
  },

  computed: {
    nextDONumber() {
      const year = new Date().getFullYear()
      const seq  = this.existingCount + 1
      return `DO${year}-${String(seq).padStart(3, '0')}`
    },
    tanggalFormatted() {
      if (!this.form.tanggalKirim) return ''
      const d = new Date(this.form.tanggalKirim + 'T00:00:00')
      const bulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
      return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`
    },
    nimValid()     { return /^\d{8,}$/.test(this.form.nim) },
    namaValid()    { return this.form.nama.trim().length >= 3 },
    nimHasValue()  { return this.form.nim.length > 0 },
    namaHasValue() { return this.form.nama.length > 0 }
  },

  created() {
    this.form.tanggalKirim = new Date().toISOString().split('T')[0]
  },

  watch: {
    // Watcher 1: total harga otomatis dari paket
    'form.paket'(kode) {
      const found = this.paket.find(p => p.kode === kode)
      this.paketTerpilih = found || null
      this.totalHarga    = found ? found.harga : 0
    },
    // Watcher 2: validasi NIM realtime
    'form.nim'(val) {
      if (!val) { delete this.formErrors.nim; return }
      if (!/^\d+$/.test(val))  this.formErrors.nim = 'NIM hanya boleh angka.'
      else if (val.length < 8) this.formErrors.nim = 'NIM minimal 8 digit.'
      else                     delete this.formErrors.nim
    },
    // Watcher 3: validasi Nama realtime
    'form.nama'(val) {
      if (!val) { delete this.formErrors.nama; return }
      if (val.trim().length < 3) this.formErrors.nama = 'Nama minimal 3 karakter.'
      else                       delete this.formErrors.nama
    }
  },

  methods: {
    formatRupiah(val) {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val)
    },

    validate() {
      this.formErrors = {}
      const f = this.form
      if (!f.nim || !/^\d{8,}$/.test(f.nim))  this.formErrors.nim = 'NIM minimal 8 digit angka.'
      if (!f.nama || f.nama.trim().length < 3) this.formErrors.nama = 'Nama minimal 3 karakter.'
      if (!f.ekspedisi)                         this.formErrors.ekspedisi = 'Ekspedisi wajib dipilih.'
      if (!f.paket)                             this.formErrors.paket = 'Paket wajib dipilih.'
      if (!f.tanggalKirim)                      this.formErrors.tanggalKirim = 'Tanggal kirim wajib diisi.'
      return Object.keys(this.formErrors).length === 0
    },

    submitForm() {
      if (!this.validate()) return
      const now = new Date()
      const pad = n => String(n).padStart(2, '0')
      const waktu = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`

      const newDO = {
        noDO:         this.nextDONumber,
        nim:          this.form.nim,
        nama:         this.form.nama.trim(),
        ekspedisi:    this.form.ekspedisi,
        paket:        this.form.paket,
        tanggalKirim: this.form.tanggalKirim,
        total:        this.totalHarga,
        status:       'Menunggu Proses',
        perjalanan:   [{ waktu, keterangan: 'DO dibuat, menunggu proses pengiriman.' }]
      }

      this.$emit('created', newDO)
      this.resetForm()
      this.showNotif(`📦 ${newDO.noDO} berhasil dibuat!`, 'success')
    },

    resetForm() {
      this.form = { nim: '', nama: '', ekspedisi: '', paket: '', tanggalKirim: new Date().toISOString().split('T')[0] }
      this.formErrors = {}; this.paketTerpilih = null; this.totalHarga = 0
    },

    showNotif(message, type) {
      this.notif = { show: true, message, type }
      setTimeout(() => { this.notif.show = false }, 3000)
    }
  }
}
</script>
