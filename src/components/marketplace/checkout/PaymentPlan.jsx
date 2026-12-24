"use client";

import {
  DP_QUICK,
  MIN_DP,
  SKEMA_CICILAN,
  SKEMA_PENUH,
  TENORS,
  parseRupiah,
  rp,
  rupiah,
} from "@/data/checkout";

function Toggle({ active, title, pill, desc, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex-1 text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
        active
          ? "border-emerald-dark bg-emerald-dark/5 ring-1 ring-emerald-dark/20"
          : "border-black/10 bg-white hover:border-emerald-dark/50"
      }`}
    >
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-bold text-gray-900">{title}</span>
        <span
          className={`text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded ${
            active
              ? "bg-emerald-dark text-white"
              : "bg-ivory text-gray-500 border border-black/10"
          }`}
        >
          {pill}
        </span>
      </div>
      <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">{desc}</p>
    </button>
  );
}

export default function PaymentPlan({ tagihan, plan, patch, calc }) {
  const setDp = (raw) => patch({ dpText: rupiah(parseRupiah(raw)) });

  return (
    <div className="space-y-6">
      {/* Skema Pembayaran */}
      <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-gray-900">Skema Pembayaran</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <Toggle
            active={plan.skema === SKEMA_CICILAN}
            onClick={() => patch({ skema: SKEMA_CICILAN })}
            title="Cicilan Fleksibel"
            pill="MIN. DP RP 700.000"
            desc="Bayar uang muka terlebih dahulu, sisa pembayaran dicicil tiap bulan."
          />
          <Toggle
            active={plan.skema === SKEMA_PENUH}
            onClick={() => patch({ skema: SKEMA_PENUH })}
            title="Bayar Penuh"
            pill="SEKALI BAYAR"
            desc="Satu kali pembayaran langsung lunas tanpa kewajiban cicilan bulanan."
          />
        </div>
      </div>

      {/* Nominal Uang Muka */}
      {plan.skema === SKEMA_CICILAN && (
        <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              Nominal Uang Muka (DP)
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Tentukan besaran uang muka (minimal {rp(MIN_DP)}) untuk mengamankan
              kursi Anda.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="dp-input"
              className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block"
            >
              Besaran Uang Muka
            </label>
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 focus-within:border-emerald-dark transition-colors">
              <span className="text-sm font-semibold text-gray-400">Rp</span>
              <input
                id="dp-input"
                type="text"
                inputMode="numeric"
                aria-label="Nominal uang muka terformat rupiah"
                value={plan.dpText}
                onChange={(e) => setDp(e.target.value)}
                placeholder="0"
                className="flex-1 py-3 bg-transparent text-sm font-bold text-gray-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-emerald-dark">
                {calc.persen}% Persentase DP
              </span>
              <span className="text-gray-400">
                {calc.persen}% dari {rp(tagihan)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-gray-600 block">
              Pilihan Cepat DP:
            </span>
            <div className="flex flex-wrap gap-2">
              {DP_QUICK.map((pct) => {
                const nominal = Math.round((tagihan * pct) / 100);
                return (
                  <button
                    key={pct}
                    type="button"
                    aria-pressed={calc.dp === nominal}
                    onClick={() => patch({ dpText: rupiah(nominal) })}
                    className="text-[11px] font-semibold px-3 py-1.5 rounded-full border border-black/10 bg-white text-gray-600 hover:border-emerald-dark hover:text-emerald-dark transition-colors cursor-pointer"
                  >
                    {pct}% · {rp(nominal)}
                  </button>
                );
              })}
            </div>
          </div>

          {calc.dp < MIN_DP && (
            <p className="text-[11px] font-semibold text-red-600">
              Uang muka minimal {rp(MIN_DP)}.
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-ivory rounded-xl p-3">
              <span className="text-[10px] text-gray-500 uppercase tracking-wider block">
                Sisa Pelunasan
              </span>
              <span className="text-sm font-bold text-gray-900 mt-0.5 block">
                {rp(calc.sisa)}
              </span>
            </div>
            <div className="bg-ivory rounded-xl p-3">
              <span className="text-[10px] text-gray-500 uppercase tracking-wider block">
                Dicicil
              </span>
              <span className="text-sm font-bold text-gray-900 mt-0.5 block">
                {plan.tenor} bulan
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tenor Cicilan */}
      {plan.skema === SKEMA_CICILAN && (
        <div className="bg-ivory-card rounded-2xl border border-black/5 p-5 shadow-xs space-y-3">
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              Pilihan Tenor Cicilan
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Pilih jangka waktu pelunasan sisa biaya paket.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TENORS.map((t) => {
              const active = plan.tenor === t;
              const angsuran = Math.round(calc.sisa / t);
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={active}
                  onClick={() => patch({ tenor: t })}
                  className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                    active
                      ? "border-emerald-dark bg-emerald-dark/5 ring-1 ring-emerald-dark/20"
                      : "border-black/10 bg-white hover:border-emerald-dark/50"
                  }`}
                >
                  <span
                    className={`block text-base font-bold ${
                      active ? "text-emerald-dark" : "text-gray-900"
                    }`}
                  >
                    {t} Bulan
                  </span>
                  <span className="block text-[11px] text-gray-500 mt-1 leading-relaxed">
                    Estimasi angsuran:
                    <span className="font-bold text-gray-800"> {rp(angsuran)}</span>
                    /bln
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
