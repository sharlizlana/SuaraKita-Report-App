"use client";

import { useMemo, useState, useEffect } from "react";
import UserSidebar from "../components/UserSideBar";
import ModalEditLaporan from "@/app/components/ModalEditLaporan";
import { ambilLaporanSaya, hapusLaporan } from "@/lib/api";
import Link from "next/link";
import Avatar from "@/app/components/Avatar";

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

function ModalHapusLaporan({ judul, onConfirm, onCancel }) {
    return (
        <div style={{
            position: "fixed", inset: 0, zIndex: 9999,
            backgroundColor: "rgba(0,0,0,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: "0 16px",
        }}>
            <div style={{
                backgroundColor: "white", borderRadius: "24px",
                padding: "32px 28px", width: "100%", maxWidth: "420px",
                boxShadow: "0 8px 40px rgba(0,0,0,0.15)",
            }}>
                <div style={{
                    width: "64px", height: "64px", borderRadius: "50%",
                    backgroundColor: "#FFF0F0", display: "flex",
                    alignItems: "center", justifyContent: "center", margin: "0 auto 20px",
                }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="#FF3B30" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                    </svg>
                </div>
                <h2 style={{ textAlign: "center", fontSize: "20px", fontWeight: "700", color: "#111", marginBottom: "8px" }}>Hapus Laporan</h2>
                <p style={{ textAlign: "center", fontSize: "14px", color: "#707070", marginBottom: "20px" }}>
                    Apakah kamu yakin ingin menghapus laporan <strong style={{ color: "#111" }}>"{judul}"</strong>?
                </p>
                <div style={{
                    backgroundColor: "#FFF5F5", border: "1px solid #FFCDD2",
                    borderRadius: "16px", padding: "12px 16px",
                    display: "flex", alignItems: "flex-start", gap: "10px", marginBottom: "24px",
                }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#FF3B30" strokeWidth={2} style={{ flexShrink: 0, marginTop: "2px" }}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    </svg>
                    <p style={{ fontSize: "12px", color: "#C62828", lineHeight: "1.6", margin: 0 }}>
                        Laporan yang dihapus <strong>tidak dapat dikembalikan</strong>.
                    </p>
                </div>
                <div style={{ display: "flex", gap: "12px" }}>
                    <button onClick={onCancel} style={{
                        flex: 1, height: "48px", borderRadius: "14px",
                        border: "1.5px solid #D9D9D9", backgroundColor: "white",
                        fontSize: "14px", fontWeight: "600", color: "#555", cursor: "pointer",
                    }}>Batal</button>
                    <button onClick={onConfirm} style={{
                        flex: 1, height: "48px", borderRadius: "14px",
                        border: "none", backgroundColor: "#FF3B30",
                        fontSize: "14px", fontWeight: "600", color: "white", cursor: "pointer",
                    }}>Ya, Hapus</button>
                </div>
            </div>
        </div>
    );
}

export default function LaporanSayaPage() {
    const [laporan, setLaporan] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [kategori, setKategori] = useState("Semua Kategori");
    const [status, setStatus] = useState("Semua Status");
    const [sortBy, setSortBy] = useState("Terbaru");
    const [notif, setNotif] = useState(null);
    const [modalHapus, setModalHapus] = useState(null);
    const [modalEdit, setModalEdit] = useState(null);

    useEffect(() => {
        ambilLaporanSaya()
            .then((res) => {
                const list = Array.isArray(res) ? res : res.data ?? [];
                setLaporan(list);

            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const showNotif = (pesan, tipe = "sukses") => {
        setNotif({ pesan, tipe });
        setTimeout(() => setNotif(null), 3000);
    };

    const handleHapus = (item) => setModalHapus(item);

    const konfirmasiHapus = async () => {
        try {
            await hapusLaporan(modalHapus.id_laporan ?? modalHapus.id);
            setLaporan(prev => prev.filter(l => (l.id_laporan ?? l.id) !== (modalHapus.id_laporan ?? modalHapus.id)));
            showNotif("Laporan berhasil dihapus.", "error");
        } catch (e) {
            showNotif(e.message, "error");
        } finally {
            setModalHapus(null);
        }
    };

    const filtered = useMemo(() => {
        let list = laporan.filter((item) => {
            const matchSearch = item.judul?.toLowerCase().includes(search.toLowerCase());
            const matchKategori = kategori === "Semua Kategori" || item.nama_kategori === kategori;
            const matchStatus = status === "Semua Status" || item.status?.toLowerCase() === status.toLowerCase();
            return matchSearch && matchKategori && matchStatus;
        });

        list = [...list].sort((a, b) => {
            const da = new Date(a.created_at ?? a.tanggal);
            const db = new Date(b.created_at ?? b.tanggal);
            return sortBy === "Terbaru" ? db - da : da - db;
        });

        return list;
    }, [laporan, search, kategori, status, sortBy]);

    return (
        <main className="flex min-h-screen bg-[#F5F5F5]">
            <UserSidebar />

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

            {modalHapus && (
                <ModalHapusLaporan
                    judul={modalHapus.judul}
                    onConfirm={konfirmasiHapus}
                    onCancel={() => setModalHapus(null)}
                />
            )}
            {modalEdit && (
                <ModalEditLaporan
                    isOpen={!!modalEdit}
                    data={modalEdit}
                    onClose={() => setModalEdit(null)}
                    onSuccess={(pesan) => {
                        showNotif(pesan, "sukses");
                        ambilLaporanSaya().then((res) => {
                            setLaporan(Array.isArray(res) ? res : res.data ?? []);
                        });
                    }}
                />
            )}


            <section className="flex-1 lg:ml-[260px] p-4 md:p-6">

                {/* TITLE */}
                <h1 className="text-[30px] md:text-[42px] font-bold text-black">Laporan Saya</h1>
                <p className="mt-1 text-[#707070] text-sm md:text-base">Pantau status laporan yang telah Anda kirim</p>

                {/* FILTER */}
                <div className="mt-6 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                    <div className="flex flex-col sm:flex-row gap-3">

                        {/* KATEGORI */}
                        <div className="relative">
                            <select value={kategori} onChange={(e) => setKategori(e.target.value)}
                                className="h-[50px] rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none appearance-none cursor-pointer">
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
                                className="h-[50px] rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none appearance-none cursor-pointer">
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

                        {/* SORT */}
                        <div className="relative">
                            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                                className="h-[50px] rounded-[14px] border border-[#D9D9D9] bg-white pl-4 pr-10 text-sm outline-none appearance-none cursor-pointer">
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
                            className="w-full md:w-[260px] h-[50px] rounded-[14px] border border-[#D9D9D9] bg-white pl-11 pr-4 text-sm outline-none" />
                    </div>
                </div>

                {/* LIST */}
                <div className="mt-5 space-y-5">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="bg-white border border-[#D9D9D9] rounded-[24px] p-5 animate-pulse">
                                <div className="flex gap-5">
                                    <div className="w-[220px] h-[170px] bg-gray-100 rounded-[18px] shrink-0" />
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
                            <h3 className="text-[24px] font-bold text-black">Laporan tidak ditemukan</h3>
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

                                            {/* TOP ROW — user + aksi */}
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

                                                {/* AKSI + STATUS */}
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <button
                                                        onClick={() => setModalEdit(item)}
                                                        style={{ backgroundColor: "#1E88E5" }}
                                                        className="w-8 h-8 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all"
                                                    >
                                                        <img src="/images/edit.png" alt="Edit" className="w-4 h-4 object-contain" onError={(e) => e.target.style.display = "none"} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleHapus(item)}
                                                        style={{ backgroundColor: "#FF3B30" }}
                                                        className="w-8 h-8 rounded-[8px] flex items-center justify-center hover:opacity-80 transition-all"
                                                    >
                                                        <img src="/images/delete.png" alt="Hapus" className="w-4 h-4 object-contain" onError={(e) => e.target.style.display = "none"} />
                                                    </button>
                                                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${statusCfg.bg} ${statusCfg.text}`}>
                                                        {statusCfg.label}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* TITLE */}
                                            <h2 className="mt-2 text-[18px] md:text-[20px] font-bold text-black leading-tight line-clamp-1">
                                                {item.judul}
                                            </h2>

                                            {/* LOCATION + KATEGORI */}
                                            <div className="mt-2 flex flex-wrap items-center gap-3">

                                                {/* LOCATION */}
                                                <div className="flex items-start gap-1.5 min-w-0">
                                                    <img
                                                        src="/images/locationIcon.png"
                                                        alt=""
                                                        className="w-4 h-4 object-contain shrink-0 mt-0.5"
                                                        onError={(e) => e.target.style.display = "none"} />
                                                    <span
                                                        className="text-sm text-[#707070]"
                                                        style={{
                                                            display: "-webkit-box",
                                                            WebkitLineClamp: 1,
                                                            WebkitBoxOrient: "vertical",
                                                            overflow: "hidden",
                                                            maxWidth: "340px",
                                                        }}
                                                    >
                                                        {item.lokasi ?? "—"}
                                                    </span>
                                                </div>

                                                {/* KATEGORI */}
                                                <span
                                                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap 
                                                    ${katCfg.bg} ${katCfg.text} `} >
                                                    {kat}
                                                </span>
                                            </div>

                                            {/* DESC */}
                                            <p className="mt-2 text-[#707070] text-sm leading-relaxed" style={{
                                                display: "-webkit-box",
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: "vertical",
                                                overflow: "hidden",
                                                maxWidth: "480px",
                                            }}>
                                                {item.deskripsi ?? "—"}
                                            </p>

                                            {/* BOTTOM ROW — lihat selengkapnya + tanggal */}
                                            <div className="mt-2 flex items-center justify-between">
                                                <Link href={`/laporan/${id}?from=laporan-saya`} className="text-[#4B8B3B] font-bold text-sm hover:underline">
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