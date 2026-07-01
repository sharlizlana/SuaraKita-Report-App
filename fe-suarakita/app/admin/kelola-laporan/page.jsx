"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import AdminSidebar from "@/app/components/AdminSideBar";
import { updateStatusLaporan, ambilSemuaLaporan, updatePesanNotifikasi } from "@/lib/api";

const STATUS_CONFIG = {
    menunggu: { bg: "bg-[#D8ECFF]", text: "text-[#1E88E5]", label: "Menunggu" },
    dikerjakan: { bg: "bg-[#FFE1A8]", text: "text-[#F59E0B]", label: "Dikerjakan" },
    selesai: { bg: "bg-[#D8EDC9]", text: "text-[#4B8B3B]", label: "Selesai" },
    ditolak: { bg: "bg-[#FFD8D8]", text: "text-[#FF3B30]", label: "Ditolak" },
};

const KATEGORI_CONFIG = {
    "Infrastruktur": { bg: "bg-[#FFE3BA]", text: "text-[#F59E0B]" },
    "Lingkungan": { bg: "bg-[#D8EDC9]", text: "text-[#73B956]" },
    "Sosial & Masyarakat": { bg: "bg-[#D6EBFF]", text: "text-[#1E88E5]" },
    "Keamanan & Ketertiban": { bg: "bg-[#FFD8D8]", text: "text-[#FF5A52]" },
    "Utilitas Publik": { bg: "bg-[#FFF0B3]", text: "text-[#E5B800]" },
    "Lainnya": { bg: "bg-[#EAD8FF]", text: "text-[#9B51E0]" },
};

export default function KelolaLaporanPage() {
    const [laporan, setLaporan] = useState([]);
    const [loading, setLoading] = useState(true);
    const [kategori, setKategori] = useState("Semua Kategori");
    const [status, setStatus] = useState("Semua Status");
    const [search, setSearch] = useState("");
    const [notif, setNotif] = useState(null);
    const [modalTolak, setModalTolak] = useState(null); // { id, judul }
    const [alasanTolak, setAlasanTolak] = useState("");
    const [processing, setProcessing] = useState(null);
    const [sortBy, setSortBy] = useState("Terbaru");


    useEffect(() => {
        fetchLaporan();
    }, []);

    const fetchLaporan = async () => {
        try {
            const res = await ambilSemuaLaporan();
            setLaporan(Array.isArray(res) ? res : res.data ?? []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const showNotif = (pesan, tipe = "sukses") => {
        setNotif({ pesan, tipe });
        setTimeout(() => setNotif(null), 3000);
    };

    const handleApprove = async (item) => {
        setProcessing(item.id_laporan);
        try {
            // kalau masih menunggu → ubah jadi dikerjakan
            // kalau sudah dikerjakan → ubah jadi selesai
            const newStatus = item.status === "Menunggu" ? "Dikerjakan" : "Selesai";
            await updateStatusLaporan(item.id_laporan, newStatus);
            showNotif(
                newStatus === "Dikerjakan"
                    ? `Laporan "${item.judul}" sedang dikerjakan!`
                    : `Laporan "${item.judul}" telah selesai!`
            );
            await fetchLaporan();
        } catch (err) {
            showNotif(err.message, "error");
        } finally {
            setProcessing(null);
        }
    };

    // di handleTolak, setelah updateStatusLaporan:
    const handleTolak = async () => {
        if (!alasanTolak.trim()) return;
        setProcessing(modalTolak.id);
        try {
            await updateStatusLaporan(modalTolak.id, "Ditolak");

            // update pesan notif dengan alasan
            await updatePesanNotifikasi(
                modalTolak.id,
                `Laporan "${modalTolak.judul}" telah ditolak oleh Admin. Alasan: ${alasanTolak}`
            );

            showNotif(`Laporan "${modalTolak.judul}" telah ditolak.`);
            setModalTolak(null);
            setAlasanTolak("");
            await fetchLaporan();
        } catch (err) {
            showNotif(err.message, "error");
        } finally {
            setProcessing(null);
        }
    };

    const filtered = useMemo(() => {
        let list = laporan.filter((item) => {
            const statusAktif = item.status === "Menunggu" || item.status === "Dikerjakan";
            const matchKategori = kategori === "Semua Kategori" || item.nama_kategori === kategori;
            const matchStatus = status === "Semua Status" || item.status?.toLowerCase() === status.toLowerCase();
            const matchSearch = item.judul?.toLowerCase().includes(search.toLowerCase());
            return statusAktif && matchKategori && matchStatus && matchSearch;
        });
        return [...list].sort((a, b) => {
            const da = new Date(a.created_at ?? a.tanggal);
            const db = new Date(b.created_at ?? b.tanggal);
            return sortBy === "Terbaru" ? db - da : da - db;
        });
    }, [laporan, kategori, status, search, sortBy]);

    return (
        <main className="flex min-h-screen bg-[#F5F5F5]">
            <AdminSidebar />

            {/* NOTIF */}
            {notif && (
                <div style={{
                    position: "fixed", top: "24px", right: "24px", zIndex: 9999,
                    display: "flex", alignItems: "center", gap: "10px",
                    padding: "14px 20px", borderRadius: "14px",
                    backgroundColor: notif.tipe === "sukses" ? "#4CAF50" : "#FF3B30",
                    color: "white", fontWeight: "600", fontSize: "14px",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                }}>
                    <span>{notif.tipe === "sukses" ? "✓" : "✕"}</span>
                    {notif.pesan}
                </div>
            )}

            {/* MODAL TOLAK */}
            {modalTolak && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
                    <div className="bg-white rounded-[24px] p-6 w-full max-w-[440px] shadow-xl">
                        <h3 className="text-[20px] font-bold text-black">Tolak Laporan</h3>
                        <p className="mt-1 text-sm text-[#707070]">
                            Berikan alasan penolakan untuk laporan <span className="font-semibold text-black">"{modalTolak.judul}"</span>
                        </p>
                        <textarea
                            rows={4}
                            value={alasanTolak}
                            onChange={(e) => setAlasanTolak(e.target.value)}
                            placeholder="Tuliskan alasan penolakan..."
                            className="mt-4 w-full rounded-[14px] border border-[#D9D9D9] bg-[#F9F9F9] p-4 text-sm resize-none outline-none focus:border-[#FF3B30]"
                        />
                        <div className="mt-4 flex gap-3">
                            <button
                                onClick={() => { setModalTolak(null); setAlasanTolak(""); }}
                                className="flex-1 h-[50px] rounded-[14px] border-2 border-[#D9D9D9] text-[#707070] font-bold hover:bg-[#F5F5F5] transition-all"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleTolak}
                                disabled={!alasanTolak.trim() || processing === modalTolak.id}
                                className="flex-1 h-[50px] rounded-[14px] bg-[#FF3B30] hover:bg-[#eb2e24] text-white font-bold transition-all disabled:opacity-60"
                            >
                                {processing === modalTolak.id ? "Memproses..." : "Tolak Laporan"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <section className="flex-1 lg:ml-[260px] p-4 md:p-6 pb-20 lg:pb-6">

                {/* TITLE */}
                <h1 className="text-[32px] md:text-[46px] font-bold text-black">Kelola Laporan</h1>
                <p className="mt-1 text-[#707070] text-sm md:text-base">Kelola dan validasi laporan dari masyarakat.</p>

                {/* FILTER */}
                <div className="mt-5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                    <div className="flex flex-col sm:flex-row gap-3">

                        {/* KATEGORI */}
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

                        {/* STATUS */}
                        <div className="relative">
                            <select value={status} onChange={(e) => setStatus(e.target.value)}
                                className="h-[48px] rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none appearance-none cursor-pointer">
                                <option>Semua Status</option>
                                <option>Menunggu</option>
                                <option>Dikerjakan</option>
                            </select>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070] pointer-events-none">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                            </svg>
                        </div>

                        {/* SORT */}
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

                    {/* SEARCH */}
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
                <div className="mt-6 space-y-5">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="bg-white border border-[#D9D9D9] rounded-[24px] p-5 animate-pulse">
                                <div className="flex gap-4">
                                    <div className="w-[210px] h-[210px] bg-gray-100 rounded-[18px] shrink-0" />
                                    <div className="flex-1 space-y-3 pt-2">
                                        <div className="h-4 bg-gray-100 rounded w-1/4" />
                                        <div className="h-6 bg-gray-100 rounded w-3/4" />
                                        <div className="h-4 bg-gray-100 rounded w-1/2" />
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
                            const id = item.id_laporan;
                            const statusKey = item.status?.toLowerCase();
                            const statusCfg = STATUS_CONFIG[statusKey] ?? { bg: "bg-[#ECECEC]", text: "text-[#707070]", label: item.status };
                            const kat = item.nama_kategori ?? "—";
                            const katCfg = KATEGORI_CONFIG[kat] ?? { bg: "bg-[#ECECEC]", text: "text-[#707070]" };
                            const gambarUrl = item.gambar
                                ? item.gambar.startsWith("http") ? item.gambar : `http://localhost:5000/uploads/${item.gambar}`
                                : null;
                            const tanggal = item.created_at ?? item.tanggal;

                            return (
                                <div key={id} className="bg-white border border-[#D9D9D9] rounded-[24px] p-4 md:p-5 shadow-sm">
                                    <div className="flex flex-col lg:flex-row gap-4 lg:items-center">

                                        {/* LEFT */}
                                        <div className="flex flex-1 gap-4 min-w-0">

                                            {/* IMAGE */}
                                            <div className="shrink-0 w-[170px] h-[170px] md:w-[210px] md:h-[210px]">
                                                {gambarUrl ? (
                                                    <img src={gambarUrl} alt={item.judul} className="w-full h-full object-cover rounded-[18px]" />
                                                ) : (
                                                    <div className="w-full h-full rounded-[18px] bg-[#F0F4EC] flex items-center justify-center">
                                                        <span className="text-[#AAAAAA] text-xs text-center px-2">Tidak ada gambar</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* CONTENT */}
                                            <div className="flex-1 min-w-0 flex flex-col justify-between">

                                                {/* USER + STATUS */}
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <div className="w-8 h-8 rounded-full bg-[#E8F5E9] flex items-center justify-center shrink-0">
                                                        <span className="text-sm font-bold text-[#4B8B3B]">
                                                            {item.username?.[0]?.toUpperCase() ?? "?"}
                                                        </span>
                                                    </div>
                                                    <span className="text-sm text-[#707070] font-medium">{item.username ?? "—"}</span>
                                                    <span className="text-[#D9D9D9]">•</span>
                                                    <div className="flex items-center gap-1 text-[#707070]">
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z" />
                                                        </svg>
                                                        <span className="text-sm">{item.jumlah_komentar ?? 0}</span>
                                                    </div>
                                                    <span className={`ml-2 px-3 py-1 rounded-full text-xs font-bold ${statusCfg.bg} ${statusCfg.text}`}>
                                                        {statusCfg.label}
                                                    </span>
                                                </div>

                                                {/* TITLE */}
                                                <h2 className="mt-2 text-[20px] md:text-[24px] font-bold text-black leading-tight line-clamp-1">
                                                    {item.judul}
                                                </h2>

                                                {/* LOCATION + KATEGORI */}
                                                <div className="mt-3 flex flex-wrap items-center gap-3">
                                                    <div className="flex items-start gap-1.5 min-w-0">
                                                        <img src="/images/locationIcon.png" alt="" className="w-4 h-4 object-contain shrink-0 mt-0.5" />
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
                                                <p className="mt-3 text-[#707070] text-sm leading-relaxed" style={{
                                                    display: "-webkit-box", WebkitLineClamp: 2,
                                                    WebkitBoxOrient: "vertical", overflow: "hidden", maxWidth: "540px",
                                                }}>
                                                    {item.deskripsi ?? "—"}
                                                </p>

                                                {/* BOTTOM */}
                                                <div className="mt-4 flex items-center">
                                                    <div className="flex items-center gap-1.5 text-[#909090]">
                                                        <img src="/images/calendar.png" alt="" className="w-4 h-4 object-contain" />
                                                        <span className="text-sm">
                                                            {tanggal ? new Date(tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* ACTION */}
                                        <div className="flex items-center justify-center gap-3 shrink-0 self-start lg:self-center ml-auto">


                                            {/* MENUNGGU — approve + tolak */}
                                            {item.status === "Menunggu" && (
                                                <>
                                                    <button
                                                        onClick={() => handleApprove(item)}
                                                        disabled={processing === id}
                                                        className="w-[54px] h-[54px] rounded-[14px] bg-[#73B956] hover:bg-[#63a347] transition-all duration-300 flex items-center justify-center shadow-sm disabled:opacity-50"
                                                        title="Setujui laporan"
                                                    >
                                                        <img src="/images/approve.png" alt="Approve" className="w-6 h-6 object-contain"
                                                            onError={(e) => { e.target.style.display = "none"; e.target.parentElement.innerHTML = "✓"; }} />
                                                    </button>

                                                    <button
                                                        onClick={() => setModalTolak({ id, judul: item.judul })}
                                                        disabled={processing === id}
                                                        className="w-[54px] h-[54px] rounded-[14px] bg-[#FF3B30] hover:bg-[#eb2e24] transition-all duration-300 flex items-center justify-center shadow-sm disabled:opacity-50"
                                                        title="Tolak laporan"
                                                    >
                                                        <img src="/images/reject.png" alt="Reject" className="w-5 h-5 object-contain"
                                                            onError={(e) => { e.target.style.display = "none"; e.target.parentElement.innerHTML = "✕"; }} />
                                                    </button>
                                                </>
                                            )}

                                            {/* DIKERJAKAN — hanya tombol selesai */}
                                            {item.status === "Dikerjakan" && (
                                                <button
                                                    onClick={() => handleApprove(item)}
                                                    disabled={processing === id}
                                                    className="h-[54px] px-5 rounded-[14px] bg-[#4B8B3B] hover:bg-[#3D742F] transition-all duration-300 flex items-center gap-2 text-white font-bold text-sm shadow-sm disabled:opacity-50"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-5 h-5">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                                    </svg>
                                                    Selesai
                                                </button>
                                            )}

                                            {/* DETAIL */}
                                            <Link
                                                href={`/laporan/${id}?from=kelola-laporan`}
                                                className="h-[54px] px-6 rounded-[14px] border-2 border-[#4B8B3B] text-[#4B8B3B] font-bold text-sm hover:bg-[#4B8B3B] hover:text-white transition-all duration-300 flex items-center gap-2"
                                            >
                                                Detail
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="m9 18 6-6-6-6" />
                                                </svg>
                                            </Link>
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