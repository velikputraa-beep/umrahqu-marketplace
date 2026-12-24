"use client";

import { useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";

const listeners = new Set();
let sb = null;
let booted = false;
let state = { user: null, loading: true };

function client() {
  if (typeof window === "undefined") return null;
  if (!sb) {
    try {
      sb = createClient();
    } catch {
      sb = null;
    }
  }
  return sb;
}

function toProfile(u) {
  if (!u) return null;
  const meta = u.user_metadata ?? {};
  const email = u.email ?? "";
  return {
    id: u.id,
    email,
    name: meta.full_name || meta.name || email.split("@")[0] || "Jamaah",
    phone: meta.phone ?? "",
  };
}

function signature(user) {
  return user ? `${user.id}|${user.name}|${user.phone}` : "none";
}

function setState(patch) {
  const next = { ...state, ...patch };
  if (
    next.loading === state.loading &&
    signature(next.user) === signature(state.user)
  ) {
    return;
  }
  state = next;
  listeners.forEach((l) => l());
}

function pesanError(error) {
  const raw = error?.message ?? "";
  if (/invalid login credentials/i.test(raw)) {
    return "Email atau kata sandi salah.";
  }
  if (/already registered|already been registered|already exists/i.test(raw)) {
    return "Email itu sudah terdaftar. Silakan masuk.";
  }
  if (/at least 6 characters/i.test(raw)) {
    return "Kata sandi minimal 6 karakter.";
  }
  if (/email not confirmed/i.test(raw)) {
    return "Email belum dikonfirmasi. Cek kotak masuk Anda.";
  }
  if (/rate limit|too many requests/i.test(raw)) {
    return "Terlalu sering mencoba. Tunggu sebentar lalu ulangi.";
  }
  if (/unable to validate email address/i.test(raw)) {
    return "Format email tidak valid.";
  }
  return raw || "Terjadi kesalahan. Coba lagi.";
}

/**
 * Menyalin profil auth.users ke mp_profiles supaya akun hasil daftar
 * benar-benar tercatat sebagai baris di database (bukan hanya di GoTrue).
 */
async function writeProfile(profile) {
  const supabase = client();
  if (!supabase || !profile) return null;
  const { error } = await supabase.from("mp_profiles").upsert(
    {
      id: profile.id,
      email: profile.email,
      full_name: profile.name,
      phone: profile.phone,
    },
    { onConflict: "id" }
  );
  return error ? pesanError(error) : null;
}

function boot() {
  if (booted || typeof window === "undefined") return;
  booted = true;

  const supabase = client();
  if (!supabase) return setState({ loading: false });

  supabase.auth.onAuthStateChange((_event, session) => {
    setState({ user: toProfile(session?.user ?? null), loading: false });
  });

  supabase.auth
    .getSession()
    .then(({ data }) =>
      setState({ user: toProfile(data.session?.user ?? null), loading: false })
    )
    .catch(() => setState({ loading: false }));
}

function subscribe(listener) {
  listeners.add(listener);
  boot();
  return () => listeners.delete(listener);
}

const SERVER_STATE = Object.freeze({ user: null, loading: true });

export function useSession() {
  const { user, loading } = useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE
  );
  return { user, email: user?.email ?? "", isSignedIn: Boolean(user), loading };
}

export async function signUp({ name, email, password }) {
  const supabase = client();
  if (!supabase) return { error: "Koneksi database tidak tersedia." };

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name.trim(), phone: "" } },
  });
  if (error) return { error: pesanError(error) };
  if (!data.user) {
    return { error: "Akun belum terbentuk. Coba daftar kembali." };
  }

  await writeProfile(toProfile(data.user));

  // Sesi otomatis dari Supabase sengaja ditutup: Jamaah harus masuk memakai
  // akun yang baru dibuat, jadi halaman /login benar-benar terlewati.
  if (data.session) await supabase.auth.signOut();

  return { ok: true, needsConfirm: !data.session };
}

export async function signIn({ email, password }) {
  const supabase = client();
  if (!supabase) return { error: "Koneksi database tidak tersedia." };

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) return { error: pesanError(error) };

  await writeProfile(toProfile(data.user));
  return { ok: true };
}

export async function signOut() {
  const supabase = client();
  if (!supabase) return;
  await supabase.auth.signOut();
  setState({ user: null });
}

export async function updateProfile({ name, phone }) {
  const supabase = client();
  if (!supabase) return { error: "Koneksi database tidak tersedia." };

  const { data, error } = await supabase.auth.updateUser({
    data: { full_name: name.trim(), phone: phone.trim() },
  });
  if (error) return { error: pesanError(error) };

  await writeProfile(toProfile(data.user));
  return { ok: true };
}

export async function updatePassword(password) {
  const supabase = client();
  if (!supabase) return { error: "Koneksi database tidak tersedia." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: pesanError(error) };
  return { ok: true };
}
