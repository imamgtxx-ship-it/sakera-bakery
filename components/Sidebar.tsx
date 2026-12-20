"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { db } from "@/lib/storage";

const menu = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/penjualan", label: "Penjualan", icon: "🛒" },
  { href: "/laporan", label: "Laporan", icon: "📄" },
  { href: "/database", label: "Database", icon: "🗄️" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [profile, setProfile] = useState({ nama: "Sakeera Bakery", sub: "Sistem Manajemen", logo: "" });

  useEffect(() => {
    const saved = db.profile.get();
    if (saved) setProfile(saved);
  }, [pathname]); // refresh profile tiap ganti halaman

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-slate-200 flex flex-col">
      <div className="p-4 border-b border-slate-200">
        <Link href="/pengaturan" className="flex items-center gap-3 group">
          <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center bg-amber-500 shrink-0 border-2 border-transparent group-hover:border-amber-300 transition-all">
            {profile.logo ? (
              <img src={profile.logo} alt="Logo" className="object-cover w-full h-full" />
            ) : (
              <span className="text-xl">🍞</span>
            )}
          </div>
          <div className="overflow-hidden">
            <div className="font-bold text-slate-800 truncate">{profile.nama}</div>
            <div className="text-xs text-slate-500 truncate">{profile.sub}</div>
          </div>
        </Link>
      </div>
      <nav className="flex-1 p-4">
        {menu.map((m) => {
          const active = pathname === m.href;
          return (
            <Link key={m.href} href={m.href} className={"flex items-center gap-3 px-4 py-3 rounded-lg mb-1 text-sm transition " + (active ? "bg-amber-500 text-white font-semibold" : "text-slate-600 hover:bg-slate-100")}>
              <span className="text-lg">{m.icon}</span>
              <span>{m.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-200">
        <Link href="/pengaturan" className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${pathname === "/pengaturan" ? "bg-amber-500 text-white font-semibold" : "text-slate-600 hover:bg-slate-100"}`}>
          <span className="text-lg">⚙️</span>
          <span>Pengaturan</span>
        </Link>
        <div className="text-center text-xs text-slate-400 mt-4">© 2026 {profile.nama}</div>
      </div>
    </aside>
  );
}

