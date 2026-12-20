"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, Produk, Penjualan, Belanja, Stok, Operasional } from "@/lib/storage";

export default function Dashboard() {
  const [produk, setProduk] = useState<Produk[]>([]);
  const [penjualan, setPenjualan] = useState<Penjualan[]>([]);
  const [belanja, setBelanja] = useState<Belanja[]>([]);
  const [stok, setStok] = useState<Stok[]>([]);
  const [operasional, setOperasional] = useState<Operasional[]>([]);

  useEffect(() => {
    setProduk(db.produk.all());
    setPenjualan(db.penjualan.all());
    setBelanja(db.belanja.all());
    setStok(db.stok.all());
    setOperasional(db.operasional.all());
  }, []);

  const totalPenjualan = penjualan.reduce((s, d) => s + d.total, 0);
  const totalBelanja = belanja.reduce((s, d) => s + d.total, 0);
  const totalOperasional = operasional.reduce((s, d) => s + d.total, 0);
  const labaBersih = totalPenjualan - totalBelanja - totalOperasional;

  const today = new Date().toISOString().slice(0, 10);
  const penjualanHariIni = penjualan
    .filter((p) => p.tanggal === today)
    .reduce((s, p) => s + p.total, 0);

  // Penjualan 7 hari terakhir
  const last7Days: { day: string; value: number }[] = [];
  const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const value = penjualan
      .filter((p) => p.tanggal === iso)
      .reduce((s, p) => s + p.total, 0);
    last7Days.push({ day: dayNames[d.getDay()], value });
  }
  const maxSales = last7Days.length > 0 ? Math.max(...last7Days.map((d) => d.value), 1) : 1;
  const adaPenjualan = last7Days.some((d) => d.value > 0);

  // Hitung Produk Terlaris (Best Seller)
  const produkTerjual: { [key: string]: { qty: number; total: number } } = {};
  penjualan.forEach((p) => {
    if (!produkTerjual[p.produk]) {
      produkTerjual[p.produk] = { qty: 0, total: 0 };
    }
    produkTerjual[p.produk].qty += p.qty;
    produkTerjual[p.produk].total += p.total;
  });

  const bestSellers = Object.entries(produkTerjual)
    .map(([nama, data]) => ({ nama, ...data }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 mt-1">Ringkasan operasional Sakeera Bakery</p>
      </div>

      {/* STAT CARDS - Dibuat 6 kolom sejajar agar tipis */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <StatCard title="Total Penjualan" value={"Rp " + totalPenjualan.toLocaleString("id-ID")} icon="💰" color="bg-emerald-500" />
        <StatCard title="Total Belanja" value={"Rp " + totalBelanja.toLocaleString("id-ID")} icon="🧾" color="bg-amber-500" />
        <StatCard title="Biaya Ops" value={"Rp " + totalOperasional.toLocaleString("id-ID")} icon="💸" color="bg-rose-500" />
        <StatCard title="Laba Bersih" value={"Rp " + labaBersih.toLocaleString("id-ID")} icon="📈" color="bg-teal-500" />
        <StatCard title="Penjualan Hari Ini" value={"Rp " + penjualanHariIni.toLocaleString("id-ID")} icon="🛒" color="bg-blue-500" />
        <StatCard title="Varian Produk" value={produk.length + " item"} icon="🍞" color="bg-slate-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Grafik Penjualan */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Penjualan 7 Hari Terakhir</h2>
          {!adaPenjualan ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <div className="text-5xl mb-3">📊</div>
              <div className="text-sm">Belum ada data penjualan</div>
            </div>
          ) : (
            <div className="flex items-end justify-between gap-3 h-64">
              {last7Days.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div className="text-xs text-slate-500 font-medium">
                    {d.value > 0 ? (d.value / 1000).toFixed(0) + "k" : ""}
                  </div>
                  <div
                    className="w-full bg-gradient-to-t from-amber-500 to-amber-300 rounded-t-lg"
                    style={{ height: Math.max((d.value / maxSales) * 200, d.value > 0 ? 8 : 0) + "px" }}
                  />
                  <div className="text-sm text-slate-600 font-medium">{d.day}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Best Seller */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-slate-800">Produk Terlaris</h2>
            <span className="text-xs bg-amber-100 text-amber-700 font-semibold px-2 py-1 rounded">Top 5</span>
          </div>
          {bestSellers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <div className="text-4xl mb-2">🏆</div>
              <div className="text-sm text-center">Belum ada data penjualan untuk menentukan produk terlaris</div>
            </div>
          ) : (
            <div className="space-y-4">
              {bestSellers.map((item, idx) => (
                <div key={item.nama} className="flex items-center gap-3">
                  <div className="w-6 text-center font-bold text-slate-400 text-sm">{idx + 1}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 truncate">{item.nama}</div>
                    <div className="text-xs text-slate-500">{item.qty} terjual</div>
                  </div>
                  <div className="text-sm font-semibold text-slate-700 text-right">
                    Rp {item.total.toLocaleString("id-ID")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-slate-800">Ringkasan Stok Tersedia</h2>
            <Link href="/database" className="text-sm text-amber-600 hover:underline">Lihat Semua</Link>
          </div>
          {stok.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <div className="text-4xl mb-2">📦</div>
              <div className="text-sm">Belum ada data stok</div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {stok.slice(0, 6).map((s) => (
                <div key={s.id} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="text-xs text-slate-500 mb-1 truncate">{s.nama}</div>
                  <div className="text-sm font-bold text-slate-800">{s.qty} <span className="text-xs font-normal">{s.satuan}</span></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: string; icon: string; color: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex items-center gap-2 mb-2">
        <div className={"w-7 h-7 " + color + " rounded-md flex items-center justify-center text-white text-xs"}>{icon}</div>
        <div className="text-[11px] font-medium text-slate-500 leading-tight">{title}</div>
      </div>
      <div className="text-base font-bold text-slate-800 truncate">{value}</div>
    </div>
  );
}
