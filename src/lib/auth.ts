/**
 * Dual-role authentication (Siswa/Anak & Guru/Admin).
 * Home (`/`) is publicly viewable by guests; all learning features require Siswa login,
 * and `/admin/*` requires Admin login.
 */
import { read, savePeserta, saveProfile, uid, useStored, write, type AgeGroup, type Peserta } from './store';

export interface UserAccount {
  id: string;
  username: string;
  password: string; // PIN or password
  name: string;
  age: AgeGroup;
  avatar: string;
  parentName?: string;
  createdAt: string;
}

export interface AdminAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  roleTitle: string;
}

const KEYS = {
  users: 'eg.auth.users',
  admins: 'eg.auth.admins',
  userSession: 'eg.auth.userSession',
  adminSession: 'eg.auth.adminSession',
} as const;

const SEED_USERS: UserAccount[] = [
  {
    id: 'u-aisyah',
    username: 'aisyah',
    password: '1234',
    name: 'Aisyah Putri',
    age: '6-7',
    avatar: 'kelinci',
    parentName: 'Bunda Rina',
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'u-rafa',
    username: 'rafa',
    password: '1234',
    name: 'Rafa Alfarizi',
    age: '4-5',
    avatar: 'rubah',
    parentName: 'Ayah Budi',
    createdAt: '2026-12-02T08:00:00.000Z',
  },
];

const SEED_ADMINS: AdminAccount[] = [
  {
    id: 'adm-main',
    email: 'admin@edugrow.id',
    password: 'admin123',
    name: 'Anindita Cahyani, S.Pd.',
    roleTitle: 'Kepala Kurikulum & Admin',
  },
];

function ensureSeedPeserta() {
  const cur = read<Peserta[]>('eg.peserta', []);
  if (cur.length === 0) {
    const seeded: Peserta[] = SEED_USERS.map((u) => ({
      id: u.id,
      name: u.name,
      age: u.age,
      avatar: u.avatar,
      createdAt: u.createdAt,
      lastActive: u.createdAt,
      source: 'perangkat ini',
      summary: [
        { area: 'calistung', sessions: 2, avg: 90 },
        { area: 'shalat', sessions: 1, avg: 94 },
        { area: 'ngaji', sessions: 2, avg: 88 },
      ],
    }));
    savePeserta(seeded);
  }
}
ensureSeedPeserta();

export const useUserAccounts = () => useStored<UserAccount[]>(KEYS.users, SEED_USERS);
export const useUserSession = () => useStored<UserAccount | null>(KEYS.userSession, null);
export const useAdminSession = () => useStored<AdminAccount | null>(KEYS.adminSession, null);
export const useAdminAccounts = () => useStored<AdminAccount[]>(KEYS.admins, SEED_ADMINS);

export function loginUser(identifier: string, password: string): { ok: true; user: UserAccount } | { ok: false; error: string } {
  const clean = identifier.trim().toLowerCase();
  const list = read<UserAccount[]>(KEYS.users, SEED_USERS);
  const found = list.find(
    (u) => u.username.toLowerCase() === clean || u.name.toLowerCase() === clean,
  );
  if (!found || found.password !== password.trim()) {
    return { ok: false, error: 'Username atau PIN belum sesuai. Coba periksa kembali ya!' };
  }
  write(KEYS.userSession, found);
  saveProfile({ id: found.id, name: found.name, age: found.age, avatar: found.avatar, createdAt: found.createdAt });
  return { ok: true, user: found };
}

export function registerUser(input: {
  username: string;
  password: string;
  name: string;
  age: AgeGroup;
  avatar: string;
  parentName?: string;
}): { ok: true; user: UserAccount } | { ok: false; error: string } {
  const uname = input.username.trim().toLowerCase().replace(/\s+/g, '');
  if (uname.length < 3) return { ok: false, error: 'Username minimal 3 huruf/angka.' };
  if (input.password.trim().length < 4) return { ok: false, error: 'PIN / Kata sandi minimal 4 karakter.' };

  const list = read<UserAccount[]>(KEYS.users, SEED_USERS);
  if (list.some((u) => u.username.toLowerCase() === uname)) {
    return { ok: false, error: 'Username tersebut sudah dipakai. Pilih username lain ya!' };
  }

  const user: UserAccount = {
    id: `u-${uid()}`,
    username: uname,
    password: input.password.trim(),
    name: input.name.trim(),
    age: input.age,
    avatar: input.avatar,
    parentName: input.parentName?.trim(),
    createdAt: new Date().toISOString(),
  };

  write(KEYS.users, [user, ...list]);
  write(KEYS.userSession, user);
  saveProfile({ id: user.id, name: user.name, age: user.age, avatar: user.avatar, createdAt: user.createdAt });
  return { ok: true, user };
}

export function updateCurrentUserProfile(patch: { name: string; age: AgeGroup; avatar: string }) {
  const cur = read<UserAccount | null>(KEYS.userSession, null);
  if (!cur) return;
  const updated: UserAccount = { ...cur, ...patch };
  const list = read<UserAccount[]>(KEYS.users, SEED_USERS).map((u) => (u.id === cur.id ? updated : u));
  write(KEYS.users, list);
  write(KEYS.userSession, updated);
  saveProfile({ id: updated.id, name: updated.name, age: updated.age, avatar: updated.avatar, createdAt: updated.createdAt });
}

export function logoutUser() {
  write(KEYS.userSession, null);
}

export function loginAdmin(email: string, password: string): { ok: true; admin: AdminAccount } | { ok: false; error: string } {
  const clean = email.trim().toLowerCase();
  const list = read<AdminAccount[]>(KEYS.admins, SEED_ADMINS);
  const found = list.find((a) => a.email.toLowerCase() === clean || a.email.split('@')[0].toLowerCase() === clean);
  if (!found || found.password !== password.trim()) {
    return { ok: false, error: 'Email atau kata sandi Admin tidak valid.' };
  }
  write(KEYS.adminSession, found);
  return { ok: true, admin: found };
}

export function updateAdminCredentials(patch: { name: string; email: string; newPassword?: string }) {
  const cur = read<AdminAccount | null>(KEYS.adminSession, null);
  const list = read<AdminAccount[]>(KEYS.admins, SEED_ADMINS);
  const target = cur ?? list[0];
  if (!target) return;
  const updated: AdminAccount = {
    ...target,
    name: patch.name.trim() || target.name,
    email: patch.email.trim() || target.email,
    password: patch.newPassword?.trim() ? patch.newPassword.trim() : target.password,
  };
  write(KEYS.admins, list.map((a) => (a.id === target.id ? updated : a)));
  write(KEYS.adminSession, updated);
}

export function logoutAdmin() {
  write(KEYS.adminSession, null);
}
