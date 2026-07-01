"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link"; 
import UserSidebar from "../components/UserSideBar";
import Avatar from "@/app/components/Avatar";
import { ambilSemuaLaporan } from "@/lib/api";

const KATEGORI_CONFIG = {
    "Infrastruktur": { bg: "bg-[#FFE3BA]", text: "text-[#E8722A]" },
    "Keamanan & Ketertiban": { bg: "bg-[#FFE8E8]", text: "text-[#E83A3A]" },
    "Utilitas Publik": { bg: "bg-[#FFFBE6]", text: "text-[#D4A017]" },
    "Lingkungan": { bg: "bg-[#E8F5E9]", text: "text-[#4CAF50]" },
    "Sosial & Masyarakat": { bg: "bg-[#E3F2FD]", text: "text-[#2196F3]" },
    "Lainnya": { bg: "bg-[#F3E8FF]", text: "text-[#9C27B0]" },
};

const STATUS_CONFIG = {
    menunggu: { label: "Menunggu", bg: "bg-[#D8ECFF]", text: "text-[#1E88E5]" },
    dikerjakan: { label: "Dikerjakan", bg: "bg-[#FFE1A8]", text: "text-[#F59E0B]" },
    selesai: { label: "Selesai", bg: "bg-[#D8EDC9]", text: "text-[#4B8B3B]" },
    ditolak: { label: "Ditolak", bg: "bg-[#FFCBCB]", text: "text-[#FF3B30]" },
};

export default function SemuaLaporanPage() {
    const [laporan, setLaporan] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [kategori, setKategori] = useState("Semua Kategori");
    const [status, setStatus] = useState("Semua Status");
    const [sortBy, setSortBy] = useState("Terbaru");

    useEffect(() => {
        ambilSemuaLaporan()
            .then((res) => setLaporan(Array.isArray(res) ? res : res.data ?? []))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const filtered = useMemo(() => {
        let list = laporan.filter((item) => {
            const matchSearch = item.judul?.toLowerCase().includes(search.toLowerCase());
            const matchKategori = kategori === "Semua Kategori" || item.nama_kategori === kategori;
            const matchStatus = status === "Semua Status" || item.status?.toLowerCase() === status.toLowerCase();
            return matchSearch && matchKategori && matchStatus;
        });
        return [...list].sort((a, b) => {
            const da = new Date(a.created_at ?? a.tanggal);
            const db = new Date(b.created_at ?? b.tanggal);
            return sortBy === "Terbaru" ? db - da : da - db;
        });
    }, [laporan, search, kategori, status, sortBy]);

    return (
        <main className="flex min-h-screen bg-[#F5F5F5]">
            <UserSidebar />

            <section className="flex-1 lg:ml-[260px] p-4 md:p-6">

                {/* BREADCRUMB */}
                <div className="flex items-center gap-1 text-sm">
                    <span className="text-[#909090]">Beranda</span>
                    <span className="text-[#909090]">&gt;</span>
                    <span className="text-[#FFA02E] font-medium">Semua Laporan</span>
                </div>

                {/* TITLE */}
                <div className="mt-3 flex items-center gap-3">
                    <button
                        onClick={() => window.history.back()}
                        className="w-9 h-9 rounded-full bg-[#4B8B3B] flex items-center justify-center shrink-0 transition-all duration-200 hover:bg-[#3D742F] hover:scale-110 active:scale-95 active:bg-[#2F5C24]"
                        style={{ boxShadow: "0 2px 8px rgba(75, 139, 59, 0.4)" }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4 text-white transition-transform duration-200 group-hover:-translate-x-0.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                        </svg>
                    </button>
                    <h1 className="text-[28px] md:text-[42px] font-bold text-black">Semua Laporan</h1>
                </div>

                {/* HERO */}
                <div className="relative mt-5 overflow-hidden rounded-[24px] bg-[#F4F8EC] min-h-[250px] border border-[#E3E7DA]">
                    <img src="/images/bg-semuaLaporan.png" alt="" className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => e.target.style.display = "none"} />
                </div>

                {/* FILTER */}
                <div className="mt-5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                    <div className="flex flex-col sm:flex-row gap-3">

                        <div className="relative">
                            <select value={kategori} onChange={(e) => setKategori(e.target.value)}
                                className="h-[48px] rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none appearance-none cursor-pointer">
                                <option>Semua Kategori</option>
                                <option>Infrastruktur</option>
                                <option>Keamanan & Ketertiban</option>
                                <option>Utilitas Publik</option>
                                <option>Lingkungan</option>
                                <option>Sosial & Masyarakat</option>
                                <option>Lainnya</option>
                            </select>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070] pointer-events-none">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                            </svg>
                        </div>

                        <div className="relative">
                            <select value={status} onChange={(e) => setStatus(e.target.value)}
                                className="h-[48px] rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none appearance-none cursor-pointer">
                                <option>Semua Status</option>
                                <option>Menunggu</option>
                                <option>Selesai</option>
                                <option>Ditolak</option>
                            </select>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070] pointer-events-none">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                            </svg>
                        </div>

                        <div className="relative">
                            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                                className="h-[48px] rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none appearance-none cursor-pointer">
                                <option>Terbaru</option>
                                <option>Terlama</option>
                            </select>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070] pointer-events-none">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                            </svg>
                        </div>
                    </div>

                    <div className="relative">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                            className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070]">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                        </svg>
                        <input type="text" placeholder="Cari laporan..." value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full md:w-[260px] h-[48px] rounded-[14px] border border-[#D9D9D9] bg-white pl-11 pr-4 text-sm outline-none" />
                    </div>
                </div>

                {/* LIST */}
                <div className="mt-5 space-y-5">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="bg-white border border-[#D9D9D9] rounded-[24px] p-5 animate-pulse">
                                <div className="flex gap-4">
                                    <div className="w-[200px] h-[180px] bg-gray-100 rounded-[16px] shrink-0" />
                                    <div className="flex-1 space-y-3 pt-2">
                                        <div className="h-4 bg-gray-100 rounded w-1/4" />
                                        <div className="h-6 bg-gray-100 rounded w-3/4" />
                                        <div className="h-4 bg-gray-100 rounded w-1/2" />
                                        <div className="h-4 bg-gray-100 rounded w-full" />
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : filtered.length === 0 ? (
                        <div className="bg-white border border-[#D9D9D9] rounded-[24px] p-10 text-center">
                            <h3 className="text-[22px] font-bold text-black">Laporan tidak ditemukan</h3>
                            <p className="mt-2 text-[#707070]">Coba gunakan kata kunci atau filter lainnya.</p>
                        </div>
                    ) : (
                        filtered.map((item) => {
                            const id = item.id_laporan ?? item.id;
                            const statusKey = item.status?.toLowerCase();
                            const statusCfg = STATUS_CONFIG[statusKey] ?? { label: item.status, bg: "bg-[#ECECEC]", text: "text-[#707070]" };
                            const kat = item.nama_kategori ?? item.kategori ?? "—";
                            const katCfg = KATEGORI_CONFIG[kat] ?? { bg: "bg-[#ECECEC]", text: "text-[#707070]" };
                            const gambarUrl = item.gambar
                                ? item.gambar.startsWith("http") ? item.gambar : `http://localhost:5000/uploads/${item.gambar}`
                                : null;
                            const tanggal = item.created_at ?? item.tanggal;

                            return (
                                <div key={id} className="bg-white border border-[#D9D9D9] rounded-[24px] p-4 md:p-5 shadow-sm">
                                    <div className="flex gap-4">

                                        {/* IMAGE */}
                                        <div className="shrink-0 w-[190px] h-[190px] md:w-[215px] md:h-[215px]">
                                            {gambarUrl ? (
                                                <img src={gambarUrl} alt={item.judul}
                                                    className="w-full h-full object-cover rounded-[16px]" />
                                            ) : (
                                                <div className="w-full h-full rounded-[16px] bg-[#F0F4EC] flex items-center justify-center">
                                                    <span className="text-[#AAAAAA] text-xs text-center px-2">Tidak ada gambar</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* CONTENT */}
                                        <div className="flex-1 min-w-0 flex flex-col justify-between">

                                            {/* TOP ROW — user + status */}
                                            <div className="flex items-start justify-between gap-2">
                                                {/* USER */}
                                                <div className="flex items-center gap-2">
                                                    <Avatar src={item.foto_profile ?? item.avatar} nama={item.username ?? item.nama_user} size={8} />
                                                    <span className="text-sm text-[#707070] font-medium">{item.username ?? item.nama_user ?? "—"}</span>
                                                    <span className="text-[#D9D9D9]">•</span>
                                                    <div className="flex items-center gap-1 text-[#707070]">
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 0 1-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z" />
                                                        </svg>
                                                        <span className="text-sm">{item.jumlah_komentar ?? 0}</span>
                                                    </div>
                                                </div>

                                                {/* STATUS saja — tanpa tombol edit/hapus */}
                                                <span className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 ${statusCfg.bg} ${statusCfg.text}`}>
                                                    {statusCfg.label}
                                                </span>
                                            </div>

                                            {/* TITLE */}
                                            <h2 className="mt-2 text-[18px] md:text-[20px] font-bold text-black leading-tight line-clamp-1">
                                                {item.judul}
                                            </h2>

                                            {/* LOCATION + KATEGORI */}
                                            <div className="mt-2 flex flex-wrap items-center gap-3">
                                                <div className="flex items-start gap-1.5 min-w-0">
                                                    <img src="/images/locationIcon.png" alt="" className="w-4 h-4 object-contain shrink-0 mt-0.5"
                                                        onError={(e) => e.target.style.display = "none"} />
                                                    <span className="text-sm text-[#707070]" style={{
                                                        display: "-webkit-box", WebkitLineClamp: 1,
                                                        WebkitBoxOrient: "vertical", overflow: "hidden", maxWidth: "340px",
                                                    }}>
                                                        {item.lokasi ?? "—"}
                                                    </span>
                                                </div>
                                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${katCfg.bg} ${katCfg.text}`}>
                                                    {kat}
                                                </span>
                                            </div>

                                            {/* DESC */}
                                            <p className="mt-2 text-[#707070] text-sm leading-relaxed" style={{
                                                display: "-webkit-box", WebkitLineClamp: 2,
                                                WebkitBoxOrient: "vertical", overflow: "hidden", maxWidth: "480px",
                                            }}>
                                                {item.deskripsi ?? "—"}
                                            </p>

                                            {/* BOTTOM ROW */}
                                            <div className="mt-2 flex items-center justify-between">
                                                <Link href={`/laporan/${id}?from=semua-laporan`} className="text-[#4B8B3B] font-bold text-sm hover:underline">
                                                    Lihat selengkapnya →
                                                </Link>
                                                <div className="flex items-center gap-1.5 text-[#909090]">
                                                    <img src="/images/calendar.png" alt="" className="w-4 h-4 object-contain" onError={(e) => e.target.style.display = "none"} />
                                                    <span className="text-sm">
                                                        {tanggal ? new Date(tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                                                    </span>
                                                </div>
                                            </div>

                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </section>
        </main>
    );
}