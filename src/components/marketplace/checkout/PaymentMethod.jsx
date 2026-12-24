"use client";

import { useState } from "react";
import { Building2, Check, Copy, Store, Landmark } from "lucide-react";
import { METODE_TRANSFER, METODE_TUNAI, REKENING_DEMO } from "@/data/checkout";

function Method({ active, icon: Icon, title, pill, desc, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`w-full flex items-start gap-3 p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
        active
          ? "border-emerald-dark bg-emerald-dark/5 ring-1 ring-emerald-dark/20"
          : "border-black/10 bg-white hover:border-emerald-dark/50"
      }`}
    >
      <span
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
          active ? "bg-emerald-dark text-white" : "bg-ivory text-gray-500"
        }`}
      >
        <Icon className="w-4.5 h-4.5" />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-bold text-gray-900">{title}</span>
          {pill && (
            <span className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-gold text-stone-950">
              {pill}
            </span>
          )}
        </span>
        <span className="block text-[11px] text-gray-500 mt-1 leading-relaxed">
          {desc}
        </span>
      </span>
    </button>
  );
}

export default function PaymentMethod({ plan, patch, travelName }) {
  const [copied, setCopied] = useState(null);

  const rekening =
    REKENING_DEMO.find((r) => r.id === plan.rekeningId) ?? REKENING_DEMO[0];

  const salin = async (value, id) => {
    try {
      await navigator.clipboard.writeText(value.replace(/\s/g, ""));
    } catch {
      // Clipboard diblokir browser — nomor tetap bisa dibaca/disalini manual.
    }
    setCopied(id);
    setTimeout(() => setCopied(null), 1600);
  };

  return (
    <div className="space-y-6">
      <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-3">
        <div>
          <h3 className="text-sm font-bold text-gray-900">Metode Pembayaran</h3>
          <p className="text-[11px] text-gray-500 mt-0.5">
            Pilih jalur transaksi pembayaran yang Anda kehendaki.
          </p>
        </div>

        <div className="space-y-3">
          <Method
            active={plan.metode === METODE_TRANSFER}
            icon={Landmark}
            onClick={() => patch({ metode: METODE_TRANSFER })}
            title="Transfer Bank (Verifikasi Manual)"
            pill="REKOMENDASI"
            desc="Transfer ke rekening bank resmi travel, lalu unggah bukti transaksi."
          />
          <Method
            active={plan.metode === METODE_TUNAI}
            icon={Store}
            onClick={() => patch({ metode: METODE_TUNAI })}
            title="Tunai / Bayar di Kantor"
            desc="Pembayaran langsung secara tunai ke kantor operasional travel setelah konfirmasi."
          />
        </div>
      </div>

      {plan.metode === METODE_TRANSFER && (
        <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h3 className="text-sm font-bold text-gray-900">
              Pilih Rekening Tujuan
            </h3>
            <span className="text-[11px] text-gray-500">
              {REKENING_DEMO.length} rekening terdaftar
            </span>
          </div>

          <div className="space-y-2.5">
            {REKENING_DEMO.map((r) => {
              const active = r.id === plan.rekeningId;
              return (
                <div
                  key={r.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={active}
                  onClick={() => patch({ rekeningId: r.id })}
                  onKeyDown={(e) =>
                    (e.key === "Enter" || e.key === " ") &&
                    patch({ rekeningId: r.id })
                  }
                  className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-colors ${
                    active
                      ? "border-emerald-dark bg-emerald-dark/5 ring-1 ring-emerald-dark/20"
                      : "border-black/10 bg-white hover:border-emerald-dark/50"
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      active
                        ? "bg-emerald-dark text-white"
                        : "bg-ivory text-gray-500"
                    }`}
                  >
                    <Building2 className="w-4.5 h-4.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-900">
                        {r.bank}
                      </span>
                      {r.tag && (
                        <span className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-ivory text-gray-600 border border-black/10">
                          {r.tag}
                        </span>
                      )}
                    </span>
                    <span className="block text-[11px] text-gray-500">
                      {r.bank_full}
                    </span>
                    <span className="block text-sm font-bold font-mono text-emerald-dark mt-1">
                      {r.number}
                    </span>
                    <span className="block text-[11px] text-gray-500 mt-0.5">
                      a.n. {r.holder}
                    </span>
                  </span>
                  <button
                    type="button"
                    description="Salin nomor rekening"
                    aria-label={`Salin nomor rekening ${r.bank}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      salin(r.number, r.id);
                    }}
                    className="shrink-0 inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-lg border border-black/10 bg-white text-gray-600 hover:border-emerald-dark hover:text-emerald-dark transition-colors cursor-pointer"
                  >
                    {copied === r.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-dark" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copied === r.id ? "Tersalin" : "Salin"}
                  </button>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 leading-relaxed">
            Nomor rekening di atas adalah data prototipe. Tidak ada transaksi
            nyata yang diproses di marketplace ini.
          </p>
        </div>
      )}

      {plan.metode === METODE_TUNAI && (
        <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-1.5">
          <h3 className="text-sm font-bold text-gray-900">Lokasi Pembayaran</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            Pembayaran tunai dilakukan di kantor <strong>{travelName}</strong>{" "}
            setelah pesanan dikonfirmasi. Bawa kode booking Anda saat datang.
          </p>
        </div>
      )}

      <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-1.5">
        <label
          htmlFor="catatan-travel"
          className="text-xs font-semibold text-gray-700 block"
        >
          Catatan Tambahan untuk Travel (opsional)
        </label>
        <textarea
          id="catatan-travel"
          rows={3}
          value={plan.catatan}
          onChange={(e) => patch({ catatan: e.target.value })}
          placeholder="Contoh: butuh kursi roda, makan rendah garam..."
          className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-emerald-dark transition-colors resize-none"
        />
        <p className="text-[11px] text-gray-400 leading-relaxed">
          Catatan ini tersimpan bersama pesanan dan dapat dibaca staf
          operasional travel.
        </p>
      </div>
    </div>
  );
}
