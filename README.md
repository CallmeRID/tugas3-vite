# 🎓 SITTA — Sistem Informasi Tiras dan Transaksi Bahan Ajar
### Tugas Praktik 3 · STSI4209 Framework JavaScript · Universitas Terbuka

---

## 📋 Tentang Proyek

Tugas Praktik 3 merupakan **refaktor** dari Tugas Praktik 2 — aplikasi SITTA yang sebelumnya dibangun dengan Vue.js 2 CDN, kini dimigrasi ke **Vue.js 3 + Vite** menggunakan **Single File Component (.vue)**.

Fokus utama Tugas 3:
- Implementasi **Vue Component** dan **Vue Template**
- Arsitektur **props & emits** antar komponen
- **Vue Router 4** untuk navigasi halaman
- **Formatting data teks** via method (pengganti filter Vue 3)
- **Event handler keyboard** (Enter, Esc) dan **mouse** (hover, click)
- Fitur baru: tooltip hover, konfirmasi hapus, tambah progress DO

---

## 📁 Struktur Proyek

```
tugas3-vue-ut/
├── index.html                  ← Root HTML Vite
├── package.json                ← Dependencies
├── vite.config.js              ← Konfigurasi Vite
└── src/
    ├── main.js                 ← Entry point: createApp + router
    ├── App.vue                 ← Root component (single source of truth)
    ├── assets/
    │   └── css/style.css       ← Stylesheet global (CSS Variables)
    ├── json/
    │   └── dataBahanAjar.json  ← Data dummy
    ├── router/
    │   └── index.js            ← Vue Router 4 (hash mode)
    ├── components/
    │   ├── StatusBadge.vue     ← Badge status + tooltip hover catatanHTML
    │   ├── AppModal.vue        ← Modal reusable (Teleport + Transition + Slot)
    │   ├── StokTable.vue       ← Tabel stok lengkap (filter, sort, CRUD)
    │   ├── DoTracking.vue      ← Tracking DO (cari, detail, progress)
    │   └── OrderForm.vue       ← Form buat DO baru
    └── views/
        ├── StokView.vue        ← Halaman Stok
        ├── TrackingView.vue    ← Halaman Tracking DO
        └── OrderView.vue       ← Halaman Buat DO
```

---

## 🚀 Cara Menjalankan

```bash
# 1. Clone repository
git clone https://github.com/[username]/tugas3-vue-ut.git
cd tugas3-vue-ut

# 2. Install dependencies
npm install

# 3. Jalankan development server
npm run dev

# 4. Buka browser
# http://localhost:5173
```

---

## 🧩 Komponen Vue

| Komponen | Tipe | Fungsi |
|---|---|---|
| `StatusBadge.vue` | Component | Badge status stok + tooltip catatanHTML saat hover |
| `AppModal.vue` | Component | Modal reusable dengan Teleport, Transition, dan Slot |
| `StokTable.vue` | Component | Tabel stok + filter + sort + tambah + edit + hapus |
| `DoTracking.vue` | Component | Tabel DO + pencarian + timeline + tambah progress |
| `OrderForm.vue` | Component | Form DO baru + nomor otomatis + harga otomatis |
| `StokView.vue` | View | Halaman Stok — wrapper StokTable |
| `TrackingView.vue` | View | Halaman Tracking — wrapper DoTracking |
| `OrderView.vue` | View | Halaman Order — wrapper OrderForm |
| `App.vue` | Root | Single source of truth + navbar + routing |

---

## 🔄 Alur Data (Props & Emits)

```
App.vue  ──props──>  StokView  ──props──>  StokTable
                                               └── emit ──> StokView ──> App.vue

App.vue  ──props──>  TrackingView  ──props──>  DoTracking
                                                   └── emit ──> TrackingView ──> App.vue

App.vue  ──props──>  OrderView  ──props──>  OrderForm
                                               └── emit ──> OrderView ──> App.vue
                                                           (push ke this.tracking)
```

---

## ✅ Directive Vue yang Digunakan

| Directive | Digunakan Di |
|---|---|
| `{{ }}` | Stat cards, tabel, judul halaman |
| `v-text` | Kode MK, nomor DO, waktu timeline |
| `v-html` | Tooltip catatanHTML, preview catatan form |
| `v-bind:class` | Badge status, error field, preview status |
| `v-bind:style` | Warna angka qty berdasarkan kondisi |
| `v-bind:value` | Nomor DO otomatis (read-only) |
| `v-bind:disabled` | Field kode saat mode edit |
| `v-model` | Semua filter, checkbox, input form |
| `v-if` | Modal, dependent options, empty state, detail paket |
| `v-else-if` | Status DO (3 kondisi) |
| `v-else` | Fallback empty state, status default |
| `v-show` | Toast, pesan error, tooltip hover, indikator NIM |
| `v-for` | Tabel stok, tabel DO, select option, timeline |

---

## 🔁 Watchers (8 Total)

| # | Watcher | File | Fungsi |
|---|---|---|---|
| 1 | `filterUPBJJ` | StokTable.vue | Reset filterKategori (dependent options) |
| 2 | `formAdd.qty` | StokTable.vue | Update preview status form tambah |
| 3 | `formAdd.safety` | StokTable.vue | Update preview status form tambah |
| 4 | `formEdit.qty` | StokTable.vue | Update preview status form edit |
| 5 | `formEdit.safety` | StokTable.vue | Update preview status form edit |
| 6 | `form.paket` | OrderForm.vue | Isi detail paket + total harga otomatis |
| 7 | `form.nim` | OrderForm.vue | Validasi NIM realtime |
| 8 | `form.nama` | OrderForm.vue | Validasi Nama realtime |

---

## ⌨️ Event Handler

### Keyboard
| Shortcut | Di mana | Fungsi |
|---|---|---|
| `Enter` | Form tambah/edit stok | Submit langsung tanpa klik tombol |
| `Enter` | Input pencarian DO | Jalankan pencarian |
| `Esc` | Input pencarian DO | Reset / bersihkan pencarian |
| `Enter` | Form tambah progress | Tambah keterangan progress baru |
| `Enter` | Form buat DO baru | Submit form |

### Mouse
| Event | Di mana | Fungsi |
|---|---|---|
| `hover` | Badge status stok | Tampilkan tooltip catatanHTML |
| `click` | Tombol Edit | Buka modal edit dengan data prefill |
| `click` | Tombol Hapus | Buka modal konfirmasi sebelum hapus |
| `click` | Tombol Detail | Buka modal timeline perjalanan DO |
| `click` di luar modal | Modal overlay | Tutup modal |

---

## 🔧 Formatting Data (Pengganti Filter Vue 3)

Vue 3 tidak mendukung filter pipe (`{{ value | filter }}`). Sebagai gantinya digunakan **method**:

```javascript
// Format Rupiah: 65000 → "Rp 65.000"
formatRupiah(val) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0
  }).format(val)
}

// Format Buah: 28 → "28 buah"
formatBuah(val) { return val + ' buah' }

// Format Tanggal: "2025-08-25" → "25 Agustus 2025"
formatTanggal(val) {
  const d = new Date(val + 'T00:00:00')
  const bulan = ['Januari','Februari','Maret', ...]
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`
}
```

---

## 📊 Rubrik Penilaian

| Kriteria | Poin |
|---|---|
| Arsitektur & Struktur Proyek Vue.js (Component & Template) | 20 |
| Data Binding & Directive, Array, dan Filter | 10 |
| Conditional (v-if, v-else-if, v-else, v-show) | 7 |
| Computed Property & Methods | 10 |
| Watchers (min. 2, implementasi 8) | 10 |
| Form Input, Validasi, Event Handler Mouse & Keyboard | 20 |
| Kreativitas UI/UX | 8 |
| Penjelasan Video | 15 |
| **Total** | **100** |

---

## 👤 Identitas

| | |
|---|---|
| **Nama** | [NAMA LENGKAP] |
| **NIM** | [NIM KAMU] |
| **Mata Kuliah** | STSI4209 – Framework JavaScript |
| **Universitas** | Universitas Terbuka |

---

## 📜 Referensi

- [Vue.js 3 Documentation](https://vuejs.org)
- [Vue Router 4](https://router.vuejs.org)
- [Vite](https://vitejs.dev)
- Sufandi, U. U., et al. (2021). JANAPATI, 10(3), 147–156.
- Sufandi, U. U. (2022). JANAPATI, 11(2), 112–122.