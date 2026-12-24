// Konstanta & kalkulasi alur pembayaran checkout.
// Semua angka diturunkan dari price_raw / cashback_raw di dummy.js — tidak ada angka karangan.

export const SKEMA_CICILAN = "cicilan";
export const SKEMA_PENUH = "penuh";

export const MIN_DP = 700000;
export const DP_QUICK = [10, 20, 30, 40, 50];
export const TENORS = [12, 24, 36];
export const TENOR_DEFAULT = 24;

export const METODE_TRANSFER = "transfer";
export const METODE_TUNAI = "tunai";

export const MAX_JAMAH = 20;

// Nomor rekening di bawah ini PLACEHOLDER prototipe marketplace.
// Bukan rekening pembayaran sungguhan — jangan dipakai untuk transaksi nyata.
export const REKENING_DEMO = [
  {
    id: "bsi",
    bank: "BSI",
    bank_full: "Bank Syariah Indonesia (BSI)",
    number: "7102 3456 01",
    holder: "PT. AN-NAHL INTERNASIONAL",
    tag: "UTAMA",
  },
  {
    id: "bri",
    bank: "BRI",
    bank_full: "Bank Rakyat Indonesia (BRI)",
    number: "0062 1198 45",
    holder: "PT. AN-NAHL INTERNASIONAL",
    tag: null,
  },
];

export const rupiah = (n) => Math.round(Number(n) || 0).toLocaleString("id-ID");
export const rp = (n) => `Rp ${rupiah(n)}`;

export function parseRupiah(input) {
  const digits = String(input ?? "").replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

/**
 * Menghitung skema pembayaran dari total biaya paket.
 * cashback dipotong dari total (sama seperti production: cashback tampil sebagai baris negatif).
 */
export function hitungPembayaran({
  total,
  cashback = 0,
  dp,
  tenor = TENOR_DEFAULT,
  skema = SKEMA_CICILAN,
}) {
  const tagihan = Math.max(0, total - cashback);
  const penuh = skema === SKEMA_PENUH;

  // Bayar penuh = seluruh tagihan lunas hari ini, tanpa tenor.
  // Cicilan: nominal tidak di-clamp ke MIN_DP supaya ringkasan jujur mengikuti input;
  // input di bawah minimal dikunci oleh dpValid di halaman checkout.
  const dpEfektif = penuh ? tagihan : Math.max(0, Math.min(dp, tagihan));
  const sisa = Math.max(0, tagihan - dpEfektif);
  const bulan = penuh ? 0 : tenor;

  return {
    total,
    cashback,
    tagihan,
    dp: dpEfektif,
    persen: tagihan ? Math.round((dpEfektif / tagihan) * 1000) / 10 : 0,
    sisa,
    tenor: bulan,
    angsuran: bulan ? Math.round(sisa / bulan) : 0,
  };
}

export function tanggalIndo(date = new Date()) {
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function bulanIndo(date = new Date()) {
  const raw = date.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}
