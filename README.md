# Creativo

**Tunjukkan karyamu. Perluas relasimu.** Creativo adalah aplikasi mobile yang memadukan media sosial dan LinkedIn: tempat profesional kreatif dan teknis memamerkan karya, lalu saling terhubung.

- **Masalah:** karya tersebar di banyak tempat (Instagram, Behance, GitHub, Google Drive), dan CV tidak menunjukkan hasil kerja nyata. Klien dan recruiter sulit menilai kemampuan seseorang.
- **Solusi:** satu profil berisi karya nyata, feed per bidang, status **Siap direkrut**, pesan langsung, dan lowongan dari sesama anggota.
- **Pengguna:** desainer, developer, fotografer, arsitek, kreator video, data scientist, dan marketer, serta klien dan recruiter yang mencari mereka.

| Masuk | Beranda | Feed | Profil |
|---|---|---|---|
| ![Halaman masuk dengan akun demo](docs/screenshots/masuk.jpg) | ![Beranda](docs/screenshots/beranda.jpg) | ![Feed karya](docs/screenshots/feed.jpg) | ![Profil](docs/screenshots/profil.jpg) |

| Lowongan | Pesan | Notifikasi | Panel Admin |
|---|---|---|---|
| ![Lowongan](docs/screenshots/lowongan.jpg) | ![Pesan langsung](docs/screenshots/pesan.jpg) | ![Notifikasi](docs/screenshots/notifikasi.jpg) | ![Panel admin](docs/screenshots/admin.jpg) |

## Tech Stack

- **Framework:** React Native 0.88 + Expo SDK 58, Expo Router, React 19, TypeScript
- **Database:** AsyncStorage yang sudah terisi data awal (*offline-first, pre-seeded*). Foto unggahan disimpan sebagai file di HP, atau di IndexedDB pada versi web
- **Keamanan:** JWT (HS256), SecureStore (Keychain / Keystore), kata sandi hanya sebagai hash, login sidik jari / Face ID
- **Backend opsional:** REST API Node.js tanpa dependensi (`server/`). Kode endpoint-nya sama dengan yang berjalan di dalam aplikasi
- **Pengujian:** Jest (252 tes), ESLint, TypeScript, GitHub Actions

## Akun Demo (Wajib Aktif)

| Role | Email / Username | Password |
|---|---|---|
| Admin | `admin@creativo.id` / `admin` | `Creativo123` |
| Pengguna | `rina@creativo.id` / `rinakartika` | `Creativo123` |

Tidak perlu mengetik: di halaman **Masuk** ada tombol **Isi akun demo**. Akun admin langsung masuk ke **Panel Admin**. Sembilan akun anggota lain ada di [Semua akun demo](#semua-akun-demo).

## Fitur Utama

1. **Autentikasi dan profil**: daftar, masuk dengan email atau username, sidik jari / Face ID, lupa kata sandi, profil bergaya LinkedIn, kelengkapan profil.
2. **Karya dan feed**: unggah sampai 10 foto dari galeri atau kamera, caption, suka, komentar dan balasan, edit, hapus. Feed: Untukmu, Diikuti, Bidangku.
3. **Jejaring**: cari profesional per bidang, filter **Siap direkrut**, ikuti, koneksi, pesan langsung, notifikasi.
4. **Lowongan**: pasang, edit, tutup, dan hapus lowongan sendiri. Lamar lewat pesan. Ada juga lowongan remote dari Himalayas.
5. **Daftar Tugas**: tambah, centang, hapus, tandai semua selesai.
6. **Panel Admin**: ringkasan Creativo, daftar pengguna, serta moderasi karya dan lowongan.
7. **Goyang & Temukan**: goyangkan HP di Beranda untuk membuka profil profesional acak (accelerometer).

Semua tambah, ubah, dan hapus benar-benar tersimpan di perangkat, juga setelah aplikasi ditutup. Untuk kembali ke isi awal: Profil → ☰ → **Pengaturan** → **Pulihkan data demo**.

## Cara Menjalankan Lokal

```bash
# 1. Ambil kode dan pasang dependency (Node.js 22.13 atau lebih baru)
git clone https://github.com/DevJamHub/Creativo.git
cd Creativo
npm install

# 2. Jalankan. Tidak perlu server, .env, atau migrasi: data awal dimuat otomatis saat pertama kali dibuka
npx expo start          # scan QR dengan Expo Go (SDK 58), atau tekan w untuk membuka di browser
```

`.env` hanya dibutuhkan untuk [mode server](#mode-server-opsional). Contohnya ada di `.env.example`.

## Rilis APK (Khusus Mobile)

- Unduh **`app.apk`** versi terbaru di halaman [**GitHub Releases**](https://github.com/DevJamHub/Creativo/releases/latest) repository ini. File APK tidak disimpan di branch.
- **`web-dist.zip`** (hasil `npx expo export --platform web`, `index.html` di root zip) ada di Release yang sama.

Cara membuat Release ada di [Membuat rilis](#membuat-rilis-gitkarya).

## Video Marketing & Pameran

<!-- Ganti baris di bawah dengan tautan Reels/Feed setelah video diunggah: akun publik, 30–90 detik, mention/tag gitkarya.rajatransform.com -->
- Instagram (Publik): *tautan video menyusul* (mention/tag [gitkarya.rajatransform.com](https://gitkarya.rajatransform.com))

---

# Dokumentasi pengembang

Penjelasan lengkap per minggu (materi, file yang ditambah/diubah, hubungan syntax slide ↔ kode, cara mendemokan) ada di [`Weekly Task/Weekly Task.md`](Weekly%20Task/Weekly%20Task.md).

## Membuat rilis (GitKarya)

`app.apk` dan `web-dist.zip` dibuat oleh GitHub Actions ([`rilis.yml`](.github/workflows/rilis.yml)). Tidak butuh Android Studio, akun Expo, atau secret.

```bash
# 1. Coba dulu tanpa membuat Release: GitHub → Actions → "Rilis (APK + Web)" → Run workflow.
#    Unduh app-apk dan web-dist dari bagian Artifacts, lalu uji APK-nya di HP Android lain.

# 2. Rilis: tag harus sama dengan "version" di app.json
git switch main && git pull
git tag v1.0.0
git push origin v1.0.0      # Release "v1.0.0 - Final Release" dibuat otomatis berisi kedua file
```

Untuk perbaikan, naikkan `version` di `app.json` menjadi `1.0.1`, commit, lalu push tag `v1.0.1`.

Bundle web bisa juga dibuat di laptop: `npm run build:web` menghasilkan `dist/` dan `web-dist.zip`, lalu `npx serve dist` untuk mencobanya. Perintah itu menolak bundle yang masih memuat alamat lokal atau tidak memuat JavaScript aplikasi.

## Mode offline-first

```
layar → controller → service → api() ─┬─▶ localFetch() ─▶ server/core.js ─▶ AsyncStorage + file foto   (bawaan)
                                      └─▶ fetch() ─────▶ server/app.js ──▶ server/data/*.json          (mode server)
```

- Endpoint, validasi, dan pesan error ditulis satu kali di `server/core.js`. File itu tidak memakai modul Node.js, jadi bisa berjalan di laptop maupun di dalam aplikasi (`src/services/localApi.ts`).
- Data awal: `src/data/seed.ts` (isinya `server/seed/`, dibuat dengan `npm run seed`). Tanggalnya digeser ke hari aplikasi dipasang, supaya kontennya selalu terlihat baru.
- Foto demo adalah file di `assets/demo/`, tidak ada tautan ke website lain. Gambar karyanya ilustrasi buatan sendiri, dan avatarnya [Notionists](https://heyzoish.gumroad.com/l/notionists) karya Zoish (CC0 1.0).
- Token login ditandatangani dengan kunci acak yang dibuat di perangkat itu sendiri dan disimpan di SecureStore, jadi tidak ada secret di dalam kode.
- Data tersimpan per perangkat: akun atau pesan yang dibuat di satu HP tidak muncul di HP lain. Untuk data bersama, pakai mode server.
- Versi web tidak punya sidik jari, notifikasi push, dan lowongan langsung dari Himalayas (API-nya menolak browser). Bagian itu diganti keterangan atau contoh data, bukan error.

## Mode server (opsional)

Dipakai untuk mendemokan materi kuliah dengan server sungguhan: log token di terminal, `users.json`, push dari server. Butuh dua terminal, dan HP harus satu Wi-Fi dengan laptop.

```bash
cp .env.example .env    # lalu aktifkan baris EXPO_PUBLIC_DATA_MODE=server

npm run server          # terminal 1: server API (port 4000)
npx expo start -c       # terminal 2: aplikasi
```

Di Expo Go, aplikasi otomatis memanggil API di IP laptop yang menjalankan `expo start`. Kalau memakai `npx expo start --tunnel` atau port lain, isi `EXPO_PUBLIC_API_URL` di `.env`. Hapus baris `EXPO_PUBLIC_DATA_MODE` untuk kembali ke mode offline-first.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run build:web` | Membuat `dist/` dan `web-dist.zip` untuk GitHub Release |
| `npm run server` | Menjalankan Creativo Mock API (mode server). Data disimpan di `server/data/` |
| `npm run server:reset` | Mengembalikan data ke kondisi awal (akun demo; akun hasil daftar dihapus) |
| `npm run seed` | Membuat ulang file seed di `server/seed/` |
| `npm test` | Semua tes (berjalan tanpa server dan tanpa internet) |
| `npx tsc --noEmit` · `npx expo lint` | Cek tipe dan lint sebelum commit |
| `npx expo install --check` · `npx expo-doctor` | Cek versi paket cocok dengan SDK 58. Tambah paket selalu dengan `npx expo install <paket>`, bukan `npm install <paket>` |

**Face ID** tidak bisa dipakai di Expo Go untuk iOS (batasan Expo Go); pakai development build (`npx expo run:ios`). **Sidik jari** di Android bisa langsung di Expo Go.

## Rincian fitur

- **Masuk / Daftar**: daftar dulu (nama, email, kata sandi), lalu masuk dengan email **atau** username. Bisa juga **masuk dengan sidik jari / Face ID** setelah diaktifkan. Lupa kata sandi memakai kode 6 angka.
- **Beranda**: sapaan, banner + tombol "Lihat Karya", menu cepat, cari profesional, filter bidang dan **Siap direkrut**, karya terbaru.
- **Feed** (Untukmu · Diikuti · Bidangku): foto + caption, suka, komentar dengan balasan, bagikan. Pemilik bisa edit caption atau hapus.
- **+**: upload cepat dari galeri atau kamera.
- **Profil** (gaya LinkedIn), **profil orang lain**, **Koneksi** (saling mengikuti), **Teman** (pesan langsung), **Notifikasi**.
- **Lowongan** (tiga tab):
  - **Di Creativo**: lowongan yang dipasang sesama anggota. Siapa pun bisa memasang lowongan lewat tombol **Pasang**. Pelamar menekan **Kirim pesan**, lalu chat dengan pemasang terbuka berisi pesan pertama yang sudah disiapkan dan masih bisa diubah.
  - **Remote global**: lowongan remote dari [Himalayas Jobs API](https://himalayas.app/api) (API publik, HTTPS). Hanya di Android/iOS karena API ini menolak request dari browser (CORS); versi web menampilkan contoh lowongan yang ditandai jelas.
  - **Lowongan saya**: lowongan yang kamu pasang, termasuk yang sudah ditutup. Lowongan bisa diedit, ditutup (tidak terlihat orang lain), dibuka lagi, atau dihapus.
- **Keamanan & Sesi**: token JWT, bukti token tersimpan di SecureStore, data sensitif vs data biasa, login biometrik, keluar.
- **Pengaturan**: kartu Akun (profil yang sama dengan Beranda dan Profil), ukuran teks (disimpan di AsyncStorage), Goyang & Temukan beserta izin sensor gerak, aktivasi notifikasi push, Tentang aplikasi (versi, build number, environment), dan pintu masuk **Lab Developer** (tidak ada di build production).
- **Panel Admin** (akun admin): total anggota, karya, interaksi, dan lowongan; anggota per bidang; daftar pengguna dengan pencarian; hapus karya atau lowongan yang melanggar. API menolak akun biasa dengan 403.
- **Daftar Tugas** (Profil → Daftar Tugas): to-do list milik sendiri di Creativo API, yaitu tambah (POST), centang selesai (PATCH), hapus, muat ulang, dan "Tandai semua selesai" (request paralel dengan `Promise.allSettled`).
- **Goyang & Temukan** (Beranda): goyangkan HP untuk membuka profil profesional acak (accelerometer + getar). Dinyalakan dan diberi izin di Pengaturan.
- **Notifikasi push**: push otomatis saat karyamu disukai/dikomentari, ada pengikut baru, atau pesan masuk, dan menekan notifikasi membuka halaman yang dimaksud (deep linking). Hanya di mode server. Diaktifkan di Pengaturan → Notifikasi push. Butuh `npx eas-cli@latest init` sekali (lihat "Notifikasi push" di bawah).
- **Lab Developer** (Pengaturan → Lab Developer): halaman demo materi kuliah, dipisah dari fitur pengguna supaya menu Profil dan Pengaturan tetap bersih. Di sini juga ada alamat dan status server API, serta **Server untuk pengujian** untuk build preview. Lab Developer hanya ada di development dan preview, tidak di build production.
  - **Uji Kondisi API** (Week 5, 6, 9, 14): request dengan/tanpa token, 404, 500, 503, data kosong, timeout, offline, respons tidak valid (HTML bukan JSON, format salah), lalu tampilan loading/error/empty dan tombol "Coba Lagi". Ditambah request berurutan vs paralel (`Promise.all` / `allSettled`) dengan waktu terukur, dan JS thread vs UI thread.
  - **Sensor Perangkat** (Week 7): accelerometer, gyroscope, dan magnetometer lewat `expo-sensors`, dengan izin, nilai X/Y/Z real-time, grafik, dan deteksi goyangan + getar.
  - **Lokasi Saya** (Week 10): GPS lewat `expo-location` (latitude, longitude, akurasi), peta dengan marker lewat `react-native-maps`, alamat dari reverse geocoding, dan geofencing area Kampus UMM (notifikasi + getar saat masuk/keluar area), dengan mode pelacakan hemat baterai.
  - **Notifikasi Push** (Week 11): langkah izin → Expo Push Token → token tersimpan di server, notifikasi uji dari server, dan riwayat notifikasi yang diterima/ditekan.
  - **State & Lifecycle** (Week 12): profil dari satu sumber (Context API), preferensi yang dipulihkan dari AsyncStorage saat aplikasi dibuka (hydration), dan riwayat AppState. Pengecekan pesan dan notifikasi dijeda saat aplikasi di background dan dimuat ulang saat kembali.
  - **Performa & Memori** (Week 13): frame rate JS, JS heap, hitungan render kartu feed (React Profiler), dan perbandingan sebelum → sesudah. Feed memakai `React.memo` + `useCallback`, jadi menyukai satu postingan hanya merender ulang kartu itu. Ada juga demo memory leak: timer/listener yang tertinggal tanpa cleanup, dan yang bersih dengan cleanup.
  - **Kesiapan Rilis** (Week 14): identitas aplikasi (application ID, versi, build number, environment) dan pemeriksaan otomatis sebelum rilis (debug mode, alamat API HTTPS, Lab Developer di production). Ada tombol **Simulasikan crash** untuk menunjukkan layar *Terjadi kendala* (ErrorBoundary).

## Semua akun demo

Semua akun memakai kata sandi **`Creativo123`**. Masuk bisa dengan email atau username.

| # | Nama | Email | Username | Profesi |
|---|---|---|---|---|
| – | Admin Creativo | admin@creativo.id | admin | Admin (Panel Admin) |
| 1 | Rina Kartika | rina@creativo.id | rinakartika | Desainer UI/UX · Senior |
| 2 | Bagas Pratama | bagas@creativo.id | bagaspratama | Engineer Informatika · Menengah |
| 3 | Dewi Lestari | dewi@creativo.id | dewilestari | Fotografer · Senior |
| 4 | Andi Saputra | andi@creativo.id | andisaputra | Arsitek · Lead |
| 5 | Maya Anggraini | maya@creativo.id | mayaanggraini | Desainer Grafis · Menengah |
| 6 | Fajar Nugroho | fajar@creativo.id | fajarnugroho | Data Scientist · Menengah |
| 7 | Nadia Putri | nadia@creativo.id | nadiaputri | Kreator Video & Konten · Junior |
| 8 | Reza Mahendra | reza@creativo.id | rezamahendra | Digital Marketer · Senior |
| 9 | Intan Permata | intan@creativo.id | intanpermata | Engineer Informatika · Mahasiswa |
| 10 | Yoga Firmansyah | yoga@creativo.id | yogafirmansyah | Kreator Video & Konten · Menengah |

Akun-akun ini sudah saling mengikuti, punya 26 karya/post, suka, komentar, pesan, notifikasi, dan 8 lowongan (Rina punya 1 lowongan terbuka dan 1 yang sudah ditutup), jadi aplikasi langsung terlihat hidup. Kalau `server/data/db.json` dibuat sebelum fitur lowongan ada, lowongan contoh ikut dimuat otomatis tanpa `server:reset`.

## Daftar & masuk: datanya disimpan di mana? (mode server)

Di mode offline-first alurnya sama, tetapi akun dan konten ada di AsyncStorage perangkat, dan token berlaku 30 hari.

```
Daftar ──POST /auth/register──▶ server/data/users.json   (kata sandi hanya berupa hash scrypt)
   │
   ▼
Masuk ──POST /auth/login──▶ server cek hash ──▶ access_token (JWT, berlaku 60 menit)
   │                                                 │
   │                                  SecureStore.setItemAsync('access_token', token)
   ▼
Beranda ──GET /posts + "Authorization: Bearer <token>"──▶ data (tanpa token: 401)
   │
Keluar ──POST /auth/logout (token dicabut)──▶ SecureStore.deleteItemAsync('access_token') ──▶ halaman Masuk
```

| Data | Disimpan di | Alasan |
|---|---|---|
| Akun (nama, email, hash kata sandi) | `server/data/users.json` di laptop | Data milik server, dibaca saat login |
| Postingan, suka, komentar, pesan, notifikasi | `server/data/db.json` | Data aplikasi yang dibagi semua pengguna |
| Access token (JWT), token login biometrik | **SecureStore** di HP (Keychain / Keystore, terenkripsi) | Data sensitif |
| Ukuran teks, tab feed terakhir, nama akun biometrik | **AsyncStorage** di HP | Data biasa, bukan rahasia |
| Kata sandi | Tidak disimpan di HP sama sekali | Hanya dikirim saat login lewat request |

Buka `server/data/users.json` setelah mendaftar: akun baru langsung muncul di sana.

## API (server/core.js)

| Endpoint | Token | Fungsi |
|---|---|---|
| `POST /auth/register` | – | Daftar akun |
| `POST /auth/login` | – | Email/username + kata sandi → `access_token` |
| `GET /auth/me` · `PATCH /auth/me` | ✓ | Profil sendiri, ubah profil / onboarding |
| `POST /auth/logout` | ✓ | Mencabut token |
| `POST /auth/forgot-password` · `POST /auth/reset-password` | – | Kode reset (tampil di terminal server, atau di layar pada mode offline-first) + kata sandi baru |
| `POST /auth/biometric` · `DELETE /auth/biometric` · `POST /auth/biometric/login` | ✓ / ✓ / – | Login biometrik |
| `GET /profiles` · `GET /profiles/:id` | ✓ | Profil publik (tanpa email) |
| `GET/POST /posts` · `PATCH/DELETE /posts/:id` · `POST/DELETE /posts/:id/like` | ✓ | Postingan dan suka |
| `GET/POST /posts/:id/comments` · `DELETE /comments/:id` · `POST/DELETE /comments/:id/like` | ✓ | Komentar |
| `POST /uploads` · `GET /uploads/:file` | ✓ / – | Unggah dan tampilkan foto |
| `GET /users/:id/connections` · `POST/DELETE /users/:id/follow` | ✓ | Ikuti dan koneksi |
| `GET /notifications` · `GET /notifications/status` · `POST /notifications/read-all` | ✓ | Notifikasi |
| `GET /conversations` · `GET/POST /messages/:id` · `POST /messages/:id/read` · `GET /inbox/updates` | ✓ | Pesan langsung |
| `GET /todos?_limit=` · `POST /todos` · `PATCH/DELETE /todos/:id` | ✓ | Daftar tugas milik sendiri (Week 9) |
| `GET /jobs?profession=&mine=1` · `POST /jobs` · `GET/PATCH/DELETE /jobs/:id` | ✓ | Lowongan dari anggota (Pasang lowongan). Lowongan yang ditutup hanya terlihat oleh pemasangnya, dan hanya pemasang yang bisa mengubah atau menghapusnya |
| `GET /admin/overview` · `GET /admin/users` · `DELETE /admin/posts/:id` · `DELETE /admin/jobs/:id` | ✓ (admin) | Panel Admin. Akun biasa mendapat 403 |
| `GET/POST /devices` · `DELETE /devices/:token` · `POST /push/test` | ✓ | Push token perangkat dan notifikasi uji lewat Expo Push Service (Week 11) |
| `GET /demo/status/:code` · `GET /demo/empty` · `GET /demo/slow?ms=` | – | Simulasi 404/500/503, data kosong, timeout (Week 6) |
| `GET /demo/invalid` · `GET /demo/invalid?shape=wrong` | – | Respons tidak valid: halaman HTML, atau JSON dengan format salah (Week 14) |

Coba dari terminal (mode server):

```bash
curl http://localhost:4000/posts                       # 401: tanpa token
TOKEN=$(curl -s -X POST http://localhost:4000/auth/login -H 'Content-Type: application/json' \
  -d '{"identifier":"rina@creativo.id","password":"Creativo123"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).access_token')
curl -H "Authorization: Bearer $TOKEN" http://localhost:4000/posts   # 200 + data
```

## Struktur (MVC)

```
app.json            konfigurasi aplikasi: nama, application ID, versi, ikon, plugin
app.config.ts       konfigurasi per profil build (Week 14): HTTPS wajib di production, izin Android
eas.json            profil EAS Build: development · preview (APK) · release-apk (APK) · production (AAB)
assets/demo/        foto karya dan avatar akun demo
scripts/pack-web.js dist/ → web-dist.zip

server/             Creativo Mock API (Node.js, tanpa dependensi)
├── core.js             semua endpoint + cek token Bearer (tanpa Node.js, dipakai juga oleh aplikasi)
├── fetch.js            memanggil core.js seperti fetch(), tanpa jaringan (aplikasi dan tes)
├── app.js              core.js di laptop: file JSON, node:crypto, Expo Push
├── index.js            server HTTP (node:http), port 4000
├── lib/                jwt.js (HS256), password.js (scrypt), store.js (file JSON)
├── seed/               akun demo + kontennya (users.json, db.json)
├── scripts/make-seed.js  pembuat seed
├── testing.js          server di dalam proses untuk Jest
└── data/               data yang sedang dipakai (dibuat otomatis, tidak di-commit)

src/
├── app/            Route (Expo Router): tiap file adalah satu layar
├── data/           Data awal: seed.ts, foto demo, contoh lowongan remote
├── models/         Bentuk data dan aturan domain, tanpa I/O
├── services/       Akses data
│   ├── api.ts              client API Creativo: token dari SecureStore → Authorization: Bearer
│   ├── localApi.ts · local/  API di dalam aplikasi (offline-first): AsyncStorage, file foto, JWT
│   ├── photos.ts           sumber foto: aset aplikasi, unggahan, atau foto yang baru dipilih
│   ├── config.ts           environment (development/preview/production), alamat API, Lab Developer
│   ├── appInfo.ts          identitas aplikasi: application ID, versi, build number
│   ├── http.ts             fetch → response.ok → JSON, timeout, offline, pesan error per status
│   ├── auth.service.ts     daftar, masuk, keluar, reset kata sandi, token biometrik, profil
│   ├── biometric.service.ts  sidik jari / Face ID (expo-local-authentication)
│   ├── storage.ts          local storage (AsyncStorage) + secure storage (SecureStore)
│   ├── network.ts          cek koneksi (expo-network)
│   ├── tokenLog.ts         log alur token di console development
│   ├── posts.service.ts · social.service.ts · messages.service.ts   konten
│   ├── jobPosts.service.ts lowongan dari anggota (Pasang lowongan)
│   └── jobs.service.ts     Himalayas Jobs API
├── controllers/    State dan aksi (React context + hooks)
│   ├── useAuth.ts / AuthProvider.tsx       status login, token, profil
│   ├── BiometricProvider.tsx               login biometrik
│   ├── PreferencesProvider.tsx             ukuran teks
│   ├── useRequest.ts                       state request: idle → loading → success / empty / error
│   ├── useJobs.ts · useJobPosts.ts         lowongan Himalayas · lowongan dari anggota
│   └── PostsProvider · SocialProvider · MessagesProvider · useChat · useComments · useConnections
├── views/          Komponen tampilan (ui/, auth/, feed/, profile/, jobs/, …)
├── theme/          Token desain "Notion + Claude"
└── utils/          validation.ts, jwt.ts, time.ts, profileStrength.ts
```

Aturan alurnya: **app → controllers → services → API**. `models` boleh dipakai semua lapisan. `views` hanya menerima props (dan boleh membaca controller untuk hal kecil seperti user saat ini).

## Notifikasi push (Week 11, mode server)

Push notification dikirim server → **Expo Push Service** → Apple/Google → HP. Supaya HP mendapat **Expo Push Token**, aplikasi harus terhubung ke sebuah project Expo (EAS). Ini cukup dilakukan **sekali** oleh satu anggota tim, lalu hasilnya ikut di-commit di `app.json`:

```bash
npx eas-cli@latest login     # login akun Expo (gratis, daftar di expo.dev)
npx eas-cli@latest init      # membuat project dan menulis extra.eas.projectId + owner ke app.json
```

| Perangkat | Push dari server | Catatan |
|---|---|---|
| iPhone + Expo Go | ✓ | Cara demo utama |
| Android + Expo Go | ✗ | Dihapus dari Expo Go sejak SDK 53. Halaman Notifikasi Push (Lab Developer) menyediakan **notifikasi uji lokal** (tampilan dan aksi saat ditekan tetap bisa dicoba). Push dari server butuh development build (`npx eas-cli@latest build --profile development`) |
| Emulator / simulator, web | ✗ | Tidak ada layanan push |

Laptop yang menjalankan `npm run server` harus terhubung ke internet, karena server mengirim ke `https://exp.host`. Log pengiriman muncul di terminal server sebagai `[push] … · ok`.

## EAS Build (Week 14)

Cara lain selain GitHub Actions, dan untuk Google Play. Build dibuat di cloud dengan **EAS Build** (tidak perlu Android Studio atau Xcode). Profilnya ada di `eas.json`, dan `app.config.ts` menyesuaikan konfigurasi untuk setiap profil.

| Profil | Untuk | Hasil Android | Alamat API | Lab Developer |
|---|---|---|---|---|
| `development` | development build (dev client) | APK | offline-first, atau laptop di mode server | ada |
| `preview` | release candidate untuk diuji tim | **APK** (dipasang langsung) | offline-first, atau diisi di **Server untuk pengujian** (halaman Welcome atau Lab Developer), HTTP boleh | ada |
| `release-apk` | APK yang sama dengan GitHub Release | **APK** | offline-first, tanpa server | tidak ada |
| `production` | Google Play | **AAB** | offline-first, atau `EXPO_PUBLIC_API_URL` dari EAS (**wajib HTTPS**) | tidak ada |

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview      # APK, link/QR untuk memasang

npx eas-cli@latest build --platform android --profile release-apk  # APK versi akhir (Lab Developer disembunyikan)

# Production: kalau memakai server, simpan dulu alamat HTTPS-nya di EAS (sekali), lalu build
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_API_URL --value https://alamat-server-production
npx eas-cli@latest build --platform android --profile production   # AAB
```

- **Application ID:** `com.devjamhub.creativo` (Android dan iOS, di `app.json`). Jangan diganti setelah aplikasi terbit.
- **Versi** `1.0.0` ada di `app.json`. **Build number** dikelola EAS (`appVersionSource: "remote"`) dan naik otomatis setiap build production.
- **`.env` tidak ikut ke EAS Build** karena tidak di-commit. Nilai yang bukan rahasia ditulis di `eas.json`, alamat server production disimpan sebagai environment variable EAS.
- **Jangan menaruh rahasia di `EXPO_PUBLIC_*`.** Nilainya ikut tertulis di dalam aplikasi dan bisa dibaca dari APK.
- Build production **ditolak sebelum dimulai** kalau `EXPO_PUBLIC_API_URL` bukan HTTPS, atau kosong padahal `EXPO_PUBLIC_DATA_MODE=server`. Coba di laptop: `EXPO_PUBLIC_APP_ENV=production npx expo config --type public`.
- Build iOS (`--platform ios`) butuh akun Apple Developer Program untuk signing.

## Aturan kerja tim (Weekly Task)

Weekly Task dikerjakan **satu week dalam satu waktu**, dan setiap week **di-commit secara manual** sebelum week berikutnya dimulai.

**Status:** Week 1–7 dan Week 9–14 sudah dikerjakan; penjelasannya ada di [`Weekly Task/Weekly Task.md`](Weekly%20Task/Weekly%20Task.md).

1. **Satu week saja.** Jangan mulai week berikutnya sebelum week yang sedang dikerjakan selesai, di-commit, dan di-push ke GitHub. Jangan gabungkan dua week dalam satu commit.
2. **Commit wajib manual.** Commit dan push dilakukan sendiri oleh anggota tim, lewat terminal atau Source Control di VS Code, setelah memeriksa perubahannya (`git status`, `git diff`). AI (Claude Code, Codex, Copilot, Cursor, dll.) boleh membantu menulis kode dan menyarankan pesan commit, tetapi **tidak boleh** menjalankan `git commit` atau `git push`.
3. **Wajib update `Weekly Task/Weekly Task.md` setiap selesai mengerjakan satu week.** Week dianggap belum selesai, dan belum boleh di-commit, sebelum dokumen ini diperbarui. Yang wajib ditulis atau diperbarui:
   - bagian baru `## Week <nomor> — <judul materi>`, diletakkan sebelum bagian "Ringkasan", berisi:
     - penjelasan bagaimana prosesnya;
     - Task 1, Task 2, Task 3: apa yang dikerjakan dan di file mana (`file:baris`);
     - **cara mendemokan**: bagian aplikasi mana yang ditunjukkan dan urutannya;
     - jawaban pertanyaan demo dari slide;
   - satu baris baru di tabel **"Ringkasan: modul → fitur Creativo"**;
   - jumlah tes di bagian "Cara menjalankan", kalau ada tes baru.
4. **Sebelum commit, pastikan:**
   - aplikasi sudah dicoba di Expo Go;
   - `npx tsc --noEmit`, `npx expo lint`, dan `npm test` lolos;
   - `Weekly Task.md` sudah diperbarui (aturan 3), dan perubahannya ikut masuk ke commit week itu.
5. **Pesan commit** memakai format `week <nomor>: <ringkasan>`, misalnya:

```bash
git add -A
git commit -m "week 10: <ringkasan materi week 10>"
git push
```

Slide tiap week ada di `Weekly Task/week<nomor>.pdf` (mulai Week 12 berupa deck `week<nomor>.html` yang dibuka di browser). Tes dan lint harus dijalankan di folder yang path-nya tanpa tanda kurung, misalnya hasil `git clone <url-repo> creativo`. Di folder seperti `CREATIVO (Pem. Mobile)`, `jest-expo` dan resolver ESLint salah membaca path, sehingga tes dan lint gagal meskipun kodenya benar.

## Catatan

- Semua teks di aplikasi berbahasa Indonesia. Komentar kode tetap berbahasa Inggris.
- Server memakai HTTP biasa karena berjalan di jaringan lokal untuk development. Untuk produksi, API harus di belakang HTTPS (Himalayas API sudah HTTPS) dan `JWT_SECRET` diisi lewat environment. Build production menolak alamat yang bukan HTTPS, dan HTTP biasa hanya diizinkan di build development dan preview.
- Pemberitahuan di dalam aplikasi: notifikasi dan pesan baru diambil dengan bertanya ke API setiap beberapa detik (polling), pengganti Supabase Realtime.
