// Lab Developer: the screens that demonstrate course material (Week 5–13) instead of serving users.
// They stay in the app so every week can still be demonstrated, but they are reached from ONE place,
// Pengaturan → Lab Developer, so Profil and Pengaturan only list features for users.

import type { IconName } from '@/models/icon';

export interface LabPage {
  /** Route of the demo screen, a file in src/app */
  route: string;
  title: string;
  /** Which weeks of the course the screen demonstrates */
  weeks: string;
  icon: IconName;
  description: string;
}

export const labPages = [
  {
    route: '/api-lab',
    title: 'Uji Kondisi API',
    weeks: 'Week 5 · 6 · 9',
    icon: 'flask-outline',
    description: 'Request dengan/tanpa token (200/401), 404, 500, 503, data kosong, timeout, offline, request berurutan vs paralel, JS thread vs UI thread.',
  },
  {
    route: '/sensors',
    title: 'Sensor Perangkat',
    weeks: 'Week 7',
    icon: 'pulse-outline',
    description: 'Accelerometer, giroskop, dan magnetometer: nilai X/Y/Z, grafik real time, dan deteksi goyangan.',
  },
  {
    route: '/location',
    title: 'Lokasi Saya',
    weeks: 'Week 10',
    icon: 'location-outline',
    description: 'GPS, peta dengan marker, alamat dari reverse geocoding, dan geofence area Kampus UMM.',
  },
  {
    route: '/push',
    title: 'Notifikasi Push',
    weeks: 'Week 11',
    icon: 'notifications-outline',
    description: 'Langkah pendaftaran perangkat, push token, notifikasi uji dari server, dan riwayat notifikasi.',
  },
  {
    route: '/app-state',
    title: 'State & Lifecycle',
    weeks: 'Week 12',
    icon: 'git-network-outline',
    description: 'Global state (Context API), persistence & hydration, dan riwayat AppState.',
  },
  {
    route: '/performance',
    title: 'Performa & Memori',
    weeks: 'Week 13',
    icon: 'speedometer-outline',
    description: 'FPS JS, JS heap, hitungan render feed sebelum → sesudah React.memo, dan demo memory leak.',
  },
  {
    route: '/release',
    title: 'Kesiapan Rilis',
    weeks: 'Week 14',
    icon: 'rocket-outline',
    description: 'Identitas aplikasi, environment, pemeriksaan konfigurasi rilis otomatis, dan simulasi crash (ErrorBoundary).',
  },
] as const satisfies readonly LabPage[];

export type LabRoute = (typeof labPages)[number]['route'];
