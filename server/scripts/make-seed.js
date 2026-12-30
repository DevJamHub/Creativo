'use strict';
// Builds server/seed/users.json and server/seed/db.json: the demo accounts (1 admin, 10 members) and
// their content (karya, likes, comments, follows, messages, notifications, todos, jobs).
//   npm run seed            regenerate the seed files
//   npm run server:reset    copy them into server/data/ (the files the running API uses)
// The app loads the same files on its first start (src/data/seed.ts, offline-first), so the APK, the web
// preview and the server all show the same data. Photos are files in assets/demo/, never web addresses.
// Every demo account uses the password below. users.json only gets its scrypt hash.

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const { hashPassword } = require('../lib/password');

const DEMO_PASSWORD = 'Creativo123';
const NOW = Date.parse('2026-10-21T02:00:00Z'); // 09:00 WIB

/** A stable UUID from a name, so ids stay the same each time the seed is rebuilt */
function stableId(name) {
  const h = crypto.createHash('sha1').update(`creativo:${name}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

const hoursAgo = (h) => new Date(NOW - h * 3_600_000).toISOString();
// Files in assets/demo/, listed in src/data/demoPhotos.ts
const avatar = (key) => `demo/avatar-${key}.webp`;
const photo = (slug) => `demo/${slug}.webp`;

// ---------------------------------------------------------------------------
// Accounts
// ---------------------------------------------------------------------------

const people = [
  {
    key: 'rina',
    full_name: 'Rina Kartika',
    profession: 'uiux',
    experience_level: 'senior',
    specializations: ['Mobile UI', 'Design System', 'Riset UX'],
    headline: 'Product designer yang merancang aplikasi mobile yang ramah pengguna',
    open_to_work: true,
  },
  {
    key: 'bagas',
    full_name: 'Bagas Pratama',
    profession: 'informatics',
    experience_level: 'mid',
    specializations: ['Aplikasi Mobile', 'Backend & APIs'],
    headline: 'Mobile developer React Native & Node.js',
    open_to_work: true,
  },
  {
    key: 'dewi',
    full_name: 'Dewi Lestari',
    profession: 'photographer',
    experience_level: 'senior',
    specializations: ['Potret', 'Pernikahan'],
    headline: 'Fotografer potret dan pernikahan di Yogyakarta',
    open_to_work: false,
  },
  {
    key: 'andi',
    full_name: 'Andi Saputra',
    profession: 'architect',
    experience_level: 'lead',
    specializations: ['Hunian', 'Desain Berkelanjutan', 'Visualisasi 3D'],
    headline: 'Arsitek rumah tropis yang hemat energi',
    open_to_work: false,
  },
  {
    key: 'maya',
    full_name: 'Maya Anggraini',
    profession: 'graphic',
    experience_level: 'mid',
    specializations: ['Branding', 'Ilustrasi', 'Tipografi'],
    headline: 'Desainer brand untuk UMKM lokal',
    open_to_work: true,
  },
  {
    key: 'fajar',
    full_name: 'Fajar Nugroho',
    profession: 'data',
    experience_level: 'mid',
    specializations: ['Machine Learning', 'Visualisasi Data'],
    headline: 'Data scientist yang mengubah data jadi keputusan',
    open_to_work: true,
  },
  {
    key: 'nadia',
    full_name: 'Nadia Putri',
    profession: 'creator',
    experience_level: 'junior',
    specializations: ['Video Pendek', 'Video Editing'],
    headline: 'Kreator video pendek tentang kuliner Nusantara',
    open_to_work: false,
  },
  {
    key: 'reza',
    full_name: 'Reza Mahendra',
    profession: 'marketer',
    experience_level: 'senior',
    specializations: ['Media Sosial', 'Iklan Performa', 'Copywriting'],
    headline: 'Growth marketer untuk brand lokal',
    open_to_work: false,
  },
  {
    key: 'intan',
    full_name: 'Intan Permata',
    profession: 'informatics',
    experience_level: 'student',
    specializations: ['Pengembangan Web', 'UI Engineering'],
    headline: 'Mahasiswa Informatika, belajar web dan mobile',
    open_to_work: true,
  },
  {
    key: 'yoga',
    full_name: 'Yoga Firmansyah',
    profession: 'creator',
    experience_level: 'mid',
    specializations: ['Motion Graphics', 'Cinematography'],
    headline: 'Motion designer dan videografer',
    open_to_work: true,
  },
];

/** Moderates Creativo (Panel Admin). Not a professional, so it is not in the list of members. */
const admin = {
  key: 'admin',
  full_name: 'Admin Creativo',
  username: 'admin',
  role: 'admin',
  profession: 'other',
  experience_level: 'senior',
  specializations: ['Moderasi Konten'],
  headline: 'Menjaga Creativo tetap aman dan nyaman untuk semua',
  open_to_work: false,
};
const accounts = [...people, admin];

const id = Object.fromEntries(accounts.map((p) => [p.key, stableId(`user:${p.key}`)]));

const users = accounts.map((p, i) => ({
  id: id[p.key],
  username: p.username ?? p.full_name.toLowerCase().replace(/[^a-z]/g, ''),
  email: `${p.key}@creativo.id`,
  full_name: p.full_name,
  password_hash: hashPassword(DEMO_PASSWORD),
  avatar_url: avatar(p.key),
  profession: p.profession,
  specializations: p.specializations,
  experience_level: p.experience_level,
  headline: p.headline,
  open_to_work: p.open_to_work,
  onboarded_at: hoursAgo(24 * 40 - i * 30),
  created_at: hoursAgo(24 * 40 - i * 30 + 1),
  role: p.role ?? 'user',
  tokens_valid_after: 0,
  biometric_tokens: [],
}));

// ---------------------------------------------------------------------------
// Posts (karya = portfolio work, post = everyday update)
// ---------------------------------------------------------------------------

const postSpecs = [
  ['rina', 'karya', 2, 'Redesign aplikasi ojek kampus: alur pemesanan jadi 3 langkah. Riset dengan 12 mahasiswa, prototipe di Figma.'],
  ['rina', 'karya', 1, 'Design system "Batik UI": 48 komponen, token warna, dan mode gelap. Siap dipakai tim developer.'],
  ['rina', 'post', 1, 'Hari ini mengisi workshop UX di kampus. Terima kasih untuk semua yang datang!'],
  ['bagas', 'karya', 2, 'Aplikasi presensi berbasis lokasi dengan React Native + Node.js. Sudah dipakai 300 mahasiswa.'],
  ['bagas', 'karya', 1, 'REST API toko online UMKM: login dengan JWT, unggah foto produk, dan laporan penjualan.'],
  ['bagas', 'post', 1, 'Lagi belajar Expo Router. Navigasi berbasis file ternyata rapi banget.'],
  ['dewi', 'karya', 3, 'Seri potret "Pasar Pagi" di Yogyakarta. Cahaya jam enam pagi selalu jujur.'],
  ['dewi', 'karya', 1, 'Prewedding di Pantai Parangtritis saat golden hour.'],
  ['andi', 'karya', 2, 'Rumah tropis dua lantai di Bandung: ventilasi silang, atap lebar, dan panel surya.'],
  ['andi', 'karya', 1, 'Render interior kafe minimalis dengan material kayu daur ulang.'],
  ['andi', 'post', 1, 'Survei lahan untuk proyek perumahan berkelanjutan minggu ini.'],
  ['maya', 'karya', 2, 'Branding Kopi Senja: logo, kemasan, dan menu. Warna terinspirasi langit sore.'],
  ['maya', 'karya', 1, 'Ilustrasi poster festival budaya Nusantara.'],
  ['fajar', 'karya', 1, 'Dasbor penjualan real-time untuk 40 cabang ritel. Laporan harian jadi 5 menit.'],
  ['fajar', 'karya', 2, 'Model prediksi curah hujan untuk petani, akurasi 87% pada data uji.'],
  ['nadia', 'karya', 1, 'Video 60 detik: resep rendang ala anak kos.'],
  ['nadia', 'post', 2, 'Di balik layar syuting konten kuliner minggu ini.'],
  ['reza', 'karya', 1, 'Kampanye media sosial untuk brand batik lokal: engagement naik 3x dalam sebulan.'],
  ['reza', 'post', 1, 'Tips copywriting: tulis untuk satu orang, bukan untuk semua orang.'],
  ['intan', 'karya', 1, 'Website portofolio pertama saya, dibangun dengan React dan Tailwind.'],
  ['intan', 'post', 1, 'Baru selesai UTS Pemrograman Mobile. Berikutnya: bikin aplikasi dengan Expo!'],
  ['yoga', 'karya', 1, 'Motion graphic pembuka untuk channel YouTube teknologi.'],
  // Rina is the demo member in the README, so her own profile has a full grid
  ['rina', 'karya', 2, 'Aplikasi kasir untuk warung: transaksi bisa dipakai satu tangan. Diuji ke 8 pemilik warung di Malang.'],
  ['rina', 'karya', 1, 'Ikon set "Nusantara": 16 ikon garis untuk aplikasi wisata lokal.'],
  ['rina', 'karya', 1, 'Studi kasus onboarding: pengguna baru selesai mendaftar dalam 40 detik, turun dari 2 menit.'],
  // The newest karya is the banner picture on Beranda, so it is one without text
  ['yoga', 'karya', 2, 'Video sinematik "Kota Tua di Pagi Hari".'],
];

const posts = postSpecs.map(([key, kind, images, caption], i) => {
  const at = hoursAgo(24 * 28 - i * 26);
  return {
    id: stableId(`post:${i}`),
    author_id: id[key],
    image_paths: Array.from({ length: images }, (_, n) => photo(`${key}-${i}-${n}`)),
    caption,
    kind,
    created_at: at,
    updated_at: at,
  };
});

// ---------------------------------------------------------------------------
// Follows: a pair that follows each other is a koneksi
// ---------------------------------------------------------------------------

const mutual = [
  ['rina', 'bagas'],
  ['rina', 'maya'],
  ['rina', 'andi'],
  ['bagas', 'intan'],
  ['bagas', 'fajar'],
  ['dewi', 'yoga'],
  ['reza', 'maya'],
  ['nadia', 'yoga'],
  ['nadia', 'reza'],
];
const oneWay = [
  ['intan', 'rina'],
  ['fajar', 'rina'],
  ['yoga', 'rina'],
  ['nadia', 'dewi'],
  ['maya', 'dewi'],
  ['andi', 'dewi'],
  ['reza', 'bagas'],
  ['intan', 'fajar'],
  ['yoga', 'maya'],
  ['dewi', 'andi'],
];
const follows = [];
let followHour = 24 * 30;
for (const [a, b] of mutual) {
  follows.push({ follower_id: id[a], following_id: id[b], created_at: hoursAgo((followHour -= 9)) });
  follows.push({ follower_id: id[b], following_id: id[a], created_at: hoursAgo((followHour -= 9)) });
}
for (const [a, b] of oneWay) follows.push({ follower_id: id[a], following_id: id[b], created_at: hoursAgo((followHour -= 9)) });

// ---------------------------------------------------------------------------
// Likes: picked by a fixed pseudo-random sequence, so the seed is the same every time
// ---------------------------------------------------------------------------

let state = 7;
const random = () => {
  state = (state * 1103515245 + 12345) % 2147483648;
  return state / 2147483648;
};

const post_likes = [];
for (const post of posts) {
  for (const user of users) {
    if (user.role === 'admin' || user.id === post.author_id || random() > 0.45) continue;
    const after = Date.parse(post.created_at);
    post_likes.push({ post_id: post.id, user_id: user.id, created_at: new Date(Math.min(NOW, after + 3_600_000 * (1 + random() * 40))).toISOString() });
  }
}

// ---------------------------------------------------------------------------
// Comments (with replies) and their likes
// ---------------------------------------------------------------------------

const commentSpecs = [
  // [post index, author, text, reply to comment index?]
  [0, 'bagas', 'Alurnya jauh lebih cepat! Boleh minta file Figma-nya untuk referensi?'],
  [0, 'rina', 'Boleh, nanti aku kirim lewat pesan ya.', 0],
  [0, 'intan', 'Keren banget risetnya, Kak.'],
  [3, 'rina', 'UI presensinya bersih. Pakai geofencing atau GPS biasa?'],
  [3, 'bagas', 'GPS + radius 50 meter dari titik kelas.', 3],
  [6, 'yoga', 'Warna dan cahayanya juara.'],
  [8, 'rina', 'Atap lebarnya bikin rumah adem. Suka!'],
  [11, 'reza', 'Branding-nya kuat, cocok untuk kampanye musim hujan.'],
  [11, 'maya', 'Terima kasih! Yuk kolaborasi.', 7],
  [14, 'bagas', 'Datanya dari mana, Mas?'],
  [14, 'fajar', 'Data curah hujan terbuka, dibersihkan dulu dengan pandas.', 9],
  [17, 'maya', 'Hasilnya mantap. Boleh tahu strategi kontennya?'],
  [19, 'bagas', 'Mantap untuk portofolio pertama. Lanjutkan!'],
  [19, 'intan', 'Terima kasih, Kak Bagas!', 12],
  [25, 'dewi', 'Komposisinya rapi sekali.'],
  [22, 'bagas', 'Tombolnya besar dan jelas. Pas untuk warung yang ramai.'],
  [22, 'fajar', 'Laporan hariannya bisa diekspor ke spreadsheet?'],
  [22, 'rina', 'Bisa, Mas. Format CSV dulu, Excel menyusul.', 16],
  [23, 'maya', 'Garisnya konsisten banget. Suka yang candi!'],
  [24, 'intan', 'Kak, langkah apa yang paling berpengaruh?'],
  [24, 'rina', 'Menunda isian yang tidak wajib. Profil bisa dilengkapi nanti.', 19],
];

const comments = commentSpecs.map(([postIndex, key, body, replyTo], i) => {
  const post = posts[postIndex];
  return {
    id: stableId(`comment:${i}`),
    post_id: post.id,
    author_id: id[key],
    parent_id: replyTo === undefined ? null : stableId(`comment:${replyTo}`),
    body,
    // Never later than NOW, and a reply always comes after the comment it answers
    created_at: new Date(Math.min(Date.parse(post.created_at) + 3_600_000 * (2 + i), NOW - 1_200_000 * (commentSpecs.length - i))).toISOString(),
  };
});

const comment_likes = [
  [0, 'rina'],
  [3, 'bagas'],
  [5, 'dewi'],
  [7, 'maya'],
  [12, 'intan'],
].map(([index, key]) => ({
  comment_id: comments[index].id,
  user_id: id[key],
  created_at: new Date(Date.parse(comments[index].created_at) + 1_800_000).toISOString(),
}));

// ---------------------------------------------------------------------------
// Direct messages
// ---------------------------------------------------------------------------

const messageSpecs = [
  // Rina's inbox: six conversations, some still unread
  ['maya', 'rina', 'Rina, ilustrasi onboarding-nya sudah aku kirim ke email ya.', 52],
  ['rina', 'maya', 'Sudah aku terima, bagus sekali! Aku pasang hari ini.', 51],
  ['andi', 'rina', 'Halo, aku butuh desain aplikasi untuk katalog rumah. Bisa ngobrol?', 44],
  ['rina', 'andi', 'Bisa, Mas Andi. Kirim gambaran kebutuhannya dulu ya.', 43],
  ['andi', 'rina', 'Siap, nanti malam aku kirim dokumennya.', 42],
  ['fajar', 'rina', 'Aku punya data perilaku pengguna aplikasi ojek. Mau dipakai untuk riset?', 25],
  ['rina', 'fajar', 'Mau banget! Datanya sudah dianonimkan, kan?', 24],
  ['fajar', 'rina', 'Sudah. Aku siapkan ringkasannya juga.', 23],
  ['bagas', 'rina', 'Halo Rina, aku lihat redesign ojek kampusmu. Keren!', 30],
  ['rina', 'bagas', 'Makasih Bagas! Kamu yang bikin aplikasi presensi itu kan?', 29],
  ['bagas', 'rina', 'Iya. Mau kolaborasi untuk versi berikutnya? Aku butuh desainer.', 28],
  ['rina', 'bagas', 'Boleh banget. Kita atur jadwal minggu depan ya.', 27],
  ['reza', 'maya', 'Maya, ada brand kopi yang butuh refresh logo. Tertarik?', 20],
  ['maya', 'reza', 'Tertarik! Kirim brief-nya ya.', 19],
  ['intan', 'bagas', 'Kak Bagas, boleh minta saran belajar React Native dari mana dulu?', 6],
  ['intan', 'bagas', 'Aku baru selesai belajar dasar JavaScript.', 5],
  ['intan', 'rina', 'Kak Rina, boleh minta masukan untuk portofolio pertamaku?', 4],
  ['yoga', 'rina', 'Rina, video demo aplikasi kasirnya mau dibuat minggu ini?', 2],
  ['dewi', 'yoga', 'Yoga, minggu depan ada sesi prewedding. Mau bantu video?', 3],
].sort((a, b) => b[3] - a[3]);

const messages = messageSpecs.map(([from, to, body, h], i) => ({
  id: stableId(`message:${i}`),
  seq: i + 1,
  sender_id: id[from],
  recipient_id: id[to],
  body,
  created_at: hoursAgo(h),
  // Older messages were read; the latest few are still waiting
  read_at: h > 4 && !(from === 'intan') ? hoursAgo(h - 1) : null,
}));

// ---------------------------------------------------------------------------
// Notifications: what the API creates for each like, comment, reply and follow
// ---------------------------------------------------------------------------

const notifications = [];
const notify = (type, recipient, actor, created_at, post_id = null, comment_id = null) => {
  if (recipient === actor) return;
  notifications.push({
    id: stableId(`notification:${notifications.length}`),
    recipient_id: recipient,
    actor_id: actor,
    type,
    post_id,
    comment_id,
    created_at,
    // Anything older than two days has been seen
    read_at: NOW - Date.parse(created_at) > 48 * 3_600_000 ? created_at : null,
  });
};

const postById = new Map(posts.map((p) => [p.id, p]));
const commentById = new Map(comments.map((c) => [c.id, c]));
for (const l of post_likes) notify('like_post', postById.get(l.post_id).author_id, l.user_id, l.created_at, l.post_id);
for (const c of comments) {
  const post = postById.get(c.post_id);
  const parent = c.parent_id ? commentById.get(c.parent_id) : null;
  if (parent) notify('reply', parent.author_id, c.author_id, c.created_at, post.id, c.id);
  if (!parent || parent.author_id !== post.author_id) notify('comment', post.author_id, c.author_id, c.created_at, post.id, c.id);
}
for (const l of comment_likes) {
  const c = commentById.get(l.comment_id);
  notify('like_comment', c.author_id, l.user_id, l.created_at, c.post_id, c.id);
}
for (const f of follows) notify('follow', f.following_id, f.follower_id, f.created_at);
notifications.sort((a, b) => b.created_at.localeCompare(a.created_at));

// ---------------------------------------------------------------------------
// Todos: each account's task list (Week 9 · Todo List Async)
// ---------------------------------------------------------------------------

const todoSpecs = {
  rina: [
    ['Riset pengguna aplikasi kasir', true],
    ['Uji prototipe ke 8 pemilik warung', true],
    ['Unggah studi kasus onboarding', true],
    ['Rapikan design system Creativo', false],
    ['Balas masukan portofolio Intan', false],
    ['Siapkan materi workshop UX', false],
  ],
  bagas: [
    ['Perbaiki bug login biometrik', true],
    ['Pindahkan proyek ke Expo Router', true],
    ['Tulis dokumentasi REST API', false],
    ['Review pull request tim', false],
    ['Tambah tes untuk fitur presensi', false],
  ],
  dewi: [
    ['Kirim invoice sesi foto produk', true],
    ['Bersihkan sensor kamera', true],
    ['Edit foto prewedding Sari & Bima', false],
    ['Unggah 3 foto terbaik minggu ini', false],
    ['Survei lokasi foto keluarga', false],
  ],
  andi: [
    ['Render 3D fasad rumah tropis', true],
    ['Kirim RAB ke klien Bandung', true],
    ['Revisi denah lantai dua', false],
    ['Survei lokasi proyek Bandung', false],
    ['Pilih material lantai kafe', false],
  ],
  maya: [
    ['Finalisasi logo kedai kopi', true],
    ['Kirim file cetak kemasan', true],
    ['Desain feed Instagram klien', false],
    ['Cetak mockup kemasan', false],
    ['Sketsa poster festival budaya', false],
  ],
  fajar: [
    ['Bersihkan dataset penjualan', true],
    ['Latih ulang model curah hujan', true],
    ['Buat dashboard churn pelanggan', false],
    ['Presentasi hasil analisis', false],
    ['Tulis artikel tentang data terbuka', false],
  ],
  nadia: [
    ['Upload vlog behind the scene', true],
    ['Belanja bahan resep soto', true],
    ['Tulis naskah video tutorial', false],
    ['Rekam voice over', false],
    ['Balas komentar penonton', false],
  ],
  reza: [
    ['Analisis performa iklan bulan lalu', true],
    ['Laporan kampanye batik', true],
    ['Susun kalender konten bulan depan', false],
    ['Brief kampanye akhir tahun', false],
    ['Uji dua versi judul iklan', false],
  ],
  intan: [
    ['Belajar navigasi React Native', true],
    ['Perbaiki halaman portofolio', true],
    ['Kerjakan Todo List Async', false],
    ['Push tugas ke GitHub', false],
    ['Latihan soal algoritma', false],
  ],
  yoga: [
    ['Backup footage ke hard disk', true],
    ['Pilih musik untuk video Kota Tua', true],
    ['Color grading video prewedding', false],
    ['Diskusi konsep video dengan Dewi', false],
    ['Render intro channel teknologi', false],
  ],
  admin: [
    ['Tinjau karya yang diunggah minggu ini', true],
    ['Perbarui panduan komunitas', true],
    ['Periksa lowongan baru', false],
    ['Rekap jumlah anggota bulanan', false],
    ['Siapkan pengumuman fitur lowongan', false],
  ],
};

// The first task is the oldest; each one was written a day after the previous
const todos = Object.entries(todoSpecs).flatMap(([key, specs]) =>
  specs.map(([title, completed], i) => {
    const created = hoursAgo(24 * 6 - i * 24);
    return { id: stableId(`todo:${key}:${i}`), user_id: id[key], title, completed, created_at: created, updated_at: created };
  }),
);

// ---------------------------------------------------------------------------
// Jobs: openings posted by the demo accounts (Pasang lowongan). Applying happens in direct messages.
// Rina (the account in the README) has one open and one closed job, so "Lowongan saya" shows both.
// ---------------------------------------------------------------------------

const jobSpecs = [
  {
    poster: 'maya',
    hours: 8,
    title: 'Desainer Grafis Junior',
    company: 'Studio Anggraini',
    profession: 'graphic',
    employment_type: 'full_time',
    work_mode: 'onsite',
    location: 'Malang',
    salary: [4_500_000, 6_000_000, 'month'],
    description:
      'Bergabung dengan studio kecil kami untuk mengerjakan identitas visual, kemasan, dan konten media sosial klien UMKM. Menguasai Figma atau Adobe Illustrator. Fresh graduate dipersilakan, asal punya portofolio.',
  },
  {
    poster: 'rina',
    hours: 16,
    title: 'UX Researcher Freelance',
    company: null,
    profession: 'uiux',
    employment_type: 'freelance',
    work_mode: 'hybrid',
    location: 'Malang',
    salary: [2_500_000, 3_500_000, 'project'],
    description:
      'Membantu wawancara 8 pengguna aplikasi kasir di Malang, lalu merangkum temuannya dalam satu laporan. Pengalaman riset kualitatif diutamakan; mahasiswa dengan studi kasus yang bagus juga boleh melamar.',
  },
  {
    poster: 'dewi',
    hours: 20,
    title: 'Asisten Fotografer Pernikahan',
    company: 'Dewi Lestari Photography',
    profession: 'photographer',
    employment_type: 'freelance',
    work_mode: 'onsite',
    location: 'Yogyakarta',
    salary: [400_000, 600_000, 'project'],
    description:
      'Membantu sesi foto pernikahan di Yogyakarta dan sekitarnya, biasanya akhir pekan: mengatur lighting, membawa peralatan, dan memotret momen candid tamu. Punya kamera sendiri lebih baik. Kirim pesan dengan 5 foto terbaikmu.',
  },
  {
    poster: 'reza',
    hours: 30,
    title: 'Content Creator untuk Brand Kopi Lokal',
    company: 'Rumah Kopi Arunika',
    profession: 'creator',
    employment_type: 'freelance',
    work_mode: 'remote',
    location: null,
    salary: [3_000_000, 5_000_000, 'project'],
    description:
      'Membuat 12 video pendek (Reels/TikTok) dalam satu bulan untuk peluncuran menu baru: konsep, pengambilan gambar, dan editing. Produk dan brief dikirim ke rumahmu. Sertakan 2–3 contoh video saat mengirim pesan.',
  },
  {
    poster: 'andi',
    hours: 44,
    title: 'Drafter Arsitektur (Magang)',
    company: 'Saputra Arsitek',
    profession: 'architect',
    employment_type: 'internship',
    work_mode: 'hybrid',
    location: 'Bandung',
    salary: [2_000_000, 2_500_000, 'month'],
    description:
      'Magang 3–6 bulan membantu gambar kerja rumah tinggal: denah, tampak, potongan, dan detail di AutoCAD atau ArchiCAD. Dua hari di studio Bandung, sisanya dari rumah. Cocok untuk mahasiswa arsitektur semester akhir.',
  },
  {
    poster: 'bagas',
    hours: 54,
    title: 'UI/UX Designer untuk Aplikasi Kasir',
    company: null,
    profession: 'uiux',
    employment_type: 'contract',
    work_mode: 'remote',
    location: null,
    salary: null,
    description:
      'Kontrak 2 bulan merancang ulang alur transaksi dan laporan aplikasi kasir Android untuk warung. Kamu bekerja langsung dengan saya sebagai developer: riset singkat ke 5 pemilik warung, wireframe, lalu desain akhir di Figma.',
  },
  {
    poster: 'fajar',
    hours: 70,
    title: 'Data Analyst Paruh Waktu',
    company: null,
    profession: 'data',
    employment_type: 'part_time',
    work_mode: 'remote',
    location: null,
    salary: [4_000_000, 6_000_000, 'month'],
    description:
      'Membantu merapikan data penjualan toko online dan membuat dashboard mingguan di Looker Studio atau Power BI. Sekitar 20 jam per minggu, jam kerja fleksibel. Wajib nyaman dengan SQL dan spreadsheet.',
  },
  {
    poster: 'rina',
    hours: 120,
    closedHours: 50,
    title: 'Ilustrator untuk Onboarding Aplikasi',
    company: null,
    profession: 'graphic',
    employment_type: 'freelance',
    work_mode: 'remote',
    location: null,
    salary: [1_500_000, 2_500_000, 'project'],
    description:
      'Membuat 4 ilustrasi onboarding bergaya flat untuk aplikasi belajar anak, lengkap dengan file sumbernya. Posisi ini sudah terisi, terima kasih untuk semua yang melamar.',
  },
];

const jobs = jobSpecs.map(({ poster, hours, closedHours, salary, ...fields }, i) => ({
  id: stableId(`job:${i}`),
  poster_id: id[poster],
  ...fields,
  salary_min: salary ? salary[0] : null,
  salary_max: salary ? salary[1] : null,
  salary_period: salary ? salary[2] : null,
  status: closedHours ? 'closed' : 'open',
  created_at: hoursAgo(hours),
  updated_at: hoursAgo(closedHours ?? hours),
}));

// ---------------------------------------------------------------------------

const db = {
  // seeded_at: the moment this content is written for; the app moves every date so it looks recent
  meta: { seq: messages.length, seeded_at: new Date(NOW).toISOString() },
  posts,
  post_likes,
  comments,
  comment_likes,
  follows,
  notifications,
  messages,
  todos,
  jobs,
  devices: [],
  revoked_tokens: [],
};

const seedDir = path.join(__dirname, '..', 'seed');
fs.mkdirSync(seedDir, { recursive: true });
fs.writeFileSync(path.join(seedDir, 'users.json'), `${JSON.stringify(users, null, 2)}\n`);
fs.writeFileSync(path.join(seedDir, 'db.json'), `${JSON.stringify(db, null, 2)}\n`);

console.log(`Seed dibuat: ${users.length} akun, ${posts.length} postingan, ${post_likes.length} suka, ${comments.length} komentar,`);
console.log(`${follows.length} ikuti, ${messages.length} pesan, ${notifications.length} notifikasi, ${todos.length} tugas, ${jobs.length} lowongan → server/seed/`);
console.log(`Kata sandi semua akun demo: ${DEMO_PASSWORD}`);
