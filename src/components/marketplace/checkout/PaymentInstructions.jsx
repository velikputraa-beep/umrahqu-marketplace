"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  Check,
  ClipboardCheck,
  Cloud,
  CloudOff,
  Copy,
  FileUp,
  Radio,
  Users,
} from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { METODE_TUNAI, REKENING_DEMO, SKEMA_CICILAN, rp } from "@/data/checkout";

const TIMELINE = [
  { icon: BadgeCheck, label: "Booking Dibuat", note: "Selesai", done: true },
  {
    icon: FileUp,
    label: "Verifikasi Pembayaran",
    note: "Menunggu bukti transfer",
    current: true,
  },
  { icon: ClipboardCheck, label: "Konfirmasi Travel", note: "Menunggu" },
  { icon: Users, label: "Jamaah Terdaftar", note: "Menunggu" },
];

function Baris({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold text-gray-800 text-right">{value}</span>
    </div>
  );
}

export default function PaymentInstructions({ booking, calc, plan, connection }) {
  const [copied, setCopied] = useState(false);
  const [bukti, setBukti] = useState("");

  const rekening =
    REKENING_DEMO.find((r) => r.id === plan.rekeningId) ?? REKENING_DEMO[0];
  const cicilan = plan.skema === SKEMA_CICILAN;
  const tunai = plan.metode === METODE_TUNAI;

  const salinKode = async () => {
    try {
      await navigator.clipboard.writeText(booking.code);
    } catch {
      // Clipboard diblokir — kode tetap tampil di layar.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const jatuhTempo = new Date(
    new Date(booking.created_at).getTime() + 2 * 24 * 60 * 60 * 1000
  ).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Sukses */}
      <div className="bg-ivory-card rounded-2xl border border-black/5 p-6 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            <span className="w-11 h-11 rounded-2xl bg-emerald-dark/10 text-emerald-dark flex items-center justify-center shrink-0">
              <Check className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Pesanan Berhasil Dibuat
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {booking.package_title} · {booking.travel_name}
              </p>
            </div>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        <div className="flex items-center justify-between gap-3 p-4 bg-ivory rounded-2xl flex-wrap">
          <div className="min-w-0">
            <span className="text-[10px] font-bold tracking-wider text-gray-500 uppercase block">
              Nomor Booking
            </span>
            <span className="block text-lg font-bold font-mono text-emerald-dark truncate">
              {booking.code}
            </span>
          </div>
          <button
            type="button"
            onClick={salinKode}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-2 rounded-lg bg-emerald-dark text-white hover:bg-emerald-deep transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Tersalin" : "Salin Kode"}
          </button>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
            connection === "online" ? "text-emerald-dark" : "text-amber-700"
          }`}
        >
          {connection === "online" ? (
            <Radio className="w-3.5 h-3.5" />
          ) : (
            <CloudOff className="w-3.5 h-3.5" />
          )}
          {connection === "online"
            ? "Tersimpan & dipantau real-time dari database"
            : "Tersimpan di perangkat ini — database belum terjangkau"}
        </div>
      </div>

      {/* Instruksi */}
      <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-gray-900">
          {tunai ? "Instruksi Pembayaran Tunai" : "Instruksi Transfer"}
        </h3>

        {tunai ? (
          <p className="text-xs text-gray-600 leading-relaxed">
            Datangi kantor <strong>{booking.travel_name}</strong> dan sebutkan
            kode booking di atas. Bayar uang muka{" "}
            <strong>{rp(calc.dp)}</strong> paling lambat {jatuhTempo}.
          </p>
        ) : (
          <>
            <div className="flex items-center gap-3 p-4 border border-black/10 bg-white rounded-2xl">
              <span className="w-9 h-9 rounded-xl bg-ivory text-gray-500 flex items-center justify-center shrink-0">
                <Building2 className="w-4.5 h-4.5" />
              </span>
              <div className="min-w-0">
                <span className="text-xs font-bold text-gray-900 block">
                  {rekening.bank_full}
                </span>
                <span className="text-sm font-bold font-mono text-emerald-dark">
                  {rekening.number}
                </span>
                <span className="block text-[11px] text-gray-500">
                  a.n. {rekening.holder}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Baris label="Nominal transfer" value={rp(calc.dp)} />
              <Baris
                label="Berita transfer wajib diisi"
                value={booking.code}
              />
              <div className="flex items-center gap-2 text-xs">
                <CalendarClock className="w-3.5 h-3.5 text-amber-600" />
                <span className="text-gray-500">Bayar sebelum</span>
                <span className="font-semibold text-gray-800">{jatuhTempo}</span>
              </div>
            </div>
          </>
        )}

        <div className="space-y-2 border-t border-black/5 pt-4">
          <span className="text-[11px] font-bold tracking-wider text-gray-500 uppercase block">
            Rincian Tagihan
          </span>
          <Baris label="Total biaya paket" value={rp(calc.total)} />
          <Baris label="Cashback" value={`-${rp(calc.cashback)}`} />
          <Baris
            label={cicilan ? "Uang muka dibayar kini" : "Lunas dibayar kini"}
            value={rp(calc.dp)}
          />
          {cicilan && (
            <>
              <Baris label="Sisa dicicil" value={rp(calc.sisa)} />
              <Baris
                label={`Angsuran ${plan.tenor} bulan`}
                value={`${rp(calc.angsuran)}/bln`}
              />
            </>
          )}
        </div>
      </div>

      {/* Unggah bukti */}
      <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-2.5">
        <h3 className="text-sm font-bold text-gray-900">Unggah Bukti Transaksi</h3>
        <label className="flex items-center justify-between gap-3 p-3.5 border border-dashed border-black/15 bg-white rounded-2xl cursor-pointer hover:border-emerald-dark transition-colors">
          <span className="inline-flex items-center gap-2 text-xs text-gray-600 min-w-0">
            <FileUp className="w-4 h-4 text-emerald-dark shrink-0" />
            <span className="truncate">
              {bukti || "Pilih file PNG/JPG/PDF bukti transfer"}
            </span>
          </span>
          <span className="text-[11px] font-semibold text-emerald-dark shrink-0">
            Telusuri
          </span>
          <input
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => setBukti(e.target.files?.[0]?.name ?? "")}
          />
        </label>
        <p className="text-[11px] text-gray-400 leading-relaxed">
          Prototipe: berkas hanya dibaca namanya, tidak dikirim ke mana-mana.
        </p>
      </div>

      {/* Timeline */}
      <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-gray-900 mb-4">
          Progres Pesanan
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {TIMELINE.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="space-y-1.5 text-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center mx-auto ${
                    s.done
                      ? "bg-emerald-dark text-white"
                      : s.current
                        ? "bg-gold text-stone-950 ring-4 ring-gold/20"
                        : "bg-gray-200 text-gray-500"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-gray-900 block">
                  {s.label}
                </span>
                <span
                  className={`text-[10px] font-medium block ${
                    s.done
                      ? "text-emerald-dark"
                      : s.current
                        ? "text-amber-700"
                        : "text-gray-400"
                  }`}
                >
                  {s.note}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Jamaah */}
      <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-gray-900">
          Data Jamaah ({booking.pax})
        </h3>
        <div className="divide-y divide-black/5">
          {(booking.detail?.jamaah ?? []).map((j, i) => (
            <div key={i} className="py-2.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-900 truncate">
                  {i + 1}. {j.nama}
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
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          href={`/dashboard/bookings/${booking.code}`}
          className="inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-emerald-dark hover:bg-emerald-deep rounded-xl px-5 py-3 transition-colors"
        >
          Lihat Detail Pesanan
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/tracking"
          className="inline-flex items-center justify-center gap-2 text-sm font-bold text-emerald-dark border border-emerald-dark/30 hover:border-emerald-dark hover:bg-emerald-dark/5 rounded-xl px-5 py-3 transition-colors"
        >
          Lacak Pesanan
        </Link>
      </div>
    </div>
  );
}
