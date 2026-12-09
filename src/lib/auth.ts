/**
 * Dual-role authentication (Siswa/Anak & Guru/Admin) backed by MySQL (`edugrow_db`)
 * with localStorage session & offline fallback.
 * Home (`/`) is publicly viewable by guests; all learning features require Siswa login,
 * and `/admin/*` requires Admin login.
 */
import { apiRequest } from './db';
import { hydrateFromDb, read, savePeserta, saveProfile, uid, useStored, write, type AgeGroup, type Peserta } from './store';

export interface UserAccount {
  id: string;
  username: string;
  password: string; // PIN or password
  name: string;
  age: AgeGroup;
  avatar: string;
  parentName?: string;
  iqroLevel?: number;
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
    avatar: 'aisyah',
    parentName: 'Bunda Rina',
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'u-rafa',
    username: 'rafa',
    password: '1234',
    name: 'Rafa Alfarizi',
    age: '4-5',
    avatar: 'zidan',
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
        { area: 'calistung', sessions: 1, avg: 92 },
        { area: 'shalat', sessions: 1, avg: 95 },
        { area: 'ngaji', sessions: 1, avg: 90 },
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

function commitUserSession(found: UserAccount) {
  write(KEYS.userSession, found);
  saveProfile({ id: found.id, name: found.name, age: found.age, avatar: found.avatar, createdAt: found.createdAt });
  if (found.iqroLevel && found.iqroLevel > 1) {
    const prog = read<Record<string, number>>('eg.progress', {});
    if ((prog['ngaji.level'] ?? 1) < found.iqroLevel) {
      write('eg.progress', { ...prog, 'ngaji.level': found.iqroLevel });
    }
  }
}

export async function loginUserAsync(
  identifier: string,
  password: string,
): Promise<{ ok: true; user: UserAccount } | { ok: false; error: string }> {
  const remote = await apiRequest<{ ok: boolean; user?: UserAccount; error?: string }>('login_user', {
    identifier,
    password,
  });
  if (remote) {
    if (!remote.ok || !remote.user) {
      return { ok: false, error: remote.error ?? 'Username atau PIN belum sesuai. Coba periksa kembali ya!' };
    }
    commitUserSession(remote.user);
    void hydrateFromDb();
    return { ok: true, user: remote.user };
  }
  return loginUser(identifier, password);
}

export function loginUser(identifier: string, password: string): { ok: true; user: UserAccount } | { ok: false; error: string } {
  const clean = identifier.trim().toLowerCase();
  const list = read<UserAccount[]>(KEYS.users, SEED_USERS);
  const found = list.find((u) => u.username.toLowerCase() === clean || u.name.toLowerCase() === clean);
  if (!found || found.password !== password.trim()) {
    return { ok: false, error: 'Username atau PIN belum sesuai. Coba periksa kembali ya!' };
  }
  commitUserSession(found);
  return { ok: true, user: found };
}

export async function registerUserAsync(input: {
  username: string;
  password: string;
  name: string;
  age: AgeGroup;
  avatar: string;
  parentName?: string;
  autoLogin?: boolean;
}): Promise<{ ok: true; user: UserAccount } | { ok: false; error: string }> {
  const id = `u-${uid()}`;
  const remote = await apiRequest<{ ok: boolean; user?: UserAccount; error?: string }>('register_user', {
    id,
    ...input,
  });
  if (remote) {
    if (!remote.ok || !remote.user) {
      return { ok: false, error: remote.error ?? 'Gagal mendaftarkan akun siswa.' };
    }
    const list = read<UserAccount[]>(KEYS.users, SEED_USERS);
    write(KEYS.users, [remote.user, ...list.filter((u) => u.id !== remote.user!.id)]);
    if (input.autoLogin !== false) commitUserSession(remote.user);
    void hydrateFromDb();
    return { ok: true, user: remote.user };
  }
  return registerUser(input);
}

export function registerUser(input: {
  username: string;
  password: string;
  name: string;
  age: AgeGroup;
  avatar: string;
  parentName?: string;
  autoLogin?: boolean;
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
  if (input.autoLogin !== false) commitUserSession(user);
  void apiRequest('register_user', user).then(() => hydrateFromDb());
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
  void apiRequest('update_user', { id: updated.id, ...patch });
}

export function deleteUserAccount(id: string) {
  const list = read<UserAccount[]>(KEYS.users, SEED_USERS).filter((u) => u.id !== id);
  write(KEYS.users, list);
  savePeserta(read<Peserta[]>('eg.peserta', []).filter((p) => p.id !== id));
  void apiRequest('delete_user', { id }).then(() => hydrateFromDb());
}

export function logoutUser() {
  write(KEYS.userSession, null);
}

export async function loginAdminAsync(
  email: string,
  password: string,
): Promise<{ ok: true; admin: AdminAccount } | { ok: false; error: string }> {
  const remote = await apiRequest<{ ok: boolean; admin?: AdminAccount; error?: string }>('login_admin', {
    email,
    password,
  });
  if (remote) {
    if (!remote.ok || !remote.admin) {
      return { ok: false, error: remote.error ?? 'Email atau kata sandi Admin tidak valid.' };
    }
    write(KEYS.adminSession, remote.admin);
    void hydrateFromDb();
    return { ok: true, admin: remote.admin };
  }
  return loginAdmin(email, password);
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
  void apiRequest('update_admin', {
    id: target.id,
    name: updated.name,
    email: updated.email,
    newPassword: patch.newPassword?.trim() || '',
  });
}

export function logoutAdmin() {
  write(KEYS.adminSession, null);
}
