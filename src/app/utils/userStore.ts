/* ─────────────────────────────────────────
   userStore.ts — simple user session store
   ───────────────────────────────────────── */

const KEY = 'target_in_user';

export interface UserProfile {
  nama: string;
  email: string;
}

export function getUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function saveUser(user: UserProfile): void {
  localStorage.setItem(KEY, JSON.stringify(user));
}

export function clearUser(): void {
  localStorage.removeItem(KEY);
}

/** Ambil nama depan saja dari nama lengkap */
export function getFirstName(nama: string): string {
  return nama.trim().split(' ')[0] || nama;
}

/** Ekstrak display name dari email jika belum ada nama tersimpan */
export function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? email;
  // Ubah titik/underscore/dash jadi spasi, lalu capitalize
  return local
    .replace(/[._-]/g, ' ')
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
