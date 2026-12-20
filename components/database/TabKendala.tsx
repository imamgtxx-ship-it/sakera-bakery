"use client";
import { useState } from "react";
import { Kendala } from "@/lib/storage";

export default function TabKendala({
  data, onTambah, onHapus, modeEdit, filterBulan
}: {
  data: Kendala[];
  onTambah: (d: Kendala) => void;
  onHapus: (id: number) => void;
  modeEdit: boolean;
  filterBulan: string;
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ tanggal: new Date().toISOString().slice(0, 10), keterangan: "" });

  function submit() {
    if (!form.keterangan.trim()) return;
    const baseId = data.length > 0 ? Math.max(...data.map((d) => d.id)) + 1 : 1;
    onTambah({ id: baseId, tanggal: form.tanggal, keterangan: form.keterangan });
    setForm({ tanggal: new Date().toISOString().slice(0, 10), keterangan: "" });
    setShowForm(false);
  }

  const filtered = filterBulan ? data.filter((d) => d.tanggal.startsWith(filterBulan)) : data;

  return (
    <div className="relative">
      <div className="p-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-slate-800 text-sm">Catatan Evaluasi Harian</h3>
                  </div>
        <button 
          type="button"
          onClick={() => setShowForm(!showForm)} 
          className="text-sm px-4 py-2 rounded-lg bg-slate-700 text-white hover:bg-slate-800 font-medium"
        >
          {showForm ? "Batal" : "+ Tambah Catatan"}
        </button>
      </div>

      {showForm && (
        <div className="relative z-50 p-5 border-b border-slate-200 bg-slate-100">
          <div className="flex flex-col md:flex-row gap-3">
            <input 
              type="date" 
              value={form.tanggal} 
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })} 
              className="px-3 py-2 rounded border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 bg-white" 
            />
            <input 
              type="text" 
              placeholder="" 
              value={form.keterangan} 
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })} 
              className="flex-1 px-3 py-2 rounded border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 bg-white" 
            />
            <button 
              type="button"
              onClick={submit} 
              className="px-6 py-2 rounded bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 disabled:opacity-50"
            >
              Simpan
            </button>
          </div>
        </div>
      )}

      {data.length === 0 ? (
        <div className="p-12 text-center text-slate-400"><div className="text-5xl mb-3">📝</div><div className="text-sm">Belum ada catatan kendala.</div></div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center text-slate-400"><div className="text-5xl mb-3">🔍</div><div className="text-sm">Tidak ada catatan di bulan {filterBulan}</div></div>
      ) : (
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-6 py-3 font-semibold text-slate-600 w-32">Tanggal</th>
              <th className="text-left px-6 py-3 font-semibold text-slate-600">Catatan Kejadian</th>
              {modeEdit && <th className="text-center px-6 py-3 font-semibold text-slate-600 w-24">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {[...filtered].reverse().map((d) => (
              <tr key={d.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-6 py-3 text-slate-800 font-medium">{d.tanggal}</td>
                <td className="px-6 py-3 text-slate-600">{d.keterangan}</td>
                {modeEdit && (
                  <td className="px-6 py-3 text-center">
                    <button type="button" onClick={() => onHapus(d.id)} className="text-xs px-3 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200">Hapus</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}


