"use client";
import { useState } from "react";
import { Operasional } from "@/lib/storage";

export default function TabOperasional({
  data, onTambah, onHapus, modeEdit, filterBulan
}: {
  data: Operasional[];
  onTambah: (d: Operasional) => void;
  onHapus: (id: number) => void;
  modeEdit: boolean;
  filterBulan: string;
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    tanggal: new Date().toISOString().slice(0, 10),
    keterangan: "",
    total: ""
  });

  function submit() {
    if (!form.keterangan || !form.total) return;
    const baseId = data.length > 0 ? Math.max(...data.map((d) => d.id)) + 1 : 1;
    onTambah({
      id: baseId,
      tanggal: form.tanggal,
      kategori: "-", // Diisi strip karena kolom kategori dihilangkan
      keterangan: form.keterangan,
      total: Number(form.total)
    });
    setForm({ tanggal: new Date().toISOString().slice(0, 10), keterangan: "", total: "" });
    setShowForm(false);
  }

  const filtered = filterBulan ? data.filter((d) => d.tanggal.startsWith(filterBulan)) : data;
  const grandTotal = filtered.reduce((s, d) => s + d.total, 0);

  return (
    <div>
      <div className="p-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
        <h3 className="font-semibold text-slate-800 text-sm">Biaya Operasional</h3>
        <button onClick={() => setShowForm(!showForm)} className="text-sm px-4 py-2 rounded-lg bg-amber-500 text-white hover:bg-amber-600 font-medium">
          {showForm ? "Batal" : "+ Tambah Biaya"}
        </button>
      </div>

      {showForm && (
        <div className="p-5 border-b border-slate-200 bg-amber-50">
          <div className="flex flex-col md:flex-row gap-3">
            <input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} className="px-3 py-2 rounded border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            <input type="text" placeholder="Keterangan" value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} className="flex-1 px-3 py-2 rounded border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            <input type="number" placeholder="Total Biaya (Rp)" value={form.total} onChange={(e) => setForm({ ...form, total: e.target.value })} className="w-full md:w-48 px-3 py-2 rounded border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            <button onClick={submit} className="px-6 py-2 rounded bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 disabled:opacity-50">Simpan</button>
          </div>
        </div>
      )}

      {data.length === 0 ? (
        <div className="p-12 text-center text-slate-400"><div className="text-5xl mb-3">💸</div><div className="text-sm">Belum ada data biaya operasional.</div></div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center text-slate-400"><div className="text-5xl mb-3">🔍</div><div className="text-sm">Tidak ada biaya di bulan {filterBulan}</div></div>
      ) : (
        <>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-6 py-3 font-semibold text-slate-600">Tanggal</th>
                <th className="text-left px-6 py-3 font-semibold text-slate-600">Keterangan</th>
                <th className="text-right px-6 py-3 font-semibold text-slate-600">Total</th>
                {modeEdit && <th className="text-center px-6 py-3 font-semibold text-slate-600">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {[...filtered].reverse().map((d) => (
                <tr key={d.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-6 py-3 text-slate-600">{d.tanggal}</td>
                  <td className="px-6 py-3 text-slate-800 font-medium">{d.keterangan}</td>
                  <td className="px-6 py-3 text-right font-medium text-slate-800">Rp {d.total.toLocaleString("id-ID")}</td>
                  {modeEdit && (
                    <td className="px-6 py-3 text-center">
                      <button onClick={() => onHapus(d.id)} className="text-xs px-3 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200">Hapus</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-between text-sm">
            <span className="text-slate-600">{filterBulan ? `Total bulan ${filterBulan}` : "Total semua data"}</span>
            <span className="font-bold text-slate-800">Rp {grandTotal.toLocaleString("id-ID")}</span>
          </div>
        </>
      )}
    </div>
  );
}

