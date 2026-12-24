"use client";

import Link from "next/link";
import { ShieldCheck, Wallet } from "lucide-react";
import { METODE_TUNAI, SKEMA_CICILAN, rp } from "@/data/checkout";

function Row({ label, value, accent, negative }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-gray-500">{label}</span>
      <span
        className={`font-semibold text-right ${
          negative
            ? "text-emerald-dark"
            : accent
              ? "text-gray-900"
              : "text-gray-800"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export default function PaymentSummary({ paket, count, calc, plan }) {
  const cicilan = plan.skema === SKEMA_CICILAN;

  return (
    <div className="sticky top-24 bg-ivory-card rounded-2xl border border-black/5 p-6 space-y-4 shadow-sm">
      <h2 className="text-sm font-bold text-gray-900">Ringkasan Pembayaran</h2>

      <div className="space-y-1">
        <Link
          href={`/travel/${paket.travel_slug}`}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-dark hover:underline"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {paket.travel_name}
        </Link>
        <p className="text-xs font-bold text-gray-800 leading-snug">
          {paket.title}
        </p>
      </div>

      <div className="space-y-2 text-xs border-t border-black/5 pt-4">
        <Row label="Harga paket" value={rp(paket.price_raw)} />
        <Row label="Jumlah jamaah" value={`${count} orang`} />
        <Row label="Total biaya paket" value={rp(calc.total)} accent />
        <Row label="Cashback" value={`-${rp(calc.cashback)}`} negative />
      </div>

      <div className="space-y-2 text-xs border-t border-black/5 pt-4">
        <Row
          label={cicilan ? `Uang muka (${calc.persen}%)` : "Pembayaran lunas"}
          value={rp(calc.dp)}
        />
        {cicilan && (
          <>
            <Row label={`Sisa dicicil (${plan.tenor} bln)`} value={rp(calc.sisa)} />
            <Row
              label="Angsuran per bulan"
              value={`${rp(calc.angsuran)}/bln`}
            />
          </>
        )}
        <Row
          label="Metode"
          value={plan.metode === METODE_TUNAI ? "Tunai di kantor" : "Transfer bank"}
        />
      </div>

      <div className="rounded-2xl bg-emerald-deep p-4 space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold tracking-wider text-emerald-100/70 uppercase">
            Tagihan {cicilan ? "Uang Muka" : "Pembayaran"}
          </span>
          <Wallet className="w-3.5 h-3.5 text-gold" />
        </div>
        <span className="text-[11px] text-emerald-100/60 block">Hari Ini</span>
        <span className="block text-xl font-bold text-gold">{rp(calc.dp)}</span>
        <p className="text-[10px] text-emerald-100/60 leading-relaxed mt-1">
          Dibayar pertama untuk mengonfirmasi pesanan.
        </p>
      </div>

      <p className="text-[11px] text-gray-400 leading-relaxed">
        Pemesanan resmi langsung ke pihak travel. Marketplace ini prototipe —
        tidak ada dana yang benar-benar dipindahkan.
      </p>
    </div>
  );
}
