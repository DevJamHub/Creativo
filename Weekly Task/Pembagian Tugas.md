# Pembagian Tugas Tim Creativo

Dokumen ini disusun dari data GitHub repository [DevJamHub/Creativo](https://github.com/DevJamHub/Creativo): pull request, issue, milestone, dan riwayat commit. Datanya diambil pada **23 Desember 2026**. Cara memperbaruinya ada di bagian [Cara memperbarui dokumen ini](#cara-memperbarui-dokumen-ini).

## Anggota tim

| Nama | Akun GitHub | Bagian utama |
|---|---|---|
| Sigit Novriyanto | [@DevJamHub](https://github.com/DevJamHub) (pemilik repository, tercatat di `CODEOWNERS`) | Aplikasi inti dan fitur dasar, Week 1–7, Week 9, Week 14, mock API, audit dan finalisasi, review dan merge PR |
| Aditiya Al Bayhaqy | [@baybayyy26](https://github.com/baybayyy26) | Week 10–13, pengelolaan proyek di GitHub (issue, milestone, label, papan kerja), usulan dokumentasi, testing, dan fitur tambahan |

Nama dan akun GitHub diambil dari bagian **Tim** di README pada commit `946306a`. Commit itu ada di branch usulan Bayhaqy (PR #28 dan #60) dan belum masuk `main`.

## Ringkasan angka dari GitHub

| Ukuran | Sigit (@DevJamHub) | Bayhaqy (@baybayyy26) |
|---|---|---|
| Commit yang masuk `main` (tanpa merge commit) | 24 | 4 |
| Commit di semua branch | 28 | 30 |
| Pull request dibuat | 11: 10 di-merge, 1 masih terbuka (#88) | 15: 4 di-merge (#80–#83), 11 ditutup tanpa merge |
| Pull request di-merge ke `main` (oleh siapa) | 13 PR | 1 PR (#1) |
| Review "Approved" | #82, #83 | #1 |
| Issue dibuat | 0 | 62 (semua issue di repository) |
| Issue di-assign | 42 (38 sendiri, 4 bersama) | 10 (6 sendiri, 4 bersama) |
| Milestone dibuat | 2 (`MVP`, `Rilis 1`, keduanya kosong) | 9 (Week 1–6, Fitur Tambahan, Pendukung, Pemrograman Web) |
| Baris kode di `main`, perkiraan | +36.035 / −14.142 | +5.681 / −141 |

Jumlah baris tidak menghitung `package-lock.json`, slide PDF/HTML, dan data `server/seed/`. Angka Sigit masih termasuk template awal Expo yang kemudian dihapus. Karena itu, angka baris hanya gambaran kasar. Kontribusi lebih tepat dilihat dari tabel per week di bawah.

## Pembagian per week (Pemrograman Mobile)

| Week | Topik | Dikerjakan oleh | Bukti di GitHub |
|---|---|---|---|
| 1 | Course orientation & project kickoff: product canvas, repository | Sigit | Issue #29, #39, #40 (assignee @DevJamHub). Commit `6fd9dad` (26 Sep) |
| 2 | Mobile interface (Sprint 01) | Sigit | Issue #30, #41–#43. Commit `2639ce4` sampai `eb73b2f` (26–27 Sep) |
| 3 | Autentikasi & keamanan data lokal (Sprint 02) | Sigit | Issue #31, #44–#46. Commit `f112b2c`, `68d6862`, `698d534` (30 Sep) dan `35a743a`: template issue/PR dan CI, PR #1 (3 Okt, di-review dan di-merge Bayhaqy) |
| 4 | Data modeling & REST API, lowongan Himalayas (Sprint 03) | Sigit | Issue #32, #47–#49. Commit `c78f909` "week 4" (7 Okt) |
| 5 | Secure API & token JWT (Sprint 04) | Sigit | Issue #33, #50–#52. Commit `e5cbc0e` "JWT login" dan `3b2d816` "jwt fix" (14 Okt). Bayhaqy mengusulkan tambahan "token hanya lewat HTTPS" (#36, PR #37 dan #62), tetapi PR-nya ditutup tanpa merge |
| 6 | Error handling & offline (Sprint 05) | Sigit | Issue #63–#66 di-assign ke **keduanya** dan masih terbuka. Kodenya (`ErrorState`, `OfflineBanner`, `network.ts`, mock API `server/`) masuk lewat commit `8bac87a` di PR #75 (6 Nov) |
| 7 | Device sensor (Sprint 06) | Sigit | Commit `0a4e837`, `2f169fc` (2 Des), PR #77 |
| 9 | Multi-threading & komputasi asinkron: todo list async | Sigit | Commit `649638d`, PR #78 |
| 10 | Location-based services (Sprint 08) | Bayhaqy | Commit `ae6e5f3`, PR #80 (di-merge Sigit) |
| 11 | Push notification (Sprint 09) | Bayhaqy | Commit `7739753`, PR #81 (di-merge Sigit) |
| 12 | State management & app lifecycle (Sprint 10) | Bayhaqy | Commit `511a51e`, PR #82 (di-approve dan di-merge Sigit) |
| 13 | Performance optimization & memory management (Sprint 11) | Bayhaqy | Commit `25d3e01`, PR #83 (di-approve dan di-merge Sigit) |
| 14 | Production readiness & release engineering (Sprint 12) | Sigit | Commit `f78727b`, PR #85 |

- Week 8 tidak ada di GitHub maupun di [Weekly Task.md](Weekly%20Task.md).
- Pembagian commit Week 1–3 mengikuti usulan tag per week di issue #38 (`week-1` = `6fd9dad`, `week-2` = `eb73b2f`, `week-3` = `35a743a`). Tag-tag itu belum pernah di-push.
- Menurut `git blame`, penjelasan tiap week di [Weekly Task.md](Weekly%20Task.md) ditulis oleh orang yang mengerjakan week tersebut. Week 1–6 ditulis Sigit di commit `8bac87a`, Week 10–13 oleh Bayhaqy di commit week masing-masing.

## Pekerjaan di luar tugas mingguan

### Sigit (@DevJamHub)

| Pekerjaan | Bukti di GitHub |
|---|---|
| Fitur inti aplikasi dari user story: daftar/masuk, login Google/Apple, lupa sandi, onboarding, unggah karya, feed, edit/hapus post, suka, komentar, profil, ikuti, pesan, notifikasi, pencarian profesional | Issue #2–#19 (assignee @DevJamHub, semua ditutup) |
| Alur kerja tim: template issue/PR, CI lint dan typecheck, `CODEOWNERS` | Commit `35a743a` (PR #1) dan `024e8d2` |
| Slide Weekly Task 9–11 | PR #76 |
| Upgrade Expo SDK 58 | Commit `84af6ec`, PR #79 |
| Audit akhir Week 1–13 (demo materi dikumpulkan di Lab Developer) | PR #84 |
| Finalisasi: paket SDK 58, referensi Weekly Task dicek ulang | PR #86 |
| Branding (ikon, splash) dan pesan Beranda | PR #87 |
| Fitur Pasang lowongan | PR #88 (masih terbuka) |
| Review dan merge pekerjaan tim | Merge 13 dari 14 PR yang masuk `main`, approve PR #82 dan #83 |

### Bayhaqy (@baybayyy26)

| Pekerjaan | Bukti di GitHub |
|---|---|
| Pengelolaan proyek: semua 62 issue (user story, task per week, epic, peta issue), 9 milestone, label, dan papan kerja [Creativo Board](https://github.com/users/baybayyy26/projects/2) | Tab Issues dan Milestones, issue #59 (peta issue) |
| Review dan merge alur kerja tim | Approve dan merge PR #1 |
| Daftar usulan tambahan yang perlu di-review Sigit | Issue #38 (18 Okt) |

Bayhaqy juga mengajukan beberapa tambahan lewat PR. PR-PR ini **ditutup tanpa merge**, jadi kodenya tidak ada di `main`:

| Usulan | PR (semuanya ditutup) | Issue terkait |
|---|---|---|
| Panduan alur kerja tim (`CONTRIBUTING.md`) | #24 | #23 |
| Unit test utilitas dan model, `jest-expo`, job CI `test` | #25 | #21 |
| Pencarian profesional ke semua pengguna (fungsi SQL `search_professionals()`, 30 per halaman, skeleton) | #26 | #20 |
| Hapus paket sisa template | #27 | #22 |
| Gabungan PR #24–#27 dalam satu branch | #28, diajukan ulang sebagai #60 | — |
| Peta pekerjaan per week (Week 1–5) | #35, diajukan ulang sebagai #61 | #34 |
| Token hanya dikirim lewat HTTPS | #37, diajukan ulang sebagai #62 | #36 |
| Versi web Creativo, **mata kuliah Pemrograman Web** Pekan 2–7 (HTML/CSS, DOM, Fetch, PHP, OOP, MVC) | #74 | #67–#73 |

## Issue yang masih terbuka

| Issue | Isi | Catatan |
|---|---|---|
| #63–#66 | Week 6 (Sprint 05) dan Task 01–03 | Kode Week 6 sudah ada di `main` (PR #75). Issue ini bisa ditutup dengan merujuk commit `8bac87a` |
| #20, #21, #22, #23, #34, #36 | Usulan tambahan Bayhaqy | PR-nya ditutup tanpa merge. Perlu diputuskan: dikerjakan ulang, atau issue-nya ditutup |
| #38 | Daftar usulan untuk di-review Sigit | Bisa ditutup setelah keputusan di atas |
| #53, #55, #58, #59 | Epic dan peta issue | Ikut menyesuaikan keputusan di atas |

## Catatan cara menghitung

- Commit dihitung per nama penulis di git. Commit Bayhaqy tercatat dengan nama `baybayyy26`, dan sebagian besar memuat trailer `Co-Authored-By: Aditiya Al Bayhaqy`.
- Commit yang dibuat dengan bantuan AI (trailer `Co-Authored-By` dari AI) tetap dihitung untuk anggota yang membuat commit.
- Merge commit tidak dihitung sebagai commit, tetapi tercatat di baris "Pull request di-merge".
- Isi Creativo Board (status Todo → Done per kartu) **tidak** ikut dihitung. Papan itu ada di akun @baybayyy26, dan membacanya lewat `gh` membutuhkan izin `read:project`.

## Cara memperbarui dokumen ini

Jalankan dari folder proyek, setelah `git fetch origin`:

```bash
# Pull request: penulis, status, yang me-merge
gh pr list --state all --limit 200 --json number,title,author,state,mergedBy,headRefName

# Issue: pembuat, assignee, milestone
gh issue list --state all --limit 200 --json number,title,author,assignees,state,milestone

# Commit per anggota: yang masuk main, lalu semua branch
git shortlog -sn --no-merges origin/main
git shortlog -sn --no-merges --all

# Siapa yang menulis tiap bagian Week di Weekly Task.md
git blame -L '/^## Week 10/,+1' -- "Weekly Task/Weekly Task.md"
```

Untuk ikut membaca Creativo Board, tambahkan izin `read:project` lebih dulu (`gh auth refresh -s read:project`), lalu jalankan `gh project item-list 2 --owner baybayyy26`.
