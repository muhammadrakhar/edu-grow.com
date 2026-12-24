/**
 * navigationService: Sumber kebenaran tunggal (single source of truth) untuk
 * seluruh urutan menu, navigasi, dan daftar fitur EduGrow.
 *
 * ATURAN PRIORITAS:
 * "Salat Kids" selalu berada di posisi #1 / paling atas di semua titik navigasi
 * (header desktop, bottom nav mobile 5 item, peta fitur Home, filter Modul & Raport,
 * dan dropdown Admin). Fitur baru "Tahsin" terintegrasi di semua titik navigasi.
 */
import type { Module } from '../lib/store';
import type { FeatureStop, FilterTabOption, NavMenuItem, RaportAreaFilter } from '../types/database';

/** Menu utama desktop header — Salat Kids selalu #1, Tahsin terintegrasi di #2 */
export const MAIN_NAV_ITEMS: NavMenuItem[] = [
  { id: 'home', to: '/', label: 'Beranda', icon: 'home', zone: 'home', public: true, priority: 0 },
  { id: 'salat', to: '/salat', label: 'Salat', icon: 'mosque', zone: 'shalat', priority: 1 },
  { id: 'tahsin', to: '/tahsin', label: 'Tahsin', icon: 'book', zone: 'tahsin', priority: 2 },
  { id: 'calistung', to: '/calistung', label: 'Calistung', icon: 'abc', zone: 'calistung', priority: 3 },
  { id: 'ngaji', to: '/ngaji', label: 'Ngaji', icon: 'lantern', zone: 'ngaji', priority: 4 },
  { id: 'modul', to: '/modul', label: 'Modul', icon: 'bag', zone: 'modul', priority: 5 },
];

/** Menu bawah mobile (tetap 5 item simetris & bersih; Modul dapat diakses dari Beranda & RPP/Modul) */
export const MOBILE_NAV_ITEMS: NavMenuItem[] = [
  MAIN_NAV_ITEMS[0], // Beranda
  MAIN_NAV_ITEMS[1], // Salat (#1)
  MAIN_NAV_ITEMS[2], // Tahsin
  MAIN_NAV_ITEMS[3], // Calistung
  MAIN_NAV_ITEMS[4], // Ngaji
];

/** Peta Pos Belajar di Halaman Home — Salat Kids di Pos 1 (paling atas), Tahsin di Pos 2 */
export const HOME_FEATURE_STOPS: FeatureStop[] = [
  {
    kind: 'shalat',
    icon: 'mosque',
    to: '/salat',
    name: 'Salat Kids',
    hint: 'Gerakan, Kamera AI & deteksi bacaan mic',
    tag: 'Pos 1 · Mushola',
    color: '#14B8A6',
    deep: '#0F766E',
    tint: '#F0FDFA',
    ring: 82,
    say: 'Salat Kids! Kita praktek gerakan salat langsung dari takbir sampai salam dengan kamera AI dan mikrofon.',
  },
  {
    kind: 'tahsin',
    icon: 'book',
    to: '/tahsin',
    name: 'Tahsin Kids',
    hint: 'Makhraj, sifat huruf & latihan mic tajwid',
    tag: 'Pos 2 · Madrasah Tahsin',
    color: '#F59E0B',
    deep: '#B45309',
    tint: '#FFFBEB',
    ring: 74,
    say: 'Tahsin Kids! Perbaiki makharijul huruf, qalqalah, dan panjang mad Juz 30 dengan mikrofon.',
  },
  {
    kind: 'calistung',
    icon: 'abc',
    to: '/calistung',
    name: 'Calistung Ceria',
    hint: 'Baca, tulis di kanvas & berhitung',
    tag: 'Pos 3 · Rumah Pohon',
    color: '#22C55E',
    deep: '#15803D',
    tint: '#ECFDF5',
    ring: 68,
    say: 'Calistung Ceria! Ayo membaca, menulis di kanvas, dan berhitung bersama!',
  },
  {
    kind: 'ngaji',
    icon: 'lantern',
    to: '/ngaji',
    name: 'Ngaji Kids (Iqro)',
    hint: '5 tahap lentera & rekam bacaan',
    tag: 'Pos 4 · Lentera Iqro',
    color: '#7C3AED',
    deep: '#5B21B6',
    tint: '#F5F3FF',
    ring: 56,
    say: 'Ngaji Kids! Nyalakan lentera bacaan hijaiyah bertahap.',
  },
  {
    kind: 'modul',
    icon: 'bag',
    to: '/modul',
    name: 'Modul Pembelajaran',
    hint: 'RPP, materi guru & bahan ajar lengkap',
    tag: 'Pos 5 · Perpustakaan',
    color: '#F97316',
    deep: '#C2410C',
    tint: '#FFF7ED',
    ring: 92,
    say: 'Modul Pembelajaran! Semua buku dan bahan ajar dari guru ada di sini.',
  },
];

/** Filter kategori di halaman Modul Pembelajaran — Salat Kids urutan #1 */
export const MODULE_CATEGORY_FILTERS: FilterTabOption<Module['category'] | 'semua'>[] = [
  { v: 'semua', label: 'Semua Buku' },
  { v: 'shalat', label: 'Salat Kids' },
  { v: 'tahsin', label: 'Tahsin' },
  { v: 'calistung', label: 'Calistung' },
  { v: 'ngaji', label: 'Ngaji Iqro' },
  { v: 'umum', label: 'Tematik' },
];

/** Filter kategori di halaman Raport & Profil — Salat Kids urutan #1 */
export const RAPORT_AREA_FILTERS: FilterTabOption<RaportAreaFilter>[] = [
  { v: 'semua', label: 'Semua' },
  { v: 'shalat', label: 'Salat Kids' },
  { v: 'tahsin', label: 'Tahsin' },
  { v: 'calistung', label: 'Calistung' },
  { v: 'ngaji', label: 'Ngaji Kids' },
];

/** Daftar tujuan fitur internal di form Admin Modul — Salat Kids urutan #1 */
export const ADMIN_INTERNAL_DESTINATIONS = [
  { value: '/salat', label: 'Salat Kids (Alur Berurutan + Kamera AI & Mic)' },
  { value: '/tahsin', label: 'Tahsin Kids (Makhraj, Sifat Huruf & Latihan Mic)' },
  { value: '/calistung', label: 'Calistung (Baca, Tulis, Hitung — 3 Mode)' },
  { value: '/ngaji', label: 'Ngaji Kids (Lentera Iqro 5 Jilid)' },
] as const;

export const MODULE_CATEGORY_ORDER: Record<Module['category'], number> = {
  shalat: 1,
  tahsin: 2,
  calistung: 3,
  ngaji: 4,
  umum: 5,
};

export function sortModulesByPriority<T extends { category: Module['category'] }>(items: T[]): T[] {
  return [...items].sort((a, b) => (MODULE_CATEGORY_ORDER[a.category] ?? 99) - (MODULE_CATEGORY_ORDER[b.category] ?? 99));
}

export function resolveNavZone(pathname: string): string {
  if (pathname === '/') return 'home';
  if (pathname.startsWith('/salat') || pathname.startsWith('/shalat')) return 'shalat';
  if (pathname.startsWith('/tahsin')) return 'tahsin';
  const match = MAIN_NAV_ITEMS.find((n) => n.to !== '/' && pathname.startsWith(n.to));
  return match?.zone ?? 'misc';
}
