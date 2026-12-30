// Example remote openings for the web version of "Remote global": the Himalayas API can't be read from a
// browser (jobs.service.ts). The companies are made up, and the screen says these are examples.
// Every card links to the real job board, where live openings can be found.

import { JOB_SOURCE, jobKeyword, type Job, type JobPage } from '@/models/job';

type Sample = Pick<Job, 'title' | 'company' | 'excerpt' | 'employmentType' | 'seniority' | 'salary' | 'location'> & {
  /** A profession id from models/profession */
  field: string;
  daysAgo: number;
};

const samples: Sample[] = [
  { field: 'uiux', daysAgo: 1, title: 'Product Designer', company: 'Lumen Studio (contoh)', employmentType: 'Penuh waktu', seniority: ['Menengah'], salary: 'USD 36 rb–48 rb / tahun', location: 'Seluruh dunia', excerpt: 'Merancang alur pembayaran aplikasi mobile dari riset sampai desain akhir, bekerja dengan dua product manager dan enam engineer di zona waktu Asia.' },
  { field: 'informatics', daysAgo: 1, title: 'React Native Engineer', company: 'Kanal Digital (contoh)', employmentType: 'Penuh waktu', seniority: ['Menengah', 'Senior'], salary: 'USD 40 rb–60 rb / tahun', location: 'Indonesia, Malaysia', excerpt: 'Mengembangkan aplikasi logistik dengan Expo dan TypeScript, menjaga performa daftar panjang, dan menulis tes untuk alur penting.' },
  { field: 'data', daysAgo: 2, title: 'Data Analyst', company: 'Nusa Metrics (contoh)', employmentType: 'Kontrak', seniority: ['Pemula'], salary: 'USD 1,2 rb–1,8 rb / bulan', location: 'Seluruh dunia', excerpt: 'Membuat dashboard mingguan dari data transaksi, memeriksa kualitas data, dan menjelaskan temuan ke tim pemasaran dengan bahasa sederhana.' },
  { field: 'graphic', daysAgo: 2, title: 'Brand Designer', company: 'Atelier Sembilan (contoh)', employmentType: 'Kontrak', seniority: ['Menengah'], salary: 'USD 25–35 / jam', location: 'Seluruh dunia', excerpt: 'Menyusun identitas visual untuk tiga merek makanan: logo, kemasan, dan panduan penggunaan. Portofolio lebih penting daripada ijazah.' },
  { field: 'marketer', daysAgo: 3, title: 'Performance Marketing Specialist', company: 'Tumbuh Bareng (contoh)', employmentType: 'Penuh waktu', seniority: ['Menengah'], salary: null, location: 'Indonesia', excerpt: 'Mengelola iklan berbayar untuk toko online, menguji materi iklan setiap minggu, dan melaporkan biaya per pembeli baru.' },
  { field: 'creator', daysAgo: 3, title: 'Short Video Editor', company: 'Layar Kecil (contoh)', employmentType: 'Paruh waktu', seniority: ['Pemula'], salary: 'USD 12–18 / jam', location: 'Seluruh dunia', excerpt: 'Menyunting 15 video pendek per bulan dari rekaman podcast: potongan terbaik, teks, dan musik yang aman hak ciptanya.' },
  { field: 'uiux', daysAgo: 4, title: 'UX Researcher', company: 'Ruang Uji (contoh)', employmentType: 'Kontrak', seniority: ['Senior'], salary: 'USD 45–60 / jam', location: 'Indonesia, Singapura', excerpt: 'Menjalankan wawancara pengguna berbahasa Indonesia untuk aplikasi kesehatan dan merangkum temuan dalam laporan dua mingguan.' },
  { field: 'informatics', daysAgo: 5, title: 'Backend Engineer (Node.js)', company: 'Simpul API (contoh)', employmentType: 'Penuh waktu', seniority: ['Senior'], salary: 'USD 55 rb–75 rb / tahun', location: 'Seluruh dunia', excerpt: 'Merancang REST API untuk pembayaran, menjaga keamanan token, dan memantau layanan yang melayani jutaan request per hari.' },
  { field: 'photographer', daysAgo: 6, title: 'Product Photo Retoucher', company: 'Kilau Foto (contoh)', employmentType: 'Paruh waktu', seniority: ['Menengah'], salary: 'USD 10–15 / jam', location: 'Seluruh dunia', excerpt: 'Menyunting foto produk untuk katalog: koreksi warna, pembersihan latar, dan ekspor untuk web maupun cetak.' },
  { field: 'architect', daysAgo: 7, title: '3D Visualizer', company: 'Garis Lantai (contoh)', employmentType: 'Kontrak', seniority: ['Menengah'], salary: 'USD 1,5 rb–2,2 rb / bulan', location: 'Seluruh dunia', excerpt: 'Membuat render interior rumah tinggal dari denah arsitek, dengan pencahayaan alami dan material yang realistis.' },
  { field: 'data', daysAgo: 8, title: 'Machine Learning Engineer', company: 'Awan Prediksi (contoh)', employmentType: 'Penuh waktu', seniority: ['Senior'], salary: 'USD 60 rb–85 rb / tahun', location: 'Seluruh dunia', excerpt: 'Melatih dan menjalankan model prakiraan permintaan, dari pembersihan data sampai pemantauan setelah dirilis.' },
  { field: 'graphic', daysAgo: 9, title: 'Illustrator', company: 'Buku Pelangi (contoh)', employmentType: 'Kontrak', seniority: ['Pemula', 'Menengah'], salary: null, location: 'Indonesia', excerpt: 'Menggambar ilustrasi buku anak 24 halaman dengan gaya hangat dan ramah, dari sketsa sampai file siap cetak.' },
];

/** The examples for the chosen field; an empty keyword lists them all */
export function sampleRemoteJobs(keyword: string, now = Date.now()): JobPage {
  const jobs = samples
    .filter((s) => !keyword || jobKeyword(s.field) === keyword)
    .map(({ field, daysAgo, ...job }, i): Job => ({
      ...job,
      id: `contoh-${field}-${i}`,
      companyLogo: null,
      publishedAt: new Date(now - daysAgo * 86_400_000).toISOString(),
      url: JOB_SOURCE.url,
    }));
  return { jobs, total: jobs.length, sample: true };
}
