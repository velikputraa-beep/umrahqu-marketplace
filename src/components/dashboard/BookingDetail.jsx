"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Copy,
  Landmark,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { useBookingByCode } from "@/lib/bookings";
import { rp } from "@/data/checkout";

function Kartu({ label, value, mono }) {
  return (
    <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs">
      <span className="text-[11px] text-gray-500 font-medium uppercase tracking-wider block">
        {label}
      </span>
      <span
        className={`text-base font-bold text-emerald-dark mt-1 block ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function Baris({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="text-gray-500">{label}</span>
      <span
        className={`text-right ${strong ? "font-bold text-emerald-dark" : "font-semibold text-gray-800"}`}
      >
        {value}
      </span>
    </div>
  );
}

function ComingSoon({ booking }) {
  return (
    <div className="relative bg-ivory-card rounded-2xl border border-black/5 overflow-hidden shadow-xs">
      <div className="relative bg-emerald-deep px-6 py-10 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-dark/70 via-emerald-deep to-black/70" />
        <div
          className="absolute inset-0 opacity-[0.08] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 25px 25px, #ffffff 2%, transparent 0%), radial-gradient(circle at 75px 75px, #ffffff 2%, transparent 0%)",
            backgroundSize: "100px 100px",
          }}
        />
        <div className="relative z-10 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-bold bg-gold text-stone-950">
            <Sparkles className="w-3.5 h-3.5" />
            COMING SOON
          </span>
          <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mx-auto text-gold">
            <Clock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white">Rincian Pesanan</h2>
          <p className="text-xs text-emerald-100/75 max-w-md mx-auto leading-relaxed">
            Data jamaah, dokumen perjalanan, status pembayaran bertahap, dan
            timeline persiapan keberangkatan sedang kami siapkan.
          </p>
        </div>
      </div>

      <div className="p-5 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          href={`/paket/${booking.package_slug}`}
          className="w-full sm:w-auto text-center text-xs font-semibold text-emerald-dark border border-emerald-dark/30 hover:border-emerald-dark hover:bg-emerald-dark/5 rounded-xl px-5 py-2.5 transition-colors"
        >
          Lihat Paket Ini
        </Link>
        <Link
          href="/dashboard/bookings"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs font-semibold text-white bg-emerald-dark hover:bg-emerald-deep rounded-xl px-5 py-2.5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Pesanan Saya
        </Link>
      </div>
    </div>
  );
}

export default function BookingDetail({ id }) {
  const booking = useBookingByCode(id);

  if (!booking) {
    return (
      <div className="bg-ivory-card rounded-2xl border border-black/5 p-12 text-center space-y-3 shadow-xs">
        <h1 className="text-lg font-bold text-gray-900">Pesanan Tidak Ditemukan</h1>
        <p className="text-xs text-gray-500">
          Kode <span className="font-mono font-semibold">{id}</span> belum ada di
          daftar pesanan Anda.
        </p>
        <Link
          href="/dashboard/bookings"
          className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-dark hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Pesanan Saya
        </Link>
      </div>
    );
  }

  const d = booking.detail ?? {};
  const penuh = d.skema === "penuh";

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 flex-wrap">
        <Link
          href="/dashboard"
          className="hover:text-emerald-dark transition-colors"
        >
          Dashboard
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <Link
          href="/dashboard/bookings"
          className="hover:text-emerald-dark transition-colors"
        >
          Pesanan Saya
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-gray-900 font-medium font-mono">{booking.code}</span>
      </nav>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            {booking.package_title}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            {booking.travel_name} · {booking.pax} Peserta · {booking.date}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Kartu label="Nomor Booking" value={booking.code} mono />
        <Kartu label="Total Harga" value={booking.price} />
      </div>

      {d.jamaah ? (
        <>
          <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-gray-900">Jadwal Pembayaran</h2>
            <div className="space-y-2">
              <Baris label="Total biaya paket" value={rp(d.total)} />
              <Baris label="Cashback" value={`-${rp(d.cashback)}`} />
              <Baris
                label={penuh ? "Pembayaran lunas" : `Uang muka (${d.persen}%)`}
                value={rp(d.dp)}
                strong
              />
              {!penuh && (
                <>
                  <Baris
                    label={`Sisa dicicil (${d.tenor} bln)`}
                    value={rp(d.sisa)}
                  />
                  <Baris
                    label="Angsuran per bulan"
                    value={`${rp(d.angsuran)}/bln`}
                  />
                </>
              )}
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-black/5 text-xs">
              {d.metode === "tunai" ? (
                <>
                  <Store className="w-4 h-4 text-emerald-dark" />
                  <span className="text-gray-500">Tunai di kantor travel</span>
                </>
              ) : (
                <>
                  <Landmark className="w-4 h-4 text-emerald-dark" />
                  <span className="text-gray-500">Transfer</span>
                  <span className="font-mono font-bold text-gray-900">
                    {d.rekening_number}
                  </span>
                  <span className="text-gray-400">a.n. {d.rekening_holder}</span>
                  <button
                    type="button"
                    aria-label="Salin nomor rekening"
                    onClick={() =>
                      navigator.clipboard
                        ?.writeText(String(d.rekening_number).replace(/\s/g, ""))
                        .catch(() => {})
                    }
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-dark hover:underline cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    Salin
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-2.5">
            <h2 className="text-sm font-bold text-gray-900">
              Data Jamaah ({booking.pax})
            </h2>
            <div className="divide-y divide-black/5">
              {d.jamaah.map((j, i) => (
                <div
                  key={i}
                  className="py-2.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 truncate">
                      {i + 1}. {j.nama || "(tanpa nama)"}
                    </p>
                    <p className="text-[11px] text-gray-500">
                      {j.jenis_kelamin} · {j.hubungan}
                      {j.telepon ? ` · ${j.telepon}` : ""}
                    </p>
                  </div>
                  {j.catatan && (
                    <span className="text-[10px] text-gray-400 text-right max-w-[45%] leading-relaxed">
                      {j.catatan}
                    </span>
                  )}
                </div>
              ))}
            </div>
            {d.catatan_travel && (
              <p className="text-[11px] text-gray-500 bg-ivory rounded-xl px-3 py-2 leading-relaxed">
                <span className="font-semibold">Catatan untuk travel:</span>{" "}
                {d.catatan_travel}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Kartu
              label="Tagihan Hari Ini"
              value={rp(d.dp)}
            />
            <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs">
              <span className="text-[11px] text-gray-500 font-medium uppercase tracking-wider block">
                Keberangkatan
              </span>
              <span className="text-base font-bold text-emerald-dark mt-1 block">
                {d.departure_date ?? "Menunggu jadwal"}
              </span>
              <span className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                <Wallet className="w-3 h-3" />
                {d.departure_city}
                {d.airline ? ` · ${d.airline}` : ""}
              </span>
            </div>
          </div>
        </>
      ) : (
        <ComingSoon booking={booking} />
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href={`/paket/${booking.package_slug}`}
          className="flex-1 text-center text-xs font-semibold text-emerald-dark border border-emerald-dark/30 hover:border-emerald-dark hover:bg-emerald-dark/5 rounded-xl px-5 py-2.5 transition-colors"
        >
          Lihat Paket Ini
        </Link>
        <Link
          href="/dashboard/bookings"
          className="flex-1 inline-flex items-center justify-center gap-2 text-xs font-semibold text-white bg-emerald-dark hover:bg-emerald-deep rounded-xl px-5 py-2.5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Pesanan Saya
        </Link>
      </div>
    </div>
  );
}
