/* ─────────────────────────────────────────
   kegiatanStore.ts  — localStorage database
   ───────────────────────────────────────── */

export type Jenis     = 'Kelompok' | 'Individu';
export type Kategori  = 'Tugas' | 'Ujian' | 'Organisasi' | 'Pribadi';
export type Prioritas = 'Tinggi' | 'Sedang' | 'Rendah';
export type Status    = 'Belum Selesai' | 'Sudah Selesai';

export interface Kegiatan {
  id: string;
  namaKegiatan: string;
  jenis: Jenis;
  kategori: Kategori;
  tingkatKesulitan: number; // 1–5
  tanggal: string;          // YYYY-MM-DD
  terlambat: boolean;
  skor: number;
  prioritas: Prioritas;
  status: Status;
  createdAt: string;
}

const KEY = 'target_in_kegiatan';

/* ── CRUD ── */
export function getKegiatan(): Kegiatan[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Kegiatan[]) : [];
  } catch {
    return [];
  }
}

export function saveAll(list: Kegiatan[]): void {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event('kegiatan-updated'));
}

export function addKegiatan(item: Omit<Kegiatan, 'id' | 'createdAt'>): Kegiatan {
  const list = getKegiatan();
  const newItem: Kegiatan = {
    ...item,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  saveAll([...list, newItem]);
  return newItem;
}

export function updateStatus(id: string, status: Status): void {
  const list = getKegiatan().map((k) => (k.id === id ? { ...k, status } : k));
  saveAll(list);
}

export function deleteKegiatan(id: string): void {
  saveAll(getKegiatan().filter((k) => k.id !== id));
}

/* ── Business logic ── */
export function hitungSisaHari(tanggal: string): number {
  if (!tanggal) return 999;
  const deadline = new Date(tanggal);
  const today    = new Date();
  deadline.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return Math.ceil((deadline.getTime() - today.getTime()) / 86_400_000);
}

export function hitungPrioritas({
  kelompok,
  kategori,
  sisaHari,
  tingkatKesulitan,
  terlambat,
}: {
  kelompok: boolean;
  kategori: string;
  sisaHari: number;
  tingkatKesulitan: number;
  terlambat: boolean;
}): number {
  let skor = 0;

  // Jenis
  skor += kelompok ? 15 : 5;

  // Kategori
  if (kategori === 'Tugas' || kategori === 'Ujian')           skor += 25;
  else if (kategori === 'Organisasi' || kategori === 'Pribadi') skor += 15;

  // Tenggat
  if (sisaHari <= 8) skor += 25;
  else               skor += 10;

  // Kesulitan
  skor += tingkatKesulitan * 4;

  // Terlambat
  if (terlambat) skor += 15;

  return skor;
}

export function skorToPrioritas(skor: number): Prioritas {
  if (skor >= 80) return 'Tinggi';
  if (skor >= 60) return 'Sedang';
  return 'Rendah';
}

export function formatTanggal(tanggal: string): string {
  if (!tanggal) return '-';
  const d = new Date(tanggal);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDeadlineLabel(tanggal: string): string {
  const sisa = hitungSisaHari(tanggal);
  if (sisa < 0)  return `${Math.abs(sisa)}h lalu`;
  if (sisa === 0) return 'Hari ini';
  if (sisa === 1) return 'Besok';
  if (sisa <= 7)  return `${sisa} hari lagi`;
  const d = new Date(tanggal);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}
