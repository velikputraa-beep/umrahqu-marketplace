"use client";

import { useSyncExternalStore } from "react";
import { BOOKINGS } from "@/data/dashboard";
import { bulanIndo, tanggalIndo } from "@/data/checkout";
import { createClient } from "@/lib/supabase/client";

const STORAGE_KEY = "umrahqu.demo.bookings";
const TABLE = "mp_bookings";
const CHANNEL = "mp-bookings-live";

const listeners = new Set();
let orders = [];
let connection = "idle";
let snapshot = build();
let uid = null;
let booted = false;
let channel = null;
let sb = null;

function build() {
  return { list: [...orders, ...BOOKINGS], orders, connection };
}

function commit() {
  snapshot = build();
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ uid, orders }));
    } catch {
      // Storage penuh / diblokir — state di memori tetap dipakai sesi ini.
    }
  }
  listeners.forEach((l) => l());
}

function setConnection(next) {
  if (connection === next) return;
  connection = next;
  snapshot = build();
  listeners.forEach((l) => l());
}

function getClient() {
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

/** Cache lokal hanya dipakai untuk akun yang sama — pindah akun tidak boleh ikut bawa pesanan. */
function readLocal(forUid) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.uid !== forUid || !Array.isArray(parsed.orders)) return [];
    return parsed.orders;
  } catch {
    return [];
  }
}

function toRow(o) {
  return {
    code: o.code,
    user_id: o.user_id,
    package_slug: o.package_slug,
    package_title: o.package_title,
    travel_name: o.travel_name,
    travel_slug: o.travel_slug,
    status: o.status,
    pax: o.pax,
    price: o.price,
    date: o.date,
    month: o.month,
    detail: o.detail ?? {},
    created_at: o.created_at,
  };
}

function fromRow(r) {
  return {
    code: r.code,
    user_id: r.user_id,
    package_slug: r.package_slug,
    package_title: r.package_title,
    travel_name: r.travel_name,
    travel_slug: r.travel_slug,
    status: r.status,
    pax: r.pax,
    price: r.price,
    date: r.date,
    month: r.month,
    detail: r.detail ?? {},
    created_at: r.created_at,
  };
}

export function makeCode(date = new Date()) {
  const d = date;
  const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
  let tail = "";
  for (let i = 0; i < 4; i += 1) {
    tail += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `MP-${stamp}${tail}01`;
}

/**
 * Menyimpan pesanan milik akun yang login: optimistic ke cache lokal, lalu ke Supabase.
 * Return record yang sama supaya pemanggil bisa langsung menampilkan kodenya.
 */
export function createBooking(input) {
  const now = new Date();
  const record = {
    code: input.code || makeCode(now),
    user_id: uid,
    package_slug: input.package_slug,
    package_title: input.package_title,
    travel_name: input.travel_name,
    travel_slug: input.travel_slug,
    status: "Menunggu",
    pax: input.pax,
    price: input.price,
    date: tanggalIndo(now),
    month: bulanIndo(now),
    detail: input.detail ?? {},
    created_at: now.toISOString(),
    source: input.source ?? "marketplace",
  };

  orders = [record, ...orders.filter((o) => o.code !== record.code)];
  commit();
  void push(record);
  return record;
}

async function push(record) {
  const supabase = getClient();
  if (!supabase || !record.user_id) return setConnection("offline");
  try {
    const { error } = await supabase
      .from(TABLE)
      .upsert(toRow(record), { onConflict: "code" });
    setConnection(error ? "offline" : "online");
  } catch {
    setConnection("offline");
  }
}

function mergeServer(rows) {
  const mine = new Set(rows.map((r) => r.code));
  const kept = orders.filter((o) => !mine.has(o.code) && o.user_id === uid);
  orders = [...rows, ...kept].sort((a, b) =>
    String(b.created_at).localeCompare(String(a.created_at))
  );
  commit();
}

function detach() {
  const supabase = getClient();
  if (channel && supabase) supabase.removeChannel(channel);
  channel = null;
}

function attachLive(supabase, forUid) {
  detach();
  const filter = `user_id=eq.${forUid}`;
  const onRow = (payload) => {
    if (forUid !== uid) return;
    mergeServer([fromRow(payload.new), ...orders]);
  };
  channel = supabase
    .channel(CHANNEL)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: TABLE, filter },
      onRow
    )
    .on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: TABLE, filter },
      onRow
    )
    .subscribe((status) => {
      if (status === "SUBSCRIBED" && forUid === uid) setConnection("online");
    });
}

async function sync(supabase, forUid) {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("user_id", forUid)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) return setConnection("offline");
    if (forUid !== uid) return;

    setConnection("online");
    mergeServer((data ?? []).map(fromRow));
    attachLive(supabase, forUid);
  } catch {
    setConnection("offline");
  }
}

function applyUser(nextUid) {
  if (nextUid === uid) return;
  uid = nextUid;
  detach();
  orders = readLocal(uid);
  commit();
  if (!uid) return setConnection("idle");

  const supabase = getClient();
  if (!supabase) return setConnection("offline");
  void sync(supabase, uid);
}

function start() {
  if (booted || typeof window === "undefined") return;
  booted = true;

  const supabase = getClient();
  if (!supabase) return setConnection("offline");

  supabase.auth.onAuthStateChange((_event, session) => {
    applyUser(session?.user?.id ?? null);
  });
  supabase.auth
    .getSession()
    .then(({ data }) => applyUser(data.session?.user?.id ?? null))
    .catch(() => setConnection("offline"));
}

function subscribe(listener) {
  listeners.add(listener);
  start();
  return () => listeners.delete(listener);
}

const SERVER_SNAPSHOT = Object.freeze({
  list: BOOKINGS,
  orders: Object.freeze([]),
  connection: "idle",
});

export function useBookingStore() {
  return useSyncExternalStore(subscribe, () => snapshot, () => SERVER_SNAPSHOT);
}

/** Semua pesanan (akun ini + dummy), terbaru di depan. */
export function useBookings() {
  return useBookingStore().list;
}

export function useBookingByCode(code) {
  const list = useBookings();
  const upper = String(code ?? "").toUpperCase();
  return list.find((b) => String(b.code).toUpperCase() === upper) ?? null;
}

/** Sisa kursi sebuah paket dikurangi jamaah yang sudah dipesan akun ini. */
export function useBookedSeats(slug) {
  const { orders: mine } = useBookingStore();
  return mine
    .filter((o) => o.package_slug === slug)
    .reduce((sum, o) => sum + (Number(o.pax) || 0), 0);
}

/** Jumlah pesanan yang masih butuh tindakan jamaah — dipakai untuk badge notifikasi. */
export function usePendingOrders() {
  const { orders: mine } = useBookingStore();
  return mine.filter((o) => o.status === "Menunggu").length;
}
