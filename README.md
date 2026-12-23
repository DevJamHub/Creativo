# Creativo

Aplikasi mobile (Expo / React Native) yang memadukan media sosial dan LinkedIn. Para profesional memamerkan karya mereka, recruiter dan klien mencari kandidat lewat karya nyata, dan semua orang membangun koneksi profesional.

Data aplikasi berasal dari **Creativo Mock API** (`server/`): REST API kecil berbasis Node.js yang menyimpan datanya di file JSON dan memakai **JWT** untuk login. Supabase ditunda dulu; skema lamanya tetap ada di `supabase/migrations/` untuk dipakai lagi nanti.

Penjelasan lengkap per minggu (materi, file yang ditambah/diubah, hubungan syntax slide ↔ kode, cara mendemokan) ada di [`Weekly Task/Weekly Task.md`](Weekly%20Task/Weekly%20Task.md).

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

## Fitur

- **Masuk / Daftar**: daftar dulu (nama, email, kata sandi), lalu masuk dengan email **atau** username. Bisa juga **masuk dengan sidik jari / Face ID** setelah diaktifkan. Lupa kata sandi memakai kode 6 angka.
- **Beranda**: sapaan, banner + tombol "Lihat Karya", menu cepat, cari profesional, filter bidang dan **Siap direkrut**, karya terbaru.
- **Feed** (Untukmu · Diikuti · Bidangku): foto + caption, suka, komentar dengan balasan, bagikan. Pemilik bisa edit caption atau hapus.
- **+**: upload cepat dari galeri atau kamera.
- **Profil** (gaya LinkedIn), **profil orang lain**, **Koneksi** (saling mengikuti), **Teman** (pesan langsung), **Notifikasi**.
- **Lowongan** (tiga tab):
  - **Di Creativo**: lowongan yang dipasang sesama anggota. Siapa pun bisa memasang lowongan lewat tombol **Pasang**. Pelamar menekan **Kirim pesan**, lalu chat dengan pemasang terbuka berisi pesan pertama yang sudah disiapkan dan masih bisa diubah.
  - **Remote global**: lowongan remote dari [Himalayas Jobs API](https://himalayas.app/api) (API publik, HTTPS). Hanya di Android/iOS karena API ini menolak request dari browser (CORS).
  - **Lowongan saya**: lowongan yang kamu pasang, termasuk yang sudah ditutup. Lowongan bisa diedit, ditutup (tidak terlihat orang lain), dibuka lagi, atau dihapus.
- **Keamanan & Sesi**: token JWT, bukti token tersimpan di SecureStore, data sensitif vs data biasa, login biometrik, keluar.
- **Pengaturan**: kartu Akun (profil yang sama dengan Beranda dan Profil), ukuran teks (disimpan di AsyncStorage), Goyang & Temukan beserta izin sensor gerak, aktivasi notifikasi push, Tentang aplikasi (versi, build number, environment), dan pintu masuk **Lab Developer** (tidak ada di build production).
- **Daftar Tugas** (Profil → Daftar Tugas): to-do list milik sendiri di Creativo API, yaitu tambah (POST), centang selesai (PATCH), hapus, muat ulang, dan "Tandai semua selesai" (request paralel dengan `Promise.allSettled`).
- **Goyang & Temukan** (Beranda): goyangkan HP untuk membuka profil profesional acak (accelerometer + getar). Dinyalakan dan diberi izin di Pengaturan.
- **Notifikasi push**: push otomatis saat karyamu disukai/dikomentari, ada pengikut baru, atau pesan masuk, dan menekan notifikasi membuka halaman yang dimaksud (deep linking). Diaktifkan di Pengaturan → Notifikasi push. Butuh `npx eas-cli@latest init` sekali (lihat "Notifikasi push" di bawah).
- **Lab Developer** (Pengaturan → Lab Developer): halaman demo materi kuliah, dipisah dari fitur pengguna supaya menu Profil dan Pengaturan tetap bersih. Di sini juga ada alamat dan status server API, serta **Server untuk pengujian** untuk build preview. Lab Developer hanya ada di development dan preview, tidak di build production.
  - **Uji Kondisi API** (Week 5, 6, 9, 14): request dengan/tanpa token, 404, 500, 503, data kosong, timeout, offline, respons tidak valid (HTML bukan JSON, format salah), lalu tampilan loading/error/empty dan tombol "Coba Lagi". Ditambah request berurutan vs paralel (`Promise.all` / `allSettled`) dengan waktu terukur, dan JS thread vs UI thread.
  - **Sensor Perangkat** (Week 7): accelerometer, gyroscope, dan magnetometer lewat `expo-sensors`, dengan izin, nilai X/Y/Z real-time, grafik, dan deteksi goyangan + getar.
  - **Lokasi Saya** (Week 10): GPS lewat `expo-location` (latitude, longitude, akurasi), peta dengan marker lewat `react-native-maps`, alamat dari reverse geocoding, dan geofencing area Kampus UMM (notifikasi + getar saat masuk/keluar area), dengan mode pelacakan hemat baterai.
  - **Notifikasi Push** (Week 11): langkah izin → Expo Push Token → token tersimpan di server, notifikasi uji dari server, dan riwayat notifikasi yang diterima/ditekan.
  - **State & Lifecycle** (Week 12): profil dari satu sumber (Context API), preferensi yang dipulihkan dari AsyncStorage saat aplikasi dibuka (hydration), dan riwayat AppState. Pengecekan pesan dan notifikasi dijeda saat aplikasi di background dan dimuat ulang saat kembali.
  - **Performa & Memori** (Week 13): frame rate JS, JS heap, hitungan render kartu feed (React Profiler), dan perbandingan sebelum → sesudah. Feed memakai `React.memo` + `useCallback`, jadi menyukai satu postingan hanya merender ulang kartu itu. Ada juga demo memory leak: timer/listener yang tertinggal tanpa cleanup, dan yang bersih dengan cleanup.
  - **Kesiapan Rilis** (Week 14): identitas aplikasi (application ID, versi, build number, environment) dan pemeriksaan otomatis sebelum rilis (debug mode, alamat API HTTPS, Lab Developer di production). Ada tombol **Simulasikan crash** untuk menunjukkan layar *Terjadi kendala* (ErrorBoundary).

## Menjalankan

Butuh dua terminal di laptop. HP (Expo Go) harus satu Wi-Fi dengan laptop.

Proyek ini memakai **Expo SDK 58** (React Native 0.88, React 19.3), jadi pakai **Expo Go versi terbaru dari App Store / Play Store** (SDK 58). Setelah `git pull` yang mengubah `package.json`, jalankan `npm install` lagi sebelum `npx expo start`.

```bash
npm install

# Terminal 1: server API (port 4000)
npm run server

# Terminal 2: aplikasi
npx expo start
```

Di Expo Go, aplikasi otomatis memanggil API di IP laptop yang menjalankan `expo start` (port 4000). Kalau memakai `npx expo start --tunnel` atau port lain, isi `EXPO_PUBLIC_API_URL` di `.env` (lihat `.env.example`). Build rilis (APK/AAB) tidak menebak alamat server: lihat "Build & rilis" di bawah.

| Perintah | Fungsi |
|---|---|
| `npm run server` | Menjalankan Creativo Mock API. Data disimpan di `server/data/` |
| `npm run server:reset` | Mengembalikan data ke kondisi awal (10 akun dummy, akun hasil daftar dihapus) |
| `npm run seed` | Membuat ulang file seed di `server/seed/` |
| `npm test` | Tes Week 3–14 (berjalan tanpa server dan tanpa internet) |
| `npx tsc --noEmit` · `npx expo lint` | Cek tipe dan lint sebelum commit |
| `npx expo install --check` · `npx expo-doctor` | Cek versi paket cocok dengan SDK 58. Tambah paket selalu dengan `npx expo install <paket>`, bukan `npm install <paket>` |

**Face ID** tidak bisa dipakai di Expo Go untuk iOS (batasan Expo Go); pakai development build (`npx expo run:ios`). **Sidik jari** di Android bisa langsung di Expo Go.

## Akun dummy

Semua akun memakai kata sandi **`Creativo123`**. Masuk bisa dengan email atau username.

| # | Nama | Email | Username | Profesi |
|---|---|---|---|---|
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

Akun-akun ini sudah saling mengikuti, punya 23 karya/post, suka, komentar, pesan, notifikasi, dan 8 lowongan (Rina punya 1 lowongan terbuka dan 1 yang sudah ditutup), jadi aplikasi langsung terlihat hidup. Kalau `server/data/db.json` dibuat sebelum fitur lowongan ada, lowongan contoh ikut dimuat otomatis tanpa `server:reset`.

## Daftar & masuk: datanya disimpan di mana?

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

## Notifikasi push (Week 11)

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

## Build & rilis (Week 14)

Build dibuat di cloud dengan **EAS Build** (tidak perlu Android Studio atau Xcode). Profilnya ada di `eas.json`, dan `app.config.ts` menyesuaikan konfigurasi untuk setiap profil.

| Profil | Untuk | Hasil Android | Alamat API | Lab Developer |
|---|---|---|---|---|
| `development` | development build (dev client) | APK | laptop yang menjalankan `expo start` | ada |
| `preview` | release candidate untuk diuji tim | **APK** (dipasang langsung) | diisi di **Server untuk pengujian** (halaman Welcome atau Lab Developer), HTTP boleh | ada |
| `production` | Google Play | **AAB** | `EXPO_PUBLIC_API_URL` dari EAS, **wajib HTTPS** | tidak ada |

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview      # APK, link/QR untuk memasang

# Production: simpan dulu alamat server HTTPS di EAS (sekali), lalu build
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_API_URL --value https://alamat-server-production
npx eas-cli@latest build --platform android --profile production   # AAB
```

- **Application ID:** `com.devjamhub.creativo` (Android dan iOS, di `app.json`). Jangan diganti setelah aplikasi terbit.
- **Versi** `1.0.0` ada di `app.json`. **Build number** dikelola EAS (`appVersionSource: "remote"`) dan naik otomatis setiap build production.
- **`.env` tidak ikut ke EAS Build** karena tidak di-commit. Nilai yang bukan rahasia ditulis di `eas.json`, alamat server production disimpan sebagai environment variable EAS.
- **Jangan menaruh rahasia di `EXPO_PUBLIC_*`.** Nilainya ikut tertulis di dalam aplikasi dan bisa dibaca dari APK.
- Build production **ditolak sebelum dimulai** kalau `EXPO_PUBLIC_API_URL` kosong atau bukan HTTPS. Coba di laptop: `EXPO_PUBLIC_APP_ENV=production npx expo config --type public`.
- Build iOS (`--platform ios`) butuh akun Apple Developer Program untuk signing.

## API (server/app.js)

| Endpoint | Token | Fungsi |
|---|---|---|
| `POST /auth/register` | – | Daftar akun |
| `POST /auth/login` | – | Email/username + kata sandi → `access_token` |
| `GET /auth/me` · `PATCH /auth/me` | ✓ | Profil sendiri, ubah profil / onboarding |
| `POST /auth/logout` | ✓ | Mencabut token |
| `POST /auth/forgot-password` · `POST /auth/reset-password` | – | Kode reset (tampil di terminal server) + kata sandi baru |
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
| `GET/POST /devices` · `DELETE /devices/:token` · `POST /push/test` | ✓ | Push token perangkat dan notifikasi uji lewat Expo Push Service (Week 11) |
| `GET /demo/status/:code` · `GET /demo/empty` · `GET /demo/slow?ms=` | – | Simulasi 404/500/503, data kosong, timeout (Week 6) |
| `GET /demo/invalid` · `GET /demo/invalid?shape=wrong` | – | Respons tidak valid: halaman HTML, atau JSON dengan format salah (Week 14) |

Coba dari terminal:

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
eas.json            profil EAS Build: development · preview (APK) · production (AAB)

server/             Creativo Mock API (Node.js, tanpa dependensi)
├── index.js            server HTTP (node:http), port 4000
├── app.js              semua endpoint + cek token Bearer
├── lib/                jwt.js (HS256), password.js (scrypt), store.js (file JSON)
├── seed/               10 akun dummy + kontennya (users.json, db.json)
├── scripts/make-seed.js  pembuat seed
├── testing.js          server di dalam proses untuk Jest
└── data/               data yang sedang dipakai (dibuat otomatis, tidak di-commit)

src/
├── app/            Route (Expo Router): tiap file adalah satu layar
├── models/         Bentuk data dan aturan domain, tanpa I/O
├── services/       Akses data
│   ├── api.ts              client API Creativo: token dari SecureStore → Authorization: Bearer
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

## Catatan

- Semua teks di aplikasi berbahasa Indonesia. Komentar kode tetap berbahasa Inggris.
- Server memakai HTTP biasa karena berjalan di jaringan lokal untuk development. Untuk produksi, API harus di belakang HTTPS (Himalayas API sudah HTTPS) dan `JWT_SECRET` diisi lewat environment. Build production menolak alamat yang bukan HTTPS, dan HTTP biasa hanya diizinkan di build development dan preview.
- Notifikasi dan pesan baru diambil dengan bertanya ke API setiap beberapa detik (polling), pengganti Supabase Realtime.
