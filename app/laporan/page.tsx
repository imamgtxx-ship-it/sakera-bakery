"use client";
import { useState, useEffect } from "react";
import { db, Penjualan, Belanja, Operasional, Kendala, Produksi } from "@/lib/storage";

function formatBulanIndo(ym: string) {
  if (!ym) return "";
  const [y, m] = ym.split("-");
  const nama = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  return `${nama[parseInt(m)-1]} ${y}`;
}

export default function LaporanPage() {
  const [mode, setMode] = useState<"mingguan" | "bulanan">("bulanan");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [profile, setProfile] = useState({ nama: "Sakeera Bakery", sub: "Sistem Manajemen" });

  const [data, setData] = useState<{
    penjualan: Penjualan[];
    belanja: Belanja[];
    ops: Operasional[];
    kendala: Kendala[];
    produksi: Produksi[];
  }>({ penjualan: [], belanja: [], ops: [], kendala: [], produksi: [] });
  const [periodeLabel, setPeriodeLabel] = useState("");

  useEffect(() => {
    const p = db.profile.get();
    if (p) setProfile(p);
  }, []);

  useEffect(() => {
    const allPenjualan = db.penjualan.all();
    const allBelanja = db.belanja.all();
    const allOps = db.operasional.all();
    const allKendala = db.kendala.all();
    const allProduksi = db.produksi.all();

    let filterStart = "";
    let filterEnd = "";

    if (mode === "bulanan") {
      filterStart = selectedMonth + "-01";
      const year = parseInt(selectedMonth.split("-")[0]);
      const month = parseInt(selectedMonth.split("-")[1]);
      const lastDay = new Date(year, month, 0).getDate();
      filterEnd = selectedMonth + "-" + lastDay.toString().padStart(2, "0");
      setPeriodeLabel(formatBulanIndo(selectedMonth));
    } else {
      const parts = selectedDate.split("-");
      const curr = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      const day = curr.getDay();
      const diff = curr.getDate() - day + (day === 0 ? -6 : 1);
      const start = new Date(curr.setDate(diff));
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      const formatLocalDate = (d: Date) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const date = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${date}`;
      };
      filterStart = formatLocalDate(start);
      filterEnd = formatLocalDate(end);

      const startDay = start.getDate();
      const startMonth = start.getMonth();
      const startYear = start.getFullYear();
      const endDay = end.getDate();
      const endMonth = end.getMonth();
      const endYear = end.getFullYear();
      const namaBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
      if (startMonth === endMonth && startYear === endYear) {
        setPeriodeLabel(`${startDay} - ${endDay} ${namaBulan[endMonth]} ${endYear}`);
      } else {
        setPeriodeLabel(`${startDay} ${namaBulan[startMonth]} ${startYear} - ${endDay} ${namaBulan[endMonth]} ${endYear}`);
      }
    }

    const filterTgl = (tgl: string) => tgl >= filterStart && tgl <= filterEnd;

    setData({
      penjualan: allPenjualan.filter(d => filterTgl(d.tanggal)),
      belanja: allBelanja.filter(d => filterTgl(d.tanggal)),
      ops: allOps.filter(d => filterTgl(d.tanggal)),
      kendala: allKendala.filter(d => filterTgl(d.tanggal)),
      produksi: allProduksi.filter(d => filterTgl(d.tanggal)),
    });
  }, [mode, selectedDate, selectedMonth]);

  // ===== HARGA BAHAN (diambil dari harga beli terakhir per bahan) =====
  const allBelanjaForPrice = db.belanja.all();
  function getHargaBahan(namaBahan: string): number {
    const sorted = [...allBelanjaForPrice].sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1));
    const found = sorted.find(b => b.item.toLowerCase() === namaBahan.toLowerCase());
    return found ? (typeof found.harga === "number" ? found.harga : (found.qty > 0 ? found.total / found.qty : 0)) : 0;
  }

  const totalPenjualan = data.penjualan.reduce((s, d) => s + d.total, 0);
  const totalBelanja = data.belanja.reduce((s, d) => s + d.total, 0);
  const totalOps = data.ops.reduce((s, d) => s + d.total, 0);

  // Nilai pemakaian bahan = qty produksi × harga bahan
  const nilaiPemakaianBahan = data.produksi.reduce((s, p) => {
    const harga = getHargaBahan(p.bahan);
    return s + (harga * p.qty);
  }, 0);

  const labaBersih = totalPenjualan - nilaiPemakaianBahan - totalOps;

  const produkTerjual: { [key: string]: { qty: number; total: number } } = {};
  data.penjualan.forEach(p => {
    if (!produkTerjual[p.produk]) produkTerjual[p.produk] = { qty: 0, total: 0 };
    produkTerjual[p.produk].qty += p.qty;
    produkTerjual[p.produk].total += p.total;
  });

  const pemakaianMap: { [key: string]: { qty: number; total: number } } = {};
  data.produksi.forEach(p => {
    if (!pemakaianMap[p.bahan]) pemakaianMap[p.bahan] = { qty: 0, total: 0 };
    pemakaianMap[p.bahan].qty += p.qty;
    pemakaianMap[p.bahan].total += getHargaBahan(p.bahan) * p.qty;
  });

  return (
    <div className="p-8 bg-slate-100 min-h-screen print:bg-white print:p-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <select value={mode} onChange={(e) => setMode(e.target.value as any)} className="px-3 py-2 rounded-lg border border-slate-300 font-medium text-sm">
            <option value="bulanan">Laporan Bulanan</option>
            <option value="mingguan">Laporan Mingguan</option>
          </select>
          {mode === "bulanan" ? (
            <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          ) : (
            <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          )}
        </div>
        <button onClick={() => window.print()} className="bg-amber-500 text-white px-6 py-2 rounded-lg font-bold hover:bg-amber-600 flex items-center gap-2">
          🖨️ Cetak Laporan
        </button>
      </div>

      <div className="bg-white mx-auto max-w-4xl p-10 shadow-lg print:shadow-none print:max-w-none print:w-full print:p-0 border border-slate-200 print:border-none">
        <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
          <h1 className="text-3xl font-bold text-slate-900 uppercase">{profile.nama}</h1>
          <h2 className="text-xl font-semibold text-slate-800 mt-2">
            {mode === "bulanan" ? "Laporan Bulanan" : "Laporan Mingguan"}
          </h2>
          <p className="text-sm text-slate-500 mt-2">Periode: {periodeLabel}</p>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-l-4 border-amber-500 pl-2">Ringkasan Finansial</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500 mb-1">Total Penjualan</div>
              <div className="font-bold text-lg text-slate-800">Rp {totalPenjualan.toLocaleString("id-ID")}</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500 mb-1">Pemakaian Bahan</div>
              <div className="font-bold text-lg text-slate-800">Rp {nilaiPemakaianBahan.toLocaleString("id-ID")}</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500 mb-1">Biaya Ops</div>
              <div className="font-bold text-lg text-slate-800">Rp {totalOps.toLocaleString("id-ID")}</div>
            </div>
            <div className="border border-slate-800 bg-slate-50 rounded-lg p-4">
              <div className="text-xs font-bold text-slate-700 mb-1">Laba Bersih</div>
              <div className="font-bold text-lg text-emerald-700">Rp {labaBersih.toLocaleString("id-ID")}</div>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Catatan: Pemakaian bahan dihitung dari kuantitas bahan yang terpakai pada produksi dikali harga beli bahan. Pembelian bahan (belanja) tidak langsung menjadi beban periode karena masih berupa persediaan.
          </p>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-l-4 border-amber-500 pl-2">Rincian Produk Terjual</h2>
          <table className="w-full text-sm border-collapse border border-slate-300">
            <thead className="bg-slate-100 print:bg-slate-100">
              <tr>
                <th className="border border-slate-300 px-3 py-2 text-left">Nama Produk</th>
                <th className="border border-slate-300 px-3 py-2 text-right">Total Qty</th>
                <th className="border border-slate-300 px-3 py-2 text-right">Total Pendapatan</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(produkTerjual).sort((a,b) => b[1].total - a[1].total).map(([nama, d]) => (
                <tr key={nama}>
                  <td className="border border-slate-300 px-3 py-2">{nama}</td>
                  <td className="border border-slate-300 px-3 py-2 text-right">{d.qty}</td>
                  <td className="border border-slate-300 px-3 py-2 text-right">Rp {d.total.toLocaleString("id-ID")}</td>
                </tr>
              ))}
              <tr className="bg-slate-50 print:bg-slate-50 font-bold">
                <td className="border border-slate-300 px-3 py-2 text-right" colSpan={2}>TOTAL PENJUALAN</td>
                <td className="border border-slate-300 px-3 py-2 text-right">Rp {totalPenjualan.toLocaleString("id-ID")}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-l-4 border-amber-500 pl-2">Rincian Pemakaian Bahan (Produksi)</h2>
          <table className="w-full text-sm border-collapse border border-slate-300">
            <thead className="bg-slate-100 print:bg-slate-100">
              <tr>
                <th className="border border-slate-300 px-3 py-2 text-left">Bahan Baku</th>
                <th className="border border-slate-300 px-3 py-2 text-right">Qty Terpakai</th>
                <th className="border border-slate-300 px-3 py-2 text-right">Nilai Beban</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(pemakaianMap).length === 0 ? (
                <tr><td colSpan={3} className="border border-slate-300 px-3 py-2 text-center text-slate-400">Tidak ada pemakaian bahan</td></tr>
              ) : (
                Object.entries(pemakaianMap).map(([bahan, d]) => (
                  <tr key={bahan}>
                    <td className="border border-slate-300 px-3 py-2">{bahan}</td>
                    <td className="border border-slate-300 px-3 py-2 text-right">{d.qty}</td>
                    <td className="border border-slate-300 px-3 py-2 text-right">Rp {d.total.toLocaleString("id-ID")}</td>
                  </tr>
                ))
              )}
              <tr className="bg-slate-50 print:bg-slate-50 font-bold">
                <td className="border border-slate-300 px-3 py-2 text-right" colSpan={2}>TOTAL PEMAKAIAN BAHAN</td>
                <td className="border border-slate-300 px-3 py-2 text-right">Rp {nilaiPemakaianBahan.toLocaleString("id-ID")}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-l-4 border-amber-500 pl-2">Rincian Pembelian Bahan (Masuk Stok)</h2>
          <table className="w-full text-sm border-collapse border border-slate-300">
            <thead className="bg-slate-100 print:bg-slate-100">
              <tr>
                <th className="border border-slate-300 px-3 py-2 text-left">Tanggal</th>
                <th className="border border-slate-300 px-3 py-2 text-left">Bahan Baku</th>
                <th className="border border-slate-300 px-3 py-2 text-right">Total Biaya</th>
              </tr>
            </thead>
            <tbody>
              {data.belanja.length === 0 ? (
                <tr><td colSpan={3} className="border border-slate-300 px-3 py-2 text-center text-slate-400">Tidak ada data belanja</td></tr>
              ) : (
                data.belanja.map(b => (
                  <tr key={b.id}>
                    <td className="border border-slate-300 px-3 py-2">{b.tanggal}</td>
                    <td className="border border-slate-300 px-3 py-2">{b.item} ({b.qty} {b.satuan})</td>
                    <td className="border border-slate-300 px-3 py-2 text-right">Rp {b.total.toLocaleString("id-ID")}</td>
                  </tr>
                ))
              )}
              <tr className="bg-slate-50 print:bg-slate-50 font-bold">
                <td className="border border-slate-300 px-3 py-2 text-right" colSpan={2}>TOTAL BELANJA (MASUK STOK)</td>
                <td className="border border-slate-300 px-3 py-2 text-right">Rp {totalBelanja.toLocaleString("id-ID")}</td>
              </tr>
            </tbody>
          </table>
          <p className="text-xs text-slate-500 mt-1">Pembelian bahan tidak dihitung sebagai beban periode ini, melainkan sebagai penambah persediaan.</p>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-l-4 border-amber-500 pl-2">Rincian Biaya Operasional</h2>
          <table className="w-full text-sm border-collapse border border-slate-300">
            <thead className="bg-slate-100 print:bg-slate-100">
              <tr>
                <th className="border border-slate-300 px-3 py-2 text-left">Tanggal</th>
                <th className="border border-slate-300 px-3 py-2 text-left">Keterangan</th>
                <th className="border border-slate-300 px-3 py-2 text-right">Total Biaya</th>
              </tr>
            </thead>
            <tbody>
              {data.ops.length === 0 ? (
                <tr><td colSpan={3} className="border border-slate-300 px-3 py-2 text-center text-slate-400">Tidak ada data biaya ops</td></tr>
              ) : (
                data.ops.map(o => (
                  <tr key={o.id}>
                    <td className="border border-slate-300 px-3 py-2">{o.tanggal}</td>
                    <td className="border border-slate-300 px-3 py-2">{o.keterangan}</td>
                    <td className="border border-slate-300 px-3 py-2 text-right">Rp {o.total.toLocaleString("id-ID")}</td>
                  </tr>
                ))
              )}
              <tr className="bg-slate-50 print:bg-slate-50 font-bold">
                <td className="border border-slate-300 px-3 py-2 text-right" colSpan={2}>TOTAL BIAYA OPS</td>
                <td className="border border-slate-300 px-3 py-2 text-right">Rp {totalOps.toLocaleString("id-ID")}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-bold text-slate-800 mb-3 border-l-4 border-slate-400 pl-2">Catatan Evaluasi</h2>
          <table className="w-full text-sm border-collapse border border-slate-300">
            <thead className="bg-slate-50 print:bg-slate-50">
              <tr>
                <th className="border border-slate-300 px-3 py-2 text-left w-32">Tanggal</th>
                <th className="border border-slate-300 px-3 py-2 text-left">Catatan Kejadian / Analisa</th>
              </tr>
            </thead>
            <tbody>
              {data.kendala.length === 0 ? (
                <tr><td colSpan={2} className="border border-slate-300 px-3 py-2 text-center text-slate-400">Tidak ada catatan kendala</td></tr>
              ) : (
                data.kendala.map(k => (
                  <tr key={k.id}>
                    <td className="border border-slate-300 px-3 py-2">{k.tanggal}</td>
                    <td className="border border-slate-300 px-3 py-2">{k.keterangan}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-12 text-center text-xs text-slate-400">
          <p>Laporan ini di-generate secara otomatis oleh Sistem Manajemen {profile.nama}.</p>
        </div>
      </div>
    </div>
  );
}
