"use client";
import { useState, useEffect, useRef } from "react";
import { db } from "@/lib/storage";

export default function PengaturanPage() {
  const [profile, setProfile] = useState({ nama: "Sakeera Bakery", sub: "Sistem Manajemen", logo: "" });
  const [toast, setToast] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = db.profile.get();
    if (saved) setProfile(saved);
  }, []);

  function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setProfile({ ...profile, logo: ev.target?.result as string });
    };
    reader.readAsDataURL(file);
  }

  function simpan() {
    db.profile.save(profile);
    setToast("Pengaturan berhasil disimpan!");
    setTimeout(() => setToast(""), 3000);
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Pengaturan Profil</h1>
        <p className="text-slate-500 mt-1">Ubah nama dan logo toko yang tampil di web.</p>
      </div>

      {toast && (
        <div className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium">
          ✓ {toast}
        </div>
      )}

      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-6">
        
        {/* Foto Profil */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">Logo Toko</label>
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-amber-100 flex items-center justify-center border-2 border-amber-300 shadow-sm">
              {profile.logo ? (
                <img src={profile.logo} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl">🍞</span>
              )}
            </div>
            <div>
              <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleUpload} />
              <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-slate-100 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition">
                Pilih Foto Logo
              </button>
              {profile.logo && (
                <button onClick={() => setProfile({ ...profile, logo: "" })} className="ml-2 px-4 py-2 text-red-600 text-sm font-medium hover:bg-red-50 rounded-lg transition">
                  Hapus
                </button>
              )}
              <p className="text-xs text-slate-500 mt-2">Format JPG, PNG (Maks 2MB).</p>
            </div>
          </div>
        </div>

        {/* Nama Toko */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Nama Toko</label>
          <input type="text" value={profile.nama} onChange={(e) => setProfile({ ...profile, nama: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="Sakeera Bakery" />
        </div>

        {/* Sub Teks */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Sub Teks</label>
          <input type="text" value={profile.sub} onChange={(e) => setProfile({ ...profile, sub: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="Sistem Manajemen" />
        </div>

        <div className="pt-4 border-t border-slate-200 flex justify-end">
          <button onClick={simpan} className="bg-amber-500 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-amber-600">
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
}
