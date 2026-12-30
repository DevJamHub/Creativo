# Weekly Task — Creativo

Mata kuliah **Pemrograman Mobile**. Contoh di slide memakai aplikasi dosen **PresidentKu**; semua tugas dikerjakan di aplikasi tim, **Creativo**: tempat para profesional memamerkan karya, dan klien/recruiter mencari kandidat lewat karya nyata.

> **Aturan tim:** setiap selesai mengerjakan satu week, dokumen ini **wajib diperbarui** sebelum commit: tambahkan bagian week itu (proses, Task 1–3, cara mendemokan, jawaban pertanyaan demo) dan barisnya di tabel "Ringkasan". Detail aturan ada di `README.md` → "Aturan kerja tim".

Dokumen ini disusun per minggu. Tiap minggu berisi:

1. **Penjelasan materi**: inti slide minggu itu.
2. **Yang ditambah / yang baru** di Creativo.
3. **Hubungan syntax**: potongan kode di slide, lalu kode yang setara di Creativo beserta file dan nomor barisnya.
4. **File** yang ditambah, diubah, atau dihapus.
5. **Checklist** sprint dan jawaban **pertanyaan demo**.

> **Pembaruan 21 Oktober 2026 (Week 6).** Creativo sebelumnya memakai Supabase, sehingga beberapa alur tidak sama dengan modul (misalnya login lewat Supabase Auth, bukan `POST /login`). Mulai Week 6, Supabase **ditunda** dan aplikasi memakai **Creativo Mock API** (`server/`), sehingga register, login, token, dan protected API berjalan persis seperti di slide. Nomor baris di dokumen ini mengikuti kode pada pembaruan tersebut.

**Cara menjalankan** (detail di `README.md`):

```bash
npm install
npx expo start        # langsung jalan: datanya ada di dalam aplikasi (offline-first), tanpa server
npm test              # 252 tes Week 3–14, audit Lab Developer, Pasang Lowongan, dan mode offline; tanpa server dan tanpa internet
```

**Untuk mendemokan materi dengan server** (log token di terminal, `users.json`, push dari server, mode pesawat → banner offline), pakai mode server:

```bash
echo "EXPO_PUBLIC_DATA_MODE=server" >> .env   # sekali saja; hapus barisnya untuk kembali ke mode offline
npm run server        # terminal 1: API di port 4000, data di server/data/*.json
npx expo start -c     # terminal 2: scan QR dengan Expo Go (HP satu Wi-Fi dengan laptop)
```

Akun demo: `rina@creativo.id` / `Creativo123` (anggota) dan `admin@creativo.id` / `Creativo123` (admin). Sepuluh akun anggota lengkap ada di `README.md`.

> **Pembaruan 23 Desember 2026 (audit akhir Week 1–13).** Halaman yang isinya demo materi, yaitu Uji Kondisi API, Sensor Perangkat, Lokasi Saya, Notifikasi Push, State & Lifecycle, dan Performa & Memori, sekarang dibuka dari satu tempat: **Pengaturan → Lab Developer** (`src/app/lab.tsx`, daftarnya di `src/models/lab.ts`). Menu ☰ di Profil dan halaman Pengaturan hanya berisi fitur untuk pengguna. Izin sensor gerak (Goyang & Temukan) dan aktivasi notifikasi push bisa diberikan langsung di Pengaturan, sedangkan alamat dan status server API pindah ke Lab Developer. Jalur demo dan nomor baris di dokumen ini sudah mengikuti susunan tersebut. Tesnya ada di `src/__tests__/lab.test.ts`.

> **Pembaruan 23 Desember 2026 (finalisasi setelah Week 14).** Paket Expo diperbarui ke versi patch terbaru SDK 58 (`npx expo install --fix`; `npx expo-doctor` lolos 20/20), dan aplikasi berhasil di-bundle untuk Android, iOS, dan web. Semua referensi `file:baris` Week 1–14 dicocokkan ulang dengan kode akhir; referensi yang bergeser karena perubahan di minggu-minggu berikutnya sudah diperbaiki.

> **Pembaruan 23 Desember 2026 (branding dan pesan).** Ikon aplikasi, adaptive icon Android (termasuk themed icon), favicon, dan logo splash sekarang memakai logo "C" terakota yang sama dengan `src/views/brand/Logo.tsx`; sebelumnya masih bawaan Expo, dan logo splash putih hampir tidak terlihat di atas latar krem. Ikon iOS berupa bundle Icon Composer `assets/creativo.icon`. Banner Beranda kini menyapa orang yang sama dengan halaman awal, yaitu para profesional: "Temukan rekan lewat karya nyata." Kolom **Baris** di tabel Task 01 Week 2 juga dicocokkan ulang dengan kode akhir.

> **Pembaruan 23 Desember 2026 (pasang lowongan).** Sebelumnya semua lowongan di Creativo diambil dari Himalayas, dan belum ada cara untuk memasang lowongan sendiri. Sekarang setiap akun bisa **memasang lowongan** (Lowongan → **Pasang**, `src/app/post-job.tsx`). Lowongan itu tampil di tab **Di Creativo**, dan pelamar menghubungi pemasangnya lewat **Kirim pesan**, yang membuka chat dengan pesan pertama yang sudah disiapkan (`src/app/job/[id].tsx`). Pemasang bisa mengedit, menutup atau membuka lagi, dan menghapus lowongannya di tab **Lowongan saya**. Endpoint baru di server: `GET/POST /jobs` dan `GET/PATCH/DELETE /jobs/:id`. Hanya pemasang yang boleh mengubah lowongannya, dan isian dicek di aplikasi maupun di server. Data contohnya 8 lowongan dari akun dummy, termasuk 1 lowongan terbuka dan 1 yang sudah ditutup milik Rina. Lowongan Himalayas dari Week 4 tetap ada di tab **Remote global**. Karena itu referensi Week 4 ke `jobs.tsx`, dan referensi ke `server/app.js` serta `_layout.tsx` di Week 5, 6, 11, 12, dan 14, digeser ke nomor baris yang baru. Tesnya ada di `src/__tests__/jobPosts.test.ts`.

> **Pembaruan 30 Desember 2026 (persiapan GitKarya).** Supaya APK dan web preview langsung berisi data tanpa server, Creativo sekarang **offline-first**. Endpoint yang dulu ada di `server/app.js` dipindah ke `server/core.js`, yang tidak memakai modul Node.js, sehingga kode yang sama berjalan di dua tempat: di laptop lewat `server/app.js` (file JSON, `npm run server`), dan **di dalam aplikasi** lewat `src/services/localApi.ts` (AsyncStorage, foto di folder dokumen aplikasi atau IndexedDB di browser). Data awalnya `src/data/seed.ts`. Layar, controller, dan service tidak berubah, karena `api()` tetap menerima status code, JWT, dan pesan error yang sama. Yang juga ditambahkan: akun dan **Panel Admin** (`src/app/admin.tsx`), tombol **Isi akun demo** di halaman masuk, foto demo di `assets/demo/` (sebelumnya link ke website lain), **Pulihkan data demo** di Pengaturan, dan workflow `.github/workflows/rilis.yml` yang membuat `app.apk` dan `web-dist.zip`. Bug yang diperbaiki: versi web gagal tampil karena `expo-notifications` dipanggil di browser, dan layar kosong di web setelah login atau keluar (`src/views/navigation/GoTo.tsx`). Semua referensi `server/app.js:baris` di dokumen ini dipindah ke `server/core.js` dengan nomor baris yang baru. Tesnya ada di `src/__tests__/offline.test.ts`.

---

## Week 1 — Course Orientation & Project Kickoff

### Penjelasan materi

Pertemuan pertama belum coding. Fokusnya menentukan aplikasi yang akan dibangun selama satu semester: **mulai dari masalah pengguna, bukan dari fitur**. Alurnya *Ide → Design → Build → Mobile App*, dikerjakan sebagai tim developer dengan **GitHub** sebagai tempat kerja bersama (repository, commit, branch, pull request) dan workflow berulang *Backlog → Sprint → Build → Test → Demo → Improve*. AI boleh dipakai dengan tiga checkpoint: **Understand, Verify, Modify**.

Target kemampuan (CPMK): merancang UI, mengintegrasikan keamanan, mengakses API dan jaringan, serta fitur perangkat (lokasi, sensor, telepon, pesan) dan komputasi asinkron.

### Yang dikerjakan: Product Canvas Creativo

| Pertanyaan misi | Jawaban Creativo |
|---|---|
| 1. Siapa penggunanya? | Profesional kreatif dan teknis (desainer UI/UX dan grafis, developer, fotografer, arsitek, kreator video, data scientist, marketer), serta klien dan recruiter yang mencari mereka |
| 2. Masalah apa yang mereka hadapi? | Karya tersebar di banyak tempat (Instagram, Behance, GitHub, Google Drive) dan CV tidak menunjukkan karya nyata. Klien sulit menilai kemampuan dan menghubungi kandidat |
| 3. Solusi apa yang ditawarkan? | Satu aplikasi untuk memamerkan karya dan membangun koneksi profesional. Klien mencari berdasarkan bidang dan status **Siap direkrut**, lalu langsung mengirim pesan |
| 4. Aplikasi apa yang dibuat? | **Creativo** — "Tunjukkan karyamu. Perluas relasimu." Aplikasi mobile Expo / React Native |
| 5. Fitur utama (versi awal) | Daftar dan masuk yang aman · profil profesional · unggah karya · feed dengan suka dan komentar · cari profesional · koneksi dan pesan · lowongan kerja |

### Hubungan materi ↔ Creativo

| Konsep di slide | Di Creativo |
|---|---|
| GitHub Repository | Repo `CREATIVO` berisi kode, dokumentasi (`README.md`, `Weekly Task/`), dan data seed |
| Commit | Riwayat per minggu: `week 4`, `JWT login`, `jwt fix`, dst. |
| Branch & Pull Request | Template PR `.github/pull_request_template.md` (PR #1 "setup alur kerja tim") |
| Backlog | Template issue `.github/ISSUE_TEMPLATE/user-story.md` dan `bug.md` |
| Test (workflow) | CI otomatis `.github/workflows/ci.yml`: lint + typecheck + test di setiap push/PR |
| AI: Understand → Verify → Modify | Kode hasil AI selalu dicek dengan `npx tsc --noEmit`, `npx expo lint`, dan `npm test` sebelum commit |

### File

| Status | File |
|---|---|
| Ditambah | `README.md`, `AGENTS.md`, `.github/pull_request_template.md`, `.github/ISSUE_TEMPLATE/user-story.md`, `.github/ISSUE_TEMPLATE/bug.md`, `.github/workflows/ci.yml` |
| Diubah (Week 6) | `.github/workflows/ci.yml` (ditambah job `npm test`), `README.md` (cara menjalankan server dan akun dummy) |

---

## Week 2 — From Idea to Mobile Interface (Sprint 01)

### Penjelasan materi

Ide aplikasi diubah menjadi **antarmuka mobile** dengan **React Native** dan dijalankan di **Expo Go**. UI disusun dari **component** (`View`, `Text`, `Image`, `Pressable`), diberi gaya dengan **StyleSheet**, dan diatur posisinya dengan **Flexbox**. Antarmuka harus:

- **Responsif**: menyesuaikan layar kecil, normal, besar, serta orientasi portrait dan landscape.
- **Inklusif dan aksesibel**: teks mudah dibaca, kontras cukup, target sentuh nyaman, dan bisa dibaca screen reader lewat `accessibilityLabel`, `accessibilityRole`, `accessibilityHint`.

### Yang ditambah / yang baru

- **Task 01 · Build the Mobile UI**: halaman utama **Beranda** memiliki semua elemen minimal dari slide.
- **Task 02 · Responsive**: lebar konten dibatasi agar rapi di tablet, grid karya menambah kolom di layar lebar, dan aplikasi sekarang **bisa diputar ke landscape** (`app.json` → `"orientation": "default"`, sebelumnya dikunci portrait).
- **Task 03 · Accessibility**: label/role/hint di komponen interaktif, target sentuh minimal 44–48 pt, dan pengaturan **Ukuran teks Normal / Besar** di Pengaturan.

### Task 01 — Elemen halaman utama (Beranda, `src/app/(tabs)/home.tsx`)

| Elemen minimal di slide | Di Beranda Creativo | Baris |
|---|---|---|
| Header | Avatar, sapaan "Selamat sore, **Halo, Rina**", tombol notifikasi | 127–145 |
| Judul | "Temukan rekan lewat karya nyata." | 158–160 |
| Informasi utama | Kalimat penjelasan di banner | 161–163 |
| Image / visual | Foto karya terbaru sebagai latar banner (`expo-image`) + gradasi | 149–153 |
| Button / action | Tombol **Lihat Karya →**, menu cepat Karya · Teman · Lowongan · Profil | 164–172, 176–193 |
| Content section | Cari, filter bidang, daftar Profesional, Karya terbaru | 216–285 |
| Navigation | Tab bawah Beranda · Feed · + · Teman · Profil (`src/views/navigation/TabBar.tsx`) | — |

### Hubungan syntax (slide → Creativo)

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `<View>` sebagai wadah | `<View style={styles.topBar}>` | `src/app/(tabs)/home.tsx:127` |
| `<Text>` | `<AppText variant="h3" ...>Halo, {nama}</AppText>` (Text dengan tipografi tema) | `src/views/ui/AppText.tsx:14`, `home.tsx:135–136` |
| `<Image source={...} />` | `<Image source={{ uri: imageUrl(cover) }} contentFit="cover" />` | `home.tsx:150` |
| `<Pressable onPress={...}>` | `<Pressable accessibilityRole="button" onPress={() => router.navigate(item.href)}>` | `home.tsx:179–183` |
| `StyleSheet.create({...})` | `const styles = StyleSheet.create({ ... })` | `home.tsx:294` |
| Flexbox | `topBar: { flexDirection: 'row', alignItems: 'center' }`, `menuItem: { flex: 1 }` | `home.tsx:305, 311` |
| Layout responsif (ukuran layar) | `const { width } = useWindowDimensions();` lalu `gridColumns(width)` → 2, 3, atau 4 kolom | `home.tsx:61–64, 68, 276` |
| Lebar maksimum (tablet) | `maxWidth: CONTENT_MAX_WIDTH` (720) dan `alignSelf: 'center'` | `src/theme/index.ts:105`, `home.tsx:297–300` |
| Tampilan kartu di layar lebar | `const asCard = width >= CARD_BREAKPOINT;` | `src/views/auth/AuthScreen.tsx:14, 28` |
| Orientasi portrait & landscape | `"orientation": "default"` | `app.json:7` |
| `accessible={true}` | Pressable dan Button otomatis accessible; gambar dekoratif diberi `accessible={false}` | `home.tsx:150` |
| `accessibilityLabel="Lihat Program"` | ``accessibilityLabel={`Buka ${item.label}`}``, `accessibilityLabel={label}` di input | `home.tsx:182`, `src/views/auth/AuthInput.tsx:42` |
| `accessibilityRole="button"` | `accessibilityRole="button"`, `"tab"`, `"header"`, `"imagebutton"`, `"alert"` | `src/views/ui/Button.tsx:63`, `TabBar.tsx:66`, `home.tsx:135`, `src/views/feed/PostGrid.tsx:33`, `src/views/ui/ErrorState.tsx:44` |
| `accessibilityHint="Membuka halaman program prioritas"` | `accessibilityHint="Membuka feed karya"` | `home.tsx:169` |
| Minimum touch target | `minHeight: 48` di tab, `minHeight: 72` di menu cepat, `hitSlop` di tombol ikon | `TabBar.tsx:112`, `home.tsx:311`, `src/views/ui/IconButton.tsx:40` |
| Contrast ratio | Teks `ink #191918` di atas kertas `#FAF9F5`; teks putih di banner dibantu gradasi gelap | `src/theme/index.ts`, `home.tsx:153` |
| Readable text | Ukuran teks Normal/Besar mengubah semua `AppText` (`fontSize * textScale`) | `src/views/ui/AppText.tsx:15–17` |

### File

| Status | File |
|---|---|
| Ditambah (Week 2) | `src/app/(tabs)/home.tsx`, `src/app/(tabs)/_layout.tsx`, `src/views/navigation/TabBar.tsx`, `src/views/ui/*` (AppText, Button, IconButton, Avatar, Chip, SearchBar, SectionTitle, EmptyState, Screen), `src/theme/index.ts` |
| Diubah (Week 6) | `src/app/(tabs)/home.tsx` (banner gambar + tombol aksi, menu cepat, grid responsif, state loading/error), `app.json` (landscape), `src/views/ui/AppText.tsx` (ukuran teks), `src/views/ui/Avatar.tsx` |
| Ditambah (Week 6) | `src/controllers/PreferencesProvider.tsx`, `src/app/settings.tsx` |

### Checklist Sprint 01

✅ React Native project berjalan · ✅ Expo Go menjalankan aplikasi · ✅ Mobile UI dibuat · ✅ Component digunakan dengan tepat · ✅ Responsive layout · ✅ Adaptive layout (portrait + landscape) · ✅ Readable text · ✅ Contrast diperhatikan · ✅ Minimum touch target · ✅ Accessibility label · ✅ Accessibility role · ✅ Accessibility hint · ✅ Test pada perangkat · ⬜ Commit · ⬜ Push · ✅ Ready for next sprint

### Pertanyaan demo

1. **Apa yang dibuat?** Beranda Creativo: etalase karya dan profesional, tempat pengguna menemukan rekan untuk terhubung dan berkolaborasi lewat karya nyata.
2. **Component apa yang dipakai?** `View`, `Text` (lewat `AppText`), `Image` (`expo-image`), `Pressable`, `ScrollView`, `FlatList`, `TextInput`, `StyleSheet`.
3. **Bagaimana layout menyesuaikan layar?** Flexbox, `useWindowDimensions` untuk jumlah kolom grid, `maxWidth` agar tidak melebar di tablet, dan orientasi landscape diizinkan.
4. **Apa yang membuat interface inklusif?** Teks bisa diperbesar, kontras tinggi, target sentuh besar, dan informasi tidak hanya lewat warna (error selalu disertai teks dan ikon).
5. **Bagaimana accessibility diterapkan?** Setiap tombol punya `accessibilityRole` dan label; input punya label yang terlihat dan dibacakan; pesan error diumumkan lewat `accessibilityLiveRegion`.

---

## Week 3 — From Interface to Secure Mobile App (Sprint 02)

### Penjelasan materi

UI yang baik harus menjadi UI yang **aman**. Tiga bagian:

1. **Authentication**: mengenali pengguna. Alurnya *User → Credential → Validation → Authenticated → App*, dengan halaman **Register**, **Login**, validasi **PIN/Password**, dan **Biometric** (sidik jari / Face ID).
2. **Local data security**: data **biasa** (tema, bahasa, pengaturan UI) boleh di local storage, tetapi data **sensitif** (token, kredensial, sesi) harus di **secure storage** (Expo SecureStore / Keystore), dan password tidak disimpan sebagai plaintext.
3. **Security validation**: diuji, bukan diasumsikan. Lima skenario: credential benar, credential salah, input kosong, logout, data sensitif.

### Yang ditambah / yang baru

- **Daftar dulu, baru masuk**: Register (Nama Lengkap, Email, Kata Sandi, Konfirmasi) → pesan "Akun berhasil dibuat. Silakan masuk." → Login → Home. Akun tersimpan di `server/data/users.json` dengan kata sandi berupa **hash scrypt**.
- **Login dengan Email atau Username** + kata sandi (tersembunyi, ada tombol mata), "Lupa kata sandi?", dan dua tombol **Sidik Jari** dan **Face ID** di halaman login, persis seperti mockup slide.
- **Login biometrik**: aktifkan sekali (setelah login dengan kata sandi, atau di Profil → Keamanan & Sesi), lalu masuk cukup dengan sidik jari / Face ID.
- **Lupa kata sandi**: kode 6 angka (dalam mode demo muncul di terminal server) + kata sandi baru.
- **Keamanan & Sesi**: menampilkan data sensitif vs data biasa yang benar-benar tersimpan di perangkat.
- Validasi diperketat: kata sandi baru minimal 8 karakter berisi huruf dan angka; 5 kali salah login → dikunci 1 menit.

### Task 01 — Authentication flow

```
Register ──▶ POST /auth/register ──▶ users.json (hash) ──▶ halaman Login (email terisi)
Login    ──▶ validasi input ──▶ POST /auth/login ──▶ server cek hash ──▶ token ──▶ SecureStore ──▶ Home
Biometrik──▶ scan sidik jari/wajah ──▶ token biometrik dari SecureStore ──▶ POST /auth/biometric/login ──▶ Home
```

### Task 02 — Data biasa vs data sensitif

| Data | Jenis | Disimpan di | Kode |
|---|---|---|---|
| Access token (JWT) | Sensitif | SecureStore `access_token` | `src/services/storage.ts:76–84` |
| Token login biometrik | Sensitif | SecureStore `biometric_token` | `src/services/storage.ts:76–84` |
| Kata sandi | Sangat sensitif | **Tidak disimpan di HP**; di server hanya hash scrypt | `server/lib/password.js:12–26` |
| Ukuran teks | Biasa | AsyncStorage `creativo.textSize` | `src/services/storage.ts:24, 31` |
| Tab feed terakhir | Biasa | AsyncStorage `creativo.feedView` | `src/services/storage.ts:24, 29` |
| Nama/email akun biometrik (untuk label di login) | Biasa | AsyncStorage `creativo.biometricAccount` | `src/services/storage.ts:24, 33` |

Layar **Profil → Keamanan & Sesi** membaca kembali kedua storage dan menampilkan mana yang "tersimpan ✓" (`src/app/account.tsx:53–62`).

### Task 03 — Security test (`src/__tests__/security.test.ts`)

| No | Skenario | Hasil yang diharapkan | Tes |
|---|---|---|---|
| 1 | Credential benar | LOGIN_SUCCESS: token diterima, `SecureStore.setItemAsync('access_token', token)` | baris 39 |
| 2 | Credential salah | LOGIN_FAILED: "Email/username atau kata sandi salah.", tanpa token; pesan sama untuk email tak terdaftar; 5x salah → 429 | baris 66 |
| 3 | Input kosong | VALIDATION_ERROR: pesan per field di aplikasi, server juga menolak (400) | baris 90 |
| 4 | Logout | SESSION_CLEARED: token dihapus dari SecureStore dan dicabut di server (token lama → 401) | baris 118 |
| 5 | Data sensitif | PROTECTED: hash scrypt di users.json, tidak ada plaintext; token hanya di SecureStore | baris 141 |

### Hubungan syntax (slide → Creativo)

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `const handleLogin = () => {` | `async function handleLogin() {` | `src/app/(auth)/login.tsx:59` |
| `if (!email \|\| !password) { setError("Email dan password wajib diisi"); return; }` | `if (!validate()) { ... setError('Email/username dan kata sandi wajib diisi.'); return; }` dengan `identifierError()` dan `passwordError()` | `login.tsx:62–65`, `src/utils/validation.ts:22–31` |
| `if (email === user.email && password === user.password)` | Dicek di server, tidak di HP: `const valid = verifyPassword(String(body.password), user?.password_hash);` (hash dibandingkan dengan `timingSafeEqual`) | `server/core.js:434`, `server/lib/password.js:20–26` |
| `setIsAuthenticated(true)` | `setToken(session.token)`; `isAuthenticated: !!token` | `src/controllers/useAuth.ts:127, 202` |
| `setError("Credential tidak valid")` | `setError(result.error)` → banner merah "Email/username atau kata sandi salah." | `login.tsx:67–71` |
| Register: Nama Lengkap, Email, Password, Konfirmasi | `fullNameError`, `emailError`, `newPasswordError`, `confirmPasswordError`, lalu `router.replace({ pathname: '/login', params: { email, registered: '1' } })` | `src/app/(auth)/signup.tsx:33–51` |
| `await SecureStore.setItemAsync("auth_token", token)` | `await SecureStore.setItemAsync(key, value)` dengan kunci `'access_token'` | `src/services/storage.ts:123`, dipanggil di `src/services/auth.service.ts:41` |
| `const token = await SecureStore.getItemAsync("auth_token")` | `await SecureStore.getItemAsync(key)`; saat aplikasi dibuka: `const saved = await auth.storedAccessToken();` | `storage.ts:113`, `useAuth.ts:44` |
| `await SecureStore.deleteItemAsync("auth_token")` (logout) | `await SecureStore.deleteItemAsync(key)` lewat `clearSession()` | `storage.ts:133`, `auth.service.ts:78–79` |
| Local storage untuk data biasa | `await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value))` | `storage.ts:58` |
| Biometric authentication | `LocalAuthentication.supportedAuthenticationTypesAsync()` lalu `LocalAuthentication.authenticateAsync({ promptMessage, cancelLabel: 'Batal' })` | `src/services/biometric.service.ts:44, 69` |
| Tombol "Masuk dengan Biometrik" / "Face ID" | `<BiometricButtons />` dengan tile Sidik Jari dan Face ID | `login.tsx:148`, `src/views/auth/BiometricButtons.tsx:17` |
| Dialog Logout "Apakah Anda yakin ingin keluar?" [Batal] [Logout] | `Alert.alert('Keluar', 'Apakah kamu yakin ingin keluar? ...', [Batal, Keluar])` | `src/views/auth/confirmSignOut.ts:13` |
| `const testCases = [{ name: "Valid credential", expected: "LOGIN_SUCCESS" }, ...]` | `describe('1. Credential benar → LOGIN_SUCCESS')` … `describe('5. Data sensitif → PROTECTED')` | `src/__tests__/security.test.ts:39–141` |
| Accessibility tetap dari Week 2 | Input punya label terlihat + `accessibilityLabel`, tombol mata "Tampilkan kata sandi", error diumumkan | `src/views/auth/AuthInput.tsx:42, 56, 63` |

### File

| Status | File |
|---|---|
| Ditambah (Week 3) | `src/app/(auth)/welcome.tsx`, `login.tsx`, `signup.tsx`, `forgot-password.tsx`, `src/views/auth/*`, `src/controllers/useAuth.ts`, `AuthProvider.tsx`, `src/services/storage.ts`, `src/utils/validation.ts`, `src/__tests__/security.test.ts` |
| Ditambah (Week 6) | `server/` (API + `users.json`), `src/services/biometric.service.ts`, `src/views/auth/BiometricButtons.tsx`, `src/app/account.tsx` (versi baru: Keamanan & Sesi) |
| Diubah (Week 6) | `login.tsx` (Email/Username, ikon input, tombol Sidik Jari & Face ID), `signup.tsx` (setelah daftar → Login), `forgot-password.tsx` (kode 6 angka), `welcome.tsx` (tombol Masuk & Daftar), `useAuth.ts`, `BiometricProvider.tsx` (dari kunci aplikasi menjadi login biometrik), `storage.ts` (SecureStore langsung dengan kunci `access_token`), `validation.ts`, `AuthInput.tsx`, `ErrorBanner.tsx`, `confirmSignOut.ts`, `security.test.ts` |
| Dihapus (Week 6) | `src/views/auth/SocialButtons.tsx`, `SocialButton.tsx` (Google/Apple, butuh Supabase), `src/views/auth/BiometricLockScreen.tsx`, `src/app/reset-password.tsx`, `src/app/auth/callback.tsx` |

### Checklist Sprint 02

✅ React Native project berjalan · ✅ Expo Go menjalankan aplikasi · ✅ Login dibuat · ✅ Register dibuat · ✅ Credential validation · ✅ Password/PIN validation · ✅ Authentication flow (register → login → home) · ✅ Secure storage · ✅ Sensitive data identified · ✅ Sensitive data protected · ✅ Logout · ✅ Session cleared · ✅ Security testing · ✅ Accessibility tetap diterapkan · ✅ Test pada perangkat · ⬜ Commit · ⬜ Push · ✅ Ready for next sprint

### Pertanyaan demo

1. **Bagaimana proses login bekerja?** Input divalidasi di aplikasi dulu. Kalau lengkap, email/username dan kata sandi dikirim ke `POST /auth/login`. Server mencari akun dan membandingkan hash kata sandi. Jika cocok, server mengirim token, token disimpan di SecureStore, dan aplikasi masuk ke Beranda.
2. **Bagaimana aplikasi tahu credential valid?** Server menghitung hash scrypt dari kata sandi yang dikirim dan membandingkannya dengan hash di `users.json`. Aplikasi tidak pernah menyimpan atau membandingkan kata sandi sendiri.
3. **Data apa yang dianggap sensitif?** Access token, token login biometrik, dan kata sandi.
4. **Di mana data sensitif disimpan?** Token di SecureStore (Keychain iOS / Keystore Android, terenkripsi). Kata sandi tidak disimpan di HP; di server hanya berupa hash.
5. **Apa yang terjadi saat logout?** Konfirmasi muncul. Setelah setuju, server mencabut token, token dihapus dari SecureStore, status login menjadi `false`, dan aplikasi kembali ke halaman Masuk.
6. **Bagaimana menguji keamanannya?** Lima skenario matriks di atas dijalankan otomatis dengan `npm test`, dan dicoba manual di aplikasi (login benar/salah, input kosong, logout, lalu cek Keamanan & Sesi).

---

## Week 4 — From Interactive to Data-Driven (Sprint 03)

### Penjelasan materi

Aplikasi mengambil **data nyata** dari **REST API**. Alurnya *Request → REST API → Response → JSON → tampil di UI*. Konsep yang dipakai:

- **Asynchronous JavaScript**: proses lama (request) berjalan tanpa menghentikan aplikasi. Hasilnya ditangani dengan **Promise** (`.then()`) atau **async/await**.
- **Fetch API**: `fetch(url)` → `response.json()` → object JavaScript.
- **JSON** dan **array of objects**: data dari API diolah, lalu **dirender banyak** dengan perulangan.
- **Loading state** saat menunggu, dan **error handling** (`try/catch`, `response.ok`) saat gagal.

### Yang ditambah / yang baru

- **Lowongan** (Profil → Lowongan, atau menu cepat di Beranda; tab **Remote global**): lowongan kerja remote dari **Himalayas Jobs API** (`https://himalayas.app/jobs/api/search`, publik, HTTPS), difilter sesuai profesi dan "Bisa dari Indonesia".
- Status data **Mengambil data… / Data berhasil dimuat / Gagal memuat data**, tombol **Coba Lagi**, dan tarik untuk memuat ulang.
- Week 6 menambahkan: semua data aplikasi (karya, profil, komentar, pesan) kini juga berasal dari REST API sendiri (`server/`), dengan pola fetch yang sama.

### Hubungan syntax (slide → Creativo)

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `fetch('api/program').then(res => res.json()).then(data => ...)` | `response = await fetch(url, init);` lalu `return { data: (await response.json()) as T, error: null };` | `src/services/http.ts:153, 172` |
| `async function loadPrograms() { try { ... } catch (error) { console.error(error) } }` | `export async function requestJson(...)` dengan `try { ... } catch (err) { return failure(...) }` | `src/services/http.ts:122–180` |
| `const url = "https://api.example.com/program"` | `export const JOBS_SEARCH_URL = 'https://himalayas.app/jobs/api/search';` | `src/services/jobs.service.ts:14` |
| `GET /api/program` + `Accept: application/json` | `getJson(url)` mengirim `headers: { Accept: 'application/json' }` | `src/services/http.ts:217–219` |
| JSON → JavaScript (`data.nama`) | `parseJobPage(json)` mengubah JSON Himalayas menjadi `Job[]` berlabel Indonesia | `src/models/job.ts:176` |
| Array of objects + `programs.forEach(program => ...)` | `<FlatList data={jobs} renderItem={({ item }) => <JobCard job={item} />} keyExtractor={(job) => job.id} />` | `src/app/jobs.tsx:259–262` |
| Render data ke DOM (`title.textContent = data.nama`) | Data masuk ke state React, lalu ditampilkan oleh komponen `JobCard` | `src/views/jobs/JobCard.tsx` |
| Loading state: `container.textContent = "Mengambil data..."` | `<LoadingState />` → "Memuat data… Mohon tunggu sebentar." | `src/app/jobs.tsx:237`, `src/views/ui/LoadingState.tsx:9` |
| `if (!response.ok) { throw new Error("Gagal mengambil data") }` | `if (!response.ok) { ... return failure(apiError(kind, response.status)) }` | `src/services/http.ts:160–168` |
| Error message: "Gagal mengambil data" + Coba Lagi | `<ErrorState kind={error?.kind} message={error?.message} onRetry={reload} />` | `src/app/jobs.tsx:239` |
| Status "Data berhasil dimuat" | `<DataStatus status={refreshing ? 'loading' : status} />` | `src/app/jobs.tsx:220` |
| Request → Loading → Response → Data | `jobsReducer`: `request` → `success` / `failure` | `src/controllers/useJobs.ts:30` |

### Tes (`src/__tests__/api.test.ts`)

Lima poin checklist Task 03: **1** request berhasil (baris 71) · **2** JSON terbaca (88) · **3** data tampil (129) · **4** loading ditampilkan (137) · **5** error ditangani: 404, 429, 500, server tidak bisa dihubungi, HP offline, timeout, body bukan JSON, request lama dibatalkan (160).

### File

| Status | File |
|---|---|
| Ditambah (Week 4) | `src/app/jobs.tsx`, `src/controllers/useJobs.ts`, `src/models/job.ts`, `src/services/http.ts`, `src/services/jobs.service.ts`, `src/views/jobs/JobCard.tsx`, `src/views/ui/DataStatus.tsx`, `ErrorState.tsx`, `LoadingState.tsx`, `src/__tests__/api.test.ts` |
| Diubah (Week 6) | `src/services/http.ts` (dipakai juga untuk POST/PATCH/DELETE ke API sendiri, membedakan offline dan network error), `src/app/jobs.tsx` (error sesuai jenisnya), `src/views/ui/LoadingState.tsx`, `ErrorState.tsx`, `src/__tests__/api.test.ts` |

### Checklist Sprint 03

✅ API request · ✅ JSON · ✅ JavaScript processing · ✅ Dynamic data · ✅ Loading · ✅ Error handling · ✅ Test · ⬜ Commit · ⬜ Push

### Pertanyaan demo

1. **API apa yang digunakan?** Himalayas Jobs API untuk lowongan, dan Creativo Mock API untuk data aplikasi (sejak Week 6).
2. **Data apa yang diambil?** Daftar lowongan remote (judul, perusahaan, gaji, lokasi, tautan lamaran) sesuai bidang pengguna.
3. **Bagaimana data diproses?** `fetch` → cek `response.ok` → `response.json()` → `parseJobPage()` membersihkan data rusak/duplikat dan menerjemahkan label → disimpan di state → `FlatList` merender `JobCard`.
4. **Apa yang terjadi ketika request gagal?** Tampil layar error dengan pesan yang jelas dan tombol **Coba Lagi**. Jika data lama sudah ada, data lama tetap tampil dan muncul pesan "Gagal memperbarui data".

---

## Week 5 — From API to Secure API (Sprint 04)

### Penjelasan materi

"API yang dapat diakses bukan berarti API yang boleh diakses siapa saja." Dipakai **token-based authentication**:

1. **Login** mengirim email + password ke server (`POST /login`).
2. Server memverifikasi kredensial dan mengirim **access token** berupa **JWT** (`header.payload.signature`; payload berisi `sub`, `name`, `role`, `exp`; signature dibuat dengan secret key).
3. Aplikasi menyimpan token secara aman di **SecureStore**.
4. Setiap request ke **protected endpoint** membawa header `Authorization: Bearer <token>`, idealnya ditambahkan otomatis oleh **interceptor**.
5. Server **memvalidasi token** (signature, masa berlaku, hak akses). Tanpa token yang valid → **401**.
6. **Logout** menghapus token, mengakhiri session, dan kembali ke halaman login. Semua komunikasi sebaiknya lewat **HTTPS**.

### Yang ditambah / yang baru

- **Creativo Mock API** (`server/`): server Node.js tanpa dependensi, persis seperti `mock-server.js` di demo dosen. JWT HS256 dibuat dan diverifikasi sendiri (`server/lib/jwt.js`).
- **Login melalui API**: `POST /auth/login` → `{ access_token, token_type: "Bearer", expires_in: 3600, user }`.
- **Interceptor** `api()` membaca token dari SecureStore dan menambahkan `Authorization: Bearer` di setiap request terproteksi.
- **Protected endpoint**: semua data (`/posts`, `/profiles`, `/auth/me`, …) menolak request tanpa token dengan 401. Token yang dipalsukan, kedaluwarsa (lebih dari 60 menit), atau sudah logout juga ditolak.
- **Session**: 401 di mana pun membuat aplikasi menghapus token dan kembali ke Masuk ("Sesi kamu telah berakhir"). Logout mencabut token di server (daftar `jti` yang dicabut) lalu menghapusnya dari HP.
- **Uji Kondisi API** (Pengaturan → Lab Developer → Uji Kondisi API): tombol **Dengan token** (200) dan **Tanpa token** (401) untuk demo.
- Log development mengikuti format slide (lihat contoh log di bawah).

### Hubungan syntax (slide → Creativo)

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `const response = await fetch("/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) })` | `api('/auth/login', { method: 'POST', auth: false, body: { identifier, password } })`; `requestJson` menambahkan `Content-Type: application/json` dan `init.body = JSON.stringify(body)` | `src/services/auth.service.ts:65–69`, `src/services/http.ts:140–143` |
| `const data = await response.json();` | `return { data: (await response.json()) as T, error: null };` | `src/services/http.ts:172` |
| `await SecureStore.setItemAsync("access_token", data.access_token)` | `startSession()`: `secureStore.set(secureKeys.accessToken, access_token)` → `SecureStore.setItemAsync('access_token', ...)` | `src/services/auth.service.ts:39–46`, `storage.ts:123` |
| Response login `{ "access_token": "eyJhbGciOi...", "user": { "id": 1, "name": "User" } }` | `issueSession(user)` → `{ access_token, token_type: 'Bearer', expires_in, expires_at, user }` | `server/core.js:170–180` |
| JWT header `{ "alg": "HS256", "typ": "JWT" }` + payload `{ "sub", "name", "role", "exp" }` | `signJwt({ sub: user.id, name, email, role: 'user', iat, exp, jti }, secret)` | `server/lib/jwt.js:14–18`, `server/core.js:173–173` |
| Signature diverifikasi dengan secret key | `crypto.createHmac('sha256', secret)` + `crypto.timingSafeEqual(given, expected)`; `exp` dicek | `server/lib/jwt.js:23–41` |
| `const token = await SecureStore.getItemAsync("access_token")` | `const token = auth ? await secureStore.get(secureKeys.accessToken) : null;` | `src/services/api.ts:64` |
| ``headers: { Authorization: `Bearer ${token}` }`` | ``if (token) headers.Authorization = `Bearer ${token}`;`` | `src/services/api.ts:65` |
| `api.interceptors.request.use(async (config) => { ... })` | Fungsi `api()` dipakai oleh semua service, jadi header tidak ditulis berulang | `src/services/api.ts:55–90` |
| `GET https://api.presidentku.id/programs` (protected) | `api<{ posts: Post[] }>('/posts')` → `GET /posts` dengan Bearer | `src/services/posts.service.ts`, `server/core.js:652` |
| Server memvalidasi token | `authenticate(header)`: format `Bearer`, signature, `exp`, `jti` dicabut, akun ada | `server/core.js:191–206` |
| "Request tanpa token ditolak" | `fail(401, 'Akses ditolak: token tidak ada...', 'token_missing')` | `server/core.js:183–188, 1411–1413` |
| `SecureStore.deleteItemAsync("access_token")` saat logout | `logout()`: `POST /auth/logout` lalu `clearSession()` → `SecureStore.deleteItemAsync('access_token')` | `src/services/auth.service.ts:78–90` |
| `setIsAuthenticated(false)` | `setToken(null)` di `signOut` | `src/controllers/useAuth.ts:153–168` |
| `router.replace("/login")` | `Stack.Protected` menutup layar aplikasi, `index` mengalihkan: `<Redirect href={exitReason ? '/login' : '/welcome'} />` | `src/app/_layout.tsx:56–89`, `src/app/index.tsx:21` |
| Contoh log `[2] Login request → POST /login` … `[8] Logout → token deleted` | `logAuth('Login request → POST /auth/login')`, `logTokenSaved()`, `logApi(...)` | `src/services/tokenLog.ts`, `auth.service.ts` |

### Contoh log saat demo

Terminal **Metro** (aplikasi):

```
[auth] Aplikasi dibuka → belum login (tidak ada token)
[auth] Login request → POST /auth/login
[api] POST /auth/login → 200 OK (45 ms) · tanpa token
[auth] Response 200: access_token diterima → Bearer eyJhbGciOi…q4Y-fs (JWT HS256 · berlaku 60 menit lagi)
[auth] Token disimpan ke SecureStore (terenkripsi) dengan kunci "access_token"
[auth] Authentication state → isAuthenticated: true, masuk ke aplikasi
[api] GET /posts → 200 OK (6 ms) · Authorization: Bearer eyJhbGciOi…q4Y-fs (JWT HS256 · berlaku 60 menit lagi)
[auth] Logout request → POST /auth/logout
[auth] Token dihapus dari SecureStore → sesi berakhir
[auth] Authentication state → isAuthenticated: false, kembali ke halaman login
```

Terminal **server** (`npm run server`):

```
[auth] Login berhasil: rina@creativo.id → access token dibuat (JWT HS256, berlaku 60 menit): eyJhbGciOi…q4Y-fs
[api] GET /posts → 200 (0 ms) · Bearer eyJhbGciOi…q4Y-fs ✓ rina@creativo.id
[api] GET /posts → 401 (0 ms) · ditolak: tanpa token
[auth] Logout: rina@creativo.id → token dicabut, tidak bisa dipakai lagi
[api] GET /auth/me → 401 (0 ms) · ditolak: token_revoked (Bearer eyJhbGciOi…q4Y-fs)
```

### Tes (`src/__tests__/token.test.ts`)

Task 01 (baris 40): JWT tiga bagian, HS256, payload, disimpan di `access_token`. Task 02 (60): interceptor mengirim Bearer, dengan token → 200, tanpa token → 401, token dipalsukan → 401 `token_invalid`, token kedaluwarsa → 401 `token_expired` dan aplikasi diberi tahu. Task 03 (114): logout menghapus token, login lagi memberi token baru, reset kata sandi mencabut token lama. Ditambah login biometrik (149) dan token yang selalu disamarkan di log (172).

### File

| Status | File |
|---|---|
| Ditambah (Week 5) | `src/utils/jwt.ts`, `src/services/tokenLog.ts`, `src/app/account.tsx`, `src/__tests__/token.test.ts` |
| Ditambah (Week 6) | `server/index.js`, `server/app.js`, `server/lib/jwt.js`, `server/lib/password.js`, `server/lib/store.js`, `server/testing.js`, `src/services/api.ts`, `src/app/api-lab.tsx` |
| Diubah (Week 6) | `src/services/auth.service.ts` (login ke API sendiri), `src/controllers/useAuth.ts` (token di SecureStore sebagai status login), `src/services/tokenLog.ts`, `src/utils/jwt.ts`, `src/app/account.tsx`, `src/app/index.tsx`, `src/app/_layout.tsx`, `src/__tests__/token.test.ts` |
| Dihapus (Week 6) | `src/services/supabase.ts` (Supabase ditunda; skema tetap di `supabase/migrations/`) |

### Checklist Sprint 04

✅ Token-based authentication · ✅ Login melalui API · ✅ Access token · ✅ Bearer token · ✅ Authorization header · ✅ JWT concept · ✅ HTTPS (Himalayas; mock API lokal memakai HTTP khusus development, lihat catatan) · ✅ Secure token storage · ✅ Protected endpoint · ✅ Token validation · ✅ Secure API request · ✅ Logout · ✅ Session cleared · ✅ Test authenticated request · ✅ Test unauthenticated request · ✅ Test pada Expo Go · ⬜ Commit · ⬜ Push · ✅ Ready for next sprint

> **Catatan HTTPS.** Mock API berjalan di laptop dan diakses lewat Wi-Fi lokal dengan HTTP, seperti `mock-server.js` di demo dosen. Di produksi, server harus di belakang HTTPS agar token tidak bisa disadap, dan `JWT_SECRET` diisi lewat environment.

### Pertanyaan demo

1. **Dari mana access token diperoleh?** Dari response `POST /auth/login` setelah server memverifikasi email/username dan kata sandi.
2. **Di mana token disimpan?** Di SecureStore dengan kunci `access_token` (terlihat di Keamanan & Sesi: "Disimpan di SecureStore ✓").
3. **Bagaimana token dikirim ke API?** Fungsi `api()` membacanya dari SecureStore dan menambahkan `Authorization: Bearer <token>` di setiap request terproteksi.
4. **Apa fungsi Bearer token?** Bukti bahwa request berasal dari pengguna yang sudah login. Siapa pun yang membawa token valid dianggap pemiliknya, karena itu token harus disimpan aman dan dikirim lewat HTTPS.
5. **Apa yang terjadi jika token tidak dikirim?** Server menjawab 401 "Akses ditolak: token tidak ada" dan tidak memberikan data (coba: Uji Kondisi API → Tanpa token).
6. **Apa yang terjadi ketika logout?** Server mencabut token, token dihapus dari SecureStore, status login menjadi `false`, dan aplikasi kembali ke halaman Masuk. Token lama tidak bisa dipakai lagi.

---

## Week 6 — From Successful API to Reliable API (Sprint 05: Error Handling & Offline)

### Penjelasan materi

Tidak semua request berhasil. Aplikasi yang baik **tetap memberi feedback yang jelas** walaupun API tidak bisa diakses. Empat kemungkinan hasil request:

| Hasil | Arti | Contoh |
|---|---|---|
| **Success** | Status 2xx, data diterima | `200 OK` |
| **HTTP error** | Server menjawab dengan error | 4xx kesalahan client (`400`, `401`, `403`, `404`), 5xx kesalahan server (`500`, `503`) |
| **Timeout** | Server terlalu lama menjawab | request dihentikan setelah batas waktu |
| **No internet** | HP tidak punya koneksi | "Network request failed" |

Setiap request punya **state UI**: *idle → loading → success / error / empty*. Aplikasi harus punya **loading indicator**, **error message**, **empty state**, **timeout handling**, **offline handling**, dan tombol **Coba Lagi (retry)**.

### Yang ditambah / yang baru

**Sesuai slide Week 6:**

- **Task 01 · Handle API error**: `response.ok` dan status code selalu dicek. Status dibedakan: 400 validasi, 401 belum login/token tidak valid, 403 tidak punya akses, 404 tidak ditemukan, 409 sudah ada, 5xx server error. Pesan error dari server ditampilkan, dan data tidak ditampilkan saat request gagal.
- **Task 02 · Loading, error & retry**: `useRequest` (state idle → loading → success / empty / error, dengan hitungan percobaan). `ErrorState` memilih ikon dan judul sesuai jenis error ("Data tidak ditemukan", "Terjadi kesalahan pada server", "Waktu habis", "Tidak ada koneksi internet"). Tombol **Coba Lagi** berubah menjadi "Mencoba lagi…".
- **Task 03 · Handle offline**: sebelum request, aplikasi memeriksa koneksi (`expo-network`). Tanpa koneksi → langsung state offline tanpa mengirim request. Setelah request gagal, dicek lagi untuk membedakan "tidak ada internet" dan "server tidak bisa dihubungi". **Banner merah** muncul di atas layar selama HP offline.
- **Uji Kondisi API** (Pengaturan → Lab Developer): tombol untuk 200 (lambat 2 detik), data kosong, 404, 500, 503, timeout, dengan/tanpa token. Offline dicoba dengan mode pesawat.

**Penyesuaian aplikasi dengan modul 1–6 (dikerjakan di minggu yang sama):**

- **Supabase ditunda.** Semua data kini lewat **Creativo Mock API** (`server/`): akun di `server/data/users.json`, konten di `server/data/db.json`.
- **10 akun dummy** lengkap dengan karya, suka, komentar, koneksi, pesan, dan notifikasi (`server/seed/`, dibuat oleh `server/scripts/make-seed.js`). Kata sandi semua akun `Creativo123`.
- **Daftar → Masuk → Beranda** sesuai alur Week 3, login dengan email atau username.
- **Tombol Sidik Jari dan Face ID di halaman Masuk** (login biometrik).
- Beranda dilengkapi banner, tombol aksi, dan menu cepat (Week 2); landscape diizinkan.
- Notifikasi dan pesan baru diambil dengan **polling** (bertanya ke API setiap beberapa detik) sebagai pengganti Supabase Realtime.

### Hubungan syntax (slide → Creativo)

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `const fetchData = async () => { try { const response = await fetch(url);` | `requestJson()`: `try { ... response = await fetch(url, init); ... }` | `src/services/http.ts:122–180` |
| `if (!response.ok) { throw new Error("Request failed"); }` | `if (!response.ok) { const kind = kindForStatus(response.status, detailedErrors); ... return failure(...) }` (tidak melempar, tapi mengembalikan error yang jelas) | `http.ts:160–168` |
| ``throw new Error(`HTTP ${response.status}`)`` (4xx / 5xx) | `kindForStatus()`: 400/422 → `validation`, 401 → `unauthorized`, 403 → `forbidden`, 404 → `not_found`, 409 → `conflict`, 429 → `rate_limited`, ≥500 → `server` | `http.ts:76–89` |
| `const data = await response.json(); setData(data);` | `return { data: (await response.json()) as T, error: null };` → `dispatch({ type: 'success', data, empty })` | `http.ts:172`, `src/controllers/useRequest.ts:37` |
| `catch (error) { setError(error.message) }` | `catch (err) { return failure(apiError(...)) }` → `dispatch({ type: 'failure', error })` | `http.ts:154–157`, `useRequest.ts:39` |
| `setLoading(true); setError(null);` | `case 'start': return { status: 'loading', data: null, error: null, ... }` | `useRequest.ts:35` |
| `finally { setLoading(false) }` | Status loading selesai di `success` / `failure` (setiap request pasti berakhir di salah satunya) | `useRequest.ts:33–43` |
| Tombol "Coba Lagi" → request ulang | `const retry = useCallback(() => start(true), [start]);` dan `<Button label={retrying ? 'Mencoba lagi…' : 'Coba Lagi'} />` | `useRequest.ts:85`, `src/views/ui/ErrorState.tsx:55` |
| Empty state "Belum ada data" | `case 'success': status: action.empty ? 'empty' : 'success'` + `<EmptyState title="Belum ada data" />` | `useRequest.ts:37`, `src/app/api-lab.tsx` |
| Timeout ("Tentukan batas waktu, misal 10–30 detik") | `setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs)` dengan batas 15 detik; hasilnya kind `timeout` | `http.ts:128–132, 137` |
| Check connection → Online? → API request | `if (!(await hasConnection())) return failure(apiError('offline'))` | `http.ts:147`, `src/services/network.ts:9` |
| Offline state "Tidak ada koneksi internet. Periksa koneksi Anda dan coba lagi." | `messages.offline` + `<OfflineBanner />` dengan `useNetworkState()` | `http.ts` (`messages`), `src/views/ui/OfflineBanner.tsx:17` |
| Network error vs offline | `failure(apiError(abortKind() ?? ((await hasInternet()) ? 'network' : 'offline')))` | `http.ts:156` |
| Tampilan Loading / Success / Error / Empty / Offline / Timeout | `ErrorState` memilih ikon + judul per jenis: `offline`, `network`, `timeout`, `not_found`, `server`, `unauthorized`, dan `invalid_json` (Week 14) | `src/views/ui/ErrorState.tsx:15–25` |
| Contoh response `HTTP/1.1 404` `{ "success": false, "message": "..." }` | `GET /demo/status/:code` → `{ success: false, message: 'Data tidak ditemukan.' }` | `server/core.js:1334–1345` |
| Server lambat | `GET /demo/slow?ms=8000` menunggu sebelum menjawab | `server/core.js:1350–1360` |

### Tes (`src/__tests__/reliable.test.ts`)

Task 01 (baris 30): 2xx dibaca; 400, 401, 403, 404, 500, 503 masing-masing menghasilkan jenis dan pesan yang benar tanpa data; endpoint tidak dikenal → 404. Task 02 (57): idle → loading → success, 200 kosong → empty, error tidak menampilkan data lama, Coba Lagi menambah hitungan percobaan. Task 03 (92): tanpa koneksi → offline tanpa request, internet putus → offline, server mati → network, server lambat → timeout, koneksi kembali → data berhasil dimuat.

Hasil `npm test` (21 Okt 2026):

```
PASS src/__tests__/reliable.test.ts     (Week 6)
PASS src/__tests__/security.test.ts     (Week 3)
PASS src/__tests__/token.test.ts        (Week 5)
PASS src/__tests__/api.test.ts          (Week 4)
Test Suites: 4 passed, 4 total
Tests:       68 passed, 68 total
```

### File

**Ditambah**

| File | Isi |
|---|---|
| `server/index.js` | Server HTTP (`node:http`), port 4000, CORS untuk versi web, menampilkan alamat Wi-Fi untuk HP |
| `server/app.js` | Semua endpoint, cek token Bearer, notifikasi, endpoint demo 404/500/503/kosong/lambat (sejak 30 Desember 2026 ada di `server/core.js`) |
| `server/lib/jwt.js` · `password.js` · `store.js` | JWT HS256 · hash scrypt · penyimpanan file JSON |
| `server/seed/users.json` · `db.json` | 10 akun dummy dan kontennya |
| `server/scripts/make-seed.js` | Pembuat data seed |
| `server/testing.js` | Server di dalam proses untuk Jest |
| `src/services/api.ts` | Client API + interceptor token + polling |
| `src/services/network.ts` | Cek koneksi (`expo-network`) |
| `src/services/biometric.service.ts` | Sidik jari / Face ID |
| `src/controllers/useRequest.ts` | State request idle/loading/success/empty/error + retry |
| `src/controllers/PreferencesProvider.tsx` | Ukuran teks (AsyncStorage) |
| `src/views/ui/OfflineBanner.tsx` | Banner "Tidak ada koneksi internet" |
| `src/views/auth/BiometricButtons.tsx` | Tile Sidik Jari dan Face ID di halaman Masuk |
| `src/app/settings.tsx` · `src/app/api-lab.tsx` | Pengaturan · Uji Kondisi API |
| `src/__tests__/reliable.test.ts` · `jest.setup.ts` | Tes Week 6 · simulasi SecureStore, AsyncStorage, dan koneksi |

**Diubah**

| File | Perubahan |
|---|---|
| `src/services/http.ts` | `requestJson` untuk semua method, jenis error per status, offline vs network, cek koneksi |
| `src/services/auth.service.ts` · `storage.ts` · `tokenLog.ts` · `posts.service.ts` · `social.service.ts` · `messages.service.ts` | Dari Supabase ke Creativo API |
| `src/controllers/useAuth.ts` · `BiometricProvider.tsx` · `PostsProvider.tsx` · `SocialProvider.tsx` · `MessagesProvider.tsx` · `useChat.ts` · `useComments.ts` | Token di SecureStore sebagai status login; login biometrik; jenis error; polling |
| `src/app/(auth)/*` · `index.tsx` · `_layout.tsx` · `account.tsx` · `(tabs)/home.tsx` · `(tabs)/feed.tsx` · `(tabs)/profile.tsx` · `edit-profile.tsx` · `jobs.tsx` | Alur Daftar → Masuk, tombol biometrik, Keamanan & Sesi, banner Beranda, state loading/error, menu Pengaturan |
| `src/views/ui/ErrorState.tsx` · `LoadingState.tsx` · `AppText.tsx` · `Avatar.tsx` · `src/views/auth/AuthInput.tsx` · `ErrorBanner.tsx` · `confirmSignOut.ts` | Ikon/judul per jenis error, "Mencoba lagi…", ukuran teks, ikon input, banner sukses |
| `src/models/profile.ts` · `post.ts` · `message.ts` · `notification.ts` · `src/utils/validation.ts` · `jwt.ts` | `username`, alamat foto, urutan pesan, aturan kata sandi baru |
| `src/__tests__/security.test.ts` · `token.test.ts` · `api.test.ts` | Menguji server sungguhan di dalam proses |
| `package.json` · `app.json` · `.gitignore` · `.env.example` · `README.md` · `.github/workflows/ci.yml` | Skrip `server`, `server:reset`, `seed`; `expo-network`; landscape; `server/data/` tidak di-commit; dokumentasi; CI menjalankan tes |

**Dihapus**

`src/services/supabase.ts`, `src/app/auth/callback.tsx`, `src/app/reset-password.tsx`, `src/views/auth/SocialButtons.tsx`, `SocialButton.tsx`, `BiometricLockScreen.tsx`; dependensi `@supabase/supabase-js`, `aes-js`, `@types/aes-js`, `expo-crypto`; dokumen `Weekly Task/week3.md`, `week4.md`, `week5.md` (digantikan dokumen ini).

### Final checklist Sprint 05

| # | Item | Status | # | Item | Status |
|---|---|---|---|---|---|
| 1 | HTTP 2xx dipahami | ✅ | 13 | Offline feedback | ✅ |
| 2 | HTTP 4xx dipahami | ✅ | 14 | Retry setelah online | ✅ |
| 3 | HTTP 5xx dipahami | ✅ | 15 | Test successful request | ✅ |
| 4 | HTTP error handling | ✅ | 16 | Test HTTP error (404, 5xx) | ✅ |
| 5 | Network error handling | ✅ | 17 | Test network error | ✅ |
| 6 | Loading state | ✅ | 18 | Test timeout | ✅ |
| 7 | Success state | ✅ | 19 | Test offline | ✅ |
| 8 | Error state | ✅ | 20 | Test pada Expo Go | ✅ |
| 9 | Empty state | ✅ | 21 | Commit | ⬜ |
| 10 | Timeout handling | ✅ | 22 | Push | ⬜ |
| 11 | Retry mechanism | ✅ | 23 | Ready for next sprint | ✅ |
| 12 | Offline handling | ✅ | | | |

### Demo

| Skenario | Langkah | Yang terlihat |
|---|---|---|
| 1 · Online (success) | Buka aplikasi → masuk → Beranda | "Memuat etalase…" lalu karya dan profesional tampil |
| 2 · Offline → retry | Nyalakan mode pesawat → tarik untuk memuat ulang di Beranda | Banner merah + "Tidak ada koneksi internet" + Coba Lagi. Matikan mode pesawat → Coba Lagi → data tampil |
| 3 · HTTP error | Pengaturan → Lab Developer → Uji Kondisi API → 404 / 500 / 503 | "Data tidak ditemukan" / "Terjadi kesalahan pada server", baris `HTTP 404 · demo_404` |
| 4 · Timeout | Uji kondisi API → Timeout (5 dtk) | Loading 5 detik lalu "Waktu habis" + Coba Lagi |
| 5 · Empty | Uji kondisi API → Data kosong | "Belum ada data" (bukan error) |
| 6 · Protected | Uji kondisi API → Dengan token / Tanpa token | 200 + data / 401 "Akses ditolak: token tidak ada" |

**Jawaban pertanyaan demo**

1. **Apa perbedaan HTTP error dan network error?** HTTP error: server menjawab, tetapi dengan status 4xx/5xx. Network error: tidak ada jawaban sama sekali (server mati, alamat salah, atau koneksi putus).
2. **Apa fungsi loading state?** Memberi tahu pengguna bahwa request sedang berjalan, sehingga aplikasi tidak terlihat hang.
3. **Apa yang terjadi ketika API mengembalikan 404?** Data tidak ditampilkan; muncul "Data tidak ditemukan" dengan pesan dari server dan tombol Coba Lagi.
4. **Apa yang terjadi ketika server mengembalikan 500?** Muncul "Terjadi kesalahan pada server". Ini kesalahan sisi server, jadi pengguna diminta mencoba lagi nanti.
5. **Apa yang terjadi ketika perangkat offline?** Request tidak dikirim. Muncul banner merah dan layar "Tidak ada koneksi internet. Periksa koneksi kamu dan coba lagi."
6. **Bagaimana mekanisme retry bekerja?** Tombol Coba Lagi memanggil `retry()`, yang mengirim request yang sama lagi. State kembali ke loading ("Mencoba lagi…"), lalu berakhir di success, empty, atau error.

---

## Week 7 — From API to Device Sensor (Sprint 06)

### Penjelasan: bagaimana prosesnya

Sampai Week 6, semua data Creativo datang dari **server** lewat REST API: aplikasi mengirim request, server menjawab dengan JSON. Di Week 7, sumber datanya pindah ke **HP itu sendiri**, yaitu **sensor perangkat**.

Aplikasi tidak berbicara langsung dengan chip sensor. Aplikasi memakai **Sensor API** (library `expo-sensors`). Library itu meminta data ke **sistem operasi** (Android/iOS), dan sistem operasi yang mengurus hardware, izin, dan keamanan. Konsep ini disebut *hardware abstraction*: satu kode yang sama bisa dipakai di Android dan iOS.

Alur data sensor di Creativo:

```
HP digerakkan
  → sensor fisik (accelerometer / gyroscope / magnetometer)
  → Sensor API: expo-sensors, listener menerima data setiap 100 ms
  → data mentah { x, y, z }
  → diproses: filter noise → ubah satuan → dibulatkan 2 desimal
  → disimpan di state React
  → tampil di UI: kartu X/Y/Z, grafik, status, getaran
```

Sensor yang dipakai:

| Sensor | Mendeteksi | Satuan di layar | Catatan |
|---|---|---|---|
| Accelerometer | Percepatan dan gerakan: X kiri–kanan, Y atas–bawah, Z depan–belakang | m/s² | `expo-sensors` mengirim nilainya dalam **g**, jadi dikali 9,81. Saat HP diam tegak, Y ≈ 9,81 (gravitasi), sama seperti di slide |
| Gyroscope | Kecepatan rotasi: Roll, Pitch, Yaw | rad/s | Diam ≈ 0 |
| Magnetometer | Arah dan kekuatan medan magnet | µT | Medan bumi ±25–65 µT; tidak tersedia di versi web |
| Kamera | Foto/video | — | Sudah dipakai di Unggah karya, izin kamera diminta di `src/app/upload.tsx:58` |

**Izin (permission).** Sebelum sensor dibaca, Creativo menjelaskan alasannya dulu ("Izinkan akses sensor?" → **Izinkan** / **Tolak**), lalu meminta izin sistem dengan `requestPermissionsAsync()`. Perlu diketahui: Android **tidak** punya izin runtime untuk accelerometer dan gyroscope, jadi dialog sistem tidak muncul di Android. Karena itu Creativo menampilkan dialog izinnya sendiri, seperti di slide. Di iOS, teks izin *Motion* diatur oleh plugin `expo-sensors` di `app.json`. Jawaban pengguna disimpan di AsyncStorage (`motionAccess`) karena bukan data sensitif.

### Task 01 — Connect Creativo to Sensor

Membuat halaman yang membaca data accelerometer dengan `expo-sensors`, menangani izin, lalu menampilkan X, Y, Z di console dan di UI. Di Creativo, halamannya adalah **Sensor Perangkat** (`src/app/sensors.tsx`), dibuka dari **Pengaturan → Lab Developer → Sensor Perangkat**.

Langkahnya di kode:

1. **Cek sensor ada atau tidak** (*device capability*): `isSensorAvailable()` memanggil `Accelerometer.isAvailableAsync()` (`src/services/sensor.service.ts:38`). Kalau tidak ada, layar menampilkan "Sensor tidak tersedia".
2. **Tangani izin**: `PermissionCard` menampilkan "Izinkan akses sensor?". Tombol Izinkan menjalankan `allow()` → `requestSensorPermission()` (`sensor.service.ts:60`). Status sensor ditentukan oleh `sensorStatus()` (`src/controllers/useSensor.ts:62`): `checking` → `ask` / `denied` / `blocked` / `unavailable` → `active` / `paused`.
3. **Pasang listener**: `subscribeSensor()` (`sensor.service.ts:73–85`) memanggil `setUpdateInterval(100)` dan `addListener`, lalu mengembalikan fungsi *cleanup* `subscription.remove()`. Ini sama persis dengan contoh di slide.
4. **Tampilkan di console**: `createReadingLogger()` (`sensor.service.ts:110`) mencetak `[sensor] Accelerometer: x=0.42, y=9.81, z=0.15` di terminal Metro, paling sering sekali per detik supaya terminal tidak banjir.
5. **Tampilkan di UI**: kartu X, Y, Z (`src/views/sensors/AxisCards.tsx`).

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `import { Accelerometer } from 'expo-sensors'` | `import { Accelerometer, Gyroscope, Magnetometer } from 'expo-sensors'` | `src/services/sensor.service.ts:9` |
| `Accelerometer.setUpdateInterval(100)` | `sensor.setUpdateInterval(intervalMs)` dengan `UPDATE_INTERVAL_MS = 100` | `sensor.service.ts:78`, `src/models/sensor.ts:79` |
| `const subscription = Accelerometer.addListener(({ x, y, z }) => ...)` | `const subscription = sensor.addListener(({ x, y, z }) => listener({ x: x * sign, y: y * sign, z: z * sign }))` (`sign` = −1 untuk accelerometer di iOS, lihat catatan di bawah) | `sensor.service.ts:76–79` |
| `return () => subscription.remove()` (cleanup saat unmount) | `return () => { subscription.remove(); ... }`, dipanggil oleh `return stop` di `useEffect` | `sensor.service.ts:81–84`, `useSensor.ts:144` |
| `console.log('Accelerometer', x.toFixed(2), ...)` | `` console.log(`[sensor] ${formatReading(kind, value)}`) `` | `sensor.service.ts:115`, `models/sensor.ts:124` |
| Tangani permission | `requestPermissionsAsync()` → `granted` / `denied` / `blocked` | `sensor.service.ts:58–66` |
| Dialog "Izinkan Akses Sensor?" [Izinkan] [Tolak] | `<PermissionCard status="ask" ... />` | `src/views/sensors/PermissionCard.tsx`, `sensors.tsx:66` |

> **Catatan Android vs iOS.** Dari kode sumber `expo-sensors`: Android membagi nilai dengan gravitasi sehingga HP tegak memberi **Y = +1 g**, sedangkan iOS (CoreMotion) memberi **Y = −1 g**. Supaya angka di kedua platform sama dengan slide (tegak → Y = +9,81 m/s²), tanda accelerometer di iOS dibalik di `subscribeSensor()` (`sensor.service.ts:76–79`). Deteksi goyangan tidak terpengaruh karena memakai besar vektor.

### Task 02 — Display Sensor Data

Menampilkan data sensor secara **real-time** di halaman aplikasi, disimpan di **state**.

1. **State**: setiap data yang masuk disimpan dengan `setData(...)` (`useSensor.ts:132`), yaitu nilai terbaru dan 60 nilai terakhir (6 detik) untuk grafik. Setiap kali state berubah, React menggambar ulang layar, sehingga angkanya terlihat bergerak.
2. **Data diolah dulu** (`src/models/sensor.ts`), mengikuti alur slide *Raw Data → Filtering → Transform → Ready to Use*:
   - **Filtering**: `lowPass()` (baris 88) meredam noise supaya angka tidak loncat-loncat.
   - **Transform**: `transform()` (baris 95) mengubah g → m/s² (× 9,81) dan membulatkan ke 2 desimal.
   - **Ready to use**: `processReading()` (baris 105) menghasilkan `{ x, y, z, timestamp }`, format yang sama dengan contoh di slide.
3. **Ditampilkan**:
   - Kartu **X merah · Y hijau · Z biru** dengan satuan dan arti sumbunya (`AxisCards.tsx`).
   - **Grafik perubahan nilai** 6 detik terakhir (`src/views/sensors/SensorChart.tsx`, digambar dengan `react-native-svg`).
   - **Arti datanya** (`insightOf()`, baris 166): posisi HP (Tegak / Miring / Datar / Sedang digerakkan), kecepatan rotasi dalam °/s, dan kekuatan medan magnet (muncul "Ada magnet di dekat HP" bila > 100 µT).
   - Kotak JSON nilai terakhir di bagian "Alur data sensor".
4. **Hemat baterai**: listener hanya hidup saat halaman terlihat (`useIsFocused`, `useSensor.ts:77`). Listener dilepas saat menekan **Jeda sensor**, pindah halaman, atau ganti sensor.

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `const [sensorData, setSensorData] = useState({ x: 0, y: 0, z: 0 })` | `const [data, setData] = useState({ kind, reading: null, history: [] })` | `useSensor.ts:79–83` |
| `setSensorData({ x, y, z })` | `setData((d) => ({ kind, reading, history: appendHistory(...) }))` | `useSensor.ts:132` |
| `useEffect(() => { ... return () => subscription.remove() }, [])` | `useEffect(() => { if (!listening) return; const stop = subscribeSensor(...); return stop; }, [listening, kind])` | `useSensor.ts:117–145` |
| `<Text>X: {sensorData.x.toFixed(2)}</Text>` | `{reading[axis].toFixed(2)}` di tiga kartu | `src/views/sensors/AxisCards.tsx` |
| Grafik perubahan nilai | `<SensorChart history={history} unit={info.unit} />` | `sensors.tsx:92` |

### Task 03 — Sensor Interaction

Membuat interaksi: kalau HP **digoyangkan** melewati ambang (*threshold*), aplikasi **bergetar** dan **status di UI berubah**.

1. **Hitung besar gerakan**: `magnitude = √(x² + y² + z²)` (`models/sensor.ts:119`). Saat HP diam, nilainya 1 g (gravitasi saja).
2. **Threshold**: `createShakeDetector(DEMO_SHAKE)` (`models/sensor.ts:220`). Goyangan dianggap terjadi kalau magnitude **> 1,5 g** (14,7 m/s²), sama dengan `magnitude > threshold` di slide. Bedanya, satu ayunan hanya dihitung sekali (saat melewati ambang), dan ada jeda 1 detik sebelum goyangan berikutnya bisa terhitung.
3. **Aksi** (`useSensor.ts:134–142`):
   - getaran `Vibration.vibrate(500)` lewat `vibrate()` (`sensor.service.ts:88`);
   - status berubah dari "Siap mendeteksi…" menjadi **"Goyang terdeteksi!"** (kartu berubah warna) dan hitungan goyangan bertambah;
   - console mencetak `Accelerometer: x=…, y=…, z=…  ← Gerakan terdeteksi`.
4. **Dipakai di fitur Creativo sungguhan, "Goyang & Temukan"**: di **Beranda**, goyangkan HP untuk membuka **profil profesional acak** yang cocok dengan filter (`src/controllers/useShake.ts`, dipasang di `home.tsx:117`). Threshold-nya lebih ketat, yaitu **2 hentakan > 1,8 g dalam 1 detik**, supaya HP yang sekadar diletakkan di meja tidak ikut membuka profil.
   - Tombol **"Temukan profesional acak"** tetap ada di Beranda sebagai alternatif bagi orang yang tidak bisa menggoyangkan HP (prinsip aksesibilitas Week 2).
   - Fitur goyang bisa dimatikan di **Pengaturan → Goyang & Temukan**. Izin sensor gerak juga bisa diberikan di sana (`src/app/settings.tsx:141–187`).

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `const magnitude = Math.sqrt(x * x + y * y + z * z)` | `return Math.sqrt(x * x + y * y + z * z)` | `models/sensor.ts:120` |
| `if (magnitude > threshold)` dengan `threshold = 1.5` | `const strong = magnitude(raw) > thresholdG` dengan `thresholdG: 1.5` | `models/sensor.ts:207, 227` |
| `Vibration.vibrate(500)` | `Vibration.vibrate(ms)` lewat `vibrate(500)` | `sensor.service.ts:89`, `useSensor.ts:137` |
| `setIsShaking(true)` → "Goyang Terdeteksi!" | `setShaking(true)` → `shake.detected` → "Goyang terdeteksi!" | `useSensor.ts:139`, `sensors.tsx:128` |
| `else { setIsShaking(false) }` | `setTimeout(() => setShaking(false), 1500)` | `useSensor.ts:141` |

### Tes (`src/__tests__/sensor.test.ts`)

`expo-sensors` diganti sensor palsu yang "digerakkan" oleh tes, jadi tes jalan tanpa HP.

- **Task 01** (baris 78): sensor tersedia/tidak, listener 100 ms menerima x, y, z, arah sumbu accelerometer sama di Android dan iOS, cleanup melepas listener, dan format log console.
- **Task 02** (baris 138): g → m/s², filter low-pass, alur raw → ready, grafik maksimal 60 nilai, serta arti data (posisi, rotasi, magnet).
- **Task 03** (baris 192): HP diam tidak terdeteksi, hentakan > 1,5 g terdeteksi sekali, cooldown, aturan dua hentakan di Beranda, getaran 500 ms, dan alur lengkap sensor → threshold → aksi.
- **Permission** (baris 249): `sensorStatus()` untuk semua kondisi izin, jawaban sistem granted/denied/blocked, dan error izin tidak membuat aplikasi crash.

Hasil `npm test` (2 Des 2026):

```
PASS src/__tests__/api.test.ts          (Week 4)
PASS src/__tests__/reliable.test.ts     (Week 6)
PASS src/__tests__/sensor.test.ts       (Week 7)
PASS src/__tests__/security.test.ts     (Week 3)
PASS src/__tests__/token.test.ts        (Week 5)
Test Suites: 5 passed, 5 total
Tests:       87 passed, 87 total
```

> **Penting:** tes dan lint harus dijalankan di folder yang path-nya **tanpa tanda kurung**. Di folder `CREATIVO (Pem. Mobile)`, `jest-expo` dan resolver ESLint salah membaca path, sehingga 4 file tes gagal sebelum jalan dan semua import `@/…` dilaporkan error. Kodenya sendiri tidak salah. Clone repo ke folder biasa, misalnya `git clone … creativo`, maka semuanya lolos.

### File

| Status | File |
|---|---|
| Ditambah | `src/app/sensors.tsx` (halaman Sensor Perangkat), `src/models/sensor.ts` (olah data + deteksi goyangan), `src/services/sensor.service.ts` (Sensor API), `src/controllers/useSensor.ts`, `src/controllers/useShake.ts`, `src/views/sensors/AxisCards.tsx`, `SensorChart.tsx`, `PermissionCard.tsx`, `src/__tests__/sensor.test.ts` |
| Diubah | `src/app/(tabs)/home.tsx` (tombol + goyang "Temukan profesional acak"), `src/app/settings.tsx` (bagian Sensor perangkat), `src/app/(tabs)/profile.tsx` (menu Sensor Perangkat), `src/app/_layout.tsx` (layar `sensors`), `src/controllers/PreferencesProvider.tsx` (`motionAccess`, `shakeToDiscover`), `src/services/storage.ts` (kunci AsyncStorage baru), `app.json` (plugin `expo-sensors` + teks izin Motion iOS), `package.json` (`expo-sensors`) |

### Checklist Sprint 06

**Task 01:** ✅ Sensor API berhasil digunakan · ✅ Sensor dapat diakses (perizinan) · ✅ Permission ditangani · ✅ Nilai X/Y/Z dapat dibaca · ✅ Data tampil di console dan UI

**Task 03:** ✅ Nilai x, y, z ditampilkan real-time · ✅ Threshold gerakan berfungsi · ✅ Getaran (Vibration) bekerja saat digoyang · ✅ Status muncul di UI · ✅ Aplikasi berjalan di Expo Go

**Review:** ✅ Device sensor · ✅ Sensor API · ✅ Accelerometer · ✅ Gyroscope · ✅ Permission · ✅ Data sensor dibaca · ✅ Data diproses · ✅ Data ditampilkan · ✅ Data berubah real-time · ⬜ Commit · ⬜ Push

### Cara mendemokan

**Persiapan**

1. `npm install`, lalu `npm run server` (terminal 1) dan `npx expo start` (terminal 2). Scan QR dengan Expo Go di **HP sungguhan**, karena simulator tidak punya sensor gerak.
2. Supaya dialog izin muncul lagi saat demo: **Pengaturan → Goyang & Temukan → Tanya ulang**.
3. Buka di VS Code: `src/services/sensor.service.ts`, `src/controllers/useSensor.ts`, `src/models/sensor.ts`.

**Urutan demo** (mengikuti slide *Run → Request Permission → Sensor Active → Move Device → Data Changes → UI Updates*):

| No | Langkah | Yang ditunjukkan |
|---|---|---|
| 1 | **Run**: masuk dengan `rinakartika` / `Creativo123`, lalu **Pengaturan → Lab Developer → Sensor Perangkat** | Aplikasi berjalan normal |
| 2 | **Request permission**: muncul kartu "Izinkan akses sensor?" beserta alasannya. Tekan **Tolak** dulu | "Akses sensor ditolak", sensor tidak dinyalakan dan tidak ada data. Ini jawaban pertanyaan "apa yang terjadi jika permission ditolak?" |
| 3 | Tekan **Izinkan sekarang** | Status **Sensor aktif** (titik hijau). Di terminal Metro: `[sensor] Accelerometer aktif → listener dipasang, data setiap 100 ms` |
| 4 | **Move device**: pegang HP tegak, lalu miringkan dan baringkan | Kartu X/Y/Z berubah. Saat tegak Y ≈ 9,81 m/s². "Posisi HP" berganti Tegak → Miring → Datar |
| 5 | **Data changes**: tunjukkan grafik dan terminal | Garis merah/hijau/biru bergerak; terminal mencetak `[sensor] Accelerometer: x=…, y=…, z=…` |
| 6 | **Task 03**: goyangkan HP dengan kuat | HP **bergetar**, kartu berubah menjadi **"Goyang terdeteksi!"**, hitungan bertambah, terminal mencetak `← Gerakan terdeteksi` |
| 7 | Ganti ke **Gyroscope**, putar HP | Nilai rad/s naik, status "Berputar pelan/cepat" |
| 8 | Ganti ke **Magnetometer**, dekatkan ke speaker/magnet | Nilai µT melonjak, muncul "Ada magnet di dekat HP" |
| 9 | Tekan **Jeda sensor** | Terminal: `listener dilepas (cleanup)`, angka berhenti berubah |
| 10 | Kembali ke **Beranda**, goyangkan HP 2× dengan cepat | HP bergetar dan **profil profesional acak** terbuka (fitur Goyang & Temukan) |
| 11 | Tunjukkan kode | `subscribeSensor()` (`sensor.service.ts:73`), threshold `createShakeDetector()` (`models/sensor.ts:220`), cleanup `return stop` (`useSensor.ts:144`) |

**Jawaban pertanyaan demo**

1. **Sensor apa yang digunakan?** Utamanya **accelerometer**, ditambah gyroscope dan magnetometer di halaman yang sama. Kamera juga sensor, dan sudah dipakai di Unggah karya.
2. **Apa fungsi sensor tersebut?** Accelerometer mengukur percepatan dan gerakan HP di sumbu X, Y, Z. Di Creativo dipakai untuk menampilkan data, mengetahui posisi HP, dan mendeteksi goyangan: getaran di halaman Sensor, dan membuka profesional acak di Beranda.
3. **Dari mana data sensor diperoleh?** Dari hardware sensor di HP, lewat sistem operasi, diakses dengan library `expo-sensors`. Bukan dari server atau internet, jadi tetap berjalan meskipun HP offline.
4. **Apa fungsi Sensor API?** Menyediakan interface sederhana ke hardware: `isAvailableAsync`, `requestPermissionsAsync`, `setUpdateInterval`, `addListener`. Aplikasi tidak perlu tahu detail chip sensornya, dan kode yang sama berjalan di Android dan iOS.
5. **Apa yang terjadi jika permission ditolak?** Sensor tidak dinyalakan dan tidak ada data yang dibaca. Layar menampilkan "Akses sensor ditolak" dan tombol **Izinkan sekarang**. Kalau diblokir oleh sistem HP, muncul tombol **Buka Pengaturan**. Fitur goyang di Beranda juga mati, tetapi tombol "Temukan profesional acak" tetap bisa dipakai.
6. **Mengapa nilai sensor dapat berubah secara real-time?** Sensor mengukur terus-menerus. Listener menerima data baru setiap 100 ms, setiap data baru mengubah state, dan React menggambar ulang layar dengan nilai terbaru.

---

## Week 9 — Multi-Threading & Komputasi Asinkron (Todo List Async)

> Slide: `Weekly Task/week9.pdf`. Judul di dalam slide tertulis "Week 8", tetapi materi ini adalah tugas sesudah Week 7 di repo ini.

### Penjelasan: bagaimana prosesnya

**Pertanyaan utama slide: bagaimana aplikasi tetap berjalan ketika sedang mengambil data dari internet?**

Jawabannya ada pada cara React Native membagi pekerjaan ke beberapa **thread** dan cara JavaScript menjalankan kode **asinkron**:

| Thread | Tugasnya | Di Creativo |
|---|---|---|
| **JavaScript thread** | Menjalankan logika aplikasi: state, event, dan memanggil API | Kode kita, misalnya `useTodos.ts` |
| **UI thread (main thread)** | Menggambar dan memperbarui tampilan supaya tetap responsif | Animasi Reanimated (lingkaran di demo thread) |
| **Native modules** | Fitur perangkat dan **jaringan**, di thread terpisah | `fetch()` dikirim oleh modul jaringan native, bukan oleh JS thread |

JavaScript sendiri hanya punya **satu thread** (single-threaded), tetapi tidak perlu menunggu. Alurnya:

```
fetch('/todos') dipanggil          → request diserahkan ke modul jaringan native (thread lain)
JS thread langsung bebas            → layar tetap bisa di-scroll, form tetap bisa diketik, spinner berputar
response datang                     → callback masuk antrean (callback / microtask queue)
Event Loop melihat JS thread kosong → menjalankan lanjutan setelah `await` → setTodos(data) → UI diperbarui
```

Inilah beda **synchronous** dan **asynchronous**:
- **Synchronous**: proses berjalan berurutan dan menunggu selesai. Kalau prosesnya berat, seluruh JS thread ikut tertahan, dan ini bisa dicoba di demo "Blokir JS".
- **Asynchronous**: proses yang lama (request, timer) dijalankan tanpa menunggu. Hasilnya diterima lewat **callback**, **Promise** (`.then()` / `.catch()`), atau **async/await** (`try` / `catch`). Creativo memakai async/await karena kodenya terbaca lurus dari atas ke bawah dan error-nya ditangani dengan satu blok `try/catch`.

**Yang dibuat di Creativo:** tugas praktik slide adalah *Todo List Async*. Di Creativo, fitur ini menjadi **Daftar Tugas**, yaitu rencana karya dan proyek milik setiap pengguna (**Profil → Daftar Tugas**). Slide merekomendasikan JSONPlaceholder, tetapi JSONPlaceholder **tidak menyimpan** hasil POST/PATCH. Karena itu Creativo memakai API-nya sendiri (`server/core.js:927`), dengan endpoint yang sama bentuknya:

| Endpoint | Fungsi | server/core.js |
|---|---|---|
| `GET /todos?_limit=50` | Daftar tugas milik akun yang login, terbaru di atas | baris 957 |
| `POST /todos` `{ title }` | Tambah tugas → `201` + tugas baru | baris 964 |
| `PATCH /todos/:id` `{ completed }` | Tandai selesai / belum | baris 974 |
| `DELETE /todos/:id` | Hapus tugas | baris 992 |

Semua endpoint dilindungi token (Week 5). Tugas milik akun lain dijawab `404`. Setiap akun dummy sudah punya 3 tugas contoh (`server/scripts/make-seed.js:396`).

### Tugas praktik: 6 fitur wajib

Slide Week 9 tidak membagi tugas menjadi Task 1–3, tetapi menjadi **6 fitur wajib**. Semuanya ada di halaman **Daftar Tugas** (`src/app/todos.tsx`) dengan state di `src/controllers/useTodos.ts`.

**Fitur 01 · Tampilkan data API (GET + `useEffect`).** Saat halaman dibuka, `useEffect` (`useTodos.ts:51–67`) menjalankan fungsi async yang dideklarasikan **di dalam** effect: `loadTodos` memanggil `fetchTodos()` (`todos.service.ts:12`), yang memanggil `GET /todos?_limit=50` dengan token Bearer. Dependency array `[]` membuatnya jalan **sekali** saat layar dimuat, sehingga tidak terjadi infinite loop. Fungsi *cleanup* `controller.abort()` (`useTodos.ts:66`) membatalkan request kalau halaman ditutup sebelum data datang.

**Fitur 02 · Loading indicator.** Tri-state seperti di slide: `todos`, `loading`, dan `error` (`useTodos.ts:42–44`). Selama `loading` bernilai `true`, layar menampilkan `<LoadingState label="Memuat tugas…" />`, yaitu `ActivityIndicator size="large"` (`todos.tsx:136`). Saat memuat ulang, ikon refresh di kanan atas berganti menjadi spinner kecil.

**Fitur 03 · Menambahkan todo (POST).** Form berisi input dan tombol **Tambah** (`todos.tsx:63–78`). `add()` (`useTodos.ts:91–110`) memvalidasi judul dulu (`todoTitleError`, tidak boleh kosong dan maksimal 120 karakter), lalu `await createTodo(title)` (POST). Setelah itu daftar diambil ulang dengan `await fetchTodos()`, sama seperti `await loadTodos(); // Refresh daftar` di slide, sehingga yang tampil adalah data terbaru dari server.

**Fitur 04 · Ubah status tugas (PATCH).** Mencentang kotak (`TodoItem.tsx:23`) menjalankan `toggle()` (`useTodos.ts:116–126`). Centangnya langsung berubah di layar, lalu `PATCH /todos/:id { completed }` dikirim. Kalau server menolak, centangnya dikembalikan dan muncul Alert. Ditambah tombol hapus (DELETE, dengan konfirmasi) dan **Tandai semua selesai**: semua PATCH dikirim **paralel** dengan `Promise.allSettled` (`todos.service.ts:39–43`), sehingga satu yang gagal tidak membatalkan yang lain.

**Fitur 05 · Error handling (`try/catch` + Alert).** Supaya bisa memakai `try/catch` seperti slide, request Week 9 memakai `apiOrThrow()` (`src/services/api.ts:142`), yang **melempar** `ApiRequestError` (baris 123) kalau gagal. Error ditangani dua cara:
- Kalau gagal saat **pertama kali memuat**, layar menampilkan `ErrorState` dengan pesan sesuai jenis error dan tombol **Coba Lagi** (`todos.tsx:138`).
- Kalau gagal saat **menambah, mencentang, menghapus, atau memuat ulang**, muncul `Alert.alert(judul, pesan)` (`useTodos.ts:34–38`), misalnya "Gagal menambah tugas · Tidak dapat terhubung ke server".

**Fitur 06 · Refresh data.** Tombol ↻ di kanan atas (`todos.tsx:123`) atau tarik layar ke bawah (`RefreshControl`, baris 143) menjalankan `refresh()` (`useTodos.ts:70`), yang mengambil daftar terbaru dari server.

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `const [data, setData] = useState([])` · `[loading, setLoading] = useState(true)` · `[error, setError] = useState(null)` | `useState<Todo[]>([])`, `useState(true)`, `useState<TodosProblem \| null>(null)` | `useTodos.ts:42–44` |
| `useEffect(() => { const fetchData = async () => { ... }; fetchData(); }, [])` | `useEffect(() => { const loadTodos = async () => { ... }; loadTodos(); ... }, [])` | `useTodos.ts:51–67` |
| `const ctrl = new AbortController(); ... return () => ctrl.abort()` | `const controller = new AbortController(); ... return () => controller.abort()` | `useTodos.ts:52, 66` |
| `const res = await fetch(url); const data = await res.json(); setUsers(data)` | `const list = await fetchTodos(controller.signal); setTodos(list)`; `fetch` + `response.json()` di `requestJson` | `useTodos.ts:55–56`, `src/services/http.ts` |
| `if (loading) return <ActivityIndicator size="large" />` | `loading ? <LoadingState label="Memuat tugas…" />` | `todos.tsx:136` |
| `if (error) return <Text>Gagal: {error}</Text>` | `error ? <ErrorState message={error.message} onRetry={refresh} />` | `todos.tsx:138` |
| `return <FlatList data={data} renderItem={...} />` | `<FlatList data={todos} renderItem={({ item }) => <TodoItem ... />} />` | `todos.tsx:127–130` |
| `await fetch('https://api.todo.com', { method: 'POST', body: JSON.stringify({ task }), headers: {...} })` | `apiOrThrow('/todos', { method: 'POST', body: { title } })` (header JSON + Bearer ditambahkan otomatis) | `todos.service.ts:19` |
| `await loadTodos(); // Refresh daftar` | `setTodos(await fetchTodos())` setelah POST berhasil | `useTodos.ts:98` |
| `PATCH /todos/1` (toggle) | `apiOrThrow('/todos/:id', { method: 'PATCH', body: { completed } })` | `todos.service.ts:25` |
| `try { ... } catch (error) { console.error(...) }` + Alert | `try { ... } catch (err) { alertProblem('Gagal ...', err) }` → `Alert.alert` | `useTodos.ts:104–106, 37` |
| `const [u, p] = await Promise.all([fetchU(), fetchP()])` | `runParallel(tasks)` → `Promise.all(tasks.map((task) => task()))` | `src/services/asyncDemo.ts:21` |
| `const res = await Promise.allSettled([fetchU(), fetchNotif()])` | `Promise.allSettled(ids.map((id) => setTodoCompleted(id, true)))` | `todos.service.ts:40` |

### Demo materi: serial vs paralel, dan JS thread vs UI thread

Supaya teori di slide bisa **dilihat**, halaman **Pengaturan → Lab Developer → Uji Kondisi API** punya dua bagian Week 9 (`src/app/api-lab.tsx:231, 238`).

**Beberapa proses asinkron** (`src/views/lab/ParallelDemo.tsx`). Setiap tombol mengirim dua request sungguhan ke server: A = `GET /demo/slow?ms=300` (menunggu 300 ms), lalu B. Waktu totalnya diukur oleh `runScenario()` (`asyncDemo.ts:58`):

| Tombol | Kode | Hasil yang terlihat |
|---|---|---|
| Berurutan | `await A(); await B();` | ±600 ms: B menunggu A selesai |
| Paralel · Promise.all | `await Promise.all([A(), B()])` | ±300 ms: keduanya jalan bersamaan |
| Promise.all + 1 gagal | `await Promise.all([A(), gagal()])` | Langsung **ditolak** dalam beberapa ms; A masih "belum selesai" (*all or nothing*) |
| allSettled + 1 gagal | `await Promise.allSettled([A(), gagal()])` | ±300 ms: menunggu semua; A "berhasil", gagal() "gagal" |

**JS thread vs UI thread** (`src/views/lab/ThreadDemo.tsx`). Ada dua penanda di layar:
- **Lingkaran** yang berputar, digerakkan oleh **Reanimated di UI thread** (baris 27);
- **Angka penghitung**, digerakkan oleh **`setInterval` di JS thread** (baris 36).

Hasil kedua tombol:
- **Blokir JS 3 detik** menjalankan perulangan sinkron (`blockJsThread`, `asyncDemo.ts:88`). Angka **berhenti**, tetapi lingkaran **tetap berputar**, karena keduanya ada di thread yang berbeda. Ini bukti multi-threading di React Native, dan alasan request tidak boleh ditunggu dengan cara sinkron.
- **Tunggu 3 detik (async)** memakai `await wait(3000)`. Tidak ada yang berhenti: penghitung naik ±30× dan layar tetap responsif.

### Tes (`src/__tests__/async.test.ts`)

Tes memakai server API sungguhan yang dijalankan di dalam tes, seperti Week 5–6.
- **01** (baris 55): GET dengan Bearer hanya mengembalikan tugas milik sendiri, terbaru di atas; `_limit` dihormati; tanpa token → 401.
- **02** (baris 85): kode setelah request tetap jalan lebih dulu, data datang belakangan; timer tidak bisa jalan selama JS thread diblokir.
- **03** (baris 105): POST menyimpan dan tugas muncul paling atas; judul kosong atau terlalu panjang ditolak di aplikasi dan di server.
- **04** (baris 127): PATCH tersimpan; tugas akun lain → 404; isi PATCH tidak valid → 400; DELETE; "Tandai semua selesai" dengan satu request gagal; daftar diperbarui tanpa mengubah array lama.
- **05** (baris 180): server mati → error ditangkap `try/catch` dan jadi pesan jelas; offline → request tidak dikirim.
- **06** (baris 206): tugas yang ditambahkan dari perangkat lain muncul setelah refresh.
- **Serial vs paralel** (baris 218): urutan mulai/selesai; `Promise.all` ditolak saat satu gagal, `allSettled` menunggu semua; ke server sungguhan, 2 × 100 ms → berurutan ±200 ms, paralel ±100 ms.

Hasil `npm test` (2 Des 2026):

```
PASS src/__tests__/api.test.ts          (Week 4)
PASS src/__tests__/sensor.test.ts       (Week 7)
PASS src/__tests__/reliable.test.ts     (Week 6)
PASS src/__tests__/token.test.ts        (Week 5)
PASS src/__tests__/security.test.ts     (Week 3)
PASS src/__tests__/async.test.ts        (Week 9)
Test Suites: 6 passed, 6 total
Tests:       108 passed, 108 total
```

### File

| Status | File |
|---|---|
| Ditambah | `src/app/todos.tsx` (halaman Daftar Tugas), `src/controllers/useTodos.ts`, `src/services/todos.service.ts`, `src/models/todo.ts`, `src/views/todos/TodoItem.tsx`, `src/services/asyncDemo.ts`, `src/views/lab/ParallelDemo.tsx`, `src/views/lab/ThreadDemo.tsx`, `src/__tests__/async.test.ts` |
| Diubah | `server/app.js` (endpoint `/todos`), `server/lib/store.js` (koleksi `todos`), `server/scripts/make-seed.js` + `server/seed/db.json` (tugas contoh untuk setiap akun), `src/services/api.ts` (`apiOrThrow`, `ApiRequestError`), `src/app/api-lab.tsx` (bagian Week 9), `src/app/(tabs)/profile.tsx` (menu Daftar Tugas), `src/app/_layout.tsx` (layar `todos`), `src/app/settings.tsx` (label tombol), `README.md` |

### Checklist (6 fitur wajib)

✅ 01 Tampilkan data API (GET + `useEffect`) · ✅ 02 Loading indicator (`ActivityIndicator`) · ✅ 03 Menambahkan todo (POST + form) · ✅ 04 Ubah status tugas (PATCH + toggle) · ✅ 05 Error handling (`try/catch` + Alert) · ✅ 06 Refresh data (tombol reload + tarik ke bawah) · ✅ Uji coba di Expo Go · ⬜ Commit · ⬜ Push

### Cara mendemokan

**Persiapan**

1. Jalankan **`npm run server:reset`** sekali. Data server lama belum punya tugas contoh, dan perintah ini mengembalikan data ke seed yang sudah berisi 5–6 tugas per akun.
2. `npm run server` (terminal 1) dan `npx expo start` (terminal 2), lalu buka di Expo Go.
3. Masuk dengan `bagaspratama` / `Creativo123`, atau akun dummy lain.
4. Buka di VS Code: `src/controllers/useTodos.ts`, `src/services/todos.service.ts`, `src/services/api.ts` (baris 123–146).

**Urutan demo**

| No | Langkah | Yang ditunjukkan |
|---|---|---|
| 1 | **Profil → Daftar Tugas** | **01 + 02**: spinner "Memuat tugas…" lalu 3 tugas tampil. Terminal server: `[api] GET /todos → 200 · Bearer …` |
| 2 | Selama spinner berputar, coba scroll atau ketik | Layar tetap responsif, karena request berjalan asinkron |
| 3 | Ketik tugas baru, tekan **Tambah** | **03**: tugas muncul di atas. Terminal: `POST /todos → 201` lalu `GET /todos → 200` (daftar diambil ulang) |
| 4 | Tekan **Tambah** dengan kolom kosong | Pesan "Tulis tugasnya dulu." (validasi sebelum request) |
| 5 | Centang sebuah tugas | **04**: dicoret dan progress bertambah. Terminal: `PATCH /todos/… → 200` |
| 6 | **Tandai semua selesai** | Beberapa `PATCH` masuk hampir bersamaan di terminal (paralel, `Promise.allSettled`) |
| 7 | Hapus sebuah tugas → **Hapus** | `DELETE /todos/… → 200` |
| 8 | Matikan server (Ctrl+C di terminal 1), lalu tambah tugas | **05**: Alert "Gagal menambah tugas · Tidak dapat terhubung ke server…". Aplikasi tidak crash |
| 9 | Kembali, buka lagi Daftar Tugas (server masih mati) | Layar error + **Coba Lagi**. Nyalakan server lagi, lalu tekan Coba Lagi untuk memuat data |
| 10 | Tekan ↻ atau tarik ke bawah | **06**: daftar terbaru diambil ulang dari server |
| 11 | **Pengaturan → Lab Developer → Uji Kondisi API → Week 9**: tekan **Berurutan**, lalu **Paralel** | ±600 ms vs ±300 ms, sesuai contoh slide |
| 12 | **Promise.all + 1 gagal**, lalu **allSettled + 1 gagal** | all: langsung ditolak, A "belum selesai"; allSettled: A berhasil, gagal() gagal |
| 13 | **Blokir JS 3 detik**, lalu **Tunggu 3 detik (async)** | Blokir: angka berhenti, lingkaran tetap berputar (UI thread ≠ JS thread). Async: keduanya jalan |
| 14 | Tunjukkan kode | `useEffect` + `AbortController` (`useTodos.ts:51–67`), `try/catch` (`useTodos.ts:91–110`), `apiOrThrow` (`api.ts:142`) |

**Jawaban pertanyaan demo**

1. **Bagaimana aplikasi tetap berjalan ketika sedang mengambil data dari internet?** Request dikirim secara asinkron. `fetch` diserahkan ke modul jaringan native di thread lain, sehingga JS thread bebas dan UI thread tetap menggambar layar. Saat response datang, Event Loop menjalankan lanjutan setelah `await`, dan state yang berubah memperbarui tampilan.
2. **Apa beda single-threading dan multi-threading?** Single-thread mengerjakan tugas satu per satu secara berurutan. Multi-thread menjalankan beberapa tugas bersamaan di thread berbeda. React Native memakai JS thread, UI thread, dan thread native; demo "Blokir JS" membuktikannya karena lingkaran tetap berputar saat JS berhenti.
3. **Apa beda synchronous dan asynchronous?** Synchronous menunggu setiap proses selesai sebelum lanjut, sehingga aplikasi bisa macet. Asynchronous menjalankan proses yang lama tanpa menunggu, dan hasilnya diproses belakangan, sehingga aplikasi tetap responsif.
4. **Kenapa memakai async/await, bukan `.then()`?** Kodenya terbaca lurus seperti kode biasa, tanpa rantai callback bertingkat, dan semua error ditangani satu blok `try/catch`.
5. **Kenapa `useEffect` memakai `[]` dan cleanup?** `[]` membuat request hanya jalan sekali saat layar dibuka. Tanpa itu, `setTodos` memicu render, render memicu effect lagi, dan terjadi infinite loop. Cleanup `controller.abort()` membatalkan request kalau layar ditutup, supaya tidak ada state yang diubah setelah layar hilang.
6. **Kapan Promise.all, kapan allSettled?** `Promise.all` dipakai kalau semua harus berhasil (*all or nothing*, misalnya checkout). `Promise.allSettled` dipakai kalau tiap hasil berdiri sendiri, seperti "Tandai semua selesai": satu tugas gagal tidak membatalkan yang lain.

---

## Week 10 — Location-Based Services (Sprint 08)

> Slide: `Weekly Task/week10.pdf`. Contoh di slide memakai PresidentKu; di Creativo fiturnya menjadi halaman **Lokasi Saya**.

### Penjelasan: bagaimana prosesnya

**Pertanyaan utama slide: bagaimana aplikasi mobile mengetahui posisi pengguna dan memanfaatkannya untuk memberikan layanan?** Setelah data dari server (Week 4–6) dan sensor gerak (Week 7), Week 10 memakai **posisi HP**. Targetnya: mengakses lokasi dengan GPS, menampilkannya di peta, menerapkan geofencing, dan memakai lokasi secara hemat baterai.

Aplikasi tidak membaca satelit sendiri. Aplikasi memakai **Location Provider API** (library `expo-location`), dan sistem operasi yang memilih sumbernya:

| Provider | Cara kerja | Kapan dipakai |
|---|---|---|
| **GPS provider** | Menghitung posisi dari sinyal satelit | Di tempat terbuka, akurat ±5–20 m |
| **Network provider** | Memperkirakan posisi dari Wi-Fi dan menara seluler | Di dalam gedung, lebih cepat dan hemat, tetapi kurang akurat |

Hasilnya selalu **latitude & longitude** (koordinat di permukaan bumi), ditambah **accuracy**: radius dalam meter tempat posisi sebenarnya kemungkinan berada. Akurasi berubah-ubah karena sinyal satelit, jaringan, gedung/pepohonan, dan cuaca.

Alur data lokasi di Creativo:

```
Lokasi Saya dibuka
  → cek izin lokasi + GPS HP menyala?           (Location Permission)
  → expo-location → Android/iOS → GPS + jaringan (Location Provider API)
  → { latitude, longitude, accuracy }            (Task 01, tampil di kartu + console)
  → peta react-native-maps: marker + kamera      (Task 02)
  → reverse geocoding → alamat                   (Task 03A)
  → jarak ke pusat area ≤ radius? → enter / exit (Task 03B, banner + getar)
```

**Izin (permission).** Slide membedakan izin **foreground** (lokasi dibaca saat aplikasi aktif) dan **background** (lokasi dibaca walau aplikasi tidak dibuka). Creativo hanya meminta **foreground**, karena semua fiturnya berjalan saat halaman terbuka, dan Expo Go memang tidak mendukung lokasi di background. Sebelum dialog sistem muncul, Creativo menjelaskan tujuannya dulu (tips di slide: *jelaskan tujuan penggunaan lokasi secara jelas*). Kalau ditolak, fitur lokasi tidak aktif. Teks izin iOS diatur oleh plugin `expo-location` di `app.json`.

### Task 01 — Implement GPS Location

Halaman **Lokasi Saya** (`src/app/location.tsx`) dibuka dari **Pengaturan → Lab Developer → Lokasi Saya**. Alurnya sama dengan slide: *Location Permission → Get Current Location → Latitude & Longitude → Display Coordinates*.

1. **Cek izin dan GPS**: `getLocationPermission()` dan `isLocationServiceEnabled()` (`src/services/location.service.ts:23, 46`). Statusnya ditentukan `locationStatus()` (`src/controllers/useLocation.ts:63`): `checking` → `ask` / `denied` / `blocked` / `services-off` → `ready`.
2. **Minta izin**: `LocationPermissionCard` menampilkan "Izinkan akses lokasi?" beserta alasannya. Tombol **Izinkan** menjalankan `allow()` (`useLocation.ts:207`) → `requestLocationPermission()` (`location.service.ts:35`) → dialog sistem.
3. **Ambil lokasi**: `getCurrentLocation()` (`location.service.ts:55`) memanggil `Location.getCurrentPositionAsync()`. Lokasi pertama diambil otomatis setelah izin diberikan, dan tombol **Ambil lokasi lagi** memanggil `locate()` (`useLocation.ts:142`).
4. **Tampilkan**: kartu **Lokasi Saat Ini** (`src/views/location/CoordinateCard.tsx:57–59`) berisi Latitude, Longitude, dan Accuracy, plus label akurasi tinggi/sedang/rendah dari `accuracyLevel()` (`src/models/location.ts:63`; tinggi ±5–20 m, rendah > 100 m, sesuai slide *Location Accuracy*). Terminal Metro mencetak `[lokasi] Lokasi saat ini: lat=-7.9215, lng=112.5974, akurasi=5.0 m`.

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `import * as Location from 'expo-location'` | sama | `location.service.ts:9` |
| `const { status } = await Location.requestForegroundPermissionsAsync()` | `toLocationPermission(await Location.requestForegroundPermissionsAsync())` → `granted` / `denied` / `blocked` | `location.service.ts:37` |
| `if (status !== 'granted') return;` | `locationStatus()`: selain `granted`, layar menampilkan kartu izin dan lokasi tidak dibaca | `useLocation.ts:63–70` |
| `const loc = await Location.getCurrentPositionAsync()` | `await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })` | `location.service.ts:56` |
| `console.log({ lat: loc.coords.latitude, lng: loc.coords.longitude })` | `logLocation(\`Lokasi saat ini: lat=…, lng=…, akurasi=… m\`)` | `location.service.ts:58` |
| Tampilan Latitude / Longitude / Accuracy | `<Row label="Latitude" …>` dst. | `CoordinateCard.tsx:57–59` |

### Task 02 — Display Location on Map

Menampilkan posisi pengguna di peta dengan **Maps SDK**. Di Creativo, Maps SDK-nya adalah `react-native-maps`: Google Maps di Android dan Apple Maps di iOS. Library ini sudah ada di Expo Go, jadi tidak perlu API key saat pengujian.

Tiga komponen utama di slide ada di `src/views/location/LocationMap.tsx`:

- **Map Component** `<MapView>` (baris 45): wadah peta, dengan `showsUserLocation` (titik biru bawaan).
- **Marker** `<Marker>` (baris 61): penanda oranye "Lokasi Saya". Pusat area ditandai marker ungu (baris 60), dan batas area digambar dengan `<Circle>` (baris 53), yang berubah hijau saat pengguna di dalam area.
- **Camera Position**: `initialRegion` (baris 48) dan `animateToRegion()` (baris 32). Saat lokasi pertama datang, kamera bergerak ke pengguna dengan lebar ±1,2 km (`regionAround()`, `models/location.ts:97`). Tombol ◎ memusatkan peta lagi.

Di versi web, `react-native-maps` tidak tersedia. Karena itu `LocationMap.web.tsx` menampilkan koordinat dan tautan ke OpenStreetMap, supaya aplikasi web tidak error.

| Target slide | Di Creativo | File:baris |
|---|---|---|
| Integrasi Maps SDK | `import MapView, { Circle, Marker } from 'react-native-maps'` | `LocationMap.tsx:12` |
| Menampilkan peta | `<MapView style={StyleSheet.absoluteFill} …>` | `LocationMap.tsx:45` |
| Menentukan camera position | `initialRegion={regionAround(…)}`, `animateToRegion(regionAround(reading, 1200), 600)` | `LocationMap.tsx:48, 32` |
| Menampilkan marker | `<Marker coordinate={reading} title="Lokasi Saya" />` | `LocationMap.tsx:61` |
| Memusatkan peta pada lokasi pengguna | `useEffect` saat lokasi pertama datang + tombol ◎ `centerOnUser` | `LocationMap.tsx:31–39` |

### Task 03 — Location Intelligence

**A. Reverse geocoding** (koordinat → alamat). `reverseGeocode()` (`location.service.ts:99`) memanggil `Location.reverseGeocodeAsync()`, yang memakai geocoder bawaan HP, sehingga tidak perlu API key seperti Google Geocoding API di slide. Android memberi alamat lengkap (`formattedAddress`), sedangkan iOS hanya memberi bagian-bagiannya, sehingga `formatAddress()` (`models/location.ts:172`) menyusunnya, misalnya `Jl. Raya Tlogomas 246, Lowokwaru, Malang, Jawa Timur 65144`. Alamat diminta ulang hanya setelah pengguna pindah ≥ 100 m (`GEOCODE_EVERY_M`, baris 184; `updateAddress()`, `useLocation.ts:132`), karena geocoding dibatasi jumlahnya dan memakai data. Kalau gagal (offline), kartu tetap menampilkan koordinat.

**B. Geofencing** (batas area virtual). Mengikuti slide: *Tentukan Area & Radius → Pantau Posisi Pengguna → Jalankan Aksi (Saat Masuk/Keluar)*.

1. **Area**: `UMM_CAMPUS` (`models/location.ts:35`), yaitu Kampus III UMM, Jl. Raya Tlogomas No. 246, radius **500 m** seperti di slide. Radius bisa diganti 50/100/500 m. Tombol **Jadikan lokasiku pusat area** memindahkan pusat ke posisi sekarang (`centerAreaOnMe()`, `useLocation.ts:222`), supaya event masuk/keluar bisa didemokan di mana saja.
2. **Pantau posisi**: tombol **Pantau area** menyalakan `watchLocation()` (`location.service.ts:66`), yang memanggil `Location.watchPositionAsync()`. Setiap posisi baru diperiksa oleh `createGeofence()` (`models/location.ts:131`): jarak ke pusat dihitung dengan rumus haversine (`distanceMeters()`, baris 111), lalu dibandingkan dengan radius.
3. **Event**: masuk area → **Enter Event**, keluar area → **Exit Event**. Supaya GPS yang meloncat beberapa meter di tepi area tidak memicu masuk-keluar-masuk, pengguna baru dianggap keluar setelah melewati radius + 25 m (`EXIT_MARGIN_M`, baris 45).
4. **Aksi** (`useLocation.ts:175–183`): HP bergetar, muncul banner **"Anda masuk area Kampus UMM · Selamat datang…"** (`GeofenceBanner`), event dicatat di "Riwayat event", dan terminal mencetak `[lokasi] Geofence ENTER → Anda masuk area Kampus UMM`. Notifikasi push yang muncul di luar aplikasi adalah materi Week 11; di Week 10 notifikasinya ditampilkan di dalam aplikasi.

| Target slide | Di Creativo | File:baris |
|---|---|---|
| Alamat diperoleh dari koordinat | `Location.reverseGeocodeAsync({ latitude, longitude })` → `formatAddress()` | `location.service.ts:101`, `models/location.ts:172` |
| Area geofence ditentukan | `UMM_CAMPUS = { name: 'Kampus UMM', center, radiusM: 500 }` | `models/location.ts:35–39` |
| Event masuk area dapat dideteksi | `createGeofence(area)` → `'enter'` / `'exit'` | `models/location.ts:131–142` |
| Aplikasi memberikan feedback | `vibrate(…)`, `setBanner({ event, …message })`, riwayat event | `useLocation.ts:179–181` |

### Battery Optimization — Track Location Efficiently

Slide menekankan bahwa pelacakan lokasi harus menyeimbangkan akurasi, kebutuhan aplikasi, dan konsumsi baterai. Yang diterapkan:

| Materi slide | Di Creativo | File:baris |
|---|---|---|
| Location update interval | `timeInterval` 10 detik (hemat) / 3 detik (akurat) | `models/location.ts:209–223` |
| Accuracy configuration | Mode **Hemat baterai** = `Accuracy.Balanced` (default, cukup untuk area 500 m); mode **Akurat** = `Accuracy.High` | `models/location.ts:209–223` |
| Distance-based updates | `distanceInterval` 20 m / 5 m: posisi hanya dilaporkan setelah pindah sejauh itu | `location.service.ts:75` |
| Foreground vs background | Hanya foreground: pelacakan berhenti saat pindah halaman (`useIsFocused`, `useLocation.ts:82`) | `useLocation.ts:82, 158` |
| Hentikan subscription | Cleanup `subscription.remove()` saat **Berhenti memantau**, pindah halaman, atau ganti mode/area | `location.service.ts:89`, `useLocation.ts:193–196` |

Selain itu, reverse geocoding tidak dijalankan di setiap update (hanya per 100 m), dan GPS tidak menyala sama sekali selama pengguna tidak membuka Lokasi Saya.

### Tes (`src/__tests__/location.test.ts`)

`expo-location` diganti tiruan yang dikendalikan tes, jadi tes jalan tanpa HP dan tanpa GPS.

- **Task 01** (baris 68): arti jawaban izin (granted / belum ditanya / ditolak / diblokir), dialog izin, error tidak membuat crash, `getCurrentPositionAsync` → latitude/longitude/accuracy + log console, koordinat mustahil ditolak, format koordinat dan tingkat akurasi.
- **Task 02** (baris 123): region kamera berpusat di pengguna dengan lebar yang benar.
- **Task 03A** (baris 136): alamat Android (`formattedAddress`) dan iOS (disusun dari bagian), geocoding gagal → `null` tanpa crash.
- **Task 03B** (baris 167): jarak haversine, di luar → masuk (enter) → keluar (exit), membuka aplikasi di dalam area, GPS yang meloncat di tepi area tidak memicu event bolak-balik.
- **Battery** (baris 206): opsi mode hemat/akurat yang dikirim ke `watchPositionAsync`, cleanup melepas subscription, dan alur lengkap posisi → geofence → event.
- **Permission** (baris 261): semua status halaman, termasuk "Nanti saja" dan GPS mati.

Hasil `npm test` (4 Des 2026):

```
PASS src/__tests__/api.test.ts          (Week 4)
PASS src/__tests__/reliable.test.ts     (Week 6)
PASS src/__tests__/sensor.test.ts       (Week 7)
PASS src/__tests__/location.test.ts     (Week 10)
PASS src/__tests__/token.test.ts        (Week 5)
PASS src/__tests__/security.test.ts     (Week 3)
PASS src/__tests__/async.test.ts        (Week 9)
Test Suites: 7 passed, 7 total
Tests:       130 passed, 130 total
```

### File

| Status | File |
|---|---|
| Ditambah | `src/app/location.tsx` (halaman Lokasi Saya), `src/models/location.ts` (koordinat, akurasi, region peta, jarak, geofence, alamat, mode pelacakan), `src/services/location.service.ts` (Location Provider API), `src/controllers/useLocation.ts`, `src/views/location/CoordinateCard.tsx`, `LocationMap.tsx`, `LocationMap.web.tsx`, `GeofenceCard.tsx`, `LocationPermissionCard.tsx`, `src/__tests__/location.test.ts` |
| Diubah | `package.json` + `package-lock.json` (`expo-location` ~58.0.23, `react-native-maps` 1.29.11, dipasang dengan `npx expo install`), `app.json` (plugin `expo-location` + teks izin lokasi iOS), `src/app/_layout.tsx` (layar `location`), `src/app/settings.tsx` (bagian Lokasi), `src/app/(tabs)/profile.tsx` (menu Lokasi Saya), `README.md` |

### Checklist Sprint 08

**Task 01:** ✅ Location API berhasil digunakan · ✅ Permission ditangani · ✅ GPS dapat diakses · ✅ Latitude diperoleh · ✅ Longitude diperoleh · ✅ Accuracy dapat dibaca

**Task 02:** ✅ Integrasi Maps SDK · ✅ Menampilkan peta · ✅ Menentukan camera position · ✅ Menampilkan marker · ✅ Memusatkan peta pada lokasi pengguna

**Task 03:** ✅ Alamat diperoleh dari koordinat · ✅ Area geofence ditentukan · ✅ Event masuk area dapat dideteksi · ✅ Aplikasi memberikan feedback (notifikasi/informasi)

**Review:** ✅ GPS & location provider · ✅ Location permission · ✅ Location accuracy · ✅ Maps SDK · ✅ Geocoding & reverse geocoding · ✅ Geofencing · ✅ Battery optimization · ⬜ Commit · ⬜ Push

### Cara mendemokan

**Persiapan**

1. `npm install` (ada paket baru), lalu `npm run server` (terminal 1) dan `npx expo start` (terminal 2). Scan QR dengan Expo Go di **HP sungguhan** dengan GPS menyala. Expo Go harus versi SDK 58.
2. Supaya dialog izin muncul lagi saat demo: hapus izin lokasi Expo Go di pengaturan HP (iOS: Pengaturan → Expo Go → Lokasi → Tanyakan Lain Kali; Android: Info aplikasi → Izin → Lokasi → Tanyakan setiap kali).
3. Buka di VS Code: `src/services/location.service.ts`, `src/controllers/useLocation.ts`, `src/models/location.ts`, `src/views/location/LocationMap.tsx`.

**Urutan demo** (mengikuti slide *Demo · Mahasiswa Menunjukkan*):

| No | Langkah | Yang ditunjukkan |
|---|---|---|
| 1 | Masuk dengan `rinakartika` / `Creativo123`, lalu **Pengaturan → Lab Developer → Lokasi Saya** | Kartu "Izinkan akses lokasi?" beserta alasannya |
| 2 | Tekan **Nanti saja** | "Akses lokasi ditolak": fitur lokasi tidak aktif, tidak ada koordinat |
| 3 | Tekan **Izinkan sekarang** → pilih **Saat aplikasi digunakan** | **1. Mengakses GPS**: dialog izin sistem, lalu lokasi diambil |
| 4 | Lihat kartu **Lokasi Saat Ini** dan terminal Metro | **2. Membaca koordinat**: Latitude, Longitude, Accuracy (±… m, label tinggi/sedang/rendah); terminal `[lokasi] Lokasi saat ini: lat=…, lng=…` |
| 5 | Scroll ke **Peta** | **3. Menampilkan peta** dan **4. Menampilkan marker**: marker oranye di posisimu, lingkaran area Kampus UMM. Geser peta, lalu tekan ◎ untuk memusatkan lagi |
| 6 | Tunjukkan **Alamat saat ini** | **5. Reverse geocoding**: alamat jalan dari koordinat. Terminal: `[lokasi] Reverse geocoding → …` |
| 7 | (Kalau tidak di kampus) pilih radius **50 m**, tekan **Jadikan lokasiku pusat area** | Pusat area pindah ke posisimu, lingkaran hijau ("Di dalam area") |
| 8 | Tekan **Pantau area** | **6. Menguji geofencing**: banner "Anda masuk area Lokasiku", HP bergetar, "Riwayat event: Enter"; terminal `Geofence ENTER` |
| 9 | Berjalan keluar ±80 m (di kampus: keluar gerbang), lalu kembali | Banner "Anda keluar dari area…" (Exit), lalu "masuk" lagi (Enter) |
| 10 | Ganti **Hemat baterai ↔ Akurat**, lalu tekan **Berhenti memantau** | **7. Optimasi baterai**: penjelasan interval/jarak tiap mode; terminal `Pelacakan berhenti → subscription dilepas (cleanup)` |
| 11 | Tunjukkan kode | `getCurrentLocation()` (`location.service.ts:55`), `watchLocation()` + cleanup (`location.service.ts:66–92`), `createGeofence()` (`models/location.ts:131`), `<MapView>`/`<Marker>` (`LocationMap.tsx:45–61`) |

**Jawaban pertanyaan demo** (poin "Mahasiswa Menunjukkan" di slide)

1. **Bagaimana aplikasi mengakses GPS?** Lewat `expo-location`. Aplikasi meminta izin foreground dulu (`requestForegroundPermissionsAsync`), lalu meminta posisi ke sistem operasi (`getCurrentPositionAsync`). Sistem operasi yang memilih sumbernya: satelit GPS atau jaringan Wi-Fi/seluler.
2. **Data apa yang diperoleh?** Latitude dan longitude (koordinat numerik di permukaan bumi), accuracy (radius ketidakpastian dalam meter), dan waktu pengukuran. Contohnya `{ lat: -7.9215, lng: 112.5974 }`, akurasi ±5 m.
3. **Bagaimana peta ditampilkan?** Dengan Maps SDK `react-native-maps`: `<MapView>` sebagai wadah peta, `<Marker>` untuk menandai lokasi, dan camera position (`initialRegion` + `animateToRegion`) untuk memusatkan dan mengatur zoom ke pengguna.
4. **Apa beda geocoding dan reverse geocoding?** Geocoding mengubah alamat menjadi koordinat ("Universitas Muhammadiyah Malang" → -7.92, 112.60). Reverse geocoding mengubah koordinat menjadi alamat. Creativo memakai reverse geocoding untuk menampilkan "Alamat saat ini".
5. **Apa itu geofencing dan bagaimana cara kerjanya?** Batas area virtual berbentuk lingkaran (pusat + radius). Aplikasi memantau posisi, menghitung jarak ke pusat area, lalu menjalankan aksi saat pengguna masuk (jarak ≤ radius) atau keluar area. Di Creativo aksinya berupa banner, getaran, dan riwayat event.
6. **Apa yang terjadi jika izin lokasi ditolak?** Lokasi tidak dibaca sama sekali, sehingga koordinat, peta, alamat, dan geofencing tidak aktif. Layar menjelaskan alasannya dan menyediakan tombol **Izinkan sekarang**, atau **Buka Pengaturan** kalau izin sudah diblokir oleh sistem.
7. **Bagaimana pelacakan lokasi dibuat hemat baterai?** Akurasi disesuaikan kebutuhan (Balanced cukup untuk area 500 m), update hanya setelah pindah sekian meter dan dengan interval terkontrol, pelacakan hanya di foreground dan hanya saat **Pantau area** aktif, subscription dilepas saat tidak dipakai, dan alamat hanya diminta ulang setiap pindah 100 m.

---

## Week 11 — Push Notification (Sprint 09)

> Slide: `Weekly Task/week11.pdf`. Contoh di slide memakai PresidentKu ("Pengumuman Baru · Jadwal perkuliahan telah diperbarui"); di Creativo fiturnya menjadi halaman **Notifikasi Push**, ditambah push otomatis untuk aktivitas sosial.

### Penjelasan: bagaimana prosesnya

**Pertanyaan utama slide: bagaimana aplikasi bisa mengirim informasi ke pengguna tanpa pengguna membuka aplikasinya dulu?** Jawabannya **push notification**: pesan yang dikirim dari **server** ke perangkat secara real-time, dan tetap diterima walaupun aplikasi tidak sedang dibuka. Bedanya dengan **in-app notification** (daftar Notifikasi yang sudah ada sejak awal): in-app notification hanya terlihat saat aplikasi dibuka.

Arsitekturnya (slide *Push Notification Architecture*):

| Komponen | Perannya | Di Creativo |
|---|---|---|
| **Application Server** | Menentukan kapan dan kepada siapa notifikasi dikirim | Creativo Mock API (`server/app.js`) |
| **Push Notification Provider** | Perantara yang mengirim pesan ke perangkat | **Expo Push Service** (`exp.host`), yang meneruskan ke Apple (APNs) / Google (FCM) |
| **Mobile Application** | Aplikasi yang terdaftar untuk menerima notifikasi | Creativo (Expo Go) |
| **Mobile Operating System** | Android/iOS yang mengelola izin dan menampilkan notifikasi | iOS / Android |

Slide membandingkan **Expo Push Service** dan **Firebase FCM**, lalu menyarankan Expo untuk proyek berbasis Expo. Creativo memakai Expo Push Service, sehingga tidak perlu akun Firebase atau sertifikat Apple.

Alurnya di Creativo:

```
Task 01  Creativo → minta izin notifikasi → daftarkan perangkat → Expo Push Token
                  → POST /devices (token disimpan di server, dihubungkan dengan akun)
Task 02  server: ada like/komentar/follow/pesan, atau tombol uji
                  → { to: token, title, body, data } → Expo Push Service → Apple/Google → HP
Task 03  notifikasi ditekan → Creativo membaca data { screen, id } → membuka halaman tujuan
```

**Push token** adalah identitas unik perangkat, misalnya `ExponentPushToken[AbCdEf…]`. Server tidak tahu nomor HP atau alamat IP; server hanya mengirim ke token ini. Expo hanya memberi token kepada aplikasi yang terhubung ke sebuah **project Expo (EAS)**. Karena itu `app.json` perlu `extra.eas.projectId`, yang dibuat sekali dengan `npx eas-cli@latest init` (lihat `README.md` → "Notifikasi push").

**Catatan Expo Go.** Sejak Expo SDK 53, Expo Go **di Android** tidak bisa lagi menerima push dari server (butuh development build), sedangkan Expo Go **di iPhone** masih bisa. Karena itu demo utama memakai iPhone. Di Android, halaman Notifikasi Push menjelaskan batasan ini dan menyediakan **notifikasi uji lokal** dengan judul, isi, dan data yang sama, sehingga tampilan notifikasi dan aksi saat ditekan (Task 03) tetap bisa dicoba.

### Task 01 — Register Device for Notification

Alur slide: *PresidentKu → Request Permission → Register Device → Get Push Token → Send Token to Server*. Halaman **Notifikasi Push** (`src/app/push.tsx`), dibuka dari **Pengaturan → Lab Developer → Notifikasi Push**, menampilkan keempat langkah itu dengan tanda ✓ (`push.tsx:90–125`). Pengguna biasa cukup menekan **Aktifkan notifikasi** di **Pengaturan → Notifikasi push** (`src/app/settings.tsx:189–230`), yang menjalankan alur yang sama (`enable()` di `PushProvider`).

1. **Persiapan** (`setupNotifications()`, `src/services/notifications.service.ts:36`): `setNotificationHandler` (baris 39) supaya notifikasi tetap tampil sebagai banner walaupun aplikasi sedang terbuka. Di Android dibuat **Notification Channel** "Notifikasi Creativo" (baris 48), karena Android 13+ baru menampilkan dialog izin setelah ada channel (slide *Android Notification Channel*).
2. **Permission handling**: tombol **Aktifkan notifikasi** menjalankan `enable()` (`src/controllers/PushProvider.tsx:114`) → `requestPushPermission()` (`notifications.service.ts:78`) → dialog sistem. Jawabannya dipetakan ke `granted` / `denied` / `blocked` / `undetermined` oleh `toPushPermission()` (baris 61). Kalau diblokir, muncul tombol **Buka Pengaturan**.
3. **Push token retrieval**: `getPushToken()` (`notifications.service.ts:106`) memanggil `Notifications.getExpoPushTokenAsync({ projectId })` (baris 110). Sebelumnya `pushTokenBlocker()` (baris 96) memeriksa kondisi yang pasti gagal (Expo Go Android, emulator, belum `eas init`) dan memberi alasan yang jelas, bukan crash.
4. **Token registration ke backend**: `registerDevice()` (`notifications.service.ts:121`) → `POST /devices { token, platform, device_name }`. Server (`server/core.js:1172`) memvalidasi format token (`isExpoPushToken`, `server/lib/push.js:20`) dan menyimpannya di koleksi `devices` bersama akun yang login. Satu HP hanya satu baris; kalau HP login ke akun lain, tokennya pindah ke akun itu.
5. **Otomatis setelah login** (`PushProvider.tsx:102–111`): kalau izin sudah pernah diberikan, token didaftarkan ulang setiap kali login. Saat **logout**, server menghapus perangkat milik sesi itu (`server/core.js:512`), sehingga HP yang sudah keluar tidak menerima notifikasi akun tersebut.

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `import * as Notifications from 'expo-notifications'` | sama | `notifications.service.ts:13` |
| Request Notification Permission (runtime) | `toPushPermission(await Notifications.requestPermissionsAsync())` | `notifications.service.ts:81` |
| `const token = await Notifications.getExpoPushTokenAsync()` | `const { data } = await Notifications.getExpoPushTokenAsync({ projectId: easProjectId() })` | `notifications.service.ts:110` |
| `console.log(token.data)` | `logPush(\`Expo Push Token didapat: ${data}\`)` → `[push] Expo Push Token didapat: ExponentPushToken[…]` | `notifications.service.ts:112` |
| Kirim & simpan di backend | `apiOrThrow('/devices', { method: 'POST', body: { token, platform, device_name } })` | `notifications.service.ts:122` |
| Penyimpanan di server | `db.devices.push({ token, user_id, session_jti, platform, … })` | `server/core.js:1172–1192` |

### Task 02 — Send Push Notification to Creativo

Alur slide: *Backend Server → Push Provider (Expo) → Mobile Device → Receive Notification → Display Message*.

- **Payload** (`buildMessage()`, `server/lib/push.js:33`): `{ to, title, body, data, sound: 'default', channelId: 'default', priority: 'high' }`, dengan batas 4096 byte seperti di dokumentasi Expo.
- **Pengiriman** (`createExpoPushSender()`, `server/lib/push.js:52`): `POST https://exp.host/--/api/v2/push/send` memakai `fetch` bawaan Node, tanpa paket tambahan. Pesan dikirim maksimal 100 per request. Expo membalas satu **ticket** per pesan.
- **`deliverPush()`** (`server/core.js:248`) mengirim ke semua HP milik akun penerima, mencatat hasilnya di terminal server (`[push] "Karyamu disukai" → ExponentPushToken[AbCdEf…] · ok`), dan **menghapus token** yang dilaporkan `DeviceNotRegistered` (aplikasi sudah dihapus dari HP). Kalau Expo tidak bisa dihubungi, like atau komentar yang memicunya tetap berhasil; hanya push-nya yang gagal.
- **Push otomatis**: setiap notifikasi in-app yang dibuat `notify()` juga dikirim sebagai push (`server/core.js:224`, isi dari `pushContentFor()` baris 290–309), begitu juga pesan langsung (baris 903–907):

| Kejadian | Judul · isi | data |
|---|---|---|
| Karyamu disukai | "Karyamu disukai · Bagas menyukai postinganmu." | `{ screen: 'post', id: <post> }` |
| Komentar / balasan / komentarmu disukai | "Komentar baru · Bagas mengomentari postinganmu: “…”" | `{ screen: 'comments', id: <post> }` |
| Pengikut baru | "Pengikut baru · Rina mulai mengikutimu." | `{ screen: 'user', id: <pengikut> }` |
| Pesan masuk | "Pesan dari Bagas · <isi pesan>" | `{ screen: 'chat', id: <pengirim> }` |

- **Tombol uji** (`push.tsx:127–188`): pilih tujuan (**Notifikasi** / **Daftar Tugas** / **Lokasi Saya**), lalu tekan **Kirim dari server** → `POST /push/test { screen, delay }` (`server/core.js:1209`). Pilihan **10 detik lagi** membuat server langsung menjawab `202` dan mengirim notifikasinya 10 detik kemudian, sehingga ada waktu untuk keluar ke Home atau menutup aplikasi dulu.

| Target slide | Di Creativo | File:baris |
|---|---|---|
| Pengiriman notifikasi dari server | `POST /push/test`, `deliverPush()`, push otomatis dari `notify()` | `server/core.js:1209, 248, 224` |
| Penggunaan push token | `devicesOf(userId).map((d) => buildMessage(d.token, content))` | `server/core.js:253` |
| Notification title & body | `buildMessage(to, { title, body, data })` | `server/lib/push.js:33` |
| Penerimaan notifikasi | `addNotificationReceivedListener` + `setNotificationHandler` (banner saat foreground) | `PushProvider.tsx:171`, `notifications.service.ts:39` |
| Pengujian pengiriman pesan | tombol **Kirim dari server** + tes `push.test.ts` | `push.tsx:163`, `push.test.ts:173` |

### Task 03 — Handle Notification Response

Alur slide: *Notification Received → User Taps → Read Payload → Identify Screen → Navigate to Page*. Semuanya ada di `PushProvider` (dipasang di root, `src/app/_layout.tsx:125`), sehingga bekerja di halaman mana pun:

1. **Notification tap listener**: `addNotificationResponseReceivedListener` (`PushProvider.tsx:178`) untuk notifikasi yang ditekan saat aplikasi terbuka atau di background, dan `getLastNotificationResponse()` (baris 183) untuk notifikasi yang ditekan saat aplikasi **ditutup** (aplikasi dibuka oleh notifikasi itu).
2. **Membaca data payload**: `toPushData()` (`src/models/push.ts:32`) hanya mengambil `screen`, `id`, dan `type` yang bertipe benar.
3. **Menentukan tujuan navigasi**: `routeForPush()` (`models/push.ts:49`). Hanya halaman yang dikenal yang boleh dibuka; data yang tidak dikenal atau tidak lengkap diarahkan ke daftar **Notifikasi**, sehingga notifikasi tidak bisa membawa pengguna ke tempat yang tidak semestinya.
4. **Membuka halaman** (`PushProvider.tsx:196–200`): `router.push(tujuan)`, tetapi baru setelah pengguna login dan navigator siap. Kalau aplikasi dibuka dari keadaan tertutup, halaman tujuan dibuka setelah login otomatis selesai.
5. **Menangani berdasarkan kondisi** (slide *Notification States*):

| Kondisi | Yang terjadi di Creativo |
|---|---|
| **Foreground** | Banner tetap muncul (handler), tercatat "Diterima · Foreground" di Riwayat; ditekan → halaman tujuan |
| **Background** | Sistem menampilkan notifikasi; ditekan → aplikasi kembali ke depan, tercatat "Ditekan · Background", lalu halaman tujuan terbuka |
| **Terminated** | Sistem menampilkan notifikasi; ditekan → aplikasi dibuka dari awal, tercatat "Ditekan · Terminated", lalu halaman tujuan terbuka |

Cara membedakan foreground dan background: listener `received` hanya berjalan saat aplikasi terbuka, jadi notifikasi yang ia terima dicatat sebagai "tampil saat terbuka" (`PushProvider.tsx:174`). Kalau yang ditekan adalah notifikasi itu, kondisinya foreground; kalau bukan, notifikasinya datang saat aplikasi di background.

Riwayat di bagian **Task 03 · Riwayat notifikasi** (`push.tsx:190–228`) menampilkan setiap notifikasi yang diterima atau ditekan, kondisinya, halaman tujuannya, dan `data` mentahnya.

| Target slide | Di Creativo | File:baris |
|---|---|---|
| Notification tap listener | `addNotificationResponseReceivedListener`, `getLastNotificationResponse()` | `PushProvider.tsx:178, 183` |
| Membaca data payload | `toPushData(request.content.data)` | `PushProvider.tsx:159` |
| Menentukan tujuan navigasi | `routeForPush(data, LAB_ENABLED)` | `PushProvider.tsx:160`, `models/push.ts:49` |
| Membuka halaman | `router.push(pendingRoute)` | `PushProvider.tsx:199` |
| Menangani berdasarkan kondisi | foreground / background / terminated | `PushProvider.tsx:173, 180, 185` |

### Tes (`src/__tests__/push.test.ts`)

Server dijalankan di dalam tes, dan Expo Push Service diganti tiruan yang mencatat setiap pesan (`server/testing.js`). Jadi tes tidak pernah mengirim apa pun ke internet. `expo-notifications` juga diganti tiruan.

- **Task 01** (baris 90): handler foreground, arti jawaban izin, token dengan `projectId`, tanpa `projectId` / token gagal → alasan jelas, `POST /devices` tersimpan untuk akun yang login, token tidak valid dan request tanpa login ditolak, satu HP satu baris (pindah akun), `DELETE /devices` dan logout menghentikan notifikasi.
- **Task 02** (baris 173): isi payload dan batas 4096 byte, pengirim Expo maksimal 100 pesan per request, tombol uji, 409 tanpa perangkat dan 502 saat Expo tidak terjangkau, `delay` (202 lalu dikirim belakangan), push otomatis untuk like/komentar/pesan/follow, token `DeviceNotRegistered` dihapus, push gagal tidak menggagalkan like.
- **Task 03** (baris 294): data → halaman tujuan, data aneh → aman ke Notifikasi, alur lengkap server → payload → ditekan → halaman komentar, notifikasi uji lokal membawa data yang sama.

Hasil `npm test` (5 Des 2026):

```
PASS src/__tests__/api.test.ts          (Week 4)
PASS src/__tests__/reliable.test.ts     (Week 6)
PASS src/__tests__/sensor.test.ts       (Week 7)
PASS src/__tests__/location.test.ts     (Week 10)
PASS src/__tests__/push.test.ts         (Week 11)
PASS src/__tests__/token.test.ts        (Week 5)
PASS src/__tests__/security.test.ts     (Week 3)
PASS src/__tests__/async.test.ts        (Week 9)
Test Suites: 8 passed, 8 total
Tests:       152 passed, 152 total
```

### File

| Status | File |
|---|---|
| Ditambah | `src/app/push.tsx` (halaman Notifikasi Push), `src/controllers/PushProvider.tsx`, `src/services/notifications.service.ts`, `src/models/push.ts`, `server/lib/push.js` (payload + pengirim ke Expo Push Service), `src/__tests__/push.test.ts` |
| Diubah | `server/app.js` (koleksi `devices`, `POST/GET/DELETE /devices`, `POST /push/test`, push otomatis dari `notify()` dan pesan, logout menghapus perangkat sesi itu), `server/lib/store.js` (koleksi `devices`), `server/testing.js` (Expo Push Service tiruan untuk tes), `package.json` + `package-lock.json` (`expo-notifications` ~58.1.11, dipasang dengan `npx expo install`), `app.json` (plugin `expo-notifications`, dan `extra.eas.projectId` + `owner` dari `eas init`), `src/app/_layout.tsx` (`PushProvider`, layar `push`), `src/app/settings.tsx` (bagian Notifikasi push), `src/app/(tabs)/profile.tsx` (menu Notifikasi Push), `README.md` |

### Checklist Sprint 09

**Task 01:** ✅ Integrasi Expo Notifications · ✅ Permission handling · ✅ Device registration · ✅ Push token retrieval · ✅ Token registration ke backend

**Task 02:** ✅ Pengiriman notifikasi dari server · ✅ Penggunaan push token · ✅ Notification title & body · ✅ Penerimaan notifikasi · ✅ Pengujian pengiriman pesan

**Task 03:** ✅ Notification tap listener · ✅ Membaca data payload · ✅ Menentukan tujuan navigasi · ✅ Membuka halaman · ✅ Menangani berdasarkan kondisi (foreground/background/terminated)

⬜ Commit · ⬜ Push

### Cara mendemokan

**Persiapan**

1. Sekali saja per proyek: `npx eas-cli@latest login`, lalu `npx eas-cli@latest init` (menulis `extra.eas.projectId` ke `app.json`).
2. `npm install`, lalu `npm run server` (terminal 1) dan `npx expo start` (terminal 2). Laptop harus terhubung ke **internet**, karena server mengirim ke `exp.host`.
3. Buka di **iPhone** lewat Expo Go. Kalau dulu pernah menolak notifikasi Expo Go, izinkan dulu di Pengaturan → Expo Go → Notifikasi.
4. Siapkan HP kedua, atau Expo Go di browser/laptop dengan akun lain, untuk memicu push otomatis (like/komentar/pesan). Bisa juga cukup memakai tombol uji.

**Urutan demo** (mengikuti slide *Demo — Show Your Push Notification Integration*):

| No | Langkah | Yang ditunjukkan |
|---|---|---|
| 1 | Masuk dengan `rina@creativo.id` / `Creativo123` → **Pengaturan → Lab Developer → Notifikasi Push** | **1. Jalankan aplikasi**: langkah 1–4 masih kosong |
| 2 | Tekan **Aktifkan notifikasi** → **Izinkan** | **2. Minta permission**: dialog sistem iOS |
| 3 | Lihat langkah 2–4 berubah ✓ | **3. Registrasi perangkat** dan **4. Dapatkan push token** (`ExponentPushToken[…]`); terminal Metro: `[push] Expo Push Token didapat…`; terminal server: `[push] Perangkat terdaftar: rina@creativo.id · ios · …` |
| 4 | Pilih **Daftar Tugas**, **Kirim sekarang** → **Kirim dari server** | **5. Kirim notifikasi**: terminal server `[push] "Pengingat Tugas" → … · ok`. **6. Terima notifikasi**: banner muncul walaupun aplikasi terbuka (foreground) |
| 5 | Tekan banner notifikasinya | **7. Tekan & buka halaman**: Daftar Tugas terbuka. Riwayat: "Ditekan · Foreground → buka Daftar Tugas" |
| 6 | Pilih **Lokasi Saya** + **10 detik lagi** → **Kirim dari server**, lalu langsung ke layar Home | Notifikasi muncul di layar kunci/Home (**background**) → ditekan → Lokasi Saya terbuka |
| 7 | Pilih **Notifikasi** + **10 detik lagi** → **Kirim dari server**, lalu tutup Expo Go dari app switcher | Notifikasi tetap datang walaupun aplikasi **ditutup** (terminated) → ditekan → Creativo terbuka langsung ke daftar Notifikasi. Di Expo Go, tampilan "Opening project…" bisa muncul beberapa detik karena Expo Go memuat ulang project dari laptop |
| 8 | Dari HP/akun lain (`bagas@creativo.id`), sukai atau komentari karya Rina, atau kirim pesan ke Rina | Push otomatis "Karyamu disukai · Bagas menyukai postinganmu." → ditekan → detail karya |
| 9 | Tunjukkan kode | `getExpoPushTokenAsync` (`notifications.service.ts:110`), `POST /devices` (`server/core.js:1172`), `deliverPush` (`server/core.js:248`), listener + `routeForPush` (`PushProvider.tsx:169–192`, `models/push.ts:49`) |

**Jawaban pertanyaan demo**

1. **Mengapa aplikasi membutuhkan komunikasi notifikasi dari server?** Supaya informasi penting (aktivitas baru, pesan, pengumuman) sampai ke pengguna secara real-time tanpa pengguna harus membuka aplikasi atau menarik ulang data. Ini juga menjaga keterlibatan pengguna: pengguna kembali ke aplikasi tepat saat ada yang perlu dilihat.
2. **Apa beda push notification dan in-app notification?** Push dikirim dari server lewat sistem operasi dan muncul walaupun aplikasi tidak aktif. In-app notification hanya terlihat di dalam aplikasi saat aplikasi dibuka, seperti daftar Notifikasi Creativo.
3. **Apa peran Notification Provider?** Perantara antara server aplikasi dan perangkat. Server Creativo hanya mengirim ke Expo Push Service, lalu Expo yang meneruskan ke Apple (APNs) atau Google (FCM), dan sistem operasi menampilkannya di HP.
4. **Apa itu push token dan kenapa disimpan di server?** Identitas unik perangkat untuk layanan notifikasi. Token disimpan di server bersama akun pengguna, sehingga server tahu ke HP mana notifikasi untuk akun itu harus dikirim. Saat logout, tokennya dilepas dari akun.
5. **Apa isi notification payload?** `title` (judul), `body` (isi pesan utama), dan `data` (data terstruktur JSON untuk aplikasi), misalnya `{ "screen": "post", "id": "…" }`. Title dan body ditampilkan sistem; data dibaca aplikasi saat notifikasi ditekan.
6. **Apa yang terjadi kalau izin notifikasi ditolak?** Sistem tidak menampilkan notifikasi dari aplikasi itu. Halaman Notifikasi Push menunjukkan langkah 1 ✗ dan menyediakan tombol **Buka Pengaturan**. Pengguna tetap memegang kendali untuk mengizinkan, menolak, atau mengatur notifikasi.
7. **Bagaimana notifikasi ditangani di foreground, background, dan terminated?** Foreground: handler tetap menampilkan banner dan listener `received` mencatatnya. Background: sistem yang menampilkan, lalu tap memicu listener `response`. Terminated: sistem yang menampilkan, tap membuka aplikasi, dan tap itu dibaca lewat `getLastNotificationResponse()`. Ketiganya diarahkan ke halaman yang sama berdasarkan `data`.
8. **Bagaimana notifikasi mengarahkan pengguna ke halaman tertentu (deep linking)?** Server menaruh `screen` dan `id` di `data`. Saat ditekan, `routeForPush()` menerjemahkannya menjadi route Expo Router (misalnya `/post/[id]`), lalu `router.push()` membukanya.

---

## Week 12 — State Management & App Lifecycle (Sprint 10)

> Slide: `Weekly Task/week12.html` (deck interaktif, buka di browser). Contoh di slide memakai aplikasi akademik; di Creativo buktinya dikumpulkan di halaman **State & Lifecycle**.

### Penjelasan: bagaimana prosesnya

**Pertanyaan utama slide: pengguna mengubah profil di satu halaman, apa yang harus terjadi di halaman lain?** Kalau setiap halaman menyimpan salinan datanya sendiri, Beranda bisa masih menampilkan nama lama sementara Profil sudah menampilkan nama baru. Tujuan Sprint 10: aplikasi tetap **konsisten** saat pengguna berpindah halaman, menutup aplikasi, lalu membukanya lagi.

```
User action → State change → UI render → Consistent UI
(ubah nama)   (satu sumber)   (semua layar membaca nilai terbaru)
```

**State** adalah data yang sedang diingat aplikasi pada saat tertentu, dan **cakupannya** menentukan di mana state itu dikelola:

| Cakupan | Artinya | Contoh di Creativo | Dikelola dengan |
|---|---|---|---|
| **Local** | Hanya satu komponen | Kolom pencarian di Beranda, modal konfirmasi hapus | `useState` di komponen itu |
| **Global** | Dibaca beberapa halaman | Profil pengguna (Beranda, Profil, Pengaturan), preferensi tampilan, status aplikasi | **Context API** (`AuthProvider`, `PreferencesProvider`, `AppLifecycleProvider`) |
| **Server** | Berasal dari backend | Karya, notifikasi, pesan, daftar tugas | Request API dengan status loading / success / error (Week 4–6, 9) |

Slide memberi tiga pilihan tools: `useState` → **Context API** → Zustand. Creativo memakai **Context API**, karena state global-nya tidak rumit, Context API sudah dipakai sejak awal, dan tidak perlu paket tambahan. Sesuai pesan slide: pilih yang paling sederhana yang tetap mudah dirawat.

**Persistence.** State biasa hanya hidup selama aplikasi berjalan. Data yang perlu bertahan (preferensi, sesi login) disimpan ke **AsyncStorage** (atau SecureStore untuk token), lalu saat aplikasi dibuka lagi dibaca kembali (**hydration**) dan dimasukkan lagi ke state (**rehydration**).

**App lifecycle.** Sistem operasi mengubah kondisi aplikasi: *launch* → **active** (di depan layar) ⇄ **inactive** (interupsi sebentar, misalnya app switcher) ⇄ **background** (aplikasi lain di depan) → *terminated* (proses dihentikan). Background tidak sama dengan terminated: di background aplikasi masih hidup dan state-nya masih ada. React Native melaporkan perubahan ini lewat `AppState`, dan polanya: **subscribe → receive → respond → cleanup**.

### Task 01 — Implement Global State

Profil pengguna hanya ada di **satu tempat**: `AuthProvider` (Context API, `src/controllers/AuthProvider.tsx:10–12`), yang mengambilnya dari `GET /auth/me`. Halaman-halaman tidak menyimpan salinan sendiri, tetapi membaca dari context yang sama:

| Halaman | Yang ditampilkan | File:baris |
|---|---|---|
| **Beranda** | "Halo, Rina" + avatar | `src/app/(tabs)/home.tsx:77, 136` |
| **Profil** | nama, headline, avatar | `src/app/(tabs)/profile.tsx:59` |
| **Pengaturan → Akun** (baru) | kartu akun: avatar, nama, headline, @username | `src/app/settings.tsx:93–114` |
| **State & Lifecycle** (baru) | sumber state + daftar halaman yang membacanya | `src/app/app-state.tsx:114–148` |

Saat nama diubah di **Edit Profil**, `updateProfile()` mengirim `PATCH /auth/me`, lalu `setLoadedProfile()` (`src/controllers/useAuth.ts:179`) mengganti objek profil di context. Semua komponen yang memakai `useAuthContext()` otomatis render ulang dengan nilai baru, tanpa memuat ulang halaman. Terminal Metro mencetak `[state] Profil diperbarui → "Nana Kartika" (Beranda, Profil, Pengaturan membaca nilai yang sama)`. Beranda hanya menampilkan nama depan ("Halo, Nana"), sedangkan Profil dan Pengaturan menampilkan nama lengkap.

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| Sediakan nilai lewat Provider | `<AuthProvider>` membungkus seluruh aplikasi | `src/app/_layout.tsx:119` |
| Baca dari komponen yang membutuhkan | `const { profile } = useAuthContext()` | `home.tsx:77`, `settings.tsx:58` |
| `const [isOpen, setIsOpen] = useState(false)` (local) | state lokal tetap `useState`, misalnya `const [query, setQuery] = useState('')` di Beranda | `home.tsx:75` |

### Task 02 — Implement Persistence

Data yang bertahan setelah aplikasi ditutup:

| Data | Disimpan di | Kapan disimpan |
|---|---|---|
| Ukuran teks, Goyang & Temukan, akses sensor | AsyncStorage (`creativo.textSize`, …) | Langsung saat diubah (`PreferencesProvider.tsx:113`) |
| Tab feed terakhir | AsyncStorage (`creativo.feedView`) | Saat tab Feed diganti |
| Sesi login (JWT) | SecureStore (terenkripsi) | Saat login (Week 3, 5) |

**Hydration** dilakukan `hydratePreferences()` (`src/controllers/PreferencesProvider.tsx:65`) saat aplikasi dibuka: ketiga preferensi dibaca bersamaan (`localStore.get`, baris 68–70), nilai yang tidak pernah disimpan memakai nilai bawaan, dan dicatat mana yang benar-benar berasal dari penyimpanan. Hasilnya dimasukkan ke state di baris 101 (**rehydration**). Terminal mencetak `[state] Hydration (4 ms): ukuran teks=large, …`. Isi penyimpanan yang rusak tidak membuat aplikasi crash; nilainya kembali ke bawaan.

Halaman **State & Lifecycle** (`app-state.tsx:150–183`) menampilkan waktu hydration, setiap nilai beserta asalnya ("dipulihkan dari penyimpanan saat aplikasi dibuka", "baru disimpan ke penyimpanan" kalau diubah setelah dibuka, atau "nilai bawaan"), dan pilihan **Teks normal / Teks besar** untuk langsung dicoba. Data sementara, seperti isi kolom pencarian, sengaja **tidak** disimpan, sesuai pesan slide: simpan hanya data yang memang perlu bertahan.

### Task 03 — Handle App Lifecycle

Creativo memakai **satu listener `AppState` untuk seluruh aplikasi**: `AppLifecycleProvider` (`src/controllers/AppLifecycleProvider.tsx`), dipasang di root (`_layout.tsx:112`). Halaman-halaman tidak memasang listener sendiri-sendiri, sehingga tidak ada listener ganda.

1. **Subscribe** (`AppLifecycleProvider.tsx:32`) → `subscribeAppState()` (`src/services/lifecycle.service.ts:15–17`) memanggil `AppState.addEventListener('change', …)`.
2. **Receive**: status berikutnya diproses `nextLifecycle()` (`src/models/lifecycle.ts:43`). Laporan status yang sama diabaikan; dicatat berapa kali aplikasi kembali ke depan dan berapa lama aplikasi berada di belakang.
3. **Respond** (`AppLifecycleProvider.tsx:37–39`): state baru dibagikan ke seluruh aplikasi (`foreground` = `isForeground()`, `lifecycle.ts:63`), dan terminal mencetak `[lifecycle] active → background`, lalu `[lifecycle] background → active (kembali setelah 12 detik)`.
   - **Polling pesan** (`MessagesProvider.tsx:22, 34`) dan **polling notifikasi** (`SocialProvider.tsx:32, 48`) **berhenti di background**, karena tidak ada yang melihat layar, sehingga data dan baterai tidak terbuang. Saat kembali **active**, keduanya langsung memuat ulang data terbaru, lalu polling berjalan lagi.
   - Halaman yang sudah punya respons sendiri tetap memakainya: Sensor Perangkat menghentikan sensor (Week 7), Lokasi Saya memeriksa ulang izin (Week 10), dan Notifikasi Push memeriksa ulang izin notifikasi (Week 11).
4. **Cleanup** (`AppLifecycleProvider.tsx:42`): `return stop` → `subscription.remove()` (`lifecycle.service.ts:17`).

State penting **tidak hilang** saat aplikasi ke background lalu kembali: profil, preferensi, isi halaman, dan posisi navigasi tetap sama, karena semuanya ada di state yang masih hidup. Kalau proses dihentikan (terminated), preferensi dan sesi login dipulihkan dari penyimpanan (Task 02).

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `import { AppState } from 'react-native'` | sama | `lifecycle.service.ts:7` |
| `const subscription = AppState.addEventListener('change', nextState => {…})` | `const subscription = AppState.addEventListener('change', (next) => onChange(next))` | `lifecycle.service.ts:16` |
| `console.log('App State:', nextState)` | `logLifecycle(describeChange(entry))` → `[lifecycle] active → background` | `AppLifecycleProvider.tsx:39` |
| `subscription.remove()` (di cleanup `useEffect`) | `return () => subscription.remove()` → `return stop` | `lifecycle.service.ts:17`, `AppLifecycleProvider.tsx:42` |

Halaman **State & Lifecycle** (`app-state.tsx:185–237`) menampilkan status sekarang, waktu launch, berapa kali kembali ke foreground, lama terakhir di background, status polling, dan riwayat 10 perubahan terakhir.

### Tes (`src/__tests__/state.test.ts`)

- **Task 01** (baris 48): nama diubah dengan `saveProfileEdits`, lalu `GET /auth/me` dan profil publik menampilkan nama yang sama.
- **Task 02** (baris 81): tanpa simpanan → nilai bawaan; nilai yang disimpan dipulihkan setelah "restart" (memori kosong, hanya storage yang tersisa); isi penyimpanan rusak → nilai bawaan tanpa crash; token login tetap ada di SecureStore.
- **Task 03** (baris 117): perubahan status dicatat sekali dan lama di background dihitung dari saat pertama meninggalkan layar; riwayat dibatasi 10; subscribe → terima → cleanup melepas listener; polling berhenti saat dijeda dan langsung memuat ulang saat dilanjutkan.

Hasil `npm test` (5 Des 2026):

```
Test Suites: 9 passed, 9 total
Tests:       161 passed, 161 total
```

### File

| Status | File |
|---|---|
| Ditambah | `src/app/app-state.tsx` (halaman State & Lifecycle), `src/controllers/AppLifecycleProvider.tsx`, `src/services/lifecycle.service.ts`, `src/models/lifecycle.ts`, `src/__tests__/state.test.ts` |
| Diubah | `src/controllers/PreferencesProvider.tsx` (`hydratePreferences()`, info hydration, log simpan), `src/controllers/MessagesProvider.tsx` + `src/controllers/SocialProvider.tsx` (polling dijeda di background), `src/controllers/useAuth.ts` (log perubahan profil), `src/app/_layout.tsx` (`AppLifecycleProvider`, layar `app-state`), `src/app/settings.tsx` (kartu Akun), `src/app/(tabs)/profile.tsx` (menu State & Lifecycle), `README.md`. Tidak ada paket baru |

### Checklist Sprint 10

**Task 01:** ✅ Global state dengan Context API · ✅ Data pengguna di Beranda, Profil, dan Pengaturan dari satu sumber · ✅ Ubah nama di Profil → nama yang sama di Beranda

**Task 02:** ✅ AsyncStorage untuk preferensi · ✅ Hydration saat aplikasi dibuka · ✅ Data penting pulih setelah restart

**Task 03:** ✅ `AppState.addEventListener('change')` · ✅ Respons foreground/background (polling dijeda dan dimuat ulang) · ✅ Cleanup `subscription.remove()` · ✅ Satu listener untuk seluruh aplikasi

**Demo (slide 10):** ✅ Aplikasi dapat dijalankan · ✅ Perubahan profil terlihat di halaman lain · ✅ Global state tidak berbeda antarhalaman · ✅ Data penting tersedia setelah restart · ✅ Aplikasi dapat berpindah ke background · ✅ Saat kembali, UI berada pada kondisi yang benar · ✅ Listener dibersihkan · ⬜ Commit · ⬜ Push

### Cara mendemokan

**Persiapan:** `npm run server` (terminal 1), `npx expo start` (terminal 2), buka di Expo Go, masuk dengan `rina@creativo.id` / `Creativo123`. Buka di VS Code: `AppLifecycleProvider.tsx`, `lifecycle.service.ts`, `PreferencesProvider.tsx`.

| No | Langkah | Yang ditunjukkan |
|---|---|---|
| 1 | Beranda: lihat "Halo, Rina". **Pengaturan**: lihat kartu **Akun** | Data yang sama dari satu sumber |
| 2 | **Profil → Edit profil**: ubah **nama depan**, misalnya menjadi "Nana Kartika" → Simpan (Beranda hanya menampilkan nama depan, jadi yang diubah harus nama depan) | Terminal: `[state] Profil diperbarui → "Nana Kartika" …` |
| 3 | Buka Beranda, lalu Pengaturan | **Bukti 1 · Sinkronisasi**: Beranda langsung "Halo, Nana" dan kartu Akun "Nana Kartika", tanpa memuat ulang. Setelah demo, kembalikan nama ke "Rina Kartika" |
| 4 | **Pengaturan → Lab Developer → State & Lifecycle** → Task 02: pilih **Teks besar** | Terminal: `[state] Disimpan ke AsyncStorage: ukuran teks = large` |
| 5 | Tutup Expo Go dari app switcher, lalu buka Creativo lagi → State & Lifecycle | **Bukti 2 · Pemulihan**: teks tetap besar, baris "Ukuran teks" menjadi "dipulihkan dari penyimpanan"; terminal `[state] Hydration …`; tetap login |
| 6 | Di State & Lifecycle, geser ke layar Home, tunggu ±10 detik, lalu buka Creativo lagi | **Bukti 3 · Lifecycle**: terminal `[lifecycle] active → inactive → background`, lalu `background → active (kembali setelah 10 detik)`; Riwayat dan "Terakhir di background" terisi; halaman tetap di posisi yang sama |
| 7 | Lihat terminal Metro tepat setelah `background → active` | Langsung muncul `GET /conversations`, `GET /users/…/connections`, dan `GET /notifications`: data dimuat ulang saat kembali. (Request polling rutin memang tidak dicetak di terminal supaya log tidak penuh, jadi buktinya adalah muatan ulang ini.) |
| 8 | Tunjukkan kode | Subscribe dan cleanup (`AppLifecycleProvider.tsx:32, 42`), `AppState.addEventListener` (`lifecycle.service.ts:16`), hydration (`PreferencesProvider.tsx:65`) |

**Jawaban pertanyaan demo**

1. **Di mana data profil seharusnya dikelola?** Di satu sumber state global, yaitu `AuthProvider` (Context API), karena profil dibutuhkan banyak halaman. Kalau setiap halaman menyimpan salinannya sendiri, perubahan mudah tidak sinkron.
2. **Kenapa tidak semua state dijadikan global?** State yang hanya dipakai satu komponen (isi kolom pencarian, modal terbuka) cukup `useState`. Menjadikannya global membuat banyak komponen render ulang tanpa perlu dan kode lebih sulit dirawat.
3. **Kenapa Context API, bukan Zustand?** State global Creativo sederhana (profil, preferensi, status aplikasi), dan Context API sudah tersedia di React tanpa paket tambahan. Zustand dipertimbangkan kalau state bersama makin kompleks.
4. **Apa beda state sementara dan persisten?** State sementara hilang saat aplikasi ditutup. State persisten disimpan (AsyncStorage/SecureStore) dan dipulihkan saat aplikasi dibuka lagi.
5. **Apa itu hydration dan rehydration?** Hydration: membaca nilai yang tersimpan saat aplikasi mulai. Rehydration: memasukkan nilai itu kembali ke state, sehingga pengguna melanjutkan dari kondisi sebelumnya.
6. **Apa beda background dan terminated?** Di background, aplikasi masih hidup di belakang dan state-nya masih ada. Di terminated, proses sudah dihentikan, jadi state di memori hilang dan hanya yang disimpan yang bisa dipulihkan.
7. **Bagaimana Creativo merespons perubahan lifecycle?** Satu listener `AppState` mencatat setiap perubahan. Di background, polling pesan dan notifikasi dijeda; saat kembali active, data dimuat ulang lalu polling berjalan lagi.
8. **Kenapa listener harus dibersihkan?** Tanpa `subscription.remove()`, listener tetap terpasang setelah komponen hilang. Kalau komponennya dipasang lagi, listener bertambah, sehingga satu perubahan status memicu handler berkali-kali dan menjalankan pekerjaan yang tidak perlu.

---

## Week 13 — Performance Optimization & Memory Management (Sprint 11)

> Slide: `Weekly Task/week13.html` (deck interaktif, buka di browser). Contoh di slide memakai aplikasi **PresidentKu**; di Creativo buktinya dikumpulkan di halaman **Performa & Memori** (Pengaturan → Lab Developer → Performa & Memori).

### Penjelasan: bagaimana prosesnya

**Pertanyaan utama slide: bagaimana memastikan aplikasi tetap cepat, responsif, dan tidak menghabiskan resource secara berlebihan?** Performa bukan hanya "cepat dibuka". Slide menilainya dari beberapa indikator sekaligus: **responsiveness** (tombol langsung bereaksi), **frame rate/FPS** (scroll dan animasi mulus, idealnya 60 FPS), **startup time**, **CPU**, dan **RAM**.

Prinsip utama slide: **ukur sebelum optimasi**. Alurnya:

```
Measure → Diagnose → Optimize → Verify
(ukur)    (cari penyebab)  (perbaiki)  (ukur lagi, bandingkan)
```

Di Creativo alur itu dijalankan pada bagian yang paling sering dipakai, yaitu **Feed**:

1. **Measure.** Halaman Performa & Memori mengukur frame rate JavaScript, JS heap, berapa kali kartu feed render (React Profiler), dan berapa timer/listener yang masih berjalan.
2. **Diagnose.** Hasil pengukuran menunjukkan *excessive rendering*: menyukai **satu** postingan membuat **semua** `PostCard` yang sedang dimuat render ulang. Penyebabnya ada tiga: `PostCard` belum memakai `React.memo`, `renderItem` dan callback ditulis inline sehingga menjadi fungsi baru di setiap render, dan `toggleLike` ikut berganti setiap kali ada like.
3. **Optimize.** `React.memo` untuk kartu, `useCallback` untuk callback dan `renderItem`, `toggleLike` dibuat stabil, dan jendela render FlatList diperkecil. Untuk memori: timer yang tidak dibersihkan (Toast, demo JS thread) diberi cleanup.
4. **Verify.** Ukur lagi dengan langkah yang sama, lalu bandingkan sebelum → sesudah di tabel.

**Memory management.** Memori melewati siklus *allocation → in use → deallocation*, dan garbage collection membersihkan objek yang sudah tidak direferensikan. **Memory leak** terjadi kalau resource masih dipegang padahal sudah tidak dipakai, misalnya timer yang terus berjalan atau listener yang tidak dilepas setelah layar ditutup. Akibatnya RAM terus naik, aplikasi melambat, bahkan bisa crash. Polanya di React Native: *create resource → use → unmount → **cleanup*** (`return () => { … }` di `useEffect`).

**Kenapa tidak semua komponen diberi memo?** Sesuai pesan slide, memoization dipakai **berdasarkan hasil profiling**. Memo yang berlebihan menambah kompleksitas dan biaya perbandingan props. Karena itu yang dioptimalkan hanya kartu feed, yang terbukti paling sering render dan paling berat (foto, tombol, caption).

### Task 01 — Monitor Performance

Halaman **Performa & Memori** (`src/app/performance.tsx:142–217`) menampilkan pengukuran langsung dari `usePerfMonitor()` (`src/controllers/usePerfMonitor.ts:24`):

| Indikator | Cara mengukur | File:baris |
|---|---|---|
| **Frame rate JS** | `requestAnimationFrame` dipanggil sekali per frame selama JS thread bebas. Jumlah frame dalam 1 detik terakhir = FPS (maksimal 60). Kalau JS sibuk, frame terlewat dan angkanya turun | `usePerfMonitor.ts:35–43`, `fpsFromFrames()` di `src/models/performance.ts:24` |
| **JS heap** | dibaca dari mesin Hermes (`HermesInternal.getInstrumentedStats()`) setiap 1 detik | `src/services/perf.service.ts:42–46` |
| **Render kartu & daftar feed** | `<Profiler id="PostCard">` dan `<Profiler id="Feed">` melaporkan setiap render beserta durasinya ke `onRender` | `perf.service.ts:20`, `PostCard.tsx:32`, `feed.tsx:160` |
| **Timer/listener aktif** | setiap resource yang dipantau dihitung dari dibuat sampai dibersihkan | `createResourceTracker()` di `performance.ts:163` |
| **CPU dan RAM aplikasi** | tidak bisa dibaca dari JavaScript. Dibaca dari menu developer Expo → **Toggle performance monitor** (RAM, JS heap, FPS UI dan JS), Android Studio Profiler (CPU, memori), atau Xcode Instruments | keterangan di `performance.tsx:213` |

Tombol **Reset penghitung**, **Simpan SEBELUM**, dan **Simpan SESUDAH** (`performance.tsx:160–162`) menyimpan *snapshot* (`take()`, baris 99). Setelah keduanya ada, `compareSnapshots()` (`performance.ts:87`) membuat tabel sebelum → sesudah. Angka yang membaik berwarna hijau, yang memburuk merah. Terminal Metro mencetak `[perf] Baseline (sebelum): JS 52 FPS, heap 41.3 MB, 15 render kartu …`.

Monitor ini juga membersihkan dirinya sendiri: saat halaman ditinggalkan, `cancelAnimationFrame` dan `clearInterval` (`usePerfMonitor.ts:48–49`) menghentikan kedua loop, sehingga alat ukur tidak ikut membebani aplikasi.

### Task 02 — Optimize Rendering

**Masalah yang ditemukan:** di Feed, menyukai satu postingan mengubah `posts` dan `likedIds` di `PostsProvider`. Feed render ulang, lalu semua `PostCard` ikut render, padahal hanya satu kartu yang berubah.

**Perbaikan:**

| Teknik di slide | Di Creativo | File:baris |
|---|---|---|
| `React.memo(Component)` | `export const PostCard = memo(PostCardView, cardPropsEqual)`: kartu hanya render ulang kalau props-nya berubah. `cardPropsEqual()` membandingkan post, author, isOwn, liked, dan callback | `src/views/feed/PostCard.tsx:39`, `performance.ts:125` |
| `useCallback(fn, deps)` | `onToggleLike`, `onDelete`, `onShareUnavailable`, dan `renderItem` dibuat sekali, jadi setiap kartu menerima fungsi yang sama di setiap render | `src/app/(tabs)/feed.tsx:108–137` |
| Referensi fungsi stabil | `toggleLike` membaca like terbaru dari `likedRef`, bukan dari dependency, sehingga fungsinya tidak berganti setiap kali ada like | `src/controllers/PostsProvider.tsx:27–30, 112–133` |
| `useMemo(fn, deps)` | filter tab Untukmu/Diikuti/Bidangku sudah memakai `useMemo` (tidak dihitung ulang kalau datanya sama) | `feed.tsx:61` |
| Component separation | kartu dipisah menjadi pembungkus pengukur (`PostCardView`) dan isi kartu (`PostCardBody`); tombol aksi dan menu sudah komponen kecil sendiri | `PostCard.tsx:30–44` |
| Efficient list rendering | FlatList merender 3 kartu dulu (`initialNumToRender`), 3 per batch, dan jendela 7 layar (`windowSize`, bawaan 21), karena satu kartu hampir setinggi layar. `keyExtractor` dipindah keluar komponen | `feed.tsx:163–168, 197` |

Supaya hasilnya bisa **dibandingkan** di HP yang sama, halaman Performa & Memori punya tombol **Sebelum (tanpa memo) / Sesudah (React.memo)** (`performance.tsx:220–246`). Mode *Sebelum* menjalankan lagi versi lama: `PostCardUnoptimized` tanpa memo dengan callback inline (`feed.tsx:141–156`). Mode *Sesudah* adalah versi yang dioptimalkan dan menjadi bawaan aplikasi.

Contoh before → after untuk **satu kali like**, dengan 5 kartu termuat:

| | Kartu yang render ulang |
|---|---|
| Sebelum (tanpa memo, fungsi inline) | 5 (semua kartu) |
| Hanya `React.memo`, fungsi masih inline | 5 (fungsi baru dianggap props berubah) |
| **Sesudah** (memo + `useCallback` + `toggleLike` stabil) | **1** (hanya kartu yang disukai) |

Ketiga baris ini dibuktikan oleh tes di `performance.test.ts:158–175`.

### Task 03 — Prevent Memory Leak

**Leak yang ditemukan dan diperbaiki di aplikasi:**

| Resource | Masalah | Perbaikan | File:baris |
|---|---|---|---|
| Timer Toast (`useToast`) | toast ditampilkan lalu layarnya ditutup: `setTimeout` tetap berjalan dan memanggil `setMessage` di layar yang sudah hilang | cleanup saat unmount: `clearTimeout` | `src/views/ui/Toast.tsx:29–33` |
| Timer demo JS thread | keluar dari Uji Kondisi API di tengah demo: `setTimeout` berantai tetap berjalan | semua timeout dicatat (`later()`), lalu dibatalkan saat unmount | `src/views/lab/ThreadDemo.tsx:48–62` |

**Resource lain yang sudah punya cleanup sejak minggu sebelumnya (dicek ulang):**

| Resource | Cleanup | File:baris |
|---|---|---|
| Event listener `AppState` | `subscription.remove()` | `AppLifecycleProvider.tsx:42`, `useSensor.ts:95`, `useLocation.ts:108` |
| Subscription sensor | `stop()` | `useSensor.ts:144` |
| Polling pesan & notifikasi | `unsubscribe()` | `MessagesProvider.tsx:32`, `SocialProvider.tsx:46`, `useChat.ts:43` |
| Network request | `AbortController.abort()` | `useTodos.ts:66`, `useRequest.ts:80`, `useJobs.ts:66` |

**Demo kebocoran** (`src/views/perf/LeakDemo.tsx`). Widget *Jam demo* memasang `setInterval` dan listener `AppState` saat dibuka (baris 35–38). Keduanya dihitung oleh resource tracker:

- **Dengan cleanup**: `useEffect` mengembalikan cleanup (`clearInterval` + `subscription.remove()`, baris 40–48). Dibuka ulang berapa kali pun, yang berjalan tetap 1 timer + 1 listener, dan menjadi 0 setelah widget ditutup.
- **Tanpa cleanup**: cleanup tidak pernah dikembalikan (baris 49). Setiap kali dibuka ulang, timer dan listener lama tertinggal, sehingga angkanya naik 2, 4, 6, … dan kotaknya berubah merah ("memory leak"). Tombol **Bersihkan sisa** (baris 122) menghentikan sisa itu setelah demo.

| Syntax di slide | Di Creativo | File:baris |
|---|---|---|
| `const sub = AppState.addEventListener('change', …)` | `const stopListening = subscribeAppState(() => {})` | `LeakDemo.tsx:37`, `lifecycle.service.ts:16` |
| `return () => { sub.remove(); }` | `if (withCleanup) return cleanup;` → `stopListening()` + `clearInterval(timer)` | `LeakDemo.tsx:41–48` |
| Timer → `clearInterval` | `clearInterval(timer)` | `LeakDemo.tsx:41`, `usePerfMonitor.ts:49` |
| Network request → batalkan | `return () => controller.abort()` | `useTodos.ts:66` |

### Data & image optimization (slide 09)

Sudah diterapkan di Creativo, jadi tidak ada perubahan minggu ini:

- **Gambar:** foto memakai `expo-image` (cache disk bawaan) di feed, grid, dan avatar (`ImageCarousel.tsx:66`, `PostGrid.tsx:37`, `Avatar.tsx:36`). Foto upload dikompresi `quality: 0.8` (`upload.tsx:49, 68`).
- **Daftar:** feed memakai `FlatList` (hanya kartu di sekitar layar yang dirender), dengan jendela yang diperkecil minggu ini.
- **Lazy loading:** foto baru dimuat saat kartunya dirender oleh FlatList.

### Tes (`src/__tests__/performance.test.ts`)

- **Task 01** (baris 48): FPS dari timestamp frame (60, 38, maksimal 60, frame lama tidak dihitung), timestamp lama dibuang, hitungan render dari `onRender`, JS heap dari Hermes (dan `—` kalau tidak tersedia), tabel sebelum → sesudah, serta snapshot dan log terminal.
- **Task 02** (baris 137): setelah satu like, kartu yang render ulang: memo + callback stabil = 1, tanpa memo = 5, memo dengan fungsi inline = 5. Juga perbandingan props kartu dan sakelar optimasi yang memberi tahu semua layar.
- **Task 03** (baris 197): dengan cleanup, 5 kali buka-tutup menyisakan 0 resource. Tanpa cleanup tersisa 10 (5 timer + 5 listener). Cleanup ganda dihitung sekali. `setInterval` yang dipantau berhenti berdetak setelah cleanup.

Hasil `npm test` (16 Des 2026):

```
Test Suites: 10 passed, 10 total
Tests:       176 passed, 176 total
```

### File

| Status | File |
|---|---|
| Ditambah | `src/app/performance.tsx` (halaman Performa & Memori), `src/models/performance.ts`, `src/services/perf.service.ts`, `src/controllers/usePerfMonitor.ts`, `src/views/perf/LeakDemo.tsx`, `src/__tests__/performance.test.ts` |
| Diubah | `src/app/(tabs)/feed.tsx` (`useCallback`, `renderItem` stabil, jendela FlatList, `<Profiler>`, mode sebelum/sesudah), `src/views/feed/PostCard.tsx` (`React.memo` + `cardPropsEqual`, `<Profiler>`), `src/controllers/PostsProvider.tsx` (`toggleLike` stabil), `src/app/post/[id]/index.tsx` (callback like baru), `src/views/ui/Toast.tsx` + `src/views/lab/ThreadDemo.tsx` (cleanup timer), `src/app/_layout.tsx` (layar `performance`), `src/app/settings.tsx` + `src/app/(tabs)/profile.tsx` (menu Performa & Memori), `README.md`. Tidak ada paket baru |

### Checklist Sprint 11

**Task 01:** ✅ FPS (JS) dan JS heap diukur di aplikasi · ✅ CPU dan RAM dari Performance monitor / Android Studio Profiler · ✅ Baseline (Simpan SEBELUM) tercatat

**Task 02:** ✅ Komponen yang sering re-render ditemukan (PostCard di Feed) · ✅ `React.memo` + `useCallback` + `toggleLike` stabil · ✅ FlatList dioptimalkan · ✅ Fungsi aplikasi tidak berubah

**Task 03:** ✅ Timer Toast dan demo JS thread dibersihkan · ✅ Listener, subscription, timer, dan request dicek punya cleanup · ✅ Kebocoran dan pencegahannya didemokan (Jam demo)

**Demo (slide 10):** ✅ Aplikasi dijalankan · ✅ Performa awal diukur · ✅ FPS, CPU, RAM ditampilkan · ✅ Komponen re-render diidentifikasi · ✅ Hasil optimasi rendering ditunjukkan · ✅ Resource cleanup didemonstrasikan · ✅ Hasil sebelum/sesudah dibandingkan · ⬜ Commit · ⬜ Push

### Cara mendemokan

**Persiapan:** `npm run server` (terminal 1), `npx expo start` (terminal 2), buka di Expo Go, lalu masuk dengan `rina@creativo.id` / `Creativo123`. Buka di VS Code: `feed.tsx`, `PostCard.tsx`, `LeakDemo.tsx`, `usePerfMonitor.ts`.

| No | Langkah | Yang ditunjukkan |
|---|---|---|
| 1 | Goyangkan HP (atau tekan `m` di terminal) → **Toggle performance monitor** | Overlay RAM, JS heap, dan FPS UI/JS dari Expo |
| 2 | **Pengaturan → Lab Developer → Performa & Memori** | Task 01: Frame rate JS, JS heap, render kartu, timer/listener aktif |
| 3 | Task 02: pilih **Sebelum (tanpa memo)** → **Reset penghitung** → buka **Feed**, sukai 3 postingan → kembali → **Simpan SEBELUM** | Baseline: render kartu banyak (semua kartu yang termuat ikut render di setiap like) |
| 4 | Pilih **Sesudah (React.memo)** → **Reset penghitung** → Feed, sukai 3 postingan lain (atau batalkan yang tadi) → kembali → **Simpan SESUDAH** | **Bukti 1 · Rendering**: tabel sebelum → sesudah, render kartu turun menjadi ±3 (1 per like) dan angkanya hijau |
| 5 | Task 03: **Tanpa cleanup** → tekan **Buka ulang widget** 3 kali → **Tutup widget** | **Bukti 2 · Leak**: angka timer/listener naik dan tetap ada walaupun widget ditutup (kotak merah) |
| 6 | **Bersihkan sisa** → pilih **Dengan cleanup** → **Buka ulang widget** 3 kali → **Tutup widget** | **Bukti 3 · Cleanup**: selama terbuka hanya 1 timer + 1 listener, setelah ditutup 0 (kotak hijau) |
| 7 | Tunjukkan kode | `memo(PostCardView, cardPropsEqual)` (`PostCard.tsx:39`), `useCallback` (`feed.tsx:108–137`), cleanup `useEffect` (`LeakDemo.tsx:40–48`), perbaikan Toast (`Toast.tsx:29–33`) |
| 8 | Terminal Metro | `[perf] Optimasi rendering AKTIF …`, `[perf] Baseline (sebelum): …`, `[perf] Hasil (sesudah): …` |

**Hasil pengukuran di HP** (iPhone 15, Expo Go, 16 Des 2026; 3 like di Feed per ronde, dari halaman Performa & Memori dan Performance monitor Expo):

| Indikator | Sebelum (tanpa memo) | Sesudah (React.memo) | Keterangan |
|---|---|---|---|
| **Render kartu feed** | 94× | **27×** | **71% lebih sedikit** render untuk 3 like yang sama |
| Rata-rata per render | 1,76 ms | 3,35 ms | naik karena render ringan yang sia-sia sudah dibuang; yang tersisa hanya render yang memang perlu (kartu yang di-like, kartu baru) |
| **Total waktu render** (render × rata-rata) | ±165 ms | **±90 ms** | total kerja React **turun ±45%** |
| JS FPS | 60 | 60 | tetap mulus |
| JS heap (Hermes) | 46,0 MB | 67,7 MB | naik-turun mengikuti garbage collection (selama tes terbaca 30,7–67,7 MB), jadi satu angka tidak menunjukkan kebocoran |
| UI FPS / JS FPS (Performance monitor) | — | 60 / 60 fps | diukur di mode Sesudah |
| RAM aplikasi (Performance monitor) | — | 520,81 MB | diukur di mode Sesudah; Hermes 43,40 MB |
| Timer/listener aktif setelah "Jam demo" dibuka 3× lalu ditutup | **3 timer + 3 listener** (tanpa cleanup, "Tertinggal: 6 resource") | **0** (dengan cleanup) | bukti memory leak dan pencegahannya |

**Jawaban pertanyaan demo**

1. **Apa itu performa aplikasi?** Seberapa baik aplikasi berjalan dari sisi kecepatan, kelancaran interaksi, dan efisiensi resource. Diukur dari beberapa indikator (FPS, responsiveness, startup time, CPU, RAM), bukan satu indikator saja.
2. **Kenapa harus mengukur sebelum optimasi?** Supaya yang dioptimalkan memang penyebab masalahnya, dan hasilnya bisa dibuktikan dengan angka. Di Creativo, pengukuran menunjukkan kartu feed yang render berlebihan, jadi hanya bagian itu yang dioptimalkan.
3. **Alat apa yang dipakai?** Menu developer Expo → Performance monitor (RAM, JS heap, FPS UI/JS), React Profiler (dipakai di dalam aplikasi lewat `<Profiler>`, juga tersedia di React Native DevTools), Android Studio Profiler atau Xcode Instruments untuk CPU dan memori native, serta halaman Performa & Memori.
4. **Apa bottleneck yang ditemukan di Creativo?** *Excessive rendering* di Feed: satu like membuat semua kartu render ulang, karena kartu tanpa `React.memo` dan callback-nya selalu fungsi baru.
5. **Apa beda React.memo, useMemo, dan useCallback?** `React.memo` melewati render komponen kalau props-nya sama. `useMemo` menyimpan **hasil perhitungan** (filter feed). `useCallback` menyimpan **fungsi** supaya referensinya tetap sama antar-render, sehingga `React.memo` di komponen anak bisa bekerja.
6. **Kenapa tidak semua komponen di-memo?** Memo juga punya biaya (membandingkan props, kode lebih rumit). Teknik ini dipakai di tempat yang terbukti lambat dari hasil profiling.
7. **Apa itu memory leak dan penyebabnya?** Memori tetap dipakai padahal resource-nya sudah tidak diperlukan. Penyebabnya: objek yang masih direferensikan, subscription yang tidak dihentikan, listener yang tidak dilepas, dan timer yang tetap berjalan. Dampaknya RAM naik, aplikasi melambat, dan bisa crash.
8. **Bagaimana mencegahnya?** Setiap resource yang dibuat di `useEffect` dilepas di fungsi cleanup: `subscription.remove()`, `clearInterval`/`clearTimeout`, `unsubscribe()`, dan `controller.abort()` untuk request. Lalu diverifikasi: setelah layar ditutup, tidak ada resource yang tersisa.

---

## Week 14 — Production Readiness & Release Engineering (Sprint 12)

> Slide: `Weekly Task/week14.html` (deck interaktif, buka di browser). Contoh di slide memakai aplikasi **PresidentKu**. Di Creativo buktinya ada di tiga tempat: halaman **Kesiapan Rilis** (Pengaturan → Lab Developer → Kesiapan Rilis), konfigurasi build (`eas.json`, `app.config.ts`, `app.json`), dan **build preview (APK)** yang dipasang di HP sebagai *release candidate*.

### Penjelasan: bagaimana prosesnya

**Pertanyaan utama slide: bagaimana memastikan aplikasi yang sudah berfungsi memberi pengalaman yang stabil, aman, konsisten, dan siap dirilis?** Week 13 membuat Creativo cepat. Week 14 tidak menambah fitur, tetapi memeriksa apakah semua bagiannya siap dipakai di luar laptop developer. Kalimat kunci slide: *aplikasi siap rilis harus memenuhi lebih dari sekadar fitur berjalan*.

Slide menilai kesiapan dari **enam aspek**. Status Creativo untuk masing-masing:

| Aspek (slide 02) | Artinya | Di Creativo |
|---|---|---|
| Functional completeness | alur dan fitur utama berjalan | Week 1–13: daftar/masuk, feed, upload, profil, pesan, notifikasi, lowongan |
| User experience | UI konsisten, responsif, feedback jelas | tema dan komponen bersama (`Screen`, `ErrorState`, `LoadingState`), layout responsif sejak Week 2 |
| Application stability | error ditangani, tidak ada bug kritis | **baru:** respons tidak valid dicek sebelum dipakai, layar yang crash ditangkap `ErrorBoundary` |
| Device compatibility | alur utama diuji di perangkat target | checklist QA di bawah, diuji di build preview |
| Security & configuration | konfigurasi produksi aman | **baru:** environment development / preview / production, production wajib HTTPS, izin yang tidak dipakai dihapus, Lab Developer tidak ada di production |
| Release artifact | build bisa dipasang dan dijalankan | **baru:** `eas.json` (APK untuk uji, AAB untuk Play Store), application ID, build number otomatis |

Bedanya dengan tahap sebelumnya: *functional app* masih boleh memakai konfigurasi debug dan hanya dicoba di Expo Go. *Production-ready app* sudah dibuat sebagai binary (APK/AAB), memakai konfigurasi rilis, dan diuji di HP sungguhan. Alurnya sesuai slide:

```
01 Polish      →  02 Validate     →  03 Build          →  04 Demo
rapikan UI &      konfigurasi,       EAS Build →          release candidate
error handling    security, QA       pasang & uji APK     (build preview)
```

**Tiga environment di Creativo.** Slide memisahkan *development* dan *production*. Creativo menambah satu tahap di tengah, **preview**, yaitu build rilis yang dipakai tim untuk menguji sebelum production:

| | Development | Preview (uji rilis) | Production |
|---|---|---|---|
| Dijalankan dari | Expo Go, `npx expo start` | APK hasil `eas build --profile preview` | AAB hasil `eas build --profile production` (Play Store) |
| `EXPO_PUBLIC_APP_ENV` | tidak diisi → `development` | `preview` (`eas.json:21–23`) | `production` (`eas.json:41–43`) |
| Debug (`__DEV__`) | aktif | nonaktif | nonaktif |
| Alamat API (mode server) | otomatis: laptop yang menjalankan `expo start`, port 4000 | diisi penguji di **Server untuk pengujian** (HTTP boleh) | `EXPO_PUBLIC_API_URL` dari EAS, **wajib HTTPS** |
| Lab Developer | ada | ada | **tidak ada** |
| HTTP biasa (cleartext) | diizinkan | diizinkan (server lokal) | diblokir |

Nilai environment dibaca di dua waktu:

```
eas.json (profil build) ── EXPO_PUBLIC_APP_ENV ──┬──▶ app.config.ts      saat BUILD: tolak production tanpa HTTPS,
                                                 │                       atur cleartext dan izin Android
EAS environment variables ── EXPO_PUBLIC_API_URL ┘
                                                 └──▶ services/config.ts saat APLIKASI JALAN: APP_ENV, LAB_ENABLED,
                                                                         alamat API (resolveApiUrl)
```

> Slide tidak menomori tugas Week 14 sebagai Task 01–03 seperti minggu lain. Supaya formatnya sama, pekerjaan dikelompokkan mengikuti urutan slide: **Task 01** = final polish & error handling (slide 03–04), **Task 02** = production configuration & security (slide 05–06), **Task 03** = production build, app identity & final validation (slide 07–09). Slide 10 adalah demo.

### Task 01 — Final Polish & Error Handling

**Responsive UI (slide 03).** Sebagian besar sudah dikerjakan di Week 2 dan dipakai semua layar, termasuk layar baru minggu ini:

| Prinsip slide | Di Creativo | File:baris |
|---|---|---|
| Safe area (notch, status bar, navigation bar) | `Screen` memberi jarak sesuai `useSafeAreaInsets()`; `CrashScreen` juga | `src/views/ui/Screen.tsx:20`, `src/views/ui/CrashScreen.tsx:17–20` |
| Layout fleksibel & layar lebar (tablet) | lebar konten dibatasi `CONTENT_MAX_WIDTH` (720) dan ditaruh di tengah; grid karya 2/3/4 kolom mengikuti lebar layar | `Screen.tsx:42`, `src/theme/index.ts:105`, `home.tsx:61–64, 276` |
| Orientasi | portrait dan landscape diizinkan | `app.json:7` |
| UI states | loading, empty, success, error memakai komponen yang sama di semua layar | `useRequest.ts`, `ErrorState.tsx:15–25` |

Catatan jujur untuk QA: `ios.supportsTablet` tidak diaktifkan, jadi di iPad Creativo berjalan dalam mode iPhone. Di tablet Android aplikasi memakai lebar penuh dengan konten maksimal 720 px.

**Error handling (slide 04).** Slide memberi empat skenario. Dua yang pertama sudah ditangani sejak Week 6, dua yang terakhir ditambahkan minggu ini:

| Skenario slide | Pesan yang disarankan slide | Di Creativo | File:baris |
|---|---|---|---|
| **Network timeout** | "Koneksi bermasalah. Periksa jaringan lalu coba lagi." | request dibatalkan setelah batas waktu → *Waktu habis* · "Server terlalu lama merespons. Silakan coba lagi." + **Coba Lagi**. Tanpa internet → *Tidak ada koneksi internet* | `http.ts:45, 47`, `ErrorState.tsx:16, 18` |
| **API failure** | "Layanan sedang bermasalah. Silakan coba kembali." | 5xx → *Terjadi kesalahan pada server* · "Server sedang bermasalah. Silakan coba lagi nanti." + **Coba Lagi** | `http.ts:55`, `ErrorState.tsx:20` |
| **Invalid response** (baru) | "Data belum dapat ditampilkan. Coba muat ulang." | jawaban 200 yang bukan JSON (misalnya halaman login Wi-Fi) atau JSON yang bentuknya salah → *Data tidak valid* + **Coba Lagi**, bukan crash | `http.ts:174, 187–208`, `ErrorState.tsx:24` |
| **Unexpected state** (baru) | "Terjadi kendala. Silakan kembali atau coba lagi." | error saat render ditangkap `ErrorBoundary` → layar *Terjadi kendala* + **Coba lagi**, bukan layar kosong atau aplikasi tertutup | `_layout.tsx:104–106`, `CrashScreen.tsx:16–48` |

*Invalid response.* Sebelumnya `fetchPosts()` langsung memakai `data.posts`. Kalau server mengirim `posts` yang bukan daftar, Feed akan crash saat memprosesnya. Sekarang setiap daftar diperiksa dulu dengan `validated(result, arrayAt('posts'))` (`src/services/http.ts:187–200`, `arrayAt` baris 203–208). Kalau bentuknya salah, hasilnya error `invalid_json` dengan pesan "Format data dari server tidak sesuai. Coba muat ulang.", dan Feed menampilkan `ErrorState` (`feed.tsx:174`). Pemeriksaan yang sama dipakai untuk daftar profil (`posts.service.ts:17, 32`). Untuk demo, server punya `GET /demo/invalid` (`server/core.js:1362–1373`), yang mengembalikan halaman HTML atau, dengan `?shape=wrong`, JSON yang `data`-nya bukan daftar. Keduanya bisa dicoba di **Uji Kondisi API** (`src/app/api-lab.tsx:83–84`).

*Unexpected state.* Expo Router membungkus layout root dengan *error boundary* kalau `_layout.tsx` mengekspor `ErrorBoundary` (`_layout.tsx:104–106`). Error saat render di layar mana pun ditangkap di sana dan ditampilkan sebagai `CrashScreen`. Sebelumnya tidak ada *error boundary*: di build rilis, error seperti itu menutup aplikasi. `CrashScreen` sengaja memakai `<Text>` biasa, bukan `AppText`, karena ia berada di luar semua provider, dan provider itulah yang mungkin rusak (`CrashScreen.tsx:1–7`). Detail teknis seperti `TypeError: …` hanya muncul di mode development (`errorDetails()` di `src/models/release.ts:226–230`, dipakai di `CrashScreen.tsx:18, 29–36`). Ini sesuai pesan slide: *tampilkan pesan yang jelas tanpa detail internal sensitif*. Untuk demo, **Kesiapan Rilis → Simulasikan crash** membuat komponen `CrashOnRender` melempar error saat dirender (`src/app/release.tsx:37–40, 140`).

Alur penanganan error di slide, dipetakan ke Creativo:

| Tahap | Di Creativo | File:baris |
|---|---|---|
| 01 Detect | `requestJson()` menangkap timeout, offline, status HTTP, dan JSON rusak; `validated()` memeriksa bentuk data; `ErrorBoundary` menangkap error saat render | `http.ts:122–180, 187`, `_layout.tsx:104` |
| 02 Classify | setiap error diberi `kind` (`timeout`, `offline`, `server`, `invalid_json`, …) | `http.ts:44–59` |
| 03 Inform user | `ErrorState` memilih ikon dan judul per `kind`; `CrashScreen` menyembunyikan detail di build rilis | `ErrorState.tsx:15–25`, `CrashScreen.tsx:25–36` |
| 04 Recover | **Coba Lagi** mengulang request (`retry()`); **Coba lagi** di `CrashScreen` merender ulang aplikasi | `useRequest.ts:85`, `CrashScreen.tsx:37–44` |

### Task 02 — Production Configuration & Security

**Konfigurasi development dan production dipisah (slide 05).** Contoh di slide dan padanannya di Creativo:

| Slide | Di Creativo | File:baris |
|---|---|---|
| `APP_ENV = production` | `"env": { "EXPO_PUBLIC_APP_ENV": "production" }` di profil build, lalu dibaca dengan `parseAppEnv()`. Kalau kosong di build rilis, nilainya `production` (pilihan paling ketat) | `eas.json:41–43`, `src/services/config.ts:18`, `release.ts:25–28` |
| `EXPO_PUBLIC_API_URL = https://api.example.com` | environment variable EAS untuk production (bukan file di repo), dibaca di `config.ts` | `config.ts:22` |
| `DEBUG_MODE = false` | `__DEV__`, yang otomatis `false` di build rilis. Log developer dan detail error hanya muncul kalau `__DEV__` | `tokenLog.ts:22, 29`, `CrashScreen.tsx:18` |
| API base URL production | `resolveApiUrl()`: alamat dari Lab Developer (bukan production) → `EXPO_PUBLIC_API_URL` → **data di dalam aplikasi** (bawaan). Dengan `EXPO_PUBLIC_DATA_MODE=server`: laptop developer (hanya development) → **tidak ada** | `release.ts:93–106` |
| Application configuration | nama, application ID, profil build, dan mode aplikasi | `app.json:3, 16, 20`, `eas.json`, `app.config.ts:52–70` |

**Bug yang diperbaiki.** Sebelum Week 14, build rilis yang tidak punya `EXPO_PUBLIC_API_URL` memakai `http://localhost:4000`. Di HP, `localhost` adalah HP itu sendiri, jadi semua request gagal dengan "Server tidak dapat dihubungi". Sejak itu hanya development yang menebak alamat. Dalam mode server, build rilis tanpa alamat langsung menjawab "Alamat server belum diatur untuk build ini." tanpa mengirim request (`src/services/api.ts:56–59`).

**Production ditolak sebelum build dimulai.** `app.config.ts` dibaca setiap kali Expo atau EAS menyusun konfigurasi. Untuk profil production, `releaseConfigProblem()` (`app.config.ts:25–31`) memeriksa `EXPO_PUBLIC_API_URL`. Kalau bukan `https://`, atau kosong padahal `EXPO_PUBLIC_DATA_MODE=server`, build berhenti dengan pesan yang menjelaskan cara mengisinya (`app.config.ts:55–57`). File yang sama mengizinkan HTTP biasa (cleartext) hanya di development dan preview, lewat `expo-build-properties` (`app.config.ts:68`). Android 9 ke atas memblokir HTTP biasa di build rilis, jadi tanpa pengaturan ini APK preview tidak bisa memanggil `npm run server` di laptop.

**Server untuk pengujian (build preview).** Alamat laptop berubah setiap ganti Wi-Fi, padahal APK tidak bisa dibangun ulang setiap kali. Karena itu penguji bisa mengisi alamat server di kartu **Server untuk pengujian** (`src/views/lab/TestServerCard.tsx:24–49`). Alamat itu disimpan di AsyncStorage (`storage.ts:40–41`, `config.ts:58–68`). Kartu ini ada di Lab Developer (`lab.tsx:90–95`) dan, khusus build preview, juga di halaman Welcome (`welcome.tsx:76–80`), karena sebelum login Lab Developer belum bisa dibuka. Di production kartunya tidak ditampilkan, dan `setApiUrlOverride()` menolak perubahan (`config.ts:59`).

**Lab Developer tidak ada di production.** Halaman demo materi (Week 5–14) bukan fitur untuk pengguna:

| Bagian | Di production | File:baris |
|---|---|---|
| Layar `lab` dan semua demo | dikeluarkan dari navigator (`Stack.Protected guard={… && LAB_ENABLED}`) | `_layout.tsx:85–95`, `config.ts:19` |
| Tombol **Buka Lab Developer** | tidak ditampilkan | `settings.tsx:257–268` |
| Notifikasi demo yang membuka Lokasi Saya / Notifikasi Push | membuka daftar **Notifikasi** | `models/push.ts:49, 63, 65`, `PushProvider.tsx:160` |

**Security review (slide 06).** Enam poin checklist slide dan buktinya:

| Checklist slide | Di Creativo | Bukti |
|---|---|---|
| Tidak ada API secret / private key di source code | `JWT_SECRET` hanya ada di server (`server/app.js:17`). Aplikasi hanya memakai endpoint (`server/core.js`, `server/fetch.js`) dan data demo (`server/seed/`), tidak pernah kode Node.js atau `JWT_SECRET`; mode offline menandatangani token dengan kunci acak milik perangkat itu sendiri (`src/services/local/security.ts`). `.env` tidak di-commit (`.gitignore:46`), dan isinya tidak ikut ke bundle karena kode hanya membaca `EXPO_PUBLIC_APP_ENV`, `EXPO_PUBLIC_API_URL`, dan `EXPO_PUBLIC_DATA_MODE` | tes `release.test.ts:227–253`; bundle Android production diperiksa: kunci Supabase dari `.env` tidak ada di dalamnya |
| Debug mode nonaktif di production | `__DEV__` = `false` di build EAS. Lab Developer hilang. `CrashScreen` tanpa detail teknis | pemeriksaan *Debug mode* di Kesiapan Rilis (`release.ts:156–165`) |
| Permission sesuai kebutuhan fitur | izin Android yang tidak dipakai dihapus dari build (`blockedPermissions()`, `app.config.ts:36–44`); mikrofon sudah dimatikan di `app.json:48` | tabel izin di bawah |
| Log tidak menampilkan token / data sensitif | semua `console.*` di aplikasi dibatasi `__DEV__`; token selalu disamarkan (`tokenLog.ts:5, 14–17`) | tes `release.test.ts:255–259` |
| API production memakai HTTPS | build production tanpa `https://` ditolak (`app.config.ts:25–31`); cleartext diblokir (`app.config.ts:68`) | pemeriksaan *Alamat API* di Kesiapan Rilis (`release.ts:205–213`); tes `release.test.ts:176–218` |
| Konfigurasi dan akses diperiksa sebelum build | `npx expo config` per profil, dan halaman Kesiapan Rilis di build yang terpasang | hasil pemeriksaan di bagian Tes |

Izin Android yang **dihapus** dari build (`app.config.ts:36–44`):

| Izin | Kenapa ada sebelumnya | Development | Preview | Production |
|---|---|---|---|---|
| `RECORD_AUDIO`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` | dibawa library; upload memakai pemilih foto sistem dan kamera untuk foto saja | dihapus | dihapus | dihapus |
| `SYSTEM_ALERT_WINDOW` | hanya untuk menu developer di development build | tetap | dihapus | dihapus |
| `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`, `ACCESS_BACKGROUND_LOCATION` | hanya dipakai Lokasi Saya (Lab Developer) | tetap | tetap | dihapus |

Yang tetap ada di production hanya izin untuk fitur Creativo: internet, biometrik (`USE_BIOMETRIC`, `USE_FINGERPRINT`), getar, serta izin dari library yang ditambahkan saat build (kamera untuk memotret karya, notifikasi). Di iOS izin baru diminta saat fiturnya dipakai. Teks izin lokasi masih ada di Info.plist karena plugin `expo-location` tetap terpasang untuk build development dan preview.

### Task 03 — Production Build, App Identity & Final Validation

**EAS Build (slide 07).** Profil build ada di `eas.json`:

| Profil | Untuk | Hasil Android | Distribusi | File:baris |
|---|---|---|---|---|
| `development` | development build (push dari server di Android, Face ID) | APK + dev client | internal | `eas.json:7–14` |
| `preview` | **release candidate** yang dipasang langsung di HP tim | **APK** | internal (link / QR dari EAS) | `eas.json:15–24` |
| `production` | rilis ke Google Play | **AAB** (`app-bundle`) | store | `eas.json:35–44` |

```bash
npx eas-cli@latest login
# Release candidate untuk diuji (APK): link/QR untuk memasang muncul di terminal dan di expo.dev
npx eas-cli@latest build --platform android --profile preview
# Production (AAB): isi dulu alamat server HTTPS di EAS, sekali saja
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_API_URL --value https://alamat-server-production
npx eas-cli@latest build --platform android --profile production
# Build number yang terakhir dipakai
npx eas-cli@latest build:version:get
```

Hal yang perlu diketahui tim:

- **EAS Build tidak membaca `.env` dari laptop**, karena file itu tidak di-commit. Nilai yang bukan rahasia (`EXPO_PUBLIC_APP_ENV`) ditulis di `eas.json`. Alamat server production disimpan sebagai environment variable EAS.
- **`EXPO_PUBLIC_*` bukan tempat rahasia.** Nilainya ditulis apa adanya ke dalam bundle dan bisa dibaca siapa pun yang membongkar APK. Karena itu yang ditaruh di sana hanya alamat dan nama environment.
- **Build production butuh server HTTPS.** Mock API saat ini hanya berjalan di laptop (HTTP). Selama belum ada server HTTPS, release candidate yang bisa diuji adalah **build preview**. Build ini sudah memakai mode rilis (debug nonaktif, binary terpasang), hanya alamat servernya yang diisi manual.
- **Build iOS (IPA)** memakai `--platform ios` dan butuh akun Apple Developer Program untuk signing.

**Identitas aplikasi (slide 08):**

| Komponen | Creativo | File:baris |
|---|---|---|
| Application ID / Bundle Identifier | `com.devjamhub.creativo`, sama di Android dan iOS | `app.json:16, 20` |
| App version | `1.0.0` (yang dilihat pengguna) | `app.json:5` |
| Build number | dikelola EAS (`appVersionSource: "remote"`), naik otomatis setiap build production (`autoIncrement`) | `eas.json:4, 37` |
| App name | Creativo | `app.json:3` |
| Icon & splash screen | logo "C" terakota yang sama dengan `src/views/brand/Logo.tsx`: ikon iOS (bundle Icon Composer `assets/creativo.icon`), adaptive icon dan themed icon Android, favicon, dan logo splash di atas `#FAF9F5` | `app.json:8, 17, 21–26, 35–42` |

Application ID tidak bisa diganti setelah aplikasi terbit di Play Store, jadi nilainya ditetapkan sekarang. Identitas aplikasi yang sedang berjalan dibaca dari `expo-application` (`src/services/appInfo.ts:22–33`) dan ditampilkan di **Pengaturan → Tentang aplikasi**: *Versi* `1.0.0 (build N)` dan *Environment* (`settings.tsx:275–276`).

**Final validation (slide 09).** Halaman **Kesiapan Rilis** (`src/app/release.tsx`) memeriksa dirinya sendiri dari data aplikasi yang sedang berjalan (`release.tsx:50–62`, aturan di `releaseChecks()`, `release.ts:141–203`):

| Pemeriksaan | Lulus kalau | Gagal kalau |
|---|---|---|
| Environment | build terpasang dengan profil preview / production | build terpasang tapi memakai konfigurasi development |
| Debug mode | `__DEV__` nonaktif | debug aktif di build terpasang |
| Alamat API | HTTPS | belum diatur, atau HTTP di production (HTTP di preview = **peringatan**) |
| Lab Developer | tersembunyi di production | masih terlihat di production |
| Application ID | ID terpasang = `app.json` | berbeda (misalnya masih ID Expo Go) |
| Versi & build number | keduanya ada | build number kosong di build terpasang |

Di Expo Go, pemeriksaan identitas dan build number hanya berstatus **info**, karena identitasnya milik Expo Go (`host.exp.exponent`). Karena itu halaman ini paling bermakna dibuka di APK preview, sesuai aturan slide: *uji binary production, bukan hanya Expo Go*.

**Checklist QA (slide 09).** Tes otomatis membuktikan aturan dan logikanya, tetapi slide menegaskan *checklist bukan pengganti pengujian*. Kolom hasil diisi tim setelah benar-benar menguji APK preview di HP:

| No | Skenario slide | Cara menguji di Creativo (APK preview) | Hasil | Bukti |
|---|---|---|---|---|
| 1 | Seluruh fitur utama dapat dijalankan | daftar → masuk → upload karya → suka → komentar → pesan → keluar | ⬜ | |
| 2 | Navigasi antarhalaman berjalan benar | 5 tab, profil orang lain, detail post, tombol Kembali | ⬜ | |
| 3 | API dan konektivitas diuji | Server untuk pengujian → login; mode pesawat → banner offline → Coba Lagi | ⬜ | |
| 4 | Permission perangkat sesuai kebutuhan | kamera dan galeri (upload), sidik jari, sensor gerak (Goyang & Temukan) | ⬜ | |
| 5 | Notifikasi diuji | Pengaturan → Aktifkan notifikasi → disukai akun lain → notifikasi ditekan | ⬜ | |
| 6 | Lokasi, kamera, sensor diuji bila digunakan | Lokasi Saya & Sensor Perangkat (preview), kamera di upload | ⬜ | |
| 7 | Kompatibilitas Android/iOS & ukuran layar | HP kecil & besar, landscape; iPhone lewat Expo Go | ⬜ | |
| 8 | Tidak ada error kritis di alur utama | tidak ada CrashScreen atau aplikasi tertutup selama skenario 1–7 | ⬜ | |

### Tes (`src/__tests__/release.test.ts`)

- **Task 01** (baris 47): `/demo/invalid` (HTML) → `invalid_json` dengan status 200; `?shape=wrong` tertangkap oleh `validated()`; data yang benar dan error sebelumnya diteruskan tanpa diubah; Feed menerima `posts` yang bukan daftar → "Format data dari server tidak sesuai"; detail teknis `CrashScreen` hanya di development.
- **Task 02** (baris 90): environment dari profil build (kosong di build rilis = production); build rilis tidak pernah memakai `localhost`; build preview tanpa alamat langsung memberi error `api_url_missing` tanpa mengirim request, lalu alamat yang diisi di Server untuk pengujian diperiksa dan dipakai; alamat dari Lab Developer berlaku di preview tetapi diabaikan di production; di production `LAB_ENABLED` = false dan alamat tidak bisa diganti; notifikasi demo membuka Notifikasi; `app.config.ts` menolak production tanpa HTTPS, cleartext hanya di luar production, izin yang dihapus per environment. Ditambah **security review** kode `src/` (baris 208): tidak ada secret/private key/token, hanya dua variabel `EXPO_PUBLIC_*` yang dibaca, tidak ada impor dari `server/`, dan setiap file yang mencetak log dibatasi `__DEV__`.
- **Task 03** (baris 239): profil `eas.json` (APK internal untuk preview, AAB + `autoIncrement` untuk production, `appVersionSource: remote`, alamat production tidak ada di repo); application ID sama di Android dan iOS; Kesiapan Rilis: build preview yang sehat lulus semua, kondisi yang tidak boleh dirilis bernilai *gagal*, dan di Expo Go identitas hanya *info*.
- `src/__tests__/lab.test.ts` ikut diperbarui: daftar Lab Developer sekarang berisi Kesiapan Rilis.

Hasil `npm test` (23 Des 2026):

```
Test Suites: 12 passed, 12 total
Tests:       210 passed, 210 total
```

**Pemeriksaan konfigurasi** (23 Des 2026, `npx expo config --type introspect` per profil, dan `npx expo export --platform android` untuk production):

| Profil | Hasil |
|---|---|
| development / preview | konfigurasi terbaca, cleartext diizinkan |
| production dengan `EXPO_PUBLIC_DATA_MODE=server` tanpa `EXPO_PUBLIC_API_URL` | ditolak: "Build production butuh EXPO_PUBLIC_API_URL …" |
| production dengan `http://…` | ditolak: "Build production wajib memakai HTTPS …" |
| production dengan `https://…` | lolos, cleartext diblokir, 7 izin di tabel Task 02 dihapus, application ID `com.devjamhub.creativo` |
| bundle production | alamat HTTPS dan environment `production` tertanam; kunci Supabase dari `.env` tidak ada |

### File

| Status | File |
|---|---|
| Ditambah | `eas.json` (profil development / preview / production), `app.config.ts` (konfigurasi per profil, tolak production tanpa HTTPS, cleartext, izin), `src/models/release.ts` (environment, alamat API, pemeriksaan rilis), `src/services/config.ts` (APP_ENV, LAB_ENABLED, alamat API), `src/services/appInfo.ts` (identitas aplikasi), `src/app/release.tsx` (Kesiapan Rilis), `src/views/ui/CrashScreen.tsx`, `src/views/lab/TestServerCard.tsx`, `src/__tests__/release.test.ts`, `Weekly Task/week14.html` (slide) |
| Diubah | `app.json` (application ID), `package.json` + `package-lock.json` (`expo-application`, `expo-build-properties`), `src/services/api.ts` (alamat dari `config.ts`, tanpa `localhost` di build rilis), `src/services/http.ts` (`validated`, `arrayAt`), `src/services/posts.service.ts` (daftar diperiksa), `src/services/storage.ts` (kunci `apiUrlOverride`), `src/views/ui/ErrorState.tsx` (*Data tidak valid*), `src/app/_layout.tsx` (`ErrorBoundary`, Lab hanya di luar production, layar `release`), `src/app/settings.tsx` (Lab disembunyikan di production, versi + environment), `src/app/(auth)/welcome.tsx` (Server untuk pengujian di preview), `src/app/lab.tsx`, `src/app/api-lab.tsx` (skenario HTML dan format salah), `src/models/lab.ts`, `src/models/push.ts` + `src/controllers/PushProvider.tsx` (tujuan notifikasi di production), `server/app.js` (`GET /demo/invalid`), `server/index.js` + `server/testing.js` (jawaban non-JSON), `src/__tests__/lab.test.ts`, `README.md` |

### Checklist Sprint 12 (Definition of Done, slide 10)

✅ UI final konsisten dan responsif · ✅ Error handling diuji (4 skenario, tes otomatis + demo) · ✅ Production config dan security ditinjau · ✅ Application ID dan versioning benar · ⬜ Final validation di HP (tabel QA diisi tim) · ⬜ Production build berhasil dibuat (`eas build`, dijalankan tim; production butuh server HTTPS, sementara itu release candidate = APK preview) · ⬜ Build diinstal dan dijalankan · ⬜ Demo dan bukti pengujian tersedia · ⬜ Commit · ⬜ Push

### Cara mendemokan

**Persiapan (sehari sebelumnya):** jalankan `npx eas-cli@latest build --platform android --profile preview`, lalu pasang APK di HP Android lewat link/QR dari EAS. Antrean build EAS bisa lama, jadi jangan menunggu sampai hari demo. **Saat demo:** `npm run server` di laptop (catat alamat Wi-Fi yang tercetak, misalnya `http://192.168.1.5:4000`), HP dan laptop satu Wi-Fi. Buka di VS Code: `eas.json`, `app.config.ts`, `src/models/release.ts`, `src/views/ui/CrashScreen.tsx`.

| No | Langkah (agenda slide 10) | Yang ditunjukkan |
|---|---|---|
| 1 | **Run production app**: buka **Creativo** dari ikon di HP (bukan Expo Go) | ikon, splash, nama aplikasi: binary hasil build |
| 2 | Welcome → **Server untuk pengujian** → isi alamat laptop → **Pakai alamat ini** | *Server saat ini* berubah, sumber "diisi di Lab Developer" |
| 3 | Masuk `rina@creativo.id` / `Creativo123`. **Show navigation & UI**: Beranda, Feed, Profil, putar ke landscape | tampilan konsisten dan adaptif |
| 4 | **Pengaturan → Tentang aplikasi** | *Versi* `1.0.0 (build N)`, *Environment* Preview (uji rilis) |
| 5 | **Pengaturan → Lab Developer → Kesiapan Rilis** | identitas (application ID terpasang = app.json), pemeriksaan otomatis: debug nonaktif ✓, application ID ✓, build number ✓, API ⚠ (HTTP hanya untuk server lokal; production wajib HTTPS) |
| 6 | **Demonstrate error handling**: **Simulasikan crash** → **Coba lagi** | `CrashScreen` dengan pesan aman, **tanpa** detail teknis (di Expo Go detailnya tampil, karena development) |
| 7 | **Buka Uji Kondisi API** → **HTML, bukan JSON** dan **Format salah** → **Coba Lagi**; lalu **Timeout** dan **500** | *Data tidak valid*, *Waktu habis*, *Terjadi kesalahan pada server*, masing-masing dengan Coba Lagi |
| 8 | **Show release configuration**: `eas.json`, `app.config.ts`. Di terminal: `EXPO_PUBLIC_APP_ENV=production npx expo config --type public` | build production ditolak karena belum ada alamat HTTPS; tabel izin dan security review di dokumen ini |
| 9 | **Show validation result**: tabel QA yang sudah diisi, dan `npm test` | 210 tes lolos, termasuk security review kode |
| 10 | **Present build artifact**: halaman build di expo.dev | APK (preview) siap dipasang; AAB production setelah server HTTPS tersedia |

**Jawaban pertanyaan demo**

1. **Apa itu production readiness?** Kondisi ketika aplikasi sudah melewati pemeriksaan kualitas, stabilitas, kompatibilitas, keamanan, dan bisa dipasang sebagai build rilis. Fitur yang berjalan baru satu dari enam aspeknya.
2. **Apa beda functional app dan production-ready app?** Functional app fiturnya sudah jalan, tetapi mungkin masih memakai konfigurasi debug dan hanya dicoba di Expo Go. Production-ready app sudah divalidasi, konfigurasinya ditinjau, dan dibuat sebagai binary yang dipasang serta diuji di HP. Di Creativo bedanya terlihat di Kesiapan Rilis: di Expo Go hampir semuanya *info*, di APK preview semuanya bisa *lulus*.
3. **Bagaimana Creativo menangani error?** Empat skenario slide: timeout dan offline (Week 6), API failure 4xx/5xx (Week 6), invalid response (`validated()`, Week 14), dan unexpected state (`ErrorBoundary` + `CrashScreen`, Week 14). Semuanya mengikuti alur *detect → classify → inform → recover*: pesan yang jelas dan tombol Coba Lagi, tanpa detail internal.
4. **Kenapa detail error tidak ditampilkan ke pengguna?** Stack trace dan pesan teknis membuka informasi internal aplikasi dan tidak membantu pengguna. Detailnya hanya tampil di development (`errorDetails()` mengembalikan `null` di build rilis).
5. **Kenapa konfigurasi development dan production dipisah, dan bagaimana caranya?** Development butuh debug, log, dan server lokal. Production butuh server HTTPS, debug nonaktif, dan tanpa halaman demo. Di Creativo, profil `eas.json` mengisi `EXPO_PUBLIC_APP_ENV`. Nilai itu dibaca `app.config.ts` saat build dan `services/config.ts` saat aplikasi berjalan.
6. **Kenapa secret tidak boleh disimpan di `EXPO_PUBLIC_*` atau di kode aplikasi?** Nilai `EXPO_PUBLIC_*` disalin apa adanya ke bundle, dan bundle bisa dibongkar dari APK. Secret seperti `JWT_SECRET` hanya ada di server. Tes memastikan aplikasi hanya membaca dua variabel publik (alamat API dan environment).
7. **Permission apa yang dipakai dan kenapa ada yang dihapus?** Hanya yang dibutuhkan fitur: internet, kamera dan galeri (upload), biometrik, getar, notifikasi, sensor gerak. Mikrofon, akses penyimpanan, dan *display over other apps* ikut terbawa library walaupun tidak dipakai, jadi dihapus. Lokasi dihapus di production karena hanya dipakai halaman demo.
8. **Apa beda APK, AAB, dan IPA?** APK dipasang langsung, cocok untuk pengujian internal (profil `preview`). AAB adalah format distribusi Google Play (profil `production`). IPA adalah binary iOS, butuh signing dari akun Apple Developer.
9. **Apa itu application ID, version, dan build number?** Application ID (`com.devjamhub.creativo`) adalah identitas unik aplikasi di HP dan di toko aplikasi, dan tidak boleh berubah antar-update. Version (`1.0.0`) yang dilihat pengguna. Build number membedakan setiap binary, di Creativo dinaikkan otomatis oleh EAS.
10. **Kenapa build yang berhasil belum berarti siap rilis?** Build hanya membuktikan kode bisa dikemas. Masih harus dipasang, dijalankan di perangkat nyata, dan diuji alur utamanya, lengkap dengan bukti. Itu sebabnya ada tabel QA dan halaman Kesiapan Rilis di build terpasang.

---

## Ringkasan: modul → fitur Creativo

| Week | Materi | Di Creativo | Tes |
|---|---|---|---|
| 1 | Kickoff, product canvas, GitHub | Product canvas, repo, template PR/issue, CI | CI |
| 2 | UI, responsif, aksesibilitas | Beranda, tab, landscape, ukuran teks, label/role/hint | — |
| 3 | Auth, secure storage, security test | Daftar → Masuk → Beranda, biometrik, SecureStore vs AsyncStorage | `security.test.ts` |
| 4 | Fetch API, JSON, loading, error | Lowongan dari Himalayas API | `api.test.ts` |
| 5 | Token, JWT, Bearer, protected API, session | Creativo Mock API, interceptor `api()`, logout mencabut token | `token.test.ts` |
| 6 | Status code, timeout, offline, retry | `ErrorState` per jenis error, `useRequest`, `OfflineBanner`, Uji Kondisi API | `reliable.test.ts` |
| 7 | Device sensor, Sensor API, permission, accelerometer | Sensor Perangkat (X/Y/Z, grafik, deteksi goyangan + getar), Goyang & Temukan di Beranda | `sensor.test.ts` |
| 9 | Multi-threading, event loop, async/await, Promise.all/allSettled | Daftar Tugas (GET/POST/PATCH/DELETE `/todos`, loading, error, refresh), demo serial vs paralel dan JS vs UI thread | `async.test.ts` |
| 10 | GPS & location provider, location permission, Maps SDK, reverse geocoding, geofencing, battery optimization | Lokasi Saya (latitude/longitude/akurasi, peta + marker, alamat, geofence Kampus UMM dengan banner + getar, mode hemat baterai) | `location.test.ts` |
| 11 | Push notification, notification provider (Expo), push token, payload, permission, notification states, deep linking | Notifikasi Push (izin → token → `POST /devices`, kirim uji dari server), push otomatis untuk like/komentar/follow/pesan, notifikasi ditekan membuka halaman tujuan | `push.test.ts` |
| 12 | State management (local/global/server), Context API, persistence & hydration, app lifecycle (AppState) | Profil satu sumber di Beranda/Profil/Pengaturan, preferensi dipulihkan setelah restart, satu listener AppState (polling dijeda di background), halaman State & Lifecycle | `state.test.ts` |
| 13 | Performance monitoring (FPS, CPU, RAM, profiler), rendering optimization (React.memo, useMemo, useCallback), memory management & memory leak, resource cleanup | Halaman Performa & Memori (FPS JS, JS heap, hitungan render, sebelum → sesudah), Feed dengan `React.memo` + `useCallback` + FlatList hemat (1 kartu render per like), cleanup timer Toast dan demo JS thread, demo kebocoran timer/listener | `performance.test.ts` |
| 14 | Production readiness, error handling (timeout, API failure, invalid response, unexpected state), environment development/production, security review rilis, EAS Build (APK/AAB), application ID & versioning, final QA | Halaman Kesiapan Rilis (identitas + pemeriksaan otomatis), `ErrorBoundary` + `CrashScreen`, data dari server diperiksa sebelum dipakai (*Data tidak valid*), environment development/preview/production dari `eas.json`, alamat API per environment (production wajib HTTPS, tanpa `localhost`), Lab Developer tidak ada di production, izin Android yang tidak dipakai dihapus, application ID `com.devjamhub.creativo` + build number otomatis | `release.test.ts` |

---

## Panduan demo & presentasi

Langkah demo lengkap ada di bagian **Cara mendemokan** / **Demo** setiap week di atas. Semua halaman demo materi dibuka dari **Pengaturan → Lab Developer**.

**Persiapan sebelum kelas**

1. `git pull`, `npm install`, tambahkan `EXPO_PUBLIC_DATA_MODE=server` ke `.env`, lalu `npm run server:reset` (data kembali ke akun demo).
2. Terminal 1: `npm run server`. Catat alamat Wi-Fi yang tercetak, misalnya `http://192.168.1.5:4000`.
3. Terminal 2: `npx expo start -c`, scan QR dengan Expo Go. HP dan laptop harus satu Wi-Fi (atau laptop memakai hotspot HP).
4. Buka `http://IP-laptop:4000` di browser HP: harus muncul JSON "Creativo Mock API".
5. Daftarkan sidik jari di HP Android. Jalankan `npm test` sekali (252 passed).
6. Buka di VS Code: `src/app/(tabs)/home.tsx`, `src/app/(auth)/login.tsx`, `src/services/storage.ts`, `server/data/users.json`, `src/services/http.ts`, `src/services/api.ts`, `server/core.js`.

**Urutan presentasi (±10 menit)**

| Menit | Bagian | Yang ditunjukkan |
|---|---|---|
| 0–1 | Week 1 | Masalah → pengguna → solusi: Creativo |
| 1–3 | Week 2 | Beranda (header, judul, gambar, tombol, konten), putar ke landscape, Pengaturan → Ukuran teks Besar |
| 3–5 | Week 3 | Daftar dengan form kosong (validasi) → daftar akun baru → `users.json` (hash) → login salah → login `rinakartika` / `Creativo123` → aktifkan Sidik Jari → Keamanan & Sesi → Keluar → masuk dengan Sidik Jari |
| 5–6 | Week 4 | Lowongan → tab **Remote global**: loading → data, ganti bidang, tarik untuk muat ulang |
| 6–8 | Week 5 | Log token di terminal server, Lab Developer → Uji Kondisi API: Dengan token (200) vs Tanpa token (401), `api.ts` baris 64–65, Keluar → token dicabut |
| 8–10 | Week 6 | Lab Developer → Uji Kondisi API: 404, 500, data kosong, timeout → Coba Lagi; mode pesawat → banner offline → matikan → Coba Lagi |
| 10+ | Tanya jawab | Jawaban di bagian "Pertanyaan demo" tiap week |

**Kalau ada masalah saat demo**

| Masalah | Solusi |
|---|---|
| "Server tidak dapat dihubungi" | Pastikan `npm run server` berjalan dan HP satu Wi-Fi; Wi-Fi kampus sering memblokir antarperangkat, pakai hotspot HP |
| Memakai `--tunnel` / alamat lain | Isi `EXPO_PUBLIC_API_URL=http://IP:4000` di `.env`, lalu `npx expo start -c` |
| Expo Go: "Project is incompatible with this version of Expo Go" | Proyek memakai Expo SDK 58: update Expo Go dari App Store / Play Store, lalu `npm install` dan `npx expo start -c` |
| Face ID tidak muncul di iPhone | Batasan Expo Go; demo biometrik di Android atau pakai development build |
| Data berantakan setelah latihan | Mode server: `npm run server:reset`. Mode offline: Pengaturan → **Pulihkan data demo** |
| Akun baru tidak muncul di `users.json`, atau log token tidak ada di terminal server | Aplikasi sedang memakai mode offline. Tambahkan `EXPO_PUBLIC_DATA_MODE=server` ke `.env`, lalu `npx expo start -c` |
| Sesi habis (60 menit) | Itu fitur: tunjukkan pesan "Sesi kamu telah berakhir", lalu masuk dengan sidik jari |
| APK preview: "Alamat server belum diatur untuk build ini" | Build rilis tidak menebak alamat server. Isi **Server untuk pengujian** di halaman Welcome (atau Lab Developer) dengan alamat yang tercetak saat `npm run server` |
| APK preview: "Server tidak dapat dihubungi" | Pastikan alamatnya lengkap (`http://IP:4000`), server berjalan, dan HP satu Wi-Fi dengan laptop. Alamat berubah setiap ganti Wi-Fi |
